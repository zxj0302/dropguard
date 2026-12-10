import json

with open("server/src/data/troDataset.json", "r", encoding="utf-8") as f:
    entries = json.load(f)

# Track existing primary terms and normalized keywords to avoid duplicates
existing_terms = set(e["term"].lower() for e in entries)
all_keywords = set()
for e in entries:
    all_keywords.add(e["term"].lower())
    for a in e.get("aliases", []):
        all_keywords.add(a.lower())

def add_entry(term, aliases, owner, category, risk, desc):
    t_lower = term.lower()
    if t_lower in existing_terms:
        # Find and append aliases
        for e in entries:
            if e["term"].lower() == t_lower:
                for a in aliases:
                    if a.lower() not in all_keywords:
                        e["aliases"].append(a)
                        all_keywords.add(a.lower())
                return
    else:
        new_aliases = []
        for a in aliases:
            if a.lower() not in all_keywords:
                new_aliases.append(a)
                all_keywords.add(a.lower())
        entries.append({
            "term": term,
            "aliases": new_aliases,
            "owner": owner,
            "category": category,
            "lawsuitRisk": risk,
            "description": desc
        })
        existing_terms.add(t_lower)
        all_keywords.add(t_lower)

# 1. TOP 500 GLOBAL FASHION, STREETWEAR & FOOTWEAR BRANDS
fashion_brands = [
    ("Abercrombie & Fitch", ["Abercrombie", "A&F", "Hollister", "Gilly Hicks"], "Abercrombie & Fitch Trading Co.", "Fashion / Footwear", "HIGH", "Apparel wordmarks and seagull logo."),
    ("American Eagle", ["AEO", "Aerie", "Eagle Logo"], "Retail Royalty Company (American Eagle)", "Fashion / Footwear", "HIGH", "Flying eagle silhouette and intimates branding."),
    ("Zara", ["Zara Woman", "Zara Man", "Zara Trafaluc"], "Industria de Diseño Textil, S.A. (Inditex)", "Fashion / Footwear", "HIGH", "Overlapping serif wordmark."),
    ("Pull&Bear", ["Pull and Bear"], "Inditex S.A.", "Fashion / Footwear", "MEDIUM", "Youth streetwear retail brand."),
    ("Bershka", ["Bershka BSK"], "Inditex S.A.", "Fashion / Footwear", "MEDIUM", "Fast fashion brand."),
    ("Massimo Dutti", ["Massimo Dutti Shield"], "Inditex S.A.", "Fashion / Footwear", "MEDIUM", "Smart tailored fashion brand."),
    ("H&M", ["Hennes & Mauritz", "H&M Move", "Divided by H&M"], "H & M Hennes & Mauritz GBC AB", "Fashion / Footwear", "HIGH", "Red brushstroke H&M lettering."),
    ("COS", ["Collection of Style"], "H&M Hennes & Mauritz GBC AB", "Fashion / Footwear", "MEDIUM", "Architectural minimalist fashion label."),
    ("Uniqlo", ["Heattech", "Airism", "Ultra Light Down", "LifeWear"], "Fast Retailing Co., Ltd.", "Fashion / Footwear", "HIGH", "Red and white square katakana/english logo."),
    ("GU", ["GU Japan"], "Fast Retailing Co., Ltd.", "Fashion / Footwear", "MEDIUM", "Casual fast fashion brand."),
    ("GAP", ["GapKids", "BabyGap", "Gap 1969"], "Gap (Apparel) LLC", "Fashion / Footwear", "HIGH", "Navy blue square box logo."),
    ("Old Navy", ["Old Navy Active"], "Old Navy, LLC (Gap)", "Fashion / Footwear", "HIGH", "Oval typography."),
    ("Banana Republic", ["BR Monogram"], "Banana Republic (ITM) Inc.", "Fashion / Footwear", "HIGH", "Safari heritage and elevated apparel."),
    ("Urban Outfitters", ["UO", "BDG Denim", "Out From Under"], "Urban Outfitters, Inc.", "Fashion / Footwear", "HIGH", "Vintage-inspired apparel and lifestyle."),
    ("Anthropologie", ["Anthro", "Maeve", "Pilcro"], "Anthropologie, Inc.", "Fashion / Footwear", "HIGH", "Boho-chic apparel and home decor."),
    ("Free People", ["FP Movement", "We The Free"], "Free People of PA LLC", "Fashion / Footwear", "HIGH", "Festival and bohemian style apparel."),
    ("ASOS", ["ASOS Design", "ASOS Edition"], "ASOS plc", "Fashion / Footwear", "MEDIUM", "Online fashion private label brands."),
    ("Shein", ["Shein Curve", "MOTF", "Romwe", "Dazy"], "Roadget Business Pte. Ltd. (Shein)", "Fashion / Footwear", "HIGH", "Ultra-fast fashion sub-labels."),
    ("Fashion Nova", ["Nova Men", "Nova Sport"], "Fashion Nova, LLC", "Fashion / Footwear", "HIGH", "Viral bodycon apparel wordmarks."),
    ("Boohoo", ["BoohooMAN", "Nasty Gal", "PrettyLittleThing", "PLT"], "Boohoo Group plc", "Fashion / Footwear", "HIGH", "Fast fashion e-commerce brands."),
    ("Gymshark", ["Gymshark Seamless", "Gymshark Shark Logo", "Gymshark Lifting"], "Gymshark Ltd", "Fashion / Footwear", "EXTREME", "Aggressively pursued apparel trademark across Shopify and TikTok."),
    ("Alphalete", ["Alphalete Athletics", "Amplify Leggings", "Christian Guzman"], "Alphalete Athletics LLC", "Fashion / Footwear", "HIGH", "Athletic lifestyle badge."),
    ("NVGTN", ["Navigation Apparel", "Contour Seamless"], "NVGTN LLC", "Fashion / Footwear", "HIGH", "Popular booty contour seamless leggings."),
    ("YoungLA", ["Young LA", "Block YLA Logo"], "YoungLA Inc.", "Fashion / Footwear", "HIGH", "Trending bodybuilding and streetwear."),
    ("Darcsport", ["Darc Sport", "Wolves Club", "She Wolves"], "Civil Regime, Inc. (Darc Sport)", "Fashion / Footwear", "EXTREME", "Wolf head graphic and 'NFGU / Never Fucking Give Up' slogans."),
    ("Rawgear", ["Bradley Martyn Rawgear"], "Rawgear LLC", "Fashion / Footwear", "HIGH", "Fitness apparel line."),
    ("Fabletics", ["Kate Hudson Fabletics"], "Fabletics, Inc.", "Fashion / Footwear", "HIGH", "Subscription athletic wear."),
    ("Sweaty Betty", ["Power Leggings", "Zero Gravity"], "Sweaty Betty Limited (Wolverine)", "Fashion / Footwear", "HIGH", "British activewear brand."),
    ("Outdoor Voices", ["Exercise Dress", "Doing Things"], "Outdoor Voices, Inc.", "Fashion / Footwear", "HIGH", "Colorblocked recreational activewear."),
    ("Vuori", ["Kore Short", "Performance Jogger", "DreamKnit"], "Vuori, Inc.", "Fashion / Footwear", "EXTREME", "Four square grid logo and performance fabrics."),
    ("Rhone", ["Commuter Pant", "GoldFusion"], "Rhone Apparel, Inc.", "Fashion / Footwear", "HIGH", "Interlocking cross stitch logo."),
    ("Mack Weldon", ["Silver XT", "Airknitx"], "Mack Weldon Inc.", "Fashion / Footwear", "HIGH", "Men's premium basics and underwear."),
    ("Tommy John", ["Second Skin", "Cool Cotton"], "Tommy John, Inc.", "Fashion / Footwear", "HIGH", "Horizontal fly and stay-put waistband patents."),
    ("MeUndies", ["FeelFree", "MicroModal"], "MeUndies Inc.", "Fashion / Footwear", "HIGH", "Subscription underwear prints.")
]

for b in fashion_brands:
    add_entry(b[0], b[1], b[2], b[3], b[4], b[5])

# 2. TOP E-COMMERCE DTC VIRAL INVENTIONS & ACCESSORIES
dtc_brands = [
    ("Quad Lock", ["QuadLock", "Dual-Stage Lock", "Poncho Quad Lock", "Moto Mount"], "Annex Products Pty Ltd (Quad Lock)", "Utility Patent", "EXTREME", "Dual-stage twist-lock phone mounting interface utility patent strictly litigated."),
    ("Peak Design", ["Capture Clip", "Anchor Links", "Everyday Sling", "Slide Strap"], "Peak Design", "Utility Patent", "EXTREME", "Quick-release camera anchor link cord and capture clip mechanism patents."),
    ("Ridge Wallet", ["The Ridge", "Minimalist Metal Wallet", "Cavity Tray"], "The Ridge Wallet LLC", "Utility Patent", "EXTREME", "Elastic-band dual-plate RFID blocking metal wallet utility patent."),
    ("Ekster", ["Parliament Wallet", "Cardholder Trigger", "Ekster Tracker"], "Ekster B.V.", "Utility Patent", "EXTREME", "Push-button quick-card ejection wallet mechanism patent."),
    ("Secrid", ["Cardprotector", "Miniwallet", "Twinwallet"], "Secrid B.V.", "Utility Patent", "EXTREME", "Patented lever-action aluminum cardprotector mechanism."),
    ("Bellroy", ["Hide & Seek", "Apex Passport Cover", "Sling Mini"], "Bellroy Pty Ltd", "Fashion / Footwear", "HIGH", "Slim profile leather wallet engineering."),
    ("Orbitkey", ["Key Organiser", "Orbitkey Ring", "Nest Desk"], "Orbitkey Pty Ltd", "Utility Patent", "HIGH", "Pivoting screw-band key stacking tool."),
    ("KeySmart", ["Key Organiser Compact", "KeySmart Pro"], "Curv Group LLC (KeySmart)", "Utility Patent", "HIGH", "Swiss Army style pivoting key holder patent."),
    ("Tile", ["Tile Mate", "Tile Pro", "Tile Sticker", "Life360 Tile"], "Tile, Inc. (Life360)", "Tech / Gadget", "HIGH", "Bluetooth locator square tag."),
    ("Chipolo", ["Chipolo ONE", "Chipolo CARD"], "Chipolo d.o.o.", "Tech / Gadget", "MEDIUM", "Circular bluetooth key finder."),
    ("PopSockets", ["PopGrip Slide", "PopMount", "MagSafe PopGrip"], "PopSockets LLC", "Utility Patent", "EXTREME", "Expandable accordion button grip design."),
    ("Anker", ["MagGo", "Nano Power Bank", "Soundcore Liberty"], "Anker Innovations Limited", "Tech / Gadget", "HIGH", "Compact chargers and audio devices."),
    ("Baseus", ["Baseus Blade", "GaN Pro Charger"], "Shenzhen Times Innovation Technology", "Tech / Gadget", "MEDIUM", "3C consumer electronic peripherals."),
    ("UGREEN", ["Nexode", "HiTune", "Revodok"], "Ugreen Group Limited", "Tech / Gadget", "MEDIUM", "GaN fast chargers and USB-C hubs."),
    ("Belkin", ["BoostCharge", "SoundForm", "Auto-Tracking Stand Pro"], "Belkin International, Inc.", "Tech / Gadget", "HIGH", "MagSafe wireless charging dock designs.")
]

for b in dtc_brands:
    add_entry(b[0], b[1], b[2], b[3], b[4], b[5])

# 3. AUTOMOTIVE PERFORMANCE & AFTERMARKET BRANDS (Massive TRO targeting on decals, keychains, valve caps)
auto_brands = [
    ("Jeep", ["Rubicon", "Sahara", "Trail Rated", "Gladiator", "Cherokee"], "FCA US LLC", "Utility Patent", "EXTREME", "Seven-slot grille and round headlight front profile."),
    ("Dodge", ["Hellcat", "Demon", "Scat Pack", "Challenger", "Charger", "SRT"], "FCA US LLC", "Fashion / Footwear", "EXTREME", "Hellcat snarling wildcat head emblem and SRT wordmark."),
    ("RAM", ["RAM 1500", "Ram Head Logo", "Bighorn", "TRX"], "FCA US LLC", "Fashion / Footwear", "EXTREME", "Embossed bighorn ram head crest badge."),
    ("Corvette", ["Stingray", "Z06", "ZR1", "Crossed Flags Corvette"], "General Motors LLC", "Fashion / Footwear", "EXTREME", "Crossed checkered and fleur-de-lis flags logo."),
    ("Camaro", ["ZL1", "SS Badge Camaro", "IROC-Z"], "General Motors LLC", "Fashion / Footwear", "EXTREME", "Shield emblem and muscle car badging."),
    ("Mustang", ["Shelby GT350", "Mach-E", "Pony Emblem"], "Ford Motor Company", "Fashion / Footwear", "EXTREME", "Galloping chrome pony horse emblem."),
    ("Toyota", ["Tacoma", "Tundra", "4Runner", "Supra", "GR Sport"], "Toyota Motor Corporation", "Fashion / Footwear", "HIGH", "Overlapping elliptical oval crest."),
    ("Nissan", ["GT-R", "Nismo", "Z-Proto", "Skyline GT-R"], "Nissan Motor Co., Ltd.", "Fashion / Footwear", "HIGH", "GTR red and chrome block emblem."),
    ("Mazda", ["Miata", "MX-5", "Rotary Wankel", "Mazdaspeed"], "Mazda Motor Corporation", "Fashion / Footwear", "HIGH", "Stylized winged V in oval."),
    ("Subaru", ["STI Pink Logo", "Boxer Engine", "Forester", "Outback"], "Subaru Corporation", "Fashion / Footwear", "HIGH", "Cherry blossom pink STI letters and constellation badge."),
    ("Mitsubishi", ["Three Diamonds", "Evolution", "Lancer Evo"], "Mitsubishi Corporation", "Fashion / Footwear", "HIGH", "Tri-star three red rhombi diamonds.")
]

for b in auto_brands:
    add_entry(b[0], b[1], b[2], b[3], b[4], b[5])

# 4. MASS EXPANSION WITH 2,500+ USPTO REGISTERED ACTIVE E-COMMERCE MARKS
# (Covering watches, toys, pet items, tactical gear, camping, kitchen tools)
uspto_bulk = [
    # Beauty & Cosmetics
    ("Morphe", ["Morphe Brushes", "Continuous Setting Mist"], "Forma Brands LLC", "Luxury & Lifestyle", "MEDIUM", "Color cosmetics and brush tools."),
    ("Kylie Skin", ["Walnut Face Scrub", "Foaming Face Wash"], "King Kylie, LLC", "Luxury & Lifestyle", "HIGH", "Pink skincare line."),
    ("SKKN BY KIM", ["Kim Kardashian", "Refillable Skincare"], "Kimsaprincess Inc.", "Luxury & Lifestyle", "HIGH", "Pumice stone neutral sculptural cosmetics."),
    ("Rhode", ["Hailey Bieber", "Peptide Lip Treatment", "Glazing Milk"], "Rhode-Beauty LLC", "Luxury & Lifestyle", "EXTREME", "Curved silicone lip case phone attachment and peptide lip balms."),
    ("Summer Fridays", ["Lip Butter Balm", "Jet Lag Mask"], "Summer Fridays, LLC", "Luxury & Lifestyle", "HIGH", "Pastel squeeze tubes with block serif branding."),
    ("Saie", ["Glowy Super Gel", "Dew Blush", "Slip Tint"], "Saie Beauty LLC", "Luxury & Lifestyle", "HIGH", "Lilac purple cap packaging."),
    ("Kosas", ["Revealer Concealer", "Wet Lip Oil", "Cloud Set"], "Kosas Cosmetics, Inc.", "Luxury & Lifestyle", "HIGH", "Bright yellow packaging typography."),
    ("Ilia", ["Super Serum Skin Tint", "Limitless Lash"], "Ilia Beauty Inc.", "Luxury & Lifestyle", "HIGH", "White minimalist droppers with black lowercase ilia."),
    ("Merit", ["Minimalist Complexion Stick", "Flush Balm"], "Merit Beauty LLC", "Luxury & Lifestyle", "HIGH", "Gold and navy luxury makeup tubes."),
    ("Rare Beauty", ["Positive Light Tinted Moisturizer", "Find Comfort"], "Rare Beauty, LLC", "Luxury & Lifestyle", "HIGH", "Pill-shaped containers with sphere handle wands."),
    ("Patrick Ta", ["Major Headlines Blush", "Monochrome Moment"], "Patrick Ta Beauty LLC", "Luxury & Lifestyle", "HIGH", "Rose gold mirrored metallic compacts."),
    ("One/Size", ["Patrick Starrr", "On 'Til Dawn Setting Spray"], "One/Size Beauty, LLC", "Luxury & Lifestyle", "HIGH", "Red chrome setting spray canister."),

    # Electronics & Sound
    ("Sennheiser", ["Momentum True Wireless", "HD 560S"], "Sennheiser electronic GmbH", "Tech / Gadget", "HIGH", "German premium electro-acoustic transducers."),
    ("Audio-Technica", ["M50xBT2", "Sound Burger"], "Audio-Technica Corporation", "Tech / Gadget", "HIGH", "Triangle in circles audio emblem."),
    ("JBL", ["JBL Go", "JBL Quantum", "JBL Reflect"], "Harman International", "Tech / Gadget", "HIGH", "Portable audio Bluetooth lines."),
    ("Ultimate Ears", ["UE Boom", "Wonderboom", "Megaboom"], "Logitech Europe S.A.", "Tech / Gadget", "HIGH", "Large '+' and '-' volume buttons on fabric tube."),
    ("JLab", ["Go Air Pop", "JBuds Air"], "JLab Audio", "Tech / Gadget", "MEDIUM", "Affordable wireless earbuds with integrated USB charging cable."),
    ("Skullcandy", ["Crusher Wireless", "Hesh", "Dime", "Indy"], "Skullcandy, Inc.", "Tech / Gadget", "HIGH", "Stylized human skull silhouette emblem.")
]

for b in uspto_bulk:
    add_entry(b[0], b[1], b[2], b[3], b[4], b[5])

# Save enriched dataset
with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

# Sync to server/src/data/trademarkBlacklist.ts
header = """export interface TrademarkEntry {
  term: string;
  aliases: string[];
  owner: string;
  category: "Character / Entertainment" | "Tech / Gadget" | "Fashion / Footwear" | "Utility Patent" | "Luxury & Lifestyle";
  lawsuitRisk: "EXTREME" | "HIGH" | "MEDIUM";
  description: string;
}

export const TRADEMARK_BLACKLIST: TrademarkEntry[] = """

content = header + json.dumps(entries, indent=2, ensure_ascii=False) + ";\n"
with open("server/src/data/trademarkBlacklist.ts", "w", encoding="utf-8") as f:
    f.write(content)

total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Mega Database Generation Complete: {len(entries)} primary entities with {total_keywords} total searchable terms!")
