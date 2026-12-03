import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const root = resolve(import.meta.dirname, '..');
const citySource = 'https://www.vnj.jp/wp-content/uploads/2026/01/service002.jpg';
const page = (locale) => readFile(join(root, 'dist', locale, 'about', 'index.html'), 'utf8');

async function cityScript() {
  const html = await page('');
  const scripts = Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g), (match) => match[1]);
  const script = scripts.find((value) => value.includes('data-profile-section'));
  assert.ok(script, '关于页缺少城市图动画脚本');
  return script;
}

function animation(script, reduced = false) {
  const values = new Map();
  const listeners = new Map();
  const frames = new Map();
  let nextFrame = 0;
  let top = 800;
  let onMotionChange;
  const motion = {
    matches: reduced,
    addEventListener: (_, listener) => { onMotionChange = listener; },
  };
  const scene = {
    style: { setProperty: (name, value) => values.set(name, Number(value)) },
    removeAttribute: () => values.clear(),
  };
  const profileCity = { querySelector: () => scene, removeAttribute: () => {} };
  const city = {
    querySelector: () => profileCity,
    getBoundingClientRect: () => ({ top, height: 400 }),
  };
  const context = {
    document: { querySelector: () => city },
    matchMedia: () => motion,
    innerHeight: 800,
    addEventListener: (type, listener) => listeners.set(type, listener),
    removeEventListener: (type, listener) => {
      if (listeners.get(type) === listener) listeners.delete(type);
    },
    requestAnimationFrame: (callback) => {
      frames.set(++nextFrame, callback);
      return nextFrame;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };
  runInNewContext(script, context, { timeout: 1000 });

  return {
    values,
    listeners,
    frames,
    context,
    setTop: (value) => { top = value; },
    emit: (type) => listeners.get(type)?.(),
    flush: () => {
      for (const [id, callback] of frames) {
        frames.delete(id);
        callback();
      }
    },
    setReduced: (value) => {
      motion.matches = value;
      onMotionChange();
    },
  };
}

test('三语关于页为当前城市图输出可静态显示的独立图层', async () => {
  for (const locale of ['ja', 'en', 'zh']) {
    const html = await page(locale === 'ja' ? '' : locale);
    const { about } = JSON.parse(await readFile(join(root, 'src', 'content', 'company', `${locale}.json`), 'utf8'));
    if (about.image !== citySource) {
      const src = about.image.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
      assert.ok(html.includes(`src="${src}"`), `${locale} 未回退到内容图片`);
      continue;
    }

    assert.match(html, /\bprofile-city about-city\b/);
    assert.match(html, /\bdata-profile-city\b/);
    const layers = Array.from(html.matchAll(/<img\b[^>]*>/g), (match) => match[0])
      .filter((tag) => tag.includes('about-city__layer'));
    assert.equal(layers.length, 4);
    const sources = layers.map((tag) => {
      assert.match(tag, /\balt(?:=""|(?=\s|>))/);
      const src = tag.match(/\bsrc="([^"]+)"/)?.[1];
      assert.ok(src, '图层缺少静态图片地址');
      return src;
    });
    assert.equal(new Set(sources).size, 3);
    assert.equal(sources[0], sources[3]);
    for (const src of new Set(sources)) {
      await access(join(root, 'dist', ...new URL(src, 'https://example.test').pathname.split('/').filter(Boolean)));
    }
    assert.match(html, /\bdata-profile-section\b/);
    assert.match(html, /\bprofile-city\b/);
    assert.match(html, /\bprofile-list\b/);
    assert.doesNotMatch(html, /about-2\.jpg/);
  }
});

test('滚动和反向滚动会依次展开城市图层', async () => {
  const effect = animation(await cityScript());
  const initialZoom = effect.values.get('--profile-zoom');
  const initialWest = effect.values.get('--west-rise');
  assert.ok(initialZoom > 1 && initialWest < 1, JSON.stringify(Object.fromEntries(effect.values)));

  effect.setTop(400);
  effect.emit('scroll');
  effect.emit('scroll');
  assert.equal(effect.frames.size, 1, '同一帧内应合并滚动更新');
  effect.flush();
  const middleZoom = effect.values.get('--profile-zoom');
  const middleWest = effect.values.get('--west-rise');
  assert.ok(initialZoom > middleZoom && middleZoom > 1);
  assert.ok(initialWest < middleWest && middleWest < 1);

  effect.setTop(-400);
  effect.emit('scroll');
  effect.flush();
  assert.ok(Math.abs(effect.values.get('--profile-zoom') - 1) < 1e-9);
  assert.equal(effect.values.get('--west-rise'), 1);
  assert.equal(effect.values.get('--center-rise'), 1);

  effect.setTop(1000);
  effect.emit('scroll');
  effect.flush();
  assert.equal(effect.values.get('--zoom'), initialZoom);
  assert.equal(effect.values.get('--west-rise'), initialWest);
});

test('减少动态效果会取消待执行动画，并可在恢复后继续响应滚动和尺寸变化', async () => {
  const effect = animation(await cityScript());
  effect.setTop(400);
  effect.emit('scroll');
  assert.equal(effect.frames.size, 1);
  effect.setReduced(true);
  assert.equal(effect.frames.size, 0);
  assert.equal(effect.values.size, 0);
  assert.equal(effect.listeners.has('scroll'), false);
  assert.equal(effect.listeners.has('resize'), false);

  effect.setReduced(false);
  const beforeResize = effect.values.get('--profile-zoom');
  assert.ok(beforeResize > 1);
  effect.context.innerHeight = 1200;
  effect.emit('resize');
  effect.flush();
  assert.ok(effect.values.get('--zoom') < beforeResize);

  const initiallyReduced = animation(await cityScript(), true);
  assert.equal(initiallyReduced.values.size, 0);
  assert.equal(initiallyReduced.listeners.has('scroll'), false);
});
