import {
  analyzeProductTitleForIP,
  IpCheckResponse,
  DetectedTermMatch,
  extractDeobfuscatedTokens,
  generateNGrams,
} from './ipRadar.js';
import { isTrademarkContextValid } from './ipDisambiguation.js';

export interface D1DatabaseBinding {
  prepare(query: string): {
    bind(...params: any[]): {
      all<T = any>(): Promise<{ results: T[] }>;
      run(): Promise<any>;
    };
  };
  batch?<T = any>(statements: any[]): Promise<{ results: T[] }[]>;
}

// Common generic e-commerce adjectives, materials, and categories to skip from D1 querying.
// Note: contextual terms (e.g. 'apple', 'pink', 'ring', 'charger', 'beats', 'crocs', 'chanel', 'aviator')
// are intentionally excluded so isRowValidForContext -> isTrademarkContextValid runs disambiguation on them.
const D1_STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'you', 'all', 'new', 'top', 'pro', 'max', 'plus', 'best', 'free',
  'men', 'women', 'kids', 'baby', 'boy', 'girl', 'fit', 'wear', 'gear', 'shirt', 'pants', 'dress',
  'shoes', 'boots', 'hat', 'cap', 'socks', 'jacket', 'coat', 'hoodie', 'sweater', 'shorts', 'skirt',
  'underwear', 'bra', 'leggings', 'jeans', 'suit', 'bag', 'bags', 'pack', 'case', 'cover', 'strap',
  'cable', 'necklace', 'bracelet', 'earring', 'watch', 'black', 'white', 'blue',
  'red', 'green', 'yellow', 'gold', 'silver', 'cotton', 'linen', 'silk', 'leather', 'denim',
  'wool', 'canvas', 'velvet', 'satin', 'mesh', 'lace', 'metal', 'steel', 'wood', 'plastic', 'glass',
  'ceramic', 'rubber', 'silicone', 'casual', 'summer', 'winter', 'spring', 'autumn', 'fall', 'vintage',
  'classic', 'retro', 'modern', 'simple', 'cute', 'sexy', 'elegant', 'fashion', 'trendy', 'outdoor',
  'indoor', 'home', 'kitchen', 'office', 'travel', 'party', 'wedding', 'beach', 'gym', 'sport', 'sports',
  'size', 'color', 'style', 'pcs', 'set', 'piece', 'pieces', 'shipping',
  'spider', 'harley', 'super', 'man', 'cross', 'channel', 'panel', 'phone', 'pad', 'grip', 'tote',
  'apples', 'berry', 'berries', 'fruit', 'fruits', 'snack', 'natural', 'organic', 'gentle',
  'precision', 'duty', 'heavy', 'deluxe', 'multi', 'universal', 'compact', 'tool', 'tools', 'manual', 'electric', 'hand'
]);

const DIGITS_ONLY_RE = /^\d+$/;
const UNIT_NUMBER_RE = /^\d+(?:oz|ml|cm|mm|in|inch|kg|g|lb|pack|pcs)$/i;

/**
 * Validates whether a row returned from D1 satisfies category/product context to prevent false positives.
 */
function isRowValidForContext(row: any, productTitle: string): boolean {
  const kw = (row.keyword || '').toLowerCase().trim();
  const term = (row.primary_term || '').toLowerCase().trim();

  if (D1_STOP_WORDS.has(kw) || D1_STOP_WORDS.has(term)) {
    return false;
  }

  return isTrademarkContextValid({
    term: row.primary_term || row.keyword || '',
    target: row.keyword || row.primary_term || '',
    normalizedTitle: (productTitle || '').toLowerCase().replace(/\s+/g, ' ').trim(),
  });
}

function normalizeLawsuitRisk(rawRisk: unknown): 'EXTREME' | 'HIGH' | 'MEDIUM' {
  const upper = typeof rawRisk === 'string' ? rawRisk.trim().toUpperCase() : '';
  if (upper === 'EXTREME') return 'EXTREME';
  if (upper === 'MEDIUM') return 'MEDIUM';
  return 'HIGH';
}

function summarizeCombinedMatches(
  baseResult: IpCheckResponse,
  allMatches: DetectedTermMatch[]
): { risk_level: 'SAFE' | 'WARNING' | 'DANGER'; risk_score: number; summary: string } {
  const hasDangerMatch =
    baseResult.risk_level === 'DANGER' ||
    allMatches.some(
      (m) => m.similarity === 1.0 && (m.lawsuit_risk === 'EXTREME' || m.lawsuit_risk === 'HIGH')
    );

  const matchCount = allMatches.length;

  if (hasDangerMatch) {
    return {
      risk_level: 'DANGER',
      risk_score: Math.min(100, Math.max(baseResult.risk_score, 88 + matchCount * 2)),
      summary: `Critical IP infringement risk detected! Matched ${matchCount} registered trademark ${matchCount === 1 ? 'entity' : 'entities'} from USPTO Federal Register & TRO Database.`,
    };
  }

  return {
    risk_level: 'WARNING',
    risk_score: Math.min(69, Math.max(baseResult.risk_score, 58 + matchCount * 2)),
    summary: `Potential trademark overlap detected (${matchCount} medium-risk USPTO ${matchCount === 1 ? 'record' : 'records'}). Verify supplier authorization before scaling.`,
  };
}

/**
 * High-performance Dual-Layer IP Scanner powered by Cloudflare D1
 * 1. Layer 1: In-memory TRO & High-Frequency Litigant interceptor (~1ms)
 * 2. Layer 2: Cloudflare D1 full-text relational index query across 100,000+ USPTO trademarks (~5ms)
 */
export async function analyzeProductTitleWithD1(
  productTitle: string,
  db?: D1DatabaseBinding
): Promise<IpCheckResponse> {
  const baseResult = analyzeProductTitleForIP(productTitle);

  if (!db) {
    return baseResult;
  }

  const ngrams = generateNGrams(productTitle);
  const deobTokens = extractDeobfuscatedTokens(productTitle);
  const candidateTokens: string[] = [];

  const existingHits = new Set(baseResult.detected_terms.map((t) => t.term.toLowerCase()));

  for (const raw of [...ngrams, ...deobTokens]) {
    const lower = raw.toLowerCase().trim();
    if (
      lower.length >= 3 &&
      !existingHits.has(lower) &&
      !DIGITS_ONLY_RE.test(lower) &&
      !UNIT_NUMBER_RE.test(lower) &&
      !D1_STOP_WORDS.has(lower)
    ) {
      if (!candidateTokens.includes(lower)) {
        candidateTokens.push(lower);
      }
    }
  }

  let allMatches: DetectedTermMatch[] = [...baseResult.detected_terms];
  let riskScore = baseResult.risk_score;
  let riskLevel = baseResult.risk_level;
  let summary = baseResult.summary;

  if (candidateTokens.length > 0) {
    const CHUNK_SIZE = 80;
    const tokenChunks: string[][] = [];
    for (let i = 0; i < candidateTokens.length; i += CHUNK_SIZE) {
      tokenChunks.push(candidateTokens.slice(i, i + CHUNK_SIZE));
    }

    try {
      const batchStatements = tokenChunks.map((chunk) => {
        const placeholders = chunk.map(() => '?').join(', ');
        return db.prepare(`
          SELECT keyword, primary_term, owner, category, lawsuit_risk, description, match_type
          FROM trademarks
          WHERE normalized_keyword IN (${placeholders})
        `).bind(...chunk);
      });

      const batchResultsArray = typeof db.batch === 'function'
        ? await db.batch<any>(batchStatements)
        : await Promise.all(batchStatements.map((stmt) => stmt.all<any>()));

      const allRows: any[] = [];
      for (const res of batchResultsArray) {
        if (res && Array.isArray(res.results)) {
          allRows.push(...res.results);
        }
      }

      if (allRows.length > 0) {
        const validResults = allRows.filter((row: any) => isRowValidForContext(row, productTitle));

        if (validResults.length > 0) {
          const d1Matches: DetectedTermMatch[] = validResults.map((row: any) => ({
            term: row.primary_term || row.keyword,
            matched_text: row.keyword,
            similarity: 1.0,
            match_type: 'EXACT',
            owner: row.owner || 'USPTO Registered Owner',
            category: row.category || 'US Trademark Register',
            lawsuit_risk: normalizeLawsuitRisk(row.lawsuit_risk),
            description: row.description || `Registered trademark in ${row.category}.`,
          }));

          const mergedMap = new Map<string, DetectedTermMatch>();
          for (const m of baseResult.detected_terms) {
            mergedMap.set(m.term.toLowerCase(), m);
          }
          for (const m of d1Matches) {
            if (!mergedMap.has(m.term.toLowerCase())) {
              mergedMap.set(m.term.toLowerCase(), m);
            }
          }

          allMatches = Array.from(mergedMap.values()).sort((a, b) => b.similarity - a.similarity);
          const combined = summarizeCombinedMatches(baseResult, allMatches);
          riskScore = combined.risk_score;
          riskLevel = combined.risk_level;
          summary = combined.summary;
        }
      }
    } catch (err) {
      console.warn('[D1 IP Scanner] Query failed, falling back to base results:', err);
    }
  }

  return {
    risk_level: riskLevel,
    risk_score: riskScore,
    detected_terms: allMatches,
    summary,
    product_title_analyzed: productTitle,
    checked_at: new Date().toISOString(),
  };
}

/**
 * Batched IP Scanner for multiple product titles.
 * Queries D1 in a single unified SQL request instead of N individual queries.
 */
export async function analyzeBatchWithD1(
  productTitles: string[],
  db?: D1DatabaseBinding
): Promise<IpCheckResponse[]> {
  const baseResults = productTitles.map((title) => analyzeProductTitleForIP(title));
  if (!db || productTitles.length === 0) {
    return baseResults;
  }

  const titleTokensList: { title: string; tokens: string[]; index: number }[] = [];
  const globalTokensSet = new Set<string>();

  for (let i = 0; i < productTitles.length; i++) {
    const title = productTitles[i];
    const base = baseResults[i];
    const existingHits = new Set(base.detected_terms.map((t) => t.term.toLowerCase()));

    const ngrams = generateNGrams(title);
    const deobTokens = extractDeobfuscatedTokens(title);
    const tokens: string[] = [];

    for (const raw of [...ngrams, ...deobTokens]) {
      const lower = raw.toLowerCase().trim();
      if (
        lower.length >= 3 &&
        !existingHits.has(lower) &&
        !DIGITS_ONLY_RE.test(lower) &&
        !UNIT_NUMBER_RE.test(lower) &&
        !D1_STOP_WORDS.has(lower)
      ) {
        if (!tokens.includes(lower)) {
          tokens.push(lower);
          globalTokensSet.add(lower);
        }
      }
    }
    titleTokensList.push({ title, tokens, index: i });
  }

  const allTokens = Array.from(globalTokensSet);
  if (allTokens.length === 0) {
    return baseResults;
  }

  try {
    const CHUNK_SIZE = 80;
    const tokenChunks: string[][] = [];
    for (let i = 0; i < allTokens.length; i += CHUNK_SIZE) {
      tokenChunks.push(allTokens.slice(i, i + CHUNK_SIZE));
    }

    const batchStatements = tokenChunks.map((chunk) => {
      const placeholders = chunk.map(() => '?').join(', ');
      return db.prepare(`
        SELECT keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type
        FROM trademarks
        WHERE normalized_keyword IN (${placeholders})
      `).bind(...chunk);
    });

    const batchResultsArray = typeof db.batch === 'function'
      ? await db.batch<any>(batchStatements)
      : await Promise.all(batchStatements.map((stmt) => stmt.all<any>()));

    const rowMap = new Map<string, any[]>();
    for (const res of batchResultsArray) {
      const rows = res?.results || [];
      for (const row of rows) {
        const normKey = (row.normalized_keyword || '').toLowerCase().trim();
        if (normKey) {
          if (!rowMap.has(normKey)) rowMap.set(normKey, []);
          rowMap.get(normKey)!.push(row);
        }
        const kwKey = (row.keyword || '').toLowerCase().trim();
        if (kwKey && kwKey !== normKey) {
          if (!rowMap.has(kwKey)) rowMap.set(kwKey, []);
          rowMap.get(kwKey)!.push(row);
        }
        const primaryKey = (row.primary_term || '').toLowerCase().trim();
        if (primaryKey && primaryKey !== normKey && primaryKey !== kwKey) {
          if (!rowMap.has(primaryKey)) rowMap.set(primaryKey, []);
          rowMap.get(primaryKey)!.push(row);
        }
      }
    }

    for (const item of titleTokensList) {
      const title = item.title;
      const base = baseResults[item.index];
      const newMatches: DetectedTermMatch[] = [...base.detected_terms];

      for (const token of item.tokens) {
        const matchedRows = rowMap.get(token);
        if (matchedRows) {
          for (const row of matchedRows) {
            if (isRowValidForContext(row, title)) {
              newMatches.push({
                term: row.primary_term || row.keyword,
                matched_text: row.keyword,
                similarity: 1.0,
                match_type: 'EXACT',
                owner: row.owner || 'USPTO Registered Owner',
                category: row.category || 'US Trademark Register',
                lawsuit_risk: normalizeLawsuitRisk(row.lawsuit_risk),
                description: row.description || `Registered trademark in ${row.category}.`,
              });
            }
          }
        }
      }

      if (newMatches.length > base.detected_terms.length) {
        const mergedMap = new Map<string, DetectedTermMatch>();
        for (const m of newMatches) {
          mergedMap.set(m.term.toLowerCase(), m);
        }
        const all = Array.from(mergedMap.values()).sort((a, b) => b.similarity - a.similarity);
        const combined = summarizeCombinedMatches(base, all);
        baseResults[item.index] = {
          risk_level: combined.risk_level,
          risk_score: combined.risk_score,
          detected_terms: all,
          summary: combined.summary,
          product_title_analyzed: title,
          checked_at: new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn('[D1 Batch Scanner] Query failed, falling back to in-memory:', err);
  }

  return baseResults;
}
