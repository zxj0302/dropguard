import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ShieldAlert,
  Store,
  DollarSign,
  Radar,
  Sparkles,
  Zap,
  Copy,
  Check,
  Globe,
} from 'lucide-react';
import { StoreInsightsTab } from './StoreInsightsTab';
import { IpRadarTab } from './IpRadarTab';
import { SupplySourcingTab } from './SupplySourcingTab';
import { scrapeActiveProduct } from '../services/shopifyScraper';
import { fetchQuotaStatus, getPricingUrl, QuotaInfo } from '../services/api';
import { BUILD_API_BASE_URL, BUILD_FREE_MODE } from '../config';
import { Language, getDefaultLanguage, STORAGE_LANG_KEY, translations } from '../i18n';

interface DrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  isShopify?: boolean;
  onDetectedCountChange?: (count: number) => void;
  lang?: Language;
  onLangChange?: (lang: Language) => void;
}

type TabType = 'insights' | 'radar' | 'sourcing';

export const DrawerModal: React.FC<DrawerModalProps> = ({
  isOpen,
  onClose,
  deviceId,
  isShopify = true,
  onDetectedCountChange,
  lang: propLang,
  onLangChange,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('insights');
  const [lang, setLang] = useState<Language>(propLang || getDefaultLanguage());

  useEffect(() => {
    if (propLang && propLang !== lang) {
      setLang(propLang);
    }
  }, [propLang]);

  // Load language preference from storage
  useEffect(() => {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(STORAGE_LANG_KEY).then((res) => {
          if (res && (res[STORAGE_LANG_KEY] === 'en' || res[STORAGE_LANG_KEY] === 'zh')) {
            setLang(res[STORAGE_LANG_KEY]);
          }
        }).catch(() => {});
      }
    } catch {
      // ignore
    }
  }, []);

  const handleToggleLang = () => {
    const nextLang: Language = lang === 'zh' ? 'en' : 'zh';
    setLang(nextLang);
    onLangChange?.(nextLang);
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ [STORAGE_LANG_KEY]: nextLang }).catch(() => {});
      }
    } catch {
      // ignore
    }
  };

  const t = translations[lang];

  // Selected item state passed between tabs
  const [selectedTitle, setSelectedTitle] = useState('');
  const [selectedPrice, setSelectedPrice] = useState<number | undefined>(undefined);
  const [selectedCurrency, setSelectedCurrency] = useState<string | undefined>(undefined);
  const [selectedImage, setSelectedImage] = useState<string | undefined>(undefined);
  const [selectedIpResult, setSelectedIpResult] = useState<any | null>(null);
  const isProductLockedRef = useRef(false);
  const [autoRunScanTrigger, setAutoRunScanTrigger] = useState(0);
  const [autoRunSourcingTrigger, setAutoRunSourcingTrigger] = useState(0);
  const [bottomUpgradeUrl, setBottomUpgradeUrl] = useState('');
  const [radarUpgradeUrl, setRadarUpgradeUrl] = useState('');
  const [sourcingUpgradeUrl, setSourcingUpgradeUrl] = useState('');
  const [copiedDeviceId, setCopiedDeviceId] = useState(false);

  const handleCopyDeviceId = async () => {
    if (!deviceId) return;
    try {
      await navigator.clipboard.writeText(deviceId);
      setCopiedDeviceId(true);
      setTimeout(() => setCopiedDeviceId(false), 2000);
    } catch {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = deviceId;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopiedDeviceId(true);
        setTimeout(() => setCopiedDeviceId(false), 2000);
      } catch {
        // ignore
      }
    }
  };

  // Quota status
  const [quota, setQuota] = useState<QuotaInfo>({
    limit: BUILD_FREE_MODE ? 999999 : 3,
    remaining: BUILD_FREE_MODE ? 999999 : 3,
    isExceeded: false,
    freeMode: BUILD_FREE_MODE,
  });
  const isFreeMode = quota.freeMode ?? BUILD_FREE_MODE;

  useEffect(() => {
    getPricingUrl(deviceId, 'bottom_bar', lang).then((url) => setBottomUpgradeUrl(url));
    getPricingUrl(deviceId, 'paywall_radar', lang).then((url) => setRadarUpgradeUrl(url));
    getPricingUrl(deviceId, 'paywall_sourcing', lang).then((url) => setSourcingUpgradeUrl(url));
  }, [deviceId, lang]);

  // Handle ESC key to close drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const refreshStatus = () => {
      fetchQuotaStatus(deviceId)
        .then((data) => {
          setQuota(data);
        })
        .catch(() => {});
    };

    const checkProduct = () => {
      const pageProd = scrapeActiveProduct();
      if (pageProd.isProductPage && pageProd.title) {
        isProductLockedRef.current = false;
        setSelectedTitle(pageProd.title);
        setSelectedPrice(pageProd.price);
        setSelectedCurrency(pageProd.currency);
        setSelectedImage(pageProd.imageUrl);
        setSelectedIpResult(null);
      } else if (!pageProd.isProductPage && !isProductLockedRef.current) {
        setSelectedTitle('');
        setSelectedPrice(undefined);
        setSelectedCurrency(undefined);
        setSelectedImage(undefined);
        setSelectedIpResult(null);
      }
    };

    refreshStatus();
    checkProduct();

    const handleFocus = () => refreshStatus();
    let locationTimer: any = null;
    const handleLocationChange = () => {
      checkProduct();
      if (locationTimer) clearTimeout(locationTimer);
      locationTimer = setTimeout(() => {
        checkProduct();
      }, 200);
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('locationchange', handleLocationChange);

    return () => {
      if (locationTimer) clearTimeout(locationTimer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('locationchange', handleLocationChange);
    };
  }, [isOpen, deviceId]);

  const handleSelectProductForRadar = (
    title: string,
    price?: number,
    imageUrl?: string,
    preloadedResult?: any
  ) => {
    isProductLockedRef.current = true;
    setSelectedTitle(title);
    setSelectedPrice(price);
    setSelectedImage(imageUrl);
    setSelectedIpResult(preloadedResult || null);
    setActiveTab('radar');
    if (!preloadedResult) {
      setAutoRunScanTrigger((prev) => prev + 1);
    }
  };

  const handleSelectProductForSourcing = (
    title: string,
    price?: number,
    imageUrl?: string,
    currency?: string
  ) => {
    isProductLockedRef.current = true;
    setSelectedTitle(title);
    setSelectedPrice(price);
    if (currency) setSelectedCurrency(currency);
    setSelectedImage(imageUrl);
    setActiveTab('sourcing');
    setAutoRunSourcingTrigger((prev) => prev + 1);
  };

  return (
    <div
      className={`fixed inset-0 z-[2147483646] flex items-end justify-end p-4 sm:p-6 font-sans antialiased transition-all duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Subtle light scrim backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-[#111827]/15 backdrop-blur-[1px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-label={t.global.closeDrawer}
      />

      {/* Light-Mode Studio Drawer Container */}
      <div
        className={`relative z-10 flex h-[min(640px,calc(100vh-2rem))] max-h-[calc(100vh-2rem)] w-full max-w-[468px] flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white text-[#111827] transition-all duration-200 ease-out transform ${
          isOpen ? 'translate-x-0 opacity-100 pointer-events-auto' : 'translate-x-8 opacity-0 pointer-events-none'
        }`}
        style={{
          boxShadow: '0 24px 60px -16px rgba(15, 23, 42, 0.22), 0 4px 14px -4px rgba(15, 23, 42, 0.08)',
        }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#FAFAFB] px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#111827] text-white">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13px] font-semibold tracking-tight text-[#111827]">
                  {t.global.appName}
                </span>
                {(!isFreeMode || quota.isPro) && (
                  <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[9.5px] font-semibold text-[#1D4ED8] border border-[#BFDBFE]">
                    {t.global.proBadge}
                  </span>
                )}
              </div>
              <p className="truncate text-[11px] text-[#52525B]">
                {t.global.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Free or Pro Status Pill */}
            {quota.isPro ? (
              <div className="flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#1D4ED8]">
                <Sparkles className="h-2.5 w-2.5" />
                <span>{t.global.proUnlimited}</span>
              </div>
            ) : isFreeMode ? (
              <div className="flex items-center gap-1 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[10.5px] font-semibold text-[#047857]">
                <Zap className="h-2.5 w-2.5" />
                <span>{t.global.freeOpen}</span>
              </div>
            ) : (
              <div
                className={`flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${
                  quota.remaining > 0
                    ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                <Zap className="h-2.5 w-2.5" />
                <span>{t.global.freeQuota(quota.remaining, quota.limit)}</span>
              </div>
            )}

            {/* Language Toggle Button */}
            <button
              onClick={handleToggleLang}
              title={lang === 'zh' ? 'Switch to English' : '切换为简体中文'}
              className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-[11px] font-medium text-[#111827] transition-colors hover:bg-[#F5F5F7]"
            >
              <Globe className="h-3 w-3 text-[#52525B]" />
              <span>{t.global.langToggle}</span>
            </button>

            {/* Close button */}
            <button
              onClick={onClose}
              aria-label={t.global.closeDrawer}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#71717A] transition-colors hover:bg-[#E5E7EB]/60 hover:text-[#111827]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Segmented Tab Bar */}
        <div className="border-b border-[#E5E7EB] bg-[#F5F5F7] p-1.5">
          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all ${
                activeTab === 'insights'
                  ? 'bg-white text-[#111827] font-semibold shadow-sm ring-1 ring-[#E5E7EB]'
                  : 'text-[#52525B] hover:text-[#111827]'
              }`}
            >
              <Store className={`h-3.5 w-3.5 ${activeTab === 'insights' ? 'text-[#2563EB]' : 'text-[#71717A]'}`} />
              <span>{t.global.tabs.insights}</span>
            </button>

            <button
              onClick={() => setActiveTab('radar')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all ${
                activeTab === 'radar'
                  ? 'bg-white text-[#111827] font-semibold shadow-sm ring-1 ring-[#E5E7EB]'
                  : 'text-[#52525B] hover:text-[#111827]'
              }`}
            >
              <Radar className={`h-3.5 w-3.5 ${activeTab === 'radar' ? 'text-[#DC2626]' : 'text-[#71717A]'}`} />
              <span>{t.global.tabs.radar}</span>
            </button>

            <button
              onClick={() => setActiveTab('sourcing')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-all ${
                activeTab === 'sourcing'
                  ? 'bg-white text-[#111827] font-semibold shadow-sm ring-1 ring-[#E5E7EB]'
                  : 'text-[#52525B] hover:text-[#111827]'
              }`}
            >
              <DollarSign className={`h-3.5 w-3.5 ${activeTab === 'sourcing' ? 'text-[#047857]' : 'text-[#71717A]'}`} />
              <span>{t.global.tabs.sourcing}</span>
            </button>
          </div>
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto bg-white p-4">
          <div className={activeTab === 'insights' ? 'block' : 'hidden'}>
            <StoreInsightsTab
              isOpen={isOpen}
              onSelectProductForRadar={handleSelectProductForRadar}
              onSelectProductForSourcing={handleSelectProductForSourcing}
              isShopify={isShopify}
              lang={lang}
              deviceId={deviceId}
              quota={quota}
              upgradeUrl={radarUpgradeUrl}
              onQuotaUpdate={(newQuota) => setQuota(newQuota)}
            />
          </div>

          <div className={activeTab === 'radar' ? 'block' : 'hidden'}>
            <IpRadarTab
              deviceId={deviceId}
              initialTitle={selectedTitle}
              initialImage={selectedImage}
              initialResult={selectedIpResult}
              quota={quota}
              upgradeUrl={radarUpgradeUrl}
              autoRunTrigger={autoRunScanTrigger}
              onQuotaUpdate={(newQuota) => setQuota(newQuota)}
              onDetectedCountChange={onDetectedCountChange}
              lang={lang}
            />
          </div>

          <div className={activeTab === 'sourcing' ? 'block' : 'hidden'}>
            <SupplySourcingTab
              deviceId={deviceId}
              initialTitle={selectedTitle}
              initialPrice={selectedPrice}
              initialCurrency={selectedCurrency}
              initialImage={selectedImage}
              quota={quota}
              upgradeUrl={sourcingUpgradeUrl}
              autoRunTrigger={autoRunSourcingTrigger}
              onQuotaUpdate={(newQuota) => setQuota(newQuota)}
              lang={lang}
            />
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="flex items-center justify-between border-t border-[#E5E7EB] bg-[#FAFAFB] px-4 py-2 text-[10.5px] text-[#52525B]">
          <button
            onClick={handleCopyDeviceId}
            type="button"
            className="flex items-center gap-1.5 rounded px-1.5 py-0.5 text-left transition-colors hover:bg-[#E5E7EB]/60 hover:text-[#111827] group max-w-[220px]"
            title={`${t.global.copyTooltip}: ${deviceId}`}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#10B981]" />
            <span className="truncate font-mono text-[#52525B]">{t.global.deviceId} {deviceId.slice(0, 12)}...</span>
            {copiedDeviceId ? (
              <span className="flex items-center gap-0.5 text-[#047857] font-semibold text-[10px]">
                <Check className="h-2.5 w-2.5" />
                <span>{t.global.copiedDeviceId}</span>
              </span>
            ) : (
              <Copy className="h-2.5 w-2.5 text-[#71717A] opacity-70 group-hover:opacity-100 transition-opacity" />
            )}
          </button>

          {quota.isPro ? (
            <div className="flex items-center gap-1 font-semibold text-[#1D4ED8]">
              <Sparkles className="h-3 w-3" />
              <span>{t.global.proUnlimited}</span>
            </div>
          ) : isFreeMode ? (
            <div className="flex items-center gap-1 font-semibold text-[#047857]">
              <Sparkles className="h-3 w-3" />
              <span>{t.global.freeEdition}</span>
            </div>
          ) : (
            <a
              href={bottomUpgradeUrl || `${BUILD_API_BASE_URL}/pricing?deviceId=${encodeURIComponent(deviceId)}&ref=bottom_bar&lang=${lang}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 font-semibold text-[#2563EB] transition-colors hover:underline"
            >
              <Sparkles className="h-3 w-3" />
              <span>{t.global.upgradePro}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
