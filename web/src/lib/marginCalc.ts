export const FX_TO_USD: Record<string, number> = {
  USD: 1,
  EUR: 1.08,
  GBP: 1.27,
  CAD: 0.72,
  AUD: 0.65,
  JPY: 0.0067,
  CNY: 0.14,
  HKD: 0.128,
  NZD: 0.60,
  SGD: 0.74,
  CHF: 1.13,
  SEK: 0.095,
  NOK: 0.092,
  DKK: 0.145,
  INR: 0.012,
  KRW: 0.00072,
  MXN: 0.05,
  BRL: 0.18,
  PLN: 0.25,
};

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  CAD: 'CA$',
  AUD: 'A$',
  JPY: '¥',
  CNY: '¥',
  HKD: 'HK$',
  NZD: 'NZ$',
  SGD: 'S$',
  CHF: 'CHF ',
  SEK: 'kr ',
  NOK: 'kr ',
  DKK: 'kr ',
  INR: '₹',
  KRW: '₩',
  MXN: 'MX$',
  BRL: 'R$',
  PLN: 'zł ',
};

export const SUPPORTED_CURRENCIES: Array<[string, string]> = [
  ['USD', 'USD ($)'],
  ['EUR', 'EUR (€)'],
  ['GBP', 'GBP (£)'],
  ['CAD', 'CAD (CA$)'],
  ['AUD', 'AUD (A$)'],
  ['JPY', 'JPY (¥)'],
  ['CNY', 'CNY (¥)'],
  ['HKD', 'HKD (HK$)'],
  ['NZD', 'NZD (NZ$)'],
  ['SGD', 'SGD (S$)'],
  ['CHF', 'CHF (CHF)'],
  ['SEK', 'SEK (kr)'],
  ['NOK', 'NOK (kr)'],
  ['DKK', 'DKK (kr)'],
  ['INR', 'INR (₹)'],
  ['KRW', 'KRW (₩)'],
  ['MXN', 'MXN (MX$)'],
  ['BRL', 'BRL (R$)'],
  ['PLN', 'PLN (zł)'],
];

export const MAX_RETAIL_PRICE_USD = 1_000_000;
export const MAX_NOMINAL_RETAIL_PRICE = 100_000_000;

const STOP_WORDS = new Set([
  'free', 'shipping', 'new', 'hot', 'sale', 'best', 'seller', 'top', 'quality',
  'women', 'men', 'unisex', 'fashion', 'cute', 'vintage', 'luxury', '2024', '2025', '2026',
  'pro', 'plus', 'original', 'creative', 'custom', 'personalized', 'deal',
]);

export interface MarginMetrics {
  currency: string;
  retailPrice: number;
  exceedsCap: boolean;
  costMin: number;
  costMax: number;
  avgCost: number;
  shipping: number;
  grossProfit: number;
  grossMarginPct: number;
  adSpendCap: number;
  breakevenRoas: number;
  keywords: string;
  directSourcingLinks: {
    alibaba1688: string;
    aliexpress: string;
    taobao: string;
  };
}

export function formatMoney(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOLS[currency] || `${currency} `;
  const fixed = Number.isFinite(amount) ? amount.toFixed(2) : '0.00';
  return `${sym}${fixed}`;
}

export function extractSourcingKeywords(title: string): string {
  const cleanTitle = String(title || '').slice(0, 500);
  const sanitized = cleanTitle
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!sanitized) return '';
  const words = sanitized.split(' ');
  const filtered = words.filter(
    (w) => (w.length > 1 || /[\p{Script=Han}]/u.test(w)) && !STOP_WORDS.has(w.toLowerCase())
  );
  return filtered.slice(0, 5).join(' ') || cleanTitle.slice(0, 30);
}

export function computeMarginMetrics(
  title: string,
  retailInput: number | string,
  currency = 'USD'
): MarginMetrics {
  const normalizedCurrency =
    typeof currency === 'string' && FX_TO_USD[currency.trim().toUpperCase()]
      ? currency.trim().toUpperCase()
      : 'USD';
  const fx = FX_TO_USD[normalizedCurrency];

  const parsed = typeof retailInput === 'number' ? retailInput : parseFloat(String(retailInput));
  const exceedsCap =
    Number.isFinite(parsed) &&
    parsed > 0 &&
    (parsed > MAX_NOMINAL_RETAIL_PRICE || parsed * fx > MAX_RETAIL_PRICE_USD);

  const retail =
    Number.isFinite(parsed) && parsed >= 0 && !exceedsCap
      ? Number(parsed.toFixed(2))
      : exceedsCap
        ? Number(Math.min(MAX_NOMINAL_RETAIL_PRICE, MAX_RETAIL_PRICE_USD / fx).toFixed(2))
        : 0;

  const usd = retail * fx;
  const minFloorUsd = Math.min(2.0, usd * 0.25);
  const maxFloorUsd = Math.min(4.0, usd * 0.35);
  const costMinUsd = usd > 0 ? Math.max(minFloorUsd, usd * 0.18) : 0;
  const costMaxUsd = usd > 0 ? Math.max(maxFloorUsd, usd * 0.28) : 0;
  const shippingUsd = usd > 0 ? Math.min(4.8, Math.max(1.8, usd * 0.30)) : 0;

  const toLocal = (usdVal: number) => Number((usdVal / fx).toFixed(2));

  const costMin = retail > 0 ? toLocal(costMinUsd) : 0;
  const costMax = retail > 0 ? toLocal(costMaxUsd) : 0;
  const avgCost = Number(((costMin + costMax) / 2).toFixed(2));
  const shipping = retail > 0 ? toLocal(shippingUsd) : 0;
  const grossProfit = Number((retail - avgCost - shipping).toFixed(2));
  const grossMarginPct = retail > 0 ? Number(((grossProfit / retail) * 100).toFixed(1)) : 0;
  const adSpendCap = grossProfit > 0 ? Number((grossProfit * 0.65).toFixed(2)) : 0;
  const breakevenRoas =
    adSpendCap > 0 && retail > 0 ? Number((retail / adSpendCap).toFixed(2)) : 0;
  const keywords = extractSourcingKeywords(title) || 'shopify winning product';
  const encodedKeywords = encodeURIComponent(keywords);

  return {
    currency: normalizedCurrency,
    retailPrice: retail,
    exceedsCap,
    costMin,
    costMax,
    avgCost,
    shipping,
    grossProfit,
    grossMarginPct,
    adSpendCap,
    breakevenRoas,
    keywords,
    directSourcingLinks: {
      alibaba1688: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodedKeywords}`,
      aliexpress: `https://www.aliexpress.com/wholesale?SearchText=${encodedKeywords}`,
      taobao: `https://s.taobao.com/search?q=${encodedKeywords}`,
    },
  };
}

export function getMarginAdvice(
  metrics: MarginMetrics,
  lang: 'en' | 'zh'
): { text: string; tone: 'warning' | 'danger' | 'neutral' } {
  const isZh = lang === 'zh';
  if (metrics.exceedsCap) {
    return {
      tone: 'warning',
      text: isZh
        ? '输入售价已超过 $1,000,000 USD 等值上限，已自动按上限封顶测算。'
        : 'Retail price exceeds the $1,000,000 USD equivalent ceiling and was capped to match API limits.',
    };
  }
  if (metrics.grossProfit <= 0) {
    return {
      tone: 'danger',
      text: isZh
        ? '扣除出厂成本与跨境小包运费后毛利为零或亏损，建议提高客单价或组合销售。'
        : 'Negative or zero margin after factory cost and shipping. Raise retail price or bundle units.',
    };
  }
  return {
    tone: 'neutral',
    text: isZh
      ? `建议将 Meta / TikTok 单次获客成本控制在 ${formatMoney(metrics.adSpendCap, metrics.currency)} 以内（毛利的 65%），以预留退货与手续费缓冲。`
      : `Keep Meta/TikTok CPA at or below ${formatMoney(metrics.adSpendCap, metrics.currency)} (65% of gross profit) to stay profitable before returns.`,
  };
}

export function getTrademarkCrossLink(
  rawTitle: string,
  fallbackKeywords: string,
  lang: 'en' | 'zh'
): string {
  const query = String(rawTitle || '').trim().slice(0, 500) || fallbackKeywords;
  const base = lang === 'zh' ? '/zh/trademark-checker/' : '/trademark-checker/';
  return `${base}?q=${encodeURIComponent(query)}`;
}
