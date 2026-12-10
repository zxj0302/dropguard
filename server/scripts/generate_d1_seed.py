import json

with open("server/src/data/troDataset.json", "r", encoding="utf-8") as f:
    entries = json.load(f)

sql_lines = []

def escape_sql(text):
    if not text:
        return ""
    return text.replace("'", "''")

def normalize(text):
    return text.strip().lower()

inserted_set = set()

for e in entries:
    primary = e["term"]
    owner = e["owner"]
    category = e["category"]
    risk = e["lawsuitRisk"]
    desc = e["description"]

    # 1. Primary term
    norm_pri = normalize(primary)
    if norm_pri not in inserted_set:
        inserted_set.add(norm_pri)
        sql_lines.append(
            f"INSERT INTO trademarks (keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
            f"VALUES ('{escape_sql(primary)}', '{escape_sql(norm_pri)}', '{escape_sql(primary)}', '{escape_sql(owner)}', '{escape_sql(category)}', '{escape_sql(risk)}', '{escape_sql(desc)}', 'PRIMARY');"
        )

    # 2. Aliases
    for alias in e.get("aliases", []):
        norm_alias = normalize(alias)
        if norm_alias not in inserted_set:
            inserted_set.add(norm_alias)
            sql_lines.append(
                f"INSERT INTO trademarks (keyword, normalized_keyword, primary_term, owner, category, lawsuit_risk, description, match_type) "
                f"VALUES ('{escape_sql(alias)}', '{escape_sql(norm_alias)}', '{escape_sql(primary)}', '{escape_sql(owner)}', '{escape_sql(category)}', '{escape_sql(risk)}', '{escape_sql(desc)}', 'ALIAS');"
            )

with open("server/seed_trademarks.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_lines) + "\n")

print(f"Generated server/seed_trademarks.sql with {len(sql_lines)} SQL statements!")
