import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const component = await readFile(join(root, 'src', 'components', 'home', 'Businesses.astro'), 'utf8');
const services = await readFile(join(root, 'src', 'components', 'home', 'Services.astro'), 'utf8');

test('首页业务区使用横向图片的 2×2 桌面卡片布局', () => {
  assert.match(services, /<p class="service-subtitle">\{service\.data\.subtitle\}<\/p>/);
  assert.match(services, /\.services ul \{[^}]*grid-template-columns: repeat\(4, minmax\(0, 1fr\)\)/s);
  assert.match(services, /\.service-link img \{[^}]*aspect-ratio: 3 \/ 2/s);
});

test('首页业务卡片在小屏切换为单列', () => {
  assert.match(services, /@media \(max-width: 670px\) \{[\s\S]*?\.services ul \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\)/);
});

test('业务区节标题使用全站统一 section-title 字体样式', () => {
  assert.match(services, /<h2 id="service-title" class="section-title service-section-title">/);
  assert.doesNotMatch(services, /\.service-section-title \{[^}]*font-size:/s);
});

test('首页业务区使用贴近页面两侧的窄边距', () => {
  assert.match(component, /\.businesses > \.wrap \{[^}]*width: min\(1450px, calc\(100% - 24px\)\)/s);
});

test('关于区块上下留白减半', () => {
  assert.match(component, /\.about \{[^}]*padding-block: clamp\(40px, 6vw, 88px\)/s);
});

test('关于区块右侧使用简洁的建筑线框 SVG', () => {
  assert.match(component, /<figure class="about-skyline"(?:\s[^>]*)?>/);
  assert.match(component, /<svg[\s\S]*?class="about-skyline__drawing"[\s\S]*?aria-hidden="true"[\s\S]*?>/);
  assert.equal(component.match(/<g class="tower /g)?.length, 4);
  assert.match(component, /<g class="stadium">/);
  assert.doesNotMatch(component, /M118 128h102/);
  const normalized = component.replace(/\s+/g, '');
  assert.ok(normalized.includes('.about{') &&
    normalized.includes('grid-template-columns:minmax(0,1fr)minmax(340px,0.72fr)'));
  assert.match(component, /\.about > div:nth-child\(2\) \{[^}]*grid-row: 2/s);
});

test('关于区块在小屏将建筑线框移到文案下方', () => {
  assert.match(component, /@media \(max-width: 670px\) \{[\s\S]*?\.about-skyline \{[\s\S]*?grid-row: 3/);
});
