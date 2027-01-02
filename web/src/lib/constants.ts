export const SITE_URL = 'https://dropguard.pages.dev';
export const DEFAULT_API_BASE = 'https://dropguard-api.dropguard.workers.dev';
export const CWS_BASE_URL = 'https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm';
export const GITHUB_URL = 'https://github.com/zxj0302/dropguard';
export const SUPPORT_ISSUES_URL = 'https://github.com/zxj0302/dropguard/issues';
export const YOUTUBE_EMBED_URL = 'https://www.youtube-nocookie.com/embed/tjzyUp2-X0E?rel=0&modestbranding=1';
export const YOUTUBE_WATCH_URL = 'https://www.youtube.com/watch?v=tjzyUp2-X0E';
export const DEFAULT_GA4_MEASUREMENT_ID = 'G-MZ74LXKWBL';
export const DEFAULT_CLARITY_PROJECT_ID = 'zz7ofqlgsc';
export const GOOGLE_SITE_VERIFICATION = 'DBeiZP2caZrY8fiPJCcz-fADkyd1svSVGYWgXpVcf1M';
export const VERSION = '1.0.8';
export const LAST_MOD = '2027-01-02';
export const DEVICE_STORAGE_KEY = 'dropguard_web_device_id';
export const DEFAULT_INDEXNOW_KEY = '119aaec9718a28fff72416bde18c9071';

export function buildCwsUrl(medium = 'web', campaign = 'free_extension'): string {
  return (
    `${CWS_BASE_URL}?utm_source=dropguard_web` +
    `&utm_medium=${encodeURIComponent(medium)}` +
    `&utm_campaign=${encodeURIComponent(campaign)}`
  );
}

export function getApiBase(): string {
  if (typeof window !== 'undefined') {
    const winOverride = (window as unknown as { DROPGUARD_API_BASE?: string }).DROPGUARD_API_BASE;
    if (typeof winOverride === 'string' && winOverride.trim()) {
      return winOverride.trim().replace(/\/+$/, '');
    }
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    const attr = document.documentElement.getAttribute('data-api-base');
    if (attr && attr.trim()) {
      return attr.trim().replace(/\/+$/, '');
    }
  }
  return DEFAULT_API_BASE;
}
