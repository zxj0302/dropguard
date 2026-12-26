import * as React from 'react';
import { ExternalLink, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { buildCwsUrl } from '@/lib/constants';
import { SITE_COPY, type Lang } from '@/lib/i18n';
import {
  SUPPORTED_CURRENCIES,
  computeMarginMetrics,
  formatMoney,
  getMarginAdvice,
  getTrademarkCrossLink,
} from '@/lib/marginCalc';

interface MarginCalculatorProps {
  lang: Lang;
}

export default function MarginCalculator({ lang }: MarginCalculatorProps) {
  const t = SITE_COPY[lang].marginTool;

  const [title, setTitle] = React.useState('Wireless Magnetic Car Charger');
  const [price, setPrice] = React.useState('39.99');
  const [currency, setCurrency] = React.useState('USD');

  const metrics = React.useMemo(
    () => computeMarginMetrics(title, price, currency),
    [title, price, currency]
  );

  const advice = React.useMemo(
    () => getMarginAdvice(metrics, lang),
    [metrics, lang]
  );

  const crossLink = React.useMemo(
    () => getTrademarkCrossLink(title, metrics.keywords, lang),
    [title, metrics.keywords, lang]
  );

  const handlePreset = (preset: {
    title: string;
    price: string;
    currency: string;
  }) => {
    setTitle(preset.title);
    setPrice(preset.price);
    setCurrency(preset.currency);
  };

  return (
    <div className="space-y-4 text-left">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 space-y-1.5">
          <label
            htmlFor="margin-title-input"
            className="block text-xs font-medium text-[#52525B]"
          >
            {t.titleLabel}
          </label>
          <Input
            id="margin-title-input"
            type="text"
            maxLength={500}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.titlePlaceholder}
            className="h-11 bg-white border-[#E5E7EB] text-sm text-[#111827]"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label
            htmlFor="margin-price-input"
            className="block text-xs font-medium text-[#52525B]"
          >
            {t.priceLabel}
          </label>
          <Input
            id="margin-price-input"
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="h-11 bg-white border-[#E5E7EB] text-sm text-[#111827] tabular-nums"
          />
        </div>

        <div className="md:col-span-3 space-y-1.5">
          <label
            htmlFor="margin-currency-select"
            className="block text-xs font-medium text-[#52525B]"
          >
            {t.currencyLabel}
          </label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger
              id="margin-currency-select"
              aria-label={t.currencyLabel}
              className="w-full h-11 bg-white border-[#E5E7EB] text-sm text-[#111827] cursor-pointer data-[size=default]:h-11"
            >
              <SelectValue placeholder="USD ($)" />
            </SelectTrigger>
            <SelectContent className="bg-white border-[#E5E7EB] text-[#111827]">
              {SUPPORTED_CURRENCIES.map(([code, label]) => (
                <SelectItem key={code} value={code} className="cursor-pointer">
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Inline lightweight presets */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#52525B]">
        <span>{t.presetPrefix}</span>
        {t.presets.map((preset, idx) => (
          <React.Fragment key={preset.label}>
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#D1D5DB]">
                ·
              </span>
            )}
            <button
              type="button"
              onClick={() => handlePreset(preset)}
              className="text-[#2563EB] hover:underline font-medium cursor-pointer py-0.5 tabular-nums"
            >
              {preset.label}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* 4-cell metrics grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5 space-y-1">
          <div className="text-xs font-medium text-[#52525B]">
            {t.metricCostLabel}
          </div>
          <div
            id="margin-cost-range"
            className="text-base sm:text-lg font-semibold text-[#111827] tabular-nums"
          >
            {formatMoney(metrics.costMin, metrics.currency)} –{' '}
            {formatMoney(metrics.costMax, metrics.currency)}
          </div>
          <div className="text-xs text-[#52525B]">{t.metricCostSub}</div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5 space-y-1">
          <div className="text-xs font-medium text-[#52525B]">
            {t.metricShipLabel}
          </div>
          <div
            id="margin-shipping"
            className="text-base sm:text-lg font-semibold text-[#111827] tabular-nums"
          >
            {formatMoney(metrics.shipping, metrics.currency)}
          </div>
          <div className="text-xs text-[#52525B]">{t.metricShipSub}</div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5 space-y-1">
          <div className="text-xs font-medium text-[#52525B]">
            {t.metricProfitLabel}
          </div>
          <div
            id="margin-profit"
            className={`text-base sm:text-lg font-semibold tabular-nums ${
              metrics.grossProfit > 0 ? 'text-[#047857]' : 'text-[#DC2626]'
            }`}
          >
            {formatMoney(metrics.grossProfit, metrics.currency)}
          </div>
          <div id="margin-pct" className="text-xs text-[#52525B] tabular-nums">
            {metrics.grossMarginPct.toFixed(1)}
            {t.metricMarginSuffix}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5 space-y-1">
          <div className="text-xs font-medium text-[#52525B]">
            {t.metricCpaLabel}
          </div>
          <div
            id="margin-cpa"
            className="text-base sm:text-lg font-semibold text-[#111827] tabular-nums"
          >
            {formatMoney(metrics.adSpendCap, metrics.currency)}
          </div>
          <div id="margin-roas" className="text-xs text-[#52525B] tabular-nums">
            {metrics.breakevenRoas.toFixed(2)}
            {t.metricRoasSuffix}
          </div>
        </div>
      </div>

      {/* Advice banner */}
      <div
        id="margin-advice"
        className={`rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
          advice.tone === 'danger'
            ? 'border-[var(--risk-danger-border)] bg-[var(--risk-danger-surface)] text-[var(--risk-danger-text)]'
            : advice.tone === 'warning'
              ? 'border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[var(--risk-warning-text)]'
              : 'border-[#E5E7EB] bg-white text-[#52525B]'
        }`}
      >
        {advice.text}
      </div>

      <Separator className="bg-[#E5E7EB]" />

      {/* Direct sourcing links & 1-click trademark risk check */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#52525B]">
          <span>{t.queryLabel}</span>
          <span
            id="margin-keywords"
            className="font-medium text-[#111827] bg-[#F5F5F7] border border-[#E5E7EB] rounded-md px-2 py-0.5"
          >
            {metrics.keywords}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-10 px-3.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F5F5F7] text-xs font-medium"
          >
            <a
              id="link-1688"
              href={metrics.directSourcingLinks.alibaba1688}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.btn1688}
              <ExternalLink className="size-3.5 text-[#52525B]" />
            </a>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-10 px-3.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F5F5F7] text-xs font-medium"
          >
            <a
              id="link-aliexpress"
              href={metrics.directSourcingLinks.aliexpress}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.btnAli}
              <ExternalLink className="size-3.5 text-[#52525B]" />
            </a>
          </Button>

          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-10 px-3.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F5F5F7] text-xs font-medium"
          >
            <a
              id="link-taobao"
              href={metrics.directSourcingLinks.taobao}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.btnTaobao}
              <ExternalLink className="size-3.5 text-[#52525B]" />
            </a>
          </Button>

          <Button
            asChild
            size="sm"
            className="h-10 px-4 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium sm:ml-auto"
          >
            <a id="margin-check-trademark-link" href={crossLink}>
              <ShieldCheck className="size-3.5" />
              {t.btnCheckTrademark}
            </a>
          </Button>
        </div>
      </div>

      {/* Bottom extension prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] text-xs text-[#52525B]">
        <span>{t.footerPrompt}</span>
        <a
          href={buildCwsUrl('margin_workbench_footer', 'free_extension')}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline"
        >
          {t.footerLink}
          <ExternalLink className="size-3" />
        </a>
      </div>
    </div>
  );
}
