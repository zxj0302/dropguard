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

export interface PlatformGuide {
  slug: string;
  titleEn: string;
  titleZh: string;
  descEn: string;
  descZh: string;
  checklistEn: string[];
  checklistZh: string[];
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
    titleEn: 'Amazon Seller Trademark & TRO Pre-Listing Guide',
    titleZh: 'Amazon 亚马逊卖家商标与 TRO 上架前排查指南',
    descEn:
      'Screen Amazon product titles and brand compatibility phrasing against 100,000+ USPTO and TRO records before FBA.',
    descZh: '亚马逊 FBA 选品上架前如何排查标题商标词与兼容配件表述，降低账户冻结风险。',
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
    sampleCategories: ['Character / Entertainment', 'Tech / Gadget', 'Utility Patent'],
  },
  {
    slug: 'etsy-trademark-compliance-guide',
    titleEn: 'Etsy Handmade & POD Trademark Compliance Guide',
    titleZh: 'Etsy 手工与 POD 定制卖家商标合规排查指南',
    descEn:
      'Avoid character, band, and lifestyle TRO hits in Etsy POD, stickers, apparel, and custom gift titles.',
    descZh: 'Etsy 定制礼品、POD 印花与贴纸卖家如何规避动漫角色、乐队与潮流词汇侵权。',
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
    titleEn: 'Shopify & 1688 Sourcing IP and Margin Guide',
    titleZh: 'Shopify 独立站与 1688 选品防侵权及算账指南',
    descEn:
      'Combine 1-click Shopify catalog scanning with 1688 ex-works margin modeling and trademark screening.',
    descZh: '将 1688 出厂成本核算、独立站整店选品排查与商标检测整合到统一选品流程。',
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
    sampleCategories: ['Fashion / Footwear', 'Tech / Gadget', 'Luxury & Lifestyle'],
  },
];
