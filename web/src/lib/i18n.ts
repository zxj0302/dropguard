import { DEFAULT_API_BASE, SITE_URL, SUPPORT_ISSUES_URL } from './constants';
import type { FaqItem } from './seo';

export type Lang = 'en' | 'zh';

export interface NavLinkItem {
  href: string;
  label: string;
  key: 'home' | 'trademark' | 'margin' | 'guides' | 'firms';
}

export function getNavLinks(lang: Lang): NavLinkItem[] {
  if (lang === 'zh') {
    return [
      { href: '/zh/', label: '概览', key: 'home' },
      { href: '/zh/trademark-checker/', label: '商标排查', key: 'trademark' },
      { href: '/zh/margin-calculator/', label: '利润计算器', key: 'margin' },
      { href: '/zh/guides/', label: '合规指南', key: 'guides' },
      { href: '/zh/tro-law-firms/', label: 'TRO 律所', key: 'firms' },
    ];
  }
  return [
    { href: '/', label: 'Overview', key: 'home' },
    { href: '/trademark-checker/', label: 'Trademark Checker', key: 'trademark' },
    { href: '/margin-calculator/', label: 'Margin Calculator', key: 'margin' },
    { href: '/guides/', label: 'Guides', key: 'guides' },
    { href: '/tro-law-firms/', label: 'TRO Law Firms', key: 'firms' },
  ];
}

export const SITE_COPY = {
  en: {
    brandName: 'DropGuard',
    switchLabel: '中文',
    switchAria: 'Switch language to Simplified Chinese',
    headerCta: 'Add to Chrome (Free)',
    mobileToggleAria: 'Toggle navigation menu',
    mobileBrandIndex: 'TRO Brand Index',
    mobilePrivacy: 'Privacy Policy',
    mobileTerms: 'Terms of Service',
    mobileSwitchPrompt: 'Language / 切换中文',
    footerTagline: 'Open-access trademark compliance & 1688 sourcing tools.',
    footerLinks: {
      trademark: 'Trademark Checker',
      margin: 'Margin Calculator',
      roas: 'Break-even ROAS Calculator',
      themeDetector: 'Shopify Theme Detector',
      brandIndex: 'Brand Index',
      guides: 'Guides',
      firms: 'TRO Law Firms',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      cws: 'Chrome Web Store',
      support: 'Support (GitHub Issues)',
    },
    notLegalAdviceLabel: 'Not Legal Advice:',
    notLegalAdviceBody:
      'DropGuard provides automated trademark keyword screening against 100,000+ USPTO and TRO reference records and estimated unit-economics benchmarks for research purposes only. Outputs do not constitute formal legal clearance or financial advice.',

    home: {
      metaTitle: 'DropGuard: Free Trademark & TRO Checker + 1688 Margin Tool',
      metaDesc:
        'Free trademark & TRO infringement checker for Amazon, Etsy, TikTok Shop & Shopify sellers, plus 1688 margin & CPA tools.',
      heroTitle: 'Screen trademark risk before you list.',
      heroSubtitle:
        'Check 100,000+ USPTO & TRO records and model 1688 margins in seconds. Free to use, no account required.',
      tabTrademark: 'Trademark & TRO Checker',
      tabMargin: '1688 Margin & CPA Calculator',
      stats: [
        { value: '100,000+', label: 'USPTO & TRO records' },
        { value: '19 Currencies', label: '18%–28% 1688 cost model' },
        { value: '65% CPA Cap', label: 'Conservative ad spend ceiling' },
        { value: '30+ Batch Scan', label: 'Included in Chrome Extension' },
      ],
      showcaseHeading: 'Built for fast pre-listing decisions.',
      showcaseSubtitle:
        'Check individual titles in the web workbench, or install the free Chrome extension (v1.0.7) to scan live Shopify storefronts as you browse.',
      showcaseItems: [
        {
          title: 'Legal IP Radar',
          body: 'Scores product titles from 0 to 100 against 100,000+ USPTO & TRO records with fuzzy spelling detection and category-aware disambiguation.',
          highlights: [
            'Catches single-letter typos, transpositions, and evasion variants',
            'Contextual filtering keeps everyday phrases like Apple Cider safe',
            'Surfaces rights holder, product category, and threat score',
          ],
          actionLabel: 'Open Trademark Checker',
          actionHref: '/trademark-checker/',
          isExternal: false,
          img: '/assets/ext-radar-en.png',
          alt: 'DropGuard v1.0.7 Legal IP Radar extension preview showing threat score and matched trademark owner',
        },
        {
          title: '1688 Supply Sourcing & Margin',
          body: 'Estimates 18%–28% ex-works factory cost brackets, packet shipping, gross profit margin, and 65% break-even CPA ceilings across 19 currencies.',
          highlights: [
            'Normalizes 19 store currencies to USD before cost & shipping floors',
            'Estimates 18%–28% factory cost plus $1.80–$4.80 packet air shipping',
            'One-click deep links to 1688, AliExpress, Taobao, and Google Lens',
          ],
          actionLabel: 'Open 1688 Margin Calculator',
          actionHref: '/margin-calculator/',
          isExternal: false,
          img: '/assets/ext-sourcing-en.png',
          alt: 'DropGuard v1.0.7 1688 Supply Sourcing preview showing factory cost and break-even CPA',
        },
        {
          title: 'Shopify Store Insights',
          body: 'Included free in the Chrome extension: detects active Shopify themes, store currency, and newest product drops with 1-click batch screening for 30+ listings.',
          highlights: [
            'Auto-detects active Shopify theme, catalog size, and currency',
            'Batch-screens 30+ product titles in one request',
            'Flags risky listings inline directly on collection pages',
          ],
          actionLabel: 'Install Free Chrome Extension',
          actionHref: '',
          isExternal: true,
          img: '/assets/ext-insights-en.png',
          alt: 'DropGuard v1.0.7 Shopify Store Insights preview showing theme detection and catalog batch scan',
        },
      ],
      videoTitle: '30-Second Walkthrough',
      videoDesc:
        'See how DropGuard flags fuzzy trademark risks, models 1688 margins, and batch-scans live Shopify catalogs.',
      videoPoster: '/assets/video-poster-en.png',
      videoPlayLabel: 'Play 30-second walkthrough',
      videoDuration: '0:30',
      videoExternalLabel: 'Open on YouTube',
      comparisonHeading: 'Web Workbench vs. Chrome Extension',
      comparisonSubtitle:
        'Both the web workbench and Chrome extension (v1.0.7) run in Free Mode with zero paywalls.',
      comparisonHeaders: ['Capability', 'Free Web Workbench', 'Free Chrome Extension (v1.0.7)'],
      comparisonRows: [
        [
          'Best for',
          'Quick single-title checks & shareable ?q= links on any device',
          'Live Shopify browsing, auto-filled prices & 30+ batch scans',
        ],
        [
          'USPTO & TRO screening',
          'Any marketplace title + shareable ?q= URLs',
          'Single item + 30+ Shopify catalog batch scan',
        ],
        [
          'Shopify storefront insights',
          'Manual title entry',
          'Auto-detects theme, currency & newest drops',
        ],
        [
          '1688 margin & break-even CPA',
          '19 currencies + 1-click Trademark Risk link',
          'Auto-fills store price, currency & Google Lens',
        ],
      ],
      libraryHeading: 'Compliance Reference Library',
      librarySubtitle:
        'Explore verified EXTREME-risk brand guides, dataset-cited TRO law firms, and marketplace pre-listing checklists.',
      libraryCards: [
        {
          icon: 'scale',
          countLabel: '4 Law Firms',
          title: 'TRO Law Firms',
          body: 'Reference pages for law firms explicitly cited in DropGuard’s dataset (GBC, Keith, AMS, Sullivan).',
          href: '/tro-law-firms/',
          cta: 'View TRO Law Firms',
        },
        {
          icon: 'book',
          countLabel: '10 Guides',
          title: 'Platform & Category Guides',
          body: 'Pre-listing checklists for Amazon, Etsy, TikTok Shop, and Shopify + 1688 sourcing across 5 risk categories.',
          href: '/guides/',
          cta: 'Explore Guides',
        },
        {
          icon: 'shield',
          countLabel: '200 Brands',
          title: 'EXTREME Risk Brand Index',
          body: 'Browse all 200 EXTREME-risk trademarks from DropGuard’s reference dataset with tracked aliases and live checks.',
          href: '/trademark/',
          cta: 'Browse Brand Index',
        },
      ],
      faqHeading: 'Frequently Asked Questions',
      faqSubtitle:
        'Quick answers on Free Mode access, fuzzy trademark matching, and 1688 margin formulas.',
      closingHeading: 'Screen every product as you browse.',
      closingSubtitle:
        'Install the free DropGuard Chrome extension (v1.0.7) to flag trademark risks, estimate 1688 margins, and batch-scan 30+ Shopify listings in one click.',
      closingCta: 'Add to Chrome (Free)',
      faqs: [
        {
          q: 'Is DropGuard free to use right now?',
          a: 'Yes. Both the web Trademark & TRO Checker, the 1688 Margin & Break-even CPA Calculator, and the Chrome Extension run in Free Mode with zero paywalls or credit card required.',
        },
        {
          q: 'Which platforms is DropGuard built for?',
          a: 'Cross-border sellers on Amazon, Etsy, TikTok Shop, Shopify, and 1688 sourcing workflows can use the web tools for any product title. The free Chrome Extension also adds Shopify Store Insights and 30+ catalog batch scanning as free bonuses.',
        },
        {
          q: 'How does the USPTO and Illinois TRO trademark check work?',
          a: 'DropGuard screens product titles against 100,000+ USPTO and TRO trademark records using anti-evasion decoding, Damerau-Levenshtein fuzzy matching, and contextual disambiguation. Results are research signals rather than formal legal advice.',
        },
        {
          q: 'How does DropGuard calculate break-even CPA across 19 currencies?',
          a: 'The calculator converts your retail price into USD, estimates 18%–28% ex-works factory cost plus $1.80–$4.80 packet shipping, computes gross profit, and sets a conservative break-even CPA cap at 65% of gross profit.',
        },
      ] satisfies FaqItem[],
    },

    trademarkTool: {
      metaTitle: 'Free USPTO Trademark Search: Infringement Tool | DropGuard',
      metaDesc:
        'Free USPTO trademark search and infringement checker. Screen product titles against 100,000+ USPTO and TRO records to check if a product is trademarked.',
      pageHeading: 'Free USPTO Trademark Search & Infringement Checker',
      pageSubtitle:
        'Check if a product is trademarked before listing on Amazon, Etsy, TikTok Shop, or Shopify. Screen product titles against 100,000+ USPTO and Illinois TRO records in seconds.',
      directAnswerHeading: 'How to check if a product is trademarked for free',
      directAnswerBody:
        'Paste your product title or brand keyword into the trademark infringement checker above. DropGuard screens 100,000+ USPTO and Illinois TRO reference records using Damerau-Levenshtein fuzzy matching and category context in seconds, with shareable ?q= scan links and no account required.',
      cardTitle: 'USPTO Trademark & TRO Checker',
      cardSubtitle: '100,000+ USPTO & TRO records',
      inputLabel: 'Product title or brand keywords',
      inputPlaceholder: 'e.g., Kucci Bag or Apple Watch Band Storage Organizer Case',
      submitLabel: 'Check Risk',
      scanningLabel: 'Scanning...',
      samplePrefix: 'Try sample:',
      samples: [
        { label: 'Kucci Bag', value: 'Kucci Bag' },
        {
          label: 'Apple Watch Case',
          value: 'Apple Watch Band Storage Organizer Case',
        },
        { label: 'Organic Apple Cider', value: 'Organic Fresh Apple Cider' },
      ],
      checkedTitlePrefix: 'Checked title: ',
      copyShare: 'Copy Share Link',
      copiedShare: 'Copied!',
      scoreLabel: 'Threat Score',
      riskLabels: {
        DANGER: 'High TRO / Trademark Risk',
        WARNING: 'Review Trademark Context',
        SAFE: 'No USPTO / TRO Match Found',
      },
      safeFallbackSummary:
        'No high-risk USPTO brand or Illinois TRO trademark hit detected in the product title. Verify packaging photos and domain copy separately.',
      offlineRateLimit:
        'Live API Rate-Limited (429) — Local EXTREME TRO Preview',
      offlineNetwork: 'Offline / API Unavailable — Local EXTREME TRO Preview',
      turnstileHeading: 'Complete Security Check to Scan',
      turnstileRetryMsg:
        'Cloudflare Turnstile verification expired or could not be verified. Please complete the check above and retry.',
      turnstileWaitMsg: (title: string) =>
        `Complete the Cloudflare security check above to run your scan for "${title}".`,
      errEmptyHeading: 'Enter a product title first',
      errEmpty: 'Paste a product title or brand keyword above, or click one of the sample titles to test.',
      errRateLimit: 'Daily Web Limit Reached',
      errGeneric: 'Check Could Not Complete',
      errNetwork:
        'Unable to reach the DropGuard API right now. Check your network connection or try the free Chrome Extension.',
      dangerCtaTitle: 'Checking 30+ SKUs one by one? Flag risks automatically as you browse',
      dangerCtaBody:
        'Stop copying product titles back and forth. Install the free DropGuard Chrome Extension (v1.0.7) to auto-badge high-risk trademarks and spelling variants directly on Shopify collection pages.',
      dangerCtaButton: 'Add Free Chrome Extension (v1.0.7)',
      footerPrompt: 'Scanning a full Shopify competitor store?',
      footerLink: 'Batch-scan 30+ items with free Chrome Extension',
      resultBarPrompt: 'Clean here — want automatic risk badges on 30+ Shopify listings without pasting titles?',
      resultBarLink: 'Add to Chrome (Free)',
      explainHeading: 'What does each risk level mean?',
      explainBody:
        'SAFE indicates no USPTO or TRO keyword match was found in the submitted title. WARNING signals a medium-risk or contextual match that requires inspecting packaging and brand imagery. DANGER indicates a direct or fuzzy match against a heavily enforced trademark or TRO target.',
      faqHeading: 'USPTO Trademark Search & Infringement FAQ',
      faqs: [
        {
          q: 'How to check if a product is trademarked before selling online?',
          a: 'Enter the full product title, brand name, and packaging keywords in the free USPTO trademark search tool above, then inspect both exact and fuzzy matches. For logos or product shapes not captured in text titles, verify image records directly on USPTO.gov before ordering inventory.',
        },
        {
          q: 'Why does DropGuard use fuzzy matching on trademark infringement checks?',
          a: 'Suppliers frequently alter brand names by one transposed letter or substitution such as Nkie or Kucci Bag. Damerau-Levenshtein matching catches adjacent transpositions and single-character typos without flagging unrelated everyday words.',
        },
        {
          q: 'How does contextual disambiguation avoid false positives?',
          a: 'Everyday words like Apple, Ring, 1989, or Toad can be harmless or protected depending on product category. DropGuard checks surrounding context so Vintage 1989 Poster and Organic Fresh Apple Cider stay SAFE while Apple Watch accessories trigger a warning.',
        },
        {
          q: 'How can I scan an entire Shopify store catalog at once?',
          a: 'Install the free DropGuard Chrome Extension, open any Shopify storefront, and click Batch Scan in Store Insights to screen 30+ listed product titles in one request.',
        },
      ] satisfies FaqItem[],
    },

    marginTool: {
      metaTitle: 'Shopify Profit Margin Calculator & 1688 Tool | DropGuard',
      metaDesc:
        'Free Shopify profit margin calculator and dropshipping profit tool. Estimate 1688 factory cost, shipping, gross margin, and CPA across 19 currencies.',
      pageHeading: 'Free Shopify Profit Margin & Dropshipping Calculator',
      pageSubtitle:
        'Model 1688 ex-works factory cost (18%–28% of retail), packet air shipping, gross profit percentage, and Meta/TikTok break-even CPA ceilings across 19 store currencies.',
      directAnswerHeading: 'How Shopify & dropshipping profit margins work',
      directAnswerBody:
        'Gross profit margin equals (Retail Price minus Factory Cost minus Shipping) divided by Retail Price. DropGuard normalizes 19 store currencies to USD before applying 18%–28% 1688 factory benchmarks and $1.80–$4.80 packet air shipping floors, then caps break-even ad CPA at 65% of gross profit.',
      cardTitle: 'Shopify Profit Margin & 1688 Calculator',
      cardSubtitle: '18%–28% factory benchmark',
      titleLabel: 'Product keyword or store title',
      titlePlaceholder: 'e.g., Wireless Magnetic Car Charger',
      priceLabel: 'Retail price',
      currencyLabel: 'Store currency (19)',
      presetPrefix: 'Presets:',
      presets: [
        { label: '$39.99 USD', title: 'Wireless Magnetic Car Charger', price: '39.99', currency: 'USD' },
        { label: '€49.00 EUR', title: 'Stainless Steel Insulated Tumbler', price: '49.00', currency: 'EUR' },
        { label: '¥5,980 JPY', title: 'Minimalist Ceramic Desk Lamp', price: '5980', currency: 'JPY' },
      ],
      metricCostLabel: '1688 Ex-Works Cost',
      metricCostSub: '18%–28% estimate',
      metricCpaLabel: 'Break-even CPA Cap',
      metricRoasSuffix: 'x ROAS floor',
      metricPureRoasLabel: 'Pure BE ROAS (1 / Margin):',
      metricProfitLabel: 'Est. Gross Profit',
      metricMarginSuffix: '% margin',
      metricShipLabel: 'Packet Shipping',
      metricShipSub: '24–48h dispatch est.',
      queryLabel: 'Query:',
      btn1688: '1688 Direct',
      btnAli: 'AliExpress',
      btnTaobao: 'Taobao',
      btnCheckTrademark: 'Check Trademark Risk for This Product',
      footerPrompt: 'Want auto-scraped Shopify prices & Google Lens lookup?',
      footerLink: 'Open on Shopify via free Extension',
      extensionHookTitle: 'Skip typing prices by hand on every product page',
      extensionHookBody:
        'Install the free DropGuard Chrome Extension (v1.0.7) to auto-read live Shopify prices in 19 currencies, compute 1688 margins & break-even ROAS on the spot, and launch Google Lens visual sourcing in one click.',
      extensionHookButton: 'Add to Chrome (Free)',
      roasCrossLinkPrompt: 'Want to model target ROAS and pure ad-spend break-even?',
      roasCrossLinkCta: 'Open Break-even ROAS Calculator',
      formulaHeading: 'Formula Breakdown',
      formulaHeaders: ['Metric', 'DropGuard Rule (USD-Normalized)'],
      formulaRows: [
        ['Ex-works factory cost', '18%–28% of retail price (with scaled low-ticket floors)'],
        ['Cross-border shipping', '30% of retail clamped between $1.80 and $4.80 USD equivalent'],
        [
          'Estimated gross profit',
          'Retail price minus midpoint factory cost and shipping (2-decimal parity)',
        ],
        ['Break-even CPA cap', '65% of gross profit (0 if gross profit is negative)'],
      ],
      faqHeading: 'Shopify Profit Margin Calculator FAQ',
      faqs: [
        {
          q: 'What is the profit margin for Shopify?',
          a: 'In Shopify dropshipping and DTC ecommerce, sellers typically target a 50% to 70% gross margin before ad spend so paid acquisition and payment fees still leave positive net margin. At $39.99 USD with $9.20 midpoint 1688 cost and $4.80 packet shipping, gross profit is $25.99 (65.0% gross margin).',
        },
        {
          q: 'Does 20% margin mean 20% profit?',
          a: 'Not always. A 20% gross margin means 20% of revenue remains after COGS and shipping—before ad spend, payment fees, and refunds. Margin also differs from markup: a 20% markup on cost equals only a 16.7% gross margin on retail price.',
        },
        {
          q: 'What is a 30% margin on $100?',
          a: 'A 30% gross margin on a $100 retail order equals $30 in gross profit, leaving $70 for product cost and shipping combined. If you allocate 65% of that $30 gross profit to ads, your conservative break-even CPA cap is $19.50.',
        },
        {
          q: 'Why does the calculator normalize non-USD prices and cap CPA at 65%?',
          a: 'Applying a fixed $1.80–$4.80 shipping floor directly to 5,980 JPY without FX conversion would distort margins. DropGuard converts 19 currencies to USD first, and reserves 35% of gross profit to cover payment fees, minor returns, and currency spread.',
        },
      ] satisfies FaqItem[],
    },

    roasTool: {
      metaTitle: 'Free Breakeven ROAS Calculator (Break-Even ROAS) | DropGuard',
      metaDesc:
        'Free break-even ROAS calculator for Shopify and dropshipping. Compute exact BE ROAS (1 / margin), 65% CPA cap, and 1688 unit economics in 19 currencies.',
      pageHeading: 'Free Break-Even ROAS Calculator (BE ROAS & CPA)',
      pageSubtitle:
        'Calculate your exact break-even ROAS (1 / Gross Margin %) and DropGuard’s conservative 65% gross-profit CPA floor across 19 currencies before launching Meta or TikTok ads.',
      directAnswerHeading: 'What is break-even ROAS and how do you calculate it?',
      directAnswerBody:
        'Break-even ROAS is the minimum Return on Ad Spend where ad revenue covers product cost, shipping, and ad spend with zero net profit: Break-even ROAS = 1 / Gross Margin %. For example, a 50% gross margin gives a 2.00x pure BE ROAS. DropGuard also computes a conservative 65% CPA ROAS floor to keep campaigns safe after fees and returns.',
      cardTitle: 'Break-Even ROAS & CPA Calculator',
      cardSubtitle: 'Pure BE ROAS + 65% CPA floor',
      formulaHeading: 'Break-Even ROAS Formula & 65% CPA Floor',
      formulaHeaders: ['Metric', 'Formula', 'When to Use'],
      formulaRows: [
        [
          'Pure Break-Even ROAS (BE ROAS)',
          '1 / Gross Margin % (or Retail Price / Gross Profit)',
          'Theoretical zero-profit ROAS threshold before payment fees and refunds',
        ],
        [
          '65% Gross Profit CPA Cap',
          '0.65 × Gross Profit',
          'Conservative ad acquisition ceiling reserving 35% buffer for fees & returns',
        ],
        [
          'DropGuard ROAS Floor',
          '1 / (0.65 × Gross Margin %)',
          'Conservative scaling ROAS floor shown in the calculator above',
        ],
      ],
      tableHeading: 'Gross Margin to Break-Even ROAS Reference Table',
      tableSubtitle:
        'Quickly convert common 20% to 70% ecommerce gross margins into pure break-even ROAS and conservative 65% CPA ROAS floors.',
      tableHeaders: [
        'Gross Margin %',
        'Pure Break-Even ROAS',
        '65% CPA ROAS Floor',
        'Max Ad Spend Share (65% Cap)',
      ],
      tableRows: [
        ['20%', '5.00x', '7.69x', '13.0% of revenue'],
        ['25%', '4.00x', '6.15x', '16.3% of revenue'],
        ['30%', '3.33x', '5.13x', '19.5% of revenue'],
        ['35%', '2.86x', '4.40x', '22.8% of revenue'],
        ['40%', '2.50x', '3.85x', '26.0% of revenue'],
        ['50%', '2.00x', '3.08x', '32.5% of revenue'],
        ['60%', '1.67x', '2.56x', '39.0% of revenue'],
        ['65%', '1.54x', '2.37x', '42.3% of revenue'],
        ['70%', '1.43x', '2.20x', '45.5% of revenue'],
      ],
      marginCrossLinkPrompt: 'Need full 1688 factory cost brackets and sourcing links?',
      marginCrossLinkCta: 'Open 1688 Margin Calculator',
      trademarkCrossLinkPrompt: 'Check brand & TRO risk before spending on ads:',
      trademarkCrossLinkCta: 'Open USPTO Trademark Checker',
      faqHeading: 'Break-Even ROAS Calculator FAQ',
      faqs: [
        {
          q: 'How do you calculate break-even ROAS?',
          a: 'Divide 1 by your gross profit margin percentage (expressed as a decimal), or divide Retail Price by Gross Profit per order. If a $40 product yields $20 in gross profit (50% margin), pure break-even ROAS is 1 / 0.50 = 2.00x.',
        },
        {
          q: 'What is a good break-even ROAS for dropshipping?',
          a: 'Most profitable Shopify and dropshipping products aim for a pure break-even ROAS below 2.00x (gross margin of 50% or higher). That gives Meta or TikTok campaigns room to stay profitable around 2.2x–3.0x delivered ROAS.',
        },
        {
          q: 'Why does DropGuard show both Pure BE ROAS and a 65% CPA ROAS floor?',
          a: 'Pure BE ROAS (1 / Margin) assumes zero refunds, zero payment processing fees, and zero FX spread. DropGuard’s 65% CPA floor reserves 35% of gross profit for real-world ecommerce friction so ad accounts do not over-spend.',
        },
        {
          q: 'Does this ROAS calculator work for EUR, GBP, JPY, and other currencies?',
          a: 'Yes. Select any of the 19 supported store currencies in the calculator above; DropGuard normalizes prices to USD for factory and shipping floors and computes exact 2-decimal local CPA and ROAS targets.',
        },
      ] satisfies FaqItem[],
    },

    privacy: {
      metaTitle: 'Privacy Policy | DropGuard',
      metaDesc:
        'How DropGuard handles product title checks, local device IDs, and Chrome extension permissions.',
      heading: 'Privacy Policy',
      updated: 'Last updated: December 26, 2026',
      sections: [
        {
          title: '1. Data We Process',
          body: `When you submit a product title to the Trademark & TRO Checker, DropGuard sends the submitted title string and an anonymous browser-generated device identifier (X-Device-Id, stored locally in localStorage or Chrome extension storage) to ${DEFAULT_API_BASE} for abuse prevention and rate limiting. The 1688 Margin Calculator runs locally inside your browser.`,
        },
        {
          title: '2. Chrome Extension Permissions',
          body: `Because independent Shopify stores operate on arbitrary custom domains, DropGuard's content script matches <all_urls> solely to detect Shopify storefront markers on the tab you are viewing. Network host permissions are narrowed to ${DEFAULT_API_BASE}/*. Store catalog reads (/products.json) run only when you open the extension drawer on a Shopify site.`,
        },
        {
          title: '3. Website Analytics & No Sale of Personal Data',
          body: `The DropGuard website (${SITE_URL}) uses Google Analytics 4 and Microsoft Clarity for aggregate traffic, usability, and performance analytics. The Chrome extension itself loads zero third-party analytics or ad trackers, and DropGuard never sells personal data or logs non-Shopify browsing history. If paid plans are enabled in a future release, checkout and billing are handled directly by Stripe.`,
        },
        {
          title: '4. Support & Privacy Requests',
          body: `For privacy questions, data inquiries, or bug reports, open an issue on our official repository: ${SUPPORT_ISSUES_URL}.`,
        },
      ],
    },

    terms: {
      metaTitle: 'Terms of Service | DropGuard',
      metaDesc:
        'Terms of service, Not Legal Advice disclaimer, and usage rules for DropGuard web and Chrome tools.',
      heading: 'Terms of Service',
      updated: 'Last updated: December 26, 2026',
      sections: [
        {
          title: '1. Not Legal or Financial Advice',
          body: 'DropGuard screens product titles against 100,000+ USPTO and TRO reference records and models estimated 1688 unit economics. All outputs are automated informational research aids and do not constitute legal advice, trademark clearance opinions, or guaranteed supplier quotes. Consult qualified IP counsel before relying on any trademark assessment.',
        },
        {
          title: '2. Free Access & Fair Rate Limits',
          body: `DropGuard currently operates in Free Mode without paywalls. Automated scraping, credential abuse, or excessive high-rate requests against ${DEFAULT_API_BASE} may be throttled (HTTP 429) or gated by Cloudflare Turnstile verification to keep the public service reliable.`,
        },
        {
          title: '3. Third-Party Sites',
          body: 'Sourcing links to 1688, AliExpress, Taobao, and Google Lens open third-party platforms governed by their own terms and pricing. DropGuard makes no warranty regarding third-party supplier reliability or shipping times.',
        },
        {
          title: '4. Contact',
          body: `Questions or abuse reports can be submitted via GitHub Issues at ${SUPPORT_ISSUES_URL}.`,
        },
      ],
    },

    notFound: {
      metaTitle: 'Page Not Found | DropGuard',
      metaDesc: 'The requested page could not be found on DropGuard.',
      code: 'HTTP 404',
      heading: 'Page Not Found',
      body: 'That URL does not exist on DropGuard. Jump back to one of our free tools below.',
      homeBtn: 'Home',
      checkerBtn: 'Trademark Checker',
      marginBtn: 'Margin Calculator',
    },
  },

  zh: {
    brandName: 'DropGuard',
    switchLabel: 'English',
    switchAria: 'Switch language to English',
    headerCta: '免费安装扩展',
    mobileToggleAria: '打开导航菜单',
    mobileBrandIndex: '高危商标库索引',
    mobilePrivacy: '隐私政策',
    mobileTerms: '服务条款',
    mobileSwitchPrompt: '切换语言 / English',
    footerTagline: '面向跨境卖家的免费商标排查与选品算账工具。',
    footerLinks: {
      trademark: '商标排查',
      margin: '利润计算器',
      roas: '保本 ROAS 计算器',
      themeDetector: 'Shopify 主题检测',
      brandIndex: '高危商标库',
      guides: '合规指南',
      firms: 'TRO 律所',
      privacy: '隐私政策',
      terms: '服务条款',
      cws: 'Chrome 应用商店',
      support: '问题反馈 (GitHub Issues)',
    },
    notLegalAdviceLabel: '非法律意见声明（Not Legal Advice）：',
    notLegalAdviceBody:
      'DropGuard 仅基于公开 USPTO 与 TRO 权利参考数据进行自动化关键词检索，并按经验参数估算 1688 成本与保本 CPA，所有结果仅供跨境选品研究参考，不构成正式法律检索结论或财务建议。',

    home: {
      metaTitle: 'DropGuard: 免费美国商标 TRO 侵权排查与 1688 利润计算器',
      metaDesc:
        '免费检索 10万+ USPTO 与 TRO 商标库，支持 Amazon/Etsy/TikTok/Shopify，附带 1688 利润与保本 CPA 测算。',
      heroTitle: '上架前，先排清商标与 TRO 风险',
      heroSubtitle:
        '实时检索 10 万+ USPTO 与 TRO 商标库，支持 19 种币种测算 1688 利润与保本 CPA，免费开放且无需登录。',
      tabTrademark: '商标与 TRO 排查',
      tabMargin: '1688 利润与 CPA 计算器',
      stats: [
        { value: '10 万+ 词条', label: 'USPTO 与美国 TRO 商标库' },
        { value: '19 种币种', label: '按美元基准折算工厂成本' },
        { value: '65% 保本线', label: '以单件毛利 65% 为 CPA 上限' },
        { value: '30+ 整店扫', label: 'Chrome 扩展免费支持批量查' },
      ],
      showcaseHeading: '把侵权核验与选品算账压缩到几秒内',
      showcaseSubtitle:
        '在网页工作台单次排查标题，或在逛独立站时用免费 Chrome 扩展（v1.0.7）自动抓价并一键批量扫店。',
      showcaseItems: [
        {
          title: 'IP 侵权雷达',
          body: '对照 10 万+ USPTO 与高危 TRO 记录给出 0–100 风险分，自动识别错拼绕过与类目语境，减少日常词汇误报。',
          highlights: [
            '识别单字母错拼、换位与常见防绕过变体词',
            '结合类目语境消歧，降低日常词条误报',
            '直接展示商标权利人、所属类目与风险指数',
          ],
          actionLabel: '打开商标排查工具',
          actionHref: '/zh/trademark-checker/',
          isExternal: false,
          img: '/assets/ext-radar-zh.png',
          alt: 'DropGuard v1.0.7 IP 侵权雷达扩展预览图，展示风险评分与命中商标权利人',
        },
        {
          title: '1688 货源与单位利润',
          body: '覆盖 19 种币种折算，自动估算 18%–28% 工厂出厂价、跨境小包运费、预估毛利率及 65% 保本广告 CPA 上限。',
          highlights: [
            '19 种外币自动先按美元折算，再套用成本与运费区间',
            '参考 18%–28% 工厂成本与 1.80–4.80 美元小包运费',
            '一键跳转 1688、速卖通、淘宝与 Google Lens 搜款',
          ],
          actionLabel: '打开 1688 利润计算器',
          actionHref: '/zh/margin-calculator/',
          isExternal: false,
          img: '/assets/ext-sourcing-zh.png',
          alt: 'DropGuard v1.0.7 1688 货源与利润计算预览图',
        },
        {
          title: 'Shopify 独立站透视',
          body: 'Chrome 扩展免费内置：自动识别独立站模板、结算币种与最新上架商品，支持一键批量扫描 30+ 商品侵权风险。',
          highlights: [
            '自动检测 Shopify 主题模板、在售数量与结算币种',
            '支持一键批量扫描 30+ 商品标题侵权风险',
            '浏览集合页时直接在商品卡片上标注风险标签',
          ],
          actionLabel: '免费安装 Chrome 扩展',
          actionHref: '',
          isExternal: true,
          img: '/assets/ext-insights-zh.png',
          alt: 'DropGuard v1.0.7 独立站洞察预览图，展示主题识别与批量扫描',
        },
      ],
      videoTitle: '30 秒功能演示',
      videoDesc: '快速了解 DropGuard 如何识别变体商标词、测算 1688 利润并批量扫描独立站目录。',
      videoPoster: '/assets/video-poster-zh.png',
      videoPlayLabel: '播放 30 秒演示视频',
      videoDuration: '0:30',
      videoExternalLabel: '前往 YouTube 观看',
      comparisonHeading: '网页工作台 vs. 免费 Chrome 扩展',
      comparisonSubtitle:
        '网页端与 Chrome 扩展（v1.0.7）当前均处于开放免费模式，零门槛使用。',
      comparisonHeaders: ['核心能力', '免费网页端', '免费 Chrome 扩展 (v1.0.7)'],
      comparisonRows: [
        [
          '适用场景',
          '任意设备随时粘贴标题单次排查与分享链接',
          '浏览 Shopify 独立站时自动抓价并一键批量扫店',
        ],
        [
          'USPTO & TRO 商标排查',
          '任意平台商品标题单次检索 + ?q= 分享链接',
          '单品即时排查 + 30+ 商品批量扫描',
        ],
        [
          '独立站选品洞察（附赠）',
          '手动输入标题核查',
          '自动识别 Shopify 主题、币种与最新上架商品',
        ],
        [
          '1688 利润与保本 CPA',
          '19 种币种利润算账 + 一键转跳商标核查',
          '自动读取商品标价与图片并打开 1688 / Google Lens',
        ],
      ],
      libraryHeading: '跨境合规参考资料库',
      librarySubtitle:
        '查看 EXTREME 级高危品牌索引、参考库引用的 TRO 律所名录与多平台合规自查清单。',
      libraryCards: [
        {
          icon: 'scale',
          countLabel: '4 家律所',
          title: 'TRO 律所名录',
          body: '汇总参考库中有明确引用的 TRO 律所（GBC、Keith、AMS、Sullivan）及关联品牌。',
          href: '/zh/tro-law-firms/',
          cta: '查看 TRO 律所',
        },
        {
          icon: 'book',
          countLabel: '10 篇指南',
          title: '平台与类目合规指南',
          body: '涵盖 Amazon、Etsy、TikTok Shop、Shopify 与 1688 选品清单及 5 大类目避坑解析。',
          href: '/zh/guides/',
          cta: '查看合规指南',
        },
        {
          icon: 'shield',
          countLabel: '200 个品牌',
          title: 'EXTREME 级高危商标库',
          body: '浏览 200 个 EXTREME 级高危商标、权利人与追踪别名，支持一键带入排查。',
          href: '/zh/trademark/',
          cta: '浏览高危商标库',
        },
      ],
      faqHeading: '常见问题解答',
      faqSubtitle:
        '关于免费模式、商标模糊比对机制与 1688 利润折算规则的常见说明。',
      closingHeading: '边逛竞品店，边排清侵权与利润账',
      closingSubtitle:
        '免费安装 DropGuard Chrome 扩展（v1.0.7），逛 Shopify 独立站时自动抓价、一键批量扫 30+ 商品并直达 1688 同款。',
      closingCta: '免费安装扩展',
      faqs: [
        {
          q: 'DropGuard 目前是否完全免费？',
          a: '是的。网页端商标排查、1688 利润与保本 CPA 计算器以及 Chrome 浏览器扩展目前均在免费模式（Free Mode）下开放使用，无需绑定信用卡。',
        },
        {
          q: '网页工具和 Chrome 扩展插件有什么区别？',
          a: '网页端适合在任何设备随时粘贴标题单次排查或计算利润；免费 Chrome 扩展则在独立站场景额外赠送一键店铺主题识别、30+ 商品批量侵权扫描，以及自动抓取售价和 Google Lens 搜图。',
        },
        {
          q: 'USPTO 与美国联邦 TRO 排查准确吗？',
          a: 'DropGuard 对照 10万+ USPTO 与高危 TRO 记录执行防绕过解码、Damerau-Levenshtein 模糊拼写比对及上下文消歧，例如放行 Organic Fresh Apple Cider 而拦截 Apple Watch 配件。排查结果仅供参考，不替代律师意见。',
        },
        {
          q: '1688 利润与保本 CPA 是如何估算的？',
          a: '工具支持 19 种货币换算至美元，按零售价的 18%–28% 估算 1688 出厂成本，结合 1.80–4.80 美元跨境小包运费算出预估毛利，并以毛利的 65% 作为广告保本 CPA 上限。',
        },
      ] satisfies FaqItem[],
    },

    trademarkTool: {
      metaTitle: '免费美国商标查询与 TRO 侵权风险排查工具 | DropGuard',
      metaDesc:
        '免费美国商标查询与 TRO 侵权检测工具，支持检索 10万+ USPTO 与美国 TRO 案件高危品牌库，通过模糊拼写匹配与 ?q= 链接快速自查侵权风险。',
      pageHeading: '免费美国商标查询与 TRO 侵权排查工具',
      pageSubtitle:
        '面向 Amazon、Etsy、TikTok Shop 与 Shopify 卖家的美国商标查询与 TRO 侵权检测工具：秒级检索 10 万+ USPTO 及美国 TRO 案件关联高危品牌库，支持 ?q= 参数直达排查。',
      directAnswerHeading: '如何免费做美国商标查询与 TRO 侵权自查',
      directAnswerBody:
        '在上方输入完整商品标题或品牌关键词即可发起检索。系统会对照 10 万+ USPTO 注册商标与美国 TRO 案件关联高危品牌库执行防绕过解码与模糊拼写匹配，并结合上下文语境降低日用词误报；所有排查结果供上架前研究参考。',
      cardTitle: '免费美国商标查询与 TRO 排查',
      cardSubtitle: '10万+ USPTO & TRO 商标库',
      inputLabel: '粘贴商品标题或品牌词',
      inputPlaceholder: '例如：Kucci Bag 或 Apple Watch Band Storage Organizer Case',
      submitLabel: '立即排查',
      scanningLabel: '排查中...',
      samplePrefix: '示例测试：',
      samples: [
        { label: 'Kucci Bag', value: 'Kucci Bag' },
        {
          label: 'Apple Watch 表带盒',
          value: 'Apple Watch Band Storage Organizer Case',
        },
        { label: '有机苹果醋 (Apple Cider)', value: 'Organic Fresh Apple Cider' },
      ],
      checkedTitlePrefix: '已排查标题：',
      copyShare: '复制分享链接',
      copiedShare: '已复制链接',
      scoreLabel: '风险评分',
      riskLabels: {
        DANGER: '高危商标与 TRO 侵权风险',
        WARNING: '存在关联商标，请核查商品语境',
        SAFE: '暂未匹配 USPTO / TRO 高危词',
      },
      safeFallbackSummary:
        '未在当前 10 万+ USPTO 与高危 TRO 词库中检出匹配词条。上架前仍建议单独核查产品外观、LOGO 图案及包装细节。',
      offlineRateLimit:
        '实时 API 限流（HTTP 429）— 已切换本地 EXTREME TRO 精选库预览',
      offlineNetwork: '网络离线或 API 不可达 — 已切换本地 EXTREME TRO 精选库预览',
      turnstileHeading: '请先完成 Cloudflare 安全验证',
      turnstileRetryMsg:
        '人机验证未通过或已过期，请完成上方的 Cloudflare Turnstile 验证后再提交检索。',
      turnstileWaitMsg: (title: string) =>
        `请先完成上方的 Cloudflare 安全验证，验证通过后将自动排查「${title}」。`,
      errEmptyHeading: '请先输入排查标题',
      errEmpty: '请在上方粘贴商品标题或品牌关键词，或直接点击下方示例词测试。',
      errRateLimit: '已达今日网页端免费限额',
      errGeneric: '未能完成本次检索',
      errNetwork: '当前无法连接 DropGuard 实时 API，请检查网络或使用 Chrome 扩展。',
      dangerCtaTitle: '30+ 款商品一条条复制粘贴太慢？逛店时自动整页标红',
      dangerCtaBody:
        '不用来回切网页手动查标题。安装免费 DropGuard Chrome 扩展（v1.0.7），打开 Shopify 集合页一键自动标出全部高危商标与近似变体。',
      dangerCtaButton: '免费安装 Chrome 扩展 (v1.0.7)',
      footerPrompt: '想直接扫描竞品独立站整店目录？',
      footerLink: '免费安装 Chrome 扩展一键批量扫 30+ 商品',
      resultBarPrompt: '当前标题未命中高危词 — 逛独立站时想免粘贴自动批量排雷 30+ 款商品？',
      resultBarLink: '免费安装扩展',
      explainHeading: '如何解读风险等级？',
      explainBody:
        'SAFE 表示未命中已知 USPTO 或 TRO 词库；WARNING 表示存在近似拼写或需要结合类目语境人工复核；DANGER 表示命中高危注册商标或活跃 TRO 品牌，建议立即核查授权链路后再上架。',
      faqHeading: '美国商标查询与 TRO 侵权常见问题',
      faqs: [
        {
          q: '上架前怎么查询产品有没有美国商标或 TRO 侵权风险？',
          a: '将完整英文商品标题、品牌词或包装描述粘贴到上方美国商标查询框即可排查精确匹配与近似变体；对于纯图形 LOGO 或产品外观专利，仍需前往 USPTO.gov 配合图像检索或委托知识产权律师核验。',
        },
        {
          q: '为什么支持模糊匹配与防绕过解码？',
          a: '部分供应链标题会通过换位或数字替代来规避检测（如 Nkie、Kucci Bag 或 P0kemon）。DropGuard 使用 Damerau-Levenshtein 与字符还原识别这类变体，同时避免误伤正常日用词。',
        },
        {
          q: '上下文消歧如何降低美国 TRO 案件排查的误报？',
          a: '像 Apple、Ring、1989、Toad 这类词在不同品类中含义不同。系统会结合周边词判定语境：例如 Organic Fresh Apple Cider、Vintage 1989 Poster、Garden Toad Ceramic Statue 会保持 SAFE，而 Apple Watch 配件或 Mario Toad 周边会触发提醒。',
        },
        {
          q: '如何一键批量排查 Shopify 独立站多个商品？',
          a: '安装免费 DropGuard Chrome 扩展后，在任意 Shopify 店铺页面点击 Batch Scan 即可一次性扫描 30+ 商品标题。',
        },
      ] satisfies FaqItem[],
    },

    marginTool: {
      metaTitle: '免费 Shopify 利润计算器与 1688 毛利 CPA 测算 | DropGuard',
      metaDesc:
        '免费 Shopify 利润计算器，支持 19 种币种换算，自动估算 1688 出厂成本、跨境小包运费、毛利率与保本 CPA 上限，一键排查商标风险。',
      pageHeading: '免费 Shopify 利润计算器（1688 成本与保本 CPA）',
      pageSubtitle:
        '支持 19 种独立站结算币种，按零售价自动估算 1688 出厂成本区间（18%–28%）、跨境小包运费、单件毛利率与 Meta/TikTok 保本广告出价上限。',
      directAnswerHeading: 'Shopify 与 1688 独立站毛利怎么计算',
      directAnswerBody:
        '单件毛利率等于（零售价 − 1688 出厂成本 − 跨境运费）/ 零售价 × 100%。DropGuard 先把 19 种外币按汇率折算为美元，套用 18%–28% 出厂价与 1.80–4.80 美元小包运费基准，再将保本广告 CPA 上限设为单件毛利的 65%。',
      cardTitle: 'Shopify 利润与 1688 CPA 计算器',
      cardSubtitle: '18%–28% 出厂价基准',
      titleLabel: '商品关键词或店铺标题',
      titlePlaceholder: '例如：Wireless Magnetic Car Charger',
      priceLabel: '零售标价',
      currencyLabel: '站点币种（19 种）',
      presetPrefix: '快捷预设：',
      presets: [
        { label: '$39.99 USD', title: 'Wireless Magnetic Car Charger', price: '39.99', currency: 'USD' },
        { label: '€49.00 EUR', title: 'Stainless Steel Insulated Tumbler', price: '49.00', currency: 'EUR' },
        { label: '¥5,980 JPY', title: 'Minimalist Ceramic Desk Lamp', price: '5980', currency: 'JPY' },
      ],
      metricCostLabel: '1688 预估出厂价',
      metricCostSub: '18%–28% 区间估算',
      metricCpaLabel: '广告保本 CPA 上限',
      metricRoasSuffix: 'x 保本 ROAS',
      metricPureRoasLabel: '纯保本 ROAS（1 / 毛利率）：',
      metricProfitLabel: '预估单件毛利',
      metricMarginSuffix: '% 毛利率',
      metricShipLabel: '跨境小包运费',
      metricShipSub: '24–48h 发货参考',
      queryLabel: '搜款关键词：',
      btn1688: '1688 同款',
      btnAli: '速卖通比价',
      btnTaobao: '淘宝搜款',
      btnCheckTrademark: '一键排查该商品商标 / TRO 风险',
      footerPrompt: '想自动抓取独立站售价与 Google Lens 搜图？',
      footerLink: '安装免费 Chrome 扩展一键提取',
      extensionHookTitle: '不用每款商品手动填售价算账',
      extensionHookBody:
        '安装免费 DropGuard Chrome 扩展（v1.0.7），逛 Shopify 独立站时自动读取 19 种币种标价、实时测算 1688 利润与保本 ROAS，并一键打开 Google Lens / 1688 找同款。',
      extensionHookButton: '免费安装 Chrome 扩展',
      roasCrossLinkPrompt: '想单独测算纯保本 ROAS 与各毛利率投产比门槛？',
      roasCrossLinkCta: '打开保本 ROAS 计算器',
      formulaHeading: '计算规则说明',
      formulaHeaders: ['指标', 'DropGuard 计算口径（美元基准折算）'],
      formulaRows: [
        ['1688 出厂成本', '零售价的 18%–28%（低客单按比例应用最低工费门槛）'],
        ['跨境小包运费', '零售价的 30%，区间限定在等值 $1.80 – $4.80 美元'],
        ['预估毛利', '零售价减去出厂成本均值与运费，全部币种保留两位小数'],
        ['保本 CPA 上限', '单件毛利的 65%（毛利为负时归零）'],
      ],
      faqHeading: 'Shopify 利润计算器常见问题',
      faqs: [
        {
          q: 'Shopify 独立站做到多少毛利率比较稳妥？',
          a: '跨境独立站投流品通常建议先测算到 50%–70% 左右的售前毛利率，以覆盖广告获客成本与支付通道费率。例如售价 $39.99 美元、出厂均价 $9.20 与小包运费 $4.80 时，单件毛利为 $25.99（毛利率 65.0%）。',
        },
        {
          q: '20% 的毛利率等于赚了 20% 吗？',
          a: '不完全一样。20% 毛利率表示扣除采购与运费后还剩 20% 营收毛利，尚未扣除广告费、收款手续费和退货损耗。此外，成本加价 20%（Markup）换算成售价毛利率只有约 16.7%。',
        },
        {
          q: '100 美元售价做到 30% 毛利率是什么概念？',
          a: '100 美元订单达到 30% 毛利率意味着采购加运费需控制在 70 美元以内，单件毛利为 30 美元。若按 DropGuard 毛利 65% 上限投放广告，保本广告 CPA 控制在 19.50 美元以内。',
        },
        {
          q: '为什么非美元售价要先折算美元，并将 CPA 上限设为毛利的 65%？',
          a: '如果直接对 5,980 日元套用 1.80–4.80 美元运费门槛会导致算账失真，因此必须先折算美元再换回本地币种。预留 35% 毛利缓冲则可用于对冲支付手续费、退换货和汇兑点差。',
        },
      ] satisfies FaqItem[],
    },

    roasTool: {
      metaTitle: '免费保本 ROAS 计算器（广告盈亏平衡与 CPA 测算）| DropGuard',
      metaDesc:
        '免费保本 ROAS 计算器，支持 19 种币种与 1688 成本建模。快速计算纯保本 ROAS（1 / 毛利率）与 65% 毛利保守广告 CPA 上限。',
      pageHeading: '免费保本 ROAS 计算器（广告盈亏平衡与 CPA）',
      pageSubtitle:
        '支持 19 种独立站结算币种，同时展示纯保本 ROAS（1 / 毛利率）与按 65% 毛利折算的保守广告 CPA 安全线，帮你在投 Meta 与 TikTok 广告前核准盈亏边界。',
      directAnswerHeading: '什么是保本 ROAS，广告盈亏平衡怎么算？',
      directAnswerBody:
        '保本 ROAS（Break-even ROAS）指广告销售额刚好抵消货值、运费与广告支出时的最低投产比，计算公式为：纯保本 ROAS = 1 / 毛利率。以 50% 毛利率为例，纯保本 ROAS 为 2.00x；考虑到收款费率与退货损耗，DropGuard 同时给出毛利 65% 对应的保守 ROAS 安全线。',
      cardTitle: '保本 ROAS 与 CPA 计算器',
      cardSubtitle: '纯保本 ROAS + 65% 保守安全线',
      formulaHeading: '保本 ROAS 公式与 65% 保守 CPA 安全线',
      formulaHeaders: ['指标名称', '计算公式', '实际用途'],
      formulaRows: [
        [
          '纯保本 ROAS（BE ROAS）',
          '1 / 毛利率（或 零售价 / 单件毛利）',
          '不计退货与收款手续费时的理论盈亏平衡阈值',
        ],
        [
          '65% 保守 CPA 上限',
          '单件毛利 × 65%',
          '预留 35% 毛利缓冲，避免账面持平但实际亏损',
        ],
        [
          'DropGuard 保守 ROAS 线',
          '1 / (0.65 × 毛利率)',
          '上方计算器输出的保守广告安全投产比底线',
        ],
      ],
      tableHeading: '常见毛利率与保本 ROAS 速查对照表',
      tableSubtitle:
        '对照 20% 到 70% 的常见独立站毛利率，查看纯保本 ROAS 与按 65% 毛利折算的保守 ROAS 下限。',
      tableHeaders: ['单件毛利率', '纯保本 ROAS', '保守 ROAS 下限（65% 上限）', '广告费占营收比上限'],
      tableRows: [
        ['20%', '5.00x', '7.69x', '营收的 13.0%'],
        ['25%', '4.00x', '6.15x', '营收的 16.3%'],
        ['30%', '3.33x', '5.13x', '营收的 19.5%'],
        ['35%', '2.86x', '4.40x', '营收的 22.8%'],
        ['40%', '2.50x', '3.85x', '营收的 26.0%'],
        ['50%', '2.00x', '3.08x', '营收的 32.5%'],
        ['60%', '1.67x', '2.56x', '营收的 39.0%'],
        ['65%', '1.54x', '2.37x', '营收的 42.3%'],
        ['70%', '1.43x', '2.20x', '营收的 45.5%'],
      ],
      marginCrossLinkPrompt: '需要查看 1688 出厂价估算与搜款比价入口？',
      marginCrossLinkCta: '打开 1688 利润计算器',
      trademarkCrossLinkPrompt: '投放广告前先自查产品标题是否侵权：',
      trademarkCrossLinkCta: '打开免费美国商标查询',
      faqHeading: '保本 ROAS 计算器常见问题',
      faqs: [
        {
          q: '如何根据产品毛利率快速算出保本 ROAS？',
          a: '用 1 除以毛利率小数即可得到纯保本 ROAS。例如售价 40 美元、扣除采购和运费后毛利 20 美元（毛利率 50%），纯保本 ROAS 就是 1 / 0.50 = 2.00x。',
        },
        {
          q: 'Shopify 独立站广告投产比做到多少能赚钱？',
          a: '这取决于毛利率。若纯保本 ROAS 能控制在 2.00x 以下（毛利率 50% 以上），广告账户在 2.3x–3.0x ROAS 区间通常更有放量余地。',
        },
        {
          q: '为什么计算器同时显示纯保本 ROAS 和 65% CPA 对应 ROAS？',
          a: '纯保本 ROAS 没有计入退款率、支付通道费和汇兑损耗。按毛利 65% 设定的保守 ROAS 线能帮你预留 35% 安全垫，避免跑量后回款亏损。',
        },
        {
          q: '支持欧元、英镑或日元站点测算保本 ROAS 吗？',
          a: '支持。在上方切换任意 19 种常用跨境币种，计算器会先按美元基准核算工厂成本与小包运费，再输出对应的当地币种保本 CPA 与 ROAS。',
        },
      ] satisfies FaqItem[],
    },

    privacy: {
      metaTitle: '隐私政策 | DropGuard',
      metaDesc:
        'DropGuard 如何处理商标排查标题、本地设备标识符以及 Chrome 浏览器扩展权限说明。',
      heading: '隐私政策',
      updated: '最后更新：2026 年 12 月 26 日',
      sections: [
        {
          title: '1. 处理的数据范围',
          body: `当您提交商品标题进行商标与 TRO 排查时，DropGuard 会将您输入的标题文本与保存在本地的匿名设备标识符（X-Device-Id）发送至 ${DEFAULT_API_BASE}，仅用于接口调用与限流防护。1688 利润计算器完全在本地浏览器运行。`,
        },
        {
          title: '2. Chrome 扩展权限说明',
          body: `由于独立站使用自定义域名，扩展内容脚本声明 <all_urls> 仅用于识别当前标签页是否为 Shopify 店铺；网络请求主机权限严格限定于 ${DEFAULT_API_BASE}/*。仅当您在 Shopify 页面打开抽屉面板时才会读取公开商品列表（/products.json）。`,
        },
        {
          title: '3. 网站分析与数据承诺',
          body: `DropGuard 官方网站（${SITE_URL}）接入 Google Analytics 4 与 Microsoft Clarity，用于统计匿名访问量、页面性能与功能使用趋势；Chrome 浏览器扩展本身不加载任何第三方统计或广告追踪脚本，也不出售个人数据或记录非 Shopify 网页的浏览历史。`,
        },
        {
          title: '4. 联系与反馈',
          body: `如有隐私问题或缺陷反馈，请通过 GitHub Issues 提交：${SUPPORT_ISSUES_URL}。`,
        },
      ],
    },

    terms: {
      metaTitle: '服务条款与免责声明 | DropGuard',
      metaDesc: 'DropGuard 服务条款、非法律意见声明以及公共 API 合理使用规范。',
      heading: '服务条款',
      updated: '最后更新：2026 年 12 月 26 日',
      sections: [
        {
          title: '1. 非法律与财务意见声明',
          body: 'DropGuard 依据 10万+ USPTO 与 TRO 参考数据库进行自动关键词检索，并按经验参数模拟 1688 成本与保本广告出价。所有输出结果仅作为自动化选品研究参考，不构成正式法律意见、商标可注册性结论或供应链报价承诺。',
        },
        {
          title: '2. 免费访问与合理限流',
          body: `DropGuard 当前处于开放免费模式。针对 ${DEFAULT_API_BASE} 的高频自动化抓取或异常请求可能会触发限流（HTTP 429）或 Cloudflare Turnstile 人机验证。`,
        },
        {
          title: '3. 第三方平台链接',
          body: '跳转至 1688、AliExpress、Taobao 或 Google Lens 的外部链接受第三方网站条款约束，DropGuard 不对第三方报价或履约时效承担担保责任。',
        },
        {
          title: '4. 联系方式',
          body: `如需反馈问题，请访问 GitHub Issues：${SUPPORT_ISSUES_URL}。`,
        },
      ],
    },

    notFound: {
      metaTitle: 'Page Not Found | DropGuard',
      metaDesc: 'The requested page could not be found on DropGuard.',
      code: 'HTTP 404',
      heading: 'Page Not Found',
      body: 'That URL does not exist on DropGuard. Jump back to one of our free tools below.',
      homeBtn: 'Home',
      checkerBtn: 'Trademark Checker',
      marginBtn: 'Margin Calculator',
    },
  },
} as const;
