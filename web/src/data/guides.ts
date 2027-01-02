import type { FaqItem } from '@/lib/seo';

export interface CategoryGuide {
  slug: string;
  category: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
  disambigNoteEn: string;
  disambigNoteZh: string;
}

export interface GuideSection {
  heading: string;
  directAnswer: string;
  bullets?: string[];
}

export interface GuideRelatedLink {
  label: string;
  href: string;
}

export interface PlatformGuide {
  slug: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
  metaTitleEn?: string;
  metaTitleZh?: string;
  metaDescEn?: string;
  metaDescZh?: string;
  checklistEn: string[];
  checklistZh: string[];
  sectionsEn?: GuideSection[];
  sectionsZh?: GuideSection[];
  faqsEn?: FaqItem[];
  faqsZh?: FaqItem[];
  relatedLinksEn?: GuideRelatedLink[];
  relatedLinksZh?: GuideRelatedLink[];
  sampleCategories: string[];
}

export const CATEGORY_GUIDES: CategoryGuide[] = [
  {
    slug: 'character-entertainment',
    category: 'Character / Entertainment',
    titleEn: 'Character & Entertainment Trademark & TRO Guide',
    titleZh: '动漫角色与影视 IP 商标及 TRO 排查指南',
    descEn:
      'Verified EXTREME-risk character, anime, and toy trademarks from DropGuard’s dataset with live title checks.',
    descZh: '基于 DropGuard 已验证数据的动漫、游戏与影视周边高危商标排查指南。',
    disambigNoteEn:
      'Everyday words such as "Link", "Cell", "Power", "Toad", "Jade", "Anna", "Ken", and "Ace" only match protected IP when paired with their corresponding franchise context.',
    disambigNoteZh:
      '诸如 Link、Cell、Power、Toad、Jade、Anna、Ken、Ace 等常见词，仅在标题出现对应作品语境时才命中侵权风险，常规商品不会被误报。',
  },
  {
    slug: 'tech-gadget',
    category: 'Tech / Gadget',
    titleEn: 'Tech & Gadget Trademark & TRO Compliance Guide',
    titleZh: '3C 消费电子与配件商标 TRO 合规指南',
    descEn:
      'Verified EXTREME-risk electronics & gadget trademarks in DropGuard’s dataset, plus Apple/Beats/Ring disambiguation.',
    descZh: '针对 3C 配件、智能家居与音频产品的高危商标排查要点及 Apple/Beats/Ring 语境区分。',
    disambigNoteEn:
      'DropGuard distinguishes "Ring Video Doorbell" from "LED Ring Light", "Beats Studio" from "Heart Beats Necklace", and "Apple Watch Charger Cable" from "Organic Fresh Apple Cider".',
    disambigNoteZh:
      '系统会自动区分智能门铃 Ring 与直播环形灯、Beats 耳机与心形项链，以及苹果手表充电线与苹果水果类商品。',
  },
  {
    slug: 'fashion-footwear',
    category: 'Fashion / Footwear',
    titleEn: 'Fashion & Footwear Trademark & TRO Guide',
    titleZh: '服装鞋靴高危商标与 TRO 合规排查指南',
    descEn:
      'Verified EXTREME-risk footwear and apparel trademarks in DropGuard’s dataset, plus Polo & Crocs context rules.',
    descZh: '服装、运动鞋与配饰类目高危品牌排查参考，涵盖 Polo、Crocs 等常见词消歧规则。',
    disambigNoteEn:
      'Generic "Men Classic Polo Shirt" stays SAFE unless Ralph Lauren markers appear, while "Kucci Bag" is caught via fuzzy matching against Gucci.',
    disambigNoteZh:
      '常规款 Polo 衫标题保持安全，仅在出现 Ralph Lauren 等关联标识时触发预警；同时支持识别 Kucci Bag 等拼写变体。',
  },
  {
    slug: 'luxury-lifestyle',
    category: 'Luxury & Lifestyle',
    titleEn: 'Luxury & Lifestyle Trademark & TRO Risk Guide',
    titleZh: '奢品与生活方式类目商标 TRO 排查指南',
    descEn:
      'Verified EXTREME-risk luxury and lifestyle trademarks from DropGuard’s reference dataset with live screening.',
    descZh: '奢品包袋、香氛与生活方式类高危商标合集与在线标题排查入口。',
    disambigNoteEn:
      'Terms like "Chanel" or "Queen" apply contextual checks so unrelated satin evening dresses or generic home goods do not trigger false alarms.',
    disambigNoteZh:
      '针对 Chanel、Queen 等词启用类目语境校验，避免将普通晚礼服或床品尺寸词误判为高危侵权。',
  },
  {
    slug: 'utility-patent',
    category: 'Utility Patent',
    titleEn: 'Utility Patent & As-Seen-On-TV TRO Risk Guide',
    titleZh: '实用专利与爆款工具 TRO 侵权排查指南',
    descEn:
      'Verified EXTREME-risk utility patent and heavily enforced consumer product entries in DropGuard’s dataset.',
    descZh: '基于 DropGuard 参考库的实用专利与高维权爆品排查清单，支持一键在线核查。',
    disambigNoteEn:
      'Appliance marks such as "Ninja" and "Shark" require kitchen or vacuum context so Halloween ninja costumes and shark plush toys remain SAFE.',
    disambigNoteZh:
      '对 Ninja、Shark 等品牌要求具备厨电或吸尘器语境，确保万圣节忍者服或鲨鱼拖鞋保持安全。',
  },
];

export const PLATFORM_GUIDES: PlatformGuide[] = [
  {
    slug: 'amazon-tro-trademark-guide',
    titleEn: 'Amazon Trademark Infringement & TRO Guide',
    titleZh: 'Amazon 亚马逊商标侵权与 TRO 排查指南',
    descEn:
      'Prevent amazon trademark infringement and handle amazon report infringement notices with pre-listing USPTO/TRO screening.',
    descZh: '了解亚马逊商标侵权判定逻辑、Amazon Report Infringement 投诉处理步骤，以及上架前 USPTO 与 TRO 排查方法。',
    metaTitleEn: 'Amazon Trademark Infringement & TRO Guide | DropGuard',
    metaTitleZh: '亚马逊商标侵权与 TRO 维权排查指南 | DropGuard',
    metaDescEn:
      'Prevent amazon trademark infringement and respond to amazon report infringement notices with pre-listing USPTO and TRO screening.',
    metaDescZh:
      '了解亚马逊商标侵权常见触发点、Amazon Report Infringement 投诉应对步骤，以及上架前 USPTO 与 TRO 关键词排查方法。',
    checklistEn: [
      'Screen full product titles (up to 500 characters) before creating FBA listings or PPC campaigns.',
      'Check accessory compatibility phrasing (e.g., Apple Watch bands or Dodge Charger auto parts) carefully.',
      'Verify both exact trademarks and transposed supplier spellings before sending inventory.',
    ],
    checklistZh: [
      '创建 FBA Listing 或开启站内广告前，先将完整 500 字符标题提交检索。',
      '重点核对兼容类配件表述（如 Apple Watch 表带或车型配件词）是否包含高危品牌词。',
      '备货发货前同时核查准确商标名与供应商常见拼写变体。',
    ],
    sectionsEn: [
      {
        heading: 'How does Amazon trademark infringement happen on product listings?',
        directAnswer:
          'Amazon trademark infringement typically occurs when a listing title, bullet point, backend keyword, or product photo uses a protected brand name without authorization. Even accessory listings using phrases like "for Apple Watch" or supplier-altered spellings can trigger automated brand takedowns or federal TRO enforcement if wording implies official affiliation.',
        bullets: [
          'Exact brand names placed inside titles, A+ modules, or backend search terms without brand authorization.',
          'Compatibility phrasing that reads like the primary brand instead of stating "compatible with" clearly.',
          'Supplier-modified spellings or homoglyphs that still trigger fuzzy brand detection.',
        ],
      },
      {
        heading: 'Pre-listing prevention vs. responding to an Amazon report infringement notice',
        directAnswer:
          'Pre-listing prevention screens your full 500-character title against USPTO and TRO records before FBA inventory ships. If an Amazon report infringement notice arrives, pause ads immediately, verify whether the claim cites a trademark, copyright, or patent, gather supply-chain invoices or authorization proof, and consult qualified IP counsel before appealing.',
        bullets: [
          'Screen product titles and brand phrases in the Trademark & TRO Checker before shipping FBA units.',
          'Inspect dataset-cited plaintiff firms on the TRO Law Firms directory to understand common IP targets.',
          'After receiving a notice, preserve supplier invoices, remove unauthorized terms, and avoid unverified appeal templates.',
        ],
      },
    ],
    sectionsZh: [
      {
        heading: '亚马逊商标侵权通常是如何触发的？',
        directAnswer:
          '亚马逊商标侵权常见于商品标题、五点描述、后台 Search Terms 或产品图片中未经授权使用了受保护的品牌词。即便是兼容配件使用了类似 Apple Watch 的表述，或供应商对品牌拼写做了局部修改，一旦语境容易让人误认为官方关联，都可能引发平台下架或 TRO 维权。',
        bullets: [
          '标题、五点卖点或后台隐藏词中直接包含未授权的注册商标词。',
          '兼容类配件未规范标注“适用于”，使买家误解商品由原品牌生产。',
          '供应商提供的错拼变体或形近替换词仍可能命中商标模糊识别规则。',
        ],
      },
      {
        heading: '上架前预防与收到 Amazon Report Infringement 投诉后的处理步骤',
        directAnswer:
          '上架前应先将完整 500 字符标题对照 USPTO 与 TRO 记录排查一遍，确认没有高危词后再发往 FBA 仓库。若已经收到 Amazon Report Infringement 侵权通知，需先暂停对应广告投放，核对投诉涉及商标、版权还是专利，整理正规采购发票或授权证明，并在申诉前咨询专业知识产权律师。',
        bullets: [
          '发往 FBA 仓库前，先使用 DropGuard 商标排查器核对标题、卖点词与常见变体拼写。',
          '打开 TRO 律所名录查看参考库中记录的维权原告律所及关联高危品牌。',
          '收到平台投诉后及时保留完整采购发票与授权链路，避免直接使用来源不明的申诉模板。',
        ],
      },
    ],
    relatedLinksEn: [
      { label: 'Open Trademark & TRO Checker', href: '/trademark-checker/' },
      { label: 'View TRO Law Firms Directory', href: '/tro-law-firms/' },
      { label: 'Browse EXTREME Brand Index', href: '/trademark/' },
    ],
    relatedLinksZh: [
      { label: '打开商标与 TRO 排查器', href: '/zh/trademark-checker/' },
      { label: '查看 TRO 律所名录', href: '/zh/tro-law-firms/' },
      { label: '浏览 EXTREME 高危商标库', href: '/zh/trademark/' },
    ],
    faqsEn: [
      {
        q: 'What triggers an amazon trademark infringement notice?',
        a: 'Using a registered wordmark, logo, or confusingly similar brand variation in your Amazon title, bullets, images, or backend keywords without rights-holder authorization can trigger a notice through Amazon Brand Registry or automated takedowns.',
      },
      {
        q: 'How do sellers respond to an amazon report infringement complaint?',
        a: 'Check Seller Central Account Health to identify the IP type and rights-holder contact, preserve authentic supplier invoices or brand authorization letters, remove any unauthorized terms, and seek qualified legal advice before filing an appeal or retraction request.',
      },
      {
        q: 'Can compatibility phrases still carry trademark risk on Amazon?',
        a: 'Yes. Referencing another brand for compatibility carries strict nominative-use boundaries. Phrases that place a protected mark first or omit clear "compatible with" framing are regularly flagged by brand monitors and automated filters.',
      },
    ],
    faqsZh: [
      {
        q: '哪些情况容易触发亚马逊商标侵权警告？',
        a: '在商品标题、五点描述、图片包装或后台关键词中使用未经授权的注册商标、图形标识或近似拼写变体，均可能通过 Amazon Brand Registry 投诉或平台自动审核触发侵权下架。',
      },
      {
        q: '收到 Amazon Report Infringement 投诉邮件后该如何处理？',
        a: '先在卖家后台账户状况页面确认投诉类型（商标、版权或专利）及权利人信息，保留真实完整的采购发票或品牌授权书，清理未授权词汇，并在提交正式申诉前咨询专业律师。',
      },
      {
        q: '写“适用于某品牌配件”就绝对安全吗？',
        a: '并不绝对安全。指示性合理使用有严格边界，如果把对方商标放在标题首位或缺少清晰的兼容说明，仍可能被品牌方监控系统判定为攀附商誉。',
      },
    ],
    sampleCategories: ['Character / Entertainment', 'Tech / Gadget', 'Utility Patent'],
  },
  {
    slug: 'shopify-trademark-infringement-guide',
    titleEn: 'Shopify Trademark Infringement & Batch IP Guide',
    titleZh: 'Shopify 独立站商标侵权与整店批量排查指南',
    descEn:
      'Prevent shopify trademark infringement takedowns with fuzzy title screening, IP policy checks, and 30+ catalog batch scans.',
    descZh: '了解 Shopify 知识产权政策、商标与 DMCA 下架风险，并通过模糊标题筛查与 Chrome 扩展批量扫描 30+ 商品目录。',
    metaTitleEn: 'Shopify Trademark Infringement Compliance Guide | DropGuard',
    metaTitleZh: 'Shopify 商标侵权排查与整店合规指南 | DropGuard',
    metaDescEn:
      'Screen shopify trademark infringement risks across product titles and 30+ store listings before DMCA or trademark takedowns hit.',
    metaDescZh:
      '掌握 Shopify 商标侵权与 DMCA 下架应对要点，借助模糊标题筛查及免费 Chrome 扩展批量检测 30+ 店铺商品。',
    checklistEn: [
      "Review Shopify's Intellectual Property Policy across titles, product tags, collections, and store domain names before running paid ads.",
      'Screen supplier-imported 1688 or AliExpress titles for fuzzy typos (such as transposed letters) before publishing products.',
      'Install the free DropGuard Chrome Extension (v1.0.8) to batch-scan 30+ live Shopify listings in one click and check active themes.',
    ],
    checklistZh: [
      '投放广告前核对店铺域名、集合页标题、商品标签与产品文案，确保符合 Shopify 知识产权政策。',
      '导入 1688 或速卖通货源标题前，先筛查隐藏其中的商标拼写变体与形近错拼词。',
      '安装免费 DropGuard Chrome 扩展（v1.0.8），浏览 Shopify 独立站时一键批量扫描 30+ 商品并识别店铺模板。',
    ],
    sectionsEn: [
      {
        heading: 'How does Shopify handle trademark infringement and DMCA takedowns?',
        directAnswer:
          'Shopify responds to formal trademark infringement and DMCA notices by removing reported product pages or restricting storefront access when repeat claims occur. Because independent stores rely on third-party payment processors, unresolved IP complaints can also trigger Stripe or PayPal holds alongside store-level takedowns.',
        bullets: [
          'Trademark notices target unauthorized brand names, logos, and confusing storefront domain strings.',
          'DMCA notices target copied supplier photos, ad creatives, and product descriptions.',
          'Repeated unresolved IP notices put both storefront hosting and payment payouts at risk.',
        ],
      },
      {
        heading: 'Screening fuzzy titles and scanning 30+ Shopify listings in one batch',
        directAnswer:
          'Supplier feeds often disguise protected brands through single-letter swaps or spacing tricks. DropGuard pairs fuzzy Damerau-Levenshtein screening in the web Trademark Checker with the free Chrome Extension v1.0.8, letting you batch-scan 30+ Shopify catalog titles on any collection page and inspect storefront tech stacks via the Shopify Theme Detector.',
        bullets: [
          'Run individual titles through the Trademark & TRO Checker before importing CSV product feeds.',
          'Use DropGuard Chrome Extension v1.0.8 in Free Mode to scan 30+ Shopify listings per batch.',
          'Inspect competitor storefronts with the free Shopify Theme Detector before modeling your catalog.',
        ],
      },
    ],
    sectionsZh: [
      {
        heading: 'Shopify 独立站如何处理商标侵权与 DMCA 下架投诉？',
        directAnswer:
          '当权利人向 Shopify 提交正式商标侵权或 DMCA 版权投诉时，平台通常会下架对应商品链接，屡次违规还可能导致店铺受限。由于独立站同时依赖第三方收款渠道，未及时处理的知识产权投诉往往会同步引发支付账户资金冻结或审核。',
        bullets: [
          '商标投诉主要针对未经授权的品牌词、图形 LOGO 及易混淆的独立站域名。',
          'DMCA 投诉主要针对直接搬运的品牌宣传图、视频素材或官方详情页文案。',
          '高频或未妥善申诉的侵权通知可能连带影响收款通道正常结算。',
        ],
      },
      {
        heading: '模糊标题筛查与 30+ 独立站商品批量扫描方案',
        directAnswer:
          '跨境货源标题中经常出现通过换位拼写或增减字母规避检测的品牌变体。DropGuard 网页排查器采用 Damerau-Levenshtein 模糊比对识别这类隐蔽词，搭配免费 Chrome 扩展（v1.0.8）还可在浏览独立站时一键批量扫描 30+ 商品，并结合 Shopify 主题检测工具辅助调研店铺。',
        bullets: [
          '上传 CSV 或同步选品前，先将商品标题放入商标排查器完成基础词条核验。',
          '使用免费 DropGuard Chrome 扩展 v1.0.8，在集合页一键批量扫描 30+ 在售商品。',
          '配合免费 Shopify 主题检测工具查看目标店铺所使用的主题模板与币种信息。',
        ],
      },
    ],
    relatedLinksEn: [
      { label: 'Open Trademark & TRO Checker', href: '/trademark-checker/' },
      { label: 'Open Shopify Theme Detector', href: '/shopify-theme-detector/' },
      { label: 'Open 1688 Margin Calculator', href: '/margin-calculator/' },
    ],
    relatedLinksZh: [
      { label: '打开商标与 TRO 排查器', href: '/zh/trademark-checker/' },
      { label: '打开 Shopify 主题检测器', href: '/zh/shopify-theme-detector/' },
      { label: '打开 1688 利润计算器', href: '/zh/margin-calculator/' },
    ],
    faqsEn: [
      {
        q: 'Does Shopify automatically screen my products for trademark infringement?',
        a: 'No. Store owners are responsible for clearing titles, tags, product photos, and custom domains before publishing. Shopify mainly acts after receiving a valid trademark or DMCA notice from a rights holder.',
      },
      {
        q: 'How can I scan 30+ Shopify store products for trademark risk at once?',
        a: 'Install the free DropGuard Chrome Extension (v1.0.8), visit any Shopify collection or storefront, and run a batch scan from Store Insights to check 30+ product titles together.',
      },
      {
        q: 'Can a trademark complaint on Shopify affect my payment gateway?',
        a: 'Yes. Payment processors enforce strict acceptable-use rules against counterfeit or infringing goods, so an unresolved trademark takedown can lead to rolling reserves or account termination.',
      },
    ],
    faqsZh: [
      {
        q: 'Shopify 会在上架前自动帮卖家过滤侵权商标吗？',
        a: '不会。独立站卖家需要自行核对商品标题、标签、主图与自定义域名；Shopify 通常是在收到权利人提交的正式商标或 DMCA 投诉后才采取下架措施。',
      },
      {
        q: '如何一次性批量扫描 Shopify 店铺的 30+ 商品侵权风险？',
        a: '安装免费的 DropGuard Chrome 扩展（v1.0.8），打开任意 Shopify 独立站后在侧边面板点击批量扫描，即可一次性检测 30+ 商品标题。',
      },
      {
        q: 'Shopify 收到商标投诉会影响收款账户吗？',
        a: '会存在连带风险。主流收款渠道严禁销售侵权或仿冒商品，未及时处理的知识产权投诉可能触发保证金扣留或账户停用。',
      },
    ],
    sampleCategories: ['Fashion / Footwear', 'Tech / Gadget', 'Luxury & Lifestyle'],
  },
  {
    slug: 'etsy-trademark-compliance-guide',
    titleEn: 'Etsy Trademark Infringement & POD IP Guide',
    titleZh: 'Etsy 手工与 POD 定制商标合规排查指南',
    descEn:
      'Avoid etsy trademark infringement on POD apparel, stickers, and gifts using title screening, fan-art rules, and margin checks.',
    descZh: '了解如何规避 Etsy 商标侵权，看懂同人二创与灵感款产品的合规边界，并在上架 POD 定制品前完成标题检索与利润测算。',
    metaTitleEn: 'Etsy Trademark Infringement & POD IP Guide | DropGuard',
    metaTitleZh: 'Etsy 商标侵权排查与 POD 定制合规指南 | DropGuard',
    metaDescEn:
      'Avoid etsy trademark infringement on POD shirts, stickers, and handmade gifts using title screening, fan-art rules, and margin checks.',
    metaDescZh:
      '了解如何规避 Etsy 商标侵权，看懂同人二创与灵感款产品的合规边界，并在上架 POD 定制品前完成标题检索与利润测算。',
    checklistEn: [
      'Avoid character names, house crests, or tour slogans in POD apparel, mug, and sticker tags.',
      'Check ambiguous vintage or theme words like "1989" or "Queen" with DropGuard’s context-aware scanner.',
      'Review packaging mockups and listing tags separately from title screening.',
    ],
    checklistZh: [
      '在 POD 卫衣、马克杯与贴纸标签中避免使用受保护角色名、徽章或巡演口号。',
      '使用支持语境识别的工具区分常规年份/尺码词（如 Vintage 1989 Poster）与艺人周边词。',
      '标题排查通过后，仍需单独核查产品包装图案与图片版权。',
    ],
    sectionsEn: [
      {
        heading: 'How to avoid trademark infringement on Etsy?',
        directAnswer:
          'Screen every listing title, 13 Etsy tags, and mockup graphic before publishing POD apparel, stickers, or custom gifts. Remove protected brand names, song titles, and character references from search tags, verify ambiguous vintage terms in the Trademark Checker, and check unit margins before running Etsy Ads.',
        bullets: [
          'Audit both visible listing titles and all 13 backend Etsy search tags for protected marks.',
          'Separate ambiguous generic terms like "Vintage 1989 Poster" from tour-branded merchandise.',
          'Model POD production costs and ad headroom with the Margin and Break-even ROAS Calculators.',
        ],
      },
      {
        heading: 'Can you sell fan art or inspired items on Etsy?',
        directAnswer:
          'Selling unlicensed fan art or "inspired by" products using trademarked characters, logos, or franchise names violates Etsy IP rules unless the underlying work is genuinely in the public domain or you hold written permission. Using disclaimers like "not affiliated" does not protect listings from takedowns or TRO claims.',
        bullets: [
          'Disclaimers such as "fan made" or "inspired by" do not waive trademark or copyright claims.',
          'Verify whether character names or house crests appear in DropGuard’s EXTREME Brand Index.',
          'Pair pre-listing checks with the Shopify Theme Detector when researching standalone POD storefronts.',
        ],
      },
    ],
    sectionsZh: [
      {
        heading: 'Etsy 卖家如何避免商标侵权？',
        directAnswer:
          '上架 POD 卫衣、贴纸或定制礼品前，务必逐一核查商品标题、全部 13 个 Etsy 标签以及效果图上的文字元素。剔除受保护的品牌名、专辑歌名与影视角色词，利用 DropGuard 商标排查器区分日常年份或通用词的语境，并在开启站内广告前核对单件利润。',
        bullets: [
          '不要只检查标题，后台 13 个 Etsy Tags 同样属于平台和品牌方的检索范围。',
          '借助语境消歧区分普通年份词（如 Vintage 1989 Poster）与艺人巡演周边词。',
          '结合利润计算器与保本 ROAS 计算器核算定制成本与广告投放空间。',
        ],
      },
      {
        heading: '可以在 Etsy 上销售同人二创（Fan Art）或“灵感款”商品吗？',
        directAnswer:
          '未经授权销售包含受保护角色、徽章、台词或品牌标识的同人二创与“灵感款”周边，通常违反 Etsy 知识产权政策，除非原作品已进入公有领域或您取得书面授权。在描述里写“非官方授权”或“手工二创”并不能免除商标下架或 TRO 诉讼风险。',
        bullets: [
          '仅仅标注 Fan Made、Inspired By 或免责声明，无法替代权利人的正式书面授权。',
          '上新前先对照 EXTREME 高危商标库核验角色名与常见关联别名。',
          '若同时运营独立站 POD 业务，可结合 Shopify 主题检测器调研同类品牌站点结构。',
        ],
      },
    ],
    relatedLinksEn: [
      { label: 'Open Trademark & TRO Checker', href: '/trademark-checker/' },
      { label: 'Open 1688 Margin Calculator', href: '/margin-calculator/' },
      { label: 'Open Break-even ROAS Calculator', href: '/breakeven-roas-calculator/' },
      { label: 'Open Shopify Theme Detector', href: '/shopify-theme-detector/' },
    ],
    relatedLinksZh: [
      { label: '打开商标与 TRO 排查器', href: '/zh/trademark-checker/' },
      { label: '打开 1688 利润计算器', href: '/zh/margin-calculator/' },
      { label: '打开保本 ROAS 计算器', href: '/zh/breakeven-roas-calculator/' },
      { label: '打开 Shopify 主题检测器', href: '/zh/shopify-theme-detector/' },
    ],
    faqsEn: [
      {
        q: 'How to avoid trademark infringement on Etsy?',
        a: 'Check your titles, 13 search tags, and design graphics before publishing. Never insert brand names, sports teams, or entertainment franchises for search traffic, and screen ambiguous words with DropGuard before launching listings.',
      },
      {
        q: 'Can you sell fan art or inspired items on Etsy?',
        a: 'Not without written permission from the IP owner or confirmation that the work is in the public domain. Marking a listing as "fan art" or "inspired by" still exposes your shop to takedowns.',
      },
      {
        q: 'Do Etsy backend tags count toward trademark infringement?',
        a: 'Yes. Rights holders and automated brand enforcement tools monitor Etsy listing tags and attributes just as closely as product titles.',
      },
    ],
    faqsZh: [
      {
        q: 'Etsy 新店怎样做才能降低商标侵权风险？',
        a: '发布前先排查商品标题、13 个搜索标签及设计图案本身，切勿为了蹭流量而在标签里填写影视角色、乐队或潮流品牌名，并利用 DropGuard 预先筛选标题关键词。',
      },
      {
        q: '在 Etsy 详情页注明“仅作致敬/同人二创”能避免被投诉吗？',
        a: '不能。只要商品名称、标签或图案未经授权使用了受保护商标或版权形象，加注任何免责声明都无法阻挡权利人发起下架投诉。',
      },
      {
        q: 'Etsy 后台填写的 Tags 标签也会引发侵权吗？',
        a: '会的。权利人与品牌监控方同样会扫描商品的后台标签、属性词与变体名称，任何未授权品牌词都可能触发下架。',
      },
    ],
    sampleCategories: ['Character / Entertainment', 'Luxury & Lifestyle', 'Fashion / Footwear'],
  },
  {
    slug: 'tiktok-shop-ip-guide',
    titleEn: 'TikTok Shop IP & Trademark Screening Guide',
    titleZh: 'TikTok Shop 达人带货与小店侵权排查指南',
    descEn:
      'Verify viral TikTok Shop gadget and beauty titles against USPTO & TRO records and model 65% CPA caps.',
    descZh: 'TikTok Shop 爆品投流前快速排查商标与实用专利风险，并测算 65% 毛利保本 CPA。',
    checklistEn: [
      'Run every viral product title through DropGuard before launching Spark Ads or creator samples.',
      'Pair trademark screening with the 1688 Margin Calculator to confirm break-even CPA stays profitable.',
      'Do not rely on supplier white-label claims without checking brand and utility-patent names.',
    ],
    checklistZh: [
      '在投放 Spark Ads 或寄送达人样品前，先对爆款标题执行 USPTO 与 TRO 关键词检索。',
      '结合 1688 利润计算器确认扣除货源成本与运费后的保本 CPA 空间是否充足。',
      '即使供应商声称公模白牌，也需排查标题中是否夹带专利品牌词。',
    ],
    sampleCategories: ['Utility Patent', 'Tech / Gadget', 'Fashion / Footwear'],
  },
  {
    slug: 'shopify-1688-sourcing-guide',
    titleEn: '1688 Dropshipping, Margin & IP Guide',
    titleZh: '1688 跨境选品、利润算账与防侵权指南',
    descEn:
      'Combine 1688 dropshipping sourcing, 19-currency margin and break-even ROAS math, and Shopify trademark screening.',
    descZh: '将 1688 跨境采购、19 种币种毛利与保本 ROAS 测算以及 Shopify 商标排查整合到统一选品流程。',
    metaTitleEn: '1688 Dropshipping Sourcing, Margin & IP Guide | DropGuard',
    metaTitleZh: '1688 跨境选品、利润算账与防侵权指南 | DropGuard',
    metaDescEn:
      'Learn how 1688 dropshipping works for US and global sellers, calculate 1688 margins and break-even ROAS, and avoid IP traps.',
    metaDescZh:
      '解析 1688 跨境采购与一件代发流程、19 种币种利润与保本 ROAS 测算方法，并在选品导入前排查商标侵权风险。',
    checklistEn: [
      'Calculate 1688 ex-works cost (18%–28%) and 65% gross-profit CPA cap across 19 store currencies.',
      'Use the 1-click "Check Trademark Risk" link inside the Margin Calculator before importing any SKU.',
      'Install the free Chrome Extension to batch-scan 30+ Shopify store listings and open 1688 / Google Lens.',
    ],
    checklistZh: [
      '支持按 19 种独立站币种估算 1688 出厂价（18%–28%）与 65% 毛利保本 CPA。',
      '在利润计算器内直接点击「一键排查商标风险」，导入 SKU 前完成风险筛选。',
      '安装免费 Chrome 扩展可一键批量扫描竞品独立站 30+ 商品并直达 1688 与 Google Lens 搜图。',
    ],
    sectionsEn: [
      {
        heading: 'Can Americans order from 1688?',
        directAnswer:
          'Yes, US and international sellers can source from 1688, although the marketplace operates in Chinese and primarily accepts domestic payment methods. Overseas buyers typically place orders through cross-border sourcing agents, freight forwarders, or international Alipay setups while confirming MOQs, packaging specs, and brand-free white-label goods in writing.',
        bullets: [
          'Use browser translation or 1688 and Google Lens links from DropGuard to locate source factories.',
          'Confirm in writing that the supplier ships unbranded stock rather than leftover branded overruns.',
          'Verify sample quality and packet dispatch times before scaling Meta or TikTok ads.',
        ],
      },
      {
        heading: 'How do you calculate 1688 margins and break-even ROAS?',
        directAnswer:
          'Convert your retail price to USD first before applying 18%–28% ex-works factory cost benchmarks and $1.80–$4.80 packet air shipping. Divide 1 by your gross margin percentage for pure break-even ROAS, then apply DropGuard’s 65% gross-profit CPA cap to keep ad spend resilient against fees and returns.',
        bullets: [
          'Model multi-currency retail prices and 1688 cost tiers inside the 1688 Margin Calculator.',
          'Check pure break-even ROAS and 65% CPA floors in the Break-even ROAS Calculator.',
          'Inspect competitor stores with the Shopify Theme Detector and screen titles in the Trademark Checker.',
        ],
      },
    ],
    sectionsZh: [
      {
        heading: '海外或美国卖家可以直接从 1688 采购发货吗？',
        directAnswer:
          '可以，美国及海外跨境卖家均可通过 1688 采购货源，但平台界面以中文为主且主要支持国内支付方式。海外买家通常会配合货代、采购代理或支持跨境支付的支付宝账号下单，并在付款前书面确认起订量、中性包装以及商品不带任何第三方品牌标识。',
        bullets: [
          '通过 DropGuard 一键打开 1688 搜款或 Google Lens 搜图比对同源工厂。',
          '下单前向工厂确认提供无标白牌货源，避免混入外贸尾单品牌货。',
          '在大规模投放 Meta 或 TikTok 广告前，先拿样核验做工与跨境小包时效。',
        ],
      },
      {
        heading: '如何测算 1688 货源毛利率与保本 ROAS？',
        directAnswer:
          '先将独立站售价按汇率折算为美元，再套用 18%–28% 的工厂出厂成本区间与 1.80–4.80 美元跨境小包运费算出单件毛利。纯保本 ROAS 等于 1 除以毛利率；DropGuard 进一步以单件毛利的 65% 作为广告 CPA 上限，为手续费和退货留出安全垫。',
        bullets: [
          '使用 1688 利润计算器按 19 种币种估算工厂成本区间与单件毛利。',
          '打开保本 ROAS 计算器查看纯保本倍数及 65% 毛利 CPA 上限对照表。',
          '选品前结合 Shopify 主题检测器调研店铺，并在商标排查器完成标题合规核验。',
        ],
      },
    ],
    relatedLinksEn: [
      { label: 'Open 1688 Margin Calculator', href: '/margin-calculator/' },
      { label: 'Open Break-even ROAS Calculator', href: '/breakeven-roas-calculator/' },
      { label: 'Open Shopify Theme Detector', href: '/shopify-theme-detector/' },
      { label: 'Open Trademark & TRO Checker', href: '/trademark-checker/' },
    ],
    relatedLinksZh: [
      { label: '打开 1688 利润计算器', href: '/zh/margin-calculator/' },
      { label: '打开保本 ROAS 计算器', href: '/zh/breakeven-roas-calculator/' },
      { label: '打开 Shopify 主题检测器', href: '/zh/shopify-theme-detector/' },
      { label: '打开商标与 TRO 排查器', href: '/zh/trademark-checker/' },
    ],
    faqsEn: [
      {
        q: 'Can Americans order from 1688 for Shopify dropshipping?',
        a: 'Yes. While 1688 serves domestic Chinese wholesale buyers, US and international dropshippers order via vetted 1688 sourcing agents or 3PL fulfillment warehouses that inspect stock, repackage items, and ship international packets.',
      },
      {
        q: 'How do you calculate 1688 dropshipping profit margins and break-even ROAS?',
        a: 'Subtract landed unit cost (factory price plus international packet shipping) from retail price to get gross margin percentage. Pure Break-even ROAS equals 1 divided by Gross Margin %, while DropGuard’s conservative CPA cap uses 65% of gross profit.',
      },
      {
        q: 'Why screen 1688 product titles for trademarks before importing?',
        a: 'Chinese wholesale listings often include brand names, character references, or modified spellings for search visibility. Importing those strings directly into Shopify or ads exposes your store to trademark takedowns.',
      },
    ],
    faqsZh: [
      {
        q: '海外卖家做 1688 一件代发通常怎么解决支付和物流？',
        a: '由于 1688 面向国内批发采购，海外或美国卖家通常通过国内货代、一件代发履约仓或合规跨境采购代理完成付款、质检换包与国际小包直发。',
      },
      {
        q: '1688 选品的利润率和保本 ROAS 怎么算更稳妥？',
        a: '先用零售价减去 18%–28% 工厂出厂价与小包运费得到单件毛利与毛利率；纯保本 ROAS 为 1 除以毛利率，同时建议按毛利的 65% 设定实际投流 CPA 上限以覆盖手续费与退货损耗。',
      },
      {
        q: '为什么不能直接把 1688 商品标题翻译后上架到 Shopify？',
        a: '部分 1688 供应商为了获取站内搜索流量会在标题里夹带知名品牌词、动漫角色或专利型号，直接翻译导入独立站很容易触发商标或专利侵权下架。',
      },
    ],
    sampleCategories: ['Fashion / Footwear', 'Tech / Gadget', 'Luxury & Lifestyle'],
  },
];
