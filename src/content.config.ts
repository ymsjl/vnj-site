import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const locale = z.enum(['ja', 'en', 'zh']);

// 文件按 <locale>/<id>.md 存放，三种语言用同一个 id 关联。
const news = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    kind: z.enum(['project', 'topic']),
    thumbnail: z.url(),
    cover: z.url(),
    // 官网部分译文缺失时仍显示日文；记录实际语言以输出正确的 lang 属性。
    titleLang: locale,
    bodyLang: locale,
    source: z.url().optional(),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    order: z.number().int(),
    card: z.url(),
    hero: z.url(),
    sections: z
      .array(
        z.object({
          heading: z.string(),
          headingPlacement: z.enum(['right', 'kicker']).optional(),
          theme: z.enum(['light', 'dark']).optional(),
          mediaPosition: z.enum(['left', 'right']).optional(),
          variant: z.enum(['split', 'text-only', 'media-only']).optional(),
          paragraphs: z.array(z.string()),
          image: z.url().optional(),
          lang: locale,
        }),
      )
      .min(1),
    source: z.url().optional(),
  }),
});

const company = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/company' }),
  schema: z.object({
    whoWeAre: z.object({ title: z.string(), body: z.string() }),
    about: z.object({
      title: z.string(),
      intro: z.string(),
      image: z.url(),
      message: z.object({ title: z.string(), body: z.string(), image: z.url() }),
      mission: z.object({ title: z.string(), body: z.string() }),
      profileImages: z.array(z.url()),
      profile: z.array(z.object({ label: z.string(), value: z.string() })),
    }),
    source: z.url().optional(),
  }),
});

export const collections = { news, services, company };
