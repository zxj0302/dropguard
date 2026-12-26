import {
  TRADEMARK_BLACKLIST,
  type TrademarkEntry,
} from '../../../server/src/data/trademarkBlacklist';
import type { FaqItem } from '../lib/seo';

export interface VerifiedLawFirm {
  slug: 'gbc' | 'keith' | 'ams' | 'sullivan';
  queryToken: string;
  nameEn: string;
  nameZh: string;
  shortEn: string;
  shortZh: string;
  summaryEn: string;
  summaryZh: string;
}

export const VERIFIED_LAW_FIRMS: VerifiedLawFirm[] = [
  {
    slug: 'gbc',
    queryToken: 'GBC',
    nameEn: 'GBC (Cited in DropGuard Reference Dataset)',
    nameZh: 'GBC 律所（DropGuard 参考数据集引用）',
    shortEn: 'GBC',
    shortZh: 'GBC',
    summaryEn:
      'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite GBC TRO enforcement.',
    summaryZh:
      'DropGuard 已验证高危参考库中明确提及 GBC 律所 TRO 维权记录的品牌条目汇总。',
  },
  {
    slug: 'keith',
    queryToken: 'Keith',
    nameEn: 'Keith (Cited in DropGuard Reference Dataset)',
    nameZh: 'Keith 律所（DropGuard 参考数据集引用）',
    shortEn: 'Keith',
    shortZh: 'Keith',
    summaryEn:
      'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite Keith TRO filings.',
    summaryZh:
      'DropGuard 已验证高危参考库中明确提及 Keith 律所 TRO 维权记录的品牌条目汇总。',
  },
  {
    slug: 'ams',
    queryToken: 'AMS',
    nameEn: 'AMS (Cited in DropGuard Reference Dataset)',
    nameZh: 'AMS 律所（DropGuard 参考数据集引用）',
    shortEn: 'AMS',
    shortZh: 'AMS',
    summaryEn:
      'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite AMS TRO enforcement.',
    summaryZh:
      'DropGuard 已验证高危参考库中明确提及 AMS 律所 TRO 维权记录的品牌条目汇总。',
  },
  {
    slug: 'sullivan',
    queryToken: 'Sullivan',
    nameEn: 'Sullivan (Cited in DropGuard Reference Dataset)',
    nameZh: 'Sullivan 律所（DropGuard 参考数据集引用）',
    shortEn: 'Sullivan',
    shortZh: 'Sullivan',
    summaryEn:
      'Brand entries in DropGuard’s verified blacklist dataset whose notes explicitly cite Sullivan & Worcester TRO enforcement.',
    summaryZh:
      'DropGuard 已验证高危参考库中明确提及 Sullivan & Worcester 律所 TRO 维权记录的品牌条目汇总。',
  },
];

export function getFirmMatches(queryToken: string): TrademarkEntry[] {
  const re = new RegExp(`\\b${queryToken}\\b`, 'i');
  return TRADEMARK_BLACKLIST.filter((entry) => re.test(entry.description || ''));
}

export function getLawFirmFaqs(firm: VerifiedLawFirm, lang: 'en' | 'zh'): FaqItem[] {
  if (lang === 'zh') {
    return [
      {
        q: `这里列出的品牌是 ${firm.shortZh} 代理的全部案件吗？`,
        a: '不是。列表仅反映 DropGuard 参考数据集（trademarkBlacklist.ts）中描述字段明确引用该律所的品牌词条，并非完整的美国联邦法院诉讼案卷。',
      },
      {
        q: '什么是跨境电商常见的美国联邦 TRO（临时限制令）？',
        a: '在跨境电商维权场景中，权利人有时会在美国联邦地区法院申请针对多家在线店铺的临时限制令（TRO），平台或支付渠道接到法院通知后可能冻结相关账户资金或下架商品。',
      },
      {
        q: '本页是否提供法律代理或诉讼统计？',
        a: '不提供。DropGuard 不提供法律代理，也不编造案号、和解金额或胜诉率统计。如已收到法院文件，请咨询执业知识产权律师。',
      },
    ];
  }

  return [
    {
      q: `Is this an exhaustive list of every case involving ${firm.shortEn}?`,
      a: 'No. Listed brands come strictly from DropGuard’s verified reference dataset (trademarkBlacklist.ts) where that firm is cited, not an exhaustive U.S. federal court docket.',
    },
    {
      q: 'How do U.S. federal TRO filings affect e-commerce sellers in general?',
      a: 'Rights holders may seek temporary restraining orders (TROs) in U.S. federal court against allegedly infringing online listings, which can lead platforms or payment processors to pause payouts or remove listings pending court resolution.',
    },
    {
      q: 'Does DropGuard offer legal representation or docket analytics?',
      a: 'No. DropGuard offers automated pre-listing keyword screening for research purposes only. Not Legal Advice.',
    },
  ];
}
