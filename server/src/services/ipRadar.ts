import { TRADEMARK_BLACKLIST, TrademarkEntry } from '../data/trademarkBlacklist.js';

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
        currRow[j - 1] + 1,       // insertion
        prevRow[j] + 1,           // deletion
        prevRow[j - 1] + cost     // substitution
      );
    }

    // Swap row references for memory efficiency
    const temp = prevRow;
    prevRow = currRow;
    currRow = temp;
  }

  return prevRow[s2.length];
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
  // Common daily natural nouns & fruits and their plurals (prevents false positives against brands like Apple Inc.)
  'apple', 'apples', 'berry', 'berries', 'fruit', 'fruits',
  'cherry', 'cherries', 'orange', 'oranges', 'lemon', 'lemons',
  'peach', 'peaches', 'banana', 'bananas', 'mango', 'mangoes',
  'grape', 'grapes', 'melon', 'melons', 'pear', 'pears', 'plum', 'plums',
  'strawberry', 'strawberries', 'blueberry', 'blueberries', 'pineapple', 'pineapples',
  'cider', 'juice', 'snack', 'snacks', 'salad', 'salads', 'peeler', 'slicer', 'corer', 'orchard'
]);

// Memory cache for compiled boundary regexes to prevent per-request re-compilation
const regexCache = new Map<string, RegExp>();

/**
 * Normalized string similarity ratio between 0.0 and 1.0.
 */
export function calculateSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1.0;
  const dist = calculateLevenshteinDistance(a, b);
  return Number((1 - dist / maxLen).toFixed(3));
}

/**
 * Strips diacritics / accents from text (e.g., 'Pokémon' -> 'Pokemon').
 */
function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Builds a boundary-safe regular expression that flexibly matches brand terms
 * across hyphens, spaces, or concatenated variants (e.g. 'Ray-Ban', 'Ray Ban', 'Rayban'; 'Star Wars', 'Star-Wars').
 * Accurately treats CJK (Chinese, Japanese, Korean) ideographs as distinct scripts to support multilingual mixed titles.
 */
function buildFlexibleBoundaryRegex(target: string): RegExp {
  const cached = regexCache.get(target);
  if (cached) return cached;

  const isCjkTarget = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(target);
  const parts = target.trim().split(/[-\s]+/);
  const escapedParts = parts.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Match with optional hyphens or whitespace separator between parts
  const pattern = escapedParts.join('[-\\s]*');

  let regex: RegExp;
  if (isCjkTarget) {
    // For CJK targets, any occurrence in mixed or native text matches
    regex = new RegExp(pattern, 'iu');
  } else {
    // For Latin / non-CJK targets, boundary must not be adjacent Latin letter or number
    // CJK characters, punctuation, whitespace, and string edges are valid boundaries
    regex = new RegExp(`(^|[^\\p{Script=Latin}\\p{N}])${pattern}([^\\p{Script=Latin}\\p{N}]|$)`, 'iu');
  }

  regexCache.set(target, regex);
  return regex;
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
  const hyphenCollapsed = text.replace(/([a-zA-Z]{2,})-([a-zA-Z]{2,})/g, '$1$2');
  if (hyphenCollapsed !== text) {
    const words = hyphenCollapsed.toLowerCase().split(/[^a-z0-9]+/);
    for (const w of words) {
      if (w.length >= 3) result.add(w);
    }
  }

  // 2. Leetspeak normalization:
  // Use lookaround supporting line-start (^), line-end ($), and digits (0-9) to catch
  // variants like 0akley, Gucc1, and repeated evasion digits like G00cci.
  const normalizeLeetspeak = (input: string, collapseRepeatedDigits = false) => {
    const q = collapseRepeatedDigits ? '+' : '';
    return input
      .replace(/@+/g, 'a')
      .replace(/\$+/g, 's')
      .replace(/!+/g, 'i')
      .replace(new RegExp(`(?<=^|[a-zA-Z0-9\\s\\-_])0${q}(?=$|[a-zA-Z0-9\\s\\-_])`, 'g'), 'o')
      .replace(new RegExp(`(?<=^|[a-zA-Z0-9\\s\\-_])1${q}(?=$|[a-zA-Z0-9\\s\\-_])`, 'g'), 'i')
      .replace(new RegExp(`(?<=^|[a-zA-Z0-9\\s\\-_])3${q}(?=$|[a-zA-Z0-9\\s\\-_])`, 'g'), 'e')
      .replace(new RegExp(`(?<=^|[a-zA-Z0-9\\s\\-_])4${q}(?=$|[a-zA-Z0-9\\s\\-_])`, 'g'), 'a')
      .replace(new RegExp(`(?<=^|[a-zA-Z0-9\\s\\-_])5${q}(?=$|[a-zA-Z0-9\\s\\-_])`, 'g'), 's');
  };

  const deobText = normalizeLeetspeak(text, false);
  const deobCollapsed = normalizeLeetspeak(text, true);

  for (const t of [deobText, deobCollapsed]) {
    for (const w of t.split(/[\s\-_,]+/)) {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean.length >= 3 && /^[a-z]+$/.test(clean)) {
        result.add(clean);
        // Anti-evasion: strip common single-letter noise prefixes (e.g., "xgucci" -> "gucci", "vdisney" -> "disney")
        if (clean.length >= 5 && (clean.startsWith('x') || clean.startsWith('v') || clean.startsWith('z') || clean.startsWith('e'))) {
          result.add(clean.slice(1));
        }
      }
    }
  }

  // 3. Spaced-out single letter sequences
  for (const t of [text, deobText, deobCollapsed]) {
    const spaced = t.match(/\b([A-Za-z0-9][\s\-_.]){2,}[A-Za-z0-9]\b/g);
    if (spaced) {
      for (const m of spaced) {
        const collapsed = m.replace(/[\s\-_.]/g, '').toLowerCase();
        if (collapsed.length >= 3 && /^[a-z]+$/.test(collapsed)) {
          result.add(collapsed);
        }
      }
    }
  }

  return Array.from(result);
}

/**
 * Tokenize a title string into words, 2-grams and 3-grams.
 * Preserves multilingual characters (Unicode letters) and normalizes accents and hyphenated variants.
 */
export function generateNGrams(text: string): string[] {
  const capped = (text || '').slice(0, 500);

  // Insert whitespace between Latin/Number and CJK ideographs to ensure accurate tokenization for mixed titles
  const separated = capped
    .replace(/([\p{Script=Latin}\p{N}])([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])/gu, '$1 $2')
    .replace(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}])([\p{Script=Latin}\p{N}])/gu, '$1 $2');

  // Clean punctuation and normalize whitespace while preserving multilingual letters (\p{L})
  const sanitized = separated
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Also build an apostrophe-stripped stream (e.g. "victoria's secret" -> "victorias secret")
  const strippedApostrophes = separated
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Create word lists: both hyphen-split, original tokens, and apostrophe-stripped tokens
  const words = sanitized.split(' ').filter(Boolean);
  const unhyphenatedWords = sanitized.replace(/-/g, ' ').split(' ').filter(Boolean);
  const strippedWords = strippedApostrophes.replace(/-/g, ' ').split(' ').filter(Boolean);
  const ngrams = new Set<string>();

  // 1-grams (individual tokens) - add original, accent-stripped, and apostrophe-stripped tokens
  for (const word of [...words, ...unhyphenatedWords, ...strippedWords]) {
    if (word.length > 1) {
      ngrams.add(word);
      const unaccented = stripAccents(word);
      if (unaccented !== word) {
        ngrams.add(unaccented);
      }
    }
  }

  // 2-grams (two-word phrases) from both unhyphenated and stripped streams
  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 1; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]}`);
      const unaccented = `${stripAccents(stream[i])} ${stripAccents(stream[i + 1])}`;
      ngrams.add(unaccented);
    }
  }

  // 3-grams (three-word phrases) from both streams
  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 2; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]} ${stream[i + 2]}`);
      const unaccented = `${stripAccents(stream[i])} ${stripAccents(stream[i + 1])} ${stripAccents(stream[i + 2])}`;
      ngrams.add(unaccented);
    }
  }

  // 4-grams (four-word phrases) from both streams
  for (const stream of [unhyphenatedWords, strippedWords]) {
    for (let i = 0; i < stream.length - 3; i++) {
      ngrams.add(`${stream[i]} ${stream[i + 1]} ${stream[i + 2]} ${stream[i + 3]}`);
      const unaccented = `${stripAccents(stream[i])} ${stripAccents(stream[i + 1])} ${stripAccents(stream[i + 2])} ${stripAccents(stream[i + 3])}`;
      ngrams.add(unaccented);
    }
  }

  // Anti-evasion: add de-obfuscated and hyphen-collapsed tokens
  for (const deobToken of extractDeobfuscatedTokens(text)) {
    ngrams.add(deobToken);
  }

  // Extract CJK 2-4 character segments for Chinese/Japanese brand alias matching without spaces
  const cjkMatches = sanitized.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu);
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

/**
 * High-performance pre-indexed data structures for instant O(1) trademark evaluation.
 * Eliminates dynamic regular expression compilation and unbounded O(N*M) nested loops,
 * keeping execution under 1ms to strictly comply with Cloudflare Workers 10ms CPU limits.
 */
interface IndexedTarget {
  entry: TrademarkEntry;
  target: string;
  normalizedTarget: string;
}

const EXACT_TARGETS_MAP = new Map<string, IndexedTarget[]>();
const LONG_TARGET_REGEXES: { regex: RegExp; entry: TrademarkEntry; target: string; normalizedTarget: string }[] = [];
const FUZZY_TARGET_BUCKETS = new Map<string, { target: string; entry: TrademarkEntry }[]>();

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

    // Index all normalized variations (original, unaccented, apostrophe variants)
    const variants = new Set<string>([norm]);
    if (unaccented !== norm) variants.add(unaccented);

    if (/['’]/.test(norm)) {
      variants.add(norm.replace(/['’]/g, ''));
      variants.add(norm.replace(/['’]/g, ' ').replace(/\s+/g, ' '));
      variants.add(norm.replace(/['’]s\b/g, ''));
    }

    for (const v of variants) {
      const words = v.split(/\s+/);
      if (words.length <= 4) {
        if (!EXACT_TARGETS_MAP.has(v)) EXACT_TARGETS_MAP.set(v, []);
        EXACT_TARGETS_MAP.get(v)!.push(rec);

        // Handle joined variants for hyphenated or spaced brands (e.g., 'pop-sockets' -> 'popsockets')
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

      // Fuzzy single-word targets length >= 4
      if (v.length >= 4 && !v.includes(' ') && !v.includes('-')) {
        const key = `${v.length}:${v[0]}`;
        if (!FUZZY_TARGET_BUCKETS.has(key)) FUZZY_TARGET_BUCKETS.set(key, []);
        FUZZY_TARGET_BUCKETS.get(key)!.push({ target: v, entry });
      }
    }
  }
}

/**
 * Validates whether a potential trademark match satisfies business context requirements,
 * eliminating false positives on common words (e.g. apple, stanley, beats, shark, ninja).
 */
function checkDisambiguation(
  entry: TrademarkEntry,
  target: string,
  normalizedTarget: string,
  normalizedTitle: string
): boolean {
  if (entry.term === 'Apple' && normalizedTarget === 'apple') {
    const isAppleTechContext =
      /\b(iphone|ipad|macbook|watch|airpods|airpod|magsafe|charger|charging|cable|case|cover|pro|max|phone|lightning|adapter|screen[\s-]protector|stylus|pencil|keyboard|battery|usb|type[\s-]c|earphone|earphones|earbud|earbuds|gadget|electronic|smart|device|ios|computer|laptop|desktop|mac|monitor|display|mouse|band|bands|strap|straps)\b/i.test(normalizedTitle);
    const isAppleFruitOrNonTechContext =
      /\b(fruit|fruits|produce|juice|cider|orchard|pie|salad|peeler|slicer|corer|kitchen|knife|grocery|snack|snacks|food|fresh|sweet|organic|tree|storage|closet|organizer|shelf|shelves|drawer|wardrobe|clothes|clothing|gardening|garden|rose|glove|gloves|plant|pruning|thorn|thorns|outdoor|furniture|home|decor|apparel)\b/i.test(normalizedTitle);
    if (!isAppleTechContext || isAppleFruitOrNonTechContext) {
      return false;
    }
  }

  if (entry.term === 'Beats' && normalizedTarget === 'beats') {
    const isBeatsAudioContext =
      /\b(headphone|headphones|earbud|earbuds|audio|wireless|earphone|earphones|sound|bluetooth|speaker|speakers|noise[\s-]cancelling|headset)\b/i.test(normalizedTitle);
    if (!isBeatsAudioContext) {
      return false;
    }
  }

  if ((entry.term === 'Stanley Cup' || entry.term === 'Stanley') && normalizedTarget === 'stanley') {
    const isStanleyDrinkwareContext =
      /\b(cup|cups|tumbler|tumblers|bottle|bottles|mug|mugs|quencher|quenchers|thermos|drinkware|iceflow|straw|straws|flask|flasks|insulated|vacuum|hydration|water[\s-]bottle|40oz|30oz|20oz)\b/i.test(normalizedTitle);
    if (!isStanleyDrinkwareContext) {
      return false;
    }
  }

  if (normalizedTarget === 'pink') {
    const isVsPinkContext =
      /\b(victoria'?s?[\s-]?secret|vs)\b/i.test(normalizedTitle);
    if (!isVsPinkContext) {
      return false;
    }
  }

  if (entry.term === 'Crocs') {
    const isCrocsFootwearContext =
      /\b(shoe|shoes|sandal|sandals|clog|clogs|footwear|slipper|slippers|slide|slides|eva|foam|hole|holes|jibbitz|strap|charms?)\b/i.test(normalizedTitle);
    if (!isCrocsFootwearContext) {
      return false;
    }
  }

  if (entry.term === 'Chanel') {
    const isChanelFashionContext =
      /\b(bag|bags|perfume|fragrance|luxury|fashion|quilted|handbag|purse|tote|wallet|dress|cosmetic|cosmetics|beauty|jewelry|earring|earrings|brooch)\b/i.test(normalizedTitle);
    if (!isChanelFashionContext) {
      return false;
    }
  }

  if (entry.term === 'Ninja' && normalizedTarget === 'ninja') {
    const isNinjaApplianceContext =
      /\b(air[\s-]?fryer|creami|blender|foodi|pot|cooker|grill|kitchen|toaster|coffee|oven|vacuum|appliance|smoothie|juicer|processor|airfryer)\b/i.test(normalizedTitle);
    const isNinjaCostumeOrToyContext =
      /\b(costume|halloween|sword|karate|warrior|toy|plush|cosplay|mask|party|dress[\s-]?up|outfit|martial[\s-]?arts|samurai)\b/i.test(normalizedTitle);
    if (!isNinjaApplianceContext || isNinjaCostumeOrToyContext) {
      return false;
    }
  }

  if (entry.term === 'Shark' && normalizedTarget === 'shark') {
    const isSharkApplianceContext =
      /\b(vacuum|vac|cordless|cleaner|cleaning|mop|steam|flexstyle|styler|hair[\s-]?dryer|robot|robotic|hydrovac|sweeper|filter|pet[\s-]?pro|navigator|rotator|apex|wandvac|stratos|vertex|lift[\s-]?away|appliance|purifier|blower)\b/i.test(normalizedTitle);
    const isSharkGeneralOrToyContext =
      /\b(slipper|slippers|slide|slides|shoe|shoes|clog|clogs|footwear|plush|toy|toys|doll|pillow|blanket|costume|pajama|pajamas|clothes|clothing|apparel|shirt|t[\s-]?shirt|hoodie|hat|cap|ocean|sea|fish|animal|marine|party|inflatable|bath[\s-]?toy)\b/i.test(normalizedTitle);
    if (!isSharkApplianceContext || isSharkGeneralOrToyContext) {
      return false;
    }
  }

  if (entry.term === 'Ray-Ban' && normalizedTarget.includes('aviator')) {
    const isRaybanAviatorContext =
      /\b(ray[\s-]?ban|rb\s?3025|rb3025|luxottica)\b/i.test(normalizedTitle);
    if (!isRaybanAviatorContext) {
      return false;
    }
  }

  return true;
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

  // Truncate to 500 chars to prevent CPU exhaustion on malformed inputs
  const safeTitle = productTitle.slice(0, 500);
  const normalizedTitle = safeTitle.toLowerCase().replace(/\s+/g, ' ').trim();
  const ngrams = generateNGrams(safeTitle);
  const deob = extractDeobfuscatedTokens(safeTitle);
  const allTokens = [...new Set([...ngrams, ...deob])];
  const matchesMap = new Map<string, DetectedTermMatch>();

  // 1. Instant O(1) Hash Map lookup for 1-3 word targets & de-obfuscated terms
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

  // 2. Precompiled regex match for long brand phrases (> 3 words)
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

  // 3. Fast indexed fuzzy match (only on single-word non-generic tokens >= 4 chars)
  for (const token of allTokens) {
    if (token.length >= 4 && !token.includes(' ') && !GENERIC_COMMERCE_WORDS.has(token)) {
      const len = token.length;
      const ch = token[0];
      const candidates = [
        ...(FUZZY_TARGET_BUCKETS.get(`${len}:${ch}`) || []),
        ...(FUZZY_TARGET_BUCKETS.get(`${len - 1}:${ch}`) || []),
        ...(FUZZY_TARGET_BUCKETS.get(`${len + 1}:${ch}`) || []),
      ];

      for (const cand of candidates) {
        if (matchesMap.has(cand.entry.term)) continue;

        const isLen4Plural = cand.target.length === 4 && token === cand.target + 's';
        let isHit = false;
        let sim = 1.0;

        if (isLen4Plural) {
          isHit = true;
          sim = 0.9;
        } else if (cand.target.length >= 5) {
          const dist = calculateLevenshteinDistance(token, cand.target);
          if (dist === 1) {
            isHit = true;
            sim = calculateSimilarity(token, cand.target);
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

  // Compute Risk Score and Level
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
      // Fuzzy matches
      const maxSim = Math.max(...detectedTerms.map((t) => t.similarity));
      if (hasExtreme && maxSim >= 0.80) {
        // High-similarity intentional typo targeting an EXTREME lawsuit risk brand (e.g. Disnny, Pokemom, Guci)
        riskScore = Math.min(95, Math.round(maxSim * 92));
        riskLevel = 'DANGER';
      } else {
        riskScore = Math.round(maxSim * 75);
        riskLevel = riskScore >= 70 ? 'DANGER' : 'WARNING';
      }
    }
  } else {
    riskScore = 5; // Clean baseline
    riskLevel = 'SAFE';
  }

  let summary = '';
  if (riskLevel === 'DANGER') {
    summary = `Critical IP infringement risk detected! Matched ${detectedTerms.length} registered trademark/patent entity. Listing this item carries immediate risk of PayPal/Stripe account freezing or federal court TRO lawsuit.`;
  } else if (riskLevel === 'WARNING') {
    summary = `Potential trademark similarity detected (${detectedTerms.length} near-match variant). Check whether your supplier has authorized rights before scaling ads.`;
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
