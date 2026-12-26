import { EXTREME_TRADEMARKS } from '../data/extremeTrademarks.generated';
import { isTrademarkContextValid } from '../../../server/src/services/ipDisambiguation';

export interface FallbackDetectedTerm {
  term: string;
  matched_text: string;
  similarity: number;
  match_type: 'EXACT' | 'PHONETIC_OR_ALIAS';
  owner: string;
  category: string;
  lawsuit_risk: 'EXTREME';
  description: string;
}

export interface FallbackIpCheckResponse {
  risk_level: 'SAFE' | 'DANGER';
  risk_score: number;
  detected_terms: FallbackDetectedTerm[];
  summary: string;
  product_title_analyzed: string;
  is_offline_fallback: true;
  fallback_reason: 'network' | 'rate_limit';
}

const CJK_CHAR_RE = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchLocalTarget(
  normalizedTitle: string,
  strippedTitle: string,
  target: string
): boolean {
  const normTarget = String(target || '').toLowerCase().trim();
  if (!normTarget) return false;

  if (CJK_CHAR_RE.test(normTarget)) {
    return normalizedTitle.includes(normTarget);
  }

  const escaped = escapeRegExp(normTarget).replace(/[\s-]+/g, '[\\s-]+');
  const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
  if (re.test(normalizedTitle)) return true;

  const noAposTarget = normTarget.replace(/['’]/g, '');
  if (noAposTarget !== normTarget) {
    const escapedNoApos = escapeRegExp(noAposTarget).replace(/[\s-]+/g, '[\\s-]+');
    const reNoApos = new RegExp(`(?:^|[^a-z0-9])${escapedNoApos}(?:$|[^a-z0-9])`, 'i');
    if (reNoApos.test(strippedTitle)) return true;
  }

  return false;
}

export function runLocalTroFallback(
  title: string,
  reason: 'network' | 'rate_limit' = 'network',
  lang: 'en' | 'zh' = 'en'
): FallbackIpCheckResponse {
  const safeTitle = String(title || '').slice(0, 500);
  const normalizedTitle = safeTitle.toLowerCase().replace(/\s+/g, ' ').trim();
  const strippedTitle = normalizedTitle.replace(/['’]/g, '');
  const matches: FallbackDetectedTerm[] = [];

  for (const entry of EXTREME_TRADEMARKS) {
    if (!entry || !entry.term) continue;
    const targets = [entry.term, ...(Array.isArray(entry.aliases) ? entry.aliases : [])];

    for (const tgt of targets) {
      if (!matchLocalTarget(normalizedTitle, strippedTitle, tgt)) continue;
      if (
        !isTrademarkContextValid({
          term: entry.term,
          target: tgt,
          normalizedTitle,
        })
      ) {
        continue;
      }

      matches.push({
        term: entry.term,
        matched_text: tgt,
        similarity: 1.0,
        match_type: tgt === entry.term ? 'EXACT' : 'PHONETIC_OR_ALIAS',
        owner: entry.owner || '',
        category: entry.category || '',
        lawsuit_risk: 'EXTREME',
        description: entry.description || '',
      });
      break;
    }
  }

  const isZh = lang === 'zh';
  const riskLevel: 'SAFE' | 'DANGER' = matches.length > 0 ? 'DANGER' : 'SAFE';
  const riskScore = matches.length > 0 ? Math.min(100, 90 + matches.length * 3) : 5;

  const summary =
    matches.length > 0
      ? isZh
        ? `【本地离线预览】匹配到 ${matches.length} 个高危 EXTREME 品牌/TRO 权利词。完整 10 万+ USPTO 数据库与模糊拼写检测需恢复实时 API 连接后执行。`
        : `[Offline Local Preview] Matched ${matches.length} verified EXTREME TRO/trademark target(s). Reconnect to the live API for full 100,000+ USPTO D1 and fuzzy variant screening.`
      : isZh
        ? '【本地离线预览】未在精选高危 EXTREME TRO 词库中发现直接命中。完整 10 万+ USPTO 词库及模糊拼写变体检测需在线访问实时 API。'
        : '[Offline Local Preview] No direct hit found in the verified EXTREME TRO subset. Reconnect to the live API for full 100,000+ USPTO D1 and fuzzy variant screening.';

  return {
    risk_level: riskLevel,
    risk_score: riskScore,
    detected_terms: matches,
    summary,
    product_title_analyzed: safeTitle,
    is_offline_fallback: true,
    fallback_reason: reason,
  };
}
