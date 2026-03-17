#!/usr/bin/env node
/**
 * Generates robots.txt and sitemap.xml with the production URL.
 * Run before build. Uses VITE_APP_URL from env (set in .env or build config).
 */
import { writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { loadEnv } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const publicDir = join(root, 'public');

const env = loadEnv(process.env.NODE_ENV || 'production', root, '');
const baseUrl = (env.VITE_APP_URL || 'https://your-domain.com').replace(/\/$/, '');

mkdirSync(publicDir, { recursive: true });

writeFileSync(join(publicDir, 'robots.txt'), `User-agent: *
Allow: /
Sitemap: ${baseUrl}/sitemap.xml
`);

writeFileSync(join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy.html</loc>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
`);

console.log(`Generated robots.txt and sitemap.xml for ${baseUrl}`);
