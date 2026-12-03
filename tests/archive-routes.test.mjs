import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { matchesOsakaWard } from '../src/lib/project-map.ts';

const root = resolve(import.meta.dirname, '..');
const locales = [
  { code: 'ja', directory: '', lang: 'ja', projects: 'プロジェクト', topics: 'トピックス' },
  { code: 'en', directory: 'en', lang: 'en', projects: 'Projects', topics: 'Topics' },
  { code: 'zh', directory: 'zh', lang: 'zh-Hant', projects: '專案', topics: '最新消息' },
];

const route = (locale, path) => `/${locale.directory ? `${locale.directory}/` : ''}${path}/`;
const page = (locale, ...segments) => readFile(join(root, 'dist', locale.directory, ...segments, 'index.html'), 'utf8');
const hrefs = (html) => Array.from(html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g), (match) => match[1]);
const main = (html) => {
  const match = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
  assert.ok(match, '页面缺少主内容');
  return match[1];
};
const projectImages = (html) => {
  const names = new Map(Array.from(
    html.matchAll(/\[data-astro-transition-scope="([^"]+)"\]\s*\{\s*view-transition-name:\s*([^;\s]+);/g),
    (match) => [match[1], match[2]],
  ));
  return Array.from(main(html).matchAll(/<img\b[^>]*>/g), (match) => {
    const tag = match[0];
    return {
      name: names.get(tag.match(/data-astro-transition-scope="([^"]+)"/)?.[1]),
      src: tag.match(/\bsrc="([^"]+)"/)?.[1],
    };
  }).filter((image) => image.name?.startsWith('project-image-'));
};

async function entries(locale) {
  const directory = join(root, 'src', 'content', 'news', locale.code);
  const files = (await readdir(directory)).filter((file) => file.endsWith('.md'));
  return Promise.all(files.map(async (file) => {
    const markdown = await readFile(join(directory, file), 'utf8');
    const kind = markdown.match(/^kind:[ \t]*["']?(project|topic)["']?[ \t]*(?:#[^\r\n]*)?\r?$/m)?.[1];
    assert.ok(kind, `${file} 缺少有效的 kind`);
    return { slug: file.slice(0, -3), kind };
  }));
}

test('仅将可确认的大阪市地址匹配到对应行政区', () => {
  const chuo = { ja: '中央区', zh: '中央區' };
  const nishi = { ja: '西区', zh: '西區' };
  assert.equal(matchesOsakaWard('大阪府大阪市中央区平野町', chuo), true);
  assert.equal(matchesOsakaWard('大阪 中央区本町', chuo), true);
  assert.equal(matchesOsakaWard('大阪市中央區', chuo), true);
  assert.equal(matchesOsakaWard('大阪府堺市西区', nishi), false);
  assert.equal(matchesOsakaWard('大阪市中央区', nishi), false);
  assert.equal(matchesOsakaWard('', nishi), false);
});

test('地图随滚动和反向滚动同步切换，其他分组不高亮，紧凑视口与减少动态效果保留全部项目', async () => {
  const source = await readFile(join(root, 'src', 'components', 'home', 'ProjectMap.astro'), 'utf8');
  const script = source.match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(script, '缺少滚动分区脚本');
  const element = (dataset) => {
    const classes = new Set();
    const attributes = new Map();
    return {
      dataset, attributes, inert: false,
      classList: {
        add: (name) => classes.add(name),
        remove: (name) => classes.delete(name),
        contains: (name) => classes.has(name),
        toggle: (name, enabled) => enabled ? classes.add(name) : classes.delete(name),
      },
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
      contains: (node) => node === dataset,
      addEventListener: (name, callback) => attributes.set(name, callback),
      focus: () => {},
    };
  };
  const areas = ['27128', '27106', '27111', 'other'].map((mapArea) => element({ mapArea }));
  const wards = areas.slice(0, 3).map((area) => element({ mapWard: area.dataset.mapArea }));
  const labels = wards.map((ward) => element({ mapLabel: ward.dataset.mapWard }));
  const buttons = areas.map((area) => element({ areaTarget: area.dataset.mapArea }));
  const listeners = new Map();
  const frames = new Map();
  const motion = { matches: false, addEventListener: (_, callback) => listeners.set('motion', callback) };
  const stage = { scrollHeight: 600 };
  let rootTop = 92;
  const scene = element({});
  scene.style = { removeProperty: (name) => { delete scene.style[name]; }, setProperty: (name, value) => { scene.style[name] = value; } };
  scene.querySelector = () => stage;
  scene.querySelectorAll = (selector) => ({
    '[data-map-area]': areas, '[data-map-ward]': wards,
    '[data-map-label]': labels, '[data-area-target]': buttons,
  })[selector];
  scene.getBoundingClientRect = () => ({ top: rootTop });
  const context = {
    innerWidth: 1440, innerHeight: 900, scrollY: 0,
    document: {
      activeElement: null,
      querySelector: (selector) => selector === '.project-map' ? scene : { getBoundingClientRect: () => ({ height: 72 }) },
      fonts: { ready: { then: () => {} } },
    },
    matchMedia: () => motion,
    addEventListener: (name, callback) => listeners.set(name, callback),
    requestAnimationFrame: (callback) => { frames.set(1, callback); return 1; },
    cancelAnimationFrame: (id) => frames.delete(id),
    window: { scrollTo: ({ top }) => { rootTop -= top - context.scrollY; context.scrollY = top; } },
  };
  runInNewContext(script, context, { timeout: 1000 });
  const selected = () => areas.findIndex((area) => !area.inert);
  const highlights = () => wards.filter((ward) => ward.classList.contains('district-active')).map((ward) => ward.dataset.mapWard);
  const flush = () => { const callback = frames.get(1); frames.clear(); callback?.(); };
  const step = 784;
  for (const index of [0, 1, 2, 3, 2, 0]) {
    rootTop = 92 - step * (index + .1);
    listeners.get('scroll')();
    listeners.get('scroll')();
    assert.equal(frames.size, 1);
    flush();
    assert.equal(selected(), index);
    assert.deepEqual(highlights(), index === 3 ? [] : [areas[index].dataset.mapArea]);
    assert.equal(buttons[index].attributes.get('aria-pressed'), 'true');
  }
  buttons[1].attributes.get('click')();
  assert.equal(selected(), 1);
  flush();
  listeners.get('scroll')();
  motion.matches = true;
  listeners.get('motion')();
  assert.equal(frames.size, 0);
  assert.ok(areas.every((area) => !area.inert && !area.attributes.has('aria-hidden')));
  assert.equal(scene.style.height, undefined);
  motion.matches = false;
  context.innerWidth = 375;
  listeners.get('resize')();
  assert.equal(scene.classList.contains('scroll-enabled'), false);
  context.innerWidth = 1440;
  stage.scrollHeight = 1000;
  listeners.get('resize')();
  assert.equal(scene.classList.contains('scroll-enabled'), false, '内容放不进一屏时不能裁切');
});

for (const locale of locales) {
  test(`${locale.code}：首页地图保留项目入口并与行政区分组一致`, async () => {
    const home = main(await page(locale));
    const groups = Array.from(home.matchAll(/<section\b[^>]*data-map-area="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g));
    const links = groups.flatMap((group) => hrefs(group[2]));
    const projects = (await entries(locale)).filter((entry) => entry.kind === 'project');
    const validLinks = new Set(projects.map((entry) => route(locale, `news/${entry.slug}`)));

    assert.equal(links.length, Math.min(projects.length, 8));
    assert.equal(new Set(links).size, links.length);
    for (const link of links) assert.ok(validLinks.has(link), `地图包含非项目链接 ${link}`);
    assert.match(home, /<svg\b[^>]*aria-hidden="true"[^>]*>/);
    assert.equal((home.match(/class="district district-active\b/g) ?? []).length, groups.filter((group) => group[1] !== 'other').length);
    assert.match(home, /https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\//);
  });

  test(`${locale.code}：画廊和详情共享唯一封面过渡，其他页面保持整页导航`, async () => {
    const content = await entries(locale);
    const projects = content.filter((entry) => entry.kind === 'project');
    const gallery = await page(locale, 'projects');
    const images = projectImages(gallery);
    const router = /<meta\b[^>]*name="astro-view-transitions-enabled"/;
    assert.match(gallery, router);
    assert.match(gallery, /<meta\b[^>]*name="astro-view-transitions-fallback"[^>]*content="none"/);
    assert.equal(images.length, projects.length);
    assert.equal(new Set(images.map((image) => image.name)).size, images.length);

    for (const entry of projects) {
      const detail = await page(locale, 'news', entry.slug);
      assert.match(detail, router);
      const cover = images.find((image) => image.name === `project-image-${entry.slug}`);
      assert.ok(cover?.src, `${entry.slug} 缺少画廊封面过渡`);
      assert.deepEqual(projectImages(detail), [cover], `${entry.slug} 的详情封面未匹配画廊图片`);
    }

    for (const segments of [[], ['news'], ['contact'], ...content.filter((entry) => entry.kind === 'topic').map((entry) => ['news', entry.slug])]) {
      assert.doesNotMatch(await page(locale, ...segments), router);
    }
  });

  test(`${locale.code}：项目和动态各自展示对应内容，并返回正确列表`, async () => {
    const content = await entries(locale);
    const projects = content.filter((entry) => entry.kind === 'project');
    const topics = content.filter((entry) => entry.kind === 'topic');
    assert.ok(projects.length > 0 && topics.length > 0, '测试需要项目和动态内容');

    const projectPage = await page(locale, 'projects');
    const topicPage = await page(locale, 'news');
    const detailPaths = (html) => hrefs(main(html)).filter((href) => href.startsWith(route(locale, 'news'))).sort();
    const expected = (items) => items.map((entry) => route(locale, `news/${entry.slug}`)).sort();

    assert.deepEqual(detailPaths(projectPage), expected(projects));
    assert.deepEqual(detailPaths(topicPage), expected(topics));
    assert.match(projectPage, new RegExp(`<h1\\b[^>]*>${locale.projects}</h1>`));
    assert.match(topicPage, new RegExp(`<h1\\b[^>]*>${locale.topics}</h1>`));
    assert.doesNotMatch(main(projectPage), /id="topics"/);
    assert.doesNotMatch(main(topicPage), /class="gallery"/);

    for (const [entry, destination] of [[projects[0], 'projects'], [topics[0], 'news']]) {
      const detail = main(await page(locale, 'news', entry.slug));
      assert.equal(hrefs(detail)[0], route(locale, destination));
    }

    const home = await page(locale);
    const header = home.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
    assert.ok(header, '首页缺少页头');
    for (const destination of ['projects', 'news']) {
      assert.ok(hrefs(header).includes(route(locale, destination)), `导航缺少 ${destination} 链接`);
      assert.ok(hrefs(main(home)).includes(route(locale, destination)), `首页缺少 ${destination} 列表链接`);
    }
  });

  test(`${locale.code}：列表页包含正确的多语言链接，旧项目锚点可跳转`, async () => {
    for (const destination of ['projects', 'news']) {
      const html = await page(locale, destination);
      const tags = Array.from(html.matchAll(/<link\b[^>]*>/g), (match) => match[0]);
      const canonical = tags.find((tag) => tag.includes('rel="canonical"'))?.match(/href="([^"]+)"/)?.[1];
      assert.ok(canonical, '缺少 canonical');
      assert.equal(new URL(canonical).pathname, route(locale, destination));
      for (const alternate of locales) {
        const tag = tags.find((value) => value.includes(`hreflang="${alternate.lang}"`));
        const href = tag?.match(/href="([^"]+)"/)?.[1];
        assert.ok(href, `缺少 ${alternate.lang} 语言链接`);
        assert.equal(new URL(href).pathname, route(alternate, destination));
      }
    }

    const html = await page(locale, 'news');
    const scripts = Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g), (match) => match[1]);
    const redirect = scripts.find((script) => script.includes('#projects') && script.includes('location'));
    assert.ok(redirect, '缺少旧项目锚点兼容逻辑');
    for (const hash of ['#projects', '#topics', '']) {
      const redirects = [];
      const location = { hash, search: '?ref=test', replace: (target) => redirects.push(target) };
      runInNewContext(redirect, { window: { location } }, { timeout: 1000 });
      assert.deepEqual(redirects, hash === '#projects' ? [`${route(locale, 'projects')}?ref=test`] : []);
    }
  });
}

test('站点地图包含三种语言的项目和动态页', async () => {
  const xml = await readFile(join(root, 'dist', 'sitemap-0.xml'), 'utf8');
  const paths = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => new URL(match[1]).pathname);
  for (const locale of locales) {
    for (const destination of ['projects', 'news']) {
      assert.ok(paths.includes(route(locale, destination)), `站点地图缺少 ${route(locale, destination)}`);
    }
  }
});
