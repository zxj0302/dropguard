import type { Lang, NavLinkItem } from './i18n';

export interface MobileNavLazyConfig {
  lang: Lang;
  activeNav?: string;
  navLinks: NavLinkItem[];
  switchHref: string;
  switchLabel: string;
  cwsUrl: string;
}

/**
 * Attaches click-triggered lazy dynamic mount for MobileNavSheet on the 420+ static reading pages.
 * Zero top-level static imports of `react`, `react-dom`, or `MobileNavSheet` so initial mobile JS
 * loads 0 KB of React/Sheet until `#mobile-menu-toggle` is clicked.
 */
export function initMobileNavLazy(config: MobileNavLazyConfig): void {
  if (typeof document === 'undefined') return;
  const toggle = document.getElementById('mobile-menu-toggle');
  if (!toggle) return;

  let isMounted = false;
  let isLoading = false;
  let setOpenExternal: ((open: boolean) => void) | null = null;

  const syncAriaExpanded = (open: boolean) => {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  toggle.addEventListener('click', () => {
    if (isLoading) return;
    if (isMounted && setOpenExternal) {
      const currentlyExpanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpenExternal(!currentlyExpanded);
      return;
    }

    isLoading = true;
    syncAriaExpanded(true);

    Promise.all([
      import('react'),
      import('react-dom/client'),
      import('../components/workbench/MobileNavSheet'),
    ])
      .then(([React, ReactDOMClient, SheetModule]) => {
        const container = document.createElement('div');
        container.id = 'mobile-nav-lazy-root';
        document.body.appendChild(container);

        const MobileNavSheet = SheetModule.default || SheetModule.MobileNavSheet;
        const root = ReactDOMClient.createRoot(container);

        const LazySheetWrapper = () => {
          const [open, setOpen] = React.useState(true);
          React.useEffect(() => {
            setOpenExternal = setOpen;
            return () => {
              setOpenExternal = null;
            };
          }, []);
          React.useEffect(() => {
            syncAriaExpanded(open);
          }, [open]);

          return React.createElement(MobileNavSheet, {
            ...config,
            defaultOpen: true,
            open,
            onOpenChange: (next: boolean) => {
              setOpen(next);
              syncAriaExpanded(next);
            },
            hideTrigger: true,
          });
        };

        root.render(React.createElement(LazySheetWrapper));
        isMounted = true;
      })
      .catch(() => {
        syncAriaExpanded(false);
      })
      .finally(() => {
        isLoading = false;
      });
  });
}
