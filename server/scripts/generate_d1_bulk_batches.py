import json

with open("server/src/data/uspto_filtered_30k.json", "r", encoding="utf-8") as f:
    records = json.load(f)

def escape_sql(text):
    if not text:
        return ""
    return str(text).replace("'", "''")

def normalize(text):
    return text.strip().lower()

# Generate batch SQL files of 5,000 statements each
BATCH_SIZE = 5000
num_batches = (len(records) + BATCH_SIZE - 1) // BATCH_SIZE

for b in range(num_batches):
    chunk = records[b * BATCH_SIZE : (b + 1) * BATCH_SIZE]
    sql_lines = []
    for item in chunk:
        term = item["term"]
        norm = normalize(term)
        owner = item["owner"]
        cat = item["category"]
        serial = item["serial"]
        desc = f"USPTO active registered commercial brand (Serial #{serial})."

        sql_lines.append(
            f"INSERT OR IGNORE INTO trademarks (keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
            f"VALUES ('{escape_sql(term)}', '{escape_sql(norm)}', '{escape_sql(term)}', '{escape_sql(owner)}', '{escape_sql(cat)}', 'HIGH', '{escape_sql(desc)}', 'USPTO');"
        )
    filename = f"server/seed_uspto_part_{b+1}.sql"
    with open(filename, "w", encoding="utf-8") as out:
        out.write("\n".join(sql_lines) + "\n")
    print(f"Written {filename} with {len(sql_lines)} queries.")

print(f"Generated {num_batches} batch files successfully!")
