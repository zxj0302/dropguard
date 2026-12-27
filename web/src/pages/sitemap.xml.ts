import type { APIRoute } from 'astro';
import { CATEGORY_GUIDES, PLATFORM_GUIDES } from '@/data/guides';
import { VERIFIED_LAW_FIRMS, getFirmMatches } from '@/data/lawFirms';
import { EXTREME_BRANDS, slugifyTerm } from '@/data/trademarks';
import { LAST_MOD, SITE_URL } from '@/lib/constants';

interface SitemapRoute {
  path: string;
  priority: string;
  changefreq: string;
}

export const GET: APIRoute = () => {
  const routes: SitemapRoute[] = [
    { path: '/', priority: '1.0', changefreq: 'weekly' },
    { path: '/zh/', priority: '1.0', changefreq: 'weekly' },
    { path: '/trademark-checker/', priority: '0.9', changefreq: 'weekly' },
    { path: '/zh/trademark-checker/', priority: '0.9', changefreq: 'weekly' },
    { path: '/margin-calculator/', priority: '0.9', changefreq: 'weekly' },
    { path: '/zh/margin-calculator/', priority: '0.9', changefreq: 'weekly' },
    { path: '/breakeven-roas-calculator/', priority: '0.9', changefreq: 'weekly' },
    { path: '/zh/breakeven-roas-calculator/', priority: '0.9', changefreq: 'weekly' },
    { path: '/shopify-theme-detector/', priority: '0.8', changefreq: 'weekly' },
    { path: '/zh/shopify-theme-detector/', priority: '0.8', changefreq: 'weekly' },
    { path: '/privacy/', priority: '0.4', changefreq: 'monthly' },
    { path: '/zh/privacy/', priority: '0.4', changefreq: 'monthly' },
    { path: '/terms/', priority: '0.4', changefreq: 'monthly' },
    { path: '/zh/terms/', priority: '0.4', changefreq: 'monthly' },
    { path: '/trademark/', priority: '0.8', changefreq: 'weekly' },
    { path: '/zh/trademark/', priority: '0.8', changefreq: 'weekly' },
  ];

  for (const entry of EXTREME_BRANDS) {
    const slug = slugifyTerm(entry.term);
    if (!slug) continue;
    routes.push({ path: `/trademark/${slug}/`, priority: '0.7', changefreq: 'monthly' });
    routes.push({ path: `/zh/trademark/${slug}/`, priority: '0.7', changefreq: 'monthly' });
  }

  routes.push({ path: '/tro-law-firms/', priority: '0.8', changefreq: 'monthly' });
  routes.push({ path: '/zh/tro-law-firms/', priority: '0.8', changefreq: 'monthly' });

  for (const firm of VERIFIED_LAW_FIRMS) {
    if (getFirmMatches(firm.queryToken).length === 0) continue;
    routes.push({ path: `/tro-law-firms/${firm.slug}/`, priority: '0.7', changefreq: 'monthly' });
    routes.push({ path: `/zh/tro-law-firms/${firm.slug}/`, priority: '0.7', changefreq: 'monthly' });
  }

  routes.push({ path: '/guides/', priority: '0.8', changefreq: 'weekly' });
  routes.push({ path: '/zh/guides/', priority: '0.8', changefreq: 'weekly' });

  for (const catGuide of CATEGORY_GUIDES) {
    routes.push({ path: `/guides/${catGuide.slug}/`, priority: '0.7', changefreq: 'monthly' });
    routes.push({ path: `/zh/guides/${catGuide.slug}/`, priority: '0.7', changefreq: 'monthly' });
  }

  for (const platGuide of PLATFORM_GUIDES) {
    routes.push({ path: `/guides/${platGuide.slug}/`, priority: '0.8', changefreq: 'monthly' });
    routes.push({ path: `/zh/guides/${platGuide.slug}/`, priority: '0.8', changefreq: 'monthly' });
  }

  const urls = routes
    .map(
      (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${LAST_MOD}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};
