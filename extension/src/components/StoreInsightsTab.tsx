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

  // Auto-dismiss paywall when user upgrades to Pro, free mode is enabled, or quota replenishes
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

  // Clean up injected DOM badges on unmount
  useEffect(() => {
    return () => {
      loadSeqRef.current++;
      clearDomBadges();
    };
  }, []);

  // One-click batch scan across current collection or store products (capped to first 30 for performance)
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

      // Inject visual security badges on Shopify product cards in the DOM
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

  // Injects small non-destructive badges directly onto Shopify product cards in the DOM
  const injectBadgesIntoDOM = (results: BatchIpCheckResult['results']) => {
    try {
      document.querySelectorAll('.dropguard-dom-badge').forEach((el) => el.remove());

      if (!catalog) return;

      catalog.newestProducts.forEach((prod) => {
        const itemResult = getBatchResultForTitle(results, prod.title);
        if (!itemResult) return;

        if (!prod.handle) return;
        const safeHandle = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(prod.handle) : prod.handle.replace(/["\\]/g, '\\$&');

        // Find matching product card links in the DOM with exact handle path boundary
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
            badge.style.fontSize = '10px';
            badge.style.fontWeight = 'bold';
            badge.style.boxShadow = '0 2px 6px rgba(0,0,0,0.4)';
            badge.style.pointerEvents = 'none';

            if (itemResult.risk_level === 'DANGER') {
              badge.style.backgroundColor = '#e11d48';
              badge.style.color = '#ffffff';
              badge.textContent = `🚨 IP: ${itemResult.top_term || 'DANGER'}`;
            } else if (itemResult.risk_level === 'WARNING') {
              badge.style.backgroundColor = '#f59e0b';
              badge.style.color = '#ffffff';
              badge.textContent = `⚠️ IP: ${itemResult.top_term || 'WARNING'}`;
            } else {
              badge.style.backgroundColor = '#10b981';
              badge.style.color = '#ffffff';
              badge.textContent = '✓ Safe';
            }

            // Ensure container is positioned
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
      // DOM injection is progressive enhancement, ignore any selector anomalies
    }
  };

  if (!isShopify) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center font-sans space-y-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shadow-sm">
          <Store className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-slate-200">{t.storeInsights.nonShopifyNotice}</h3>
          <p className="text-xs text-slate-400 max-w-[320px] leading-relaxed">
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
      <div className="space-y-4 py-6">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="h-20 animate-pulse rounded-xl bg-slate-800/60" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-800/60" />
          <div className="h-20 animate-pulse rounded-xl bg-slate-800/60" />
        </div>
        <div className="space-y-3 pt-2">
          <div className="h-14 animate-pulse rounded-xl bg-slate-800/50" />
          <div className="h-14 animate-pulse rounded-xl bg-slate-800/50" />
          <div className="h-14 animate-pulse rounded-xl bg-slate-800/50" />
        </div>
      </div>
    );
  }

  // Filter products based on active filter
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
    <div className="space-y-4 font-sans text-slate-100">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/80 p-3 shadow-sm">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <LayoutTemplate className="h-3.5 w-3.5 text-cyan-400" />
            <span>{t.storeInsights.themeDetected}</span>
          </div>
          <span className="mt-1.5 truncate text-xs font-bold text-slate-100" title={catalog?.themeName}>
            {catalog?.themeName || t.storeInsights.defaultTheme}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/80 p-3 shadow-sm">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <Package className="h-3.5 w-3.5 text-indigo-400" />
            <span>{t.storeInsights.catalogEstimate}</span>
          </div>
          <span className="mt-1.5 text-xs font-bold text-slate-100">
            {t.storeInsights.listedCount(catalog?.estimatedCatalogSize || 0)}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-slate-900/80 p-3 shadow-sm">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
            <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.storeInsights.currency}</span>
          </div>
          <span className="mt-1.5 text-xs font-bold text-slate-100">
            {catalog?.currency || 'USD'}
          </span>
        </div>
      </div>

      {/* Primary Action: One-Click Batch IP Clearance Scanner */}
      <div className="relative overflow-hidden rounded-xl border border-cyan-500/30 bg-gradient-to-r from-cyan-950/40 via-slate-900 to-slate-900 p-3 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
              <Zap className="h-3.5 w-3.5 text-cyan-400 fill-cyan-400" />
              <span>{t.storeInsights.batchScanBtn}</span>
            </div>
            <p className="mt-0.5 text-[10px] text-slate-400 truncate">
              {scanSummary
                ? t.storeInsights.batchScanSummary(scanSummary.danger, scanSummary.safe, scanSummary.warning)
                : t.storeInsights.radarClearanceSubtitle}
            </p>
          </div>

          <button
            onClick={handleBatchScan}
            disabled={batchScanning || !catalog || catalog.newestProducts.length === 0}
            className="flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {batchScanning ? (
              <>
                <span className="h-2 w-2 animate-ping rounded-full bg-white" />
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
          <div className="mt-2 text-[10px] text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded p-1.5">
            {batchError}
          </div>
        )}

        {/* Scan Summary Filter Pills */}
        {scanSummary && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400">{t.storeInsights.filterLabel}</span>
              <button
                onClick={() => setFilterMode('ALL')}
                className={`rounded px-1.5 py-0.5 font-semibold transition ${
                  filterMode === 'ALL'
                    ? 'bg-slate-700 text-white'
                    : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.storeInsights.filterAll} ({scanSummary.total})
              </button>
              <button
                onClick={() => setFilterMode('DANGER')}
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ${
                  filterMode === 'DANGER'
                    ? 'bg-rose-500 text-white'
                    : 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20'
                }`}
              >
                <span>🚨 {scanSummary.danger}</span>
                <span>{t.storeInsights.filterDanger}</span>
              </button>
              {scanSummary.warning > 0 && (
                <button
                  onClick={() => setFilterMode('WARNING')}
                  className={`flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ${
                    filterMode === 'WARNING'
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  }`}
                >
                  <span>⚠️ {scanSummary.warning}</span>
                  <span>{t.storeInsights.filterWarning}</span>
                </button>
              )}
              <button
                onClick={() => setFilterMode('SAFE')}
                className={`flex items-center gap-1 rounded px-1.5 py-0.5 font-semibold transition ${
                  filterMode === 'SAFE'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                }`}
              >
                <span>✓ {scanSummary.safe}</span>
                <span>{t.storeInsights.filterSafe}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Freshly Dropped Products Section */}
      <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-cyan-400" />
            <h4 className="text-xs font-bold tracking-wide text-slate-200">
              {t.storeInsights.latestDrops} ({displayedProducts.length})
            </h4>
          </div>
          <button
            onClick={loadData}
            title={t.storeInsights.refreshCatalog}
            className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {displayedProducts.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            {t.storeInsights.emptyCatalog}
          </div>
        ) : (
          <div className="max-h-[380px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
            {displayedProducts.slice(0, 30).map((prod) => {
              const res = getBatchResultForTitle(batchResults, prod.title);
              const isDanger = res?.risk_level === 'DANGER';
              const isWarning = res?.risk_level === 'WARNING';
              const isSafe = res?.risk_level === 'SAFE';

              return (
                <div
                  key={prod.id}
                  className={`group flex items-center justify-between gap-3 rounded-lg border p-2.5 transition-all ${
                    isDanger
                      ? 'border-rose-500/40 bg-rose-950/20 hover:border-rose-500/70 hover:bg-rose-950/30'
                      : isWarning
                      ? 'border-amber-500/40 bg-amber-950/20 hover:border-amber-500/70 hover:bg-amber-950/30'
                      : isSafe
                      ? 'border-emerald-500/30 bg-emerald-950/15 hover:border-emerald-500/50'
                      : 'border-slate-800/80 bg-slate-950/60 hover:border-slate-700 hover:bg-slate-900/80'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-md border border-slate-800 bg-slate-900">
                    {prod.imageUrl ? (
                      <img src={prod.imageUrl} alt={prod.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] text-slate-400">
                        IMG
                      </div>
                    )}
                    {isDanger && (
                      <div className="absolute inset-0 bg-rose-500/20 flex items-center justify-center">
                        <ShieldAlert className="h-5 w-5 text-rose-400 drop-shadow" />
                      </div>
                    )}
                    {isWarning && (
                      <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
                        <AlertTriangle className="h-5 w-5 text-amber-400 drop-shadow" />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={prod.url}
                        target="_blank"
                        rel="noreferrer"
                        className="truncate text-xs font-medium text-slate-200 hover:text-cyan-400 hover:underline"
                        title={prod.title}
                      >
                        {prod.title}
                      </a>
                      <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" />
                    </div>

                    <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-400">
                      <span className="font-semibold text-emerald-400">{prod.price}</span>
                      <span>•</span>
                      <span className="truncate">{prod.vendor}</span>

                      {/* Batch Scan Status Badge */}
                      {isDanger && (
                        <button
                          onClick={() => handleOpenRadarForProduct(prod)}
                          className="flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300 border border-rose-500/40 hover:bg-rose-500/30"
                          title={t.storeInsights.viewRiskEvidence}
                        >
                          <ShieldAlert className="h-2.5 w-2.5" />
                          <span>{res.top_term ? `🚨 ${res.top_term}` : t.storeInsights.badgeDanger}</span>
                        </button>
                      )}

                      {isWarning && (
                        <button
                          onClick={() => handleOpenRadarForProduct(prod)}
                          className="flex items-center gap-1 rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300 border border-amber-500/40 hover:bg-amber-500/30"
                          title={t.storeInsights.viewRiskEvidence}
                        >
                          <AlertTriangle className="h-2.5 w-2.5" />
                          <span>{res.top_term ? `⚠️ ${res.top_term}` : t.storeInsights.badgeWarning}</span>
                        </button>
                      )}

                      {isSafe && (
                        <span className="flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 border border-emerald-500/30">
                          <ShieldCheck className="h-2.5 w-2.5" />
                          <span>{t.storeInsights.badgeSafe}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenRadarForProduct(prod)}
                      title={t.storeInsights.checkIp}
                      className={`flex h-7 items-center gap-1 rounded-md px-2 text-[10px] font-semibold transition-colors ${
                        isDanger
                          ? 'border border-rose-500/50 bg-rose-500/30 text-rose-200 hover:bg-rose-500/40 font-bold'
                          : 'border border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/25'
                      }`}
                    >
                      <ShieldAlert className="h-3 w-3" />
                      <span>{t.storeInsights.radarBtn}</span>
                    </button>

                    <button
                      onClick={() => {
                        const numPrice = prod.rawPrice ?? parsePriceString(prod.price);
                        onSelectProductForSourcing(prod.title, numPrice, prod.imageUrl, catalog?.currency);
                      }}
                      title={t.storeInsights.checkSourcing}
                      className="flex h-7 items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 text-[10px] font-semibold text-cyan-300 transition-colors hover:bg-cyan-500/25"
                    >
                      <ShoppingCart className="h-3 w-3" />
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
