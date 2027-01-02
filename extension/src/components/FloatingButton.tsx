import React, { useState } from 'react';
import { ShieldAlert, ChevronRight } from 'lucide-react';
import { BUILD_FREE_MODE } from '../config';
import { Language, translations } from '../i18n';

interface FloatingButtonProps {
  onToggleDrawer?: () => void;
  isOpen?: boolean;
  detectedCount?: number;
  isShopify?: boolean;
  isFreeMode?: boolean;
  lang?: Language;
}

export const FloatingButton: React.FC<FloatingButtonProps> = ({
  onToggleDrawer,
  isOpen = false,
  detectedCount = 0,
  isShopify = true,
  isFreeMode = BUILD_FREE_MODE,
  lang = 'en',
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const t = translations[lang];

  return (
    <div
      className={`fixed bottom-6 right-6 z-[2147483645] select-none font-sans antialiased transition-all duration-200 ${
        isOpen ? 'opacity-0 pointer-events-none scale-95' : 'opacity-100 pointer-events-auto scale-100'
      }`}
    >
      <button
        onClick={onToggleDrawer}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex items-center gap-2.5 rounded-full border border-[#E5E7EB] bg-white/95 px-3.5 py-2 text-[#111827] backdrop-blur-md transition-all duration-200 hover:border-[#D1D5DB] hover:bg-white active:scale-[0.98]"
        style={{
          boxShadow: isHovered
            ? '0 14px 32px -8px rgba(15, 23, 42, 0.18), 0 2px 6px rgba(15, 23, 42, 0.06)'
            : '0 10px 26px -8px rgba(15, 23, 42, 0.14), 0 1px 4px rgba(15, 23, 42, 0.05)',
        }}
        aria-label={t.floatingButton.ariaLabel}
      >
        <div className="relative flex items-center gap-2.5">
          {/* Shield Icon Tile */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#111827] text-white">
            <ShieldAlert className="h-[17px] w-[17px]" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5 rounded-full border-2 border-white bg-[#10B981]" />
          </div>

          {/* Brand & Live Status */}
          <div className="flex flex-col text-left">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold tracking-tight text-[#111827]">
                DropGuard
              </span>
              {!isFreeMode && (
                <span className="rounded bg-[#EFF6FF] px-1.5 py-0.5 text-[9px] font-semibold text-[#2563EB] border border-[#BFDBFE]">
                  PRO
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[10.5px] font-medium text-[#52525B]">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#10B981]" />
              <span className="text-[#047857]">
                {isShopify ? t.floatingButton.liveShopify : t.floatingButton.liveGeneric}
              </span>
              {detectedCount > 0 && (
                <span className="text-[#DC2626] font-semibold">
                  {t.floatingButton.risksDetected(detectedCount)}
                </span>
              )}
            </div>
          </div>

          {/* Expand Indicator */}
          <div className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#F5F5F7] text-[#52525B] transition-colors group-hover:bg-[#E5E7EB]/70 group-hover:text-[#111827]">
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                isOpen ? 'rotate-90' : 'group-hover:translate-x-0.5'
              }`}
            />
          </div>
        </div>

        {/* Clean Light Tooltip */}
        {isHovered && !isOpen && (
          <div
            className="absolute bottom-full right-0 mb-2.5 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-[11px] font-medium text-[#111827]"
            style={{
              boxShadow: '0 10px 24px -8px rgba(15, 23, 42, 0.14)',
            }}
          >
            <span>{t.floatingButton.tooltip}</span>
            <div className="absolute -bottom-1 right-6 h-2 w-2 rotate-45 border-b border-r border-[#E5E7EB] bg-white" />
          </div>
        )}
      </button>
    </div>
  );
};
