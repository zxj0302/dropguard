// Shared contextual disambiguation for both Layer 1 (ipRadar.ts) and Layer 2 (d1IpScanner.ts)
// Hoisted module-level regexes (zero per-scan compilation)

const APPLE_STRONG_DEVICE_RE = /\b(iphone|ipad|macbook|apple[\s-]+watch|airpods|airpod|magsafe|ios|airtag)\b/i;
const APPLE_TECH_RE =
  /\b(iphone|ipad|macbook|watch|airpods|airpod|magsafe|charger|charging|cable|case|cover|pro|max|phone|lightning|adapter|screen[\s-]+protector|stylus|pencil|keyboard|battery|usb|type[\s-]+c|earphone|earphones|earbud|earbuds|gadget|electronic|smart|device|ios|computer|laptop|desktop|mac|monitor|display|mouse|band|bands|strap|straps|airtag)\b/i;
const APPLE_FRUIT_OR_GARDEN_RE =
  /\b(fruit|fruits|produce|juice|cider|orchard|pie|salad|peeler|slicer|corer|kitchen|knife|grocery|snack|snacks|food|fresh|sweet|organic|tree|gardening|garden|rose|glove|gloves|plant|pruning|thorn|thorns)\b/i;
const APPLE_GENERIC_HOME_RE =
  /\b(storage|closet|organizer|shelf|shelves|drawer|wardrobe|clothes|clothing|outdoor|furniture|home|decor|apparel)\b/i;

const BEATS_AUDIO_RE =
  /\b(headphone|headphones|earbud|earbuds|audio|wireless|earphone|earphones|sound|bluetooth|speaker|speakers|noise[\s-]cancelling|headset|studio|solo|pill|flex|fit[\s-]?pro|powerbeats|beats[\s-]?by|dre|buds)\b/i;

const STANLEY_DRINKWARE_RE =
  /\b(cup|cups|tumbler|tumblers|bottle|bottles|mug|mugs|quencher|quenchers|thermos|drinkware|iceflow|straw|straws|flask|flasks|insulated|vacuum|hydration|water[\s-]bottle|40oz|30oz|20oz)\b/i;

const VS_PINK_RE = /\b(victoria'?s?[\s-]?secret|vs)\b/i;

const CROCS_UNAMBIGUOUS_RE = /(?:crocs|jibbitz|croclite|卡骆驰|洞洞鞋)/i;
const CROCS_FOOTWEAR_RE =
  /(?:\b(?:shoe|shoes|sandal|sandals|clog|clogs|footwear|slipper|slippers|slide|slides|eva|foam|hole|holes|jibbitz|strap|charms?)\b|鞋|拖鞋|凉鞋|鞋花|配饰)/i;

const CHANEL_UNAMBIGUOUS_RE = /(?:chanel|香奈儿)/i;
const CHANEL_FASHION_RE =
  /(?:\b(?:bag|bags|perfume|fragrance|luxury|fashion|quilted|handbag|purse|tote|wallet|dress|cosmetic|cosmetics|beauty|jewelry|earring|earrings|brooch)\b|包|女包|手袋|香水|耳环|胸针|配饰|奢侈|菱格)/i;

const NINJA_APPLIANCE_RE =
  /\b(air[\s-]?fryer|creami|blender|foodi|pot|cooker|grill|kitchen|toaster|coffee|oven|vacuum|appliance|smoothie|juicer|processor|airfryer)\b/i;
const NINJA_COSTUME_RE =
  /\b(costume|halloween|sword|karate|warrior|toy|plush|cosplay|mask|party|dress[\s-]?up|outfit|martial[\s-]?arts|samurai)\b/i;

const SHARK_APPLIANCE_RE =
  /\b(vacuum|vac|cordless|cleaner|cleaning|mop|steam|flexstyle|styler|hair[\s-]?dryer|robot|robotic|hydrovac|sweeper|filter|pet[\s-]?pro|navigator|rotator|apex|wandvac|stratos|vertex|lift[\s-]?away|appliance|purifier|blower)\b/i;
const SHARK_TOY_RE =
  /\b(slipper|slippers|slide|slides|shoe|shoes|clog|clogs|footwear|plush|toy|toys|doll|pillow|blanket|costume|pajama|pajamas|clothes|clothing|apparel|shirt|t[\s-]?shirt|hoodie|hat|cap|ocean|sea|fish|animal|marine|party|inflatable|bath[\s-]?toy)\b/i;

const RAYBAN_AVIATOR_RE = /\b(ray[\s-]?ban|rb\s?3025|rb3025|luxottica)\b/i;

const RING_SECURITY_RE =
  /\b(doorbell|camera|cam|security|alarm|intercom|chime|floodlight|spotlight|stick[\s-]?up|amazon)\b/i;
const RING_GENERIC_RE =
  /\b(ring[\s-]?light|led|selfie|tripod|key[\s-]?ring|keychain|holder|jewelry|gold|silver|diamond|wedding|finger|earring|towel|napkin|curtain|binder|gasket|seal|o-ring)\b/i;

const LINK_ZELDA_RE =
  /\b(zelda|nintendo|hyrule|triforce|ganon|ganondorf|master[\s-]?sword|amiibo|video[\s-]?game|gaming|switch|cosplay)\b/i;

const CELL_DBZ_RE =
  /\b(dragon[\s-]?ball|dbz|goku|vegeta|saiyan|frieza|piccolo|gohan|anime|manga|figure|figurine|cosplay)\b/i;

const POWER_CHAINSAW_RE =
  /\b(chainsaw[\s-]?man|makima|denji|pochita|anime|manga|figure|figurine|cosplay)\b/i;

const POLO_BRAND_RE =
  /\b(ralph[\s-]?lauren|lauren|prl|pony[\s-]?logo|big[\s-]?pony|polo[\s-]?bear)\b/i;

const SWIFT_1989_RE =
  /\b(taylor|swift|swiftie|eras[\s-]?tour|taylor'?s[\s-]?version)\b/i;

const TOAD_MARIO_RE =
  /\b(mario|luigi|nintendo|mushroom[\s-]?kingdom|yoshi|bowser|peach|kart|amiibo|video[\s-]?game|cosplay)\b/i;

const JADE_BRATZ_RE = /\b(bratz|mga|doll|dolls|yasmin|cloe|sasha|dollhouse)\b/i;

const ANNA_DISNEY_RE = /\b(disney|frozen|elsa|olaf|arendelle|princess|costume|cosplay|doll)\b/i;

const QUEEN_BAND_RE =
  /\b(band|freddie[\s-]?mercury|bohemian[\s-]?rhapsody|rock[\s-]?band|tour|concert|album|vinyl|wembley|killer[\s-]?queen)\b/i;
const QUEEN_GENERIC_RE =
  /\b(bed|sheet|sheets|mattress|duvet|comforter|blanket|pillow|size|bedding|dress|evening|gown|prom|bridal|tiara|bee|honey)\b/i;

const CHARGER_DODGE_RE =
  /\b(dodge|mopar|hellcat|srt|scat[\s-]?pack|hemi|challenger|daytona|muscle[\s-]?car|bumper|grille|fender|spoiler|headlight|taillight|floor[\s-]?mat|car[\s-]?part|auto)\b/i;
const CHARGER_TECH_RE =
  /\b(usb|type[\s-]?c|lightning|wireless|magsafe|iphone|ipad|apple[\s-]?watch|macbook|laptop|power[\s-]?bank|wall[\s-]?adapter|cable|cord|gan|fast[\s-]?charg)\b/i;

const CHARGE_FITBIT_RE =
  /\b(fitbit|fitness[\s-]?tracker|smart[\s-]?band|activity[\s-]?tracker|wristband)\b/i;
const CHARGE_TECH_RE =
  /\b(usb|type[\s-]?c|cable|cord|adapter|power[\s-]?bank|fast[\s-]?charg|wireless[\s-]?charg|battery)\b/i;
const FITBIT_BRAND_RE = /\bfitbit\b/i;

const KEN_BARBIE_RE = /\b(barbie|mattel|doll|dolls|dreamhouse|cosplay)\b/i;
const ACE_ONEPIECE_RE = /\b(one[\s-]?piece|portgas|luffy|zoro|anime|manga|figure|figurine|cosplay)\b/i;
const MIKEY_REVENGERS_RE =
  /\b(tokyo[\s-]?revengers|manjiro|sano|toman|draken|manji|anime|manga|figure|figurine|cosplay|jacket|costume)\b/i;
const NEXT_LIFEPROOF_RE = /\b(lifeproof|otterbox|waterproof[\s-]?case|rugged[\s-]?case)\b/i;

const YOGA_LENOVO_RE =
  /\b(lenovo|laptop|notebook|tablet|2-in-1|ultrabook|chromebook|thinkpad|ideapad)\b/i;
const YOGA_FITNESS_RE =
  /\b(mat|leggings|pants|pant|pilates|fitness|meditation|stretch|block|pose|gym|workout)\b/i;

const SWIFT_ACER_RE = /\b(acer|laptop|notebook|ultrabook|chromebook|predator|aspire|nitro)\b/i;

const USB_IF_RE = /\b(usb[\s-]?if|implementers[\s-]?forum)\b/i;

/**
 * Validates whether a potential trademark match satisfies business/product context requirements.
 * Branches primarily on `normalizedTarget` so Layer 1 (trademarkBlacklist.ts) and Layer 2
 * (D1 USPTO rows where `primary_term === keyword`) enforce identical disambiguation.
 */
export function isTrademarkContextValid(params: {
  term: string;
  target: string;
  normalizedTitle: string;
}): boolean {
  const normalizedTerm = (params.term || '').toLowerCase().trim();
  const normalizedTarget = (params.target || '').toLowerCase().trim();
  const title = (params.normalizedTitle || '').toLowerCase();

  if (normalizedTarget === 'apple') {
    if (!APPLE_TECH_RE.test(title)) return false;
    if (APPLE_FRUIT_OR_GARDEN_RE.test(title)) return false;
    if (APPLE_GENERIC_HOME_RE.test(title) && !APPLE_STRONG_DEVICE_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'beats') {
    if (!BEATS_AUDIO_RE.test(title)) return false;
  }

  if (normalizedTarget === 'stanley') {
    if (!STANLEY_DRINKWARE_RE.test(title)) return false;
  }

  if (normalizedTarget === 'pink') {
    if (!VS_PINK_RE.test(title)) return false;
  }

  if (normalizedTerm === 'crocs' || normalizedTarget === 'crocs') {
    if (!CROCS_UNAMBIGUOUS_RE.test(title) && !CROCS_FOOTWEAR_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTerm === 'chanel' || normalizedTarget === 'chanel') {
    if (!CHANEL_UNAMBIGUOUS_RE.test(title) && !CHANEL_FASHION_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'ninja') {
    if (!NINJA_APPLIANCE_RE.test(title) || NINJA_COSTUME_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'shark') {
    if (!SHARK_APPLIANCE_RE.test(title) || SHARK_TOY_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget.includes('aviator')) {
    if (!RAYBAN_AVIATOR_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'ring') {
    if (!RING_SECURITY_RE.test(title) || RING_GENERIC_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'link') {
    if (!LINK_ZELDA_RE.test(title)) return false;
  }

  if (normalizedTarget === 'cell') {
    if (!CELL_DBZ_RE.test(title)) return false;
  }

  if (normalizedTarget === 'power') {
    if (!POWER_CHAINSAW_RE.test(title)) return false;
  }

  if (normalizedTarget === 'polo') {
    if (!POLO_BRAND_RE.test(title)) return false;
  }

  if (normalizedTarget === '1989') {
    if (!SWIFT_1989_RE.test(title)) return false;
  }

  if (normalizedTarget === 'toad') {
    if (!TOAD_MARIO_RE.test(title)) return false;
  }

  if (normalizedTarget === 'jade') {
    if (!JADE_BRATZ_RE.test(title)) return false;
  }

  if (normalizedTarget === 'anna') {
    if (!ANNA_DISNEY_RE.test(title)) return false;
  }

  if (normalizedTarget === 'queen') {
    if (!QUEEN_BAND_RE.test(title) || QUEEN_GENERIC_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'charger') {
    if (!CHARGER_DODGE_RE.test(title) || CHARGER_TECH_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'charge') {
    if (!CHARGE_FITBIT_RE.test(title)) return false;
    if (CHARGE_TECH_RE.test(title) && !FITBIT_BRAND_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'ken') {
    if (!KEN_BARBIE_RE.test(title)) return false;
  }

  if (normalizedTarget === 'ace') {
    if (!ACE_ONEPIECE_RE.test(title)) return false;
  }

  if (normalizedTarget === 'mikey') {
    if (!MIKEY_REVENGERS_RE.test(title)) return false;
  }

  if (normalizedTarget === 'next') {
    if (!NEXT_LIFEPROOF_RE.test(title)) return false;
  }

  if (normalizedTarget === 'yoga') {
    if (!YOGA_LENOVO_RE.test(title) || YOGA_FITNESS_RE.test(title)) {
      return false;
    }
  }

  if (normalizedTarget === 'swift') {
    if (!SWIFT_ACER_RE.test(title)) return false;
  }

  if (
    normalizedTerm === 'usb-c' ||
    normalizedTarget === 'usb-c' ||
    normalizedTarget === 'type-c' ||
    normalizedTarget === 'usb type-c'
  ) {
    if (!USB_IF_RE.test(title)) return false;
  }

  return true;
}
