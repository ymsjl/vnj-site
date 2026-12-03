import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { defaultLocale, type Locale } from '../i18n/routing';

/** 去掉内容 id 的语言前缀：'en/novi-kizu' → 'novi-kizu'。 */
export const slugOf = (id: string) => id.slice(id.indexOf('/') + 1);

const byLocale = (locale: Locale) => (entry: { id: string }) => entry.id.startsWith(`${locale}/`);

export const getNews = async (locale: Locale) =>
  (await getCollection('news', byLocale(locale))).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

export const getServices = async (locale: Locale) =>
  (await getCollection('services', byLocale(locale))).sort((a, b) => a.data.order - b.data.order);

const markdownImage = /!\[[^\]]*\]\(([^)\s]+)[^)]*\)/g;

/** 项目所在地：项目文章正文除图片外只有地址一段文字。 */
export const projectLocation = (entry: CollectionEntry<'news'>) =>
  (entry.body ?? '')
    .replace(markdownImage, '')
    .split(/\n{2,}/)
    .map((text) => text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`#>\\]/g, '').trim())
    .filter(Boolean)
    .join(' ');

export const getCompany = async (locale: Locale) => {
  const entry = await getEntry('company', locale);
  const fallback = await getEntry('company', defaultLocale);
  if (!entry || !fallback) throw new Error(`Missing company data for ${locale}`);
  // 官网部分段落未翻译；与日文原文完全一致时按日文标注 lang。
  const langOf = (value: string, original: string): Locale => (locale !== defaultLocale && value === original ? defaultLocale : locale);
  return { data: entry.data, original: fallback.data, langOf };
};
