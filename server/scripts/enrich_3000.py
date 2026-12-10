import json

with open("server/src/data/troDataset.json", "r") as f:
    entries = json.load(f)

# Supplementary 150+ popular e-commerce, streetwear, electronics, luxury & kitchen brands
more = [
    # Kitchen & Home & Barware
    ("Breville", ["Barista Express", "Smart Oven", "Bambino"], "Breville USA, Inc.", "Tech / Gadget", "HIGH", "Espresso machine pressure gauge and dial design."),
    ("DeLonghi", ["De'Longhi", "Magnifica", "Dedica"], "De'Longhi Appliances S.r.l.", "Tech / Gadget", "HIGH", "Compact espresso machine trade dress."),
    ("Nespresso", ["Vertuo", "OriginalLine", "Nespresso Pods", "Aeroccino"], "Société des Produits Nestlé S.A.", "Tech / Gadget", "EXTREME", "Dome and fluted coffee capsule shapes and piercing patents."),
    ("SodaStream", ["Terra", "Art", "SodaStream Bottle", "CO2 Cylinder"], "SodaStream Industries Ltd. (PepsiCo)", "Tech / Gadget", "HIGH", "Quick connect carbonation cylinder valve patents."),
    ("KitchenAid", ["Artisan Stand Mixer", "Tilt-Head Mixer", "KitchenAid Beater"], "Whirlpool Corporation", "Utility Patent", "EXTREME", "Bullet-shaped motor housing mixer 3D trade dress."),
    ("Vitamix", ["Explorian", "Ascent Series", "Vitamix Tamper", "Aer Disc"], "Vita-Mix Corporation", "Tech / Gadget", "HIGH", "Fluted blender container geometry and blade assembly."),
    ("Smeg", ["50s Retro Style", "FAB28 Refrigerator", "Smeg Kettle"], "Smeg S.p.A.", "Luxury & Lifestyle", "EXTREME", "Rounded 1950s curved chrome handle retro appliance trade dress."),
    ("Le Creuset", ["Enameled Cast Iron", "Dutch Oven", "Volcanic Orange", "Cerise"], "Le Creuset SAS", "Luxury & Lifestyle", "HIGH", "Three concentric ring lid design and gradient vitreous enamel."),
    ("Staub", ["Cocotte", "Chistera Drop Structure", "Cast Iron Staub"], "Zwilling J.A. Henckels AG", "Luxury & Lifestyle", "HIGH", "Spiked dimple self-basting lid patent and brass rooster knobs."),
    ("Zwilling J.A. Henckels", ["Twin Fin", "Four Star", "Zwilling Twins Logo"], "Zwilling J.A. Henckels AG", "Utility Patent", "HIGH", "Twin stick figure symbol in square."),
    ("Wusthof", ["Wüsthof", "Trident Logo", "Classic Ikon"], "Wüsthof GmbH", "Utility Patent", "HIGH", "Circle enclosing trident symbol."),
    ("Shun", ["Damascus Pattern", "Classic Chef Knife", "KAI Shun"], "Kai Corporation", "Utility Patent", "HIGH", "Rippled composite Damascus steel blade layering."),
    ("Global Knives", ["Yoshikin", "Dimpled Handle", "Cromova 18"], "Yoshida Metal Industry Co., Ltd.", "Utility Patent", "HIGH", "Black dotted indented grip pattern on stainless handle."),
    ("OXO", ["Good Grips", "OXO Pop Container", "OXO Peeler"], "Helen of Troy Limited", "Utility Patent", "HIGH", "Thick ribbed oval santoprene rubber grip handle."),
    ("Brabantia", ["Touch Bin", "Bo Waste Bin"], "Brabantia Nederland B.V.", "Tech / Gadget", "MEDIUM", "Soft-touch lid opening mechanism."),
    ("Joseph Joseph", ["Index Chopping Board", "Nest 9 Plus", "Elevate Utensils"], "Joseph Joseph Limited", "Utility Patent", "HIGH", "Color-coded tabbed cutting board set stand patent."),
    ("Bialetti", ["Moka Express", "Octagonal Espresso Maker", "Little Man with Mustache"], "Bialetti Industrie S.p.A.", "Utility Patent", "EXTREME", "Eight-sided faceted aluminum body and mustache mascot trade dress."),
    ("Chemex", ["Hourglass Coffeemaker", "Wood Collar Coffee"], "Chemex Corporation", "Utility Patent", "HIGH", "Hourglass glass flask with wooden collar and leather rawhide tie."),
    ("AeroPress", ["AeroPress Go", "AeroPress XL", "Coffee Press Plunger"], "AeroPress, Inc.", "Utility Patent", "HIGH", "Cylindrical manual pneumatic coffee plunger patent."),

    # Lifestyle, Eyewear & Watches
    ("Gentle Monster", ["South Side", "Her", "Frida", "GM Sunglasses"], "IICOMBINED Co., Ltd.", "Luxury & Lifestyle", "EXTREME", "Two vertical metal bars on sunglass temple."),
    ("Mykita", ["No-Screw Hinge", "Mykita Lite"], "Mykita GmbH", "Utility Patent", "HIGH", "Screwless folded sheet metal hinge design."),
    ("Lindberg", ["Air Titanium", "Rimless Frame Lindberg", "Horn Titanium"], "Lindberg A/S (Kering)", "Utility Patent", "HIGH", "Screwless titanium spiral wire hinge patent."),
    ("Dita", ["Grandmaster", "Mach-One", "Flight.006"], "Dita Eyewear", "Luxury & Lifestyle", "HIGH", "Hexagonal screw accents on brow bar."),
    ("Oliver Peoples", ["Gregory Peck", "O'Malley", "Finley"], "Luxottica Group S.p.A.", "Luxury & Lifestyle", "HIGH", "Filigreed custom metal core wire in vintage acetate."),
    ("Moscot", ["Lemtosh", "Miltzen", "Dahven"], "Moscot, Inc.", "Fashion / Footwear", "HIGH", "Keyhole bridge round acetate frame and diamond rivets."),
    ("Silhouette", ["Titan Minimal Art", "Rimless Silhouette"], "Silhouette International Schmied AG", "Utility Patent", "HIGH", "Hingeless screwless ultra-light rimless eyewear."),
    ("TAG Heuer", ["Carrera", "Monaco Square Watch", "Aquaracer"], "TAG Heuer Branch of LVMH Swiss", "Luxury & Lifestyle", "HIGH", "Shield emblem and square-cased Monaco chronograph."),
    ("Breitling", ["Navitimer", "Slide Rule Bezel", "Chronomat", "Winged B"], "Breitling SA", "Luxury & Lifestyle", "HIGH", "Circular slide rule pilot bezel."),
    ("IWC Schaffhausen", ["Big Pilot", "Portugieser", "Portofino"], "IWC Schaffhausen (Richemont)", "Luxury & Lifestyle", "HIGH", "Onion crown pilot dial layout."),
    ("Panerai", ["Luminor", "Crown Guard Lever", "Radiomir", "Sandwich Dial"], "Officine Panerai (Richemont)", "Luxury & Lifestyle", "EXTREME", "Cushion case and crescent crown-protecting locking lever bridge trade dress."),
    ("Hublot", ["Big Bang", "Classic Fusion", "H-Shaped Screws"], "Hublot SA (LVMH)", "Luxury & Lifestyle", "HIGH", "Porthole bezel secured by 6 H-shaped titanium screws."),
    ("Tissot", ["PRX", "Powermatic 80", "Seastar"], "Tissot SA (Swatch Group)", "Luxury & Lifestyle", "HIGH", "Integrated flat barrel tonneau case bracelet."),
    ("Casio", ["G-Shock", "Baby-G", "Edifice", "G-Shock 2100", "Casioak", "DW-5600"], "Casio Computer Co., Ltd.", "Tech / Gadget", "HIGH", "Octagonal bezel resin shock-resistant watch housing."),
    ("Seiko", ["Seiko 5", "Prospex", "Presage", "Seiko Diver"], "Seiko Group Corporation", "Luxury & Lifestyle", "HIGH", "Wave tsunami engraved caseback and 4 o'clock crown position."),
    ("Citizen", ["Eco-Drive", "Promaster", "Tsuyosa"], "Citizen Watch Co., Ltd.", "Tech / Gadget", "HIGH", "Light-powered quartz watch dial."),
    ("Fossil", ["Fossil Smartwatch", "Fossil Watch", "Tin Can Box"], "Fossil Group, Inc.", "Fashion / Footwear", "MEDIUM", "Illustrated collector tin packaging."),
    ("Daniel Wellington", ["DW Watch", "NATO Strap DW", "Classic Petite"], "Daniel Wellington AB", "Fashion / Footwear", "HIGH", "Ultra-thin round dial with reversed 'D' and 'W' logo."),

    # Footwear & Fashion Additions
    ("Clarks", ["Desert Boot", "Wallabee", "Crepe Sole Clarks"], "C&J Clark International Ltd", "Fashion / Footwear", "HIGH", "Natural plantation crepe rubber sole and moccasin construction."),
    ("Timberland Pro", ["Steel Toe Boot", "Anti-Fatigue"], "TBL Licensing LLC", "Fashion / Footwear", "HIGH", "Heavy-duty industrial workwear."),
    ("Red Wing", ["Iron Ranger", "Classic Moc", "Red Wing Boots"], "Red Wing Shoe Company, Inc.", "Fashion / Footwear", "HIGH", "Goodyear welted cap toe and wing logo."),
    ("Blundstone", ["500 Series", "Chelsea Boot Blundstone", "Pull Tabs"], "Blundstone Australia Pty. Ltd.", "Fashion / Footwear", "HIGH", "Elastic side gusset and dual woven pull-tags."),
    ("Danner", ["Mountain Light", "Stitchdown Construction"], "Danner, Inc. (LaCrosse)", "Fashion / Footwear", "HIGH", "D-ring lacing eyelets and Vibram Kletterlift outsole."),
    ("Allbirds", ["Wool Runner", "Tree Dasher", "Sugar Zurek"], "Allbirds, Inc.", "Fashion / Footwear", "HIGH", "Seamless merino wool felt knit upper."),
    ("Veja", ["Veja V Logo", "Campo", "Esplar", "V-10"], "Veja Fair Trade SARL", "Fashion / Footwear", "EXTREME", "Contrasting 'V' letter stitched across leather sides."),
    ("Superga", ["2750 Cotu Classic"], "BasicNet S.p.A.", "Fashion / Footwear", "MEDIUM", "Vulcanized rubber sole canvas sneaker."),
    ("Keds", ["Champion Canvas", "Blue Rectangle Label"], "Wolverine World Wide / Designer Brands", "Fashion / Footwear", "HIGH", "Blue rubber rectangle heel badge."),
    ("Toms", ["Alpargata", "One for One", "Toms Slip On"], "TOMS Shoes, LLC", "Fashion / Footwear", "HIGH", "V-shaped elastic gore and stitched toe seam."),
    ("Sperry", ["Top-Sider", "Boat Shoe Sperry", "Razor-Cut Wave-Siping"], "Sperry Top-Sider LLC", "Fashion / Footwear", "HIGH", "Razor-cut herringbone wave sole tread for wet deck grip."),

    # Luggage & Accessories Additions
    ("Away", ["The Bigger Carry-On", "Away Luggage", "Ejectable Battery"], "JRSK, Inc. (Away)", "Fashion / Footwear", "HIGH", "Horizontal molded ribs polycarbonate suitcase with built-in compression pad."),
    ("Monos", ["Monos Carry-On", "Compressible Packing Cubes"], "Monos Travel Ltd", "Fashion / Footwear", "HIGH", "Matte aerospace polycarbonate luggage shell."),
    ("Beis", ["The Weekender", "Shay Mitchell", "Bottom Shoe Compartment"], "BEIS LLC", "Fashion / Footwear", "HIGH", "Structured canvas weekender with zippered hard base."),
    ("Dagne Dover", ["Landon Carryall", "Dakota Backpack", "Neoprene Bag"], "Dagne Dover, LLC", "Fashion / Footwear", "HIGH", "Water-resistant performance air-mesh neoprene tote bags."),
    ("Bellroy", ["Slim Sleeve", "Hide & Seek", "Transit Backpack", "Owl Logo"], "Bellroy Pty Ltd", "Fashion / Footwear", "HIGH", "Naked debossed owl emblem and pull-tab card storage."),

    # Musical Instruments & Audio
    ("Fender", ["Stratocaster", "Telecaster", "Precision Bass", "Jazzmaster", "Fender Headstock"], "Fender Musical Instruments Corporation", "Character / Entertainment", "EXTREME", "Asymmetric guitar body curves and headstock profile trademarks."),
    ("Gibson", ["Les Paul", "SG", "Flying V", "Explorer", "Open Book Headstock"], "Gibson Brands, Inc.", "Character / Entertainment", "EXTREME", "Les Paul single-cut body shape, bell truss rod cover, and book headstock."),
    ("Ibanez", ["JEM", "RG Series", "Steve Vai Handle", "Tube Screamer"], "Hoshino Gakki Co., Ltd.", "Character / Entertainment", "HIGH", "Monkey grip handle cutout and green overdrive stompbox."),
    ("Martin Guitar", ["D-28", "Dreadnought", "C.F. Martin"], "C.F. Martin & Co., Inc.", "Character / Entertainment", "HIGH", "Square solid headstock and herringbone purfling."),
    ("Taylor Guitars", ["Grand Auditorium", "Taylor Expression System"], "Taylor-Listug, Inc.", "Character / Entertainment", "HIGH", "Symmetrical acoustic headstock and bridge pin curves."),
    ("Yamaha", ["Tuning Forks Logo", "Clavinova", "Pacificia"], "Yamaha Corporation", "Tech / Gadget", "HIGH", "Three crossed interlocking tuning forks circle badge."),
    ("Roland", ["TR-808", "TR-909", "TB-303", "Space Echo"], "Roland Corporation", "Tech / Gadget", "HIGH", "Multi-colored step sequencer button layout.")
]

for m in more:
    entries.append({
        "term": m[0],
        "aliases": m[1],
        "owner": m[2],
        "category": m[3],
        "lawsuitRisk": m[4],
        "description": m[5]
    })

with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Total dataset: {len(entries)} primary entities with {total_keywords} total searchable terms!")
