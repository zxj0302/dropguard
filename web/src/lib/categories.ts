const CATEGORY_ZH_MAP: Record<string, string> = {
  'Luxury & Lifestyle': '奢侈品与生活方式',
  'Character / Entertainment': '动漫影视与角色 IP',
  'Fashion / Footwear': '服饰与鞋履',
  'Utility Patent': '外观与实用专利',
  'Tech / Gadget': '数码与电子配件',
  'Cosmetics / Beauty': '美妆个护',
  'Kitchen / Drinkware': '厨具与水杯',
  'Sports & Outdoors': '运动与户外',
  'Toys & Games': '玩具与桌游',
  'Automotive': '汽车与汽配',
  'Home & Garden': '家居与园艺',
  'Health & Wellness': '健康与个护',
  'USPTO Registered Trademark': 'USPTO 注册商标',
  'USPTO Federal Register': 'USPTO 联邦注册商标',
};

export function formatCategoryLabel(category: string | undefined, isZh: boolean): string {
  const clean = (category || '').trim();
  if (!clean) return '';
  if (!isZh) return clean;
  return CATEGORY_ZH_MAP[clean] || clean;
}
