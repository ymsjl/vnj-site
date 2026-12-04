# VNJ 集团官网

基于 Astro 7 的静态站点：Intlayer 负责日 / 英 / 中三语，Tailwind CSS 4 负责样式，项目与业务内容用 Markdown 维护。

## 环境

- Node.js 24（Astro 7 要求 `>=22.23.4`，见 `.nvmrc`）
- 首次安装：`pnpm install`（pnpm 12；构建脚本许可见 `pnpm-workspace.yaml`）

| 命令 | 作用 |
| --- | --- |
| `pnpm run dev` | 本地开发，默认 http://localhost:4321 |
| `pnpm run build` | 生成静态站点到 `dist/` |
| `pnpm run preview` | 预览构建结果 |
| `pnpm run check` | Astro 与 TypeScript 类型检查 |
| `pnpm run content:import` | 从现官网 www.vnj.jp 重新抓取三语内容（会覆盖 `src/content/` 下的 news、services、company） |

## Cloudflare Workers 部署

项目输出静态文件，无需 Cloudflare SSR 适配器。`wrangler.jsonc` 将 `dist/` 配置为静态资源目录，并使用站点的 `404.html` 处理不存在的页面。

- 根目录：仓库根目录（控制台中为 `/`）。
- 构建命令：`pnpm run build`。
- 部署命令：`npx wrangler deploy`。
- `wrangler.jsonc` 中的 `name` 必须与 Cloudflare 控制台中关联的 Worker 名称一致；默认填写 `vnj-site`，不是构建令牌名称。
- `package.json` 的 `packageManager` 固定为 `pnpm@12.4.2`，Cloudflare Workers Builds 会据此选择版本。若控制台设置了 `PNPM_VERSION`，请保持一致。
- Node.js 由 `.nvmrc` 指定为 24；静态页面构建无需额外环境变量，联系表单仍需按下文配置。

若安装阶段报 `packages field missing or empty`，先检查日志中的 pnpm 版本。不要只更改构建命令：自动执行的 `pnpm install --frozen-lockfile` 发生在构建命令之前。仓库使用 pnpm 12 的构建脚本许可配置，不应沿用平台默认的 pnpm 9。

## 目录

```
src/
  assets/city.jpg            首页 Hero 城市图（构建时自动压缩为 webp）
  components/
    home/                    首页区块：Hero、Businesses（WHO WE ARE + 业务）、Journal（项目 + 动态）
    SiteHeader / ContactBand / SiteFooter / EntryLink
  content/
    news/<语言>/<id>.md       项目与动态，frontmatter 的 kind 为 project 或 topic
    services/<语言>/<id>.md   四项业务，共用一个页面模板
    company/<语言>.json       WHO WE ARE 与关于我们页面数据
  content.config.ts          内容集合 schema
  i18n/
    routing.ts               语言列表、路径生成 path()、日期格式
    site.content.ts          界面文案（Intlayer 字典）
  layouts/BaseLayout.astro   <head>、hreflang、页头页尾
  lib/content.ts             按语言读取与排序内容
  pages/
    [...lang]/index.astro              首页
    [...lang]/about/index.astro        关于我们
    [...lang]/service/[id]/index.astro 业务详情模板
    [...lang]/news/index.astro         项目与动态列表
    [...lang]/news/[id]/index.astro    详情（渲染 Markdown）
    [...lang]/contact/index.astro      联系表单
    404.astro
  styles/global.css          设计令牌（颜色、字体）和共用组件类
```

## 多语言

- 日文为默认语言，不带前缀：`/about/`；英文 `/en/about/`；中文（繁体）`/zh/about/`。
- 页面通过 `[...lang]` 参数生成三种语言版本，组件内用 `useIntlayer('site', locale)` 读取界面文案。
- 站内链接一律用 `path('/about/', locale)` 生成，不要手写前缀。
- 构建时由 `@astrojs/sitemap` 生成 `sitemap-index.xml`，其中包含三语 hreflang，并排除 404 页。
- 官网部分内容没有译文，仍为日文。导入脚本会在 frontmatter 记录 `titleLang`、`bodyLang` 或 `lang`，页面据此输出正确的 `lang` 属性。

## 内容维护

**新增项目或动态**：在 `src/content/news/ja/` 新建 `<id>.md`，按需在 `en/`、`zh/` 放同名文件。

```md
---
title: "中央区本町 NOVI HONMACHI"
date: "2026-02-10"
kind: "project"            # project 或 topic
thumbnail: "https://…/thumb.jpg"
cover: "https://…/cover.jpg"
titleLang: "ja"
bodyLang: "ja"
---

正文使用 Markdown。
```

某种语言缺少该篇文件时，该语言不会生成对应页面，hreflang 也会自动省略。

项目页（`/news/`）用画廊网格展示 `kind: "project"` 的条目：图片取 `cover`，标题下方的所在地取正文中的文字段落（正文图片不计入）。

**修改业务**：编辑 `src/content/services/<语言>/<id>.md`。`sections` 中每段的 `paragraphs` 用空行分段。

**修改界面文案**：编辑 `src/i18n/site.content.ts`。

> 注意：`pnpm run content:import` 会覆盖手工修改。正式切换到本站维护内容后，应停用该脚本。

## 上线前待办

- 现官网新闻 URL 是编码后的日文 slug（如 `/en/news/%e9%98%bf%e6%b3%a2%e5%ba%a7/`），本站改为 ASCII id（如 `/en/news/novi-awaza/`），需要按 `scripts/import-vnj.mjs` 中的 `NEWS_IDS` 配置 301 重定向。
- 除 Hero 外，图片目前仍外链 www.vnj.jp 作为占位，且原图分辨率偏低。拿到正式素材后放入 `src/assets`，改用 Astro 的 `image()` / `<Image>` 在构建期优化。
- 联系表单（`/contact/`）的提交地址由环境变量 `PUBLIC_CONTACT_ENDPOINT` 指定（参考 `.env.example`），可对接 Formspree、Web3Forms 或自建接口，以 FormData 格式 POST 提交 company、name、email、message、language 五个字段。未设置时，发送按钮处于禁用状态。上线前需要选定服务并配置此变量。
- Hero 标题、导语和界面文案的日文、中文版本由开发者翻译，需要审校。
