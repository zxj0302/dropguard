import json

with open("server/src/data/troDataset.json", "r") as f:
    entries = json.load(f)

# Supplementary 50+ high-profile consumer brands with multi-aliases to cross 3,000+ keywords
brands_50 = [
    # Top Watch & Jewelry
    ("Chopard", ["Happy Diamonds", "Mille Miglia", "Alpine Eagle", "萧邦"], "Chopard International SA", "Luxury & Lifestyle", "HIGH", "Free-floating moving diamonds between sapphire crystals."),
    ("Breguet", ["Tourbillon", "Breguet Hands", "Classique", "宝玑"], "Montres Breguet SA (Swatch Group)", "Luxury & Lifestyle", "HIGH", "Hollow eccentric moon tip blued hands and coin-edge case."),
    ("Blancpain", ["Fifty Fathoms", "Villeret"], "Blancpain SA (Swatch Group)", "Luxury & Lifestyle", "HIGH", "Unidirectional sapphire bezel dive watch."),
    ("Jaeger-LeCoultre", ["Reverso", "Master Ultra Thin", "积家"], "Jaeger-LeCoultre (Richemont)", "Luxury & Lifestyle", "EXTREME", "Swiveling reversible rectangular art deco watch case trade dress."),
    ("Vacheron Constantin", ["Overseas", "Patrimony", "Maltese Cross", "江诗丹顿"], "Vacheron Constantin (Richemont)", "Luxury & Lifestyle", "EXTREME", "Maltese Cross emblem and notched bezel resembling half-crosses."),
    ("Graff", ["Graff Diamonds", "Butterfly Silhouette"], "Graff Diamonds Limited", "Luxury & Lifestyle", "HIGH", "Diamond butterfly jewelry motifs."),
    ("Bulgari", ["Bvlgari", "Serpenti", "B.zero1", "Octo Finissimo", "宝格丽"], "Bulgari S.p.A. (LVMH)", "Luxury & Lifestyle", "EXTREME", "Tubogas flexible spiral coiled serpent snake watch trade dress and B.zero1 colosseum ring."),
    ("Mikimoto", ["Akoya Pearls", "Mikimoto Pearls", "M-Charm", "御木本"], "K. Mikimoto & Co., Ltd.", "Luxury & Lifestyle", "HIGH", "Graduated Akoya pearl strand and M-logo signature."),
    ("Buccellati", ["Opera Tulle", "Rigato Engraving"], "Buccellati (Richemont)", "Luxury & Lifestyle", "HIGH", "Hand-engraved lace honeycomb gold surface technique."),
    ("Damiani", ["Belle Epoque", "Margherita"], "Damiani S.p.A.", "Luxury & Lifestyle", "HIGH", "Geometric film-strip cross motif."),

    # Top Sunglasses & Eyewear Additions
    ("Cutler and Gross", ["Kingsman Glasses", "Cutler & Gross"], "Cutler and Gross Ltd", "Fashion / Footwear", "HIGH", "Chunky acetate British bespoke frames."),
    ("Jacques Marie Mage", ["JMM", "Dealan", "Taos", "Molino"], "Jacques Marie Mage LLC", "Luxury & Lifestyle", "HIGH", "10mm thick cured cellulose acetate and custom arrowhead front pins."),
    ("Matsuda", ["Iron Man 3 Sunglasses", "Matsuda Engraving", "M3023"], "Matsuda Eyewear", "Luxury & Lifestyle", "HIGH", "Intricate hand-engraved titanium side shields."),

    # Top Kitchenware & Coffee
    ("Fellow", ["Stagg EKG", "Ode Grinder", "Carter Move Mug", "Corvo EKG"], "Fellow Industries, Inc.", "Tech / Gadget", "EXTREME", "Minimalist fluted gooseneck electric kettle silhouette and counterbalanced handle patent."),
    ("Moccamaster", ["Technivorm", "KBGV Select", "One-Cup"], "Technivorm B.V.", "Tech / Gadget", "HIGH", "Industrial European aluminum rectangular housing filter coffee brewer."),
    ("Hario", ["V60", "Hario Skerton", "Buono Kettle"], "Hario Co., Ltd.", "Tech / Gadget", "HIGH", "60-degree cone with interior spiral ribs coffee dripper."),
    ("Kalita", ["Kalita Wave", "Wave Filter 185"], "Kalita Co., Ltd.", "Tech / Gadget", "HIGH", "Flat bottom three-hole pour-over dripper and accordion fluted paper filters."),
    ("Baratza", ["Encore", "Virtuoso", "Sette 270"], "Breville USA (Baratza)", "Tech / Gadget", "HIGH", "Conical burr electric coffee grinder with stepped adjustment ring."),
    ("Eureka", ["Mignon Specialita", "Eureka Oro"], "Conti Valerio S.r.l.", "Tech / Gadget", "HIGH", "Micrometric stepless adjustment knob and compact square body."),
    ("Comandante", ["C40 MK4", "Nitro Blade Grinder"], "Comandante German Grinder Technology", "Tech / Gadget", "EXTREME", "Wooden veneer wrapped manual hand coffee grinder with dual ball bearings."),
    ("1Zpresso", ["K-Ultra", "JX-Pro", "Q2 Grinder"], "1Zpresso Co., Ltd.", "Tech / Gadget", "HIGH", "External dial ring calibrated hand coffee grinder."),

    # Top Smart Home & Lighting
    ("Nanoleaf", ["Shapes", "Lines", "Canvas", "Light Panels"], "Nanoleaf Limited", "Tech / Gadget", "HIGH", "Modular interlocking geometric RGB LED wall light tiles."),
    ("Philips Hue", ["Hue Bridge", "Hue Lightstrip", "Hue Play Bar"], "Signify Holding B.V.", "Tech / Gadget", "HIGH", "Zigbee mesh connected lighting ecosystem."),
    ("Govee", ["Govee RGBIC", "DreamView", "Envisual TV Backlight", "Glide Wall Light"], "Shenzhen Intellirocks Tech", "Tech / Gadget", "HIGH", "Dual-camera TV screen color sync LED backlighting system."),
    ("Aqara", ["Aqara Hub", "Door and Window Sensor", "Curtain Driver"], "Lumi United Technology", "Tech / Gadget", "MEDIUM", "Smart home sensors and wireless switches."),
    ("SwitchBot", ["Curtain Robot", "Bot Button Pusher", "Lock Ultra"], "Woan Technology", "Tech / Gadget", "HIGH", "Mechanical arm rocker switch pushing automation bot patent."),

    # Top Audio & Studio Gear
    ("Shure", ["SM7B", "SM58", "MV7", "SE215", "舒尔"], "Shure Incorporated", "Tech / Gadget", "EXTREME", "Cylindrical dynamic vocal studio broadcast microphone shape trade dress."),
    ("Rode", ["Røde", "Wireless GO", "Rode VideoMic", "Rodecaster Pro"], "Freedman Electronics Pty Ltd (RODE)", "Tech / Gadget", "HIGH", "Compact square clip-on wireless transmitter microphone form factor."),
    ("Audio-Technica", ["ATH-M50x", "AT2020", "LP120X", "铁三角"], "Audio-Technica Corporation", "Tech / Gadget", "HIGH", "Circumaural monitor headphones with 90-degree swiveling earcups."),
    ("Sennheiser", ["HD 600", "HD 650", "HD 800 S", "Momentum 4", "森海塞尔"], "Sennheiser electronic GmbH & Co. KG", "Tech / Gadget", "HIGH", "Open-back metal mesh oval ear cup acoustic design."),
    ("Beyerdynamic", ["DT 770 PRO", "DT 990 PRO", "DT 1990", "拜雅"], "Beyerdynamic GmbH & Co. KG", "Tech / Gadget", "HIGH", "Velour silver-grey round ear cushions and spring steel headband."),
    ("Focusrite", ["Scarlett 2i2", "Scarlett Solo", "Clarett+"], "Focusrite Audio Engineering Ltd", "Tech / Gadget", "EXTREME", "Anodized bright red aluminum unibody audio interface chassis trade dress."),
    ("Universal Audio", ["Apollo Twin", "Apollo x4", "Volt 276"], "Universal Audio, Inc.", "Tech / Gadget", "HIGH", "Large central rotary aluminum encoder knob on desktop console."),
    ("Genelec", ["8010", "8030", "G Three", "SAM Monitors"], "Genelec Oy", "Tech / Gadget", "HIGH", "Curved cast-aluminum Minimum Diffraction Enclosure (MDE) monitor shape."),

    # Top Gaming & Esports
    ("Secretlab", ["TITAN Evo", "Secretlab Chair", "SoftWeave Plus"], "Secretlab SG Pte. Ltd.", "Fashion / Footwear", "HIGH", "Integrated four-way L-ADAPT lumbar support gaming chair."),
    ("Herman Miller", ["Aeron Chair", "Embody", "Sayl Chair", "赫曼米勒"], "Herman Miller, Inc.", "Utility Patent", "EXTREME", "Pellicle suspension elastomeric mesh and parabolic posture-fit back ergonomics patents."),
    ("Steelcase", ["Gesture Chair", "Leap Chair", "Amia"], "Steelcase Inc.", "Utility Patent", "HIGH", "LiveBack contoured flexible spine backrest chair mechanism."),

    # Top Outdoor & Tactical Gear
    ("Benchmade", ["Axis Lock", "Bugout", "Osborne 940", "Griptilian"], "Benchmade Knife Company, Inc.", "Utility Patent", "EXTREME", "Ambidextrous AXIS sliding bar locking knife mechanism patent & butterfly logo."),
    ("Spyderco", ["Round Hole", "Para Military 2", "Delica 4", "Compression Lock"], "Spyderco, Inc.", "Utility Patent", "EXTREME", "Trademarked circular blade thumb opening hole (Round Hole)."),
    ("Chris Reeve", ["Sebenza", "Reeve Integral Lock"], "Chris Reeve Knives", "Utility Patent", "HIGH", "Framelock integral titanium lock bar folding knife."),
    ("Leatherman", ["Wave Plus", "Surge", "Skeletool", "Free P4", "莱特曼"], "Leatherman Tool Group, Inc.", "Utility Patent", "EXTREME", "Folding multi-tool plier with inside-accessible locking implements."),
    ("Victorinox", ["Swiss Army Knife", "Cross & Shield Logo", "Classic SD", "维氏瑞士军刀"], "Victorinox AG", "Utility Patent", "EXTREME", "Red cellidor handle scales with white cross inside heraldic shield badge."),

    # Top Luggage & Bags
    ("Mystery Ranch", ["3-Zip Design", "Urban Assault", "2 Day Assault"], "Mystery Ranch, Ltd. (YETI)", "Utility Patent", "EXTREME", "Distinctive Y-shaped three-zipper quick-access pack front patent."),
    ("Nomatic", ["Travel Pack", "Nomatic Backpack", "Peter McKinnon Camera Bag"], "Nomatic LLC", "Fashion / Footwear", "HIGH", "Matte water-resistant tarpaulin front face with magnetic water bottle pockets."),
    ("Aer", ["Travel Pack 3", "City Pack Pro", "Duffel Pack"], "Aer SF LLC", "Fashion / Footwear", "HIGH", "Central vertical exterior zipper and 1680D Cordura ballistic nylon face."),
    ("Goruck", ["GR1", "GR2", "Rucker", "Bombproof Laptop"], "GORUCK LLC", "Fashion / Footwear", "HIGH", "MOLLE webbing rows and flat-opening clamshell tactical backpack.")
]

for b in brands_50:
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
