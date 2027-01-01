import * as React from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCategoryLabel } from '@/lib/categories';
import { buildCwsUrl, getApiBase } from '@/lib/constants';
import { SITE_COPY, type Lang } from '@/lib/i18n';
import { runLocalTroFallback } from '@/lib/ipFallback';
import {
  getDeviceId,
  initTurnstileGlobals,
  setTurnstileTokenCallback,
  type TurnstileApi,
} from '@/lib/turnstile';

declare global {
  interface Window {
    dropguardTurnstile?: TurnstileApi;
  }
}

export interface DetectedTerm {
  term: string;
  matched_text?: string;
  similarity?: number;
  match_type?: string;
  owner?: string;
  category?: string;
  lawsuit_risk?: string;
  description?: string;
}

export interface IpScanResult {
  risk_level: 'SAFE' | 'WARNING' | 'DANGER';
  risk_score: number;
  detected_terms: DetectedTerm[];
  summary?: string;
  product_title_analyzed?: string;
  is_offline_fallback?: boolean;
  fallback_reason?: 'network' | 'rate_limit';
}

interface TrademarkCheckerProps {
  lang: Lang;
  turnstileSiteKey?: string;
  compact?: boolean;
}

type UiState =
  | { kind: 'idle' }
  | { kind: 'result'; data: IpScanResult; analyzedTitle: string }
  | { kind: 'turnstile_wait'; pendingTitle: string; message: string }
  | { kind: 'turnstile_retry'; message: string }
  | { kind: 'error'; heading: string; message: string };

function formatLawsuitRiskLabel(risk: string | undefined, isZh: boolean): string {
  const key = (risk || '').toUpperCase();
  if (key === 'EXTREME') return isZh ? '极高危' : 'Extreme';
  if (key === 'HIGH') return isZh ? '高危' : 'High';
  if (key === 'MEDIUM') return isZh ? '中危' : 'Medium';
  if (key === 'LOW') return isZh ? '低危' : 'Low';
  return isZh ? '命中' : 'Match';
}

function formatMatchTypeLabel(matchType: string | undefined, isZh: boolean): string {
  const key = (matchType || '').toUpperCase();
  if (!key) return '';
  if (key === 'EXACT' || key === 'EXACT_MATCH') {
    return isZh ? '精确命中' : 'Exact match';
  }
  if (key === 'FUZZY_VARIATION' || key === 'FUZZY') {
    return isZh ? '模糊变体' : 'Fuzzy spelling';
  }
  if (key === 'PHONETIC_OR_ALIAS' || key === 'ALIAS') {
    return isZh ? '别名或谐音' : 'Alias / phonetic';
  }
  if (key === 'CONTEXTUAL' || key === 'CONTEXT_MATCH') {
    return isZh ? '语境命中' : 'Context match';
  }
  if (key === 'EVASION_DECODED' || key === 'ANTI_EVASION') {
    return isZh ? '防绕过还原' : 'Obfuscation decoded';
  }
  return key
    .toLowerCase()
    .split('_')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function formatMatchedText(matchedText: string, isZh: boolean): string {
  const fuzzyMatch = matchedText.match(/^(.+?)\s*\(fuzzy match for\s+(.+?)\)$/i);
  if (fuzzyMatch) {
    const [, token, target] = fuzzyMatch;
    const prettyTarget = target.charAt(0).toUpperCase() + target.slice(1);
    return isZh
      ? `${token}（近似拼写匹配 ${prettyTarget}）`
      : `${token} (fuzzy match for ${prettyTarget})`;
  }
  return matchedText;
}

function formatVerdictSummary(
  data: IpScanResult,
  isZh: boolean,
  safeFallbackSummary: string
): string {
  if (data.is_offline_fallback && data.summary) {
    return data.summary;
  }

  const count = data.detected_terms.length;

  if (isZh) {
    if (data.risk_level === 'DANGER') {
      return `检出高危商标风险，共命中 ${count} 个已注册品牌或 TRO 重点词条。直接上架或投放广告可能导致链接下架、收款受限或触发美国 TRO 临时禁令。`;
    }
    if (data.risk_level === 'WARNING') {
      return `检测到 ${count} 条疑似关联商标记录，请结合商品图、包装及实际类目人工核查品牌授权后再放量。`;
    }
    return '未在当前 10 万+ USPTO 与高危 TRO 词库中检出匹配词条。上架前仍建议单独核查产品外观、LOGO 图案及包装细节。';
  }

  if (data.summary) {
    return data.summary
      .replace(/\b([2-9]|\d{2,})\s+registered trademark\/patent entity\b/g, '$1 registered trademark/patent entities')
      .replace(/\b([2-9]|\d{2,})\s+registered trademark entity\b/g, '$1 registered trademark entities')
      .replace(/\b([2-9]|\d{2,})\s+medium-risk USPTO record\b/g, '$1 medium-risk USPTO records')
      .replace(/\b([2-9]|\d{2,})\s+near-match variant\b/g, '$1 near-match variants');
  }

  if (data.risk_level === 'DANGER') {
    return `Matched ${count} registered trademark ${count === 1 ? 'entity' : 'entities'} from USPTO & TRO records. Listing or advertising this item carries account suspension and TRO freeze risk.`;
  }
  if (data.risk_level === 'WARNING') {
    return `Detected ${count} potential trademark ${count === 1 ? 'overlap' : 'overlaps'}. Verify packaging, logos, and supplier authorization before scaling.`;
  }
  return safeFallbackSummary;
}

export default function TrademarkChecker({
  lang,
  turnstileSiteKey = '',
  compact = false,
}: TrademarkCheckerProps) {
  const t = SITE_COPY[lang].trademarkTool;
  const isZh = lang === 'zh';

  const [titleInput, setTitleInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [uiState, setUiState] = React.useState<UiState>({ kind: 'idle' });
  const copyTimerRef = React.useRef<number | null>(null);
  const slotRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const getActiveSiteKey = React.useCallback((): string => {
    const attrKey = slotRef.current?.getAttribute('data-turnstile-sitekey') || '';
    return (attrKey || turnstileSiteKey || '').trim();
  }, [turnstileSiteKey]);

  const executeScan = React.useCallback(
    async (rawTitle: string) => {
      const cleanTitle = String(rawTitle || '').trim().slice(0, 500);
      if (!cleanTitle) {
        setUiState({
          kind: 'error',
          heading: t.errEmptyHeading,
          message: t.errEmpty,
        });
        inputRef.current?.focus();
        return;
      }

      setTitleInput(cleanTitle);

      // Update ?q= cleanly on dedicated trademark checker routes
      if (
        typeof window !== 'undefined' &&
        window.location.pathname.includes('trademark-checker')
      ) {
        const checkerPath = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
        const nextUrl = `${checkerPath}?q=${encodeURIComponent(cleanTitle)}`;
        if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
          window.history.replaceState(null, '', nextUrl);
        }
      }

      setIsLoading(true);
      const token =
        (typeof window !== 'undefined' &&
          window.dropguardTurnstile?.getToken()) ||
        '';

      const payload: { product_title: string; cf_turnstile_response?: string } = {
        product_title: cleanTitle,
      };
      if (token) {
        payload.cf_turnstile_response = token;
      }

      try {
        const res = await fetch(`${getApiBase()}/api/v1/ip-check`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': getDeviceId(),
            'X-DropGuard-Client': 'web',
          },
          body: JSON.stringify(payload),
        });

        if (res.status === 429) {
          const fallbackData = runLocalTroFallback(cleanTitle, 'rate_limit', lang);
          setUiState({
            kind: 'result',
            data: fallbackData,
            analyzedTitle: cleanTitle,
          });
          return;
        }

        const data = (await res.json().catch(() => ({}))) as Partial<IpScanResult> & {
          error?: string;
          message?: string;
        };

        if (res.status === 403 && data?.error === 'TURNSTILE_FAILED') {
          const activeKey = getActiveSiteKey();
          if (activeKey && typeof window !== 'undefined') {
            window.dropguardTurnstile?.render(activeKey);
          }
          setUiState({
            kind: 'turnstile_retry',
            message: t.turnstileRetryMsg,
          });
          return;
        }

        if (!res.ok) {
          setUiState({
            kind: 'error',
            heading: t.errGeneric,
            message: data?.message || t.errGeneric,
          });
          return;
        }

        const normalized: IpScanResult = {
          risk_level:
            data.risk_level === 'DANGER' ||
            data.risk_level === 'WARNING' ||
            data.risk_level === 'SAFE'
              ? data.risk_level
              : 'SAFE',
          risk_score:
            typeof data.risk_score === 'number' && Number.isFinite(data.risk_score)
              ? Math.max(0, Math.min(100, Math.round(data.risk_score)))
              : 0,
          detected_terms: Array.isArray(data.detected_terms)
            ? data.detected_terms
            : [],
          summary: data.summary,
          product_title_analyzed: data.product_title_analyzed || cleanTitle,
        };

        setUiState({
          kind: 'result',
          data: normalized,
          analyzedTitle: normalized.product_title_analyzed || cleanTitle,
        });
      } catch {
        const fallbackData = runLocalTroFallback(cleanTitle, 'network', lang);
        setUiState({
          kind: 'result',
          data: fallbackData,
          analyzedTitle: cleanTitle,
        });
      } finally {
        setIsLoading(false);
        if (typeof window !== 'undefined') {
          window.dropguardTurnstile?.reset();
        }
      }
    },
    [getActiveSiteKey, isZh, lang, t]
  );

  React.useEffect(() => {
    const api = initTurnstileGlobals(turnstileSiteKey);
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const qParam = (params.get('q') || params.get('title') || '')
      .trim()
      .slice(0, 500);

    if (qParam) {
      setTitleInput(qParam);
      const activeKey = getActiveSiteKey();
      const token = api.getToken();
      if (activeKey && !token) {
        setUiState({
          kind: 'turnstile_wait',
          pendingTitle: qParam,
          message: t.turnstileWaitMsg(qParam),
        });
        setTurnstileTokenCallback(() => {
          setTurnstileTokenCallback(null);
          void executeScan(qParam);
        });
      } else {
        void executeScan(qParam);
      }
    }

    return () => {
      setTurnstileTokenCallback(null);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [executeScan, getActiveSiteKey, t, turnstileSiteKey]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void executeScan(titleInput);
  };

  const handleSampleClick = (sampleValue: string) => {
    setTitleInput(sampleValue);
    void executeScan(sampleValue);
  };

  const handleClearInput = () => {
    setTitleInput('');
    if (uiState.kind === 'error') {
      setUiState({ kind: 'idle' });
    }
    inputRef.current?.focus();
  };

  const handleCopyShareLink = async (analyzedTitle: string) => {
    if (typeof window === 'undefined') return;
    const checkerPath = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
    const shareUrl = `${window.location.origin}${checkerPath}?q=${encodeURIComponent(analyzedTitle)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const el = document.createElement('input');
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const renderRiskBadge = (level: IpScanResult['risk_level']) => {
    if (level === 'DANGER') {
      return (
        <Badge
          variant="outline"
          className="h-6 px-2.5 text-xs font-semibold border-[var(--risk-danger-border)] bg-[var(--risk-danger-surface)] text-[var(--risk-danger-text)]"
        >
          <ShieldAlert className="size-3.5" />
          DANGER
        </Badge>
      );
    }
    if (level === 'WARNING') {
      return (
        <Badge
          variant="outline"
          className="h-6 px-2.5 text-xs font-semibold border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[var(--risk-warning-text)]"
        >
          <AlertTriangle className="size-3.5" />
          WARNING
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="h-6 px-2.5 text-xs font-semibold border-[var(--risk-safe-border)] bg-[var(--risk-safe-surface)] text-[var(--risk-safe-text)]"
      >
        <ShieldCheck className="size-3.5" />
        SAFE
      </Badge>
    );
  };

  const getProgressBarColor = (level: IpScanResult['risk_level']) => {
    if (level === 'DANGER') return '[&_[data-slot=progress-indicator]]:bg-[#DC2626]';
    if (level === 'WARNING') return '[&_[data-slot=progress-indicator]]:bg-[#D97706]';
    return '[&_[data-slot=progress-indicator]]:bg-[#059669]';
  };

  return (
    <div className="space-y-4 text-left">
      <form id="ip-check-form" onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ip-title-input"
            className="text-xs font-medium text-[#52525B]"
          >
            {t.inputLabel}
          </label>
          {(!compact || titleInput.length > 250) && (
            <span className="text-xs text-[#52525B] tabular-nums">
              {titleInput.length}/500
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#52525B]" />
            <Input
              ref={inputRef}
              id="ip-title-input"
              type="text"
              maxLength={500}
              value={titleInput}
              onChange={(e) => setTitleInput(e.target.value)}
              placeholder={t.inputPlaceholder}
              className="h-11 pl-9 pr-9 bg-white border-[#E5E7EB] text-sm text-[#111827] placeholder:text-[#52525B]/70"
            />
            {titleInput.length > 0 && (
              <button
                type="button"
                onClick={handleClearInput}
                aria-label={isZh ? '清空输入' : 'Clear input'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-6 items-center justify-center rounded-md text-[#71717A] hover:text-[#111827] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Button
            id="ip-submit-btn"
            type="submit"
            disabled={isLoading}
            className="h-11 px-5 bg-[#111827] hover:bg-[#1F2937] text-white font-medium text-sm shrink-0 cursor-pointer"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {isLoading ? t.scanningLabel : t.submitLabel}
          </Button>
        </div>
      </form>

      {/* Inline lightweight sample links */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#52525B]">
        <span>{t.samplePrefix}</span>
        {t.samples.map((sample, idx) => (
          <React.Fragment key={sample.value}>
            {idx > 0 && <span aria-hidden="true" className="text-[#D1D5DB]">·</span>}
            <button
              type="button"
              onClick={() => handleSampleClick(sample.value)}
              className="text-[#2563EB] hover:underline font-medium cursor-pointer py-0.5"
            >
              {sample.label}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Turnstile explicit mount slot */}
      <div
        id="turnstile-slot"
        ref={slotRef}
        className="cf-turnstile-slot"
        data-turnstile-sitekey={turnstileSiteKey}
      />

      {/* Live Scan Results Container */}
      <div id="ip-result" aria-live="polite" className="space-y-4">
        {isLoading && uiState.kind === 'idle' && (
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]/70 px-4 py-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-[#52525B]">
            <Loader2 className="size-4 animate-spin text-[#2563EB]" />
            <span>
              {isZh
                ? '正在检索 10 万+ USPTO 与高危 TRO 词库...'
                : 'Screening against 100,000+ USPTO & TRO records...'}
            </span>
          </div>
        )}

        {uiState.kind === 'turnstile_wait' && (
          <Alert className="border-[#E5E7EB] bg-[#F5F5F7] text-[#111827]">
            <AlertTriangle className="size-4 text-[#B45309]" />
            <AlertTitle className="font-semibold">{t.turnstileHeading}</AlertTitle>
            <AlertDescription className="text-[#52525B]">
              {uiState.message}
            </AlertDescription>
          </Alert>
        )}

        {uiState.kind === 'turnstile_retry' && (
          <Alert className="border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[#111827]">
            <AlertTriangle className="size-4 text-[var(--risk-warning-text)]" />
            <AlertTitle className="font-semibold text-[var(--risk-warning-text)]">
              {t.turnstileHeading}
            </AlertTitle>
            <AlertDescription className="text-[#52525B]">
              {uiState.message}
            </AlertDescription>
          </Alert>
        )}

        {uiState.kind === 'error' && (
          <Alert className="border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[#111827]">
            <AlertTriangle className="size-4 text-[var(--risk-warning-text)]" />
            <AlertTitle className="font-semibold text-[var(--risk-warning-text)]">
              {uiState.heading}
            </AlertTitle>
            <AlertDescription className="text-[#52525B]">
              {uiState.message}
            </AlertDescription>
          </Alert>
        )}

        {uiState.kind === 'result' && (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 sm:p-5 space-y-4">
            {uiState.data.is_offline_fallback && (
              <div className="rounded-lg border border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] px-3 py-2 text-xs font-medium text-[var(--risk-warning-text)]">
                {uiState.data.fallback_reason === 'rate_limit'
                  ? t.offlineRateLimit
                  : t.offlineNetwork}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  {renderRiskBadge(uiState.data.risk_level)}
                  <span className="text-sm font-semibold text-[#111827]">
                    {t.riskLabels[uiState.data.risk_level]}
                  </span>
                </div>
                <p className="text-xs text-[#52525B] break-words">
                  <span>{t.checkedTitlePrefix}</span>
                  <span className="font-medium text-[#111827]">
                    {uiState.analyzedTitle}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyShareLink(uiState.analyzedTitle)}
                  className="h-9 px-3 border-[#E5E7EB] text-xs font-medium text-[#111827] hover:bg-[#F5F5F7] cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="size-3.5 text-[#047857]" />
                      {t.copiedShare}
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5 text-[#52525B]" />
                      {t.copyShare}
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Score meter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#52525B]">{t.scoreLabel}</span>
                <span className="font-semibold text-[#111827] tabular-nums">
                  {uiState.data.risk_score}/100
                </span>
              </div>
              <Progress
                value={uiState.data.risk_score}
                aria-label={`${t.scoreLabel}: ${uiState.data.risk_score}/100`}
                className={`h-2 bg-[#F5F5F7] ${getProgressBarColor(uiState.data.risk_level)}`}
              />
            </div>

            <p className="text-sm text-[#52525B] leading-relaxed">
              {formatVerdictSummary(uiState.data, isZh, t.safeFallbackSummary)}
            </p>

            {/* Matched terms table */}
            {uiState.data.detected_terms.length > 0 && (
              <div className="rounded-lg border border-[#E5E7EB] overflow-hidden">
                <Table>
                  <TableHeader className="bg-[#F5F5F7]">
                    <TableRow className="border-[#E5E7EB] hover:bg-[#F5F5F7]">
                      <TableHead className="text-xs font-semibold text-[#111827]">
                        {isZh ? '命中商标' : 'Matched Term'}
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-[#111827]">
                        {isZh ? '权利人 / 类目' : 'Owner / Category'}
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-[#111827]">
                        {isZh ? '风险与匹配' : 'Match'}
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-[#111827] text-right">
                        {isZh ? '相似度' : 'Similarity'}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {uiState.data.detected_terms.map((item, index) => {
                      const simPct =
                        typeof item.similarity === 'number'
                          ? `${Math.round(item.similarity * 100)}%`
                          : '100%';
                      const localizedCat = formatCategoryLabel(item.category, isZh);
                      return (
                        <TableRow
                          key={`${item.term}-${index}`}
                          className="border-[#E5E7EB]"
                        >
                          <TableCell className="align-top whitespace-normal py-3">
                            <div className="font-semibold text-[#111827]">
                              {item.term}
                            </div>
                            {item.matched_text && item.matched_text !== item.term && (
                              <div className="text-xs text-[#52525B] mt-0.5">
                                {isZh ? '命中词：' : 'Hit: '}
                                <span className="font-medium text-[#111827]">
                                  {formatMatchedText(item.matched_text, isZh)}
                                </span>
                              </div>
                            )}
                            {item.description && (
                              <p className="text-xs text-[#52525B] mt-1 leading-relaxed max-w-md">
                                {isZh ? '商标特征参考（EN）：' : ''}
                                {item.description}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="align-top whitespace-normal py-3">
                            <div className="text-xs font-medium text-[#111827]">
                              {item.owner || '—'}
                            </div>
                            {localizedCat && (
                              <div className="text-xs text-[#52525B] mt-0.5">
                                {localizedCat}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="align-top py-3">
                            <div className="flex flex-col items-start gap-1">
                              <Badge
                                variant="outline"
                                className={`text-[11px] font-medium ${
                                  (item.lawsuit_risk || '').toUpperCase() === 'EXTREME'
                                    ? 'border-[var(--risk-danger-border)] bg-[var(--risk-danger-surface)] text-[var(--risk-danger-text)]'
                                    : (item.lawsuit_risk || '').toUpperCase() === 'HIGH'
                                      ? 'border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[var(--risk-warning-text)]'
                                      : 'border-[#E5E7EB] bg-[#F5F5F7] text-[#111827]'
                                }`}
                              >
                                {formatLawsuitRiskLabel(item.lawsuit_risk, isZh)}
                              </Badge>
                              {item.match_type && (
                                <span className="text-xs text-[#52525B]">
                                  {formatMatchTypeLabel(item.match_type, isZh)}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="align-top py-3 text-right font-semibold text-[#111827] tabular-nums">
                            {simPct}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* DANGER escalated CWS Alert CTA or subtle SAFE/WARNING CWS link */}
            {uiState.data.risk_level === 'DANGER' ? (
              <Alert className="border-[var(--risk-danger-border)] bg-[var(--risk-danger-surface)] p-4">
                <ShieldAlert className="size-4 text-[var(--risk-danger-text)]" />
                <AlertTitle className="font-semibold text-[var(--risk-danger-text)]">
                  {t.dangerCtaTitle}
                </AlertTitle>
                <AlertDescription className="text-[#52525B] space-y-3 mt-1">
                  <p className="text-xs sm:text-sm leading-relaxed">{t.dangerCtaBody}</p>
                  <div>
                    <Button
                      asChild
                      className="h-10 px-4 bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-sm font-medium no-underline hover:no-underline"
                    >
                      <a
                        href={buildCwsUrl('trademark_result_danger', 'danger_escalation')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="no-underline! hover:no-underline! text-white! hover:text-white!"
                      >
                        {t.dangerCtaButton}
                        <ExternalLink className="size-3.5" />
                      </a>
                    </Button>
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] px-4 py-3 text-xs sm:text-sm">
                <span className="text-[#52525B] leading-relaxed">{t.resultBarPrompt}</span>
                <Button
                  asChild
                  size="sm"
                  className="h-9 px-3.5 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium shrink-0 no-underline hover:no-underline"
                >
                  <a
                    href={buildCwsUrl(
                      uiState.data.risk_level === 'WARNING'
                        ? 'trademark_result_warning'
                        : 'trademark_result_safe',
                      'trademark_result'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="no-underline! hover:no-underline! text-white! hover:text-white!"
                  >
                    {t.resultBarLink}
                    <ExternalLink className="size-3.5" />
                  </a>
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom extension prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] text-xs text-[#52525B]">
        <span>{t.footerPrompt}</span>
        <a
          href={buildCwsUrl('trademark_workbench_footer', 'free_extension')}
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
