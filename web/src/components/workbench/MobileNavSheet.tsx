import * as React from 'react';
import { ExternalLink, Globe, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { SITE_COPY, type Lang, type NavLinkItem } from '@/lib/i18n';

export interface MobileNavSheetProps {
  lang: Lang;
  activeNav?: string;
  navLinks: NavLinkItem[];
  switchHref: string;
  switchLabel: string;
  cwsUrl: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}

export function MobileNavSheet({
  lang,
  activeNav,
  navLinks,
  switchHref,
  switchLabel,
  cwsUrl,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: MobileNavSheetProps) {
  const t = SITE_COPY[lang];
  const isZh = lang === 'zh';
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen);

  const isControlled = typeof controlledOpen === 'boolean';
  const openState = isControlled ? controlledOpen : internalOpen;

  const handleOpenChange = (next: boolean) => {
    if (!isControlled) {
      setInternalOpen(next);
    }
    onOpenChange?.(next);
  };

  return (
    <Sheet open={openState} onOpenChange={handleOpenChange}>
      {!hideTrigger && (
        <SheetTrigger asChild>
          <Button
            id="mobile-menu-toggle"
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t.mobileToggleAria}
            aria-expanded={openState}
            aria-haspopup="dialog"
            className="lg:hidden min-h-[44px] min-w-[44px] text-[#111827] hover:bg-[#F5F5F7] cursor-pointer"
          >
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
      )}

      <SheetContent
        side="right"
        className="w-[86vw] max-w-sm bg-white border-l border-[#E5E7EB] p-0 flex flex-col"
      >
        <SheetHeader className="px-5 py-4 border-b border-[#E5E7EB] text-left">
          <SheetTitle className="text-base font-semibold text-[#111827]">
            {t.brandName}
          </SheetTitle>
          <SheetDescription className="text-xs text-[#52525B]">
            {t.footerTagline}
          </SheetDescription>
        </SheetHeader>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navLinks.map((item) => {
            const isActive = activeNav === item.key;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={() => handleOpenChange(false)}
                className={`flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#F5F5F7] text-[#111827]'
                    : 'text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <a
            href={isZh ? '/zh/breakeven-roas-calculator/' : '/breakeven-roas-calculator/'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            {t.footerLinks.roas}
          </a>
          <a
            href={isZh ? '/zh/shopify-theme-detector/' : '/shopify-theme-detector/'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            {t.footerLinks.themeDetector}
          </a>

          <Separator className="my-3 bg-[#E5E7EB]" />

          <a
            href={isZh ? '/zh/trademark/' : '/trademark/'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            {t.mobileBrandIndex}
          </a>
          <a
            href={isZh ? '/zh/privacy/' : '/privacy/'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            {t.mobilePrivacy}
          </a>
          <a
            href={isZh ? '/zh/terms/' : '/terms/'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#52525B] hover:bg-[#F5F5F7] hover:text-[#111827]"
          >
            {t.mobileTerms}
          </a>

          <Separator className="my-3 bg-[#E5E7EB]" />

          <a
            href={switchHref}
            hrefLang={isZh ? 'en' : 'zh-Hans'}
            onClick={() => handleOpenChange(false)}
            className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-sm font-medium text-[#111827] border border-[#E5E7EB] hover:bg-[#F5F5F7]"
          >
            <span className="inline-flex items-center gap-2">
              <Globe className="size-4 text-[#52525B]" />
              {t.mobileSwitchPrompt}
            </span>
            <span className="text-xs font-semibold text-[#2563EB]">
              {switchLabel}
            </span>
          </a>
        </nav>

        <div className="p-4 border-t border-[#E5E7EB] bg-[#F5F5F7]">
          <Button
            asChild
            className="w-full min-h-[44px] bg-[#111827] hover:bg-[#1F2937] text-white text-sm font-medium"
          >
            <a href={cwsUrl} target="_blank" rel="noopener noreferrer">
              {t.headerCta}
              <ExternalLink className="size-4" />
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default MobileNavSheet;
