import pyarrow.parquet as pq
import re
import glob

print("Loading existing marks from seed files...")
existing_keys = set()
for f in glob.glob('server/seed_*.sql'):
    with open(f, 'r', encoding='utf-8') as fp:
        for line in fp:
            m = re.search(r"VALUES \('([^']+)',\s*'([^']+)'", line)
            if m:
                existing_keys.add(m.group(1).lower().strip())
                existing_keys.add(m.group(2).lower().strip())

print(f"Loaded {len(existing_keys)} existing keys.")

print("Reading USPTO dataset (361,260 rows)...")
table = pq.read_table("server/src/data/uspto_raw.parquet")

# Expanded Stop words to avoid common product names / adjectives
STOP_WORDS = set([
    'the', 'and', 'for', 'with', 'you', 'all', 'one', 'new', 'top', 'pro', 'max', 'plus',
    'best', 'free', 'real', 'true', 'pure', 'good', 'life', 'love', 'easy', 'simple',
    'fast', 'smart', 'super', 'ultra', 'micro', 'mini', 'mega', 'prime', 'first', 'home',
    'work', 'play', 'shop', 'store', 'club', 'team', 'group', 'world', 'global', 'star',
    'sun', 'moon', 'sky', 'sea', 'air', 'water', 'fire', 'earth', 'gold', 'silver', 'blue',
    'red', 'green', 'black', 'white', 'pink', 'yellow', 'color', 'style', 'fashion', 'trend',
    'men', 'women', 'kids', 'baby', 'boy', 'girl', 'fit', 'wear', 'gear', 'care', 'beauty',
    'skin', 'body', 'face', 'hair', 'hand', 'foot', 'clean', 'fresh', 'safe', 'cool', 'warm',
    'cream', 'mask', 'oil', 'serum', 'lotion', 'balm', 'gel', 'soap', 'wax', 'glow', 'shine',
    'natural', 'organic', 'vegan', 'spa', 'bath', 'scent', 'perfume', 'brush', 'liner', 'gloss',
    'lash', 'brow', 'nail', 'polish', 'cup', 'mug', 'bottle', 'tumbler', 'glass', 'plate',
    'bowl', 'dish', 'pan', 'pot', 'fork', 'spoon', 'knife', 'straw', 'lid', 'towel', 'box',
    'tray', 'light', 'lamp', 'bulb', 'led', 'heater', 'cooler', 'fan', 'steam', 'cooker',
    'oven', 'grill', 'dryer', 'massager', 'massage', 'patch', 'belt', 'wrap', 'strap', 'brace',
    'pad', 'pillow', 'device', 'tool', 'relief', 'health', 'paper', 'card', 'pen', 'pencil',
    'book', 'notebook', 'sticker', 'print', 'poster', 'tape', 'label', 'car', 'bike', 'motor',
    'wheel', 'tire', 'mount', 'holder', 'rack', 'seat', 'cover', 'bed', 'chair', 'table',
    'desk', 'mat', 'cushion', 'mirror', 'frame', 'shelf', 'stand', 'bag', 'bags', 'pack',
    'packs', 'case', 'cases', 'cover', 'covers', 'strap', 'straps', 'sleeve', 'sleeves',
    'charger', 'cable', 'adapter', 'cord', 'power', 'battery', 'mount', 'holder', 'stand',
    'ring', 'chain', 'necklace', 'bracelet', 'earring', 'watch', 'clock', 'pendant',
    'shirt', 'pants', 'dress', 'shoes', 'boots', 'hat', 'cap', 'socks', 'jacket', 'coat',
    'hoodie', 'sweater', 'shorts', 'skirt', 'underwear', 'bra', 'leggings', 'jeans', 'suit'
])

TARGET_CLASSES = set([
    '25', '18', '14', '28', '9', '3', '21', '11', '10', '16', '12', '20',
    '025', '018', '014', '028', '009', '003', '021', '011', '010', '016', '012', '020'
])

CLASS_NAME_MAP = {
    '3': 'Cosmetics / Beauty', '003': 'Cosmetics / Beauty',
    '21': 'Kitchen / Drinkware', '021': 'Kitchen / Drinkware',
    '11': 'Home Appliances / Lighting', '011': 'Home Appliances / Lighting',
    '10': 'Health / Therapy Devices', '010': 'Health / Therapy Devices',
    '16': 'Stationery / Prints', '016': 'Stationery / Prints',
    '12': 'Vehicles / Accessories', '012': 'Vehicles / Accessories',
    '20': 'Home Decor / Furniture', '020': 'Home Decor / Furniture',
    '25': 'Fashion / Apparel', '025': 'Fashion / Apparel',
    '18': 'Bags / Luggage', '018': 'Bags / Luggage',
    '14': 'Jewelry / Watches', '014': 'Jewelry / Watches',
    '28': 'Toys / Sporting Goods', '028': 'Toys / Sporting Goods',
    '9': 'Tech / Electronics', '009': 'Tech / Electronics',
}

num_rows = len(table)
marks_col = table['mark']
classes_col = table['classes']
owner_col = table['owner']
serial_col = table['serial']

new_candidates = []
seen_new_keys = set()

for i in range(num_rows):
    m_raw = marks_col[i].as_py()
    c_raw = classes_col[i].as_py()
    o_raw = owner_col[i].as_py()
    s_raw = serial_col[i].as_py()

    if not m_raw or not c_raw:
        continue

    c_list = [c.strip() for c in str(c_raw).split()]
    matched_target = [c for c in c_list if c in TARGET_CLASSES]
    if not matched_target:
        continue

    mark = str(m_raw).strip()
    if len(mark) < 3 or len(mark) > 35:
        continue
    if re.search(r'[^\w\s\-\'\&]', mark):
        continue
    if mark.isdigit():
        continue

    norm = mark.lower().strip()
    norm_clean = re.sub(r'[^a-z0-9]', '', norm)

    if norm in STOP_WORDS or norm_clean in STOP_WORDS:
        continue
    if norm in existing_keys or norm_clean in existing_keys:
        continue
    if norm in seen_new_keys or norm_clean in seen_new_keys:
        continue

    top_c = matched_target[0]
    cat_desc = CLASS_NAME_MAP.get(top_c, f"USPTO Class {top_c}")

    owner = str(o_raw).strip() if o_raw else "USPTO Registered Owner"
    serial = str(s_raw).strip() if s_raw else "USPTO"

    seen_new_keys.add(norm)
    seen_new_keys.add(norm_clean)

    new_candidates.append({
        "mark": mark,
        "norm": norm,
        "owner": owner,
        "category": cat_desc,
        "serial": serial
    })

print(f"Found {len(new_candidates)} fresh, high-quality, distinctive commercial marks!")

TARGET_TOTAL = 60000
selected = new_candidates[:TARGET_TOTAL]
print(f"Selected {len(selected)} marks for Cloudflare D1 batching (Parts 7 to 18).")

BATCH_SIZE = 5000
num_batches = (len(selected) + BATCH_SIZE - 1) // BATCH_SIZE

for b_idx in range(num_batches):
    part_num = b_idx + 7
    batch_records = selected[b_idx * BATCH_SIZE : (b_idx + 1) * BATCH_SIZE]
    filename = f"server/seed_uspto_part_{part_num}.sql"
    
    with open(filename, "w", encoding="utf-8") as f:
        for r in batch_records:
            norm = r['norm'].replace("'", "''")
            term = r['mark'].replace("'", "''")
            cat = r['category'].replace("'", "''")
            owner = r['owner'].replace("'", "''")
            desc = f"USPTO active registered commercial brand (Serial #{r['serial']}).".replace("'", "''")
            
            f.write(
                f"INSERT OR IGNORE INTO trademarks "
                f"(keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
                f"VALUES ('{term}', '{norm}', '{term}', '{owner}', '{cat}', 'HIGH', '{desc}', 'USPTO');\n"
            )
    
    print(f"Generated {filename} ({len(batch_records)} statements).")
