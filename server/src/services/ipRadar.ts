import { TRADEMARK_BLACKLIST, TrademarkEntry } from '../data/trademarkBlacklist.js';
import { isTrademarkContextValid } from './ipDisambiguation.js';

export interface DetectedTermMatch {
  term: string;
  matched_text: string;
  similarity: number;
  match_type: 'EXACT' | 'FUZZY_VARIATION' | 'PHONETIC_OR_ALIAS';
  owner: string;
  category: string;
  lawsuit_risk: 'EXTREME' | 'HIGH' | 'MEDIUM';
  description: string;
}

export interface IpCheckResponse {
  risk_level: 'SAFE' | 'WARNING' | 'DANGER';
  risk_score: number;
  detected_terms: DetectedTermMatch[];
  summary: string;
  product_title_analyzed: string;
  checked_at: string;
}

// Module-level hoisted regexes (zero per-scan compilation)
const HYPHEN_COLLAPSE_RE = /([a-zA-Z]{2,})-([a-zA-Z]{2,})/g;
const NON_ALNUM_SPLIT_RE = /[^a-z0-9]+/;
const WHITESPACE_DASH_SPLIT_RE = /[\s\-_,]+/;
const NON_ALNUM_STRIP_RE = /[^a-z0-9]/g;
const ALPHA_ONLY_RE = /^[a-z]+$/;
const FUZZY_WORD_RE = /^[a-z0-9]{4,}$/;
const SPACED_LETTERS_RE = /\b([A-Za-z0-9][\s\-_.]){2,}[A-Za-z0-9]\b/g;
const SPACED_SEP_RE = /[\s\-_.]/g;

const LEET_AT_RE = /@+/g;
const LEET_DOLLAR_RE = /\$+/g;
const LEET_BANG_RE = /!+/g;
const LEET_0_RE = /(?<=^|[a-zA-Z0-9\s\-_])0(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_0_PLUS_RE = /(?<=^|[a-zA-Z0-9\s\-_])0+(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_1_RE = /(?<=^|[a-zA-Z0-9\s\-_])1(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_1_PLUS_RE = /(?<=^|[a-zA-Z0-9\s\-_])1+(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_3_RE = /(?<=^|[a-zA-Z0-9\s\-_])3(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_3_PLUS_RE = /(?<=^|[a-zA-Z0-9\s\-_])3+(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_4_RE = /(?<=^|[a-zA-Z0-9\s\-_])4(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_4_PLUS_RE = /(?<=^|[a-zA-Z0-9\s\-_])4+(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_5_RE = /(?<=^|[a-zA-Z0-9\s\-_])5(?=$|[a-zA-Z0-9\s\-_])/g;
const LEET_5_PLUS_RE = /(?<=^|[a-zA-Z0-9\s\-_])5+(?=$|[a-zA-Z0-9\s\-_])/g;

const DIACRITIC_RE = /[\u0300-\u036f]/g;
const LATIN_TO_CJK_RE = /([\p{Script=Latin}\p{N}])([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])/gu;
const CJK_TO_LATIN_RE = /([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])([\p{Script=Latin}\p{N}])/gu;
const SANITIZE_TITLE_RE = /[^\p{L}\p{N}\s-]/gu;
const MULTI_SPACE_RE = /\s+/g;
const APOSTROPHE_RE = /['’]/g;
const CJK_BLOCK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;

/**
 * Standard dynamic programming implementation of Levenshtein Distance.
 * Time: O(M * N), Space: O(min(M, N)).
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();

  if (s1 === s2) return 0;
  if (s1.length === 0) return s2.length;
  if (s2.length === 0) return s1.length;

  let prevRow = new Array<number>(s2.length + 1);
  let currRow = new Array<number>(s2.length + 1);

  for (let j = 0; j <= s2.length; j++) {
    prevRow[j] = j;
  }

  for (let i = 1; i <= s1.length; i++) {
    currRow[0] = i;
    const c1 = s1.charCodeAt(i - 1);

    for (let j = 1; j <= s2.length; j++) {
      const c2 = s2.charCodeAt(j - 1);
      const cost = c1 === c2 ? 0 : 1;

      currRow[j] = Math.min(
        currRow[j - 1] + 1,
        prevRow[j] + 1,
        prevRow[j - 1] + cost
      );
    }

    const temp = prevRow;
    prevRow = currRow;
    currRow = temp;
  }

  return prevRow[s2.length];
}

/**
 * Restricted Damerau-Levenshtein (Optimal String Alignment) distance where
 * adjacent character transpositions count as 1 edit.
 */
export function calculateDamerauLevenshteinDistance(a: string, b: string): number {
  const s1 = a.toLowerCase().trim();
  const s2 = b.toLowerCase().trim();
  const m = s1.length;
  const n = s2.length;

  if (s1 === s2) return 0;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s1.charCodeAt(i - 1) === s2.charCodeAt(j - 1) ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        s1.charCodeAt(i - 1) === s2.charCodeAt(j - 2) &&
        s1.charCodeAt(i - 2) === s2.charCodeAt(j - 1)
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }

  return dp[m][n];
}

// Common generic e-commerce words, natural nouns, and materials that should not trigger fuzzy false positives against brand names
const GENERIC_COMMERCE_WORDS = new Set([
  'phone', 'watch', 'pad', 'book', 'glass', 'strap', 'grip', 'case', 'tote',
  'clog', 'clogs', 'sandal', 'sandals', 'shirt', 'pant', 'ring', 'bag', 'cup', 'air', 'pod', 'caps',
  'cross', 'crosses', 'channel', 'channels', 'panel', 'panels', 'cord', 'cords',
  'chain', 'chains', 'pendant', 'pendants', 'connector', 'diffuser', 'hardware', 'necklace',
  'marble', 'cotton', 'leather', 'wooden', 'metal', 'silver', 'golden', 'velvet', 'linen',
  'apply', 'shares', 'super', 'simple', 'sample', 'supply', 'natural', 'organic', 'gentle',
  'beat', 'beats',
  'ample', 'thorn', 'thorns', 'storage', 'closet', 'gardening', 'gloves', 'glove',
  'rose', 'roses', 'proof', 'organizer', 'organizers', 'pruning',
  'apple', 'apples', 'berry', 'berries', 'fruit', 'fruits',
  'cherry', 'cherries', 'orange', 'oranges', 'lemon', 'lemons',
  'peach', 'peaches', 'banana', 'bananas', 'mango', 'mangoes',
  'grape', 'grapes', 'melon', 'melons', 'pear', 'pears', 'plum', 'plums',
  'strawberry', 'strawberries', 'blueberry', 'blueberries', 'pineapple', 'pineapples',
  'cider', 'juice', 'snack', 'snacks', 'salad', 'salads', 'peeler', 'slicer', 'corer', 'orchard',
  'stand', 'stands', 'holder', 'holders', 'mount', 'mounts',
  'link', 'links', 'solar', 'cell', 'cells', 'power', 'bank',
  'charger', 'chargers', 'charge', 'polo', 'toad', 'jade',
  'yoga', 'swift', 'queen', 'next',
  'nike', 'bike', 'mike', 'like', 'hike',
]);
// Remove 'nike' from generic commerce words while keeping lookalikes
GENERIC_COMMERCE_WORDS.delete('nike');

/**
 * Normalized string similarity ratio between 0.0 and 1.0.
 */
export function calculateSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1.0;
  const dist = calculateLevenshteinDistance(a, b);
  return Number((1 - dist / maxLen).toFixed(3));
}

function stripAccents(str: string): string {
  return str.normalize('NFD').replace(DIACRITIC_RE, '');
}

function normalizeLeetspeak(input: string, collapseRepeatedDigits = false): string {
  const s = input
    .replace(LEET_AT_RE, 'a')
    .replace(LEET_DOLLAR_RE, 's')
    .replace(LEET_BANG_RE, 'i');

  if (collapseRepeatedDigits) {
    return s
      .replace(LEET_0_PLUS_RE, 'o')
      .replace(LEET_1_PLUS_RE, 'i')
      .replace(LEET_3_PLUS_RE, 'e')
      .replace(LEET_4_PLUS_RE, 'a')
      .replace(LEET_5_PLUS_RE, 's');
  }

  return s
    .replace(LEET_0_RE, 'o')
    .replace(LEET_1_RE, 'i')
    .replace(LEET_3_RE, 'e')
    .replace(LEET_4_RE, 'a')
    .replace(LEET_5_RE, 's');
}

/**
 * Extract anti-evasion / de-obfuscated tokens:
 * 1. Hyphen-collapsed compound words ('Stan-ley' -> 'stanley', 'Pop-Sockets' -> 'popsockets')
 * 2. Leetspeak substitutions ('P0kemon' -> 'pokemon', '$upreme' -> 'supreme', 'Gucc1' -> 'gucci')
 * 3. Spaced-out single letter evasion ('L U L U L E M O N' -> 'lululemon', 'c.h.r.o.m.e' -> 'chrome')
 */
export function extractDeobfuscatedTokens(text: string): string[] {
  const result = new Set<string>();

  // 1. Hyphen-collapsed compound words
  const hyphenCollapsed = text.replace(HYPHEN_COLLAPSE_RE, '$1$2');
  if (hyphenCollapsed !== text) {
    const words = hyphenCollapsed.toLowerCase().split(NON_ALNUM_SPLIT_RE);
    for (const w of words) {
      if (w.length >= 3) result.add(w);
    }
  }

  // 2. Leetspeak normalization
  const deobText = normalizeLeetspeak(text, false);
  const deobCollapsed = normalizeLeetspeak(text, true);

  for (const t of [deobText, deobCollapsed]) {
    for (const w of t.split(WHITESPACE_DASH_SPLIT_RE)) {
      const clean = w.toLowerCase().replace(NON_ALNUM_STRIP_RE, '');
      if (clean.length >= 3 && ALPHA_ONLY_RE.test(clean)) {
        result.add(clean);
        if (clean.length >= 5 && (clean.startsWith('x') || clean.startsWith('v') || clean.startsWith('z') || clean.startsWith('e'))) {
          result.add(clean.slice(1));
        }
      }
    }
  }

  // 3. Spaced-out single letter sequences
  for (const t of [text, deobText, deobCollapsed]) {
    const spaced = t.match(SPACED_LETTERS_RE);
    if (spaced) {
      for (const m of spaced) {
        const collapsed = m.replace(SPACED_SEP_RE, '').toLowerCase();
        if (collapsed.length >= 3 && ALPHA_ONLY_RE.test(collapsed)) {
          result.add(collapsed);
        }
      }
    }
  }

  return Array.from(result);
}

/**
 * Tokenize a title string into words, 2-grams and 3-grams.
 */
export function generateNGrams(text: string): string[] {
  const capped = (text || '').slice(0, 500);

  const separated = capped
    .replace(LATIN_TO_CJK_RE, '$1 $2')
    .replace(CJK_TO_LATIN_RE, '$1 $2');

  const sanitized = separated
    .toLowerCase()
    .replace(SANITIZE_TITLE_RE, ' ')
    .replace(MULTI_SPACE_RE, ' ')
    .trim();

  const strippedApostrophes = separated
    .toLowerCase()
    .replace(APOSTROPHE_RE, '')
    .replace(SANITIZE_TITLE_RE, ' ')
    .replace(MULTI_SPACE_RE, ' ')
    .trim();

  const words = sanitized.split(' ').filter(Boolean);
  const unhyphenatedWords = sanitized.replace(/-/g, ' ').split(' ').filter(Boolean);
  const strippedWords = strippedApostrophes.replace(/-/g, ' ').split(' ').filter(Boolean);
  const ngrams = new Set<string>();

  for (const word of [...words, ...unhyphenatedWords, ...strippedWords]) {
    if (word.length > 1) {
      ngrams.add(word);
      const unaccented = stripAccents(word);
      if (unaccented !== word) {
        ngrams.add(unaccented);
      }
    }
  }

  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 1; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]}`);
      ngrams.add(`${stripAccents(stream[i])} ${stripAccents(stream[i + 1])}`);
    }
  }

  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 2; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]} ${stream[i + 2]}`);
      ngrams.add(`${stripAccents(stream[i])} ${stripAccents(stream[i + 1])} ${stripAccents(stream[i + 2])}`);
    }
  }

  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 3; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]} ${stream[i + 2]} ${stream[i + 3]}`);
      ngrams.add(`${stripAccents(stream[i])} ${stripAccents(stream[i + 1])} ${stripAccents(stream[i + 2])} ${stripAccents(stream[i + 3])}`);
    }
  }

  for (const deobToken of extractDeobfuscatedTokens(text)) {
    ngrams.add(deobToken);
  }

  const cjkMatches = sanitized.match(CJK_BLOCK_RE);
  if (cjkMatches) {
    for (const cjkBlock of cjkMatches) {
      if (cjkBlock.length >= 2 && cjkBlock.length <= 10) {
        ngrams.add(cjkBlock);
      }
      for (let len = 2; len <= Math.min(4, cjkBlock.length); len++) {
        for (let i = 0; i <= cjkBlock.length - len; i++) {
          ngrams.add(cjkBlock.substring(i, i + len));
        }
      }
    }
  }

  return Array.from(ngrams);
}

interface IndexedTarget {
  entry: TrademarkEntry;
  target: string;
  normalizedTarget: string;
}

const EXACT_TARGETS_MAP = new Map<string, IndexedTarget[]>();
const LONG_TARGET_REGEXES: { regex: RegExp; entry: TrademarkEntry; target: string; normalizedTarget: string }[] = [];
const FUZZY_LENGTH_BUCKETS = new Map<number, { target: string; entry: TrademarkEntry }[]>();
const fuzzySeenPerBucket = new Set<string>();

// Initialize lookup tables once at module initialization
for (const entry of TRADEMARK_BLACKLIST) {
  for (const target of [entry.term, ...entry.aliases]) {
    const norm = target.toLowerCase().trim();
    const unaccented = stripAccents(norm);
    const rec: IndexedTarget = {
      entry,
      target,
      normalizedTarget: norm,
    };

    const variants = new Set<string>([norm]);
    if (unaccented !== norm) variants.add(unaccented);

    if (APOSTROPHE_RE.test(norm)) {
      variants.add(norm.replace(APOSTROPHE_RE, ''));
      variants.add(norm.replace(APOSTROPHE_RE, ' ').replace(MULTI_SPACE_RE, ' '));
      variants.add(norm.replace(/['’]s\b/g, ''));
    }

    for (const v of variants) {
      const words = v.split(MULTI_SPACE_RE);
      if (words.length <= 4) {
        if (!EXACT_TARGETS_MAP.has(v)) EXACT_TARGETS_MAP.set(v, []);
        EXACT_TARGETS_MAP.get(v)!.push(rec);

        const joined = v.replace(/[\s-]+/g, '');
        if (joined !== v && joined.length >= 3) {
          if (!EXACT_TARGETS_MAP.has(joined)) EXACT_TARGETS_MAP.set(joined, []);
          EXACT_TARGETS_MAP.get(joined)!.push(rec);
        }
      } else {
        const escaped = v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s-]?');
        LONG_TARGET_REGEXES.push({
          regex: new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, 'i'),
          entry,
          target,
          normalizedTarget: norm,
        });
      }

      // Length-bucketed fuzzy index for single-word Latin targets >= 4 chars (catches first-letter typos like Kucci -> Gucci)
      if (FUZZY_WORD_RE.test(v) && !GENERIC_COMMERCE_WORDS.has(v)) {
        const dedupKey = `${v}\0${entry.term}`;
        if (!fuzzySeenPerBucket.has(dedupKey)) {
          fuzzySeenPerBucket.add(dedupKey);
          if (!FUZZY_LENGTH_BUCKETS.has(v.length)) FUZZY_LENGTH_BUCKETS.set(v.length, []);
          FUZZY_LENGTH_BUCKETS.get(v.length)!.push({ target: v, entry });
        }
      }
    }
  }
}

/**
 * Validates whether a potential trademark match satisfies business context requirements.
 */
function checkDisambiguation(
  entry: TrademarkEntry,
  _target: string,
  normalizedTarget: string,
  normalizedTitle: string
): boolean {
  return isTrademarkContextValid({
    term: entry.term,
    target: normalizedTarget,
    normalizedTitle,
  });
}

/**
 * Core IP Radar evaluation engine.
 */
export function analyzeProductTitleForIP(productTitle: string): IpCheckResponse {
  if (!productTitle || typeof productTitle !== 'string' || !productTitle.trim()) {
    return {
      risk_level: 'SAFE',
      risk_score: 0,
      detected_terms: [],
      summary: 'No product title provided for analysis.',
      product_title_analyzed: '',
      checked_at: new Date().toISOString(),
    };
  }

  const safeTitle = productTitle.slice(0, 500);
  const normalizedTitle = safeTitle.toLowerCase().replace(MULTI_SPACE_RE, ' ').trim();
  const ngrams = generateNGrams(safeTitle);
  const deob = extractDeobfuscatedTokens(safeTitle);
  const allTokens = [...new Set([...ngrams, ...deob])];
  const matchesMap = new Map<string, DetectedTermMatch>();

  // 1. Instant O(1) Hash Map lookup for 1-4 word targets & de-obfuscated terms
  for (const token of allTokens) {
    const records = EXACT_TARGETS_MAP.get(token);
    if (records) {
      for (const rec of records) {
        if (checkDisambiguation(rec.entry, rec.target, rec.normalizedTarget, normalizedTitle)) {
          matchesMap.set(rec.entry.term, {
            term: rec.entry.term,
            matched_text: rec.target,
            similarity: 1.0,
            match_type: rec.target === rec.entry.term ? 'EXACT' : 'PHONETIC_OR_ALIAS',
            owner: rec.entry.owner,
            category: rec.entry.category,
            lawsuit_risk: rec.entry.lawsuitRisk,
            description: rec.entry.description,
          });
        }
      }
    }
  }

  // 2. Precompiled regex match for long brand phrases (> 4 words)
  for (const lr of LONG_TARGET_REGEXES) {
    if (lr.regex.test(normalizedTitle)) {
      if (checkDisambiguation(lr.entry, lr.target, lr.normalizedTarget, normalizedTitle)) {
        matchesMap.set(lr.entry.term, {
          term: lr.entry.term,
          matched_text: lr.target,
          similarity: 1.0,
          match_type: lr.target === lr.entry.term ? 'EXACT' : 'PHONETIC_OR_ALIAS',
          owner: lr.entry.owner,
          category: lr.entry.category,
          lawsuit_risk: lr.entry.lawsuitRisk,
          description: lr.entry.description,
        });
      }
    }
  }

  // 3. Length-bucketed fuzzy match (only on single-word non-generic Latin tokens >= 4 chars)
  for (const token of allTokens) {
    if (FUZZY_WORD_RE.test(token) && !GENERIC_COMMERCE_WORDS.has(token)) {
      const len = token.length;
      const candidates = [
        ...(FUZZY_LENGTH_BUCKETS.get(len) || []),
        ...(FUZZY_LENGTH_BUCKETS.get(len - 1) || []),
        ...(FUZZY_LENGTH_BUCKETS.get(len + 1) || []),
      ];

      for (const cand of candidates) {
        if (matchesMap.has(cand.entry.term)) continue;

        let isHit = false;
        let sim = 1.0;

        if (cand.target.length === 4) {
          if (token === cand.target + 's') {
            isHit = true;
            sim = 0.9;
          } else if (token.length === 4) {
            const damDist = calculateDamerauLevenshteinDistance(token, cand.target);
            if (damDist === 1 && calculateLevenshteinDistance(token, cand.target) === 2) {
              isHit = true;
              sim = 0.85;
            }
          }
        } else if (cand.target.length >= 5) {
          const damDist = calculateDamerauLevenshteinDistance(token, cand.target);
          if (damDist === 1) {
            isHit = true;
            const maxLen = Math.max(token.length, cand.target.length);
            sim = Math.max(
              calculateSimilarity(token, cand.target),
              Number((1 - 1 / maxLen).toFixed(3))
            );
          } else {
            const s = calculateSimilarity(token, cand.target);
            if (s >= 0.80) {
              isHit = true;
              sim = s;
            }
          }
        }

        if (isHit && checkDisambiguation(cand.entry, cand.target, cand.target, normalizedTitle)) {
          matchesMap.set(cand.entry.term, {
            term: cand.entry.term,
            matched_text: `${token} (fuzzy match for ${cand.target})`,
            similarity: sim,
            match_type: 'FUZZY_VARIATION',
            owner: cand.entry.owner,
            category: cand.entry.category,
            lawsuit_risk: cand.entry.lawsuitRisk,
            description: cand.entry.description,
          });
        }
      }
    }
  }

  const detectedTerms = Array.from(matchesMap.values()).sort(
    (a, b) => b.similarity - a.similarity
  );

  let riskScore = 0;
  let riskLevel: 'SAFE' | 'WARNING' | 'DANGER' = 'SAFE';

  if (detectedTerms.length > 0) {
    const hasExact = detectedTerms.some((t) => t.similarity === 1.0);
    const hasExtreme = detectedTerms.some((t) => t.lawsuit_risk === 'EXTREME');

    if (hasExact && hasExtreme) {
      riskScore = Math.min(100, 90 + detectedTerms.length * 3);
      riskLevel = 'DANGER';
    } else if (hasExact) {
      riskScore = Math.min(88, 80 + detectedTerms.length * 2);
      riskLevel = 'DANGER';
    } else {
      const maxSim = Math.max(...detectedTerms.map((t) => t.similarity));
      if (hasExtreme && maxSim >= 0.80) {
        riskScore = Math.min(95, Math.round(maxSim * 92));
        riskLevel = 'DANGER';
      } else {
        riskScore = Math.round(maxSim * 75);
        riskLevel = riskScore >= 70 ? 'DANGER' : 'WARNING';
      }
    }
  } else {
    riskScore = 5;
    riskLevel = 'SAFE';
  }

  let summary = '';
  const hitCount = detectedTerms.length;
  if (riskLevel === 'DANGER') {
    summary = `Critical IP infringement risk detected! Matched ${hitCount} registered trademark/patent ${hitCount === 1 ? 'entity' : 'entities'}. Listing this item carries immediate risk of PayPal/Stripe account freezing or federal court TRO lawsuit.`;
  } else if (riskLevel === 'WARNING') {
    summary = `Potential trademark similarity detected (${hitCount} near-match ${hitCount === 1 ? 'variant' : 'variants'}). Check whether your supplier has authorized rights before scaling ads.`;
  } else {
    summary = 'No registered trademark or patent blacklist matches found. Listing appears clean under current database.';
  }

  return {
    risk_level: riskLevel,
    risk_score: riskScore,
    detected_terms: detectedTerms,
    summary,
    product_title_analyzed: productTitle,
    checked_at: new Date().toISOString(),
  };
}
