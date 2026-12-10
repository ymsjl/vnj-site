import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import test from 'node:test';

const root = resolve(import.meta.dirname, '..');
const journal = await readFile(join(root, 'src', 'components', 'home', 'Journal.astro'), 'utf8');
const topics = await readFile(join(root, 'src', 'components', 'home', 'Topics.astro'), 'utf8');
const page = await readFile(join(root, 'src', 'pages', '[...lang]', 'index.astro'), 'utf8');

test('首页新闻区由独立 Topics 组件渲染', () => {
  assert.match(page, /import Topics from ['"].*Topics\.astro['"]/);
  assert.match(page, /<Topics locale=\{locale\} \/>/);
  assert.doesNotMatch(journal, /<section id="topics"/);
  assert.doesNotMatch(journal, /<EntryLink/);
});

test('Topics 组件保留原新闻区语义和双列布局', () => {
  assert.match(topics, /<section id="topics" class="news" aria-labelledby="news-title">/);
  assert.match(topics, /topics\.map\(\(entry\) =>/);
  assert.match(topics, /variant="row"/);
  assert.match(topics, /\.news ul \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/s);
});
