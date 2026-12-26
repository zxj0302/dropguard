import { DEVICE_STORAGE_KEY } from './constants';

export interface TurnstileApi {
  getToken: () => string;
  reset: () => void;
  render: (sitekey?: string) => void;
}

interface TurnstileWindow extends Window {
  turnstile?: {
    render: (
      el: HTMLElement,
      opts: {
        sitekey: string;
        theme?: 'light' | 'dark' | 'auto';
        callback?: (token: string) => void;
        'expired-callback'?: () => void;
        'error-callback'?: () => void;
      }
    ) => string | number;
    reset: (widgetId?: string | number) => void;
  };
  dropguardTurnstile?: TurnstileApi;
  __dropguardTurnstileOnload?: () => void;
}

const turnstileState: {
  sitekey: string;
  widgetId: string | number | null;
  token: string;
  scriptLoading: boolean;
  scriptLoaded: boolean;
  onTokenCallback: ((token: string) => void) | null;
} = {
  sitekey: '',
  widgetId: null,
  token: '',
  scriptLoading: false,
  scriptLoaded: false,
  onTokenCallback: null,
};

function generateUuid(): string {
  if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getDeviceId(): string {
  if (typeof window !== 'undefined') {
    try {
      if (window.localStorage) {
        const existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
        if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) {
          return existing;
        }
        const fresh = `dg-web-${generateUuid()}`;
        window.localStorage.setItem(DEVICE_STORAGE_KEY, fresh);
        return fresh;
      }
    } catch {
      // ignore storage restrictions
    }
  }
  return `dg-web-${generateUuid()}`;
}

export function getSiteKeyFromSlot(): string {
  if (typeof document === 'undefined') return '';
  const slot = document.getElementById('turnstile-slot');
  return slot ? (slot.getAttribute('data-turnstile-sitekey') || '').trim() : '';
}

function renderTurnstileWidget(sitekey: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const win = window as TurnstileWindow;
  const slot = document.getElementById('turnstile-slot');
  if (!slot || !sitekey) return;
  if (!win.turnstile || typeof win.turnstile.render !== 'function') return;

  if (turnstileState.widgetId !== null) {
    try {
      win.turnstile.reset(turnstileState.widgetId);
      return;
    } catch {
      turnstileState.widgetId = null;
    }
  }

  slot.innerHTML = '';
  turnstileState.widgetId = win.turnstile.render(slot, {
    sitekey,
    theme: 'light',
    callback: (tok: string) => {
      turnstileState.token = typeof tok === 'string' ? tok : '';
      if (turnstileState.token && typeof turnstileState.onTokenCallback === 'function') {
        turnstileState.onTokenCallback(turnstileState.token);
      }
    },
    'expired-callback': () => {
      turnstileState.token = '';
    },
    'error-callback': () => {
      turnstileState.token = '';
    },
  });
}

export function ensureTurnstile(sitekey: string): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const win = window as TurnstileWindow;
  const key = (sitekey || '').trim();
  if (!key) return;

  turnstileState.sitekey = key;
  if (turnstileState.scriptLoaded && win.turnstile) {
    renderTurnstileWidget(key);
    return;
  }
  if (turnstileState.scriptLoading) return;

  turnstileState.scriptLoading = true;
  win.__dropguardTurnstileOnload = () => {
    turnstileState.scriptLoading = false;
    turnstileState.scriptLoaded = true;
    renderTurnstileWidget(turnstileState.sitekey);
  };

  const script = document.createElement('script');
  script.src =
    'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__dropguardTurnstileOnload';
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
}

export function setTurnstileTokenCallback(cb: ((token: string) => void) | null): void {
  turnstileState.onTokenCallback = cb;
}

export function initTurnstileGlobals(initialSitekey?: string): TurnstileApi {
  const api: TurnstileApi = {
    getToken: () => turnstileState.token || '',
    reset: () => {
      turnstileState.token = '';
      if (typeof window !== 'undefined') {
        const win = window as TurnstileWindow;
        if (
          turnstileState.widgetId !== null &&
          win.turnstile &&
          typeof win.turnstile.reset === 'function'
        ) {
          try {
            win.turnstile.reset(turnstileState.widgetId);
          } catch {
            // ignore reset errors
          }
        }
      }
    },
    render: (sitekey?: string) => {
      const slot = typeof document !== 'undefined' ? document.getElementById('turnstile-slot') : null;
      if (slot && sitekey) {
        slot.setAttribute('data-turnstile-sitekey', sitekey);
      }
      const key = sitekey || (slot && slot.getAttribute('data-turnstile-sitekey')) || '';
      ensureTurnstile(key);
    },
  };

  if (typeof window !== 'undefined') {
    (window as TurnstileWindow).dropguardTurnstile = api;
  }

  const key = (initialSitekey || getSiteKeyFromSlot()).trim();
  if (key) {
    ensureTurnstile(key);
  }

  return api;
}
