import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const component = await readFile(join(root, 'src', 'components', 'home', 'Businesses.astro'), 'utf8');

test('首页业务区使用横向图片的 2×2 桌面卡片布局', () => {
  assert.match(component, /<p class="service-subtitle">\{service\.data\.subtitle\}<\/p>/);
  assert.match(component, /\.services ul \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/s);
  assert.match(component, /\.service-link img \{[^}]*aspect-ratio: 4 \/ 3/s);
});

test('首页业务卡片在小屏切换为单列', () => {
  assert.match(component, /@media \(max-width: 670px\) \{[\s\S]*?\.services ul \{ grid-template-columns: minmax\(0, 1fr\) \}/);
});

test('首页业务区使用贴近页面两侧的窄边距', () => {
  assert.match(component, /\.businesses > \.wrap \{[^}]*width: min\(1450px, calc\(100% - 24px\)\)/s);
});

test('关于区块上下留白加倍并在下边缘有贯穿全页的分割线', () => {
  assert.match(component, /\.about \{[^}]*padding-block: clamp\(80px, 12vw, 176px\)/s);
  assert.match(component, /\.about::after \{[^}]*width: 100vw/s);
});

test('关于区块右侧使用简洁的建筑线框 SVG', () => {
  assert.match(component, /<figure class="about-skyline"(?:\s[^>]*)?>/);
  assert.match(component, /<svg class="about-skyline__drawing"[^>]*aria-hidden="true"[^>]*>/);
  assert.equal(component.match(/<g class="tower /g)?.length, 4);
  assert.match(component, /\.about \{[^}]*grid-template-columns: minmax\(0, 1fr\) minmax\(260px, \.48fr\) minmax\(280px, \.56fr\)/s);
});

test('关于区块在小屏将建筑线框移到文案下方', () => {
  assert.match(component, /@media \(max-width: 670px\) \{[\s\S]*?\.about-skyline \{[\s\S]*?grid-row: 3/);
});
