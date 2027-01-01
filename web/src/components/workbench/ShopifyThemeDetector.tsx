import * as React from 'react';
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ExternalLink,
  Globe,
  Info,
  Layers,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { buildCwsUrl, getApiBase } from '@/lib/constants';
import type { Lang } from '@/lib/i18n';
import {
  THEME_DETECTOR_COPY,
  type ThemeDetectResponse,
} from '@/lib/themeDetectorCopy';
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

interface ShopifyThemeDetectorProps {
  lang: Lang;
  turnstileSiteKey?: string;
}

type UiState =
  | { kind: 'idle' }
  | { kind: 'result'; data: ThemeDetectResponse }
  | { kind: 'turnstile_wait'; pendingUrl: string; message: string }
  | { kind: 'turnstile_retry'; message: string }
  | {
      kind: 'error';
      heading: string;
      message: string;
      showFallback: boolean;
    };

function normalizeThemeDetectResponse(
  raw: Partial<ThemeDetectResponse>,
  fallbackUrl: string
): ThemeDetectResponse {
  const validStatus =
    raw.status === 'detected' ||
    raw.status === 'not_shopify' ||
    raw.status === 'blocked' ||
    raw.status === 'unreachable'
      ? raw.status
      : raw.is_shopify
        ? 'detected'
        : 'not_shopify';

  return {
    status: validStatus,
    url: typeof raw.url === 'string' && raw.url ? raw.url : fallbackUrl,
    hostname:
      typeof raw.hostname === 'string' && raw.hostname
        ? raw.hostname
        : fallbackUrl.replace(/^https?:\/\//i, '').split('/')[0] || fallbackUrl,
    is_shopify: Boolean(raw.is_shopify),
    theme: raw.theme
      ? {
          name: raw.theme.name ?? null,
          id: raw.theme.id ?? null,
          theme_store_id:
            typeof raw.theme.theme_store_id === 'number'
              ? raw.theme.theme_store_id
              : null,
          is_official_theme_store: Boolean(raw.theme.is_official_theme_store),
          role: raw.theme.role ?? null,
          confidence:
            raw.theme.confidence === 'high' ||
            raw.theme.confidence === 'medium' ||
            raw.theme.confidence === 'low'
              ? raw.theme.confidence
              : 'low',
        }
      : null,
    currency: raw.currency ?? null,
    shop_domain: raw.shop_domain ?? null,
    signals: Array.isArray(raw.signals) ? raw.signals : [],
    http_status: typeof raw.http_status === 'number' ? raw.http_status : null,
    fallback_recommended:
      typeof raw.fallback_recommended === 'boolean'
        ? raw.fallback_recommended
        : validStatus !== 'detected',
    message: typeof raw.message === 'string' ? raw.message : '',
  };
}

function formatThemeDetectMessage(
  data: ThemeDetectResponse,
  isZh: boolean
): string {
  if (!isZh) return data.message;

  if (data.status === 'detected') {
    if (data.theme?.name) {
      if (data.theme.confidence === 'high') {
        return `已识别到 Shopify 主题「${data.theme.name}」。`;
      }
      return `已识别为 Shopify 独立站，推测当前主题为「${data.theme.name}」。`;
    }
    return '已识别为 Shopify 独立站，但主题元数据已隐藏或采用无头架构。建议在浏览器中使用免费 Chrome 扩展实时查看页面信息。';
  }

  if (data.status === 'not_shopify') {
    if (/binary/i.test(data.message)) {
      return '目标链接返回的是媒体或文档文件，而非 Shopify 独立站网页。';
    }
    return '未在该网址检出明显的 Shopify 独立站技术标记。';
  }

  if (data.status === 'blocked') {
    return '目标站点拦截了服务端自动检测（启用了人机防护或防火墙）。请安装免费 DropGuard Chrome 扩展，直接在浏览器标签页实时识别。';
  }

  if (/redirect limit/i.test(data.message)) {
    return '目标站点跳转次数超过上限。请在浏览器打开该站点后使用免费 Chrome 扩展实时识别。';
  }
  if (/invalid redirect|incomplete redirect/i.test(data.message)) {
    return '目标站点返回了无效或不完整的跳转响应。请改用免费 Chrome 扩展在实时标签页检测。';
  }
  return '目标站点响应超时或暂时无法访问。请安装免费 DropGuard Chrome 扩展进行本地客户端检测。';
}

function formatThemeRole(role: string | null | undefined, isZh: boolean): string | null {
  if (!role) return null;
  if (!isZh) return role;
  const lower = role.toLowerCase();
  if (lower === 'main') return '主发布主题 (main)';
  if (lower === 'unpublished') return '未发布草稿 (unpublished)';
  if (lower === 'demo') return '演示主题 (demo)';
  return role;
}

function formatBadUrlMessage(
  errorCode: string | undefined,
  rawMessage: string | undefined,
  isZh: boolean,
  fallback: string
): string {
  if (!isZh) return rawMessage || fallback;
  const msg = rawMessage || '';
  if (/redirect target/i.test(msg)) {
    return '目标站点跳转到了非公开的 HTTP/HTTPS 地址，已出于安全限制拦截。';
  }
  if (/only public http/i.test(msg)) {
    return '仅支持检测公开的 HTTP 或 HTTPS 独立站网址。';
  }
  if (/non-standard ports/i.test(msg)) {
    return '出于安全限制，暂不支持检测非标准端口网址。';
  }
  if (/credentials/i.test(msg)) {
    return '网址中不能包含内嵌账号密码信息。';
  }
  if (/whitespace|control/i.test(msg)) {
    return '网址中不能包含空格或不可见控制字符。';
  }
  if (
    errorCode === 'UNSAFE_URL' ||
    /private network|blocked|ipv6|numeric/i.test(msg)
  ) {
    return '目标地址属于受限、内网或本地网段，出于 SSRF 安全边界限制禁止服务端请求。';
  }
  if (/single-label|localhost|internal/i.test(msg)) {
    return '不支持检测 localhost、单段主机名或内网地址，请输入公开独立站域名。';
  }
  return '请输入有效的公开独立站域名或链接（例如 gymshark.com 或 allbirds.com）。';
}

export default function ShopifyThemeDetector({
  lang,
  turnstileSiteKey = '',
}: ShopifyThemeDetectorProps) {
  const t = THEME_DETECTOR_COPY[lang];
  const isZh = lang === 'zh';

  const [urlInput, setUrlInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [uiState, setUiState] = React.useState<UiState>({ kind: 'idle' });

  const slotRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const fallbackCwsUrl = buildCwsUrl(
    'theme_detector_fallback',
    'free_extension'
  );
  const footerCwsUrl = buildCwsUrl('theme_detector_footer', 'free_extension');

  const getActiveSiteKey = React.useCallback((): string => {
    const attrKey =
      slotRef.current?.getAttribute('data-turnstile-sitekey') || '';
    return (attrKey || turnstileSiteKey || '').trim();
  }, [turnstileSiteKey]);

  const executeDetect = React.useCallback(
    async (rawUrl: string) => {
      const cleanUrl = String(rawUrl || '').trim().slice(0, 2048);
      if (!cleanUrl) {
        setUiState({
          kind: 'error',
          heading: t.errEmptyHeading,
          message: t.errEmpty,
          showFallback: false,
        });
        inputRef.current?.focus();
        return;
      }

      setUrlInput(cleanUrl);
      setIsLoading(true);

      const token =
        (typeof window !== 'undefined' &&
          window.dropguardTurnstile?.getToken()) ||
        '';

      const payload: { url: string; cf_turnstile_response?: string } = {
        url: cleanUrl,
      };
      if (token) {
        payload.cf_turnstile_response = token;
      }

      try {
        const res = await fetch(`${getApiBase()}/api/v1/theme-detect`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': getDeviceId(),
            'X-DropGuard-Client': 'web',
          },
          body: JSON.stringify(payload),
        });

        const data = (await res.json().catch(() => ({}))) as Partial<
          ThemeDetectResponse
        > & {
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

        if (res.status === 429) {
          setUiState({
            kind: 'error',
            heading: t.errRateLimitHeading,
            message: isZh ? t.errRateLimitMsg : data?.message || t.errRateLimitMsg,
            showFallback: true,
          });
          return;
        }

        if (res.status === 400) {
          setUiState({
            kind: 'error',
            heading: t.errInvalidUrlHeading,
            message: formatBadUrlMessage(data?.error, data?.message, isZh, t.errEmpty),
            showFallback: false,
          });
          return;
        }

        if (!res.ok) {
          setUiState({
            kind: 'error',
            heading: t.errGenericHeading,
            message: isZh ? t.errNetworkMsg : data?.message || t.errNetworkMsg,
            showFallback: true,
          });
          return;
        }

        const normalized = normalizeThemeDetectResponse(data, cleanUrl);
        setUiState({
          kind: 'result',
          data: normalized,
        });
      } catch {
        setUiState({
          kind: 'error',
          heading: t.errNetworkHeading,
          message: t.errNetworkMsg,
          showFallback: true,
        });
      } finally {
        setIsLoading(false);
        if (typeof window !== 'undefined') {
          window.dropguardTurnstile?.reset();
        }
      }
    },
    [getActiveSiteKey, isZh, t]
  );

  React.useEffect(() => {
    const api = initTurnstileGlobals(turnstileSiteKey);
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const urlParam = (params.get('url') || params.get('store') || '')
      .trim()
      .slice(0, 2048);

    if (urlParam) {
      setUrlInput(urlParam);
      const activeKey = getActiveSiteKey();
      const token = api.getToken();
      if (activeKey && !token) {
        setUiState({
          kind: 'turnstile_wait',
          pendingUrl: urlParam,
          message: t.turnstileWaitMsg(urlParam),
        });
        setTurnstileTokenCallback(() => {
          setTurnstileTokenCallback(null);
          void executeDetect(urlParam);
        });
      } else {
        void executeDetect(urlParam);
      }
    }

    return () => {
      setTurnstileTokenCallback(null);
    };
  }, [executeDetect, getActiveSiteKey, t, turnstileSiteKey]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void executeDetect(urlInput);
  };

  const handleExampleClick = (exampleUrl: string) => {
    setUrlInput(exampleUrl);
    void executeDetect(exampleUrl);
  };

  const handleClearInput = () => {
    setUrlInput('');
    if (uiState.kind === 'error') {
      setUiState({ kind: 'idle' });
    }
    inputRef.current?.focus();
  };

  const renderFallbackCta = () => (
    <Alert className="border-[#E5E7EB] bg-[#F5F5F7] p-4 text-[#111827]">
      <Sparkles className="size-4 text-[#2563EB]" />
      <AlertTitle className="font-semibold text-[#111827]">
        {t.fallbackHeading}
      </AlertTitle>
      <AlertDescription className="text-[#52525B] space-y-3 mt-1">
        <p className="text-xs sm:text-sm leading-relaxed">{t.fallbackBody}</p>
        <div>
          <Button
            asChild
            className="h-10 px-4 bg-[#111827] hover:bg-[#1F2937] text-white text-xs sm:text-sm font-medium no-underline hover:no-underline whitespace-normal text-center"
          >
            <a
              href={fallbackCwsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="no-underline! hover:no-underline! text-white! hover:text-white!"
            >
              {t.fallbackButton}
              <ExternalLink className="size-3.5" />
            </a>
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );

  const renderConfidenceBadge = (
    confidence: 'high' | 'medium' | 'low'
  ) => {
    if (confidence === 'high') {
      return (
        <Badge
          variant="outline"
          className="h-6 px-2.5 text-xs font-medium border-[var(--risk-safe-border)] bg-[var(--risk-safe-surface)] text-[var(--risk-safe-text)]"
        >
          {t.confidenceLabels.high}
        </Badge>
      );
    }
    if (confidence === 'medium') {
      return (
        <Badge
          variant="outline"
          className="h-6 px-2.5 text-xs font-medium border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[var(--risk-warning-text)]"
        >
          {t.confidenceLabels.medium}
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="h-6 px-2.5 text-xs font-medium border-[#E5E7EB] bg-[#F5F5F7] text-[#52525B]"
      >
        {t.confidenceLabels.low}
      </Badge>
    );
  };

  const trademarkBasePath = isZh
    ? '/zh/trademark-checker/'
    : '/trademark-checker/';
  const marginBasePath = isZh
    ? '/zh/margin-calculator/'
    : '/margin-calculator/';

  return (
    <div className="space-y-4 text-left">
      <form
        id="theme-detect-form"
        onSubmit={handleSubmit}
        className="space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="theme-url-input"
            className="text-xs font-medium text-[#52525B]"
          >
            {t.inputLabel}
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 min-w-0">
            <Globe className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-[#52525B]" />
            <Input
              ref={inputRef}
              id="theme-url-input"
              type="text"
              inputMode="url"
              maxLength={2048}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={t.inputPlaceholder}
              className="h-11 pl-9 pr-9 bg-white border-[#E5E7EB] text-sm text-[#111827] placeholder:text-[#52525B]/70"
            />
            {urlInput.length > 0 && (
              <button
                type="button"
                onClick={handleClearInput}
                aria-label={t.clearLabel}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex size-6 items-center justify-center rounded-md text-[#71717A] hover:text-[#111827] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
          <Button
            id="theme-submit-btn"
            type="submit"
            disabled={isLoading}
            className="h-11 px-5 bg-[#111827] hover:bg-[#1F2937] text-white font-medium text-sm shrink-0 cursor-pointer"
          >
            {isLoading && <Loader2 className="size-4 animate-spin" />}
            {isLoading ? t.scanningLabel : t.submitLabel}
          </Button>
        </div>
      </form>

      {/* Quick example store buttons */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[#52525B]">
        <span>{t.examplePrefix}</span>
        {t.examples.map((example, idx) => (
          <React.Fragment key={example.value}>
            {idx > 0 && (
              <span aria-hidden="true" className="text-[#D1D5DB]">
                ·
              </span>
            )}
            <button
              type="button"
              onClick={() => handleExampleClick(example.value)}
              className="text-[#2563EB] hover:underline font-medium cursor-pointer py-0.5"
            >
              {example.label}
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

      {/* Live Detector Results Container */}
      <div id="theme-result" aria-live="polite" className="space-y-4">
        {isLoading && (
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7]/70 px-4 py-3.5 flex items-center gap-2.5 text-xs sm:text-sm text-[#52525B]">
            <Loader2 className="size-4 shrink-0 animate-spin text-[#2563EB]" />
            <span>{t.scanningMessage}</span>
          </div>
        )}

        {!isLoading && uiState.kind === 'turnstile_wait' && (
          <Alert className="border-[#E5E7EB] bg-[#F5F5F7] text-[#111827]">
            <AlertTriangle className="size-4 text-[#B45309]" />
            <AlertTitle className="font-semibold">
              {t.turnstileHeading}
            </AlertTitle>
            <AlertDescription className="text-[#52525B]">
              {uiState.message}
            </AlertDescription>
          </Alert>
        )}

        {!isLoading && uiState.kind === 'turnstile_retry' && (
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

        {!isLoading && uiState.kind === 'error' && (
          <div className="space-y-3">
            <Alert className="border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[#111827]">
              <AlertTriangle className="size-4 text-[var(--risk-warning-text)]" />
              <AlertTitle className="font-semibold text-[var(--risk-warning-text)]">
                {uiState.heading}
              </AlertTitle>
              <AlertDescription className="text-[#52525B] break-words">
                {uiState.message}
              </AlertDescription>
            </Alert>
            {uiState.showFallback && renderFallbackCta()}
          </div>
        )}

        {!isLoading &&
          uiState.kind === 'result' &&
          uiState.data.status === 'detected' && (
            <Card className="border border-[#E5E7EB] ring-0 bg-white shadow-none py-0">
              <CardContent className="p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className="h-6 px-2.5 text-xs font-semibold border-[var(--risk-safe-border)] bg-[var(--risk-safe-surface)] text-[var(--risk-safe-text)]"
                      >
                        <CheckCircle2 className="size-3.5" />
                        {t.statusTitles.detected}
                      </Badge>
                      {uiState.data.theme &&
                        renderConfidenceBadge(uiState.data.theme.confidence)}
                      {uiState.data.theme?.is_official_theme_store &&
                      uiState.data.theme.theme_store_id !== null ? (
                        <Badge
                          variant="outline"
                          className="h-6 px-2.5 text-xs font-medium border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]"
                        >
                          {t.officialThemeBadge(
                            uiState.data.theme.theme_store_id
                          )}
                        </Badge>
                      ) : (
                        <Badge
                          variant="outline"
                          className="h-6 px-2.5 text-xs font-medium border-[#E5E7EB] bg-[#F5F5F7] text-[#111827]"
                        >
                          {t.customThemeBadge}
                        </Badge>
                      )}
                    </div>

                    <div className="text-lg sm:text-xl font-semibold text-[#111827] break-words">
                      {uiState.data.theme?.name || t.themeNameFallback}
                    </div>
                    <p className="text-xs text-[#52525B] break-all">
                      {uiState.data.url}
                    </p>
                  </div>
                </div>

                {/* Theme & store metadata grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.themeId}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] tabular-nums break-all">
                      {uiState.data.theme?.id || t.notAvailable}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.currency}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] break-words">
                      {uiState.data.currency || t.notAvailable}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.shopDomain}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] break-all">
                      {uiState.data.shop_domain || t.notAvailable}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.themeStoreId}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] tabular-nums break-all">
                      {uiState.data.theme?.theme_store_id !== null &&
                      uiState.data.theme?.theme_store_id !== undefined
                        ? String(uiState.data.theme.theme_store_id)
                        : t.notAvailable}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.role}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] break-words">
                      {formatThemeRole(uiState.data.theme?.role, isZh) || t.notAvailable}
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#E5E7EB] bg-[#F5F5F7] p-3 space-y-0.5 min-w-0">
                    <div className="text-xs font-medium text-[#52525B]">
                      {t.fieldLabels.storeHost}
                    </div>
                    <div className="text-sm font-semibold text-[#111827] break-all">
                      {uiState.data.hostname}
                    </div>
                  </div>
                </div>

                {/* Detected Signals */}
                {uiState.data.signals.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#52525B]">
                      <Layers className="size-3.5" />
                      <span>{t.fieldLabels.signals}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {uiState.data.signals.map((signal) => (
                        <Badge
                          key={signal}
                          variant="secondary"
                          className="h-6 px-2.5 text-xs font-normal bg-[#F5F5F7] text-[#111827] border border-[#E5E7EB]"
                        >
                          {signal}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {uiState.data.message && (
                  <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                    {formatThemeDetectMessage(uiState.data, isZh)}
                  </p>
                )}

                <Separator className="bg-[#E5E7EB]" />

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-9 px-3.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F5F5F7] text-xs font-medium"
                  >
                    <a
                      href={`${trademarkBasePath}?q=${encodeURIComponent(uiState.data.hostname)}`}
                    >
                      <ShieldCheck className="size-3.5 text-[#2563EB]" />
                      {t.resultCrossLinks.trademarkLabel}
                    </a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-9 px-3.5 border-[#E5E7EB] text-[#111827] hover:bg-[#F5F5F7] text-xs font-medium"
                  >
                    <a href={marginBasePath}>
                      <Calculator className="size-3.5 text-[#2563EB]" />
                      {t.resultCrossLinks.marginLabel}
                    </a>
                  </Button>
                </div>

                {uiState.data.fallback_recommended ? (
                  renderFallbackCta()
                ) : (
                  <div className="rounded-xl border border-[#E5E7EB] bg-[#F5F5F7] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs sm:text-sm font-semibold text-[#111827]">
                        {t.detectedCtaTitle}
                      </div>
                      <p className="text-xs text-[#52525B] leading-relaxed">
                        {t.detectedCtaBody}
                      </p>
                    </div>
                    <Button
                      asChild
                      size="sm"
                      className="h-9 px-4 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium shrink-0 no-underline hover:no-underline"
                    >
                      <a
                        href={buildCwsUrl('theme_detector_result_cta', 'free_extension')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="no-underline! hover:no-underline! text-white! hover:text-white!"
                      >
                        {t.detectedCtaButton}
                        <ExternalLink className="size-3.5" />
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

        {!isLoading &&
          uiState.kind === 'result' &&
          uiState.data.status !== 'detected' && (
            <div className="space-y-3">
              <Alert
                className={
                  uiState.data.status === 'not_shopify'
                    ? 'border-[#E5E7EB] bg-[#F5F5F7] text-[#111827] p-4'
                    : 'border-[var(--risk-warning-border)] bg-[var(--risk-warning-surface)] text-[#111827] p-4'
                }
              >
                {uiState.data.status === 'not_shopify' ? (
                  <Info className="size-4 text-[#2563EB]" />
                ) : uiState.data.status === 'blocked' ? (
                  <ShieldAlert className="size-4 text-[var(--risk-warning-text)]" />
                ) : (
                  <AlertTriangle className="size-4 text-[var(--risk-warning-text)]" />
                )}
                <AlertTitle
                  className={`font-semibold ${
                    uiState.data.status === 'not_shopify'
                      ? 'text-[#111827]'
                      : 'text-[var(--risk-warning-text)]'
                  }`}
                >
                  {t.statusTitles[uiState.data.status]}
                </AlertTitle>
                <AlertDescription className="text-[#52525B] space-y-2 mt-1">
                  <p className="text-xs sm:text-sm leading-relaxed break-words">
                    {formatThemeDetectMessage(uiState.data, isZh)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge
                      variant="outline"
                      className="border-[#E5E7EB] bg-white text-[#111827] break-all"
                    >
                      {t.fieldLabels.storeHost}: {uiState.data.hostname}
                    </Badge>
                    {uiState.data.http_status !== null && (
                      <Badge
                        variant="outline"
                        className="border-[#E5E7EB] bg-white text-[#52525B] tabular-nums"
                      >
                        {t.fieldLabels.httpStatus}: {uiState.data.http_status}
                      </Badge>
                    )}
                  </div>
                </AlertDescription>
              </Alert>

              {renderFallbackCta()}
            </div>
          )}
      </div>

      {/* Bottom extension prompt */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] text-xs text-[#52525B]">
        <span>{t.footerPrompt}</span>
        <a
          href={footerCwsUrl}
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
