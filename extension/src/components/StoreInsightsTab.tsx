import React, { useEffect, useRef, useState } from 'react';
import {
  LayoutTemplate,
  Package,
  DollarSign,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  ShoppingCart,
  Store,
  Zap,
} from 'lucide-react';
import { scrapePublicCatalog, StoreCatalogSummary, parsePriceString } from '../services/shopifyScraper';
import { runBatchIpCheck, BatchIpCheckResult, QuotaInfo, QuotaExceededError } from '../services/api';
import { PaywallView } from './PaywallView';
import { Language, translations } from '../i18n';

interface StoreInsightsTabProps {
  isOpen: boolean;
  onSelectProductForRadar: (productTitle: string, price?: number, imageUrl?: string, initialScanResult?: any) => void;
  onSelectProductForSourcing: (productTitle: string, price?: number, imageUrl?: string, currency?: string) => void;
  isShopify?: boolean;
  lang?: Language;
  deviceId?: string;
  quota?: QuotaInfo;
  upgradeUrl?: string;
  onQuotaUpdate?: (quota: QuotaInfo) => void;
}

export const StoreInsightsTab: React.FC<StoreInsightsTabProps> = ({
  isOpen,
  onSelectProductForRadar,
  onSelectProductForSourcing,
  isShopify = true,
  lang = 'en',
  deviceId = '',
  quota,
  upgradeUrl,
  onQuotaUpdate,
}) => {
  const [loading, setLoading] = useState(false);
  const [catalog, setCatalog] = useState<StoreCatalogSummary | null>(null);
  const [batchScanning, setBatchScanning] = useState(false);
  const [batchResults, setBatchResults] = useState<BatchIpCheckResult['results']>({});
  const [scanSummary, setScanSummary] = useState<{ danger: number; warning: number; safe: number; total: number } | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'DANGER' | 'WARNING' | 'SAFE'>('ALL');
  const [batchError, setBatchError] = useState<string | null>(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);

  const lastLoadedUrlRef = useRef<string | null>(null);
  const isStaleRef = useRef(false);
  const loadSeqRef = useRef(0);

  const t = translations[lang];

  const getBatchResultForTitle = (
    results: BatchIpCheckResult['results'],
    title?: string
  ) => {
    if (!title) return undefined;
    const trimmed = title.trim();
    return results[title] || results[trimmed] || results[trimmed.slice(0, 500)];
  };

  useEffect(() => {
    if (quota && (quota.isPro || quota.freeMode || quota.remaining > 0)) {
      setIsQuotaExceeded(false);
    }
  }, [quota]);

  const clearDomBadges = () => {
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.dropguard-dom-badge').forEach((el) => el.remove());
    }
  };

  const loadData = async () => {
    if (!isShopify || !isOpen) {
      loadSeqRef.current++;
      setLoading(false);
      return;
    }
    const seq = ++loadSeqRef.current;
    const currentHref = typeof window !== 'undefined' ? window.location.href : '';
    clearDomBadges();
    setLoading(true);
    setScanSummary(null);
    setBatchResults({});
    setBatchError(null);
    setIsQuotaExceeded(false);
    try {
      const data = await scrapePublicCatalog();
      if (seq !== loadSeqRef.current) return;
      setCatalog(data);
      lastLoadedUrlRef.current = currentHref;
      isStaleRef.current = false;
    } catch (err) {
      if (seq !== loadSeqRef.current) return;
      console.error(err);
    } finally {
      if (seq === loadSeqRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!isShopify) {
      loadSeqRef.current++;
      setLoading(false);
      return;
    }

    if (isOpen) {
      const currentHref = typeof window !== 'undefined' ? window.location.href : '';
      if (!lastLoadedUrlRef.current || lastLoadedUrlRef.current !== currentHref || isStaleRef.current) {
        loadData();
      }
    } else {
      loadSeqRef.current++;
    }

    const handleLocationChange = () => {
      clearDomBadges();
      if (!isShopify) return;
      if (isOpen) {
        loadData();
      } else {
        loadSeqRef.current++;
        isStaleRef.current = true;
      }
    };

    window.addEventListener('locationchange', handleLocationChange);
    window.addEventListener('popstate', handleLocationChange);

    return () => {
      window.removeEventListener('locationchange', handleLocationChange);
      window.removeEventListener('popstate', handleLocationChange);
    };
  }, [isOpen, isShopify]);

  useEffect(() => {
    return () => {
      loadSeqRef.current++;
      clearDomBadges();
    };
  }, []);

  const handleBatchScan = async () => {
    if (!catalog || catalog.newestProducts.length === 0 || batchScanning) return;
    const titlesToScan = catalog.newestProducts
      .slice(0, 30)
      .map((p) => p.title.trim().slice(0, 500))
      .filter(Boolean);
    if (titlesToScan.length === 0) return;

    const seq = loadSeqRef.current;
    setBatchScanning(true);
    setBatchError(null);
    setIsQuotaExceeded(false);

    try {
      const res = await runBatchIpCheck(titlesToScan, deviceId);
      if (seq !== loadSeqRef.current) return;
      setBatchResults(res.data.results);
      setScanSummary({
        danger: res.data.danger_count,
        warning: res.data.warning_count || 0,
        safe: res.data.safe_count,
        total: res.data.total_scanned,
      });
      if (onQuotaUpdate) {
        onQuotaUpdate(res.quota);
      }

      injectBadgesIntoDOM(res.data.results);
    } catch (err: any) {
      if (seq !== loadSeqRef.current) return;
      if (err instanceof QuotaExceededError) {
        if (err.isRateLimited || err.status === 429) {
          setBatchError(err.message || t.global.rateLimitError);
        } else {
          setIsQuotaExceeded(true);
          if (onQuotaUpdate) onQuotaUpdate(err.quotaInfo);
        }
      } else {
        setBatchError(err?.message || t.storeInsights.batchScanFailed);
      }
    } finally {
      setBatchScanning(false);
    }
  };

  const injectBadgesIntoDOM = (results: BatchIpCheckResult['results']) => {
    try {
      document.querySelectorAll('.dropguard-dom-badge').forEach((el) => el.remove());

      if (!catalog) return;

      catalog.newestProducts.forEach((prod) => {
        const itemResult = getBatchResultForTitle(results, prod.title);
        if (!itemResult) return;

        if (!prod.handle) return;
        const safeHandle = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(prod.handle) : prod.handle.replace(/["\\]/g, '\\$&');

        const escapedForRegex = prod.handle.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        const handleRegex = new RegExp(`/products/${escapedForRegex}(?:[/?#]|$)`);
        const targetLinks = Array.from(
          document.querySelectorAll(`a[href*="/products/${safeHandle}"]`)
        ).filter((a) => {
          const href = a.getAttribute('href') || '';
          return handleRegex.test(href);
        });

        for (const link of targetLinks) {
          const cardContainer = link.closest('.product-card, .grid__item, article, [data-product-card]') || link.parentElement;
          if (cardContainer && !cardContainer.querySelector('.dropguard-dom-badge')) {
            const badge = document.createElement('div');
            badge.className = 'dropguard-dom-badge';

            badge.style.position = 'absolute';
            badge.style.top = '8px';
            badge.style.left = '8px';
            badge.style.zIndex = '9999';
            badge.style.padding = '3px 8px';
            badge.style.borderRadius = '6px';
            badge.style.fontSize = '11px';
            badge.style.fontWeight = '600';
            badge.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Inter", "PingFang SC", sans-serif';
            badge.style.boxShadow = '0 4px 10px rgba(15, 23, 42, 0.18)';
            badge.style.pointerEvents = 'none';

            if (itemResult.risk_level === 'DANGER') {
              badge.style.backgroundColor = '#DC2626';
              badge.style.color = '#FFFFFF';
              badge.textContent = `IP: ${itemResult.top_term || 'DANGER'}`;
            } else if (itemResult.risk_level === 'WARNING') {
              badge.style.backgroundColor = '#D97706';
              badge.style.color = '#FFFFFF';
              badge.textContent = `IP: ${itemResult.top_term || 'WARNING'}`;
            } else {
              badge.style.backgroundColor = '#047857';
              badge.style.color = '#FFFFFF';
              badge.textContent = '✓ Safe';
            }

            const computedStyle = window.getComputedStyle(cardContainer);
            if (computedStyle.position === 'static') {
              (cardContainer as HTMLElement).style.position = 'relative';
            }

            cardContainer.appendChild(badge);
            break;
          }
        }
      });
    } catch {
      // Progressive enhancement
    }
  };

  if (!isShopify) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center font-sans space-y-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-[#F5F5F7] text-[#52525B]">
          <Store className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-semibold text-[#111827]">{t.storeInsights.nonShopifyNotice}</h3>
          <p className="text-xs text-[#52525B] max-w-[320px] leading-relaxed">
            {t.storeInsights.nonShopifyDesc}
          </p>
        </div>
      </div>
    );
  }

  if (isQuotaExceeded) {
    return (
      <PaywallView
        deviceId={deviceId}
        upgradeUrl={upgradeUrl}
        resetAt={quota?.resetAt}
        lang={lang}
        onQuotaReset={() => {
          setIsQuotaExceeded(false);
          handleBatchScan();
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="space-y-3.5 py-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="h-[68px] animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-[68px] animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-[68px] animate-pulse rounded-xl bg-[#F5F5F7]" />
        </div>
        <div className="space-y-2.5 pt-1">
          <div className="h-14 animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-14 animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-14 animate-pulse rounded-xl bg-[#F5F5F7]" />
        </div>
      </div>
    );
  }

  const displayedProducts = (catalog?.newestProducts || []).filter((prod) => {
    if (filterMode === 'ALL') return true;
    const res = getBatchResultForTitle(batchResults, prod.title);
    if (!res) return false;
    if (filterMode === 'DANGER') return res.risk_level === 'DANGER';
    if (filterMode === 'WARNING') return res.risk_level === 'WARNING';
    if (filterMode === 'SAFE') return res.risk_level === 'SAFE';
    return false;
  });

  const handleOpenRadarForProduct = (prod: any) => {
    const numPrice = prod.rawPrice ?? parsePriceString(prod.price);
    const res = getBatchResultForTitle(batchResults, prod.title);
    const initialScanResult = res
      ? {
          risk_level: res.risk_level,
          risk_score: res.risk_score,
          detected_terms: res.detected_terms || [],
          summary:
            res.risk_level === 'DANGER'
              ? `Critical IP infringement risk detected! Matched ${res.detected_count || 1} registered trademark entity from USPTO Federal Register & TRO Database.`
              : res.risk_level === 'WARNING'
              ? `Potential IP trademark risk detected (${res.detected_count || 1} entity).`
              : 'No registered trademark or patent blacklist matches found. Listing appears clean under current database.',
          product_title_analyzed: prod.title,
          checked_at: new Date().toISOString(),
        }
      : undefined;

    onSelectProductForRadar(prod.title, numPrice, prod.imageUrl, initialScanResult);
  };

  return (
    <div className="space-y-3.5 font-sans text-[#111827]">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
            <LayoutTemplate className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>{t.storeInsights.themeDetected}</span>
          </div>
          <span className="mt-1.5 truncate text-xs font-semibold text-[#111827]" title={catalog?.themeName}>
            {catalog?.themeName || t.storeInsights.defaultTheme}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
            <Package className="h-3.5 w-3.5 text-[#52525B]" />
            <span>{t.storeInsights.catalogEstimate}</span>
          </div>
          <span className="mt-1.5 text-xs font-semibold text-[#111827] tabular-nums">
            {t.storeInsights.listedCount(catalog?.estimatedCatalogSize || 0)}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#52525B]">
            <DollarSign className="h-3.5 w-3.5 text-[#047857]" />
            <span>{t.storeInsights.currency}</span>
          </div>
          <span className="mt-1.5 text-xs font-semibold text-[#111827]">
            {catalog?.currency || 'USD'}
          </span>
        </div>
      </div>

      {/* Primary Action: One-Click Batch IP Clearance Scanner */}
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
              <Zap className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>{t.storeInsights.batchScanBtn}</span>
            </div>
            <p className="mt-0.5 text-[11px] text-[#52525B] truncate">
              {scanSummary
                ? t.storeInsights.batchScanSummary(scanSummary.danger, scanSummary.safe, scanSummary.warning)
                : t.storeInsights.radarClearanceSubtitle}
            </p>
          </div>

          <button
            onClick={handleBatchScan}
            disabled={batchScanning || !catalog || catalog.newestProducts.length === 0}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#111827] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {batchScanning ? (
              <>
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                <span>{t.storeInsights.batchScanning}</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{scanSummary ? t.storeInsights.rescan : t.storeInsights.scanAll}</span>
              </>
            )}
          </button>
        </div>

        {/* Batch Error Notice */}
        {batchError && (
          <div className="mt-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] text-[#B91C1C]">
            {batchError}
          </div>
        )}

        {/* Scan Summary Filter Pills */}
        {scanSummary && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#E5E7EB] pt-2.5 text-[11px]">
            <span className="text-[#52525B]">{t.storeInsights.filterLabel}</span>
            <button
              onClick={() => setFilterMode('ALL')}
              className={`rounded-md px-2 py-0.5 font-medium transition-colors ${
                filterMode === 'ALL'
                  ? 'bg-[#111827] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#52525B] hover:text-[#111827]'
              }`}
            >
              {t.storeInsights.filterAll} ({scanSummary.total})
            </button>
            <button
              onClick={() => setFilterMode('DANGER')}
              className={`flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition-colors ${
                filterMode === 'DANGER'
                  ? 'bg-[#DC2626] text-white'
                  : 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2]'
              }`}
            >
              <span>{scanSummary.danger}</span>
              <span>{t.storeInsights.filterDanger}</span>
            </button>
            {scanSummary.warning > 0 && (
              <button
                onClick={() => setFilterMode('WARNING')}
                className={`flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition-colors ${
                  filterMode === 'WARNING'
                    ? 'bg-[#D97706] text-white'
                    : 'border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309] hover:bg-[#FEF3C7]'
                }`}
              >
                <span>{scanSummary.warning}</span>
                <span>{t.storeInsights.filterWarning}</span>
              </button>
            )}
            <button
              onClick={() => setFilterMode('SAFE')}
              className={`flex items-center gap-1 rounded-md px-2 py-0.5 font-medium transition-colors ${
                filterMode === 'SAFE'
                  ? 'bg-[#047857] text-white'
                  : 'border border-[#A7F3D0] bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5]'
              }`}
            >
              <span>{scanSummary.safe}</span>
              <span>{t.storeInsights.filterSafe}</span>
            </button>
          </div>
        )}
      </div>

      {/* Product Feed Section */}
      <div className="rounded-xl border border-[#E5E7EB] bg-white p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
            <h4 className="text-xs font-semibold text-[#111827]">
              {t.storeInsights.latestDrops} ({displayedProducts.length})
            </h4>
          </div>
          <button
            onClick={loadData}
            title={t.storeInsights.refreshCatalog}
            className="rounded-md p-1 text-[#71717A] transition-colors hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayedProducts.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#71717A]">
            {t.storeInsights.emptyCatalog}
          </div>
        ) : (
          <div className="max-h-[370px] space-y-2 overflow-y-auto pr-1">
            {displayedProducts.slice(0, 30).map((prod) => {
              const res = getBatchResultForTitle(batchResults, prod.title);
              const isDanger = res?.risk_level === 'DANGER';
              const isWarning = res?.risk_level === 'WARNING';
              const isSafe = res?.risk_level === 'SAFE';

              return (
                <div
                  key={prod.id}
                  className={`group flex items-center justify-between gap-2.5 rounded-xl border p-2.5 transition-colors ${
                    isDanger
                      ? 'border-[#FECACA] bg-[#FEF2F2]/70 hover:border-[#FCA5A5]'
                      : isWarning
                      ? 'border-[#FDE68A] bg-[#FFFBEB]/70 hover:border-[#FCD34D]'
                      : isSafe
                      ? 'border-[#A7F3D0]/80 bg-[#ECFDF5]/45 hover:border-[#6EE7B7]'
                      : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB] hover:bg-[#FAFAFB]'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F5F5F7]">
                    {prod.imageUrl ? (
                      <img src={prod.imageUrl} alt={prod.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-[#71717A]">
                        IMG
                      </div>
                    )}
                  </div>

                  {/* Product Title + Metadata Row (non-wrapping risk pill) */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <a
                        href={prod.url}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-xs font-medium text-[#111827] hover:text-[#2563EB] hover:underline"
                        title={prod.title}
                      >
                        {prod.title}
                      </a>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0 text-[#9CA3AF]" />
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px] text-[#52525B]">
                      <span className="font-semibold text-[#111827] tabular-nums shrink-0">{prod.price}</span>
                      {prod.vendor && (
                        <>
                          <span className="text-[#D1D5DB]">·</span>
                          <span className="truncate max-w-[92px]" title={prod.vendor}>
                            {prod.vendor}
                          </span>
                        </>
                      )}

                      {/* Single-line Compact Status Badge */}
                      {isDanger && (
                        <button
                          onClick={() => handleOpenRadarForProduct(prod)}
                          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-1.5 py-0.5 text-[10px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                          title={t.storeInsights.viewRiskEvidence}
                        >
                          <ShieldAlert className="h-2.5 w-2.5 shrink-0" />
                          <span className="max-w-[78px] truncate">{res.top_term || t.storeInsights.badgeDanger}</span>
                        </button>
                      )}

                      {isWarning && (
                        <button
                          onClick={() => handleOpenRadarForProduct(prod)}
                          className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[10px] font-semibold text-[#B45309] hover:bg-[#FEF3C7]"
                          title={t.storeInsights.viewRiskEvidence}
                        >
                          <AlertTriangle className="h-2.5 w-2.5 shrink-0" />
                          <span className="max-w-[78px] truncate">{res.top_term || t.storeInsights.badgeWarning}</span>
                        </button>
                      )}

                      {isSafe && (
                        <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-semibold text-[#047857]">
                          <ShieldCheck className="h-2.5 w-2.5 shrink-0" />
                          <span>{t.storeInsights.badgeSafe}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => handleOpenRadarForProduct(prod)}
                      title={t.storeInsights.checkIp}
                      className={`flex h-7 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-[10.5px] font-medium transition-colors ${
                        isDanger
                          ? 'border border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] font-semibold'
                          : 'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F5F5F7]'
                      }`}
                    >
                      <ShieldAlert className={`h-3 w-3 ${isDanger ? 'text-[#DC2626]' : 'text-[#DC2626]'}`} />
                      <span>{t.storeInsights.radarBtn}</span>
                    </button>

                    <button
                      onClick={() => {
                        const numPrice = prod.rawPrice ?? parsePriceString(prod.price);
                        onSelectProductForSourcing(prod.title, numPrice, prod.imageUrl, catalog?.currency);
                      }}
                      title={t.storeInsights.checkSourcing}
                      className="flex h-7 items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2 text-[10.5px] font-medium text-[#111827] transition-colors hover:bg-[#F5F5F7]"
                    >
                      <ShoppingCart className="h-3 w-3 text-[#2563EB]" />
                      <span>{t.storeInsights.supplyBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
