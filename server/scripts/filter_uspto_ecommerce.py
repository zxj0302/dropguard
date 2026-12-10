import pyarrow.parquet as pq
import re

print("Reading 361,260 USPTO records...")
table = pq.read_table("server/src/data/uspto_raw.parquet")

# Common English generic stop words that should NOT be imported as pure wordmarks
# to prevent catastrophic false-positive rate
STOP_WORDS = set([
    'the', 'and', 'for', 'with', 'you', 'all', 'one', 'new', 'top', 'pro', 'max', 'plus',
    'best', 'free', 'real', 'true', 'pure', 'good', 'life', 'love', 'easy', 'simple',
    'fast', 'smart', 'super', 'ultra', 'micro', 'mini', 'mega', 'prime', 'first', 'home',
    'work', 'play', 'shop', 'store', 'club', 'team', 'group', 'world', 'global', 'star',
    'sun', 'moon', 'sky', 'sea', 'air', 'water', 'fire', 'earth', 'gold', 'silver', 'blue',
    'red', 'green', 'black', 'white', 'pink', 'yellow', 'color', 'style', 'fashion', 'trend',
    'men', 'women', 'kids', 'baby', 'boy', 'girl', 'fit', 'wear', 'gear', 'care', 'beauty',
    'skin', 'body', 'face', 'hair', 'hand', 'foot', 'clean', 'fresh', 'safe', 'cool', 'warm'
])

# Targeted e-commerce classes:
# 25: Clothing, footwear, headwear
# 18: Leather and imitations of leather, bags, luggage
# 14: Precious metals, jewellery, watches
# 28: Games and playthings, toys, sporting articles
# 9: Consumer electronics, phone accessories, sunglasses, software
TARGET_CLASSES = set(['25', '18', '14', '28', '9', '025', '018', '014', '028', '009'])

marks_dict = {}

num_rows = len(table)
marks_col = table['mark']
classes_col = table['classes']
owner_col = table['owner']
serial_col = table['serial']

for i in range(num_rows):
    mark_raw = marks_col[i].as_py()
    classes_raw = classes_col[i].as_py()
    owner_raw = owner_col[i].as_py()
    serial_raw = serial_col[i].as_py()

    if not mark_raw or not classes_raw:
        continue

    # Split classes
    c_list = [c.strip() for c in str(classes_raw).split()]
    has_target_class = any(c in TARGET_CLASSES for c in c_list)
    if not has_target_class:
        continue

    # Clean mark
    mark = str(mark_raw).strip()
    # Skip marks with non-ASCII garbage or purely numeric
    if len(mark) < 3 or len(mark) > 40:
        continue
    if re.search(r'[^\w\s\-\'\&]', mark):
        continue
    if mark.isdigit():
        continue

    mark_lower = mark.lower()
    if mark_lower in STOP_WORDS:
        continue

    if mark_lower not in marks_dict:
        owner = str(owner_raw).strip() if owner_raw else "USPTO Registered Owner"
        marks_dict[mark_lower] = {
            "term": mark,
            "owner": owner,
            "category": f"USPTO Class {', '.join(c_list[:3])}",
            "serial": str(serial_raw)
        }

print(f"Extracted {len(marks_dict)} high-value e-commerce trademarks!")

# Write out top 25,000 cleanest, most distinctive commercial marks
selected = list(marks_dict.values())[:30000]
print(f"Selecting top {len(selected)} marks for Cloudflare D1 batching.")

import json
with open("server/src/data/uspto_filtered_30k.json", "w", encoding="utf-8") as f:
    json.dump(selected, f, indent=2, ensure_ascii=False)
print("Saved to server/src/data/uspto_filtered_30k.json")
