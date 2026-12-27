import {
  CWS_BASE_URL,
  GITHUB_URL,
  SITE_URL,
  VERSION,
  YOUTUBE_EMBED_URL,
  YOUTUBE_WATCH_URL,
} from './constants';

export interface FaqItem {
  q: string;
  a: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function fitTitle(raw: string, maxLen = 65): string {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (escapeHtml(s).length <= maxLen) return s;
  const suffix = ' | DropGuard';
  if (s.endsWith(suffix)) {
    let base = s.slice(0, s.length - suffix.length).trim();
    while (base.length > 1 && escapeHtml(`${base}…${suffix}`).length > maxLen) {
      base = base.slice(0, -1).trim();
    }
    return `${base}…${suffix}`;
  }
  while (s.length > 1 && escapeHtml(`${s}…`).length > maxLen) {
    s = s.slice(0, -1).trim();
  }
  return `${s}…`;
}

export function fitDescription(raw: string, maxLen = 160): string {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (escapeHtml(s).length <= maxLen) return s;
  while (s.length > 1 && escapeHtml(`${s}…`).length > maxLen) {
    s = s.slice(0, -1).trim();
  }
  return `${s}…`;
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function getCanonicalUrl(canonicalPath: string): string {
  return `${SITE_URL}${canonicalPath}`;
}

export function getHreflangUrls(
  lang: 'en' | 'zh',
  canonicalPath: string,
  mirrorPath?: string
): { enUrl: string; zhUrl: string } {
  const isZh = lang === 'zh';
  return {
    enUrl: `${SITE_URL}${isZh ? mirrorPath || '/' : canonicalPath}`,
    zhUrl: `${SITE_URL}${isZh ? canonicalPath : mirrorPath || '/zh/'}`,
  };
}

export function buildOrganizationNode() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'DropGuard',
    description:
      'Free trademark & Illinois TRO compliance screening, Shopify theme detection, and 1688 margin & break-even ROAS tools for cross-border sellers.',
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/assets/icon_128x128.png`,
    sameAs: [GITHUB_URL, CWS_BASE_URL],
  };
}

export function buildHomeJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  faqs: FaqItem[];
}) {
  const isZh = params.lang === 'zh';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'DropGuard',
        inLanguage: isZh ? 'zh-Hans' : 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}${params.canonicalPath}#webpage`,
        url: `${SITE_URL}${params.canonicalPath}`,
        name: fitTitle(params.title),
        description: fitDescription(params.description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#software` },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE_URL}/#software`,
        name: 'DropGuard: Free Trademark & TRO IP Checker',
        description:
          'Free trademark & TRO infringement checker for cross-border sellers, plus Shopify theme detector, 30+ batch scan, and 1688 margin & break-even ROAS tools.',
        operatingSystem: 'Chrome, Web',
        applicationCategory: 'BusinessApplication',
        softwareVersion: VERSION,
        url: CWS_BASE_URL,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'VideoObject',
        '@id': `${SITE_URL}/#demo-video`,
        name: isZh ? 'DropGuard 扩展功能演示' : 'DropGuard Chrome Extension Walkthrough',
        description:
          '30-second product walkthrough showing trademark TRO scanning, 1688 factory margin analysis, and Shopify storefront insights.',
        thumbnailUrl: `${SITE_URL}/assets/og-image.png`,
        uploadDate: '2026-10-29T00:00:00Z',
        embedUrl: YOUTUBE_EMBED_URL,
        contentUrl: YOUTUBE_WATCH_URL,
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}${params.canonicalPath}#faq`,
        mainEntity: params.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };
}

export function buildToolJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  appName: string;
  breadcrumbs: BreadcrumbItem[];
  faqs: FaqItem[];
}) {
  const isZh = params.lang === 'zh';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationNode(),
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}${params.canonicalPath}#webpage`,
        url: `${SITE_URL}${params.canonicalPath}`,
        name: fitTitle(params.title),
        description: fitDescription(params.description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'SoftwareApplication',
        name: params.appName,
        description: fitDescription(params.description),
        operatingSystem: 'Web, Chrome',
        applicationCategory: 'BusinessApplication',
        softwareVersion: VERSION,
        url: `${SITE_URL}${params.canonicalPath}`,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        publisher: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: params.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${SITE_URL}${b.path}`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: params.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };
}

export function buildBrandDetailJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbs: BreadcrumbItem[];
  faqs: FaqItem[];
}) {
  const isZh = params.lang === 'zh';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}${params.canonicalPath}#webpage`,
        url: `${SITE_URL}${params.canonicalPath}`,
        name: fitTitle(params.title),
        description: fitDescription(params.description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: params.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${SITE_URL}${b.path}`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: params.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };
}

export function buildLawFirmDetailJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  itemListName: string;
  matchedTerms: string[];
  breadcrumbs: BreadcrumbItem[];
  faqs: FaqItem[];
}) {
  const isZh = params.lang === 'zh';
  const checkerBase = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_URL}${params.canonicalPath}`,
        name: fitTitle(params.title),
        description: fitDescription(params.description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
      },
      {
        '@type': 'ItemList',
        name: params.itemListName,
        itemListElement: params.matchedTerms.map((term, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: term,
          url: `${SITE_URL}${checkerBase}?q=${encodeURIComponent(term)}`,
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: params.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${SITE_URL}${b.path}`,
        })),
      },
      {
        '@type': 'FAQPage',
        mainEntity: params.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
    ],
  };
}

export function buildBasicPageJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbs: BreadcrumbItem[];
}) {
  const isZh = params.lang === 'zh';
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        url: `${SITE_URL}${params.canonicalPath}`,
        name: fitTitle(params.title),
        description: fitDescription(params.description),
        inLanguage: isZh ? 'zh-Hans' : 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: params.breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: `${SITE_URL}${b.path}`,
        })),
      },
    ],
  };
}
