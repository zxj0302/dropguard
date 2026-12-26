export interface SourceFinderRequest {
  product_title: string;
  retail_price?: number;
  currency?: string;
  product_image?: string;
}

export interface DirectSourcingLinks {
  aliexpress: string;
  alibaba1688: string;
  taobao: string;
  google_lens?: string;
}

export interface ProfitEstimate {
  retail_price: number;
  estimated_factory_cost_min: number;
  estimated_factory_cost_max: number;
  estimated_shipping_cost: number;
  estimated_gross_profit: number;
  estimated_gross_margin_percentage: number;
  currency: string;
}

export interface SourceFinderResponse {
  search_keywords: string;
  profit_estimate: ProfitEstimate;
  direct_sourcing_links: DirectSourcingLinks;
  dropship_insights: {
    recommended_moq: number;
    typical_dispatch_time: string;
    suggested_ad_spend_cap: number;
    sourcing_channel_advice: string;
  };
  analyzed_at: string;
}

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

export const MAX_RETAIL_PRICE_USD = 1_000_000;
export const MAX_NOMINAL_RETAIL_PRICE = 100_000_000;

export function getFxRateToUsd(currency?: string): number {
  const code = typeof currency === 'string' ? currency.trim().toUpperCase() : 'USD';
  return FX_TO_USD[code] ?? 1;
}

export function isRetailPriceWithinCap(price: number, currency?: string): boolean {
  if (!Number.isFinite(price) || price < 0 || price > MAX_NOMINAL_RETAIL_PRICE) return false;
  return price * getFxRateToUsd(currency) <= MAX_RETAIL_PRICE_USD;
}

/**
 * Clean product title to extract high-yield supply search keywords.
 * Supports Unicode words (Chinese, Japanese, Latin, etc.) and guards input length.
 */
function extractSourcingKeywords(title: string): string {
  const cleanTitle = (title || '').slice(0, 500);

  const stopWords = new Set([
    'free', 'shipping', 'new', 'hot', 'sale', 'best', 'seller', 'top', 'quality',
    'women', 'men', 'unisex', 'fashion', 'cute', 'vintage', 'luxury', '2024', '2025', '2026',
    'pro', 'plus', 'original', 'creative', 'custom', 'personalized', 'deal'
  ]);

  // Use Unicode property escapes \p{L} and \p{N} to preserve Chinese/multilingual terms
  const sanitized = cleanTitle
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const words = sanitized.split(' ');
  const filtered = words.filter((w) => (w.length > 1 || /[\p{Script=Han}]/u.test(w)) && !stopWords.has(w.toLowerCase()));

  // Keep first 3 to 5 core descriptive terms
  const selected = filtered.slice(0, 5);
  return selected.join(' ') || cleanTitle.slice(0, 30);
}

/**
 * Analyze product sourcing potential and calculate margin brackets safely.
 * Normalizes non-USD retail prices into USD for unit-economics floors/shipping caps,
 * then converts outputs back into the caller's currency.
 */
export function analyzeSourcing(input: SourceFinderRequest): SourceFinderResponse {
  const { product_title, retail_price, currency = 'USD', product_image } = input;
  const normalizedCurrency =
    typeof currency === 'string' && /^[A-Za-z]{3}$/.test(currency.trim())
      ? currency.trim().toUpperCase()
      : 'USD';
  const fxRate = getFxRateToUsd(normalizedCurrency);

  // Safely validate and clamp retail_price to finite range within USD ceiling
  let safeRetailPrice = Number((39.99 / fxRate).toFixed(2));
  if (retail_price !== undefined && retail_price !== null) {
    const parsed = typeof retail_price === 'number' ? retail_price : parseFloat(String(retail_price));
    if (isRetailPriceWithinCap(parsed, normalizedCurrency)) {
      safeRetailPrice = Number(parsed.toFixed(2));
    }
  }

  const keywords = extractSourcingKeywords(product_title);

  // Normalize retail price into USD before applying USD floors & shipping caps
  const retailUsd = safeRetailPrice * fxRate;
  const minFloorUsd = Math.min(2.0, retailUsd * 0.25);
  const maxFloorUsd = Math.min(4.0, retailUsd * 0.35);
  const costMinUsd = retailUsd > 0 ? Math.max(minFloorUsd, retailUsd * 0.18) : 0;
  const costMaxUsd = retailUsd > 0 ? Math.max(maxFloorUsd, retailUsd * 0.28) : 0;
  const shippingUsd = retailUsd > 0 ? Math.min(4.80, Math.max(1.80, retailUsd * 0.30)) : 0;

  // Convert back into requested currency
  const costMin = safeRetailPrice > 0 ? Number((costMinUsd / fxRate).toFixed(2)) : 0;
  const costMax = safeRetailPrice > 0 ? Number((costMaxUsd / fxRate).toFixed(2)) : 0;
  const avgCost = Number(((costMin + costMax) / 2).toFixed(2));
  const estimatedShipping = safeRetailPrice > 0 ? Number((shippingUsd / fxRate).toFixed(2)) : 0;

  const grossProfitCalc = Number((safeRetailPrice - avgCost - estimatedShipping).toFixed(2));
  const grossProfit = Number.isFinite(grossProfitCalc) ? grossProfitCalc : 0;
  const grossMarginCalc = safeRetailPrice > 0
    ? Number(((grossProfit / safeRetailPrice) * 100).toFixed(1))
    : 0;
  const grossMargin = Number.isFinite(grossMarginCalc) ? grossMarginCalc : 0;

  // Max recommended CPA (cost per purchase in Meta/TikTok ads) to remain profitable
  const adSpendCapCalc = grossProfit > 0 ? Number((grossProfit * 0.65).toFixed(2)) : 0;
  const adSpendCap = Number.isFinite(adSpendCapCalc) ? adSpendCapCalc : 0;

  const encodedKeywords = encodeURIComponent(keywords);
  const sourcingLinks: DirectSourcingLinks = {
    aliexpress: `https://www.aliexpress.com/wholesale?SearchText=${encodedKeywords}`,
    alibaba1688: `https://s.1688.com/selloffer/offer_search.htm?keywords=${encodedKeywords}`,
    taobao: `https://s.taobao.com/search?q=${encodedKeywords}`,
  };

  let normalizedImageUrl: string | undefined =
    typeof product_image === 'string' ? product_image.trim() : undefined;
  if (normalizedImageUrl && normalizedImageUrl.startsWith('//')) {
    normalizedImageUrl = 'https:' + normalizedImageUrl;
  }
  if (normalizedImageUrl && (normalizedImageUrl.startsWith('http://') || normalizedImageUrl.startsWith('https://'))) {
    sourcingLinks.google_lens = `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(normalizedImageUrl)}`;
  }

  const sourcingAdvice =
    grossProfit <= 0
      ? 'Negative or zero profit margin! Current retail price cannot cover factory cost and cross-border shipping. Increase price or bundle.'
      : 'Sourcing directly via 1688 gives 40-60% lower costs than AliExpress. Use agent (CJ/AutoDS/Sup) for 1-click fulfillment.';

  return {
    search_keywords: keywords,
    profit_estimate: {
      retail_price: safeRetailPrice,
      estimated_factory_cost_min: costMin,
      estimated_factory_cost_max: costMax,
      estimated_shipping_cost: estimatedShipping,
      estimated_gross_profit: grossProfit,
      estimated_gross_margin_percentage: grossMargin,
      currency: normalizedCurrency,
    },
    direct_sourcing_links: sourcingLinks,
    dropship_insights: {
      recommended_moq: 1,
      typical_dispatch_time: '24-48 Hours',
      suggested_ad_spend_cap: adSpendCap,
      sourcing_channel_advice: sourcingAdvice,
    },
    analyzed_at: new Date().toISOString(),
  };
}
