import React, { useState, useEffect, useRef } from 'react';
import {
  TrendingUp,
  Search,
  ExternalLink,
  AlertCircle,
  Factory,
  Globe2,
  X,
} from 'lucide-react';
import { runSourceFinder, SourceFinderResult, QuotaExceededError, QuotaInfo } from '../services/api';
import { PaywallView } from './PaywallView';
import { Language, translations } from '../i18n';
import { formatCurrencyPrice } from '../services/shopifyScraper';

interface SupplySourcingTabProps {
  deviceId: string;
  initialTitle?: string;
  initialPrice?: number;
  initialCurrency?: string;
  initialImage?: string;
  quota?: QuotaInfo;
  upgradeUrl?: string;
  autoRunTrigger?: number;
  onQuotaUpdate: (quota: QuotaInfo) => void;
  lang?: Language;
}

export const SupplySourcingTab: React.FC<SupplySourcingTabProps> = ({
  deviceId,
  initialTitle = '',
  initialPrice,
  initialCurrency,
  initialImage,
  quota,
  upgradeUrl,
  autoRunTrigger,
  onQuotaUpdate,
  lang = 'en',
}) => {
  const [title, setTitle] = useState(initialTitle);
  const isValidPrice = (v: unknown): v is number =>
    typeof v === 'number' && Number.isFinite(v) && v > 0 && v <= 1_000_000;
  const [price, setPrice] = useState<number | undefined>(isValidPrice(initialPrice) ? initialPrice : undefined);
  const [priceInput, setPriceInput] = useState(isValidPrice(initialPrice) ? String(initialPrice) : '');
  const currency = (initialCurrency || 'USD').toUpperCase();
  const fmt = (n: number) => formatCurrencyPrice(n, currency);
  const requestSeq = useRef(0);
  const loadingRef = useRef(false);
  const [activeImage, setActiveImage] = useState<string | undefined>(initialImage);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SourceFinderResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    if (quota && (quota.isPro || quota.freeMode || quota.remaining > 0)) {
      setIsQuotaExceeded(false);
    }
  }, [quota]);

  const handleRunSourcing = async (titleToRun?: string, priceToRun?: number, imageToRun?: string) => {
    if (loadingRef.current) return;
    const targetTitle = (titleToRun || title).trim();
    if (!targetTitle) return;

    const candidatePrice = typeof priceToRun === 'number' ? priceToRun : price;
    if (!isValidPrice(candidatePrice)) {
      setError(t.supplySourcing.priceRequired);
      return;
    }
    const targetPrice = candidatePrice;

    const isTitleDiverged = targetTitle !== (initialTitle || '').trim();
    const candidateImage = imageToRun !== undefined ? imageToRun : activeImage;
    const finalImage = isTitleDiverged ? undefined : candidateImage;

    if (isTitleDiverged && activeImage) {
      setActiveImage(undefined);
    }

    const seq = ++requestSeq.current;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    setIsQuotaExceeded(false);

    try {
      const res = await runSourceFinder(targetTitle, deviceId, targetPrice, finalImage, currency);
      if (seq !== requestSeq.current) return;
      setResult(res.data);
      onQuotaUpdate(res.quota);
    } catch (err: any) {
      if (seq !== requestSeq.current) return;
      if (err instanceof QuotaExceededError) {
        if (err.isRateLimited || err.status === 429) {
          setError(err.message || t.global.rateLimitError);
        } else {
          setIsQuotaExceeded(true);
          onQuotaUpdate(err.quotaInfo);
        }
      } else {
        setError(err?.message || t.supplySourcing.sourcingFailed);
      }
    } finally {
      if (seq === requestSeq.current) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (initialTitle && initialTitle.trim()) {
      setTitle(initialTitle);
      setActiveImage(initialImage);
      setPrice(isValidPrice(initialPrice) ? initialPrice : undefined);
      setPriceInput(isValidPrice(initialPrice) ? String(initialPrice) : '');
      setResult(null);
      setError(null);
    } else {
      setTitle('');
      setActiveImage(undefined);
      setResult(null);
      setError(null);
    }
    requestSeq.current++;
    loadingRef.current = false;
    setLoading(false);
  }, [initialTitle, initialPrice, initialImage]);

  useEffect(() => {
    if (autoRunTrigger && autoRunTrigger > 0 && initialTitle && initialTitle.trim()) {
      handleRunSourcing(initialTitle, initialPrice, initialImage);
    }
  }, [autoRunTrigger]);

  if (isQuotaExceeded) {
    return (
      <PaywallView
        deviceId={deviceId}
        upgradeUrl={upgradeUrl}
        resetAt={quota?.resetAt}
        lang={lang}
        onQuotaReset={() => {
          setIsQuotaExceeded(false);
          handleRunSourcing();
        }}
      />
    );
  }

  return (
    <div className="space-y-4 font-sans text-[#111827]">
      {/* Parameter Controls */}
      <div className="space-y-3 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5">
        <div className="space-y-1">
          <label className="text-xs font-medium text-[#52525B]">
            {t.supplySourcing.inputLabel}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              const newTitle = e.target.value;
              setTitle(newTitle);
              if (newTitle.trim() !== (initialTitle || '').trim() && activeImage) {
                setActiveImage(undefined);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !loading) handleRunSourcing();
            }}
            placeholder={t.supplySourcing.inputPlaceholder}
            className="w-full rounded-lg border border-[#E5E7EB] bg-white py-2 px-3 text-xs text-[#111827] placeholder-[#9CA3AF] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />

          {activeImage && (
            <div className="mt-2 flex items-center justify-between rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-[11px] text-[#52525B]">
              <div className="flex items-center gap-2 truncate">
                <img
                  src={activeImage}
                  alt="Product preview"
                  className="h-6 w-6 rounded border border-[#E5E7EB] object-cover shrink-0"
                />
                <span className="truncate">{t.supplySourcing.associatedImg}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveImage(undefined)}
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#71717A] transition-colors hover:bg-[#F5F5F7] hover:text-[#DC2626]"
                title={t.supplySourcing.clearImg}
              >
                <X className="h-3 w-3" />
                <span>{t.supplySourcing.clearImg}</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-end gap-2.5">
          <div className="flex-1 space-y-1">
            <label className="text-xs font-medium text-[#52525B]">
              {t.supplySourcing.priceLabel}
            </label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10.5px] font-medium text-[#71717A]">
                {currency}
              </span>
              <input
                type="number"
                step="0.01"
                value={priceInput}
                onChange={(e) => {
                  const val = e.target.value;
                  setPriceInput(val);
                  const parsed = parseFloat(val);
                  if (Number.isFinite(parsed) && parsed > 0) {
                    setPrice(Math.min(parsed, 1_000_000));
                  } else {
                    setPrice(undefined);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !loading) handleRunSourcing();
                }}
                className="w-full rounded-lg border border-[#E5E7EB] bg-white py-2 pl-11 pr-3 text-xs text-[#111827] placeholder-[#9CA3AF] tabular-nums transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>
          </div>

          <button
            onClick={() => handleRunSourcing()}
            disabled={loading || !title.trim()}
            className="flex h-[34px] shrink-0 items-center gap-1.5 rounded-lg bg-[#111827] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                {t.supplySourcing.sourcing}
              </span>
            ) : (
              <>
                <Search className="h-3.5 w-3.5" />
                <span>{t.supplySourcing.sourceBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Light Skeleton */}
      {loading && (
        <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFB] p-4">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="h-16 animate-pulse rounded-xl bg-[#E5E7EB]/70" />
            <div className="h-16 animate-pulse rounded-xl bg-[#E5E7EB]/70" />
          </div>
          <div className="h-24 animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-20 animate-pulse rounded-xl bg-[#F5F5F7]" />
        </div>
      )}

      {/* Sourcing Intelligence Result */}
      {result && !loading && (
        <div className="space-y-3.5">
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
                <Factory className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>{t.supplySourcing.estExWorks}</span>
              </div>
              <div className="mt-1.5 text-[15px] font-bold text-[#111827] tabular-nums">
                {fmt(result.profit_estimate.estimated_factory_cost_min)} – {fmt(result.profit_estimate.estimated_factory_cost_max)}
              </div>
              <p className="mt-0.5 text-[10.5px] text-[#71717A]">
                {t.supplySourcing.exWorksRatio}
              </p>
            </div>

            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/70 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#047857]">
                <TrendingUp className="h-3.5 w-3.5 text-[#047857]" />
                <span>{t.supplySourcing.breakevenCpa}</span>
              </div>
              <div className="mt-1.5 text-[15px] font-bold text-[#047857] tabular-nums">
                {fmt(result.dropship_insights.suggested_ad_spend_cap)}
              </div>
              <p className="mt-0.5 text-[10.5px] text-[#047857]/80">
                {t.supplySourcing.maxRoasThreshold}
              </p>
            </div>
          </div>

          {/* Unit Economics Breakdown Card */}
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-xs">
            <h4 className="font-semibold text-[#111827] mb-2.5 flex items-center justify-between">
              <span>{t.supplySourcing.grossMargin}</span>
              <span className="text-[#047857] font-bold tabular-nums">
                {fmt(result.profit_estimate.estimated_gross_profit)} ({result.profit_estimate.estimated_gross_margin_percentage.toFixed(0)}%)
              </span>
            </h4>

            <div className="space-y-1.5 text-[#52525B] text-[11.5px]">
              <div className="flex justify-between">
                <span>{t.supplySourcing.retailPriceRow}</span>
                <span className="font-medium text-[#111827] tabular-nums">{fmt(result.profit_estimate.retail_price)}</span>
              </div>
              <div className="flex justify-between">
                <span>{t.supplySourcing.estShippingRow}</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {fmt(result.profit_estimate.estimated_shipping_cost)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>{t.supplySourcing.dispatchSlaRow}</span>
                <span className="font-medium text-[#2563EB]">
                  {result.dropship_insights.typical_dispatch_time}
                </span>
              </div>
            </div>
          </div>

          {/* Deep Links to Sourcing Platforms */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#52525B]">
              <Globe2 className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{t.supplySourcing.directSourceLinks}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={result.direct_sourcing_links.alibaba1688}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-2.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#F59E0B]/60 hover:bg-[#FFFBEB]/60"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#F59E0B] text-white font-bold text-[10px]">
                    1688
                  </span>
                  <span className="truncate">{t.supplySourcing.link1688}</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#9CA3AF] shrink-0" />
              </a>

              <a
                href={result.direct_sourcing_links.aliexpress}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-2.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#EF4444]/60 hover:bg-[#FEF2F2]/60"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#DC2626] text-white font-bold text-[10px]">
                    Ali
                  </span>
                  <span className="truncate">{t.supplySourcing.linkAliExpress}</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#9CA3AF] shrink-0" />
              </a>

              <a
                href={result.direct_sourcing_links.taobao}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-2.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#F97316]/60 hover:bg-[#FFF7ED]/70"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#EA580C] text-white font-bold text-[10px]">
                    TB
                  </span>
                  <span className="truncate">{t.supplySourcing.linkTaobao}</span>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[#9CA3AF] shrink-0" />
              </a>

              {result.direct_sourcing_links.google_lens ? (
                <a
                  href={result.direct_sourcing_links.google_lens}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-2.5 text-xs font-medium text-[#111827] transition-colors hover:border-[#2563EB]/60 hover:bg-[#EFF6FF]/60"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white font-bold text-[10px]">
                      Lens
                    </span>
                    <span className="truncate">{t.supplySourcing.linkGoogleLens}</span>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 text-[#9CA3AF] shrink-0" />
                </a>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-2.5 text-xs text-[#71717A]">
                  <span className="text-[11px]">{t.supplySourcing.noImageVisual}</span>
                </div>
              )}
            </div>
          </div>

          <p className="text-[10.5px] text-[#71717A] leading-relaxed">
            {t.supplySourcing.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
};
