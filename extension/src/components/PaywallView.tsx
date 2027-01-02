import React, { useState, useEffect } from 'react';
import { Lock, CheckCircle2, ShieldAlert, Zap } from 'lucide-react';
import { resetDevQuota, getPricingUrl } from '../services/api';
import { Language, translations } from '../i18n';
import { BUILD_API_BASE_URL } from '../config';

interface PaywallViewProps {
  deviceId: string;
  upgradeUrl?: string;
  onQuotaReset?: () => void;
  resetAt?: string;
  lang?: Language;
}

export const PaywallView: React.FC<PaywallViewProps> = ({ deviceId, upgradeUrl, onQuotaReset, resetAt, lang = 'en' }) => {
  const [isResetting, setIsResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const t = translations[lang];
  const [resolvedUrl, setResolvedUrl] = useState(
    upgradeUrl || `${BUILD_API_BASE_URL}/pricing?deviceId=${encodeURIComponent(deviceId)}&ref=paywall_plugin&lang=${lang}`
  );

  useEffect(() => {
    if (upgradeUrl) {
      setResolvedUrl(upgradeUrl);
    } else {
      getPricingUrl(deviceId, 'paywall_plugin', lang).then((url) => {
        setResolvedUrl(url);
      });
    }
  }, [deviceId, upgradeUrl, lang]);

  const handleDevReset = async () => {
    if (!(import.meta.env && import.meta.env.DEV)) return;
    setIsResetting(true);
    setResetMessage(null);
    try {
      const success = await resetDevQuota(deviceId);
      setIsResetting(false);
      if (success) {
        setResetMessage(t.paywall.resetSuccess);
        onQuotaReset?.();
      } else {
        setResetMessage(t.paywall.resetDevOnly);
      }
    } catch {
      setIsResetting(false);
      setResetMessage(t.paywall.resetDevOnly);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAFAFB] p-5">
      <div className="flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]">
          <Lock className="h-5 w-5" />
        </div>

        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-0.5 text-[11px] font-semibold text-[#B45309]">
          <ShieldAlert className="h-3 w-3" />
          {t.paywall.quotaUsed(3, 3)}
        </span>

        <h3 className="text-base font-bold tracking-tight text-[#111827] leading-snug">
          {t.paywall.headline}
        </h3>

        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#52525B]">
          {t.paywall.desc}
        </p>

        <div className="mt-4 w-full rounded-xl border border-[#E5E7EB] bg-white p-3.5 text-left text-xs">
          <ul className="space-y-2 text-[#374151]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
              <span>{t.paywall.f1}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
              <span>{t.paywall.f2}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
              <span>{t.paywall.f3}</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#047857] shrink-0" />
              <span>{t.paywall.f4}</span>
            </li>
          </ul>
        </div>

        <div className="mt-4 w-full space-y-2.5">
          <a
            href={resolvedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#1F2937]"
          >
            <Zap className="h-3.5 w-3.5" />
            <span>{t.paywall.upgradeBtn}</span>
          </a>

          {import.meta.env && import.meta.env.DEV && (
            <button
              type="button"
              onClick={handleDevReset}
              disabled={isResetting}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg border border-[#E5E7EB] bg-white text-[11px] text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827] transition-colors cursor-pointer font-medium"
            >
              <Zap className="h-3 w-3 text-[#2563EB]" />
              <span>{isResetting ? '...' : t.paywall.devReset}</span>
            </button>
          )}

          {resetMessage && (
            <p className="text-[11px] text-[#047857]">{resetMessage}</p>
          )}

          <p className="text-[10.5px] text-[#71717A]">
            {resetAt ? t.paywall.resetAtNotice(new Date(resetAt).toLocaleTimeString()) : t.paywall.resetMidnightNotice}
          </p>
        </div>
      </div>
    </div>
  );
};
