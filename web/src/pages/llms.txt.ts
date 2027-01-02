import type { APIRoute } from 'astro';
import { PLATFORM_GUIDES } from '@/data/guides';
import { VERIFIED_LAW_FIRMS } from '@/data/lawFirms';
import { EXTREME_BRANDS, slugifyTerm } from '@/data/trademarks';
import {
  CWS_BASE_URL,
  DEFAULT_API_BASE,
  SITE_URL,
  SUPPORT_ISSUES_URL,
  VERSION,
} from '@/lib/constants';

export const GET: APIRoute = () => {
  const featured = EXTREME_BRANDS.slice(0, 12);
  const body = `# DropGuard

> Free Trademark & Illinois TRO Infringement Checker and 1688 Margin & Break-even CPA Workbench for cross-border sellers on Amazon, Etsy, TikTok Shop, Shopify, and 1688 (Web + Chrome Extension v${VERSION}, bilingual EN / zh-Hans).

DropGuard screens product titles against 100,000+ USPTO and TRO trademark records using anti-evasion decoding, Damerau-Levenshtein fuzzy matching, and contextual disambiguation, and models 1688 ex-works manufacturing costs (18%-28% of retail) and break-even Meta/TikTok CPA caps (65% of gross profit) across 19 currencies. The free Chrome Extension (v${VERSION}) also includes Shopify Store Insights and 30+ catalog batch scanning as free bonuses.

## Core Tools (English & Simplified Chinese)
- [DropGuard Workbench (EN)](${SITE_URL}/): Free Trademark & TRO Checker and 1688 Margin & Break-even CPA Calculator.
- [DropGuard 简体中文工作台 (ZH)](${SITE_URL}/zh/): Bilingual Chinese workbench for Amazon, Etsy, TikTok Shop, Shopify & 1688 sellers.
- [Trademark & TRO Checker (EN)](${SITE_URL}/trademark-checker/): Supports ?q= URL auto-scan, 500-char titles, and offline EXTREME TRO fallback.
- [商标与 TRO 排查工具 (ZH)](${SITE_URL}/zh/trademark-checker/): Chinese mirror of the live trademark & TRO scanner.
- [Shopify Profit Margin Calculator (EN)](${SITE_URL}/margin-calculator/): 19 currencies, 2-decimal parity, and 1-click Trademark Risk cross-link.
- [Shopify 利润计算器 (ZH)](${SITE_URL}/zh/margin-calculator/): Chinese 1688 margin and break-even CPA calculator.
- [Break-Even ROAS Calculator (EN)](${SITE_URL}/breakeven-roas-calculator/): Pure BE ROAS (1 / Gross Margin %) and 65% gross-profit CPA floor across 19 currencies.
- [保本 ROAS 计算器 (ZH)](${SITE_URL}/zh/breakeven-roas-calculator/): Chinese break-even ROAS and conservative CPA floor calculator.
- [Shopify Theme Detector (EN)](${SITE_URL}/shopify-theme-detector/): Free Shopify storefront theme, currency, and platform detector with Extension v${VERSION} batch scan fallback.
- [Shopify 主题检测器 (ZH)](${SITE_URL}/zh/shopify-theme-detector/): Chinese Shopify theme and store currency detector.

## Verified pSEO Reference Guides
- [EXTREME TRO Brand Index (${EXTREME_BRANDS.length} brands)](${SITE_URL}/trademark/): Verified EXTREME-risk brand pages strictly sourced from DropGuard’s dataset.
- [TRO Law Firms Reference (${VERIFIED_LAW_FIRMS.length} cited firms)](${SITE_URL}/tro-law-firms/): Reference guides for GBC, Keith, AMS, and Sullivan based strictly on dataset citations.
- [E-Commerce Compliance Guides](${SITE_URL}/guides/): 5 category guides and 5 platform guides (Amazon, Etsy, TikTok Shop, Shopify IP, Shopify + 1688).
${PLATFORM_GUIDES.map((g) => `- [${g.titleEn}](${SITE_URL}/guides/${g.slug}/)`).join('\n')}

## Featured EXTREME Trademark Risk Guides
${featured.map((e) => `- [${e.term} (${e.owner})](${SITE_URL}/trademark/${slugifyTerm(e.term)}/)`).join('\n')}

## Policies & Endpoints
- [Privacy Policy](${SITE_URL}/privacy/) | [隐私政策](${SITE_URL}/zh/privacy/)
- [Terms of Service](${SITE_URL}/terms/) | [服务条款](${SITE_URL}/zh/terms/)
- Chrome Web Store: ${CWS_BASE_URL}
- Source & Support (GitHub Issues): ${SUPPORT_ISSUES_URL}
- Public Worker API: ${DEFAULT_API_BASE}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
