import json

print("Loading troDataset.json...")
with open("server/src/data/troDataset.json", "r", encoding="utf-8") as f:
    tro_list = json.load(f)

existing_terms = set(x["term"].lower() for x in tro_list)

NEW_TRO_PLANTIFFS = [
    {
        "term": "Pop Mart",
        "aliases": ["Labubu", "The Monsters", "Zimomo", "Mokoko", "Skullpanda", "Dimoo", "Hirono", "Crybaby", "POPMART", "泡泡玛特", "拉布布"],
        "owner": "Beijing Pop Mart Cultural & Creative Co., Ltd.",
        "category": "Character / Entertainment",
        "lawsuitRisk": "EXTREME",
        "description": "Massive 2024-2026 federal TRO litigation wave targeting Labubu plush keychains, blind boxes, and monster art figurines."
    },
    {
        "term": "Syna World",
        "aliases": ["Syna", "Central Cee Syna", "Syna World Tracksuit", "Syna Twinset", "Syna Beanie"],
        "owner": "Syna World Ltd (Central Cee)",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "UK drill rapper Central Cee street streetwear brand strictly litigated for unbranded tracksuits and beanies."
    },
    {
        "term": "Skibidi Toilet",
        "aliases": ["DaFuq!?Boom!", "Titan Cameraman", "Titan Speakerman", "Titan TV Man", "Skibidi", "马桶人", "监控人"],
        "owner": "Alexey Gerasimov / Invisible Narratives",
        "category": "Character / Entertainment",
        "lawsuitRisk": "EXTREME",
        "description": "Viral YouTube animated series IP heavily counterfeited in Halloween costumes, plushies, and printed tees."
    },
    {
        "term": "Minus Two",
        "aliases": ["Minus Two Cargo", "-2 Cargo", "Minus Two Streetwear"],
        "owner": "Minus Two Clothing Ltd",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "HIGH",
        "description": "Viral baggy utility cargo pants with printed front graphics subject to European and US customs seizures."
    },
    {
        "term": "Broken Planet",
        "aliases": ["Broken Planet Market", "BPM Hoodie", "Broken Planet Tracksuit"],
        "owner": "Broken Planet Market Ltd",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "HIGH",
        "description": "UK sustainable streetwear brand with puff-print cosmic typography targeted by counterfeit operations."
    },
    {
        "term": "Eric Emanuel",
        "aliases": ["EE Shorts", "Eric Emanuel Shorts", "EE Basic Short", "EE Mesh Short"],
        "owner": "Eric Emanuel Inc.",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "Heavy Illinois federal court TRO litigant; mesh basketball shorts with interlocking EE logo strictly defended."
    },
    {
        "term": "Telfar",
        "aliases": ["Telfar Bag", "Bushwick Birkin", "Telfar Shopping Bag", "Telfar Logo"],
        "owner": "Telfar LLC",
        "category": "Luxury & Lifestyle",
        "lawsuitRisk": "EXTREME",
        "description": "Embossed circular TC logo vegan leather shopping tote bags frequently targeted in counterfeit lawsuits."
    },
    {
        "term": "Polène",
        "aliases": ["Polene", "Polène Paris", "Numéro Dix", "Numero Dix", "Numéro Un", "Numero Un", "Numéro Neuf", "Numero Neuf", "Cyme Bag"],
        "owner": "Polène SAS",
        "category": "Luxury & Lifestyle",
        "lawsuitRisk": "HIGH",
        "description": "Sculptural minimalist leather handbags with distinctive curved trade dress and full-grain Italian leather."
    },
    {
        "term": "Sol de Janeiro",
        "aliases": ["Bum Bum Cream", "Cheirosa 68", "Cheirosa 59", "Cheirosa 40", "Cheirosa 71", "Brazilian Crush", "Sol de Janeiro Mist"],
        "owner": "Sol de Janeiro USA, Inc. (L'Occitane)",
        "category": "Cosmetics / Beauty",
        "lawsuitRisk": "EXTREME",
        "description": "Iconic yellow-tub body cream and numbered fragrance body mists aggressively monitored on Amazon and TikTok Shop."
    },
    {
        "term": "Stanley Quencher",
        "aliases": ["Stanley Cup", "Quencher H2.0", "FlowState Tumbler", "Stanley 40oz", "Stanley 30oz", "Stanley 1913"],
        "owner": "Pacific Market International, LLC (PMI Worldwide)",
        "category": "Kitchen / Drinkware",
        "lawsuitRisk": "EXTREME",
        "description": "Massive global viral drinkware with patented rotating 3-position lid and ergonomic handle; hundreds of stores frozen."
    },
    {
        "term": "Owala",
        "aliases": ["FreeSip", "Owala Water Bottle", "Owala 24oz", "Owala 32oz"],
        "owner": "Trove Brands, LLC",
        "category": "Kitchen / Drinkware",
        "lawsuitRisk": "HIGH",
        "description": "Patented FreeSip spout allowing both sipping through straw and swigging through wide-mouth opening."
    },
    {
        "term": "Bogg Bag",
        "aliases": ["Original Bogg Bag", "Baby Bogg Bag", "Bogg Tote", "EVA Beach Bag"],
        "owner": "Wholesome Goodness, LLC",
        "category": "Bags / Luggage",
        "lawsuitRisk": "HIGH",
        "description": "Molded EVA perforated washable tote bag patent strictly enforced against Chinese dropshippers."
    },
    {
        "term": "SharkNinja",
        "aliases": ["Ninja Blast", "Ninja Creami", "Ninja Blender", "Shark FlexStyle"],
        "owner": "SharkNinja Operating LLC",
        "category": "Home Appliances / Lighting",
        "lawsuitRisk": "HIGH",
        "description": "Portable cordless blending tumbler and frozen ice cream maker utility patents."
    },
    {
        "term": "Baggu",
        "aliases": ["Crescent Bag", "Medium Nylon Crescent Bag", "Standard Baggu"],
        "owner": "Baggu LLC",
        "category": "Bags / Luggage",
        "lawsuitRisk": "HIGH",
        "description": "Viral nylon crescent crossbody bag design and reusable shopping totes."
    },
    {
        "term": "Calpak",
        "aliases": ["Luka Duffel", "Luka Belt Bag", "Calpak Travel"],
        "owner": "California Pak LLC",
        "category": "Bags / Luggage",
        "lawsuitRisk": "MEDIUM",
        "description": "Puffy quilted nylon travel bags and trolley-sleeve duffel bags."
    },
    {
        "term": "Béis",
        "aliases": ["Beis", "The Weekender", "Beis Travel", "Shay Mitchell Beis"],
        "owner": "Béis LLC",
        "category": "Bags / Luggage",
        "lawsuitRisk": "HIGH",
        "description": "Bottom-zipper shoe compartment weekender travel bags."
    },
    {
        "term": "Ganni",
        "aliases": ["Ganni Bou Bag", "Ganni Butterfly", "Ganni Tee"],
        "owner": "Ganni A/S",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "HIGH",
        "description": "Braided handle hexagonal Bou bag and iconic butterfly graphic logo."
    },
    {
        "term": "Courrèges",
        "aliases": ["Courreges", "Courrèges Vinyl", "AC Logo"],
        "owner": "Courrèges Design SAS",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "HIGH",
        "description": "1960s space-age vinyl jackets with geometric interlocking AC chest logo."
    },
    {
        "term": "Sabrina Carpenter",
        "aliases": ["Short n' Sweet", "Espresso", "Taste", "Please Please Please", "Feather"],
        "owner": "Sabrina Carpenter / Island Records",
        "category": "Character / Entertainment",
        "lawsuitRisk": "HIGH",
        "description": "2024-2025 blockbuster tour merchandising, kiss-mark graphics, and lyric typography."
    },
    {
        "term": "Zach Bryan",
        "aliases": ["Zach Bryan Merch", "Something in the Orange", "Quittin Time Tour"],
        "owner": "Zach Bryan Music LLC",
        "category": "Character / Entertainment",
        "lawsuitRisk": "HIGH",
        "description": "Country music singer tour shirts and typography strictly policed in federal court."
    },
    {
        "term": "Morgan Wallen",
        "aliases": ["One Night At A Time Tour", "Morgan Wallen Merch", "Last Night"],
        "owner": "Morgan Wallen Music LLC",
        "category": "Character / Entertainment",
        "lawsuitRisk": "HIGH",
        "description": "Country music superstar tour apparel and portrait bootlegs targeted in TRO orders."
    },
    {
        "term": "Cactus Jack",
        "aliases": ["Travis Scott Merch", "Utopia", "Jackboys", "Astroworld", "Jumpman Jack"],
        "owner": "LaFlame Enterprises, Inc.",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "Cross logo and doodle typography heavily litigated across eBay, Etsy, and Shopify."
    },
    {
        "term": "Chrome Hearts",
        "aliases": ["CH Cross", "Horseshoe Logo", "CH Plus", "Chrome Hearts Ring", "克罗心"],
        "owner": "Chrome Hearts LLC",
        "category": "Luxury & Lifestyle",
        "lawsuitRisk": "EXTREME",
        "description": "The single most active luxury silver and leather jewelry litigant in US courts; horseshoe motif and gothic cross."
    },
    {
        "term": "Sp5der",
        "aliases": ["Spider Worldwide", "Sp5der Hoodie", "Young Thug 555555", "Spider Web Hoodie"],
        "owner": "Sp5der Worldwide Inc.",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "Rhinestone spider-web hoodies with repeated 555555 numerals; extensive Keith/GBC lawsuits."
    },
    {
        "term": "Denim Tears",
        "aliases": ["Cotton Wreath", "Denim Tears 501", "Tremaine Emory"],
        "owner": "Denim Tears Inc.",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "Cotton wreath floral garland screen printed across jeans and hoodies."
    },
    {
        "term": "Hellstar",
        "aliases": ["Hellstar Studios", "Hellstar Hoodie", "Hellstar Tee", "Seanie Hellstar"],
        "owner": "Hellstar Clothing LLC",
        "category": "Fashion / Footwear",
        "lawsuitRisk": "EXTREME",
        "description": "Distressed vintage rock aesthetic streetwear with flame and star typography."
    },
    {
        "term": "Sanrio High Risk",
        "aliases": ["Kuromi", "Cinnamoroll", "My Melody", "Pochacco", "Pompompurin", "Keroppi", "Badtz-Maru", "库洛米", "美乐蒂", "玉桂狗"],
        "owner": "Sanrio Company, Ltd.",
        "category": "Character / Entertainment",
        "lawsuitRisk": "EXTREME",
        "description": "Secondary Sanrio characters heavily dropshipped as car accessories, press-on nails, and phone cases."
    }
]

added_count = 0
sql_inserts = []

for item in NEW_TRO_PLANTIFFS:
    if item["term"].lower() not in existing_terms:
        tro_list.append(item)
        existing_terms.add(item["term"].lower())
        added_count += 1
    
    # Also prepare D1 SQL insert
    term = item["term"].replace("'", "''")
    norm = item["term"].lower().strip().replace("'", "''")
    cat = item["category"].replace("'", "''")
    owner = item["owner"].replace("'", "''")
    risk = item["lawsuitRisk"]
    desc = item["description"].replace("'", "''")
    sql_inserts.append(
        f"INSERT OR REPLACE INTO trademarks (keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
        f"VALUES ('{term}', '{norm}', '{term}', '{owner}', '{cat}', '{risk}', '{desc}', 'TRO');"
    )
    for alias in item["aliases"]:
        a_term = alias.replace("'", "''")
        a_norm = alias.lower().strip().replace("'", "''")
        sql_inserts.append(
            f"INSERT OR REPLACE INTO trademarks (keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
            f"VALUES ('{a_term}', '{a_norm}', '{term}', '{owner}', '{cat}', '{risk}', '{desc}', 'TRO');"
        )

print(f"Added {added_count} brand entities with {len(sql_inserts)} alias statements.")

# 1. Save troDataset.json
with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(tro_list, f, indent=2, ensure_ascii=False)
print("Updated server/src/data/troDataset.json")

# 2. Save seed_tro_2026.sql
with open("server/seed_tro_2026.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_inserts) + "\n")
print(f"Generated server/seed_tro_2026.sql with {len(sql_inserts)} statements.")

# 3. Update server/src/data/trademarkBlacklist.ts
with open("server/src/data/trademarkBlacklist.ts", "w", encoding="utf-8") as f:
    f.write('export interface TrademarkEntry {\n')
    f.write('  term: string;\n')
    f.write('  aliases: string[];\n')
    f.write('  owner: string;\n')
    f.write('  category: "Character / Entertainment" | "Tech / Gadget" | "Fashion / Footwear" | "Utility Patent" | "Luxury & Lifestyle" | "Cosmetics / Beauty" | "Kitchen / Drinkware" | "Bags / Luggage" | "Home Appliances / Lighting";\n')
    f.write('  lawsuitRisk: "EXTREME" | "HIGH" | "MEDIUM";\n')
    f.write('  description: string;\n')
    f.write('}\n\n')
    f.write('export const TRADEMARK_BLACKLIST: TrademarkEntry[] = ')
    f.write(json.dumps(tro_list, indent=2, ensure_ascii=False))
    f.write(';\n')
print("Updated server/src/data/trademarkBlacklist.ts")
