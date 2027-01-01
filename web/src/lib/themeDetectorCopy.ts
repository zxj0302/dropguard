import type { Lang } from './i18n';
import type { FaqItem } from './seo';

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

export interface ThemeDetectorExample {
  label: string;
  value: string;
}

export interface ThemeDetectorSection {
  heading: string;
  directAnswer: string;
  bullets: string[];
}

export interface ThemeDetectorCrossLink {
  title: string;
  description: string;
  href: string;
  cta: string;
}

export interface ThemeDetectorLocaleCopy {
  metaTitle: string;
  metaDesc: string;
  breadcrumbCurrent: string;
  pageHeading: string;
  pageSubtitle: string;
  cardTitle: string;
  cardSubtitle: string;
  inputLabel: string;
  inputPlaceholder: string;
  submitLabel: string;
  scanningLabel: string;
  clearLabel: string;
  examplePrefix: string;
  examples: ThemeDetectorExample[];
  scanningMessage: string;
  turnstileHeading: string;
  turnstileRetryMsg: string;
  turnstileWaitMsg: (url: string) => string;
  errEmptyHeading: string;
  errEmpty: string;
  errInvalidUrlHeading: string;
  errRateLimitHeading: string;
  errRateLimitMsg: string;
  errNetworkHeading: string;
  errNetworkMsg: string;
  errGenericHeading: string;
  statusTitles: {
    detected: string;
    not_shopify: string;
    blocked: string;
    unreachable: string;
  };
  themeNameFallback: string;
  officialThemeBadge: (id: number) => string;
  customThemeBadge: string;
  confidenceLabels: {
    high: string;
    medium: string;
    low: string;
  };
  fieldLabels: {
    themeId: string;
    themeStoreId: string;
    role: string;
    currency: string;
    shopDomain: string;
    storeHost: string;
    httpStatus: string;
    signals: string;
  };
  notAvailable: string;
  fallbackHeading: string;
  fallbackBody: string;
  fallbackButton: string;
  detectedCtaTitle: string;
  detectedCtaBody: string;
  detectedCtaButton: string;
  footerPrompt: string;
  footerLink: string;
  resultCrossLinks: {
    trademarkLabel: string;
    marginLabel: string;
  };
  sections: ThemeDetectorSection[];
  crossLinksHeading: string;
  crossLinksSubtitle: string;
  crossLinks: ThemeDetectorCrossLink[];
  disclaimerNotice: string;
  faqHeading: string;
  faqs: FaqItem[];
}

export const THEME_DETECTOR_COPY: Record<Lang, ThemeDetectorLocaleCopy> = {
  en: {
    metaTitle: 'Free Shopify Theme & Store Detector | DropGuard',
    metaDesc:
      'Free Shopify theme detector and store detector. Check Shopify.theme name, Theme Store ID, currency, and signals, or batch-scan 30+ items in Chrome.',
    breadcrumbCurrent: 'Shopify Theme Detector',
    pageHeading: 'Free Shopify Theme Detector',
    pageSubtitle:
      'Inspect any public Shopify storefront URL for its active theme name, official Theme Store ID, active currency, myshopify domain, and technical storefront signals.',
    cardTitle: 'Shopify Theme Detector',
    cardSubtitle: 'Public storefront inspection + Chrome fallback',
    inputLabel: 'Shopify storefront URL or domain',
    inputPlaceholder: 'e.g., gymshark.com or https://www.allbirds.com',
    submitLabel: 'Detect Theme',
    scanningLabel: 'Inspecting...',
    clearLabel: 'Clear URL',
    examplePrefix: 'Examples:',
    examples: [
      { label: 'gymshark.com', value: 'gymshark.com' },
      { label: 'allbirds.com', value: 'allbirds.com' },
      { label: 'colourpop.com', value: 'colourpop.com' },
    ],
    scanningMessage:
      'Fetching storefront HTML and inspecting Shopify.theme metadata...',
    turnstileHeading: 'Complete Security Check to Inspect',
    turnstileRetryMsg:
      'Cloudflare Turnstile verification expired or could not be verified. Complete the check above and retry.',
    turnstileWaitMsg: (url: string) =>
      `Complete the Cloudflare security check above to inspect "${url}".`,
    errEmptyHeading: 'Enter a storefront URL first',
    errEmpty:
      'Enter a public domain or URL (such as gymshark.com) or select one of the example stores below.',
    errInvalidUrlHeading: 'Invalid or restricted URL',
    errRateLimitHeading: 'Daily web limit reached',
    errRateLimitMsg:
      'The public web detector is temporarily rate-limited (HTTP 429). Install the free DropGuard Chrome Extension (v1.0.7) to detect themes directly inside your browser.',
    errNetworkHeading: 'Unable to reach detector API',
    errNetworkMsg:
      'Network connection failed or timed out while reaching the DropGuard API. You can still inspect live storefronts directly in the free Chrome Extension.',
    errGenericHeading: 'Inspection could not complete',
    statusTitles: {
      detected: 'Shopify Storefront Detected',
      not_shopify: 'No Shopify Storefront Signals Found',
      blocked: 'Storefront Blocked Server-Side Fetch',
      unreachable: 'Storefront Unreachable or Timed Out',
    },
    themeNameFallback: 'Shopify Store (Theme Name Hidden)',
    officialThemeBadge: (id: number) => `Official Theme Store #${id}`,
    customThemeBadge: 'Custom / Unlisted Theme',
    confidenceLabels: {
      high: 'High confidence',
      medium: 'Medium confidence',
      low: 'Low confidence',
    },
    fieldLabels: {
      themeId: 'Theme ID',
      themeStoreId: 'Theme Store ID',
      role: 'Theme Role',
      currency: 'Store Currency',
      shopDomain: 'Shop Domain',
      storeHost: 'Checked Host',
      httpStatus: 'HTTP Status',
      signals: 'Detected Signals',
    },
    notAvailable: 'Not exposed',
    fallbackHeading: 'Inspect live inside Chrome + batch-scan 30+ listings',
    fallbackBody:
      'Storefronts protected by bot walls or custom headless builds may hide Shopify.theme from server fetches. Install the free DropGuard Chrome Extension (v1.0.7) for live client-side detection, auto-filled 1688 margin math, and 30+ batch trademark screening.',
    fallbackButton: 'Install Free Chrome Extension (v1.0.7)',
    detectedCtaTitle: 'Inspecting more competitor stores? Detect themes live in Chrome',
    detectedCtaBody:
      'Install the free DropGuard Chrome Extension (v1.0.7) to automatically surface active Shopify themes, 30+ newest drops, 1688 factory margins, and trademark risks as you browse—even on Cloudflare-protected stores.',
    detectedCtaButton: 'Add to Chrome (Free)',
    footerPrompt: 'Want live client-side theme detection plus 30+ batch IP scanning?',
    footerLink: 'Add DropGuard Chrome Extension (Free)',
    resultCrossLinks: {
      trademarkLabel: 'Screen Brand / Title Risk',
      marginLabel: 'Calculate 1688 Margin',
    },
    sections: [
      {
        heading: 'How this free Shopify theme detector works',
        directAnswer:
          'When you submit a public HTTP or HTTPS store domain, DropGuard fetches the storefront homepage from our edge Worker, inspects HTTP headers and HTML within strict SSRF boundaries, and extracts Shopify.theme metadata, official theme_store_id markers, active currency, and cdn.shopify.com asset paths.',
        bullets: [
          'High-confidence detection parses Shopify.theme.name, id, theme_store_id, and role directly from inline script objects.',
          'Medium-confidence detection inspects /cdn/shop/t/ or cdn.shopify.com stylesheet paths for common themes such as Dawn, Impulse, Prestige, Motion, or Ella.',
          'Official themes include a numeric theme_store_id from the Shopify Theme Store, while custom or heavily modified builds show as Custom / Unlisted Theme.',
        ],
      },
      {
        heading: 'Client-side extension vs. server-side store detector',
        directAnswer:
          'Server-side URL checks work well for quick lookups from any device, while client-side Chrome extension detection reads the live browser DOM after Cloudflare or JavaScript challenges settle. Using the extension avoids false blocks on strict storefronts and unlocks product-level trademark and margin checks.',
        bullets: [
          'Use this web store detector to check single domains on desktop or mobile with zero setup.',
          'Switch to the free DropGuard Chrome Extension (v1.0.7) when a storefront returns HTTP 403/429, uses headless rendering, or hides theme markers.',
          'Inside the Chrome Extension, you can also batch-screen 30+ collection listings against 100,000+ USPTO and TRO records and open 1688 sourcing links.',
        ],
      },
    ],
    crossLinksHeading: 'Continue your product & store validation',
    crossLinksSubtitle:
      'Pair storefront inspection with pre-listing trademark checks and unit-economics math before launching ads.',
    crossLinks: [
      {
        title: 'Trademark & TRO Checker',
        description:
          'Screen product titles and brand terms against 100,000+ USPTO and Illinois TRO records.',
        href: '/trademark-checker/',
        cta: 'Open Trademark Checker',
      },
      {
        title: '1688 Margin & CPA Calculator',
        description:
          'Estimate 18%–28% factory costs, packet shipping, and 65% gross-profit CPA ceilings across 19 currencies.',
        href: '/margin-calculator/',
        cta: 'Open Margin Calculator',
      },
      {
        title: 'Break-even ROAS Calculator',
        description:
          'Convert gross profit margin into pure Break-even ROAS and conservative ad ROAS floors.',
        href: '/breakeven-roas-calculator/',
        cta: 'Open ROAS Calculator',
      },
    ],
    disclaimerNotice:
      'Not Legal Advice: Theme detection identifies public technical storefront markers only. Any follow-up trademark or TRO screening via DropGuard is automated informational research and does not constitute legal advice.',
    faqHeading: 'Shopify Theme Detector FAQ',
    faqs: [
      {
        q: 'How can I tell what Shopify theme a website is using?',
        a: 'Paste the store domain into this Shopify theme detector and click Detect Theme. DropGuard reads public Shopify.theme metadata, Theme Store IDs, and cdn.shopify.com stylesheet markers to identify official or custom themes.',
      },
      {
        q: 'Why does a Shopify store show as Custom / Unlisted Theme?',
        a: 'When merchants build a bespoke theme, use a third-party theme outside the Shopify Theme Store, or rename/strip theme_store_id from Shopify.theme, no official Theme Store ID is exposed, so the store is marked as a custom or unlisted build.',
      },
      {
        q: 'Why did the detector say a storefront blocked server-side fetch?',
        a: 'Some stores use Cloudflare Bot Fight Mode, geo-rules, or strict WAF policies that block datacenter HTTP requests with HTTP 403 or 429. Install the free DropGuard Chrome Extension (v1.0.7) to read Shopify.theme directly from your active browser tab.',
      },
      {
        q: 'Can this store detector check trademark risk or ad profitability too?',
        a: 'Yes. After checking a storefront, use the Trademark & TRO Checker to screen product titles against 100,000+ USPTO & TRO records, or open the Margin and Break-even ROAS Calculators to verify 1688 factory costs and ad spend limits.',
      },
    ],
  },

  zh: {
    metaTitle: '免费 Shopify 主题检测器 | 独立站模板查询工具 | DropGuard',
    metaDesc:
      '免费 Shopify 主题检测器与独立站模板查询工具，在线识别 Shopify.theme 名称、官方模板 ID、店铺币种与技术信号；支持跳转 Chrome 扩展实时探测与批量排雷。',
    breadcrumbCurrent: 'Shopify 主题检测器',
    pageHeading: '免费 Shopify 主题检测器与模板查询工具',
    pageSubtitle:
      '输入任意公开 Shopify 独立站域名，快速识别当前使用的模板名称、官方主题商店 ID、站点结算币种、myshopify 域名与技术信号。',
    cardTitle: 'Shopify 主题检测器',
    cardSubtitle: '公开网页实时解析 + Chrome 扩展兜底探测',
    inputLabel: 'Shopify 独立站域名或链接',
    inputPlaceholder: '例如：gymshark.com 或 https://www.allbirds.com',
    submitLabel: '检测主题',
    scanningLabel: '正在检测...',
    clearLabel: '清空链接',
    examplePrefix: '示例站点：',
    examples: [
      { label: 'gymshark.com', value: 'gymshark.com' },
      { label: 'allbirds.com', value: 'allbirds.com' },
      { label: 'colourpop.com', value: 'colourpop.com' },
    ],
    scanningMessage: '正在拉取独立站首页源码并解析 Shopify.theme 元数据...',
    turnstileHeading: '请先完成 Cloudflare 安全验证',
    turnstileRetryMsg:
      '人机验证未通过或已过期，请完成上方的 Cloudflare Turnstile 验证后再试。',
    turnstileWaitMsg: (url: string) =>
      `请先完成上方的 Cloudflare 安全验证，验证通过后将自动检测「${url}」。`,
    errEmptyHeading: '请先输入独立站域名或网址',
    errEmpty: '请输入公开域名或链接（例如 gymshark.com），或点击下方示例站点直接测试。',
    errInvalidUrlHeading: '网址格式无效或受限',
    errRateLimitHeading: '已达今日网页端限流上限',
    errRateLimitMsg:
      '当前网页端检测触发限流（HTTP 429）。可安装免费 DropGuard Chrome 扩展（v1.0.7），直接在本地浏览器实时识别独立站模板。',
    errNetworkHeading: '暂时无法连接检测 API',
    errNetworkMsg:
      '请求 DropGuard API 时网络中断或超时。您可以安装免费 Chrome 扩展，在当前浏览标签页直接查看店铺主题与商标风险。',
    errGenericHeading: '未能完成本次检测',
    statusTitles: {
      detected: '已识别为 Shopify 独立站',
      not_shopify: '未检出明显的 Shopify 站点特征',
      blocked: '目标站点拦截了服务端抓取',
      unreachable: '目标站点无法访问或响应超时',
    },
    themeNameFallback: 'Shopify 独立站（模板名称已隐藏）',
    officialThemeBadge: (id: number) => `官方主题商店 #${id}`,
    customThemeBadge: '定制 / 非官方商店模板',
    confidenceLabels: {
      high: '高置信度',
      medium: '中等置信度',
      low: '低置信度',
    },
    fieldLabels: {
      themeId: '主题 ID',
      themeStoreId: '主题商店 ID',
      role: '模板角色',
      currency: '站点币种',
      shopDomain: '店铺域名',
      storeHost: '检测主机',
      httpStatus: 'HTTP 状态码',
      signals: '识别到的技术信号',
    },
    notAvailable: '未公开暴露',
    fallbackHeading: '改用 Chrome 扩展实时读取，并免费批量扫 30+ 商品',
    fallbackBody:
      '开启了人机防火墙或采用无头架构的独立站会屏蔽服务器抓取，或隐藏 Shopify.theme 变量。安装免费 DropGuard Chrome 扩展（v1.0.7），可在真实浏览器中实时识别主题、自动抓取售价算 1688 利润，并一键批量排查 30+ 商品商标风险。',
    fallbackButton: '免费安装 Chrome 扩展 (v1.0.7)',
    detectedCtaTitle: '经常拆解竞品独立站？逛店时自动显示主题与选品数据',
    detectedCtaBody:
      '安装免费 DropGuard Chrome 扩展（v1.0.7），打开任意 Shopify 店铺自动读取主题模板、30+ 最新上架款、1688 利润空间与全店商标排雷，遇到 Cloudflare 防护也能直接识别。',
    detectedCtaButton: '免费安装 Chrome 扩展',
    footerPrompt: '需要浏览器内实时主题识别与 30+ 商品一键商标排雷？',
    footerLink: '安装免费 DropGuard Chrome 扩展',
    resultCrossLinks: {
      trademarkLabel: '排查品牌 / 标题侵权',
      marginLabel: '测算 1688 利润',
    },
    sections: [
      {
        heading: 'Shopify 主题检测器是如何识别模板的？',
        directAnswer:
          '提交公开域名后，DropGuard 会在严格的 SSRF 安全边界内请求店铺首页，综合分析响应头与源码中的 Shopify.theme 对象、theme_store_id 编号、结算币种及 cdn.shopify.com 资源路径，输出模板名称与置信度。',
        bullets: [
          '高置信度识别：直接解析页面脚本中的 Shopify.theme.name、id、theme_store_id 与 role 字段。',
          '中等置信度识别：当源码隐藏了对象时，通过 /cdn/shop/t/ 或样式表文件名匹配 Dawn、Impulse、Prestige、Motion、Ella 等常见模板。',
          '官方主题商店模板会附带数字 theme_store_id；自主开发或高度二开的模板会标记为定制 / 非官方商店模板。',
        ],
      },
      {
        heading: '网页服务端查询 vs. 浏览器客户端检测有什么区别？',
        directAnswer:
          '网页端检测适合在任意设备快速输入域名查模板；而 Chrome 扩展在用户自己的浏览器上下文中运行，能跳过多数机房 IP 拦截，并在逛店时同步完成价格提取、1688 搜款与整店商标排雷。',
        bullets: [
          '网页版适合单域名快查，免安装即可查看模板 ID、币种与公开技术信号。',
          '遇到 Cloudflare 拦截（HTTP 403/429）或无头独立站时，建议切换到免费 DropGuard Chrome 扩展（v1.0.7）直接读取当前页面 DOM。',
          '在扩展端还支持一键批量排查 30+ 商品标题是否命中 10 万+ USPTO 与美国 TRO 商标库。',
        ],
      },
    ],
    crossLinksHeading: '配合商标排查与选品算账，避免盲目跟卖',
    crossLinksSubtitle:
      '识别竞品模板后，建议同步核查品牌词与类目词的 TRO 风险，并测算 1688 成本与保本 ROAS。',
    crossLinks: [
      {
        title: '美国商标与 TRO 排查',
        description:
          '对照 10 万+ USPTO 与美国 TRO 词库，排查商品标题与品牌名侵权风险。',
        href: '/zh/trademark-checker/',
        cta: '打开商标排查工具',
      },
      {
        title: '1688 利润与 CPA 计算器',
        description:
          '支持 19 种币种，估算 18%–28% 出厂价、小包运费与 65% 毛利保本 CPA 上限。',
        href: '/zh/margin-calculator/',
        cta: '打开利润计算器',
      },
      {
        title: '保本 ROAS 计算器',
        description:
          '根据毛利率快速换算纯保本 ROAS 与保守广告投放盈亏线。',
        href: '/zh/breakeven-roas-calculator/',
        cta: '打开 ROAS 计算器',
      },
    ],
    disclaimerNotice:
      '非法律意见声明（Not Legal Advice）：主题检测仅读取独立站公开技术标记；通过 DropGuard 进行的商标与 TRO 检索仅作为选品研究参考，不构成正式法律意见。',
    faqHeading: 'Shopify 主题检测常见问题',
    faqs: [
      {
        q: '怎么查询一个 Shopify 独立站用的是什么主题模板？',
        a: '在上方输入框填写店铺域名（如 gymshark.com）并点击检测主题，工具会读取公开的 Shopify.theme 元数据、官方主题商店 ID 与 cdn.shopify.com 资源路径，并标明识别置信度。',
      },
      {
        q: '为什么部分店铺显示为定制或非官方商店模板？',
        a: '当商家使用自研主题、在第三方渠道购买的非商店模板，或在二次开发时移除、改写了 theme_store_id，页面就不会暴露官方主题商店编号，因此会显示为定制 / 非官方商店模板。',
      },
      {
        q: '提示“目标站点拦截了服务端抓取”怎么办？',
        a: '部分独立站启用了 Cloudflare 人机防护或地区防火墙，会直接向云端服务器返回 HTTP 403 或 429。此时可安装免费 DropGuard Chrome 扩展（v1.0.7），直接在您的本地浏览器标签页完成实时检测。',
      },
      {
        q: '查完竞品店铺主题后，如何顺便检查商品是否侵权或算利润？',
        a: '您可以点击下方链接进入 DropGuard 商标与 TRO 排查工具筛查商品标题风险，或使用 1688 利润计算器与保本 ROAS 计算器评估进货成本与广告投放空间。',
      },
    ],
  },
};
