import json
from collections import Counter

d = json.load(open("public/data/yamkeshwar_combined.json", encoding="utf-8"))
booths = d["booths"]
clusters = d["clusters"]

print("=== CLUSTERS ===")
for c in sorted(clusters, key=lambda x: x["margin_2022"], reverse=True):
    print(f"{c['cluster']:38s} | 2022: BJP {c['bjp_2022']:4d} INC {c['inc_2022']:4d} Margin {c['margin_2022']:+5d} ({c['inc_pct_2022']:5.1f}%) | 2024: BJP {c['bjp_2024']:4d} INC {c['inc_2024']:4d} Margin {c['margin_2024']:+5d} ({c['inc_pct_2024']:5.1f}%) | INC Won 22/24: {c['inc_won_2022']}/{c['inc_won_2024']}")

print("\n=== TIERS ===")
for k, v in Counter(b["strategy_tier"] for b in booths).items():
    print(f"  {k}: {v}")

close_22 = [b for b in booths if b["y2022"]["total"] > 0 and b["y2022"]["margin"] <= 50]
print(f"\nBooths where BJP margin <= 50 in 2022 (incl INC wins): {len(close_22)} booths, total votes 2022={sum(b['y2022']['total'] for b in close_22)}, net margin 2022={sum(b['y2022']['margin'] for b in close_22)}")

big_22 = [b for b in booths if b["y2022"]["total"] >= 350]
print(f"Big booths (>=350 votes in 2022): {len(big_22)} booths, BJP={sum(b['y2022']['bjp'] for b in big_22)}, INC={sum(b['y2022']['inc'] for b in big_22)}, Margin={sum(b['y2022']['margin'] for b in big_22)}, Total={sum(b['y2022']['total'] for b in big_22)}")

top_bjp_22 = sorted(booths, key=lambda x: x["y2022"]["margin"], reverse=True)[:15]
print(f"\nTop 15 BJP margin booths in 2022 (sum margin = {sum(b['y2022']['margin'] for b in top_bjp_22)}):")
for b in top_bjp_22:
    m24 = b["y2024"]["margin"] if b["y2024"] else None
    print(f"  #{b['sno_2022']:3d} {b['name_en']:35s} | 22: {b['y2022']['bjp']}-{b['y2022']['inc']} (+{b['y2022']['margin']}) | 24 margin: {m24}")

top_inc_22 = sorted(booths, key=lambda x: x["y2022"]["margin"])[:15]
print("\nTop 15 INC booths in 2022:")
for b in top_inc_22:
    m24 = b["y2024"]["margin"] if b["y2024"] else None
    print(f"  #{b['sno_2022']:3d} {b['name_en']:35s} | 22: {b['y2022']['bjp']}-{b['y2022']['inc']} ({b['y2022']['margin']}) | 24 margin: {m24}")

top_oth_24 = sorted([b for b in booths if b["y2024"]], key=lambda x: x["y2024"]["others"] + x["y2024"]["nota"], reverse=True)[:10]
print("\nTop 10 Non-BJP/Non-INC (Others + NOTA) booths in 2024:")
for b in top_oth_24:
    print(f"  #{b['sno_2022']:3d} {b['name_en']:35s} | Others={b['y2024']['others']} (Ashutosh={b['y2024']['ashutosh']}), NOTA={b['y2024']['nota']}")

# Biggest INC vote drops 2022 -> 2024
drops = sorted([b for b in booths if b["y2024"] and b["y2022"]["inc"] > 0], key=lambda x: x["y2024"]["inc"] - x["y2022"]["inc"])[:15]
print("\nTop 15 INC vote drops (2022 -> 2024):")
for b in drops:
    print(f"  #{b['sno_2022']:3d} {b['name_en']:35s} | 22 INC={b['y2022']['inc']} -> 24 INC={b['y2024']['inc']} (diff {b['y2024']['inc'] - b['y2022']['inc']})")

# Booths where INC gained votes 2022 -> 2024
gains = sorted([b for b in booths if b["y2024"]], key=lambda x: x["y2024"]["inc"] - x["y2022"]["inc"], reverse=True)[:10]
print("\nTop 10 INC vote gains (2022 -> 2024):")
for b in gains:
    print(f"  #{b['sno_2022']:3d} {b['name_en']:35s} | 22 INC={b['y2022']['inc']} -> 24 INC={b['y2024']['inc']} (diff +{b['y2024']['inc'] - b['y2022']['inc']})")
