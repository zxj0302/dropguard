(function () {
  'use strict';

  var DEFAULT_API_BASE = 'https://dropguard-api.dropguard.workers.dev';
  var DEVICE_STORAGE_KEY = 'dropguard_web_device_id';
  var CWS_BASE_URL = 'https://chromewebstore.google.com/detail/beonhmmcnpplhahoicndfabcimbbmjkm';
  var MAX_RETAIL_PRICE_USD = 1000000;
  var MAX_NOMINAL_RETAIL_PRICE = 100000000;

  var FX_TO_USD = {
    USD: 1,
    EUR: 1.08,
    GBP: 1.27,
    CAD: 0.72,
    AUD: 0.65,
    JPY: 0.0067,
    CNY: 0.14,
    HKD: 0.128,
    NZD: 0.60,
    SGD: 0.74,
    CHF: 1.13,
    SEK: 0.095,
    NOK: 0.092,
    DKK: 0.145,
    INR: 0.012,
    KRW: 0.00072,
    MXN: 0.05,
    BRL: 0.18,
    PLN: 0.25
  };

  var CURRENCY_SYMBOLS = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'CA$',
    AUD: 'A$',
    JPY: '¥',
    CNY: '¥',
    HKD: 'HK$',
    NZD: 'NZ$',
    SGD: 'S$',
    CHF: 'CHF ',
    SEK: 'kr ',
    NOK: 'kr ',
    DKK: 'kr ',
    INR: '₹',
    KRW: '₩',
    MXN: 'MX$',
    BRL: 'R$',
    PLN: 'zł '
  };

  var STOP_WORDS = new Set([
    'free', 'shipping', 'new', 'hot', 'sale', 'best', 'seller', 'top', 'quality',
    'women', 'men', 'unisex', 'fashion', 'cute', 'vintage', 'luxury', '2024', '2025', '2026',
    'pro', 'plus', 'original', 'creative', 'custom', 'personalized', 'deal'
  ]);

  // Mirrored disambiguation regexes matching server/src/services/ipDisambiguation.ts
  var APPLE_STRONG_DEVICE_RE = /\b(iphone|ipad|macbook|apple[\s-]+watch|airpods|airpod|magsafe|ios|airtag)\b/i;
  var APPLE_TECH_RE = /\b(iphone|ipad|macbook|watch|airpods|airpod|magsafe|charger|charging|cable|case|cover|pro|max|phone|lightning|adapter|screen[\s-]+protector|stylus|pencil|keyboard|battery|usb|type[\s-]+c|earphone|earphones|earbud|earbuds|gadget|electronic|smart|device|ios|computer|laptop|desktop|mac|monitor|display|mouse|band|bands|strap|straps|airtag)\b/i;
  var APPLE_FRUIT_OR_GARDEN_RE = /\b(fruit|fruits|produce|juice|cider|orchard|pie|salad|peeler|slicer|corer|kitchen|knife|grocery|snack|snacks|food|fresh|sweet|organic|tree|gardening|garden|rose|glove|gloves|plant|pruning|thorn|thorns)\b/i;
  var APPLE_GENERIC_HOME_RE = /\b(storage|closet|organizer|shelf|shelves|drawer|wardrobe|clothes|clothing|outdoor|furniture|home|decor|apparel)\b/i;

  var BEATS_AUDIO_RE = /\b(headphone|headphones|earbud|earbuds|audio|wireless|earphone|earphones|sound|bluetooth|speaker|speakers|noise[\s-]cancelling|headset|studio|solo|pill|flex|fit[\s-]?pro|powerbeats|beats[\s-]?by|dre|buds)\b/i;
  var STANLEY_DRINKWARE_RE = /\b(cup|cups|tumbler|tumblers|bottle|bottles|mug|mugs|quencher|quenchers|thermos|drinkware|iceflow|straw|straws|flask|flasks|insulated|vacuum|hydration|water[\s-]bottle|40oz|30oz|20oz)\b/i;
  var VS_PINK_RE = /\b(victoria'?s?[\s-]?secret|vs)\b/i;
  var CROCS_UNAMBIGUOUS_RE = /(?:crocs|jibbitz|croclite|卡骆驰|洞洞鞋)/i;
  var CROCS_FOOTWEAR_RE = /(?:\b(?:shoe|shoes|sandal|sandals|clog|clogs|footwear|slipper|slippers|slide|slides|eva|foam|hole|holes|jibbitz|strap|charms?)\b|鞋|拖鞋|凉鞋|鞋花|配饰)/i;
  var CHANEL_UNAMBIGUOUS_RE = /(?:chanel|香奈儿)/i;
  var CHANEL_FASHION_RE = /(?:\b(?:bag|bags|perfume|fragrance|luxury|fashion|quilted|handbag|purse|tote|wallet|dress|cosmetic|cosmetics|beauty|jewelry|earring|earrings|brooch)\b|包|女包|手袋|香水|耳环|胸针|配饰|奢侈|菱格)/i;
  var NINJA_APPLIANCE_RE = /\b(air[\s-]?fryer|creami|blender|foodi|pot|cooker|grill|kitchen|toaster|coffee|oven|vacuum|appliance|smoothie|juicer|processor|airfryer)\b/i;
  var NINJA_COSTUME_RE = /\b(costume|halloween|sword|karate|warrior|toy|plush|cosplay|mask|party|dress[\s-]?up|outfit|martial[\s-]?arts|samurai)\b/i;
  var SHARK_APPLIANCE_RE = /\b(vacuum|vac|cordless|cleaner|cleaning|mop|steam|flexstyle|styler|hair[\s-]?dryer|robot|robotic|hydrovac|sweeper|filter|pet[\s-]?pro|navigator|rotator|apex|wandvac|stratos|vertex|lift[\s-]?away|appliance|purifier|blower)\b/i;
  var SHARK_TOY_RE = /\b(slipper|slippers|slide|slides|shoe|shoes|clog|clogs|footwear|plush|toy|toys|doll|pillow|blanket|costume|pajama|pajamas|clothes|clothing|apparel|shirt|t[\s-]?shirt|hoodie|hat|cap|ocean|sea|fish|animal|marine|party|inflatable|bath[\s-]?toy)\b/i;
  var RAYBAN_AVIATOR_RE = /\b(ray[\s-]?ban|rb\s?3025|rb3025|luxottica)\b/i;

  var RING_SMART_HOME_RE = /\b(doorbell|camera|cam|security|alarm|intercom|chime|floodlight|spotlight|stick[\s-]?up|amazon)\b/i;
  var RING_GENERIC_RE = /\b(ring[\s-]?light|led|selfie|tripod|key[\s-]?ring|keychain|holder|jewelry|gold|silver|diamond|wedding|finger|earring|towel|napkin|curtain|binder|gasket|seal|o-ring)\b/i;
  var LINK_ZELDA_RE = /\b(zelda|nintendo|hyrule|triforce|ganon|ganondorf|master[\s-]?sword|amiibo|video[\s-]?game|gaming|switch|cosplay)\b/i;
  var CELL_DBZ_RE = /\b(dragon[\s-]?ball|dbz|goku|vegeta|saiyan|frieza|piccolo|gohan|anime|manga|figure|figurine|cosplay)\b/i;
  var POWER_CSM_RE = /\b(chainsaw[\s-]?man|makima|denji|pochita|anime|manga|figure|figurine|cosplay)\b/i;
  var POLO_RALPH_RE = /\b(ralph[\s-]?lauren|lauren|prl|pony[\s-]?logo|big[\s-]?pony|polo[\s-]?bear)\b/i;
  var SWIFT_1989_RE = /\b(taylor|swift|swiftie|eras[\s-]?tour|taylor'?s[\s-]?version)\b/i;
  var TOAD_MARIO_RE = /\b(mario|luigi|nintendo|mushroom[\s-]?kingdom|yoshi|bowser|peach|kart|amiibo|video[\s-]?game|cosplay)\b/i;
  var JADE_BRATZ_RE = /\b(bratz|mga|doll|dolls|yasmin|cloe|sasha|dollhouse)\b/i;
  var ANNA_FROZEN_RE = /\b(disney|frozen|elsa|olaf|arendelle|princess|costume|cosplay|doll)\b/i;
  var QUEEN_BAND_RE = /\b(band|freddie[\s-]?mercury|bohemian[\s-]?rhapsody|rock[\s-]?band|tour|concert|album|vinyl|wembley|killer[\s-]?queen)\b/i;
  var QUEEN_GENERIC_RE = /\b(bed|sheet|sheets|mattress|duvet|comforter|blanket|pillow|size|bedding|dress|evening|gown|prom|bridal|tiara|bee|honey)\b/i;
  var CHARGER_DODGE_RE = /\b(dodge|mopar|hellcat|srt|scat[\s-]?pack|hemi|challenger|daytona|muscle[\s-]?car|bumper|grille|fender|spoiler|headlight|taillight|floor[\s-]?mat|car[\s-]?part|auto)\b/i;
  var CHARGER_USB_RE = /\b(usb|type[\s-]?c|lightning|wireless|magsafe|iphone|ipad|apple[\s-]?watch|macbook|laptop|power[\s-]?bank|wall[\s-]?adapter|cable|cord|gan|fast[\s-]?charg)\b/i;
  var CHARGE_FITBIT_RE = /\b(fitbit|fitness[\s-]?tracker|smart[\s-]?band|activity[\s-]?tracker|wristband)\b/i;
  var CHARGE_GENERIC_RE = /\b(usb|type[\s-]?c|cable|cord|adapter|power[\s-]?bank|fast[\s-]?charg|wireless[\s-]?charg|battery)\b/i;
  var KEN_BARBIE_RE = /\b(barbie|mattel|doll|dolls|dreamhouse|cosplay)\b/i;
  var ACE_ONEPIECE_RE = /\b(one[\s-]?piece|portgas|luffy|zoro|anime|manga|figure|figurine|cosplay)\b/i;
  var NEXT_LIFEPROOF_RE = /\b(lifeproof|otterbox|waterproof[\s-]?case|rugged[\s-]?case)\b/i;
  var YOGA_LENOVO_RE = /\b(lenovo|laptop|notebook|tablet|2-in-1|ultrabook|chromebook|thinkpad|ideapad)\b/i;
  var YOGA_FITNESS_RE = /\b(mat|leggings|pants|pant|pilates|fitness|meditation|stretch|block|pose|gym|workout)\b/i;
  var SWIFT_ACER_RE = /\b(acer|laptop|notebook|ultrabook|chromebook|predator|aspire|nitro)\b/i;

  var CJK_CHAR_RE = /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/;

  function isZhLang() {
    var docEl = document.documentElement;
    var lang = (docEl && (docEl.lang || (typeof docEl.getAttribute === 'function' && docEl.getAttribute('lang')))) || '';
    return /^zh/i.test(String(lang));
  }

  function buildCwsUrl(medium, campaign) {
    return (
      CWS_BASE_URL +
      '?utm_source=dropguard_web&utm_medium=' +
      encodeURIComponent(medium || 'web') +
      '&utm_campaign=' +
      encodeURIComponent(campaign || 'free_extension')
    );
  }

  function getApiBase() {
    var docEl = document.documentElement;
    var override =
      (typeof window.DROPGUARD_API_BASE === 'string' && window.DROPGUARD_API_BASE) ||
      (docEl && typeof docEl.getAttribute === 'function' && docEl.getAttribute('data-api-base')) ||
      DEFAULT_API_BASE;
    return String(override).replace(/\/+$/, '');
  }

  function generateUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.floor(Math.random() * 16);
      var v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getDeviceId() {
    try {
      if (window.localStorage) {
        var existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
        if (existing && /^[a-zA-Z0-9_-]{8,128}$/.test(existing)) {
          return existing;
        }
        var fresh = 'dg-web-' + generateUuid();
        window.localStorage.setItem(DEVICE_STORAGE_KEY, fresh);
        return fresh;
      }
    } catch (_err) {
      // ignore storage errors
    }
    return 'dg-web-' + generateUuid();
  }

  // Cloudflare Turnstile integration hook
  var turnstileState = {
    sitekey: '',
    widgetId: null,
    token: '',
    scriptLoading: false,
    scriptLoaded: false,
    onTokenCallback: null
  };

  function renderTurnstileWidget(sitekey) {
    var slot = document.getElementById('turnstile-slot');
    if (!slot || !sitekey) return;
    if (!window.turnstile || typeof window.turnstile.render !== 'function') return;
    if (turnstileState.widgetId !== null) {
      try {
        window.turnstile.reset(turnstileState.widgetId);
        return;
      } catch (_err) {
        turnstileState.widgetId = null;
      }
    }
    slot.innerHTML = '';
    turnstileState.widgetId = window.turnstile.render(slot, {
      sitekey: sitekey,
      theme: 'dark',
      callback: function (tok) {
        turnstileState.token = typeof tok === 'string' ? tok : '';
        if (turnstileState.token && typeof turnstileState.onTokenCallback === 'function') {
          var cb = turnstileState.onTokenCallback;
          cb(turnstileState.token);
        }
      },
      'expired-callback': function () {
        turnstileState.token = '';
      },
      'error-callback': function () {
        turnstileState.token = '';
      }
    });
  }

  function ensureTurnstile(sitekey) {
    var key = (sitekey || '').trim();
    if (!key) return;
    turnstileState.sitekey = key;
    if (turnstileState.scriptLoaded && window.turnstile) {
      renderTurnstileWidget(key);
      return;
    }
    if (turnstileState.scriptLoading) return;
    turnstileState.scriptLoading = true;
    var cbName = '__dropguardTurnstileOnload';
    window[cbName] = function () {
      turnstileState.scriptLoading = false;
      turnstileState.scriptLoaded = true;
      renderTurnstileWidget(turnstileState.sitekey);
    };
    var script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=' + cbName;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }

  window.dropguardTurnstile = {
    getToken: function () {
      return turnstileState.token || '';
    },
    reset: function () {
      turnstileState.token = '';
      if (turnstileState.widgetId !== null && window.turnstile && typeof window.turnstile.reset === 'function') {
        try {
          window.turnstile.reset(turnstileState.widgetId);
        } catch (_err) {
          // ignore reset errors
        }
      }
    },
    render: function (sitekey) {
      var slot = document.getElementById('turnstile-slot');
      if (slot && sitekey) {
        slot.setAttribute('data-turnstile-sitekey', sitekey);
      }
      ensureTurnstile(sitekey || (slot && slot.getAttribute('data-turnstile-sitekey')) || '');
    }
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function formatMoney(amount, currency) {
    var sym = CURRENCY_SYMBOLS[currency] || (currency + ' ');
    var fixed = Number.isFinite(amount) ? amount.toFixed(2) : '0.00';
    return sym + fixed;
  }

  function extractSourcingKeywords(title) {
    var cleanTitle = String(title || '').slice(0, 500);
    var sanitized = cleanTitle
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!sanitized) return '';
    var words = sanitized.split(' ');
    var filtered = words.filter(function (w) {
      return (w.length > 1 || /[\p{Script=Han}]/u.test(w)) && !STOP_WORDS.has(w.toLowerCase());
    });
    return filtered.slice(0, 5).join(' ') || cleanTitle.slice(0, 30);
  }

  function computeMarginMetrics(title, retailInput, currency) {
    var code = FX_TO_USD[currency] ? currency : 'USD';
    var fx = FX_TO_USD[code];
    var parsed = parseFloat(String(retailInput));
    var exceedsCap = Number.isFinite(parsed) && parsed > 0 && (parsed > MAX_NOMINAL_RETAIL_PRICE || parsed * fx > MAX_RETAIL_PRICE_USD);
    var retail = Number.isFinite(parsed) && parsed >= 0 && !exceedsCap
      ? Number(parsed.toFixed(2))
      : (exceedsCap ? Number((Math.min(MAX_NOMINAL_RETAIL_PRICE, MAX_RETAIL_PRICE_USD / fx)).toFixed(2)) : 0);

    var usd = retail * fx;
    var minFloorUsd = Math.min(2.0, usd * 0.25);
    var maxFloorUsd = Math.min(4.0, usd * 0.35);
    var costMinUsd = usd > 0 ? Math.max(minFloorUsd, usd * 0.18) : 0;
    var costMaxUsd = usd > 0 ? Math.max(maxFloorUsd, usd * 0.28) : 0;
    var shippingUsd = usd > 0 ? Math.min(4.8, Math.max(1.8, usd * 0.30)) : 0;

    var toLocal = function (usdVal) {
      return Number((usdVal / fx).toFixed(2));
    };

    var costMin = retail > 0 ? toLocal(costMinUsd) : 0;
    var costMax = retail > 0 ? toLocal(costMaxUsd) : 0;
    var avgCost = Number(((costMin + costMax) / 2).toFixed(2));
    var shipping = retail > 0 ? toLocal(shippingUsd) : 0;
    var grossProfit = Number((retail - avgCost - shipping).toFixed(2));
    var grossMarginPct = retail > 0 ? Number(((grossProfit / retail) * 100).toFixed(1)) : 0;
    var adSpendCap = grossProfit > 0 ? Number((grossProfit * 0.65).toFixed(2)) : 0;
    var breakevenRoas = adSpendCap > 0 && retail > 0 ? Number((retail / adSpendCap).toFixed(2)) : 0;
    var keywords = extractSourcingKeywords(title) || 'shopify winning product';

    return {
      currency: code,
      retailPrice: retail,
      exceedsCap: exceedsCap,
      costMin: costMin,
      costMax: costMax,
      shipping: shipping,
      grossProfit: grossProfit,
      grossMarginPct: grossMarginPct,
      adSpendCap: adSpendCap,
      breakevenRoas: breakevenRoas,
      keywords: keywords
    };
  }

  function isLocalContextValid(term, target, normalizedTitle) {
    var normTerm = String(term || '').toLowerCase().trim();
    var normTarget = String(target || '').toLowerCase().trim();

    if (normTarget === 'apple') {
      if (!APPLE_TECH_RE.test(normalizedTitle)) return false;
      if (APPLE_FRUIT_OR_GARDEN_RE.test(normalizedTitle)) return false;
      if (APPLE_GENERIC_HOME_RE.test(normalizedTitle) && !APPLE_STRONG_DEVICE_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'beats') {
      if (!BEATS_AUDIO_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'stanley') {
      if (!STANLEY_DRINKWARE_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'pink') {
      if (!VS_PINK_RE.test(normalizedTitle)) return false;
    }
    if (normTerm === 'crocs' || normTarget === 'crocs') {
      if (!CROCS_UNAMBIGUOUS_RE.test(normalizedTitle) && !CROCS_FOOTWEAR_RE.test(normalizedTitle)) return false;
    }
    if (normTerm === 'chanel' || normTarget === 'chanel') {
      if (!CHANEL_UNAMBIGUOUS_RE.test(normalizedTitle) && !CHANEL_FASHION_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'ninja') {
      if (!NINJA_APPLIANCE_RE.test(normalizedTitle) || NINJA_COSTUME_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'shark') {
      if (!SHARK_APPLIANCE_RE.test(normalizedTitle) || SHARK_TOY_RE.test(normalizedTitle)) return false;
    }
    if (normTarget.indexOf('aviator') !== -1) {
      if (!RAYBAN_AVIATOR_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'ring') {
      if (!RING_SMART_HOME_RE.test(normalizedTitle) || RING_GENERIC_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'link') {
      if (!LINK_ZELDA_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'cell') {
      if (!CELL_DBZ_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'power') {
      if (!POWER_CSM_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'polo') {
      if (!POLO_RALPH_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === '1989') {
      if (!SWIFT_1989_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'toad') {
      if (!TOAD_MARIO_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'jade') {
      if (!JADE_BRATZ_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'anna') {
      if (!ANNA_FROZEN_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'queen') {
      if (!QUEEN_BAND_RE.test(normalizedTitle) || QUEEN_GENERIC_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'charger') {
      if (!CHARGER_DODGE_RE.test(normalizedTitle) || CHARGER_USB_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'charge') {
      if (!CHARGE_FITBIT_RE.test(normalizedTitle)) return false;
      if (CHARGE_GENERIC_RE.test(normalizedTitle) && normalizedTitle.indexOf('fitbit') === -1) return false;
    }
    if (normTarget === 'ken') {
      if (!KEN_BARBIE_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'ace') {
      if (!ACE_ONEPIECE_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'next') {
      if (!NEXT_LIFEPROOF_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'yoga') {
      if (!YOGA_LENOVO_RE.test(normalizedTitle) || YOGA_FITNESS_RE.test(normalizedTitle)) return false;
    }
    if (normTarget === 'swift') {
      if (!SWIFT_ACER_RE.test(normalizedTitle)) return false;
    }

    return true;
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function matchLocalTarget(normalizedTitle, strippedTitle, target) {
    var normTarget = String(target || '').toLowerCase().trim();
    if (!normTarget) return false;

    if (CJK_CHAR_RE.test(normTarget)) {
      return normalizedTitle.indexOf(normTarget) !== -1;
    }

    var escaped = escapeRegExp(normTarget).replace(/[\s-]+/g, '[\\s-]+');
    var re = new RegExp('(?:^|[^a-z0-9])' + escaped + '(?:$|[^a-z0-9])', 'i');
    if (re.test(normalizedTitle)) return true;

    var noAposTarget = normTarget.replace(/['’]/g, '');
    if (noAposTarget !== normTarget) {
      var escapedNoApos = escapeRegExp(noAposTarget).replace(/[\s-]+/g, '[\\s-]+');
      var reNoApos = new RegExp('(?:^|[^a-z0-9])' + escapedNoApos + '(?:$|[^a-z0-9])', 'i');
      if (reNoApos.test(strippedTitle)) return true;
    }

    return false;
  }

  function runLocalTroFallback(title, reason) {
    var entries = window.DROPGUARD_LOCAL_TRO_ENTRIES;
    if (!Array.isArray(entries) || entries.length === 0) return null;

    var safeTitle = String(title || '').slice(0, 500);
    var normalizedTitle = safeTitle.toLowerCase().replace(/\s+/g, ' ').trim();
    var strippedTitle = normalizedTitle.replace(/['’]/g, '');
    var matches = [];

    for (var i = 0; i < entries.length; i += 1) {
      var entry = entries[i];
      if (!entry || !entry.term) continue;
      var targets = [entry.term];
      if (Array.isArray(entry.aliases)) {
        for (var j = 0; j < entry.aliases.length; j += 1) {
          targets.push(entry.aliases[j]);
        }
      }

      for (var k = 0; k < targets.length; k += 1) {
        var tgt = targets[k];
        if (!matchLocalTarget(normalizedTitle, strippedTitle, tgt)) continue;
        if (!isLocalContextValid(entry.term, tgt, normalizedTitle)) continue;

        matches.push({
          term: entry.term,
          matched_text: tgt,
          similarity: 1.0,
          match_type: tgt === entry.term ? 'EXACT' : 'PHONETIC_OR_ALIAS',
          owner: entry.owner || '',
          category: entry.category || '',
          lawsuit_risk: entry.lawsuitRisk || 'EXTREME',
          description: entry.description || ''
        });
        break;
      }
    }

    var isZh = isZhLang();
    var riskLevel = matches.length > 0 ? 'DANGER' : 'SAFE';
    var riskScore = matches.length > 0 ? Math.min(100, 90 + matches.length * 3) : 5;
    var summary;

    if (matches.length > 0) {
      summary = isZh
        ? '【本地离线预览】匹配到 ' + matches.length + ' 个高危 EXTREME 品牌/TRO 权利词。完整 10 万+ USPTO 数据库与模糊拼写检测需恢复实时 API 连接后执行。'
        : '[Offline Local Preview] Matched ' + matches.length + ' verified EXTREME TRO/trademark target(s). Reconnect to the live API for full 100,000+ USPTO D1 and fuzzy variant screening.';
    } else {
      summary = isZh
        ? '【本地离线预览】未在精选高危 EXTREME TRO 词库中发现直接命中。完整 10 万+ USPTO 词库及模糊拼写变体检测需在线访问实时 API。'
        : '[Offline Local Preview] No direct hit found in the verified EXTREME TRO subset. Reconnect to the live API for full 100,000+ USPTO D1 and fuzzy variant screening.';
    }

    return {
      risk_level: riskLevel,
      risk_score: riskScore,
      detected_terms: matches,
      summary: summary,
      product_title_analyzed: safeTitle,
      is_offline_fallback: true,
      fallback_reason: reason
    };
  }

  function initMobileNav() {
    var toggle = document.getElementById('mobile-menu-toggle');
    var drawer = document.getElementById('mobile-nav-drawer');
    if (!toggle || !drawer) return;

    var isOpen = false;
    function setOpen(next) {
      isOpen = Boolean(next);
      if (isOpen) {
        drawer.classList.remove('hidden');
      } else {
        drawer.classList.add('hidden');
      }
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      setOpen(!isOpen);
    });

    if (typeof drawer.querySelectorAll === 'function') {
      var links = drawer.querySelectorAll('a');
      if (links && typeof links.forEach === 'function') {
        links.forEach(function (a) {
          a.addEventListener('click', function () {
            setOpen(false);
          });
        });
      }
    }
  }

  function initTrademarkChecker() {
    var form = document.getElementById('ip-check-form');
    var input = document.getElementById('ip-title-input');
    var submitBtn = document.getElementById('ip-submit-btn');
    var resultBox = document.getElementById('ip-result');
    var slot = document.getElementById('turnstile-slot');

    if (!form || !input || !submitBtn || !resultBox) return;

    var isZh = isZhLang();
    var pendingAutoScanTitle = '';
    var sitekey = slot ? (slot.getAttribute('data-turnstile-sitekey') || '').trim() : '';

    if (sitekey) {
      ensureTurnstile(sitekey);
    }

    function getShareUrl(queryTitle) {
      var basePath = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
      var origin = 'https://dropguard.pages.dev';
      if (window.location && typeof window.location.origin === 'string' && window.location.origin !== 'null') {
        origin = window.location.origin;
      }
      return origin + basePath + '?q=' + encodeURIComponent(queryTitle);
    }

    function syncUrlQuery(queryTitle) {
      if (!window.location || typeof window.location.pathname !== 'string') return;
      if (!window.history || typeof window.history.replaceState !== 'function') return;
      if (window.location.pathname.indexOf('/trademark-checker') === -1) return;

      try {
        var sp = new URLSearchParams(window.location.search || '');
        sp.delete('title');
        sp.set('q', queryTitle);
        var nextUrl = window.location.pathname + '?' + sp.toString() + (window.location.hash || '');
        window.history.replaceState(null, '', nextUrl);
      } catch (_err) {
        // ignore replaceState restrictions
      }
    }

    function renderTurnstilePrompt(titleHint, isFailureRetry) {
      resultBox.innerHTML = '';
      resultBox.classList.remove('hidden');
      var card = el('div', 'rounded-xl border border-brand-500/40 bg-slate-900/90 p-4 text-sm text-slate-200 space-y-2');
      var heading = el(
        'div',
        'font-semibold text-brand-300',
        isZh ? '请先完成 Cloudflare 安全验证' : 'Complete Security Check to Scan'
      );
      var msg = isFailureRetry
        ? (isZh
            ? '人机验证未通过或已过期，请完成上方的 Cloudflare Turnstile 验证后再提交检索。'
            : 'Cloudflare Turnstile verification expired or could not be verified. Please complete the check above and retry.')
        : (isZh
            ? '请先完成上方的 Cloudflare 安全验证，验证通过后将自动排查「' + titleHint + '」。'
            : 'Complete the Cloudflare security check above to run your scan for "' + titleHint + '".');
      card.appendChild(heading);
      card.appendChild(el('p', 'text-slate-300 leading-relaxed', msg));
      resultBox.appendChild(card);
    }

    function renderError(message, code) {
      resultBox.innerHTML = '';
      resultBox.classList.remove('hidden');
      var card = el('div', 'rounded-xl border border-amber-500/40 bg-amber-950/30 p-4 text-sm text-amber-100 space-y-2');
      var titleText;
      if (code === 'RATE_LIMITED') {
        titleText = isZh ? '已达今日网页端免费限额' : 'Daily Web Limit Reached';
      } else {
        titleText = isZh ? '未能完成本次检索' : 'Check Could Not Complete';
      }
      var title = el('div', 'font-semibold text-amber-300', titleText);
      var body = el('p', 'text-amber-100/90 leading-relaxed', message);
      card.appendChild(title);
      card.appendChild(body);
      resultBox.appendChild(card);
    }

    function renderResult(data, queryTitle) {
      resultBox.innerHTML = '';
      resultBox.classList.remove('hidden');

      var level = String(data.risk_level || 'SAFE').toUpperCase();
      var score = typeof data.risk_score === 'number' ? data.risk_score : 0;
      var matches = Array.isArray(data.detected_terms)
        ? data.detected_terms
        : (Array.isArray(data.matched_entities) ? data.matched_entities : []);

      var labels = isZh
        ? {
            DANGER: 'DANGER — 高危商标 / TRO 侵权风险',
            WARNING: 'WARNING — 疑似关联商标，请核查语境',
            SAFE: 'SAFE — 暂未匹配 USPTO / TRO 高危词'
          }
        : {
            DANGER: 'DANGER — High TRO / Trademark Risk',
            WARNING: 'WARNING — Review Trademark Context',
            SAFE: 'SAFE — No USPTO / TRO Match Found'
          };

      var tone = {
        DANGER: {
          border: 'border-red-500/50',
          bg: 'bg-red-950/35',
          badge: 'bg-red-500/20 text-red-300 border-red-500/40',
          score: 'text-red-400',
          label: labels.DANGER
        },
        WARNING: {
          border: 'border-amber-500/50',
          bg: 'bg-amber-950/30',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          score: 'text-amber-400',
          label: labels.WARNING
        },
        SAFE: {
          border: 'border-emerald-500/40',
          bg: 'bg-emerald-950/25',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          score: 'text-emerald-400',
          label: labels.SAFE
        }
      }[level] || {
        border: 'border-slate-700',
        bg: 'bg-slate-900/70',
        badge: 'bg-slate-800 text-slate-200 border-slate-700',
        score: 'text-white',
        label: level
      };

      var wrapper = el('div', 'rounded-xl border p-4 space-y-3 ' + tone.border + ' ' + tone.bg);

      if (data.is_offline_fallback) {
        var offlineTitle = data.fallback_reason === 'rate_limit'
          ? (isZh ? '实时 API 限流（HTTP 429）— 已切换本地 EXTREME TRO 精选库预览' : 'Live API Rate-Limited (429) — Local EXTREME TRO Preview')
          : (isZh ? '网络离线或 API 不可达 — 已切换本地 EXTREME TRO 精选库预览' : 'Offline / API Unavailable — Local EXTREME TRO Preview');
        var offlineBanner = el('div', 'rounded-lg border border-sky-500/40 bg-sky-950/40 px-3 py-2 text-xs text-sky-200', offlineTitle);
        wrapper.appendChild(offlineBanner);
      }

      var topRow = el('div', 'flex flex-wrap items-center justify-between gap-2');
      var badge = el('span', 'inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold ' + tone.badge, tone.label);
      var scoreText = (isZh ? '风险评分：' : 'Threat Score: ') + score + ' / 100';
      var scoreEl = el('div', 'text-sm font-bold tabular-nums ' + tone.score, scoreText);
      topRow.appendChild(badge);
      topRow.appendChild(scoreEl);
      wrapper.appendChild(topRow);

      var queryRow = el('div', 'flex flex-wrap items-center justify-between gap-2');
      var queried = el('div', 'text-xs text-slate-400', (isZh ? '已排查标题：' : 'Checked title: ') + '"' + queryTitle + '"');
      var copyBtn = el(
        'button',
        'min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition',
        isZh ? '复制分享链接' : 'Copy Share Link'
      );
      copyBtn.type = 'button';
      copyBtn.addEventListener('click', function () {
        var shareUrl = getShareUrl(queryTitle);
        if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(shareUrl).then(function () {
            copyBtn.textContent = isZh ? '已复制链接' : 'Copied!';
          }).catch(function () {
            copyBtn.textContent = shareUrl;
          });
        } else {
          copyBtn.textContent = shareUrl;
        }
      });
      queryRow.appendChild(queried);
      queryRow.appendChild(copyBtn);
      wrapper.appendChild(queryRow);

      if (data.summary || data.recommendation) {
        wrapper.appendChild(el('p', 'text-sm text-slate-200 leading-relaxed', data.summary || data.recommendation));
      } else if (level === 'SAFE') {
        wrapper.appendChild(
          el(
            'p',
            'text-sm text-slate-200 leading-relaxed',
            isZh
              ? '当前标题未命中已知高危 USPTO 商标或美国联邦 TRO 权利词，上架前仍建议核查包装图与外观专利。'
              : 'No high-risk USPTO brand or Illinois TRO trademark hit detected in the product title. Verify packaging photos and domain copy separately.'
          )
        );
      }

      if (matches.length > 0) {
        var list = el('div', 'space-y-2 pt-1');
        matches.forEach(function (m) {
          var item = el('div', 'rounded-lg bg-slate-950/75 border border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2');
          var left = el('div', 'space-y-0.5');
          var termLine = el('div', 'text-sm font-semibold text-white', (m.term || m.matched_term || 'Matched Trademark') + (m.owner ? ' — ' + m.owner : ''));
          var metaParts = [];
          if (m.category) metaParts.push(m.category);
          if (m.lawsuit_risk) metaParts.push((isZh ? '诉讼风险: ' : 'Lawsuit Risk: ') + m.lawsuit_risk);
          if (m.match_type) metaParts.push(m.match_type);
          if (m.matched_text) metaParts.push((isZh ? '命中词: ' : 'Hit: ') + m.matched_text);
          var meta = el('div', 'text-xs text-slate-400', metaParts.join(' | '));
          left.appendChild(termLine);
          if (metaParts.length > 0) left.appendChild(meta);
          if (m.description) left.appendChild(el('div', 'text-xs text-slate-300/90 pt-0.5', m.description));

          var right = el(
            'div',
            'text-xs font-semibold tabular-nums text-brand-400 shrink-0',
            typeof m.similarity === 'number'
              ? Math.round(m.similarity * (m.similarity <= 1 ? 100 : 1)) + (isZh ? '% 匹配' : '% match')
              : (isZh ? '已命中' : 'Matched')
          );
          item.appendChild(left);
          item.appendChild(right);
          list.appendChild(item);
        });
        wrapper.appendChild(list);
      }

      if (level === 'DANGER') {
        var dangerCta = el('div', 'rounded-xl border border-rose-500/50 bg-rose-950/60 p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3');
        var dangerCopy = el('div', 'space-y-1');
        dangerCopy.appendChild(
          el(
            'div',
            'text-xs font-bold text-rose-200',
            isZh ? '高危预警：请勿直接投放广告或上架高风险 SKU' : 'High-Risk Alert: Screen Variants & Store Catalogs Before Listing'
          )
        );
        dangerCopy.appendChild(
          el(
            'p',
            'text-xs text-rose-100/90 leading-relaxed',
            isZh
              ? '安装免费 DropGuard Chrome 插件，在选品或浏览独立站时自动拦截变体拼写、隐藏词并一键批量排查 30+ 商品。'
              : 'Install the free DropGuard Chrome extension to catch hidden variants and batch-scan 30+ store listings before launching ads or PayPal/Stripe checkout.'
          )
        );
        var dangerBtn = el(
          'a',
          'shrink-0 min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg transition',
          isZh ? '免费安装 Chrome 防侵权插件' : 'Install Free Chrome Extension'
        );
        dangerBtn.href = buildCwsUrl('trademark_result_danger', 'danger_escalation');
        dangerBtn.target = '_blank';
        dangerBtn.rel = 'noopener noreferrer';
        dangerCta.appendChild(dangerCopy);
        dangerCta.appendChild(dangerBtn);
        wrapper.appendChild(dangerCta);
      } else {
        var ctaBar = el('div', 'pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs');
        ctaBar.appendChild(
          el(
            'span',
            'text-slate-400',
            isZh ? '想 1 键批量扫描竞品全店 30+ 商品侵权风险？' : 'Need to batch-scan 30+ Shopify store listings in 1 click?'
          )
        );
        var ctaLink = el(
          'a',
          'font-semibold text-brand-400 hover:text-brand-300 underline underline-offset-2',
          isZh ? '免费安装 Chrome 扩展' : 'Install Free Chrome Extension'
        );
        ctaLink.href = buildCwsUrl(level === 'WARNING' ? 'trademark_result_warning' : 'trademark_result_safe', 'trademark_result');
        ctaLink.target = '_blank';
        ctaLink.rel = 'noopener noreferrer';
        ctaBar.appendChild(ctaLink);
        wrapper.appendChild(ctaBar);
      }

      resultBox.appendChild(wrapper);
    }

    async function runIpCheck(rawTitle) {
      var title = String(rawTitle || '').trim().slice(0, 500);
      if (!title) {
        renderError(
          isZh ? '请输入商品标题或品牌关键词后再开始排查。' : 'Enter a product title or brand phrase to run a trademark check.',
          'INVALID_REQUEST'
        );
        return;
      }

      syncUrlQuery(title);

      submitBtn.disabled = true;
      var origLabel = submitBtn.textContent;
      submitBtn.textContent = isZh ? '排查中...' : 'Scanning...';

      try {
        var payload = { product_title: title };
        var tsToken = window.dropguardTurnstile.getToken();
        if (tsToken) {
          payload.cf_turnstile_response = tsToken;
        }

        var res = await fetch(getApiBase() + '/api/v1/ip-check', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Device-Id': getDeviceId(),
            'X-DropGuard-Client': 'web'
          },
          body: JSON.stringify(payload)
        });

        var data = null;
        try {
          data = await res.json();
        } catch (_parseErr) {
          data = null;
        }

        if (!res.ok) {
          if (res.status === 403 && data && data.error === 'TURNSTILE_FAILED') {
            if (sitekey) {
              window.dropguardTurnstile.render(sitekey);
            }
            renderTurnstilePrompt(title, true);
            return;
          }

          if (res.status === 429) {
            var rateLimitFallback = runLocalTroFallback(title, 'rate_limit');
            if (rateLimitFallback) {
              renderResult(rateLimitFallback, title);
              return;
            }
          }

          var errMsg = (data && (data.message || data.error)) || 'API returned HTTP ' + res.status;
          renderError(errMsg, data && data.error);
          return;
        }

        renderResult(data || {}, title);
      } catch (_netErr) {
        var netFallback = runLocalTroFallback(title, 'network');
        if (netFallback) {
          renderResult(netFallback, title);
        } else {
          renderError(
            isZh
              ? '当前无法连接 DropGuard 实时 API，请检查网络或使用 Chrome 扩展。'
              : 'Unable to reach the DropGuard API right now. Check your network connection or try the free Chrome Extension.',
            'NETWORK_ERROR'
          );
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origLabel;
        window.dropguardTurnstile.reset();
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      pendingAutoScanTitle = '';
      runIpCheck(input.value);
    });

    var chips = typeof document.querySelectorAll === 'function' ? document.querySelectorAll('[data-ip-sample]') : [];
    if (chips && typeof chips.forEach === 'function') {
      chips.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var sample = btn.getAttribute('data-ip-sample') || '';
          input.value = sample;
          pendingAutoScanTitle = '';
          runIpCheck(sample);
        });
      });
    }

    // URL ?q= / ?title= auto-scan support with Turnstile wait
    var initialQuery = '';
    if (window.location && typeof window.location.search === 'string' && window.location.search) {
      try {
        var urlParams = new URLSearchParams(window.location.search);
        initialQuery = (urlParams.get('q') || urlParams.get('title') || '').trim().slice(0, 500);
      } catch (_qsErr) {
        initialQuery = '';
      }
    }

    if (initialQuery) {
      input.value = initialQuery;
      if (sitekey && !window.dropguardTurnstile.getToken()) {
        pendingAutoScanTitle = initialQuery;
        turnstileState.onTokenCallback = function () {
          if (pendingAutoScanTitle) {
            var targetTitle = pendingAutoScanTitle;
            pendingAutoScanTitle = '';
            runIpCheck(targetTitle);
          }
        };
        renderTurnstilePrompt(initialQuery, false);
      } else {
        runIpCheck(initialQuery);
      }
    }
  }

  function initMarginCalculator() {
    var form = document.getElementById('margin-calc-form');
    var titleInput = document.getElementById('margin-title-input');
    var priceInput = document.getElementById('margin-price-input');
    var currencySelect = document.getElementById('margin-currency-select');

    if (!form || !titleInput || !priceInput || !currencySelect) return;

    var isZh = isZhLang();
    var costRangeEl = document.getElementById('margin-cost-range');
    var shippingEl = document.getElementById('margin-shipping');
    var profitEl = document.getElementById('margin-profit');
    var pctEl = document.getElementById('margin-pct');
    var cpaEl = document.getElementById('margin-cpa');
    var roasEl = document.getElementById('margin-roas');
    var adviceEl = document.getElementById('margin-advice');
    var keywordsEl = document.getElementById('margin-keywords');
    var link1688 = document.getElementById('link-1688');
    var linkAli = document.getElementById('link-aliexpress');
    var linkTaobao = document.getElementById('link-taobao');
    var linkTrademark = document.getElementById('margin-check-trademark-link');

    function updateCalculation() {
      var m = computeMarginMetrics(titleInput.value, priceInput.value, currencySelect.value);

      if (costRangeEl) {
        costRangeEl.textContent = formatMoney(m.costMin, m.currency) + ' – ' + formatMoney(m.costMax, m.currency);
      }
      if (shippingEl) {
        shippingEl.textContent = formatMoney(m.shipping, m.currency);
      }
      if (profitEl) {
        profitEl.textContent = formatMoney(m.grossProfit, m.currency);
        profitEl.className = 'text-xl font-bold tabular-nums ' + (m.grossProfit > 0 ? 'text-emerald-400' : 'text-red-400');
      }
      if (pctEl) {
        pctEl.textContent = m.grossMarginPct.toFixed(1) + (isZh ? '% 毛利率' : '% margin');
      }
      if (cpaEl) {
        cpaEl.textContent = formatMoney(m.adSpendCap, m.currency);
      }
      if (roasEl) {
        roasEl.textContent = m.breakevenRoas > 0
          ? m.breakevenRoas.toFixed(2) + (isZh ? 'x 保本 ROAS' : 'x ROAS floor')
          : 'N/A';
      }
      if (keywordsEl) {
        keywordsEl.textContent = m.keywords;
      }
      if (adviceEl) {
        if (m.exceedsCap) {
          adviceEl.textContent = isZh
            ? '输入售价已超过 $1,000,000 USD 等值上限，已自动按上限封顶测算。'
            : 'Retail price exceeds the $1,000,000 USD equivalent ceiling and was capped to match API limits.';
          adviceEl.className = 'mt-3 text-xs text-amber-200 bg-amber-950/35 border border-amber-500/30 rounded-lg px-3 py-2';
        } else if (m.grossProfit <= 0) {
          adviceEl.textContent = isZh
            ? '扣除出厂成本与跨境小包运费后毛利为零或亏损，建议提高客单价或组合销售。'
            : 'Negative or zero margin after factory cost and shipping. Raise retail price or bundle units.';
          adviceEl.className = 'mt-3 text-xs text-red-300 bg-red-950/35 border border-red-500/30 rounded-lg px-3 py-2';
        } else {
          adviceEl.textContent = isZh
            ? '建议将 Meta / TikTok 单次获客成本控制在 ' + formatMoney(m.adSpendCap, m.currency) + ' 以内（毛利的 65%），以预留退货与手续费缓冲。'
            : 'Keep Meta/TikTok CPA at or below ' + formatMoney(m.adSpendCap, m.currency) + ' (65% of gross profit) to stay profitable before returns.';
          adviceEl.className = 'mt-3 text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-2';
        }
      }

      var encoded = encodeURIComponent(m.keywords);
      if (link1688) link1688.href = 'https://s.1688.com/selloffer/offer_search.htm?keywords=' + encoded;
      if (linkAli) linkAli.href = 'https://www.aliexpress.com/wholesale?SearchText=' + encoded;
      if (linkTaobao) linkTaobao.href = 'https://s.taobao.com/search?q=' + encoded;

      if (linkTrademark) {
        var rawTitle = String(titleInput.value || '').trim().slice(0, 500) || m.keywords;
        var checkerBase = isZh ? '/zh/trademark-checker/' : '/trademark-checker/';
        linkTrademark.href = checkerBase + '?q=' + encodeURIComponent(rawTitle);
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      updateCalculation();
    });

    titleInput.addEventListener('input', updateCalculation);
    priceInput.addEventListener('input', updateCalculation);
    currencySelect.addEventListener('change', updateCalculation);

    var samples = typeof document.querySelectorAll === 'function' ? document.querySelectorAll('[data-margin-sample]') : [];
    if (samples && typeof samples.forEach === 'function') {
      samples.forEach(function (btn) {
        btn.addEventListener('click', function () {
          titleInput.value = btn.getAttribute('data-margin-title') || '';
          priceInput.value = btn.getAttribute('data-margin-price') || '39.99';
          currencySelect.value = btn.getAttribute('data-margin-currency') || 'USD';
          updateCalculation();
        });
      });
    }

    updateCalculation();
  }

  function initAnalyticsTracking() {
    if (typeof document === 'undefined' || !document.addEventListener) return;
    document.addEventListener('click', function (evt) {
      var target = evt.target && typeof evt.target.closest === 'function' ? evt.target.closest('a[href]') : null;
      if (!target) return;
      var href = target.getAttribute('href') || '';
      if (href.indexOf('chromewebstore.google.com') !== -1 && typeof window.gtag === 'function') {
        try {
          var parsed = new URL(href, window.location.origin);
          window.gtag('event', 'cws_install_click', {
            utm_medium: parsed.searchParams.get('utm_medium') || 'web',
            utm_campaign: parsed.searchParams.get('utm_campaign') || 'free_extension',
            page_path: window.location.pathname,
            page_lang: isZhLang() ? 'zh' : 'en'
          });
        } catch (_err) {
          // ignore analytics errors
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initAnalyticsTracking();
    initTrademarkChecker();
    initMarginCalculator();
  });
})();
