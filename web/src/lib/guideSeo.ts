import { SITE_URL } from './constants';
import {
  buildOrganizationNode,
  fitDescription,
  fitTitle,
  type BreadcrumbItem,
  type FaqItem,
} from './seo';

export function buildGuideJsonLd(params: {
  lang: 'en' | 'zh';
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbs: BreadcrumbItem[];
  faqs?: FaqItem[];
}) {
  const isZh = params.lang === 'zh';
  const graph: Array<Record<string, unknown>> = [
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
      author: { '@id': `${SITE_URL}/#organization` },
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
  ];

  if (params.faqs && params.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${SITE_URL}${params.canonicalPath}#faq`,
      mainEntity: params.faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
