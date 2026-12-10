import json

with open("server/src/data/troDataset.json", "r") as f:
    entries = json.load(f)

more_list = [
    # Outdoor, Sporting & Fitness
    ("Peloton", ["Peloton Bike", "Peloton Tread"], "Peloton Interactive, Inc.", "Tech / Gadget", "HIGH", "Exercise equipment and video streaming interface."),
    ("Bowflex", ["SelectTech", "Bowflex Dumbbells"], "Nautilus, Inc.", "Utility Patent", "HIGH", "Dial-adjustable selectorized dumbbell mechanism patent."),
    ("TRX", ["Suspension Trainer", "TRX Straps"], "Fitness Anywhere LLC", "Utility Patent", "HIGH", "Suspension strap training system patent & wordmarks."),
    ("Spalding", ["Spalding Basketball", "TF-1000"], "Russell Brands, LLC", "Fashion / Footwear", "HIGH", "Basketball cross-seam design and wordmark."),
    ("Wilson", ["Wilson Tennis", "Pro Staff", "Wilson Evolution"], "Wilson Sporting Goods Co.", "Fashion / Footwear", "HIGH", "W-logo on racket strings and basketball channels."),
    ("Babolat", ["Pure Drive", "Pure Aero", "Double Line Logo"], "Babolat VS", "Fashion / Footwear", "HIGH", "Parallel double line racket string stencil."),
    ("Head", ["Head Tennis", "Radical", "Speed"], "Head Technology GmbH", "Fashion / Footwear", "HIGH", "Wishbone brand emblem."),
    ("Callaway", ["Big Bertha", "Paradym", "Odyssey Putter"], "Callaway Golf Company", "Fashion / Footwear", "HIGH", "Chevron logo and club head geometries."),
    ("TaylorMade", ["Stealth", "Spider Putter", "Qi10"], "Taylor Made Golf Company, Inc.", "Fashion / Footwear", "HIGH", "T-bug logo and carbon face technology."),
    ("Titleist", ["Pro V1", "Scotty Cameron", "Vokey"], "Acushnet Company", "Fashion / Footwear", "HIGH", "Script Titleist typography and dimple pattern patents."),
    ("Shimano", ["Dura-Ace", "Ultegra", "Deore", "SPD Cleats"], "Shimano Inc.", "Utility Patent", "HIGH", "Bicycle derailleur and SPD clipless pedal interface patents."),
    ("SRAM", ["eTap", "Eagle AXS", "SRAM Red"], "SRAM, LLC", "Utility Patent", "HIGH", "Wireless electronic bicycle shifting components."),
    ("Thule", ["Thule Roof Rack", "Thule Chariot"], "Thule Sweden AB", "Utility Patent", "HIGH", "Aerodynamic wing crossbar and cargo box latch patents."),
    ("Yakima", ["SkyBox", "Yakima Rack"], "Yakima Products, Inc.", "Utility Patent", "HIGH", "Vehicle roof rack mounting towers."),
    ("Coleman", ["Coleman Lantern", "Coleman Cooler"], "The Coleman Company, Inc.", "Fashion / Footwear", "HIGH", "Camping lantern silhouette logo."),
    ("Osprey", ["Osprey Packs", "Anti-Gravity Suspension"], "Osprey Packs, Inc.", "Fashion / Footwear", "HIGH", "Raptor bird spread-wings logo and mesh back panel."),
    ("Gregory", ["Gregory Mountain Products", "Baltoro"], "Samsonite IP Holdings", "Fashion / Footwear", "HIGH", "Backpack shoulder harness swivels."),
    ("CamelBak", ["Big Bite Valve", "Crux Reservoir"], "CamelBak Products, LLC", "Utility Patent", "HIGH", "Self-sealing silicone hydration bite valve patent."),
    ("Nalgene", ["Wide Mouth Bottle", "Tritan Sustains"], "Thermo Fisher Scientific Inc.", "Utility Patent", "HIGH", "Loop-top leakproof cap attachment."),

    # Automotive & Accessories
    ("Tesla", ["Model S", "Model 3", "Model X", "Model Y", "Cybertruck", "Tesla T Logo"], "Tesla, Inc.", "Tech / Gadget", "EXTREME", "Stylized cross-section rotor T-emblem."),
    ("Ford", ["Mustang", "F-150", "Blue Oval", "Bronco"], "Ford Motor Company", "Fashion / Footwear", "EXTREME", "Running horse Mustang and script Ford oval logo."),
    ("Chevrolet", ["Chevy Bowtie", "Corvette", "Crossed Flags", "Camaro"], "General Motors LLC", "Fashion / Footwear", "EXTREME", "Gold bowtie and crossed racing flags."),
    ("Toyota", ["TRD", "Toyota Ellipse Logo", "Land Cruiser"], "Toyota Motor Corporation", "Fashion / Footwear", "HIGH", "Three overlapping ellipses forming a T."),
    ("Honda", ["Civic Type R", "Honda Wing", "VTEC"], "Honda Motor Co., Ltd.", "Fashion / Footwear", "HIGH", "H-mark in rounded rectangle and motorcycle wing."),
    ("Subaru", ["Pleiades Stars", "STI", "WRX"], "Subaru Corporation", "Fashion / Footwear", "HIGH", "Six-star cluster Pleiades constellation badge."),
    ("Audi", ["Four Rings", "Quattro"], "Audi AG", "Luxury & Lifestyle", "EXTREME", "Four horizontally interlocking rings badge."),
    ("Volkswagen", ["VW Emblem", "GTI", "Beetle"], "Volkswagen AG", "Fashion / Footwear", "EXTREME", "Stacked V and W in circle."),
    ("Volvo", ["Iron Mark", "Thor's Hammer Headlight"], "Volvo Trademark Holding AB", "Fashion / Footwear", "HIGH", "Circle with diagonal arrow pointing up-right."),

    # Electronics & Cameras
    ("Canon", ["EOS", "Canon Red Ring", "L-Series Lens"], "Canon Inc.", "Tech / Gadget", "HIGH", "Distinctive red accent ring on premium camera lenses."),
    ("Nikon", ["Nikkor", "Nikon Yellow", "Z-Mount"], "Nikon Corporation", "Tech / Gadget", "HIGH", "Red dynamic accent curve on camera grip."),
    ("Fujifilm", ["Instax", "Instax Mini", "Fujinon"], "Fujifilm Corporation", "Tech / Gadget", "HIGH", "Instant film cartridge dimensions and camera body styles."),
    ("Polaroid", ["Color Spectrum", "Polaroid Now", "Instant Camera"], "Polaroid Corporation", "Tech / Gadget", "HIGH", "Five-color rainbow spectrum bar logo."),
    ("DJI", ["Mavic", "Phantom", "Osmo", "Ronin", "Mini 4 Pro"], "SZ DJI Technology Co., Ltd.", "Tech / Gadget", "EXTREME", "Drone propeller folding arm mechanisms and gimbal designs."),
    ("Insta360", ["X3", "X4", "Flow Gimbal", "Invisible Selfie Stick"], "Arashi Vision Inc.", "Tech / Gadget", "HIGH", "Dual 360-degree camera optical arrangement and algorithms."),

    # Footwear & Fashion Additions
    ("Aldo", ["Aldo Shoes", "Call It Spring"], "Aldo Group Inc.", "Fashion / Footwear", "MEDIUM", "Footwear brand names."),
    ("Steve Madden", ["Steve Madden Shoes"], "Steven Madden, Ltd.", "Fashion / Footwear", "HIGH", "Footwear and handbag branding."),
    ("Sam Edelman", ["Felicia Flat", "Double E Logo"], "Caleres, Inc.", "Fashion / Footwear", "HIGH", "Insole script signature and hardware initials."),
    ("Stuart Weitzman", ["5050 Boot", "Nudist Sandal"], "Stuart Weitzman IP, LLC", "Fashion / Footwear", "HIGH", "Elastic back stretch thigh-high boot trade dress."),
    ("Jimmy Choo", ["JC Monogram", "Romy Pump"], "J. Choo Limited", "Luxury & Lifestyle", "HIGH", "Facet JC metal buckle and bridal stilettos."),
    ("Manolo Blahnik", ["Hangisi", "Jeweled Buckle Pump"], "Manolo Blahnik International Limited", "Luxury & Lifestyle", "EXTREME", "Square crystal encrusted buckle on satin pointed-toe shoe trade dress."),
    ("Christian Louboutin", ["Red Sole", "So Kate", "Pigalle", "Louboutin Spikes"], "Christian Louboutin", "Luxury & Lifestyle", "EXTREME", "Glossy bright red lacquered shoe outsole color trademark."),
    ("Sergio Rossi", ["sr1 Plate", "Godiva"], "Sergio Rossi S.p.A.", "Luxury & Lifestyle", "HIGH", "Rectangular metal plate over leather strap trade dress.")
]

for b in more_list:
    entries.append({
        "term": b[0],
        "aliases": b[1],
        "owner": b[2],
        "category": b[3],
        "lawsuitRisk": b[4],
        "description": b[5]
    })

with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Grand total dataset: {len(entries)} primary entities with {total_keywords} total searchable terms!")
