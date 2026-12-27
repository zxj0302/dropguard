export interface ThemeDetectThemeInfo {
  name: string | null;
  id: string | null;
  theme_store_id: number | null;
  is_official_theme_store: boolean;
  role: string | null;
  confidence: 'high' | 'medium' | 'low';
}

export interface ThemeDetectResponse {
  status: 'detected' | 'not_shopify' | 'blocked' | 'unreachable';
  url: string;
  hostname: string;
  is_shopify: boolean;
  theme: ThemeDetectThemeInfo | null;
  currency: string | null;
  shop_domain: string | null;
  signals: string[];
  http_status: number | null;
  fallback_recommended: boolean;
  message: string;
}

export type TargetUrlValidationResult =
  | { ok: true; url: URL; hostname: string }
  | { ok: false; error: 'INVALID_URL' | 'UNSAFE_URL'; message: string };

export interface DetectThemeOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxBodyBytes?: number;
  maxRedirects?: number;
}

export type DetectThemeResult =
  | { ok: true; data: ThemeDetectResponse }
  | { ok: false; status: 400; error: 'UNSAFE_URL'; message: string };

const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_MAX_BODY_BYTES = 512 * 1024;
const DEFAULT_MAX_REDIRECTS = 3;

const BROWSER_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const INTERNAL_HOST_EXACT = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
]);

const INTERNAL_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.internal',
  '.localdomain',
  '.home.arpa',
  '.lan',
  '.corp',
  '.intranet',
];

const KNOWN_THEME_SLUGS: Array<{ slug: string; label: string }> = [
  { slug: 'dawn', label: 'Dawn' },
  { slug: 'impulse', label: 'Impulse' },
  { slug: 'prestige', label: 'Prestige' },
  { slug: 'motion', label: 'Motion' },
  { slug: 'sense', label: 'Sense' },
  { slug: 'craft', label: 'Craft' },
  { slug: 'refresh', label: 'Refresh' },
  { slug: 'studio', label: 'Studio' },
  { slug: 'horizon', label: 'Horizon' },
  { slug: 'shrine', label: 'Shrine' },
  { slug: 'ella', label: 'Ella' },
  { slug: 'debut', label: 'Debut' },
  { slug: 'brooklyn', label: 'Brooklyn' },
];

const BINARY_CONTENT_TYPE_PREFIXES = ['image/', 'video/', 'audio/'];
const BINARY_CONTENT_TYPES = new Set(['application/pdf', 'application/octet-stream']);

function hasControlOrWhitespace(value: string): boolean {
  return /[\u0000-\u001f\u007f\s]/.test(value);
}

function extractRawHostBeforeParsing(candidate: string): string {
  const afterScheme = candidate.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
  const authority = afterScheme.split(/[/?#]/, 1)[0] || '';
  const atIndex = authority.lastIndexOf('@');
  const hostPort = atIndex >= 0 ? authority.slice(atIndex + 1) : authority;
  if (hostPort.startsWith('[')) {
    const closeBracket = hostPort.indexOf(']');
    if (closeBracket >= 0) {
      return hostPort.slice(0, closeBracket + 1);
    }
    return hostPort;
  }
  const colonIdx = hostPort.indexOf(':');
  return colonIdx >= 0 ? hostPort.slice(0, colonIdx) : hostPort;
}

function isNonDottedQuadNumericHost(host: string): boolean {
  const clean = host.replace(/\.+$/, '').toLowerCase();
  if (!clean || clean.startsWith('[')) return false;
  if (/^\d+$/.test(clean)) return true;
  if (/^0x[0-9a-f]+$/.test(clean)) return true;
  const parts = clean.split('.');
  if (parts.length >= 2 && parts.length <= 4) {
    const allNumericSegments = parts.every(
      (part) => /^(?:0x[0-9a-f]+|0[0-7]*|[1-9]\d*)$/i.test(part)
    );
    if (allNumericSegments) {
      if (parts.length !== 4) return true;
      const hasOctalOrHex = parts.some(
        (part) => /^0x/i.test(part) || (part.length > 1 && part.startsWith('0'))
      );
      if (hasOctalOrHex) return true;
    }
  }
  return false;
}

function parseIpv4ToUint32(hostname: string): number | null {
  const match = hostname.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return null;
  const octets = [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  if (octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return (((octets[0] << 24) >>> 0) + (octets[1] << 16) + (octets[2] << 8) + octets[3]) >>> 0;
}

function isBlockedIpv4(ipNum: number): boolean {
  const b0 = (ipNum >>> 24) & 0xff;
  const b1 = (ipNum >>> 16) & 0xff;
  const b2 = (ipNum >>> 8) & 0xff;

  if (b0 === 0) return true; // 0.0.0.0/8
  if (b0 === 10) return true; // 10.0.0.0/8
  if (b0 === 100 && b1 >= 64 && b1 <= 127) return true; // 100.64.0.0/10
  if (b0 === 127) return true; // 127.0.0.0/8
  if (b0 === 169 && b1 === 254) return true; // 169.254.0.0/16
  if (b0 === 172 && b1 >= 16 && b1 <= 31) return true; // 172.16.0.0/12
  if (b0 === 192 && b1 === 0 && b2 === 0) return true; // 192.0.0.0/24
  if (b0 === 192 && b1 === 0 && b2 === 2) return true; // 192.0.2.0/24
  if (b0 === 192 && b1 === 168) return true; // 192.168.0.0/16
  if (b0 === 198 && (b1 === 18 || b1 === 19)) return true; // 198.18.0.0/15
  if (b0 === 198 && b1 === 51 && b2 === 100) return true; // 198.51.100.0/24
  if (b0 === 203 && b1 === 0 && b2 === 113) return true; // 203.0.113.0/24
  if (b0 >= 224) return true; // 224.0.0.0/4 multicast & 240.0.0.0/4 reserved/broadcast
  return false;
}

function parseIpv6Groups(rawBracketed: string): number[] | null {
  if (!rawBracketed.startsWith('[') || !rawBracketed.endsWith(']')) {
    return null;
  }
  const addr = rawBracketed.slice(1, -1).toLowerCase();
  if (!addr || addr.includes('%')) return null;

  const doubleColonParts = addr.split('::');
  if (doubleColonParts.length > 2) return null;

  const parseSegmentList = (segmentStr: string): number[] | null => {
    if (!segmentStr) return [];
    const tokens = segmentStr.split(':');
    const groups: number[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      if (!tok) return null;
      if (tok.includes('.')) {
        if (i !== tokens.length - 1) return null;
        const ipv4Num = parseIpv4ToUint32(tok);
        if (ipv4Num === null) return null;
        groups.push((ipv4Num >>> 16) & 0xffff, ipv4Num & 0xffff);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(tok)) return null;
        groups.push(parseInt(tok, 16));
      }
    }
    return groups;
  };

  if (doubleColonParts.length === 1) {
    const groups = parseSegmentList(doubleColonParts[0]);
    if (!groups || groups.length !== 8) return null;
    return groups;
  }

  const left = parseSegmentList(doubleColonParts[0]);
  const right = parseSegmentList(doubleColonParts[1]);
  if (!left || !right) return null;
  if (right.some((_, idx) => idx < right.length - 2) && doubleColonParts[0].includes('.')) {
    return null;
  }
  if (doubleColonParts[0].includes('.')) return null;
  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;
  return [...left, ...new Array<number>(missing).fill(0), ...right];
}

function isBlockedIpv6(groups: number[]): boolean {
  const [g0, g1, g2, g3, g4, g5, g6, g7] = groups;

  // ::/128 (unspecified) and ::1/128 (loopback)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0 && g6 === 0 && (g7 === 0 || g7 === 1)) {
    return true;
  }
  // ::ffff:0:0/96 (IPv4-mapped) and ::/96 (IPv4-compatible)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0 && (g5 === 0xffff || g5 === 0)) {
    return true;
  }
  // ::ffff:0:0:0/96 (RFC 2765 IPv4-translated)
  if (g0 === 0 && g1 === 0 && g2 === 0 && g3 === 0 && g4 === 0xffff && g5 === 0) {
    return true;
  }
  // 64:ff9b::/96 (NAT64)
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0 && g3 === 0 && g4 === 0 && g5 === 0) {
    return true;
  }
  // 64:ff9b:1::/48 (local-use NAT64)
  if (g0 === 0x0064 && g1 === 0xff9b && g2 === 0x0001) {
    return true;
  }
  // 2002::/16 (6to4)
  if (g0 === 0x2002) {
    return true;
  }
  // 2001::/32 (Teredo)
  if (g0 === 0x2001 && g1 === 0x0000) {
    return true;
  }
  // 100::/64 (discard-only)
  if (g0 === 0x0100 && g1 === 0 && g2 === 0 && g3 === 0) {
    return true;
  }
  // 2001:db8::/32 (documentation)
  if (g0 === 0x2001 && g1 === 0x0db8) {
    return true;
  }
  // fc00::/7 (ULA)
  if ((g0 & 0xfe00) === 0xfc00) {
    return true;
  }
  // fe80::/10 (link-local)
  if ((g0 & 0xffc0) === 0xfe80) {
    return true;
  }
  // ff00::/8 (multicast)
  if ((g0 & 0xff00) === 0xff00) {
    return true;
  }

  return false;
}

export function validateThemeTargetUrl(
  rawInput: string,
  options: { isRedirectTarget?: boolean } = {}
): TargetUrlValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'INVALID_URL',
      message: 'Storefront URL is required.',
    };
  }

  if (hasControlOrWhitespace(trimmed)) {
    return {
      ok: false,
      error: 'INVALID_URL',
      message: 'URL must not contain whitespace or control characters.',
    };
  }

  let candidate = trimmed;
  if (!options.isRedirectTarget) {
    const hasSchemeWithSlashes = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(candidate);
    const hasOpaqueScheme = /^(javascript|data|vbscript|file|ftp|gopher|blob|about|mailto):/i.test(candidate);
    if (!hasSchemeWithSlashes && !hasOpaqueScheme) {
      candidate = `https://${candidate}`;
    }
  }

  // Reject IPv6 zone IDs before WHATWG URL parsing throws
  const rawHost = extractRawHostBeforeParsing(candidate);
  if (rawHost.startsWith('[') && rawHost.includes('%')) {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'IPv6 zone identifiers are not allowed.',
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      ok: false,
      error: 'INVALID_URL',
      message: 'Please enter a valid storefront domain or URL (e.g. allbirds.com).',
    };
  }

  parsed.hash = '';

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'Only public HTTP and HTTPS storefront URLs are allowed.',
    };
  }

  if (parsed.username !== '' || parsed.password !== '') {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'Embedded credentials in URLs are not allowed.',
    };
  }

  const portValid =
    parsed.port === '' ||
    (parsed.protocol === 'http:' && parsed.port === '80') ||
    (parsed.protocol === 'https:' && parsed.port === '443');

  if (!portValid) {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'Non-standard ports are not allowed.',
    };
  }

  const normalizedHost = parsed.hostname.toLowerCase().replace(/\.+$/, '');
  if (!normalizedHost) {
    return {
      ok: false,
      error: 'INVALID_URL',
      message: 'URL must include a valid public hostname.',
    };
  }

  if (normalizedHost.startsWith('[')) {
    if (normalizedHost.includes('%')) {
      return {
        ok: false,
        error: 'UNSAFE_URL',
        message: 'IPv6 zone identifiers are not allowed.',
      };
    }
    const groups = parseIpv6Groups(normalizedHost);
    if (!groups) {
      return {
        ok: false,
        error: 'INVALID_URL',
        message: 'Malformed IPv6 host.',
      };
    }
    if (isBlockedIpv6(groups)) {
      return {
        ok: false,
        error: 'UNSAFE_URL',
        message: 'Target IPv6 address is in a blocked or private network range.',
      };
    }
    return { ok: true, url: parsed, hostname: normalizedHost };
  }

  if (isNonDottedQuadNumericHost(rawHost)) {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'Numeric or non-standard IP host representations are not allowed.',
    };
  }

  const ipv4Num = parseIpv4ToUint32(normalizedHost);
  if (ipv4Num !== null) {
    if (isBlockedIpv4(ipv4Num)) {
      return {
        ok: false,
        error: 'UNSAFE_URL',
        message: 'Target IP address is in a blocked or private network range.',
      };
    }
    return { ok: true, url: parsed, hostname: normalizedHost };
  }

  if (
    !normalizedHost.includes('.') ||
    INTERNAL_HOST_EXACT.has(normalizedHost) ||
    INTERNAL_HOST_SUFFIXES.some((suffix) => normalizedHost.endsWith(suffix))
  ) {
    return {
      ok: false,
      error: 'UNSAFE_URL',
      message: 'Single-label, localhost, and internal hostnames are not allowed.',
    };
  }

  return { ok: true, url: parsed, hostname: normalizedHost };
}

function isBinaryContentType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) return false;
  const mime = contentTypeHeader.split(';', 1)[0].trim().toLowerCase();
  if (!mime) return false;
  if (BINARY_CONTENT_TYPE_PREFIXES.some((prefix) => mime.startsWith(prefix))) {
    return true;
  }
  return BINARY_CONTENT_TYPES.has(mime);
}

async function readCappedText(res: Response, maxBytes: number): Promise<string> {
  if (!res.body) {
    const fullText = await res.text().catch(() => '');
    const encoder = new TextEncoder();
    const bytes = encoder.encode(fullText);
    if (bytes.length <= maxBytes) return fullText;
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes.subarray(0, maxBytes));
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  let reachedEof = false;

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();
      if (done) {
        reachedEof = true;
        break;
      }
      if (!value || value.byteLength === 0) continue;

      const remaining = maxBytes - totalBytes;
      if (value.byteLength > remaining) {
        chunks.push(value.subarray(0, remaining));
        totalBytes += remaining;
        break;
      }

      chunks.push(value);
      totalBytes += value.byteLength;
    }
    if (!reachedEof) {
      await reader.cancel().catch(() => {});
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8', { fatal: false }).decode(merged);
}

export function extractBalancedObjectLiteral(source: string, openBraceIndex: number): string | null {
  if (openBraceIndex < 0 || source[openBraceIndex] !== '{') return null;

  let depth = 0;
  let quoteChar: '"' | "'" | '`' | null = null;
  let escaped = false;

  for (let i = openBraceIndex; i < source.length; i++) {
    const ch = source[i];

    if (quoteChar !== null) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quoteChar) {
        quoteChar = null;
      }
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      quoteChar = ch;
      continue;
    }

    if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return source.slice(openBraceIndex, i + 1);
      }
    }
  }

  return null;
}

interface ParsedShopifyThemeObject {
  name: string | null;
  id: string | null;
  theme_store_id: number | null;
  role: string | null;
  schema_name: string | null;
}

function decodeJsQuotedString(
  source: string,
  quoteIndex: number
): { value: string; nextIndex: number } | null {
  const quote = source[quoteIndex];
  if (quote !== '"' && quote !== "'") return null;

  let out = '';
  for (let i = quoteIndex + 1; i < source.length; i++) {
    const ch = source[i];
    if (ch === quote) {
      return { value: out, nextIndex: i + 1 };
    }
    if (ch === '\\') {
      i += 1;
      if (i >= source.length) return null;
      const esc = source[i];
      if (esc === 'n') out += '\n';
      else if (esc === 'r') out += '\r';
      else if (esc === 't') out += '\t';
      else if (esc === 'b') out += '\b';
      else if (esc === 'f') out += '\f';
      else if (esc === 'v') out += '\v';
      else if (esc === '\\' || esc === '"' || esc === "'") out += esc;
      else if (esc === 'u' && /^[0-9a-fA-F]{4}/.test(source.slice(i + 1, i + 5))) {
        out += String.fromCharCode(parseInt(source.slice(i + 1, i + 5), 16));
        i += 4;
      } else if (esc === 'x' && /^[0-9a-fA-F]{2}/.test(source.slice(i + 1, i + 3))) {
        out += String.fromCharCode(parseInt(source.slice(i + 1, i + 3), 16));
        i += 2;
      } else {
        out += esc;
      }
      continue;
    }
    out += ch;
  }
  return null;
}

function skipWsAndComments(source: string, idx: number, endLimit: number): number {
  let i = idx;
  while (i < endLimit) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (ch === '/' && i + 1 < endLimit && source[i + 1] === '/') {
      const nl = source.indexOf('\n', i + 2);
      i = nl === -1 || nl >= endLimit ? endLimit : nl + 1;
      continue;
    }
    if (ch === '/' && i + 1 < endLimit && source[i + 1] === '*') {
      const endComment = source.indexOf('*/', i + 2);
      i = endComment === -1 || endComment + 2 > endLimit ? endLimit : endComment + 2;
      continue;
    }
    break;
  }
  return i;
}

function skipBalancedComposite(source: string, startIdx: number, endLimit: number): number {
  let depth = 0;
  let quoteChar: '"' | "'" | '`' | null = null;
  let escaped = false;

  for (let i = startIdx; i < endLimit; i++) {
    const ch = source[i];
    if (quoteChar !== null) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quoteChar) {
        quoteChar = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quoteChar = ch;
      continue;
    }
    if (ch === '/' && i + 1 < endLimit && source[i + 1] === '/') {
      const nl = source.indexOf('\n', i + 2);
      i = nl === -1 || nl >= endLimit ? endLimit - 1 : nl;
      continue;
    }
    if (ch === '/' && i + 1 < endLimit && source[i + 1] === '*') {
      const endComment = source.indexOf('*/', i + 2);
      i = endComment === -1 || endComment + 1 >= endLimit ? endLimit - 1 : endComment + 1;
      continue;
    }
    if (ch === '{' || ch === '[') {
      depth += 1;
    } else if (ch === '}' || ch === ']') {
      depth -= 1;
      if (depth === 0) {
        return i + 1;
      }
    }
  }
  return endLimit;
}

function skipToNextTopLevelEntry(source: string, startIdx: number, endLimit: number): number {
  let depth = 0;
  let quoteChar: '"' | "'" | '`' | null = null;
  let escaped = false;

  for (let i = startIdx; i < endLimit; i++) {
    const ch = source[i];
    if (quoteChar !== null) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === quoteChar) {
        quoteChar = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quoteChar = ch;
      continue;
    }
    if (ch === '{' || ch === '[') {
      depth += 1;
    } else if (ch === '}' || ch === ']') {
      if (depth > 0) depth -= 1;
    } else if (ch === ',' && depth === 0) {
      return i + 1;
    }
  }
  return endLimit;
}

function parseTopLevelJsObjectFields(rawObject: string): ParsedShopifyThemeObject | null {
  if (!rawObject.startsWith('{') || !rawObject.endsWith('}')) return null;

  const endLimit = rawObject.length - 1;
  const fields: Record<string, string> = {};
  let i = 1;

  while (i < endLimit) {
    i = skipWsAndComments(rawObject, i, endLimit);
    if (i >= endLimit) break;

    if (rawObject[i] === ',') {
      i += 1;
      continue;
    }

    let key = '';
    if (rawObject[i] === '"' || rawObject[i] === "'") {
      const parsedKey = decodeJsQuotedString(rawObject, i);
      if (!parsedKey) return null;
      key = parsedKey.value;
      i = parsedKey.nextIndex;
    } else if (/[a-zA-Z_$]/.test(rawObject[i])) {
      const start = i;
      while (i < endLimit && /[a-zA-Z0-9_$]/.test(rawObject[i])) {
        i += 1;
      }
      key = rawObject.slice(start, i);
    } else {
      i = skipToNextTopLevelEntry(rawObject, i, endLimit);
      continue;
    }

    i = skipWsAndComments(rawObject, i, endLimit);
    if (i >= endLimit || rawObject[i] !== ':') {
      i = skipToNextTopLevelEntry(rawObject, i, endLimit);
      continue;
    }
    i = skipWsAndComments(rawObject, i + 1, endLimit);
    if (i >= endLimit) break;

    if (rawObject[i] === '"' || rawObject[i] === "'") {
      const parsedVal = decodeJsQuotedString(rawObject, i);
      if (!parsedVal) return null;
      fields[key] = parsedVal.value;
      i = parsedVal.nextIndex;
    } else if (rawObject[i] === '{' || rawObject[i] === '[') {
      i = skipBalancedComposite(rawObject, i, endLimit);
    } else {
      const valStart = i;
      while (i < endLimit && rawObject[i] !== ',') {
        i += 1;
      }
      const primitive = rawObject.slice(valStart, i).trim();
      if (primitive) {
        fields[key] = primitive;
      }
    }

    i = skipWsAndComments(rawObject, i, endLimit);
    if (i < endLimit && rawObject[i] === ',') {
      i += 1;
    } else if (i < endLimit) {
      i = skipToNextTopLevelEntry(rawObject, i, endLimit);
    }
  }

  const rawName = fields.name?.trim() || null;
  const rawSchemaName = fields.schema_name?.trim() || null;
  const name = rawName || rawSchemaName;
  const id = fields.id && fields.id !== 'null' && fields.id !== 'undefined' ? fields.id.trim() : null;
  const themeStoreId =
    fields.theme_store_id && /^\d+$/.test(fields.theme_store_id.trim())
      ? Number(fields.theme_store_id.trim())
      : null;
  const role =
    fields.role && fields.role !== 'null' && fields.role !== 'undefined' ? fields.role.trim() : null;

  if (!name && !id && themeStoreId === null && !role) {
    return null;
  }

  return {
    name,
    id,
    theme_store_id: themeStoreId !== null && Number.isFinite(themeStoreId) ? themeStoreId : null,
    role,
    schema_name: rawSchemaName,
  };
}

function parseSingleShopifyThemeObject(rawObject: string): ParsedShopifyThemeObject | null {
  try {
    const parsed = JSON.parse(rawObject) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      const rawName = typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : null;
      const rawSchemaName =
        typeof parsed.schema_name === 'string' && parsed.schema_name.trim() ? parsed.schema_name.trim() : null;
      const id =
        typeof parsed.id === 'number' || typeof parsed.id === 'string'
          ? String(parsed.id).trim() || null
          : null;
      const rawStoreId =
        typeof parsed.theme_store_id === 'number'
          ? parsed.theme_store_id
          : typeof parsed.theme_store_id === 'string' && /^\d+$/.test(parsed.theme_store_id.trim())
            ? Number(parsed.theme_store_id.trim())
            : null;
      const role = typeof parsed.role === 'string' && parsed.role.trim() ? parsed.role.trim() : null;

      const name = rawName || rawSchemaName;
      const themeStoreId = rawStoreId !== null && Number.isFinite(rawStoreId) ? rawStoreId : null;
      if (!name && !id && themeStoreId === null && !role) {
        return null;
      }

      return {
        name,
        id,
        theme_store_id: themeStoreId,
        role,
        schema_name: rawSchemaName,
      };
    }
  } catch {
    // Fall back to top-level JS object literal parser for unquoted/single-quoted keys or trailing commas
  }

  return parseTopLevelJsObjectFields(rawObject);
}

function parseShopifyThemeFromHtml(html: string): ParsedShopifyThemeObject | null {
  const markerRegex = /Shopify\.theme\s*=\s*\{/g;
  let markerMatch: RegExpExecArray | null;
  let bestPartial: ParsedShopifyThemeObject | null = null;

  while ((markerMatch = markerRegex.exec(html)) !== null) {
    const openBraceIndex = markerMatch.index + markerMatch[0].length - 1;
    const rawObject = extractBalancedObjectLiteral(html, openBraceIndex);
    if (!rawObject) continue;

    const candidate = parseSingleShopifyThemeObject(rawObject);
    if (!candidate) continue;

    if (candidate.name) {
      return candidate;
    }
    if (!bestPartial) {
      bestPartial = candidate;
    }
  }

  return bestPartial;
}

function detectThemeFromAssetUrls(html: string): string | null {
  const assetRegex = /(?:href|src)\s*=\s*["']([^"']*(?:cdn\.shopify\.com|\/cdn\/shop\/t\/)[^"']*)["']/gi;
  let match: RegExpExecArray | null;
  while ((match = assetRegex.exec(html)) !== null) {
    const assetUrl = (match[1] || '').toLowerCase();
    for (const candidate of KNOWN_THEME_SLUGS) {
      if (assetUrl.includes(candidate.slug)) {
        return candidate.label;
      }
    }
  }
  return null;
}

function extractCurrencyFromHtml(html: string): string | null {
  const shopifyCurrencyMatch = html.match(/Shopify\.currency\s*=\s*\{[^}]*["']?active["']?\s*:\s*["']([A-Za-z]{3})["']/i);
  if (shopifyCurrencyMatch?.[1]) {
    return shopifyCurrencyMatch[1].toUpperCase();
  }

  const metaCurrencyMatch =
    html.match(/<meta[^>]+property=["'](?:og|product):price:currency["'][^>]+content=["']([A-Za-z]{3})["']/i) ||
    html.match(/<meta[^>]+content=["']([A-Za-z]{3})["'][^>]+property=["'](?:og|product):price:currency["']/i);
  if (metaCurrencyMatch?.[1]) {
    return metaCurrencyMatch[1].toUpperCase();
  }

  return null;
}

function extractShopDomainFromHtml(html: string): string | null {
  const match = html.match(/Shopify\.shop\s*=\s*["']([a-zA-Z0-9.-]+\.myshopify\.com)["']/i);
  return match?.[1] ? match[1].toLowerCase() : null;
}

function collectShopifySignals(headers: Headers, html: string): string[] {
  const signals = new Set<string>();
  if (headers.get('x-shopid')) signals.add('x-shopid');
  if (/Shopify\.theme\s*=/.test(html)) signals.add('Shopify.theme');
  if (/Shopify\.shop\s*=/.test(html)) signals.add('Shopify.shop');
  if (html.includes('cdn.shopify.com')) signals.add('cdn.shopify.com');
  if (html.includes('/cdn/shop/')) signals.add('/cdn/shop/');
  if (html.includes('shopify-section')) signals.add('shopify-section');
  if (html.includes('shopify-features')) signals.add('shopify-features');
  return Array.from(signals);
}

function isCloudflareChallengePage(headers: Headers, html: string, status: number): boolean {
  const cfMitigated = (headers.get('cf-mitigated') || '').toLowerCase();
  if (cfMitigated.includes('challenge')) return true;

  if (status === 403 || status === 429 || status === 503) {
    const lower = html.toLowerCase();
    if (
      lower.includes('just a moment...') ||
      lower.includes('cf-browser-verification') ||
      lower.includes('/cdn-cgi/challenge-platform/') ||
      lower.includes('attention required! | cloudflare')
    ) {
      return true;
    }
  }

  return false;
}

export async function detectShopifyTheme(
  initialUrl: URL,
  options: DetectThemeOptions = {}
): Promise<DetectThemeResult> {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES;
  const maxRedirects = options.maxRedirects ?? DEFAULT_MAX_REDIRECTS;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let currentUrl = initialUrl;
  let finalHostname = initialUrl.hostname.toLowerCase().replace(/\.+$/, '');
  let hops = 0;

  try {
    let res: Response | null = null;

    while (true) {
      res = await fetchImpl(currentUrl.toString(), {
        method: 'GET',
        redirect: 'manual',
        headers: {
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'User-Agent': BROWSER_USER_AGENT,
        },
        signal: controller.signal,
      });

      const isRedirectStatus =
        res.status === 301 ||
        res.status === 302 ||
        res.status === 303 ||
        res.status === 307 ||
        res.status === 308;

      if (!isRedirectStatus) {
        break;
      }

      const rawLocation = (res.headers.get('location') || '').trim();
      if (!rawLocation) {
        // 3xx without Location header: treat as non-redirect and inspect headers/body gracefully
        break;
      }

      await res.body?.cancel().catch(() => {});

      let resolvedLocation: URL;
      try {
        resolvedLocation = new URL(rawLocation, currentUrl);
      } catch {
        return {
          ok: true,
          data: {
            status: 'unreachable',
            url: currentUrl.toString(),
            hostname: finalHostname,
            is_shopify: false,
            theme: null,
            currency: null,
            shop_domain: null,
            signals: [],
            http_status: res.status,
            fallback_recommended: true,
            message: 'Storefront returned an invalid redirect location. Use the Chrome extension for live detection.',
          },
        };
      }

      const validatedRedirect = validateThemeTargetUrl(resolvedLocation.toString(), {
        isRedirectTarget: true,
      });
      if (!validatedRedirect.ok) {
        return {
          ok: false,
          status: 400,
          error: 'UNSAFE_URL',
          message: 'Redirect target is not a public HTTP/HTTPS storefront.',
        };
      }

      if (hops >= maxRedirects) {
        return {
          ok: true,
          data: {
            status: 'unreachable',
            url: currentUrl.toString(),
            hostname: finalHostname,
            is_shopify: false,
            theme: null,
            currency: null,
            shop_domain: null,
            signals: [],
            http_status: res.status,
            fallback_recommended: true,
            message: 'Storefront exceeded the maximum redirect limit. Use the Chrome extension on the live tab.',
          },
        };
      }

      currentUrl = validatedRedirect.url;
      finalHostname = validatedRedirect.hostname;
      hops += 1;
    }

    if (!res) {
      return {
        ok: true,
        data: {
          status: 'unreachable',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: false,
          theme: null,
          currency: null,
          shop_domain: null,
          signals: [],
          http_status: null,
          fallback_recommended: true,
          message: 'Unable to reach storefront. Use the Chrome extension for live client-side detection.',
        },
      };
    }

    if (isBinaryContentType(res.headers.get('content-type'))) {
      await res.body?.cancel().catch(() => {});
      return {
        ok: true,
        data: {
          status: 'not_shopify',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: false,
          theme: null,
          currency: null,
          shop_domain: null,
          signals: [],
          http_status: res.status,
          fallback_recommended: false,
          message: 'Target returned binary media or document content rather than a Shopify HTML storefront.',
        },
      };
    }

    const html = await readCappedText(res, maxBodyBytes);
    const signals = collectShopifySignals(res.headers, html);
    const parsedTheme = parseShopifyThemeFromHtml(html);
    const stylesheetTheme = !parsedTheme?.name ? detectThemeFromAssetUrls(html) : null;
    const currency = extractCurrencyFromHtml(html);
    const shopDomain = extractShopDomainFromHtml(html);

    const hasChallenge = isCloudflareChallengePage(res.headers, html, res.status);
    if (res.status === 403 || res.status === 429 || res.status >= 500 || (hasChallenge && !parsedTheme)) {
      return {
        ok: true,
        data: {
          status: 'blocked',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: signals.length > 0 || Boolean(shopDomain),
          theme: null,
          currency,
          shop_domain: shopDomain,
          signals,
          http_status: res.status,
          fallback_recommended: true,
          message:
            'Storefront blocked automated server inspection (bot protection or challenge page). Install the free DropGuard Chrome Extension to inspect the live browser tab.',
        },
      };
    }

    if (res.status >= 300 && res.status < 400 && signals.length === 0 && !parsedTheme) {
      return {
        ok: true,
        data: {
          status: 'unreachable',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: false,
          theme: null,
          currency: null,
          shop_domain: null,
          signals: [],
          http_status: res.status,
          fallback_recommended: true,
          message: 'Storefront returned an incomplete redirect response. Use the Chrome extension for live detection.',
        },
      };
    }

    const isShopify = signals.length > 0 || Boolean(parsedTheme) || Boolean(stylesheetTheme) || Boolean(shopDomain);
    if (!isShopify) {
      return {
        ok: true,
        data: {
          status: 'not_shopify',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: false,
          theme: null,
          currency,
          shop_domain: null,
          signals: [],
          http_status: res.status,
          fallback_recommended: false,
          message: 'No Shopify storefront markers were detected on this URL.',
        },
      };
    }

    if (parsedTheme && parsedTheme.name) {
      const isOfficial = parsedTheme.theme_store_id !== null && parsedTheme.theme_store_id > 0;
      return {
        ok: true,
        data: {
          status: 'detected',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: true,
          theme: {
            name: parsedTheme.name,
            id: parsedTheme.id,
            theme_store_id: parsedTheme.theme_store_id,
            is_official_theme_store: isOfficial,
            role: parsedTheme.role,
            confidence: 'high',
          },
          currency,
          shop_domain: shopDomain,
          signals,
          http_status: res.status,
          fallback_recommended: false,
          message: `Detected Shopify theme "${parsedTheme.name}".`,
        },
      };
    }

    if (stylesheetTheme) {
      return {
        ok: true,
        data: {
          status: 'detected',
          url: currentUrl.toString(),
          hostname: finalHostname,
          is_shopify: true,
          theme: {
            name: stylesheetTheme,
            id: parsedTheme?.id ?? null,
            theme_store_id: parsedTheme?.theme_store_id ?? null,
            is_official_theme_store: Boolean(parsedTheme?.theme_store_id && parsedTheme.theme_store_id > 0),
            role: parsedTheme?.role ?? null,
            confidence: 'medium',
          },
          currency,
          shop_domain: shopDomain,
          signals,
          http_status: res.status,
          fallback_recommended: false,
          message: `Detected Shopify storefront with likely theme "${stylesheetTheme}".`,
        },
      };
    }

    return {
      ok: true,
      data: {
        status: 'detected',
        url: currentUrl.toString(),
        hostname: finalHostname,
        is_shopify: true,
        theme: {
          name: null,
          id: parsedTheme?.id ?? null,
          theme_store_id: parsedTheme?.theme_store_id ?? null,
          is_official_theme_store: Boolean(parsedTheme?.theme_store_id && parsedTheme.theme_store_id > 0),
          role: parsedTheme?.role ?? null,
          confidence: 'low',
        },
        currency,
        shop_domain: shopDomain,
        signals,
        http_status: res.status,
        fallback_recommended: true,
        message:
          'Shopify storefront detected, but the theme metadata is obfuscated or headless. Use the free Chrome extension on the live tab for deeper inspection.',
      },
    };
  } catch {
    return {
      ok: true,
      data: {
        status: 'unreachable',
        url: currentUrl.toString(),
        hostname: finalHostname,
        is_shopify: false,
        theme: null,
        currency: null,
        shop_domain: null,
        signals: [],
        http_status: null,
        fallback_recommended: true,
        message: 'Storefront timed out or could not be reached. Use the Chrome extension for live client-side detection.',
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
