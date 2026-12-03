import { getLocalizedUrl } from 'intlayer';

export const locales = ['ja', 'en', 'zh'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ja';

// 官网中文版是繁体（zh_TW），URL 沿用 /zh/。
export const htmlLang: Record<Locale, string> = { ja: 'ja', en: 'en', zh: 'zh-Hant' };
export const localeName: Record<Locale, string> = { ja: '日本語', en: 'English', zh: '繁體中文' };

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);

/** `[...lang]` 路由参数：日文为 undefined（根路径），其余为语言代码。 */
export const langParam = (locale: Locale) => (locale === defaultLocale ? undefined : locale);

export const localeFromParam = (param: string | undefined): Locale => {
  const locale = param ?? defaultLocale;
  if (!isLocale(locale)) throw new Error(`Unknown locale: ${param}`);
  return locale;
};

export const localeStaticPaths = () => locales.map((locale) => ({ params: { lang: langParam(locale) }, props: { locale } }));

/** 生成带语言前缀、以斜杠结尾的站内路径，例如 path('/about/', 'en') → '/en/about/'。 */
export const path = (target: string, locale: Locale) => {
  const url = getLocalizedUrl(target, locale) as string;
  const [pathname, hash] = url.split('#');
  const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return hash === undefined ? withSlash : `${withSlash}#${hash}`;
};

/** 同一页面在所有语言下的路径，用于 hreflang 与语言切换。 */
export const alternatesFor = (target: string) => Object.fromEntries(locales.map((locale) => [locale, path(target, locale)])) as Record<Locale, string>;

/** 内容语言与页面语言不同时才需要输出 lang 属性。 */
export const langAttr = (contentLang: Locale, pageLocale: Locale) => (contentLang === pageLocale ? undefined : htmlLang[contentLang]);

export const formatDate = (date: Date) => date.toISOString().slice(0, 10).replaceAll('-', '.');
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
