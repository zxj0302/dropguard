import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Search, Building2 } from 'lucide-react';
import { runIpCheck, IpCheckResult, QuotaExceededError, QuotaInfo } from '../services/api';
import { PaywallView } from './PaywallView';
import { Language, translations } from '../i18n';

interface IpRadarTabProps {
  deviceId: string;
  initialTitle?: string;
  initialImage?: string;
  quota?: QuotaInfo;
  upgradeUrl?: string;
  autoRunTrigger?: number;
  onQuotaUpdate: (quota: QuotaInfo) => void;
  initialResult?: IpCheckResult | null;
  onDetectedCountChange?: (count: number) => void;
  lang?: Language;
}

export const IpRadarTab: React.FC<IpRadarTabProps> = ({
  deviceId,
  initialTitle = '',
  initialImage,
  initialResult,
  quota,
  upgradeUrl,
  autoRunTrigger,
  onQuotaUpdate,
  onDetectedCountChange,
  lang = 'en',
}) => {
  const [productTitle, setProductTitle] = useState(initialTitle);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<IpCheckResult | null>(initialResult || null);
  const [error, setError] = useState<string | null>(null);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const t = translations[lang];
  const requestSeq = useRef(0);
  const loadingRef = useRef(false);

  useEffect(() => {
    if (quota && (quota.isPro || quota.freeMode || quota.remaining > 0)) {
      setIsQuotaExceeded(false);
    }
  }, [quota]);

  useEffect(() => {
    if (initialTitle && initialTitle.trim()) {
      setProductTitle(initialTitle);
    } else {
      setProductTitle('');
    }

    if (initialResult) {
      setResult(initialResult);
      setError(null);
      setIsQuotaExceeded(false);
      onDetectedCountChange?.(initialResult.detected_terms?.length || 0);
    } else {
      setResult(null);
      setError(null);
      onDetectedCountChange?.(0);
    }

    requestSeq.current++;
    loadingRef.current = false;
    setLoading(false);
  }, [initialTitle, initialResult]);

  useEffect(() => {
    if (autoRunTrigger && autoRunTrigger > 0 && initialTitle && initialTitle.trim()) {
      handleRunScan(initialTitle);
    }
  }, [autoRunTrigger]);

  const handleRunScan = async (titleToScan?: string) => {
    if (loadingRef.current) return;
    const targetTitle = (titleToScan || productTitle).trim();
    if (!targetTitle) return;

    const seq = ++requestSeq.current;
    loadingRef.current = true;
    setLoading(true);
    setError(null);
    setIsQuotaExceeded(false);

    try {
      const res = await runIpCheck(targetTitle, deviceId, initialImage);
      if (seq !== requestSeq.current) return;
      setResult(res.data);
      onQuotaUpdate(res.quota);
      onDetectedCountChange?.(res.data.detected_terms?.length || 0);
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
        setError(err?.message || t.ipRadar.scanFailed);
      }
    } finally {
      if (seq === requestSeq.current) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  };

  if (isQuotaExceeded) {
    return (
      <PaywallView
        deviceId={deviceId}
        upgradeUrl={upgradeUrl}
        resetAt={quota?.resetAt}
        lang={lang}
        onQuotaReset={() => {
          setIsQuotaExceeded(false);
          handleRunScan();
        }}
      />
    );
  }

  const getRiskLabel = () => {
    if (!result) return '';
    if (result.risk_level === 'DANGER') return t.ipRadar.riskDanger;
    if (result.risk_level === 'WARNING') return t.ipRadar.riskWarning;
    return t.ipRadar.riskSafe;
  };

  const getSummaryText = () => {
    if (!result) return '';
    if (lang === 'zh') {
      if (result.risk_level === 'DANGER') return t.ipRadar.dangerSummary(result.detected_terms?.length || 0);
      if (result.risk_level === 'WARNING') return t.ipRadar.warningSummary(result.detected_terms?.length || 0);
      return t.ipRadar.safeSummary;
    }
    return result.summary || t.ipRadar.safeSummary;
  };

  return (
    <div className="space-y-4 font-sans text-[#111827]">
      {/* Title Input & Action */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[#52525B]">
          {t.ipRadar.inputLabel}
        </label>
        <div className="relative">
          <input
            type="text"
            value={productTitle}
            onChange={(e) => setProductTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !loading) handleRunScan();
            }}
            placeholder={t.ipRadar.inputPlaceholder}
            className="w-full rounded-xl border border-[#E5E7EB] bg-white py-2.5 pl-3.5 pr-24 text-xs text-[#111827] placeholder-[#9CA3AF] transition-colors focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
          />
          <button
            onClick={() => handleRunScan()}
            disabled={loading || !productTitle.trim()}
            className="absolute right-1.5 top-1.5 flex h-7 items-center gap-1.5 rounded-lg bg-[#111827] px-3 text-[11px] font-medium text-white transition-colors hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                {t.ipRadar.scanning}
              </span>
            ) : (
              <>
                <Search className="h-3 w-3" />
                <span>{t.ipRadar.scanBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => handleRunScan()}
            className="mt-2 text-[11px] font-medium underline hover:text-[#991B1B]"
          >
            {t.ipRadar.retry}
          </button>
        </div>
      )}

      {/* Light Skeleton Loading View */}
      {loading && (
        <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#FAFAFB] p-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 animate-pulse rounded-xl bg-[#E5E7EB]" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-1/3 animate-pulse rounded bg-[#E5E7EB]" />
              <div className="h-3 w-2/3 animate-pulse rounded bg-[#F5F5F7]" />
            </div>
          </div>
          <div className="h-14 animate-pulse rounded-xl bg-[#F5F5F7]" />
          <div className="h-20 animate-pulse rounded-xl bg-[#F5F5F7]" />
        </div>
      )}

      {/* Results View */}
      {result && !loading && (
        <div className="space-y-3.5">
          {/* Risk Level & Gauge Meter Card */}
          <div
            className={`rounded-2xl border p-4 transition-all ${
              result.risk_level === 'DANGER'
                ? 'border-[#FECACA] bg-[#FEF2F2]/80'
                : result.risk_level === 'WARNING'
                ? 'border-[#FDE68A] bg-[#FFFBEB]/85'
                : 'border-[#A7F3D0] bg-[#ECFDF5]/80'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
                    result.risk_level === 'DANGER'
                      ? 'bg-[#DC2626]'
                      : result.risk_level === 'WARNING'
                      ? 'bg-[#D97706]'
                      : 'bg-[#047857]'
                  }`}
                >
                  {result.risk_level === 'DANGER' ? (
                    <ShieldAlert className="h-5 w-5" />
                  ) : result.risk_level === 'WARNING' ? (
                    <AlertTriangle className="h-5 w-5" />
                  ) : (
                    <ShieldCheck className="h-5 w-5" />
                  )}
                </div>

                <div>
                  <span
                    className={`text-sm font-bold tracking-tight ${
                      result.risk_level === 'DANGER'
                        ? 'text-[#B91C1C]'
                        : result.risk_level === 'WARNING'
                        ? 'text-[#B45309]'
                        : 'text-[#047857]'
                    }`}
                  >
                    {getRiskLabel()}
                  </span>
                  <p className="mt-0.5 text-[11px] text-[#52525B] tabular-nums">
                    {t.ipRadar.riskScore}: {result.risk_score} / 100
                  </p>
                </div>
              </div>

              {/* Clean Score Ring */}
              <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                <svg className="h-14 w-14 -rotate-90 transform" viewBox="0 0 36 36">
                  <path
                    className="text-[#E5E7EB]"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={
                      result.risk_level === 'DANGER'
                        ? 'text-[#DC2626]'
                        : result.risk_level === 'WARNING'
                        ? 'text-[#D97706]'
                        : 'text-[#047857]'
                    }
                    strokeDasharray={`${result.risk_score}, 100`}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-xs font-bold text-[#111827] tabular-nums">
                  {result.risk_score}
                </span>
              </div>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#374151]">
              {getSummaryText()}
            </p>
          </div>

          {/* Detected Matches List */}
          {result.detected_terms && result.detected_terms.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-[#52525B]">
                {t.ipRadar.detectedMatches} ({result.detected_terms.length})
              </div>

              <div className="space-y-2">
                {result.detected_terms.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#E5E7EB] bg-white p-3 transition-colors hover:border-[#D1D5DB]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[#111827] text-xs">{item.term}</span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              item.lawsuit_risk === 'EXTREME'
                                ? 'border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                                : item.lawsuit_risk === 'HIGH'
                                ? 'border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]'
                                : 'border border-[#E5E7EB] bg-[#F5F5F7] text-[#52525B]'
                            }`}
                          >
                            {item.lawsuit_risk === 'EXTREME'
                              ? t.ipRadar.extremeLawsuit
                              : item.lawsuit_risk === 'HIGH'
                              ? t.ipRadar.highLawsuit
                              : t.ipRadar.mediumLawsuit}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px] text-[#52525B]">
                          <Building2 className="h-3 w-3 text-[#71717A]" />
                          <span>{item.owner}</span>
                          <span className="text-[#D1D5DB]">·</span>
                          <span>{item.category}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-[#2563EB] tabular-nums">
                          {Math.round(item.similarity * 100)}%
                        </span>
                        <div className="text-[10px] text-[#71717A]">{t.ipRadar.similarity}</div>
                      </div>
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-[#52525B]">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
