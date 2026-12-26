import * as React from 'react';
import { Search } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import type { Lang } from '@/lib/i18n';

export interface BrandDirectoryItem {
  slug: string;
  term: string;
  owner: string;
  category: string;
  aliases: string[];
}

interface BrandDirectoryFilterProps {
  lang: Lang;
  items: BrandDirectoryItem[];
  categories: string[];
}

export default function BrandDirectoryFilter({
  lang,
  items,
  categories,
}: BrandDirectoryFilterProps) {
  const isZh = lang === 'zh';
  const [query, setQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('ALL');

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== 'ALL' && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.owner.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.aliases.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [items, query, selectedCategory]);

  const basePath = isZh ? '/zh/trademark/' : '/trademark/';
  const checkerPath = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#52525B]" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={
              isZh
                ? '按商标、权利人或别名筛选'
                : 'Filter by brand, rights holder, or alias'
            }
            placeholder={
              isZh
                ? '搜索 200 个高危商标、权利人或别名（如 Disney, Gucci, Apple）...'
                : 'Filter 200 EXTREME brands, owners, or aliases (e.g., Disney, Gucci, Apple)...'
            }
            className="h-11 pl-9 bg-white border-[#E5E7EB] text-sm text-[#111827]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            asChild
            variant={selectedCategory === 'ALL' ? 'default' : 'outline'}
            className={`h-8 rounded-full px-3 text-xs font-medium cursor-pointer transition-colors ${
              selectedCategory === 'ALL'
                ? 'bg-[#111827] text-white hover:bg-[#1F2937] border-[#111827]'
                : 'border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#111827] hover:bg-[#F5F5F7]'
            }`}
          >
            <button type="button" onClick={() => setSelectedCategory('ALL')}>
              {isZh ? `全部 (${items.length})` : `All (${items.length})`}
            </button>
          </Badge>
          {categories.map((cat) => {
            const count = items.filter((i) => i.category === cat).length;
            const active = selectedCategory === cat;
            return (
              <Badge
                key={cat}
                asChild
                variant={active ? 'default' : 'outline'}
                className={`h-8 rounded-full px-3 text-xs font-medium cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#111827] text-white hover:bg-[#1F2937] border-[#111827]'
                    : 'border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#111827] hover:bg-[#F5F5F7]'
                }`}
              >
                <button type="button" onClick={() => setSelectedCategory(cat)}>
                  {cat} ({count})
                </button>
              </Badge>
            );
          })}
        </div>

        <div className="text-xs text-[#52525B] tabular-nums">
          {isZh
            ? `当前显示 ${filtered.length} / ${items.length} 条 EXTREME 高危记录`
            : `Showing ${filtered.length} of ${items.length} EXTREME trademark records`}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-8 text-center text-sm text-[#52525B]">
          {isZh
            ? '未找到匹配的高危商标，请尝试清空筛选条件或更换关键词。'
            : 'No matching trademarks found. Try clearing the category filter or searching another keyword.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => (
            <div
              key={item.slug}
              className="rounded-xl border border-[#E5E7EB] bg-white p-4 flex flex-col justify-between gap-3 hover:border-[#111827]/30 transition-colors"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={`${basePath}${item.slug}/`}
                    className="font-semibold text-sm text-[#111827] hover:text-[#2563EB] transition-colors"
                  >
                    {item.term}
                  </a>
                  <Badge
                    variant="outline"
                    className="border-[var(--risk-danger-border)] bg-[var(--risk-danger-surface)] text-[var(--risk-danger-text)] text-[10px] font-semibold shrink-0"
                  >
                    EXTREME
                  </Badge>
                </div>
                <div className="text-xs text-[#52525B] line-clamp-1">
                  {item.owner}
                </div>
                <div className="text-[11px] text-[#52525B]">
                  {item.category}
                  {item.aliases.length > 0 &&
                    ` · ${item.aliases.length} ${isZh ? '个别名' : 'aliases'}`}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] text-xs">
                <a
                  href={`${basePath}${item.slug}/`}
                  className="font-medium text-[#111827] hover:text-[#2563EB]"
                >
                  {isZh ? '查看详情' : 'View details'}
                </a>
                <a
                  href={`${checkerPath}?q=${encodeURIComponent(item.term)}`}
                  className="font-medium text-[#2563EB] hover:underline"
                >
                  {isZh ? '在线排查' : 'Live check'}
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
