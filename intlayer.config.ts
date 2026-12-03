import { Locales, type IntlayerConfig } from 'intlayer';

const config: IntlayerConfig = {
  internationalization: {
    locales: [Locales.JAPANESE, Locales.ENGLISH, Locales.CHINESE],
    defaultLocale: Locales.JAPANESE,
  },
  routing: {
    // 日文在根路径，其余语言带前缀，与 www.vnj.jp 现有 URL 保持一致。
    mode: 'prefix-no-default',
    // 静态站点只由 URL 决定语言，不根据 cookie / 浏览器语言自动跳转。
    enableProxy: false,
    storage: false,
  },
};

export default config;
