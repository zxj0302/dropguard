import {
  TRADEMARK_BLACKLIST,
  type TrademarkEntry,
} from '../../../server/src/data/trademarkBlacklist';
import type { FaqItem } from '../lib/seo';

export type { TrademarkEntry };
export { TRADEMARK_BLACKLIST };

export function slugifyTerm(term: string): string {
  return String(term || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const EXTREME_BRANDS: TrademarkEntry[] = TRADEMARK_BLACKLIST.filter(
  (entry) => entry.lawsuitRisk === 'EXTREME'
);

export const EXTREME_CATEGORIES: string[] = Array.from(
  new Set(EXTREME_BRANDS.map((entry) => entry.category))
);

export function getGroupedExtremeBrands(): Array<{
  category: string;
  items: Array<TrademarkEntry & { slug: string }>;
}> {
  const grouped = new Map<string, Array<TrademarkEntry & { slug: string }>>();
  for (const entry of EXTREME_BRANDS) {
    const slug = slugifyTerm(entry.term);
    if (!slug) continue;
    if (!grouped.has(entry.category)) {
      grouped.set(entry.category, []);
    }
    grouped.get(entry.category)!.push({ ...entry, slug });
  }
  return Array.from(grouped.entries()).map(([category, items]) => ({
    category,
    items,
  }));
}

export function getSameCategoryPeers(
  entry: TrademarkEntry,
  limit = 6
): Array<TrademarkEntry & { slug: string }> {
  return EXTREME_BRANDS.filter((item) => item.category === entry.category && item.term !== entry.term)
    .slice(0, limit)
    .map((item) => ({ ...item, slug: slugifyTerm(item.term) }));
}

export function getBrandFaqs(entry: TrademarkEntry, lang: 'en' | 'zh'): FaqItem[] {
  const aliases = Array.isArray(entry.aliases) ? entry.aliases : [];
  if (lang === 'zh') {
    return [
      {
        q: `为什么商品标题包含「${entry.term}」会触发 EXTREME 级提醒？`,
        a: `DropGuard 参考数据集将 ${entry.term}（权利人：${entry.owner}）归类为 ${entry.category} 类 EXTREME 级风险词条：${entry.description}`,
      },
      {
        q: `「${entry.term}」常见的关联别名有哪些？`,
        a:
          aliases.length > 0
            ? `参考记录中收录的关联词与别名包括：${aliases.slice(0, 12).join('、')}${aliases.length > 12 ? ' 等' : ''}。`
            : `当前词条以核心权利词「${entry.term}」为主，建议同时核查常见拼写变体。`,
      },
      {
        q: '这是否构成正式法律意见或起诉记录？',
        a: '不是。本页面仅展示 DropGuard 参考数据库中的关键词与公开分类说明，不包含法院案号或诉讼统计，也不构成法律意见。',
      },
    ];
  }

  return [
    {
      q: `Why is "${entry.term}" flagged as EXTREME risk in DropGuard?`,
      a: `DropGuard’s verified reference dataset lists ${entry.term} (Owner: ${entry.owner}) under ${entry.category} with EXTREME risk: ${entry.description}`,
    },
    {
      q: `Which aliases are monitored alongside "${entry.term}"?`,
      a:
        aliases.length > 0
          ? `Verified aliases tracked with ${entry.term} include ${aliases.slice(0, 12).join(', ')}${aliases.length > 12 ? ', and more' : ''}.`
          : `DropGuard screens for "${entry.term}" and common fuzzy spelling variations.`,
    },
    {
      q: 'Does this page provide legal clearance or court docket records?',
      a: 'No. DropGuard lists verified keyword metadata for product research only and does not replace qualified trademark counsel. Not Legal Advice.',
    },
  ];
}
