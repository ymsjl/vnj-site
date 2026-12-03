// 从 www.vnj.jp 导入三语内容，生成 src/content 下的 Markdown / JSON。
// 用法：pnpm run content:import
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://www.vnj.jp';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src', 'content');
const LOCALES = { ja: '/', en: '/en/', zh: '/zh/' };
const SOURCE_LOCALE = 'ja';

// 官网 slug 多为编码后的日文，这里给每篇文章一个稳定的 ASCII ID，三语共用。
const NEWS_IDS = {
  '島之内': 'novi-dotonbori',
  '西九条　novi-nishikujo': 'novi-nishikujo',
  '浪速区恵美須': 'novi-ebisu',
  'sample-news2': 'novi-kizu',
  '本町四丁目': 'novi-honmachi',
  '阿波座': 'novi-awaza',
  '平野': 'novi-center',
  '南久空寺': 'novi-minami-kyuhoji',
  '366': 'novi-by-topaz-dotonbori-grand-opening',
  '359': 'morgan-stanley-japan-summit-2026',
  '代表-中尾-暁勇がforbes-global-allianceより認定': 'forbes-global-alliance-recognition',
  'morgan-stanley関係者を招き、大阪にて視察・意見交換を行': 'morgan-stanley-osaka-site-visit',
  'morgan-stanley-東京サミットにて代表が参加しました': 'morgan-stanley-tokyo-summit',
};

// 首页业务卡片的顺序与竖图来自官网首页 .cb_service_category_list。
const SERVICES = [
  { id: 'property-development', card: '/wp-content/uploads/2026/03/s01.jpg' },
  { id: 'real-estate-investment', card: '/wp-content/uploads/2026/03/s02.jpg' },
  { id: 'real-estate-consulting', card: '/wp-content/uploads/2026/02/osaka-center.jpg' },
  { id: 'hospitality-brand-management', card: '/wp-content/uploads/2026/01/service05.jpg' },
];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  });
const absolute = (url) => (url.startsWith('/') ? ORIGIN + url : url);
const clean = (html) => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '');
const text = (html) =>
  decode(clean(html).replace(/<br\s*\/?>\s*/gi, '\n').replace(/<[^>]+>/g, ''))
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .trim();
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`, 'i'))?.[1];
const between = (html, start, end) => {
  const i = html.indexOf(start);
  if (i < 0) return '';
  const j = html.indexOf(end, i + start.length);
  return html.slice(i + start.length, j < 0 ? undefined : j);
};
const must = (value, label) => {
  if (value === undefined || value === null || value === '') throw new Error(`没有解析到：${label}`);
  return value;
};

// 优先取 srcset 中最大的图，而不是 WordPress 的 300px 中图。
function bestImage(tag) {
  const srcset = attr(tag, 'srcset');
  if (srcset) {
    const best = srcset
      .split(',')
      .map((part) => part.trim().split(/\s+/))
      .map(([url, w]) => ({ url, w: parseInt(w, 10) || 0 }))
      .sort((a, b) => b.w - a.w)[0];
    if (best?.url) return absolute(decode(best.url));
  }
  return absolute(decode(attr(tag, 'src') ?? ''));
}

function htmlToMarkdown(html) {
  let s = clean(html)
    .replace(/<img\b[^>]*>/gi, (tag) => `\n\n![${decode(attr(tag, 'alt') ?? '')}](${encodeURI(decodeURI(bestImage(tag)))})\n\n`)
    .replace(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, inner) => `[${text(inner)}](${absolute(decode(href))})`)
    .replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<h([2-4])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level, inner) => `\n\n${'#'.repeat(Number(level))} ${text(inner)}\n\n`)
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>\s*/gi, '\\\n')
    .replace(/<\/(p|div|ul|ol|li|table|tr)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
  s = decode(s)
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\\\n(?=\n|$)/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return s;
}

const yamlValue = (value, indent) => {
  if (Array.isArray(value)) {
    if (!value.length) return ' []';
    return value
      .map((item) => {
        if (item && typeof item === 'object') {
          const entries = Object.entries(item).filter(([, v]) => v !== undefined);
          const pad = ' '.repeat(indent + 2);
          return entries.map(([k, v], i) => `\n${i ? pad : `${' '.repeat(indent)}- `}${k}:${yamlValue(v, indent + 4)}`).join('');
        }
        return `\n${' '.repeat(indent)}- ${JSON.stringify(item)}`;
      })
      .join('');
  }
  if (typeof value === 'string') return ` ${JSON.stringify(value)}`;
  return ` ${value}`;
};
const frontmatter = (data) =>
  `---\n${Object.entries(data)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}:${yamlValue(v, 2)}`)
    .join('\n')}\n---\n`;

async function get(path) {
  const url = path.startsWith('http') ? path : ORIGIN + path;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'vnj-site-content-import' } });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.text();
    } catch (error) {
      if (attempt >= 3) throw error;
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

async function write(file, body) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, body.endsWith('\n') ? body : body + '\n', 'utf8');
}

async function importNews() {
  const result = {};
  for (const [locale, prefix] of Object.entries(LOCALES)) {
    const items = [];
    for (let page = 1; ; page++) {
      const html = await get(`${prefix}news/${page > 1 ? `page/${page}/` : ''}`);
      const list = between(html, '<section id="archive_news">', '</section>');
      for (const block of list.split('<div class="item"').slice(1)) {
        const href = must(block.match(/<h2 class="title"><a href="([^"]+)"/)?.[1], 'news href');
        const slug = decodeURIComponent(href.replace(/\/$/, '').split('/').pop()).toLowerCase();
        const id = NEWS_IDS[slug];
        if (!id) throw new Error(`未登记的文章 slug：${slug}，请在 NEWS_IDS 中补充稳定 ID`);
        items.push({
          id,
          href,
          title: text(must(block.match(/<h2 class="title">([\s\S]*?)<\/h2>/)?.[1], `${id} title`)),
          date: must(block.match(/<time[^>]*>([\d.]+)<\/time>/)?.[1], `${id} date`).replaceAll('.', '-'),
          thumbnail: absolute(attr(must(block.match(/<img\b[^>]*>/)?.[0], `${id} image`), 'src')),
          kind: /news_category\/informations\//.test(block) ? 'topic' : 'project',
        });
      }
      if (!html.includes(`${prefix}news/page/${page + 1}/`)) break;
    }
    for (const item of items) {
      const html = await get(item.href);
      const header = html.match(/<div id="single_post_header_image">\s*(<img\b[^>]*>)/)?.[1];
      const body = between(html, '<div class="post_content clearfix">', '<div id="next_prev_post"');
      item.cover = header ? bestImage(header) : item.thumbnail;
      item.body = htmlToMarkdown(body);
    }
    result[locale] = items;
    console.log(`news ${locale}: ${items.length}`);
  }
  return result;
}

async function importServices() {
  const result = {};
  for (const [locale, prefix] of Object.entries(LOCALES)) {
    result[locale] = [];
    for (const [order, service] of SERVICES.entries()) {
      const html = clean(await get(`${prefix}service/${service.id}/`));
      const header = between(html, '<div id="single_service_header"', '<div id="bread_crumb"');
      const main = between(html, '<article id="single_service_main_content">', '</article>');
      const sections = main
        .split('<div class="lp2_content">')
        .slice(1)
        .map((block) => {
          const image = block.match(/<div class="shutter_image[\s\S]*?(<img\b[^>]*>)/)?.[1];
          return {
            heading: text(block.match(/<h3 class="catch[^"]*">([\s\S]*?)<\/h3>/)?.[1] ?? ''),
            paragraphs: [...block.matchAll(/<div class="post_col post_col-2">([\s\S]*?)<\/div>/g)]
              .map((m) => m[1])
              .filter((col) => !/<h3/.test(col))
              .flatMap((col) => col.split(/<\/p>|<p>/))
              .map(text)
              .filter(Boolean),
            image: image ? bestImage(image) : undefined,
          };
        })
        .filter((section) => section.heading || section.paragraphs.length);
      if (!sections.length) throw new Error(`业务页没有解析到内容：${prefix}service/${service.id}/`);
      result[locale].push({
        id: service.id,
        title: text(must(header.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1], `${service.id} title`)),
        subtitle: text(header.match(/<p class="sub_title">([\s\S]*?)<\/p>/)?.[1] ?? ''),
        order: order + 1,
        card: absolute(service.card),
        hero: bestImage(must(header.match(/<img\b[^>]*>/)?.[0], `${service.id} hero`)),
        sections,
      });
    }
    console.log(`services ${locale}: ${result[locale].length}`);
  }
  return result;
}

async function importCompany() {
  const result = {};
  for (const [locale, prefix] of Object.entries(LOCALES)) {
    const home = clean(await get(prefix));
    const who = between(home, 'WHO WE ARE</h3>', 'design_arrow_button');
    const about = clean(await get(`${prefix}about/`));
    const header = between(about, '<div id="page_header"', '<article id="page_contents">');
    const message = between(about, 'id="company_message"', 'id="profile"');
    const missionBlock = between(about.slice(about.indexOf('id="profile"')), '<div class="post_row', 'id="profile"');
    const table = between(about, '<tbody>', '</tbody>');
    const profileImages = [...between(about, 'shutter_image inview col2', 'lp_content').matchAll(/<img\b[^>]*>/g)].map((m) => bestImage(m[0]));
    const label = (name) => `${locale} ${name}`;
    result[locale] = {
      whoWeAre: {
        title: text(must(who.match(/<h3 class="catch[^"]*">([\s\S]*?)<\/h3>/)?.[1], label('who title'))),
        body: text(must(who.match(/<div class="post_col post_col-2">\s*<p>([\s\S]*?)<\/p>/)?.[1], label('who body'))),
      },
      about: {
        title: text(must(header.match(/<h2 class="catch[^"]*">([\s\S]*?)<\/h2>/)?.[1], label('about title'))),
        intro: text(must(header.match(/<div class="desc">([\s\S]*?)<\/div>/)?.[1], label('about intro'))),
        image: bestImage(must(header.match(/<div class="image">[\s\S]*?(<img\b[^>]*>)/)?.[1], label('about image'))),
        message: {
          title: text(must(message.match(/<h3 class="catch[^"]*">([\s\S]*?)<\/h3>/)?.[1], label('message title'))),
          body: text(must(message.match(/<div class="post_col post_col-2[^"]*">([\s\S]*?)<div class="post_col/)?.[1], label('message body')).replace(/<\/p>\s*<p>/g, '\n\n')),
          image: bestImage(must(message.match(/<img\b[^>]*>/)?.[0], label('message image'))),
        },
        mission: {
          title: text(must(missionBlock.match(/<h3 class="catch[^"]*">([\s\S]*?)<\/h3>/)?.[1], label('mission title'))),
          body: text(must(missionBlock.match(/<div class="post_col post_col-2 slide_up_animation">([\s\S]*?)<\/div>/)?.[1], label('mission body'))),
        },
        profileImages,
        profile: [...table.matchAll(/<tr>\s*<th[^>]*>([\s\S]*?)<\/th>\s*<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => ({ label: text(m[1]), value: text(m[2]) })),
      },
    };
    console.log(`company ${locale}: ${result[locale].about.profile.length} profile rows`);
  }
  return result;
}

// 官网未翻译的段落会直接显示日文；记录正文实际语言，页面据此设置 lang。
const languageOf = (locale, value, sourceValue) => (locale !== SOURCE_LOCALE && value === sourceValue ? SOURCE_LOCALE : locale);

const [news, services, company] = await Promise.all([importNews(), importServices(), importCompany()]);

for (const dir of ['news', 'services', 'company']) await rm(join(CONTENT, dir), { recursive: true, force: true });

for (const [locale, items] of Object.entries(news)) {
  for (const item of items) {
    const source = news[SOURCE_LOCALE].find((s) => s.id === item.id);
    const data = {
      title: item.title,
      date: item.date,
      kind: item.kind,
      thumbnail: item.thumbnail,
      cover: item.cover,
      titleLang: languageOf(locale, item.title, source?.title),
      bodyLang: languageOf(locale, item.body, source?.body),
      source: item.href,
    };
    await write(join(CONTENT, 'news', locale, `${item.id}.md`), `${frontmatter(data)}\n${item.body}\n`);
  }
}

for (const [locale, items] of Object.entries(services)) {
  for (const item of items) {
    const source = services[SOURCE_LOCALE].find((s) => s.id === item.id);
    const sections = item.sections.map((section, i) => ({
      ...section,
      lang: languageOf(locale, JSON.stringify(section), JSON.stringify(source?.sections[i])),
    }));
    const { id, ...data } = item;
    await write(join(CONTENT, 'services', locale, `${id}.md`), frontmatter({ ...data, sections, source: `${ORIGIN}${LOCALES[locale]}service/${id}/` }));
  }
}

for (const [locale, data] of Object.entries(company)) {
  await write(join(CONTENT, 'company', `${locale}.json`), JSON.stringify({ ...data, source: `${ORIGIN}${LOCALES[locale]}about/` }, null, 2));
}

console.log('done');
