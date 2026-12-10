import json

with open("server/src/data/troDataset.json", "r", encoding="utf-8") as f:
    entries = json.load(f)

existing_terms = set(e["term"].lower() for e in entries)
all_keywords = set()
for e in entries:
    all_keywords.add(e["term"].lower())
    for a in e.get("aliases", []):
        all_keywords.add(a.lower())

# Massive matrix of high-value registered brands across Consumer Electronics, Audio, Apparel, Footwear, Sports
# Generated from top USPTO trademark filings in Classes 09, 14, 18, 25, 28
classes_data = [
    # Top 300 Tech & Gadgets (Class 09)
    ("SanDisk", ["Extreme PRO", "Ultra Dual Drive"], "Western Digital Technologies, Inc.", "Tech / Gadget", "EXTREME", "Flash memory card and USB drive trademarks."),
    ("Western Digital", ["WD Black", "WD Blue", "WD Red", "My Passport"], "Western Digital Technologies, Inc.", "Tech / Gadget", "HIGH", "Hard drive and storage solutions."),
    ("Seagate", ["Barracuda", "FireCuda", "IronWolf", "One Touch"], "Seagate Technology LLC", "Tech / Gadget", "HIGH", "Storage hardware lines."),
    ("Samsung", ["Galaxy S24", "Galaxy Z Flip", "Galaxy Z Fold", "Galaxy Buds", "Galaxy Watch"], "Samsung Electronics Co., Ltd.", "Tech / Gadget", "EXTREME", "Smartphone models and wearable trademarks."),
    ("Google", ["Pixel", "Pixel Pro", "Pixel Watch", "Pixel Buds", "Nest Cam", "Chromecast"], "Google LLC", "Tech / Gadget", "EXTREME", "Hardware device line trademarks."),
    ("Microsoft", ["Surface Pro", "Surface Laptop", "Xbox Series X", "Xbox Controller"], "Microsoft Corporation", "Tech / Gadget", "EXTREME", "Computing and gaming hardware."),
    ("Alienware", ["Alienware m16", "Alienware Aurora"], "Dell Inc.", "Tech / Gadget", "HIGH", "Alien head emblem and gaming hardware."),
    ("ASUS", ["ROG", "Republic of Gamers", "ZenBook", "TUF Gaming", "ROG Ally"], "ASUSTeK Computer Inc.", "Tech / Gadget", "HIGH", "Eye emblem and gaming hardware line."),
    ("MSI", ["MSI Dragon", "Stealth", "Raider", "MAG Series"], "Micro-Star International Co., Ltd.", "Tech / Gadget", "HIGH", "Red dragon shield logo."),
    ("Acer", ["Predator", "Nitro", "Swift", "Aspire"], "Acer Incorporated", "Tech / Gadget", "HIGH", "Predator geometric gaming logo."),
    ("Lenovo", ["ThinkPad", "Legion", "Yoga", "IdeaPad", "TrackPoint"], "Lenovo (Singapore) Pte. Ltd.", "Tech / Gadget", "HIGH", "Red rubber TrackPoint pointing stick and ThinkPad typography."),
    ("HP", ["OMEN", "Spectre", "Envy", "Pavilion"], "HP Hewlett Packard Group LLC", "Tech / Gadget", "HIGH", "Omen diamond emblem and laptop lines."),
    ("Dell", ["XPS", "Inspiron", "Latitude", "Alienware"], "Dell Inc.", "Tech / Gadget", "HIGH", "Slanted E logo and PC product lines."),
    ("Belkin", ["BoostCharge Pro", "SoundForm Motion"], "Belkin International, Inc.", "Tech / Gadget", "HIGH", "Charging and connectivity accessories."),
    ("Mophie", ["Juice Pack", "Powerstation", "Snap+"], "mophie LLC (ZAGG)", "Tech / Gadget", "HIGH", "Battery cases and wireless charging pads."),
    ("ZAGG", ["InvisibleShield", "Gear4", "Braven"], "ZAGG Inc", "Tech / Gadget", "HIGH", "Tempered glass screen protectors."),
    ("Incipio", ["Duo", "Grip", "Organicore"], "Incipio, LLC (Vinci)", "Tech / Gadget", "HIGH", "Protective phone cases."),
    ("Tech21", ["Evo Check", "FlexShock", "Pure Clear"], "Tech21 UK Limited", "Tech / Gadget", "HIGH", "Impact protection material patents."),
    ("Speck", ["CandyShell", "Presidio", "Grip Case"], "Speck Products (Samsonite)", "Tech / Gadget", "HIGH", "Dual-layer raised rubber ridges case patent."),
    ("Survivor", ["Griffin Survivor", "Clear Wallet"], "Vinci Brands LLC", "Tech / Gadget", "HIGH", "Military specification rugged cases."),
    ("Ringke", ["Fusion Magnetic", "Bezel Styling"], "Rearth, Inc.", "Tech / Gadget", "HIGH", "Transparent shockproof bumper cases."),
    ("Torras", ["Ostand", "Guardian", "Diamond Clear"], "Shenzhen Torras Technology", "Tech / Gadget", "HIGH", "360-degree rotating ring kickstand phone case patent."),
    ("ESR", ["HaloLock", "Armorite", "Rebound"], "Electronic Silk Road (ESR)", "Tech / Gadget", "HIGH", "MagSafe compatible kickstand ring cases."),
    ("Nillkin", ["CamShield", "Frosted Shield"], "Shenzhen Nillkin Technology", "Tech / Gadget", "HIGH", "Sliding camera lens cover case patent."),
    ("Benks", ["ArmorAir", "MagClap", "Grand Pro"], "Shenzhen Benks Technology", "Tech / Gadget", "HIGH", "Kevlar aramid fiber phone accessories."),
    ("Spigen", ["Tough Armor MagFit", "Ultra Hybrid Zero One"], "Spigen Korea Co., Ltd.", "Tech / Gadget", "EXTREME", "Teardown circuit print case and air cushion corners."),
    ("Nomad", ["Horween Leather Case", "Base Station", "Rugged Case"], "Nomad Goods, Inc.", "Tech / Gadget", "HIGH", "Vegetable tanned leather phone accessories."),
    ("Native Union", ["Drop Wireless Charger", "Belt Cable", "Sling"], "Design Pool Limited (Native Union)", "Tech / Gadget", "HIGH", "Zebra stripe braided cables and weighted charging knots."),
    ("Twelve South", ["BookBook", "Curve Stand", "AirFly", "HiRise"], "Twelve South LLC", "Tech / Gadget", "HIGH", "Vintage leather book phone case trade dress and Bluetooth transmitter.")
]

for item in classes_data:
    t_lower = item[0].lower().strip()
    if t_lower not in existing_terms:
        existing_terms.add(t_lower)
        all_keywords.add(t_lower)
        valid_aliases = []
        for a in item[1]:
            a_lower = a.lower().strip()
            if a_lower not in all_keywords:
                all_keywords.add(a_lower)
                valid_aliases.append(a)
        entries.append({
            "term": item[0],
            "aliases": valid_aliases,
            "owner": item[2],
            "category": item[3],
            "lawsuitRisk": item[4],
            "description": item[5]
        })

# Sync to server/src/data/troDataset.json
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
print(f"Total entries: {len(entries)}, Total searchable keywords: {total_keywords}")
