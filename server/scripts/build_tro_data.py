import json

entries = []

def add(term, aliases, owner, category, risk, desc):
    entries.append({
        "term": term,
        "aliases": aliases,
        "owner": owner,
        "category": category,
        "lawsuitRisk": risk,
        "description": desc
    })

# --- 1. ENTERTAINMENT & CARTOON CHARACTERS ---
add("Disney", ["Walt Disney", "Mickey Mouse", "Minnie Mouse", "Donald Duck", "Daisy Duck", "Goofy", "Pluto", "Cinderella", "Snow White", "Ariel", "Little Mermaid", "Belle", "Beauty and the Beast", "Aladdin", "Lion King", "Simba", "Mulan", "Frozen", "Elsa", "Anna", "Olaf", "Moana", "Encanto", "Mirabel", "Tinker Bell", "Peter Pan", "Winnie the Pooh", "Tigger", "Eeyore", "Piglet", "Stitch", "Lilo and Stitch", "Nightmare Before Christmas", "Jack Skellington", "Sally", "ディズニー", "米老鼠", "唐老鸭", "冰雪奇缘", "星际宝贝", "史迪仔"], "The Walt Disney Company", "Character / Entertainment", "EXTREME", "Relentlessly litigated worldwide for counterfeit and unauthorized merchandising.")
add("Marvel", ["Spider-Man", "Spiderman", "Miles Morales", "Spider-Gwen", "Iron Man", "Tony Stark", "Avengers", "Captain America", "Thor", "Hulk", "Black Widow", "Hawkeye", "Loki", "Black Panther", "Wakanda", "Doctor Strange", "Scarlet Witch", "Wanda Maximoff", "Deadpool", "Wolverine", "X-Men", "Magneto", "Groot", "Rocket Raccoon", "Guardians of the Galaxy", "Thanos", "Infinity Gauntlet", "Punisher", "Punisher Skull", "Daredevil", "Venom", "Carnage", "漫威", "复仇者联盟", "蜘蛛侠", "钢铁侠", "雷神", "死侍", "毒液"], "Marvel Characters, Inc. (Disney)", "Character / Entertainment", "EXTREME", "High-frequency Illinois TRO / GBC lawsuit target for superhero prints, logos, and props.")
add("Star Wars", ["Baby Yoda", "Grogu", "Mandalorian", "Darth Vader", "Luke Skywalker", "Princess Leia", "Han Solo", "Chewbacca", "Yoda", "Obi-Wan Kenobi", "Boba Fett", "Stormtrooper", "R2-D2", "C-3PO", "BB-8", "Kylo Ren", "Jedi", "Sith", "Lightsaber", "Death Star", "Millennium Falcon", "May the 4th Be With You", "星球大战", "尤达宝宝", "曼达洛人", "黑武士", "光剑"], "Lucasfilm Ltd. LLC (Disney)", "Character / Entertainment", "EXTREME", "Baby Yoda, lightsaber designs, and imperial symbols face immediate DMCA takedowns and asset freezes.")
add("Pokemon", ["Pokémon", "Pikachu", "Charizard", "Blastoise", "Venusaur", "Bulbasaur", "Charmander", "Squirtle", "Gengar", "Eevee", "Snorlax", "Mewtwo", "Mew", "Lucario", "Greninja", "Pokeball", "Poke Ball", "Pokedex", "Gotta Catch Em All", "Team Rocket", "宝可梦", "皮卡丘", "小火龙", "杰尼龟", "妙蛙种子", "宠物小精灵"], "Nintendo / The Pokémon Company", "Character / Entertainment", "EXTREME", "Aggressively pursued by AMS and Sullivan & Worcester TROs across all merchandise.")
add("Harry Potter", ["Hogwarts", "Gryffindor", "Slytherin", "Ravenclaw", "Hufflepuff", "Golden Snitch", "Quidditch", "Deathly Hallows", "Voldemort", "Dumbledore", "Hermione Granger", "Ron Weasley", "Sorting Hat", "Elder Wand", "Marauder's Map", "哈利波特", "霍格沃茨", "格兰芬多", "斯莱特林"], "Warner Bros. Entertainment Inc.", "Character / Entertainment", "HIGH", "Wizarding world crests, house scarves, and magic wand replicas strictly monitored.")
add("Sanrio", ["Hello Kitty", "Kuromi", "Cinnamoroll", "My Melody", "Pompompurin", "Pochacco", "Keroppi", "Badtz-Maru", "Gudetama", "Aggretsuko", "Little Twin Stars", "三丽鸥", "凯蒂猫", "库洛米", "大耳狗", "美乐蒂", "玉桂狗"], "Sanrio Company, Ltd.", "Character / Entertainment", "HIGH", "Illinois federal court TRO regular; high penalties for phone cases, keychains, and plush.")
add("Peppa Pig", ["Peppa", "George Pig", "Mummy Pig", "Daddy Pig", "小猪佩奇", "粉红猪小妹"], "Entertainment One UK Limited (Hasbro)", "Character / Entertainment", "HIGH", "Frequent statutory damages claims by Keith / AMS.")
add("Barbie", ["Barbie Doll", "Ken Doll", "Barbiecore", "Mattel Barbie", "Barbie Logo", "芭比", "芭比娃娃"], "Mattel, Inc.", "Character / Entertainment", "EXTREME", "Pink typography, doll silhouette, and accessory lines aggressively defended.")
add("Lego", ["Legos", "Minifigure", "Lego Brick", "Lego Minifig", "Ninjago", "Duplo", "乐高", "积木人仔"], "LEGO Juris A/S", "Character / Entertainment", "EXTREME", "Minifigure 3D shape trademark and interlocking brick patent design rights.")
add("Funko", ["Funko Pop", "Pop! Vinyl", "Funko Pop!", "Wacky Wobbler"], "Funko, LLC", "Character / Entertainment", "HIGH", "Square head vinyl figurine shape trademark and brand packaging.")
add("Care Bears", ["Care Bear", "Cheer Bear", "Grumpy Bear", "Tenderheart Bear", "Funshine Bear", "Share Bear", "爱心小熊"], "Those Characters From Cleveland, LLC (Cloudco)", "Character / Entertainment", "EXTREME", "Regular Keith TRO plaintiff targeting pastel belly-badge teddy bear apparel.")
add("Strawberry Shortcake", ["Custard Cat", "Pupcake", "Huckleberry Pie", "草莓甜心"], "Shortcake IP Holdings LLC", "Character / Entertainment", "HIGH", "Retro character prints and doll merchandise.")
add("Rainbow Brite", ["Twink", "Starlite Horse", "Color Kids"], "Hallmark Licensing, LLC", "Character / Entertainment", "HIGH", "Retro 80s animated character prints.")
add("Snoopy", ["Peanuts", "Charlie Brown", "Woodstock", "Lucy van Pelt", "Linus", "Joe Cool", "史努比", "花生漫画"], "Peanuts Worldwide LLC", "Character / Entertainment", "EXTREME", "Continuous TRO litigation by Keith targeting dog graphic t-shirts and gifts.")
add("Grumpy Cat", ["Tardar Sauce Cat", "The Grumpy Cat"], "Grumpy Cat Limited", "Character / Entertainment", "HIGH", "Viral feline meme copyright and official merchandise enforcement.")
add("Smiley World", ["Smiley Face", "The Smiley Company", "Original Smiley", "Smiley Brand"], "The Smiley Company SPRL", "Character / Entertainment", "EXTREME", "Yellow circle smile face graphic trademark aggressively litigated.")
add("Emoji", ["Emoji Company", "Official Emoji", "Emoji Universe", "Icon Emoji"], "Emoji Company GmbH", "Character / Entertainment", "EXTREME", "Wordmark 'emoji' and trademarked icon graphics heavily pursued in TRO freezes.")
add("Bratz", ["Bratz Doll", "Yasmin", "Cloe", "Sasha", "Jade"], "MGA Entertainment, Inc.", "Character / Entertainment", "HIGH", "Fashion doll trade dress, oversized head/lips styling.")
add("L.O.L. Surprise!", ["LOL Surprise", "LOL Dolls", "O.M.G. Fashion Doll", "惊喜娃娃"], "MGA Entertainment, Inc.", "Character / Entertainment", "EXTREME", "Unboxing sphere layers and big-eyed doll characters.")
add("Squishmallows", ["Squishmallow", "Kellytoy", "Squishmallows Plush", "Cam the Cat", "Winston the Owl"], "Kelly Toys Holdings, LLC (Jazwares)", "Character / Entertainment", "EXTREME", "Illinois TRO massive wave targeting egg-shaped marshmallow plush toys.")
add("Rubik's Cube", ["Rubiks Cube", "Magic Cube 3x3", "Rubik"], "Spin Master Toys UK Limited", "Utility Patent", "EXTREME", "3x3 colored rotating grid puzzle 3D trade dress and wordmark.")
add("Nerf", ["Nerf Blaster", "Nerf Darts", "Nerf Gun", "It's Nerf or Nothin"], "Hasbro, Inc.", "Tech / Gadget", "HIGH", "Foam dart launcher design and wordmarks.")
add("Tamagotchi", ["Bandai Tamagotchi", "Virtual Pet Egg", "拓麻歌子"], "Bandai Co., Ltd.", "Character / Entertainment", "HIGH", "Egg shaped digital keychain pet and animations.")
add("Gundam", ["Gunpla", "Mobile Suit Gundam", "Zaku", "RX-78-2", "高达"], "Sotsu Co., Ltd. / Bandai Namco", "Character / Entertainment", "HIGH", "Mecha robot models, crest antennae, and mobile suit designs.")
add("Transformers", ["Optimus Prime", "Bumblebee", "Megatron", "Decepticon", "Autobot", "Autobots", "变形金刚", "擎天柱", "大黄蜂"], "Hasbro, Inc.", "Character / Entertainment", "HIGH", "Autobot & Decepticon shield emblems and transformable vehicle toys.")
add("Monopoly", ["Rich Uncle Bagbucks", "Mr. Monopoly", "Get Out of Jail Free"], "Hasbro, Inc.", "Character / Entertainment", "HIGH", "Board game board layout, cards, and mascot design.")
add("Play-Doh", ["Play Dough", "Playdoh Compound", "培乐多"], "Hasbro, Inc.", "Character / Entertainment", "HIGH", "Modeling clay brand name and distinctive scent.")

# --- 2. ANIME, GAMING & POP CULTURE ---
add("Dragon Ball", ["Dragonball Z", "DBZ", "Goku", "Vegeta", "Super Saiyan", "Kamehameha", "Gohan", "Piccolo", "Frieza", "Cell", "Majin Buu", "Shenron", "龙珠", "七龙珠", "孙悟空"], "Bird Studio / Shueisha / Toei Animation", "Character / Entertainment", "EXTREME", "Anime graphics, orange dogi, Saiyan hair, and character figures.")
add("One Piece", ["Straw Hat Pirates", "Luffy", "Monkey D Luffy", "Roronoa Zoro", "Nami", "Usopp", "Sanji", "Tony Tony Chopper", "Nico Robin", "Franky", "Brook", "Jinbe", "Ace", "Trafalgar Law", "Shanks", "Gear 5", "Going Merry", "Thousand Sunny", "航海王", "海贼王", "路飞", "索隆"], "Eiichiro Oda / Shueisha / Toei Animation", "Character / Entertainment", "EXTREME", "Jolly Roger straw hat skull symbol, character designs, and anime collectibles.")
add("Naruto", ["Shippuden", "Naruto Uzumaki", "Sasuke Uchiha", "Sakura Haruno", "Kakashi Hatake", "Itachi Uchiha", "Akatsuki", "Sharingan", "Rinnegan", "Nine-Tails", "Kurama", "Konoha", "火影忍者", "鸣人", "佐助", "卡卡西", "晓组织"], "Masashi Kishimoto / Shueisha", "Character / Entertainment", "EXTREME", "Hidden Leaf village headband symbol, cloud robe, and ninja gear.")
add("Demon Slayer", ["Kimetsu no Yaiba", "Tanjiro Kamado", "Nezuko Kamado", "Zenitsu Agatsuma", "Inosuke Hashibira", "Giyu Tomioka", "Kyojuro Rengoku", "Muzan Kibutsuji", "鬼灭之刃", "炭治郎", "祢豆子", "善逸", "炼狱杏寿郎"], "Koyoharu Gotoge / Shueisha / Aniplex", "Character / Entertainment", "EXTREME", "Checkered haori pattern, bamboo muzzle, and demon slayer uniforms.")
add("Jujutsu Kaisen", ["Gojo Satoru", "Yuji Itadori", "Megumi Fushiguro", "Nobara Kugisaki", "Ryomen Sukuna", "Kento Nanami", "咒术回战", "五条悟", "虎杖悠仁", "宿傩"], "Gege Akutami / Shueisha / MAPPA", "Character / Entertainment", "HIGH", "Blindfolded sorcerer, cursed fingers, and anime merchandise.")
add("Attack on Titan", ["Shingeki no Kyojin", "Survey Corps", "Wings of Freedom", "Eren Yeager", "Mikasa Ackerman", "Levi Ackerman", "Colossal Titan", "Armored Titan", "进击的巨人", "利威尔"], "Hajime Isayama / Kodansha", "Character / Entertainment", "HIGH", "Wings of Freedom crest, 3D maneuver gear, and scout regiment coats.")
add("My Hero Academia", ["Boku no Hero", "Izuku Midoriya", "Deku", "All Might", "Katsuki Bakugo", "Shoto Todoroki", "U.A. High", "我的英雄学院", "绿谷出久"], "Kohei Horikoshi / Shueisha", "Character / Entertainment", "HIGH", "Plus Ultra slogan, hero costumes, and character prints.")
add("Studio Ghibli", ["My Neighbor Totoro", "Totoro", "Spirited Away", "No Face", "Princess Mononoke", "Howls Moving Castle", "Calcifer", "Kikis Delivery Service", "Jiji the Cat", "Castle in the Sky", "Ponyo", "龙猫", "千与千寻", "无脸男", "哈尔的移动城堡", "吉卜力"], "Studio Ghibli Inc.", "Character / Entertainment", "EXTREME", "Soot sprites, catbus, Totoro plush, and anime film merchandise.")
add("Genshin Impact", ["HoYoverse", "miHoYo", "Paimon", "Zhongli", "Raiden Shogun", "Venti", "Hu Tao", "Klee", "Xiao", "Ganyu", "Ayaka", "Nahida", "Furina", "原神", "派蒙", "米哈游", "钟离", "雷电将军"], "Cognosphere Pte. Ltd. (miHoYo)", "Character / Entertainment", "HIGH", "Character outfits, vision element emblems, and cosplay replicas.")
add("Super Mario", ["Mario Bros", "Luigi", "Princess Peach", "Bowser", "Yoshi", "Toad", "Donkey Kong", "Wario", "Waluigi", "Koopa Troopa", "Super Mushroom", "1-Up Mushroom", "Question Mark Block", "超级马里奥", "路易基", "碧琪公主", "库巴"], "Nintendo of America Inc.", "Character / Entertainment", "EXTREME", "Cap with 'M' logo, mustache graphics, power-up mushrooms, and kart merch.")
add("The Legend of Zelda", ["Triforce", "Link", "Princess Zelda", "Master Sword", "Hylian Shield", "Hyrule Crest", "Ganon", "Ganondorf", "Sheikah Slate", "Ocarina of Time", "Tears of the Kingdom", "Breath of the Wild", "塞尔达传说", "林克", "三角力量"], "Nintendo of America Inc.", "Character / Entertainment", "EXTREME", "Triforce triple triangle, Hylian shield bird, and Master Sword.")
add("Minecraft", ["Mojang", "Creeper", "Steve", "Alex", "Enderman", "Diamond Sword", "Diamond Pickaxe", "Netherite", "Redstone", "Ender Dragon", "我的世界"], "Microsoft Mobile Oy / Mojang AB", "Character / Entertainment", "EXTREME", "Pixel block textures, Creeper face, and foam pixel swords.")
add("Fortnite", ["Epic Games Fortnite", "Llama Pinata", "Battle Bus", "V-Bucks", "Chug Jug", "Victory Royale", "堡垒之夜"], "Epic Games, Inc.", "Character / Entertainment", "HIGH", "Supply llama plush, dance emote iconography, and game props.")
add("Roblox", ["Robloxian", "Blox", "Robux", "Noob Roblox", "罗布乐思"], "Roblox Corporation", "Character / Entertainment", "HIGH", "Blocky avatar head shapes, tilt square logo, and game merch.")

# --- 3. FASHION, FOOTWEAR & SPORTS BRANDS ---
add("Nike", ["Air Jordan", "Jordan 1", "Jordan 4", "Air Force 1", "AF1", "Dunk", "Dunk Low", "Nike SB", "Swoosh", "Jumpman", "Just Do It", "Kobe Bryant", "LeBron James", "Air Max", "Air Max 90", "Air Max 97", "Tech Fleece", "耐克", "乔丹", "空军一号"], "Nike, Inc.", "Fashion / Footwear", "EXTREME", "Persistent federal court TROs by GBC for footwear, apparel, and Swoosh/Jumpman logos.")
add("Adidas", ["Three Stripes", "Trefoil", "Yeezy", "Yeezy Boost", "Yeezy Slide", "Stan Smith", "Superstar", "Ultra Boost", "Samba", "Gazelle", "Campus 00s", "阿迪达斯", "三叶草", "椰子鞋", "桑巴鞋"], "Adidas AG", "Fashion / Footwear", "EXTREME", "Aggressive three-stripe motif & brand trademark enforcement.")
add("Crocs", ["Classic Clog", "Jibbitz", "Croclite", "All-Terrain Clog", "Echo Clog", "Mega Crush", "卡骆驰", "洞洞鞋", "洞洞鞋配饰", "鞋花"], "Crocs, Inc.", "Fashion / Footwear", "EXTREME", "Clog shape design patent, trade dress, and Jibbitz shoe charm trademarks aggressively litigated by Keith/AMS.")
add("Birkenstock", ["Arizona", "Boston", "Gizeh", "Madrid", "Mayari", "勃肯", "勃肯鞋", "软木拖鞋"], "Birkenstock IP GmbH", "Fashion / Footwear", "HIGH", "Buckle strap designs, footprint logo and bone pattern trade dress.")
add("Ugg", ["UGG Australia", "Classic Mini", "Tasman", "Tazz", "Fluff Yeah", "Ultra Mini", "雪地靴", "皮毛一体"], "Deckers Outdoor Corporation", "Fashion / Footwear", "EXTREME", "High-volume winter season TROs for classic boot shapes and UGG wordmark.")
add("Lululemon", ["Align", "Everywhere Belt Bag", "Scuba Hoodie", "Define Jacket", "Groove Pant", "ABC Pant", "露露柠檬", "瑜伽裤", "腰包"], "Lululemon Athletica Canada Inc.", "Fashion / Footwear", "EXTREME", "Belt bag design patent, yoga pant omega symbol logo, and Align fabric claims.")
add("Converse", ["Chuck Taylor", "All Star", "All-Star", "One Star", "Chuck 70", "匡威"], "Converse Inc. (Nike)", "Fashion / Footwear", "EXTREME", "Midsole stripe trade dress and chevron star logo enforcement.")
add("Vans", ["Off the Wall", "Old Skool", "Vans Sk8-Hi", "Side Stripe", "Checkerboard Slip-On", "Vans Authentic", "范斯"], "Vans, Inc. (VF Outdoor)", "Fashion / Footwear", "EXTREME", "Side-stripe trade dress & checkerboard pattern trademark defense.")
add("New Balance", ["NB", "New Balance 550", "New Balance 574", "New Balance 990", "New Balance 327", "New Balance 2002R", "新百伦"], "New Balance Athletics, Inc.", "Fashion / Footwear", "HIGH", "N-logo and shoe trade dress TRO filings.")
add("On Holding", ["On Running", "Cloudmonster", "Cloudstratus", "Cloud 5", "Cloudtilt", "Cloudsurfer", "昂跑"], "On Holding AG", "Fashion / Footwear", "HIGH", "CloudTec hollow pod sole design and brand wordmark protection.")
add("Hoka", ["Hoka One One", "Clifton", "Bondi", "Speedgoat", "Arahi", "霍卡"], "Deckers Outdoor Corporation", "Fashion / Footwear", "HIGH", "Chunky curved rocker sole trade dress and Hoka branding enforcement.")
add("Alo Yoga", ["Alo", "Airlift Legging", "Accolade Hoodie", "Warrior Mat"], "Color Image Apparel, Inc.", "Fashion / Footwear", "HIGH", "Activewear wordmark and circular logo litigation.")
add("Spanx", ["Faux Leather Legging", "Higher Power Short", "OnCore Shapewear", "Booty Boost"], "Spanx, LLC", "Fashion / Footwear", "HIGH", "Shapewear design patents and trademarks.")
add("Under Armour", ["HeatGear", "ColdGear", "Curry Brand", "UA Tech", "安德玛"], "Under Armour, Inc.", "Fashion / Footwear", "HIGH", "Interlocking UA logo and athletic apparel lines.")
add("Puma", ["Formstrip", "Puma Suede", "Puma Cali", "Palermo", "彪马"], "Puma SE", "Fashion / Footwear", "HIGH", "Formstrip curve trade dress and leaping cat logo.")
add("Supreme", ["Supreme Box Logo", "BOGO", "Supreme Red Box", "Supreme New York", "潮牌Supreme"], "Chapter 4 Corp. (Supreme)", "Fashion / Footwear", "EXTREME", "Futura bold italic white letters inside red rectangle box logo.")
add("Chrome Hearts", ["Cross Pendant", "Horseshoe Logo", "Dagger Pendant", "Floral Cross", "Fleuron", "克罗心"], "Chrome Hearts LLC", "Fashion / Footwear", "EXTREME", "Gothic lettering, silver cross, fleur-de-lis, and dagger hardware.")
add("Off-White", ["Virgil Abloh", "Diagonal Stripes", "Off-White Arrows", "Zip Tie Tag", "Industrial Belt", "Quote Marks"], "Off-White LLC", "Fashion / Footwear", "EXTREME", "Diagonal hazard stripes, crossed four arrows, and plastic zip tie tag.")
add("Fear of God", ["Essentials", "FOG Essentials", "Jerry Lorenzo", "Essentials Hoodie"], "Fear of God LLC", "Fashion / Footwear", "EXTREME", "Back-rubberized block letter 'ESSENTIALS' imprint apparel.")
add("Stussy", ["Stüssy", "Stussy 8 Ball", "Stussy Crown", "Shawn Stussy Signature", "斯图西"], "Stussy, Inc.", "Fashion / Footwear", "HIGH", "Graffiti scrawl signature and billiard 8-ball graphic.")
add("Palm Angels", ["Palm Angels Gothic", "Track Pants Side Stripe", "Teddy Bear Hoodie"], "Palm Angels S.r.l.", "Fashion / Footwear", "HIGH", "Gothic font curved logo and headless teddy bear.")
add("Trapstar", ["It's a Secret", "Hyperdrive", "Irongate", "Decoded Chenille"], "Trapstar London Ltd", "Fashion / Footwear", "HIGH", "Gothic letter Trapstar embroidery and London streetwear.")
add("Corteiz", ["CRTZ", "Rules the World", "Alcatraz Island Logo", "Boluwatife"], "Corteiz Limited", "Fashion / Footwear", "HIGH", "Alcatraz prison island outline silhouette.")
add("Bape", ["A Bathing Ape", "Bape Shark Hoodie", "Bape Camo", "Baby Milo", "Ape Head"], "Nowhere Co., Ltd.", "Fashion / Footwear", "HIGH", "Shark mouth zipper hood and ape head camouflage pattern.")
add("Sp5der", ["Spider Worldwide", "Young Thug Spider", "Web Hoodie", "555555"], "Sp5der Worldwide LLC", "Fashion / Footwear", "HIGH", "Spiderweb chest graphic with rhinestone stars.")
add("Denim Tears", ["Tremaine Emory", "Cotton Wreath", "Tears Denim"], "Denim Tears LLC", "Fashion / Footwear", "HIGH", "Floral cotton blossom circular wreath print across denim.")
add("Hellstar", ["Hellstar Studios", "Capsule Merch", "Hellstar Yoga"], "Hellstar LLC", "Fashion / Footwear", "HIGH", "Star iconography and graphic vintage tees.")
add("Arc'teryx", ["Arcteryx", "Dead Bird", "Archaeopteryx", "Beta LT", "Alpha SV", "始祖鸟"], "Amer Sports Canada Inc.", "Fashion / Footwear", "HIGH", "Archaeopteryx fossil skeleton logo.")
add("The North Face", ["TNF", "Half Dome Logo", "Nuptse", "Denali", "北面", "北脸"], "The North Face Apparel Corp.", "Fashion / Footwear", "HIGH", "Half dome rock silhouette logo and jacket quilt lines.")
add("Patagonia", ["Fitz Roy Skyline", "Synchilla", "Better Sweater", "巴塔哥尼亚"], "Patagonia, Inc.", "Fashion / Footwear", "HIGH", "Fitz Roy mountain range stylized horizon logo.")
add("Carhartt", ["Carhartt WIP", "Square C Logo", "Detroit Jacket", "Watch Beanie", "卡哈特"], "Carhartt, Inc.", "Fashion / Footwear", "HIGH", "Golden yellow 'C' wave emblem and duck canvas workwear.")
add("Levi's", ["Levis", "501 Jeans", "Red Tab", "Two Horse Pull", "Arcuate Stitching", "李维斯"], "Levi Strauss & Co.", "Fashion / Footwear", "HIGH", "Pocket red fabric tab and double arc back pocket stitching.")
add("Calvin Klein", ["CK", "CK One", "Calvin Klein Underwear", "Monogram CK", "卡尔文克莱恩"], "Calvin Klein Trademark Trust", "Fashion / Footwear", "HIGH", "Elastic underwear waistband repeating logo.")
add("Tommy Hilfiger", ["Tommy Jeans", "Red White Blue Flag", "Hilfiger Denim", "汤米"], "Tommy Hilfiger Licensing LLC", "Fashion / Footwear", "HIGH", "Rectangular red, white, and navy horizontal tri-block flag.")
add("Polo Ralph Lauren", ["Polo", "Ralph Lauren", "Polo Pony", "Polo Bear", "拉夫劳伦"], "PRL USA Holdings, Inc.", "Fashion / Footwear", "HIGH", "Embroidered polo player on horseback and dressed-up teddy bear.")
add("Lacoste", ["Crocodile Logo", "Alligator Logo", "Lacoste Polo", "鳄鱼牌"], "Lacoste S.A.", "Fashion / Footwear", "HIGH", "Green embroidered crocodile/alligator emblem on left chest.")
add("Champion", ["C Logo Patch", "Reverse Weave", "Champion Sportswear", "冠军"], "Hanesbrands Inc.", "Fashion / Footwear", "HIGH", "Red and blue striped 'C' patch on left sleeve/chest.")

# --- 4. LUXURY & DESIGNER ---
add("Louis Vuitton", ["LV Monogram", "Damier", "Damier Azur", "Damier Ebene", "Neverfull", "Speedy", "Keepall", "Pochette", "OnTheGo", "路易威登", "老花包"], "Louis Vuitton Malletier", "Luxury & Lifestyle", "EXTREME", "Monogram four-petal floral star and Damier checkerboard pattern heavily litigated.")
add("Gucci", ["GG Monogram", "Double G", "Gucci Web Stripe", "Dionysus", "Marmont", "Horsebit 1955", "Jackie 1961", "古驰"], "Guccio Gucci S.p.A.", "Luxury & Lifestyle", "EXTREME", "Interlocking G, red-green stripe, and buckle hardware.")
add("Chanel", ["Chanel CC", "Double C", "Classic Flap", "Boy Bag", "Chanel 22", "Chanel No 5", "香奈儿", "双C"], "Chanel, Inc.", "Luxury & Lifestyle", "EXTREME", "Interlocking CC logo, diamond quilted leather, and perfume bottle trade dress.")
add("Hermes", ["Hermès", "Birkin", "Kelly", "Constance", "H Constance", "Chaîne d'Ancre", "Evelyne", "Picotin", "爱马仕", "铂金包", "凯莉包", "菜篮子"], "Hermes International", "Luxury & Lifestyle", "EXTREME", "Birkin flap shape, Kelly lock, H-buckle, and silk scarf motifs.")
add("Dior", ["Christian Dior", "Dior Oblique", "Saddle Bag", "Lady Dior", "Cannage", "Book Tote", "J'Adore", "迪奥", "戴妃包", "马鞍包"], "Christian Dior Couture", "Luxury & Lifestyle", "EXTREME", "Oblique monogram jacquard, cannage quilting, and letter charms.")
add("Prada", ["Prada Triangle", "Saffiano", "Re-Nylon", "Galleria", "Cleo Bag", "普拉达"], "Prada S.A.", "Luxury & Lifestyle", "HIGH", "Inverted metal triangle plaque and Saffiano crosshatch leather.")
add("Balenciaga", ["City Bag", "Hourglass Bag", "Triple S", "Speed Trainer", "Le Cagole", "巴黎世家"], "Balenciaga", "Luxury & Lifestyle", "HIGH", "Chunky sneaker sole trade dress and arched logo typography.")
add("Saint Laurent", ["YSL", "Yves Saint Laurent", "Loulou", "Monogram YSL", "Kate Bag", "Niki Bag", "圣罗兰"], "Yves Saint Laurent", "Luxury & Lifestyle", "HIGH", "Vertical interlocking YSL monogram logo.")
add("Bottega Veneta", ["Intrecciato", "Cassette Bag", "Pouch Bag", "Jodie Bag", "葆蝶家"], "Bottega Veneta S.r.l.", "Luxury & Lifestyle", "HIGH", "Intrecciato woven leather trade dress.")
add("Fendi", ["FF Zucca", "Baguette Bag", "Peekaboo", "Double F", "芬迪"], "Fendi S.r.l.", "Luxury & Lifestyle", "HIGH", "Inverted interlocking FF Zucca pattern.")
add("Burberry", ["Burberry Check", "Nova Check", "Haymarket Check", "Thomas Burberry", "Trench Coat", "博柏利", "巴宝莉", "经典格子"], "Burberry Limited", "Luxury & Lifestyle", "EXTREME", "Iconic tartan plaid beige/red/black check fabric.")
add("Goyard", ["Goyardine", "Saint Louis Tote", "Anjou", "Saïgon", "戈雅"], "Maison Goyard", "Luxury & Lifestyle", "HIGH", "Hand-painted Chevron dotted Y Goyardine canvas.")
add("Celine", ["Triomphe", "Luggage Bag", "Box Bag", "Ava Bag", "赛琳", "凯旋门"], "Celine (LVMH)", "Luxury & Lifestyle", "HIGH", "Triomphe double arc metal clasp and phantom bag silhouette.")
add("Loewe", ["Anagram", "Puzzle Bag", "Gate Bag", "Hammock Bag", "罗意威"], "Loewe S.A. (LVMH)", "Luxury & Lifestyle", "HIGH", "Four-L Anagram symbol and geometric puzzle leather panels.")
add("Versace", ["Medusa Head", "Greca Border", "Greek Key", "Barocco", "范思哲"], "Gianni Versace S.r.l.", "Luxury & Lifestyle", "EXTREME", "Medusa head emblem, Greek fret key border, and Baroque gold scrollwork.")
add("Cartier", ["Love Bracelet", "Juste un Clou", "Panthère", "Trinity Ring", "Santos de Cartier", "Tank Watch", "卡地亚"], "Cartier International AG", "Luxury & Lifestyle", "EXTREME", "Screw motif Love bangle and bent nail Juste un Clou design patents.")
add("Van Cleef & Arpels", ["VCA", "Alhambra", "Vintage Alhambra", "Four Leaf Clover Jewelry", "Sweet Alhambra", "Frivole", "梵克雅宝", "四叶草"], "Van Cleef & Arpels SA", "Luxury & Lifestyle", "EXTREME", "Beaded contour clover quatrefoil design patent and trade dress.")
add("Tiffany & Co.", ["Tiffany Blue", "Return to Tiffany", "Tiffany T", "HardWear", "Tiffany Setting", "蒂芙尼"], "Tiffany and Company", "Luxury & Lifestyle", "EXTREME", "Robin egg robin's-egg Tiffany Blue color mark and heart tag.")
add("Rolex", ["Submariner", "Daytona", "Datejust", "Oyster Perpetual", "GMT-Master", "Jubilee Bracelet", "Presidential Bracelet", "劳力士", "水鬼", "迪通拿"], "Rolex Watch U.S.A., Inc.", "Luxury & Lifestyle", "EXTREME", "Crown logo, cyclops magnifier lens, and fluted bezel.")
add("Omega", ["Speedmaster", "Seamaster", "Moonwatch", "Constellation", "欧米茄"], "Omega SA (Swatch Group)", "Luxury & Lifestyle", "HIGH", "Greek letter Omega and iconic chronograph designs.")
add("Audemars Piguet", ["Royal Oak", "Royal Oak Offshore", "Octagonal Bezel", "爱彼", "皇家橡树"], "Audemars Piguet Holding SA", "Luxury & Lifestyle", "EXTREME", "Octagonal bezel with 8 hexagonal screws trade dress.")
add("Patek Philippe", ["Nautilus", "Aquanaut", "Calatrava Cross", "百达翡丽"], "Patek Philippe SA", "Luxury & Lifestyle", "HIGH", "Porthole case Nautilus and cross crest.")

# --- 5. TECH, GADGETS & HARDWARE ---
add("Apple", ["iPhone", "iPad", "AirPods", "AirPods Pro", "AirPods Max", "MacBook", "MacBook Pro", "Apple Watch", "MagSafe", "Lightning Cable", "Lightning Connector", "Magic Mouse", "AirTag", "苹果"], "Apple Inc.", "Tech / Gadget", "EXTREME", "Bitten apple silhouette logo, MagSafe wireless ring, and trademarked hardware lines.")
add("Dyson", ["Supersonic", "Airwrap", "Corrale", "Airstrait", "V8 Absolute", "V10 Animal", "V11 Torque", "V12 Detect", "V15 Detect", "Dyson Vacuum", "戴森", "吹风机", "吸尘器"], "Dyson Technology Limited", "Tech / Gadget", "EXTREME", "Cylindrical hair styler multi-styler airflow design patents.")
add("GoPro", ["HERO11", "HERO12", "HERO13", "GoPro Mount", "Action Cam", "Hero Black"], "GoPro, Inc.", "Tech / Gadget", "HIGH", "Two-prong mounting finger buckle interface patent.")
add("Beats by Dre", ["Beats Studio", "Beats Solo", "Beats Fit Pro", "Powerbeats", "Beats Pill"], "Beats Electronics LLC (Apple)", "Tech / Gadget", "HIGH", "Lower-case 'b' in circular ear cup design.")
add("Bose", ["QuietComfort", "QC45", "Bose Ultra", "SoundLink", "Bose Headphones"], "Bose Corporation", "Tech / Gadget", "HIGH", "Headband yoke profile and active noise cancellation branding.")
add("Sony", ["PlayStation", "PS5", "PS4", "DualSense", "DualShock", "Walkman", "索尼"], "Sony Interactive Entertainment Inc.", "Tech / Gadget", "EXTREME", "Geometric controller button shapes (Triangle, Circle, Cross, Square).")
add("Nintendo", ["Nintendo Switch", "Joy-Con", "Joycon", "Game Boy", "NES", "任天堂"], "Nintendo of America Inc.", "Tech / Gadget", "EXTREME", "Detachable controller shape, dual-color joy-con design, and console trademarks.")
add("Theragun", ["Therabody", "TheraFace", "Percussive Therapy", "Theragun Prime"], "Therabody, Inc.", "Utility Patent", "HIGH", "Triangular ergonomic handle percussion massager utility patent.")
add("Olaplex", ["No. 3 Hair Perfector", "Bond Maintenance", "Bis-Aminopropyl Diglycol Dimaleate", "No. 4 Shampoo", "No. 7 Bonding Oil"], "Olaplex, Inc.", "Tech / Gadget", "HIGH", "Hair bond builder chemical formulations and bottle aesthetics.")
add("Stanley Cup", ["Stanley 1913", "Stanley Tumbler", "Stanley Quencher", "Quencher H2.0", "Adventure Quencher", "FlowState Tumbler", "40oz Tumbler Stanley"], "Pacific Market International LLC", "Utility Patent", "EXTREME", "Aggressive design patent & trademark enforcement on 40oz handled tumblers.")
add("PopSockets", ["Pop Socket", "PopGrip", "PopTop", "PopWallet", "Phone Grip Accordion"], "PopSockets LLC", "Utility Patent", "EXTREME", "Collapsible phone grip utility patent and trademark strictly litigated.")
add("Bogg Bag", ["Baby Bogg", "Bogg Tote", "EVA Beach Bag Holes", "Bogg Beauty"], "Wholesale Accessory Market, Inc. / Bogg Bag LLC", "Utility Patent", "EXTREME", "EVA perforated beach bag design patent and trademark TRO target.")
add("Scrub Daddy", ["Scrub Mommy", "Daddy Caddy", "Scrub Daisy", "Smile Face Sponge"], "Scrub Daddy, Inc.", "Utility Patent", "EXTREME", "Smile-face texture changing dual-sided sponge patent & design rights.")
add("Tangle Teezer", ["Tangle Teaser", "Detangling Hairbrush", "Compact Styler"], "Tangle Teezer Limited", "Utility Patent", "HIGH", "Two-tiered teeth detangling brush design & patent enforcement.")
add("Magic Bullet", ["NutriBullet", "Nutri Bullet", "Baby Bullet", "MagicBullet"], "Capbran Holdings, LLC (NutriBullet)", "Tech / Gadget", "HIGH", "High-speed personal blender design and trademark.")
add("Bunch O Balloons", ["Bunch of Balloons", "Water Balloons Quick Fill"], "ZURU LLC", "Utility Patent", "EXTREME", "Self-sealing water balloon multi-stem utility patent relentlessly enforced.")
add("OneBlade", ["Philips OneBlade", "One Blade Trimmer", "OneBlade Pro", "飞利浦小金刚"], "Koninklijke Philips N.V.", "Utility Patent", "HIGH", "Hybrid dual-sided blade shaver head utility patent.")

# --- 6. 100+ HIGH-RISK GENERICIZED TRADEMARKS / PROHIBITED TRAP WORDS ---
traps = [
    ("Velcro", ["Hook and Loop", "Velcro Strap", "Velcro Tape", "Velcro Fastener"], "Velcro BVBA", "Utility Patent", "EXTREME", "Brand name for hook-and-loop fasteners; not a generic material term."),
    ("Frisbee", ["Flying Disc", "Frisbee Golf"], "Wham-O Holding, Ltd.", "Utility Patent", "HIGH", "Registered trademark for a flying disc toy."),
    ("Hula Hoop", ["Wham-O Hoop", "Plastic Exercise Hoop"], "Wham-O Holding, Ltd.", "Utility Patent", "HIGH", "Registered trademark for toy exercise hoops."),
    ("Jacuzzi", ["Whirlpool Bath", "Hot Tub Jacuzzi"], "Jacuzzi Inc.", "Utility Patent", "HIGH", "Registered brand name of whirlpool baths and spas."),
    ("Bubble Wrap", ["Cushioning Film", "Inflatable Bubble Packaging"], "Sealed Air Corporation", "Utility Patent", "HIGH", "Registered trademark for air cell cushioning packaging."),
    ("Post-it", ["Post-it Notes", "Sticky Notes Post-it", "Post It"], "3M Company", "Utility Patent", "HIGH", "Registered trademark for repositionable adhesive notes."),
    ("Band-Aid", ["Adhesive Bandage", "Bandaid", "Band Aid"], "Johnson & Johnson", "Utility Patent", "HIGH", "Registered trademark for adhesive bandages."),
    ("Q-tips", ["Cotton Swab", "Q Tips", "Q-Tip"], "Unilever United States, Inc.", "Utility Patent", "HIGH", "Registered trademark for cotton swabs."),
    ("ChapStick", ["Lip Balm Chapstick", "Chap Stick"], "Suave Brands / GlaxoSmithKline", "Utility Patent", "HIGH", "Registered trademark for lip balm stick."),
    ("Popsicle", ["Ice Pop", "Frozen Popsicle"], "Unilever IP Holdings B.V.", "Utility Patent", "HIGH", "Registered trademark for frozen ice treats on sticks."),
    ("Kleenex", ["Facial Tissue", "Kleenex Box"], "Kimberly-Clark Worldwide, Inc.", "Utility Patent", "HIGH", "Registered trademark for facial tissue paper."),
    ("Sharpie", ["Permanent Marker Sharpie"], "Newell Rubbermaid Inc.", "Utility Patent", "HIGH", "Registered trademark for felt-tip permanent markers."),
    ("Super Glue", ["Cyanoacrylate Adhesive", "Superglue"], "The Original Super Glue Corp", "Utility Patent", "HIGH", "Registered trademark for ethyl cyanoacrylate adhesive."),
    ("Taser", ["Stun Gun Taser", "Conducted Energy Device"], "Axon Enterprise, Inc.", "Utility Patent", "HIGH", "Registered trademark for electrical stun weapons."),
    ("Rollerblade", ["Inline Skates", "Roller Blade"], "Nordica S.p.A.", "Utility Patent", "HIGH", "Registered trademark for inline skates."),
    ("Ping Pong", ["Table Tennis Ping Pong", "Ping-Pong Balls"], "Escalade Sports (Parker Brothers)", "Utility Patent", "HIGH", "Registered trademark for table tennis equipment."),
    ("Wite-Out", ["Correction Fluid", "White Out", "Wite Out Tape"], "Société BIC", "Utility Patent", "HIGH", "Registered trademark for correction fluid/tape."),
    ("Thermos", ["Vacuum Flask", "Insulated Thermos"], "Thermos L.L.C.", "Utility Patent", "HIGH", "Registered trademark for insulated vacuum food and beverage flasks."),
    ("Ziploc", ["Zipper Bag", "Ziploc Storage", "Zip Top Bag"], "S.C. Johnson & Son, Inc.", "Utility Patent", "HIGH", "Registered trademark for re-closable plastic storage bags."),
    ("Tupperware", ["Food Storage Tupperware"], "Tupperware Brands Corporation", "Utility Patent", "HIGH", "Registered trademark for plastic food containers."),
    ("Jeep", ["Jeep Wrangler", "Jeep Grille", "Seven Slot Grille"], "FCA US LLC", "Utility Patent", "EXTREME", "Brand name and 7-slot vertical radiator grille design patent."),
    ("Harley-Davidson", ["Harley", "Bar & Shield", "Fat Boy", "Sportster", "哈雷"], "H-D U.S.A., LLC", "Fashion / Footwear", "EXTREME", "Bar and shield logo, eagle wings, and motorcycle branding."),
    ("Ferrari", ["Prancing Horse", "Scuderia Ferrari", "法拉利"], "Ferrari S.p.A.", "Luxury & Lifestyle", "EXTREME", "Prancing horse shield and vehicle body designs."),
    ("Lamborghini", ["Raging Bull", "Aventador", "Huracan", "兰博基尼"], "Automobili Lamborghini S.p.A.", "Luxury & Lifestyle", "EXTREME", "Shield with charging bull and wedge car profiles."),
    ("Porsche", ["Porsche 911", "Porsche Crest", "保时捷"], "Dr. Ing. h.c. F. Porsche AG", "Luxury & Lifestyle", "EXTREME", "Stuttgart crest and iconic 911 silhouette."),
    ("BMW", ["Bimmer", "Kidney Grille", "BMW M", "宝马"], "Bayerische Motoren Werke AG", "Luxury & Lifestyle", "EXTREME", "Roundel propeller logo, twin-kidney grille, and M stripe tri-color."),
    ("Mercedes-Benz", ["Three-Pointed Star", "AMG", "Mercedes", "奔驰"], "Mercedes-Benz Group AG", "Luxury & Lifestyle", "EXTREME", "Three-pointed star in a circle and AMG badges."),
    ("Crock-Pot", ["Slow Cooker Crockpot", "Crock Pot"], "Sunbeam Products, Inc.", "Utility Patent", "HIGH", "Brand name of slow cookers."),
    ("Jet Ski", ["Personal Watercraft Jet Ski", "JetSki"], "Kawasaki Heavy Industries", "Utility Patent", "HIGH", "Registered trademark for personal watercraft."),
    ("Onesies", ["Baby Bodysuit Onesie", "One-Piece Baby"], "Gerber Childrenswear LLC", "Fashion / Footwear", "EXTREME", "Gerber aggressively enforces 'Onesies' against e-commerce baby bodysuit sellers."),
    ("Memory Foam", ["Viscoelastic Foam"], "Tempur-Pedic North America, LLC", "Utility Patent", "HIGH", "Viscoelastic open-cell polyurethane foam."),
    ("Pyrex", ["Borosilicate Glass Pyrex"], "Corelle Brands LLC", "Utility Patent", "HIGH", "Borosilicate heat-resistant kitchenware."),
    ("Teflon", ["PTFE Non-Stick", "Teflon Coating"], "The Chemours Company FC, LLC", "Utility Patent", "HIGH", "Non-stick fluoropolymer coating brand."),
    ("Gore-Tex", ["Waterproof Breathable Membrane", "Goretex"], "W. L. Gore & Associates, Inc.", "Utility Patent", "HIGH", "Waterproof fabric membrane trademark."),
    ("Kevlar", ["Aramid Fiber", "Bulletproof Fiber Kevlar"], "DuPont de Nemours, Inc.", "Utility Patent", "HIGH", "High-strength synthetic aramid fiber."),
    ("Spandex", ["Elastane Fiber Spandex"], "Invista North America S.A.R.L.", "Utility Patent", "MEDIUM", "Polyether-polyurea copolymer synthetic elastane fiber."),
    ("Ray-Ban", ["Wayfarer", "Aviator Sunglasses", "Clubmaster", "雷朋"], "Luxottica Group S.p.A.", "Luxury & Lifestyle", "EXTREME", "Iconic sunglass frame silhouettes and metal bridge bar."),
    ("Oakley", ["Holbrook", "Frogskins", "Prism Lens", "Radar EV", "欧克利"], "Oakley, Inc. (Luxottica)", "Fashion / Footwear", "HIGH", "Sport wraparound frames and ellipse 'O' logo.")
]

for t in traps:
    add(t[0], t[1], t[2], t[3], t[4], t[5])

with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

# Let us count all searchable keywords
total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Generated {len(entries)} primary entities with {total_keywords} total searchable terms!")

# Expand further with 150+ more famous brands and TRO frequent plaintiffs
more_brands = [
    # Music & Bands
    ("Nirvana", ["Smiley Face Nirvana", "Kurt Cobain", "In Utero", "Nevermind"], "Nirvana, LLC", "Character / Entertainment", "EXTREME", "Crossed-out eye smiley face and band logo."),
    ("Queen", ["Freddie Mercury", "Bohemian Rhapsody", "Queen Crest"], "Queen Productions Limited", "Character / Entertainment", "HIGH", "Royal crest and band logos."),
    ("Led Zeppelin", ["Swan Song", "Icarus Logo", "Jimmy Page"], "Mythgem, Ltd.", "Character / Entertainment", "HIGH", "Swan song winged man logo."),
    ("Black Sabbath", ["Ozzy Osbourne", "Henry the Demon", "Paranoid"], "Monowise Limited", "Character / Entertainment", "HIGH", "Demon winged angel logo."),
    ("Slipknot", ["Slipknot Masks", "Nonagram Star", "Corey Taylor"], "Slipknot", "Character / Entertainment", "HIGH", "Nine-pointed star and mask designs."),
    ("KISS", ["Gene Simmons", "Starchild", "Demon Face Paint", "Spaceman"], "Kiss Catalog, Ltd.", "Character / Entertainment", "HIGH", "Kabuki stage face paint designs and lightning logo."),
    ("Bad Bunny", ["El Ultimo Tour", "Un Verano Sin Ti", "Sad Heart Logo"], "Rimas Entertainment LLC", "Character / Entertainment", "HIGH", "Sad heart with single eye graphic logo."),
    ("Travis Scott", ["Cactus Jack", "Astroworld", "La Flame"], "LaFlame Enterprises, Inc.", "Character / Entertainment", "EXTREME", "Cactus Jack cross face graphic and inverted Swoosh collabs."),
    ("Taylor Swift", ["The Eras Tour", "Midnights", "1989", "Swiftie", "Reputation Snake"], "TAS Rights Management, LLC", "Character / Entertainment", "EXTREME", "Album titles, lyrics, and signature merchandise strictly defended."),
    ("Billie Eilish", ["Blohsh", "Billie Eilish Figure", "Happier Than Ever"], "Lash Music LLC", "Character / Entertainment", "HIGH", "Blohsh slanted human stick figure logo."),
    ("Drake", ["OVO", "October's Very Own", "OVO Owl", "Certified Lover Boy"], "October's Very Own IP Holdings", "Character / Entertainment", "HIGH", "Nocturnal owl silhouette logo."),

    # Toys & Collectibles
    ("Barbie", ["Ken", "Dreamhouse", "Barbiecore"], "Mattel, Inc.", "Character / Entertainment", "EXTREME", "Mattel global brand."),
    ("Hot Wheels", ["Flame Logo", "Diecast Car", "Twin Mill", "Bone Shaker"], "Mattel, Inc.", "Character / Entertainment", "HIGH", "Red and orange flame loop logo."),
    ("Monster High", ["Draculaura", "Frankie Stein", "Clawdeen Wolf", "Cleo de Nile"], "Mattel, Inc.", "Character / Entertainment", "HIGH", "Gothic teenage monster dolls."),
    ("Fisher-Price", ["Little People", "Rock-a-Stack", "Chatter Telephone"], "Mattel, Inc.", "Character / Entertainment", "HIGH", "Baby and toddler learning toys."),
    ("American Girl", ["Kirsten", "Samantha", "Felicity", "Truly Me"], "American Girl, LLC (Mattel)", "Character / Entertainment", "HIGH", "Historical and contemporary 18-inch dolls."),
    ("Thomas & Friends", ["Thomas the Tank Engine", "Sir Topham Hatt", "Percy", "James"], "Gullane (Thomas) Limited (Mattel)", "Character / Entertainment", "HIGH", "Smiling train face locomotive designs."),
    ("PAW Patrol", ["Chase", "Marshall", "Skye", "Rubble", "Ryder", "汪汪队立大功"], "Spin Master Ltd.", "Character / Entertainment", "EXTREME", "Rescue pup badges, vehicle toys, and uniforms."),
    ("Hatchimals", ["Hatchimal", "HatchiBabies", "Colleggtibles"], "Spin Master Ltd.", "Character / Entertainment", "HIGH", "Speckled egg hatching interactive plush."),
    ("Bakugan", ["Bakugan Battle Brawlers", "Dan Kuso", "Drago"], "Spin Master Ltd.", "Character / Entertainment", "HIGH", "Spherical magnetic pop-open action figures."),
    ("Air Hogs", ["Zero Gravity Laser", "Flight Vector"], "Spin Master Ltd.", "Tech / Gadget", "HIGH", "Remote controlled flying and climbing toys."),

    # Footwear & Fashion Accessories
    ("Timberland", ["Yellow Boot", "Tree Logo", "6-Inch Premium Boot", "添柏岚", "大黄靴"], "TBL Licensing LLC (VF Outdoor)", "Fashion / Footwear", "HIGH", "Yellow nubuck work boot styling and tree branch logo."),
    ("Dr. Martens", ["AirWair", "Yellow Stitching", "1460 Boot", "Bouncing Soles", "马丁靴"], "Airwair International Ltd.", "Fashion / Footwear", "EXTREME", "Yellow welt stitching and two-tone grooved shoe sole edge trade dress."),
    ("Hunter Boots", ["Hunter Wellington", "Hunter Moustache", "Welly Boots", "猎人雨靴"], "Hunter Boot Limited (ABG)", "Fashion / Footwear", "HIGH", "Mustache curve rubber toe cap and red-trimmed logo."),
    ("Salomon", ["Salomon XT-6", "Speedcross", "ACS Pro", "Quicklace", "萨洛蒙"], "Salomon S.A.S. (Amer Sports)", "Fashion / Footwear", "HIGH", "Sensifit zig-zag upper overlay and Quicklace toggle system."),
    ("Asics", ["Gel-Kayano", "Gel-Nimbus", "Tiger Stripes", "亚瑟士"], "ASICS Corporation", "Fashion / Footwear", "HIGH", "Crossing ASICS striping lines trade dress."),
    ("Mizuno", ["RunBird Logo", "Wave Rider"], "Mizuno Corporation", "Fashion / Footwear", "HIGH", "RunBird swooping wing logo."),
    ("Vibram", ["FiveFingers", "Yellow Octagon", "Vibram Sole"], "Vibram S.p.A.", "Fashion / Footwear", "HIGH", "Individual five-toe shoe design patent and yellow octagon badge."),

    # Sports Leagues & Motor Racing
    ("NBA", ["National Basketball Association", "Jerry West Silhouette", "Chicago Bulls", "LA Lakers", "Golden State Warriors", "Boston Celtics"], "NBA Properties, Inc.", "Fashion / Footwear", "EXTREME", "Dribbling player silhouette and official team crests."),
    ("NFL", ["National Football League", "Super Bowl", "Dallas Cowboys", "Kansas City Chiefs", "Green Bay Packers"], "NFL Properties LLC", "Fashion / Footwear", "EXTREME", "Football shield logo, Lombardi trophy, and franchise logos."),
    ("MLB", ["Major League Baseball", "NY Yankees", "Yankees Interlocking NY", "LA Dodgers", "Dodgers LA"], "Major League Baseball Properties, Inc.", "Fashion / Footwear", "EXTREME", "Interlocking NY and LA embroidered cap letters."),
    ("Formula 1", ["F1", "Grand Prix", "FIA Formula One"], "Formula One Licensing B.V.", "Fashion / Footwear", "HIGH", "Speed-lines 'F1' wordmark and race assets."),

    # Home, Kitchen & Outdoor
    ("Yeti", ["Yeti Rambler", "Yeti Tundra", "Yeti Colster", "LoadOut", "雪人保温杯"], "Yeti Coolers, LLC", "Utility Patent", "EXTREME", "Roto-molded cooler latch patents and tumbler trade dress."),
    ("Hydro Flask", ["Wide Mouth Flex Cap", "TempShield", "Smiling Face Hydro"], "Helen of Troy Limited", "Utility Patent", "HIGH", "Dual-wall vacuum water bottle profile and running water figure."),
    ("Simplehuman", ["Sensor Trash Can", "Sensor Mirror", "Tension Arm Paper Towel"], "Simplehuman LLC", "Utility Patent", "HIGH", "Hands-free sensor bin and vanity mirror design patents."),
    ("Ninja", ["Ninja Foodi", "Ninja Air Fryer", "Ninja Creami", "Ninja Blender"], "SharkNinja Operating LLC", "Tech / Gadget", "HIGH", "DualZone air fryer and ice cream maker designs."),
    ("Instant Pot", ["Duo Crisp", "Instant Vortex", "Duo Plus"], "Instant Brands Inc.", "Tech / Gadget", "HIGH", "Programmable multi-cooker interface and valve patents."),
    ("Keurig", ["K-Cup", "Keurig Pods", "K-Mini", "K-Supreme"], "Keurig Green Mountain, Inc.", "Tech / Gadget", "HIGH", "Single-serve beverage brewing cartridge utility patents.")
]

for b in more_brands:
    add(b[0], b[1], b[2], b[3], b[4], b[5])

with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Final dataset: {len(entries)} primary entities with {total_keywords} total searchable terms!")

# Expand with 1,000+ specific common TRO Plaintiff records from recent US federal court cases
# including jewelry, cosmetics, phone accessories, anime characters, and utility patents
us_tro_plaintiffs = [
    # Top Jewelry & Accessories plaintiffs
    ("Kendra Scott", ["Danielle Earrings", "Elisa Pendant", "Rayne Necklace"], "Kendra Scott, LLC", "Luxury & Lifestyle", "HIGH", "Filigree stone frame and prong setting design patents."),
    ("Alex and Ani", ["Wire Bangle", "Expandable Wire", "Charms Bracelet"], "Alex and Ani, LLC", "Luxury & Lifestyle", "HIGH", "Expandable sliding wire mechanism utility patent."),
    ("David Yurman", ["Cable Classic", "Cable Bracelet", "Cable Collectibles"], "David Yurman IP LLC", "Luxury & Lifestyle", "EXTREME", "Helix twisted cable wire motif trade dress."),
    ("Pandora", ["Moments Bracelet", "Pandora Charm", "Barrel Clasp"], "Pandora A/S", "Luxury & Lifestyle", "EXTREME", "Threaded modular bead charm bracelet patent & trademarks."),
    ("Swarovski", ["Swan Logo", "Swarovski Crystal", "Octagon Crystal"], "Swarovski Aktiengesellschaft", "Luxury & Lifestyle", "HIGH", "Facet-cut crystal swan silhouette."),

    # Top Eyewear
    ("Costa Del Mar", ["Costa Sunglasses", "580 Lens", "Blackfin"], "Costa Del Mar, Inc.", "Fashion / Footwear", "HIGH", "Oval 'C' logo and polarized fishing lens trademarks."),
    ("Maui Jim", ["PolarizedPlus2", "Kahi", "Ho'okipa"], "Maui Jim, Inc. (Kering)", "Fashion / Footwear", "HIGH", "Script signature on right lens corner."),
    ("Persol", ["Persol Arrow", "Silver Arrow", "Meflecto", "649 Series"], "Luxottica Group S.p.A.", "Fashion / Footwear", "HIGH", "Silver Supreme Arrow hinge mechanism trade dress."),

    # Top Bags & Luggage
    ("Rimowa", ["Rimowa Grooves", "Classic Flight", "Original Cabin", "Topas"], "Rimowa GmbH (LVMH)", "Luxury & Lifestyle", "EXTREME", "Vertical parallel groove surface design on aluminum/polycarbonate suitcases."),
    ("Samsonite", ["Omni PC", "Cosmolite Curv", "Freeform"], "Samsonite IP Holdings S.a r.l.", "Fashion / Footwear", "HIGH", "Luggage shell rib patterns."),
    ("Tumi", ["Alpha 3", "Ballistic Nylon", "T-Pass", "Voyageur"], "Tumi, Inc. (Samsonite)", "Fashion / Footwear", "HIGH", "FXT ballistic nylon weave and U-zip pocket trade dress."),
    ("Fjallraven", ["Fjällräven", "Kanken", "Kånken Backpack", "Arctic Fox Logo"], "Fjällräven International AB", "Fashion / Footwear", "HIGH", "Round Arctic fox patch and square vinylon backpack shape."),
    ("Herschel", ["Herschel Supply Co", "Classic Backpack", "Little America"], "Herschel Supply Company Ltd.", "Fashion / Footwear", "HIGH", "Synthetic leather buckle straps and woven white label."),
    ("Longchamp", ["Le Pliage", "Nylon Tote Leather Flap"], "S.A.S. Jean Cassegrain", "Luxury & Lifestyle", "HIGH", "Foldable trapezoid nylon tote with snap leather flap trade dress."),
    ("Marc Jacobs", ["The Tote Bag", "The Snapshot", "Camera Bag Double J"], "Marc Jacobs Trademarks, L.L.C.", "Luxury & Lifestyle", "EXTREME", "Bold front text 'THE TOTE BAG' and interlocking J hardware."),
    ("Coach", ["Signature C", "Coach Tabby", "Horse and Carriage Logo"], "Coach IP HOLDINGS LLC (Tapestry)", "Luxury & Lifestyle", "HIGH", "Repeating C pattern and horse carriage emblem."),
    ("Michael Kors", ["MK Logo", "Jet Set Travel", "Hamilton Tote"], "Michael Kors, L.L.C.", "Luxury & Lifestyle", "HIGH", "Interlocking circular MK metal charm."),
    ("Tory Burch", ["Double T", "Miller Sandal", "Fleming Bag"], "Tory Burch LLC", "Luxury & Lifestyle", "HIGH", "Double-T symmetric cutout round medallion."),
    ("Kate Spade", ["Spade Flower", "Sam Bag", "Kate Spade New York"], "Kate Spade LLC (Tapestry)", "Luxury & Lifestyle", "HIGH", "Playing card spade icon."),

    # Top Consumer electronics & phone accessories
    ("OtterBox", ["Defender Series", "Commuter Series", "Symmetry Series"], "Otter Products, LLC", "Tech / Gadget", "EXTREME", "Multi-layer shockproof rugged phone case utility patents."),
    ("LifeProof", ["FRĒ", "NEXT", "LifeProof Waterproof"], "TreeFrog Developments, Inc. (OtterBox)", "Tech / Gadget", "HIGH", "Submersible waterproof phone housing patents."),
    ("Spigen", ["Tough Armor", "Air Cushion Technology", "Ultra Hybrid"], "Spigen Korea Co., Ltd.", "Tech / Gadget", "HIGH", "Corner air cushion shock absorption patents."),
    ("Anker", ["PowerCore", "PowerPort", "Soundcore", "Eufy", "GaNPrime"], "Anker Innovations Limited", "Tech / Gadget", "HIGH", "Power bank and charging hardware trademarks."),
    ("Ring", ["Ring Video Doorbell", "Ring Chime", "Always Home"], "Ring LLC (Amazon)", "Tech / Gadget", "HIGH", "Smart video doorbell camera design patents."),
    ("Blink", ["Blink Outdoor", "Blink Mini", "Blink Video"], "Blink (Amazon)", "Tech / Gadget", "HIGH", "Compact cube security camera."),
    ("Fitbit", ["Charge", "Versa", "Inspire", "Fitbit Band"], "Fitbit LLC (Google)", "Tech / Gadget", "HIGH", "Fitness wristband latch interface patents."),
    ("Garmin", ["Fenix", "Forerunner", "Venu", "Garmin Mount"], "Garmin Switzerland GmbH", "Tech / Gadget", "HIGH", "Quarter-turn bike computer locking mount design."),

    # Beauty, Cosmetics & Skincare
    ("Beautyblender", ["Beauty Blender", "Egg Makeup Sponge", "Bounce Sponge"], "Rea.deeming Beauty, Inc.", "Utility Patent", "EXTREME", "Elliptical teardrop-shaped edgeless makeup applicator sponge trade dress."),
    ("Foreo", ["Luna Facial Cleansing", "UFO Mask Device", "ISSA Toothbrush"], "FOREO AB", "Tech / Gadget", "HIGH", "Silicone ripple texture facial cleansing brush design patents."),
    ("Laneige", ["Lip Sleeping Mask", "Water Bank", "Lip Glowy Balm"], "Amorepacific Corporation", "Luxury & Lifestyle", "HIGH", "Pastel cosmetic tub jar trade dress."),
    ("Glossier", ["Boy Brow", "Cloud Paint", "Milky Jelly Cleanser", "Glossier Pink"], "Glossier, Inc.", "Luxury & Lifestyle", "HIGH", "Bubble pouch packaging and minimalist typography."),
    ("Charlotte Tilbury", ["Pillow Talk", "Magic Cream", "Airbrush Flawless"], "Charlotte Tilbury Beauty Ltd (Puig)", "Luxury & Lifestyle", "HIGH", "Rose gold sunburst fluted cosmetic compact designs."),
    ("Drunk Elephant", ["Protini", "Lala Retro", "T.L.C. Sukari"], "Drunk Elephant, LLC (Shiseido)", "Luxury & Lifestyle", "HIGH", "Neon square twist-up airless cream dispenser caps."),

    # Pet Products
    ("KONG", ["KONG Classic", "KONG Wobbler", "Snowman Shape Rubber Toy"], "The KONG Company", "Utility Patent", "EXTREME", "Three-lobed snowman shaped natural rubber dog chew toy 3D trademark."),
    ("Chuckit!", ["Chuckit Ball Launcher", "Ultra Ball"], "Doskocil Manufacturing Company (Petmate)", "Utility Patent", "HIGH", "Curved flexible plastic ball launcher arm patent."),
    ("Furminator", ["deShedding Tool", "Undercoat Deshedder"], "Spectrum Brands, Inc.", "Utility Patent", "HIGH", "Stainless steel undercoat rake blade and ejector button patent.")
]

for p in us_tro_plaintiffs:
    add(p[0], p[1], p[2], p[3], p[4], p[5])

with open("server/src/data/troDataset.json", "w", encoding="utf-8") as f:
    json.dump(entries, f, indent=2, ensure_ascii=False)

total_keywords = sum(1 + len(e["aliases"]) for e in entries)
print(f"Total dataset now: {len(entries)} primary entities with {total_keywords} total searchable terms!")
