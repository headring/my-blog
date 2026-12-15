import { defineConfig } from 'astro/config';
export default defineConfig({ site: 'https://headring-blog.vercel.app', i18n: { defaultLocale: 'ko', locales: ['ko', 'en', 'ja'], routing: { prefixDefaultLocale: true } } });
