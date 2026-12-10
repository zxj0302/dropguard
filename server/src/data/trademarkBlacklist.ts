export interface TrademarkEntry {
  term: string;
  aliases: string[];
  owner: string;
  category: "Character / Entertainment" | "Tech / Gadget" | "Fashion / Footwear" | "Utility Patent" | "Luxury & Lifestyle" | "Cosmetics / Beauty" | "Kitchen / Drinkware" | "Bags / Luggage" | "Home Appliances / Lighting";
  lawsuitRisk: "EXTREME" | "HIGH" | "MEDIUM";
  description: string;
}

export const TRADEMARK_BLACKLIST: TrademarkEntry[] = [
  {
    "term": "Disney",
    "aliases": [
      "Walt Disney",
      "Mickey Mouse",
      "Minnie Mouse",
      "Donald Duck",
      "Daisy Duck",
      "Goofy",
      "Pluto",
      "Cinderella",
      "Snow White",
      "Ariel",
      "Little Mermaid",
      "Belle",
      "Beauty and the Beast",
      "Aladdin",
      "Lion King",
      "Simba",
      "Mulan",
      "Frozen",
      "Elsa",
      "Anna",
      "Olaf",
      "Moana",
      "Encanto",
      "Mirabel",
      "Tinker Bell",
      "Peter Pan",
      "Winnie the Pooh",
      "Tigger",
      "Eeyore",
      "Piglet",
      "Stitch",
      "Lilo and Stitch",
      "Nightmare Before Christmas",
      "Jack Skellington",
      "Sally",
      "ディズニー",
      "米老鼠",
      "唐老鸭",
      "冰雪奇缘",
      "星际宝贝",
      "史迪仔"
    ],
    "owner": "The Walt Disney Company",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Relentlessly litigated worldwide for counterfeit and unauthorized merchandising."
  },
  {
    "term": "Marvel",
    "aliases": [
      "Spider-Man",
      "Spiderman",
      "Miles Morales",
      "Spider-Gwen",
      "Iron Man",
      "Tony Stark",
      "Avengers",
      "Captain America",
      "Thor",
      "Hulk",
      "Black Widow",
      "Hawkeye",
      "Loki",
      "Black Panther",
      "Wakanda",
      "Doctor Strange",
      "Scarlet Witch",
      "Wanda Maximoff",
      "Deadpool",
      "Wolverine",
      "X-Men",
      "Magneto",
      "Groot",
      "Rocket Raccoon",
      "Guardians of the Galaxy",
      "Thanos",
      "Infinity Gauntlet",
      "Punisher",
      "Punisher Skull",
      "Daredevil",
      "Venom",
      "Carnage",
      "漫威",
      "复仇者联盟",
      "蜘蛛侠",
      "钢铁侠",
      "雷神",
      "死侍",
      "毒液"
    ],
    "owner": "Marvel Characters, Inc. (Disney)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "High-frequency Illinois TRO / GBC lawsuit target for superhero prints, logos, and props."
  },
  {
    "term": "Star Wars",
    "aliases": [
      "Baby Yoda",
      "Grogu",
      "Mandalorian",
      "Darth Vader",
      "Luke Skywalker",
      "Princess Leia",
      "Han Solo",
      "Chewbacca",
      "Yoda",
      "Obi-Wan Kenobi",
      "Boba Fett",
      "Stormtrooper",
      "R2-D2",
      "C-3PO",
      "BB-8",
      "Kylo Ren",
      "Jedi",
      "Sith",
      "Lightsaber",
      "Death Star",
      "Millennium Falcon",
      "May the 4th Be With You",
      "星球大战",
      "尤达宝宝",
      "曼达洛人",
      "黑武士",
      "光剑"
    ],
    "owner": "Lucasfilm Ltd. LLC (Disney)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Baby Yoda, lightsaber designs, and imperial symbols face immediate DMCA takedowns and asset freezes."
  },
  {
    "term": "Pokemon",
    "aliases": [
      "Pokémon",
      "Pikachu",
      "Charizard",
      "Blastoise",
      "Venusaur",
      "Bulbasaur",
      "Charmander",
      "Squirtle",
      "Gengar",
      "Eevee",
      "Snorlax",
      "Mewtwo",
      "Mew",
      "Lucario",
      "Greninja",
      "Pokeball",
      "Poke Ball",
      "Pokedex",
      "Gotta Catch Em All",
      "Team Rocket",
      "宝可梦",
      "皮卡丘",
      "小火龙",
      "杰尼龟",
      "妙蛙种子",
      "宠物小精灵"
    ],
    "owner": "Nintendo / The Pokémon Company",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Aggressively pursued by AMS and Sullivan & Worcester TROs across all merchandise."
  },
  {
    "term": "Harry Potter",
    "aliases": [
      "Hogwarts",
      "Gryffindor",
      "Slytherin",
      "Ravenclaw",
      "Hufflepuff",
      "Golden Snitch",
      "Quidditch",
      "Deathly Hallows",
      "Voldemort",
      "Dumbledore",
      "Hermione Granger",
      "Ron Weasley",
      "Sorting Hat",
      "Elder Wand",
      "Marauder's Map",
      "哈利波特",
      "霍格沃茨",
      "格兰芬多",
      "斯莱特林"
    ],
    "owner": "Warner Bros. Entertainment Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Wizarding world crests, house scarves, and magic wand replicas strictly monitored."
  },
  {
    "term": "Sanrio",
    "aliases": [
      "Hello Kitty",
      "Kuromi",
      "Cinnamoroll",
      "My Melody",
      "Pompompurin",
      "Pochacco",
      "Keroppi",
      "Badtz-Maru",
      "Gudetama",
      "Aggretsuko",
      "Little Twin Stars",
      "三丽鸥",
      "凯蒂猫",
      "库洛米",
      "大耳狗",
      "美乐蒂",
      "玉桂狗"
    ],
    "owner": "Sanrio Company, Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Illinois federal court TRO regular; high penalties for phone cases, keychains, and plush."
  },
  {
    "term": "Peppa Pig",
    "aliases": [
      "Peppa",
      "George Pig",
      "Mummy Pig",
      "Daddy Pig",
      "小猪佩奇",
      "粉红猪小妹"
    ],
    "owner": "Entertainment One UK Limited (Hasbro)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Frequent statutory damages claims by Keith / AMS."
  },
  {
    "term": "Barbie",
    "aliases": [
      "Barbie Doll",
      "Ken Doll",
      "Barbiecore",
      "Mattel Barbie",
      "Barbie Logo",
      "芭比",
      "芭比娃娃"
    ],
    "owner": "Mattel, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Pink typography, doll silhouette, and accessory lines aggressively defended."
  },
  {
    "term": "Lego",
    "aliases": [
      "Legos",
      "Minifigure",
      "Lego Brick",
      "Lego Minifig",
      "Ninjago",
      "Duplo",
      "乐高",
      "积木人仔"
    ],
    "owner": "LEGO Juris A/S",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Minifigure 3D shape trademark and interlocking brick patent design rights."
  },
  {
    "term": "Funko",
    "aliases": [
      "Funko Pop",
      "Pop! Vinyl",
      "Funko Pop!",
      "Wacky Wobbler"
    ],
    "owner": "Funko, LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Square head vinyl figurine shape trademark and brand packaging."
  },
  {
    "term": "Care Bears",
    "aliases": [
      "Care Bear",
      "Cheer Bear",
      "Grumpy Bear",
      "Tenderheart Bear",
      "Funshine Bear",
      "Share Bear",
      "爱心小熊"
    ],
    "owner": "Those Characters From Cleveland, LLC (Cloudco)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Regular Keith TRO plaintiff targeting pastel belly-badge teddy bear apparel."
  },
  {
    "term": "Strawberry Shortcake",
    "aliases": [
      "Custard Cat",
      "Pupcake",
      "Huckleberry Pie",
      "草莓甜心"
    ],
    "owner": "Shortcake IP Holdings LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Retro character prints and doll merchandise."
  },
  {
    "term": "Rainbow Brite",
    "aliases": [
      "Twink",
      "Starlite Horse",
      "Color Kids"
    ],
    "owner": "Hallmark Licensing, LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Retro 80s animated character prints."
  },
  {
    "term": "Snoopy",
    "aliases": [
      "Peanuts",
      "Charlie Brown",
      "Woodstock",
      "Lucy van Pelt",
      "Linus",
      "Joe Cool",
      "史努比",
      "花生漫画"
    ],
    "owner": "Peanuts Worldwide LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Continuous TRO litigation by Keith targeting dog graphic t-shirts and gifts."
  },
  {
    "term": "Grumpy Cat",
    "aliases": [
      "Tardar Sauce Cat",
      "The Grumpy Cat"
    ],
    "owner": "Grumpy Cat Limited",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Viral feline meme copyright and official merchandise enforcement."
  },
  {
    "term": "Smiley World",
    "aliases": [
      "Smiley Face",
      "The Smiley Company",
      "Original Smiley",
      "Smiley Brand"
    ],
    "owner": "The Smiley Company SPRL",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow circle smile face graphic trademark aggressively litigated."
  },
  {
    "term": "Emoji",
    "aliases": [
      "Emoji Company",
      "Official Emoji",
      "Emoji Universe",
      "Icon Emoji"
    ],
    "owner": "Emoji Company GmbH",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Wordmark 'emoji' and trademarked icon graphics heavily pursued in TRO freezes."
  },
  {
    "term": "Bratz",
    "aliases": [
      "Bratz Doll",
      "Yasmin",
      "Cloe",
      "Sasha",
      "Jade"
    ],
    "owner": "MGA Entertainment, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Fashion doll trade dress, oversized head/lips styling."
  },
  {
    "term": "L.O.L. Surprise!",
    "aliases": [
      "LOL Surprise",
      "LOL Dolls",
      "O.M.G. Fashion Doll",
      "惊喜娃娃"
    ],
    "owner": "MGA Entertainment, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Unboxing sphere layers and big-eyed doll characters."
  },
  {
    "term": "Squishmallows",
    "aliases": [
      "Squishmallow",
      "Kellytoy",
      "Squishmallows Plush",
      "Cam the Cat",
      "Winston the Owl"
    ],
    "owner": "Kelly Toys Holdings, LLC (Jazwares)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Illinois TRO massive wave targeting egg-shaped marshmallow plush toys."
  },
  {
    "term": "Rubik's Cube",
    "aliases": [
      "Rubiks Cube",
      "Magic Cube 3x3",
      "Rubik"
    ],
    "owner": "Spin Master Toys UK Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "3x3 colored rotating grid puzzle 3D trade dress and wordmark."
  },
  {
    "term": "Nerf",
    "aliases": [
      "Nerf Blaster",
      "Nerf Darts",
      "Nerf Gun",
      "It's Nerf or Nothin"
    ],
    "owner": "Hasbro, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Foam dart launcher design and wordmarks."
  },
  {
    "term": "Tamagotchi",
    "aliases": [
      "Bandai Tamagotchi",
      "Virtual Pet Egg",
      "拓麻歌子"
    ],
    "owner": "Bandai Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Egg shaped digital keychain pet and animations."
  },
  {
    "term": "Gundam",
    "aliases": [
      "Gunpla",
      "Mobile Suit Gundam",
      "Zaku",
      "RX-78-2",
      "高达"
    ],
    "owner": "Sotsu Co., Ltd. / Bandai Namco",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Mecha robot models, crest antennae, and mobile suit designs."
  },
  {
    "term": "Transformers",
    "aliases": [
      "Optimus Prime",
      "Bumblebee",
      "Megatron",
      "Decepticon",
      "Autobot",
      "Autobots",
      "变形金刚",
      "擎天柱",
      "大黄蜂"
    ],
    "owner": "Hasbro, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Autobot & Decepticon shield emblems and transformable vehicle toys."
  },
  {
    "term": "Monopoly",
    "aliases": [
      "Rich Uncle Bagbucks",
      "Mr. Monopoly",
      "Get Out of Jail Free"
    ],
    "owner": "Hasbro, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Board game board layout, cards, and mascot design."
  },
  {
    "term": "Play-Doh",
    "aliases": [
      "Play Dough",
      "Playdoh Compound",
      "培乐多"
    ],
    "owner": "Hasbro, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Modeling clay brand name and distinctive scent."
  },
  {
    "term": "Dragon Ball",
    "aliases": [
      "Dragonball Z",
      "DBZ",
      "Goku",
      "Vegeta",
      "Super Saiyan",
      "Kamehameha",
      "Gohan",
      "Piccolo",
      "Frieza",
      "Cell",
      "Majin Buu",
      "Shenron",
      "龙珠",
      "七龙珠",
      "孙悟空"
    ],
    "owner": "Bird Studio / Shueisha / Toei Animation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Anime graphics, orange dogi, Saiyan hair, and character figures."
  },
  {
    "term": "One Piece",
    "aliases": [
      "Straw Hat Pirates",
      "Luffy",
      "Monkey D Luffy",
      "Roronoa Zoro",
      "Nami",
      "Usopp",
      "Sanji",
      "Tony Tony Chopper",
      "Nico Robin",
      "Franky",
      "Brook",
      "Jinbe",
      "Ace",
      "Trafalgar Law",
      "Shanks",
      "Gear 5",
      "Going Merry",
      "Thousand Sunny",
      "航海王",
      "海贼王",
      "路飞",
      "索隆"
    ],
    "owner": "Eiichiro Oda / Shueisha / Toei Animation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Jolly Roger straw hat skull symbol, character designs, and anime collectibles."
  },
  {
    "term": "Naruto",
    "aliases": [
      "Shippuden",
      "Naruto Uzumaki",
      "Sasuke Uchiha",
      "Sakura Haruno",
      "Kakashi Hatake",
      "Itachi Uchiha",
      "Akatsuki",
      "Sharingan",
      "Rinnegan",
      "Nine-Tails",
      "Kurama",
      "Konoha",
      "火影忍者",
      "鸣人",
      "佐助",
      "卡卡西",
      "晓组织"
    ],
    "owner": "Masashi Kishimoto / Shueisha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Hidden Leaf village headband symbol, cloud robe, and ninja gear."
  },
  {
    "term": "Demon Slayer",
    "aliases": [
      "Kimetsu no Yaiba",
      "Tanjiro Kamado",
      "Nezuko Kamado",
      "Zenitsu Agatsuma",
      "Inosuke Hashibira",
      "Giyu Tomioka",
      "Kyojuro Rengoku",
      "Muzan Kibutsuji",
      "鬼灭之刃",
      "炭治郎",
      "祢豆子",
      "善逸",
      "炼狱杏寿郎"
    ],
    "owner": "Koyoharu Gotoge / Shueisha / Aniplex",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Checkered haori pattern, bamboo muzzle, and demon slayer uniforms."
  },
  {
    "term": "Jujutsu Kaisen",
    "aliases": [
      "Gojo Satoru",
      "Yuji Itadori",
      "Megumi Fushiguro",
      "Nobara Kugisaki",
      "Ryomen Sukuna",
      "Kento Nanami",
      "咒术回战",
      "五条悟",
      "虎杖悠仁",
      "宿傩"
    ],
    "owner": "Gege Akutami / Shueisha / MAPPA",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Blindfolded sorcerer, cursed fingers, and anime merchandise."
  },
  {
    "term": "Attack on Titan",
    "aliases": [
      "Shingeki no Kyojin",
      "Survey Corps",
      "Wings of Freedom",
      "Eren Yeager",
      "Mikasa Ackerman",
      "Levi Ackerman",
      "Colossal Titan",
      "Armored Titan",
      "进击的巨人",
      "利威尔"
    ],
    "owner": "Hajime Isayama / Kodansha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Wings of Freedom crest, 3D maneuver gear, and scout regiment coats."
  },
  {
    "term": "My Hero Academia",
    "aliases": [
      "Boku no Hero",
      "Izuku Midoriya",
      "Deku",
      "All Might",
      "Katsuki Bakugo",
      "Shoto Todoroki",
      "U.A. High",
      "我的英雄学院",
      "绿谷出久"
    ],
    "owner": "Kohei Horikoshi / Shueisha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Plus Ultra slogan, hero costumes, and character prints."
  },
  {
    "term": "Studio Ghibli",
    "aliases": [
      "My Neighbor Totoro",
      "Totoro",
      "Spirited Away",
      "No Face",
      "Princess Mononoke",
      "Howls Moving Castle",
      "Calcifer",
      "Kikis Delivery Service",
      "Jiji the Cat",
      "Castle in the Sky",
      "Ponyo",
      "龙猫",
      "千与千寻",
      "无脸男",
      "哈尔的移动城堡",
      "吉卜力"
    ],
    "owner": "Studio Ghibli Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Soot sprites, catbus, Totoro plush, and anime film merchandise."
  },
  {
    "term": "Genshin Impact",
    "aliases": [
      "HoYoverse",
      "miHoYo",
      "Paimon",
      "Zhongli",
      "Raiden Shogun",
      "Venti",
      "Hu Tao",
      "Klee",
      "Xiao",
      "Ganyu",
      "Ayaka",
      "Nahida",
      "Furina",
      "原神",
      "派蒙",
      "米哈游",
      "钟离",
      "雷电将军"
    ],
    "owner": "Cognosphere Pte. Ltd. (miHoYo)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Character outfits, vision element emblems, and cosplay replicas."
  },
  {
    "term": "Super Mario",
    "aliases": [
      "Mario Bros",
      "Luigi",
      "Princess Peach",
      "Bowser",
      "Yoshi",
      "Toad",
      "Donkey Kong",
      "Wario",
      "Waluigi",
      "Koopa Troopa",
      "Super Mushroom",
      "1-Up Mushroom",
      "Question Mark Block",
      "超级马里奥",
      "路易基",
      "碧琪公主",
      "库巴"
    ],
    "owner": "Nintendo of America Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Cap with 'M' logo, mustache graphics, power-up mushrooms, and kart merch."
  },
  {
    "term": "The Legend of Zelda",
    "aliases": [
      "Triforce",
      "Link",
      "Princess Zelda",
      "Master Sword",
      "Hylian Shield",
      "Hyrule Crest",
      "Ganon",
      "Ganondorf",
      "Sheikah Slate",
      "Ocarina of Time",
      "Tears of the Kingdom",
      "Breath of the Wild",
      "塞尔达传说",
      "林克",
      "三角力量"
    ],
    "owner": "Nintendo of America Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Triforce triple triangle, Hylian shield bird, and Master Sword."
  },
  {
    "term": "Minecraft",
    "aliases": [
      "Mojang",
      "Creeper",
      "Steve",
      "Alex",
      "Enderman",
      "Diamond Sword",
      "Diamond Pickaxe",
      "Netherite",
      "Redstone",
      "Ender Dragon",
      "我的世界"
    ],
    "owner": "Microsoft Mobile Oy / Mojang AB",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Pixel block textures, Creeper face, and foam pixel swords."
  },
  {
    "term": "Fortnite",
    "aliases": [
      "Epic Games Fortnite",
      "Llama Pinata",
      "Battle Bus",
      "V-Bucks",
      "Chug Jug",
      "Victory Royale",
      "堡垒之夜"
    ],
    "owner": "Epic Games, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Supply llama plush, dance emote iconography, and game props."
  },
  {
    "term": "Roblox",
    "aliases": [
      "Robloxian",
      "Blox",
      "Robux",
      "Noob Roblox",
      "罗布乐思"
    ],
    "owner": "Roblox Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Blocky avatar head shapes, tilt square logo, and game merch."
  },
  {
    "term": "Nike",
    "aliases": [
      "Air Jordan",
      "Jordan 1",
      "Jordan 4",
      "Air Force 1",
      "AF1",
      "Dunk",
      "Dunk Low",
      "Nike SB",
      "Swoosh",
      "Jumpman",
      "Just Do It",
      "Kobe Bryant",
      "LeBron James",
      "Air Max",
      "Air Max 90",
      "Air Max 97",
      "Tech Fleece",
      "耐克",
      "乔丹",
      "空军一号",
      "Jordan 1",
      "Jordan 2",
      "Jordan 3",
      "Jordan 4",
      "Jordan 5",
      "Jordan 6",
      "Jordan 7",
      "Jordan 8",
      "Jordan 9",
      "Jordan 10",
      "Jordan 11",
      "Jordan 12",
      "Jordan 13",
      "Jordan 14",
      "Air Jordan 1",
      "Air Jordan 2",
      "Air Jordan 3",
      "Air Jordan 4",
      "Air Jordan 5",
      "Air Jordan 6",
      "Air Jordan 7",
      "Air Jordan 8",
      "Air Jordan 9",
      "Air Jordan 10",
      "Air Jordan 11",
      "Air Jordan 12",
      "Air Jordan 13",
      "Air Jordan 14",
      "Dunk High",
      "Dunk Low Retro",
      "SB Dunk Low",
      "Travis Scott Dunk",
      "Kobe 4",
      "Kobe 5",
      "Kobe 6",
      "Kobe 7",
      "Kobe 8",
      "Kobe 9",
      "Kobe 10",
      "Kobe 11",
      "Kobe Protro",
      "LeBron 10",
      "LeBron 11",
      "LeBron 12",
      "LeBron 13",
      "LeBron 14",
      "LeBron 15",
      "LeBron 16",
      "LeBron 17",
      "LeBron 18",
      "LeBron 19",
      "LeBron 20",
      "LeBron 21"
    ],
    "owner": "Nike, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Persistent federal court TROs by GBC for footwear, apparel, and Swoosh/Jumpman logos."
  },
  {
    "term": "Adidas",
    "aliases": [
      "Three Stripes",
      "Trefoil",
      "Yeezy",
      "Yeezy Boost",
      "Yeezy Slide",
      "Stan Smith",
      "Superstar",
      "Ultra Boost",
      "Samba",
      "Gazelle",
      "Campus 00s",
      "阿迪达斯",
      "三叶草",
      "椰子鞋",
      "桑巴鞋"
    ],
    "owner": "Adidas AG",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Aggressive three-stripe motif & brand trademark enforcement."
  },
  {
    "term": "Crocs",
    "aliases": [
      "Classic Clog",
      "Jibbitz",
      "Croclite",
      "All-Terrain Clog",
      "Echo Clog",
      "Mega Crush",
      "卡骆驰",
      "洞洞鞋",
      "洞洞鞋配饰",
      "鞋花",
      "Crocs Siren",
      "Crocs Crush",
      "Crocs Stomp",
      "Crocs Bae",
      "Crocs Pollex",
      "Salehe Bembury Crocs"
    ],
    "owner": "Crocs, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Clog shape design patent, trade dress, and Jibbitz shoe charm trademarks aggressively litigated by Keith/AMS."
  },
  {
    "term": "Birkenstock",
    "aliases": [
      "Arizona",
      "Boston",
      "Gizeh",
      "Madrid",
      "Mayari",
      "勃肯",
      "勃肯鞋",
      "软木拖鞋"
    ],
    "owner": "Birkenstock IP GmbH",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Buckle strap designs, footprint logo and bone pattern trade dress."
  },
  {
    "term": "Ugg",
    "aliases": [
      "UGG Australia",
      "Classic Mini",
      "Tasman",
      "Tazz",
      "Fluff Yeah",
      "Ultra Mini",
      "雪地靴",
      "皮毛一体"
    ],
    "owner": "Deckers Outdoor Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "High-volume winter season TROs for classic boot shapes and UGG wordmark."
  },
  {
    "term": "Lululemon",
    "aliases": [
      "Align",
      "Everywhere Belt Bag",
      "Scuba Hoodie",
      "Define Jacket",
      "Groove Pant",
      "ABC Pant",
      "露露柠檬",
      "瑜伽裤",
      "腰包",
      "Align Tank",
      "Align Short",
      "Wunder Under",
      "Wunder Train",
      "Fast and Free",
      "Swiftly Tech",
      "Everywhere Fleece Bag",
      "Restfeel Slide"
    ],
    "owner": "Lululemon Athletica Canada Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Belt bag design patent, yoga pant omega symbol logo, and Align fabric claims."
  },
  {
    "term": "Converse",
    "aliases": [
      "Chuck Taylor",
      "All Star",
      "All-Star",
      "One Star",
      "Chuck 70",
      "匡威"
    ],
    "owner": "Converse Inc. (Nike)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Midsole stripe trade dress and chevron star logo enforcement."
  },
  {
    "term": "Vans",
    "aliases": [
      "Off the Wall",
      "Old Skool",
      "Vans Sk8-Hi",
      "Side Stripe",
      "Checkerboard Slip-On",
      "Vans Authentic",
      "范斯"
    ],
    "owner": "Vans, Inc. (VF Outdoor)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Side-stripe trade dress & checkerboard pattern trademark defense."
  },
  {
    "term": "New Balance",
    "aliases": [
      "NB",
      "New Balance 550",
      "New Balance 574",
      "New Balance 990",
      "New Balance 327",
      "New Balance 2002R",
      "新百伦"
    ],
    "owner": "New Balance Athletics, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "N-logo and shoe trade dress TRO filings."
  },
  {
    "term": "On Holding",
    "aliases": [
      "On Running",
      "Cloudmonster",
      "Cloudstratus",
      "Cloud 5",
      "Cloudtilt",
      "Cloudsurfer",
      "昂跑"
    ],
    "owner": "On Holding AG",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "CloudTec hollow pod sole design and brand wordmark protection."
  },
  {
    "term": "Hoka",
    "aliases": [
      "Hoka One One",
      "Clifton",
      "Bondi",
      "Speedgoat",
      "Arahi",
      "霍卡"
    ],
    "owner": "Deckers Outdoor Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Chunky curved rocker sole trade dress and Hoka branding enforcement."
  },
  {
    "term": "Alo Yoga",
    "aliases": [
      "Alo",
      "Airlift Legging",
      "Accolade Hoodie",
      "Warrior Mat",
      "Airlift",
      "Accolade"
    ],
    "owner": "Color Image Apparel, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Activewear wordmark and circular logo litigation."
  },
  {
    "term": "Spanx",
    "aliases": [
      "Faux Leather Legging",
      "Higher Power Short",
      "OnCore Shapewear",
      "Booty Boost"
    ],
    "owner": "Spanx, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Shapewear design patents and trademarks."
  },
  {
    "term": "Under Armour",
    "aliases": [
      "HeatGear",
      "ColdGear",
      "Curry Brand",
      "UA Tech",
      "安德玛"
    ],
    "owner": "Under Armour, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Interlocking UA logo and athletic apparel lines."
  },
  {
    "term": "Puma",
    "aliases": [
      "Formstrip",
      "Puma Suede",
      "Puma Cali",
      "Palermo",
      "彪马"
    ],
    "owner": "Puma SE",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Formstrip curve trade dress and leaping cat logo."
  },
  {
    "term": "Supreme",
    "aliases": [
      "Supreme Box Logo",
      "BOGO",
      "Supreme Red Box",
      "Supreme New York",
      "潮牌Supreme"
    ],
    "owner": "Chapter 4 Corp. (Supreme)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Futura bold italic white letters inside red rectangle box logo."
  },
  {
    "term": "Chrome Hearts",
    "aliases": [
      "Cross Pendant",
      "Horseshoe Logo",
      "Dagger Pendant",
      "Floral Cross",
      "Fleuron",
      "克罗心"
    ],
    "owner": "Chrome Hearts LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Gothic lettering, silver cross, fleur-de-lis, and dagger hardware."
  },
  {
    "term": "Off-White",
    "aliases": [
      "Virgil Abloh",
      "Diagonal Stripes",
      "Off-White Arrows",
      "Zip Tie Tag",
      "Industrial Belt",
      "Quote Marks"
    ],
    "owner": "Off-White LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Diagonal hazard stripes, crossed four arrows, and plastic zip tie tag."
  },
  {
    "term": "Fear of God",
    "aliases": [
      "Essentials",
      "FOG Essentials",
      "Jerry Lorenzo",
      "Essentials Hoodie"
    ],
    "owner": "Fear of God LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Back-rubberized block letter 'ESSENTIALS' imprint apparel."
  },
  {
    "term": "Stussy",
    "aliases": [
      "Stüssy",
      "Stussy 8 Ball",
      "Stussy Crown",
      "Shawn Stussy Signature",
      "斯图西"
    ],
    "owner": "Stussy, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Graffiti scrawl signature and billiard 8-ball graphic."
  },
  {
    "term": "Palm Angels",
    "aliases": [
      "Palm Angels Gothic",
      "Track Pants Side Stripe",
      "Teddy Bear Hoodie"
    ],
    "owner": "Palm Angels S.r.l.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Gothic font curved logo and headless teddy bear."
  },
  {
    "term": "Trapstar",
    "aliases": [
      "It's a Secret",
      "Hyperdrive",
      "Irongate",
      "Decoded Chenille"
    ],
    "owner": "Trapstar London Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Gothic letter Trapstar embroidery and London streetwear."
  },
  {
    "term": "Corteiz",
    "aliases": [
      "CRTZ",
      "Rules the World",
      "Alcatraz Island Logo",
      "Boluwatife"
    ],
    "owner": "Corteiz Limited",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Alcatraz prison island outline silhouette."
  },
  {
    "term": "Bape",
    "aliases": [
      "A Bathing Ape",
      "Bape Shark Hoodie",
      "Bape Camo",
      "Baby Milo",
      "Ape Head"
    ],
    "owner": "Nowhere Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Shark mouth zipper hood and ape head camouflage pattern."
  },
  {
    "term": "Sp5der",
    "aliases": [
      "Spider Worldwide",
      "Young Thug Spider",
      "Web Hoodie",
      "555555"
    ],
    "owner": "Sp5der Worldwide LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Spiderweb chest graphic with rhinestone stars."
  },
  {
    "term": "Denim Tears",
    "aliases": [
      "Tremaine Emory",
      "Cotton Wreath",
      "Tears Denim"
    ],
    "owner": "Denim Tears LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Floral cotton blossom circular wreath print across denim."
  },
  {
    "term": "Hellstar",
    "aliases": [
      "Hellstar Studios",
      "Capsule Merch",
      "Hellstar Yoga"
    ],
    "owner": "Hellstar LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Star iconography and graphic vintage tees."
  },
  {
    "term": "Arc'teryx",
    "aliases": [
      "Arcteryx",
      "Dead Bird",
      "Archaeopteryx",
      "Beta LT",
      "Alpha SV",
      "始祖鸟"
    ],
    "owner": "Amer Sports Canada Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Archaeopteryx fossil skeleton logo."
  },
  {
    "term": "The North Face",
    "aliases": [
      "TNF",
      "Half Dome Logo",
      "Nuptse",
      "Denali",
      "北面",
      "北脸"
    ],
    "owner": "The North Face Apparel Corp.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Half dome rock silhouette logo and jacket quilt lines."
  },
  {
    "term": "Patagonia",
    "aliases": [
      "Fitz Roy Skyline",
      "Synchilla",
      "Better Sweater",
      "巴塔哥尼亚"
    ],
    "owner": "Patagonia, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fitz Roy mountain range stylized horizon logo."
  },
  {
    "term": "Carhartt",
    "aliases": [
      "Carhartt WIP",
      "Square C Logo",
      "Detroit Jacket",
      "Watch Beanie",
      "卡哈特"
    ],
    "owner": "Carhartt, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Golden yellow 'C' wave emblem and duck canvas workwear."
  },
  {
    "term": "Levi's",
    "aliases": [
      "Levis",
      "501 Jeans",
      "Red Tab",
      "Two Horse Pull",
      "Arcuate Stitching",
      "李维斯"
    ],
    "owner": "Levi Strauss & Co.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Pocket red fabric tab and double arc back pocket stitching."
  },
  {
    "term": "Calvin Klein",
    "aliases": [
      "CK",
      "CK One",
      "Calvin Klein Underwear",
      "Monogram CK",
      "卡尔文克莱恩"
    ],
    "owner": "Calvin Klein Trademark Trust",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Elastic underwear waistband repeating logo."
  },
  {
    "term": "Tommy Hilfiger",
    "aliases": [
      "Tommy Jeans",
      "Red White Blue Flag",
      "Hilfiger Denim",
      "汤米"
    ],
    "owner": "Tommy Hilfiger Licensing LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Rectangular red, white, and navy horizontal tri-block flag."
  },
  {
    "term": "Polo Ralph Lauren",
    "aliases": [
      "Polo",
      "Ralph Lauren",
      "Polo Pony",
      "Polo Bear",
      "拉夫劳伦"
    ],
    "owner": "PRL USA Holdings, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Embroidered polo player on horseback and dressed-up teddy bear."
  },
  {
    "term": "Lacoste",
    "aliases": [
      "Crocodile Logo",
      "Alligator Logo",
      "Lacoste Polo",
      "鳄鱼牌"
    ],
    "owner": "Lacoste S.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Green embroidered crocodile/alligator emblem on left chest."
  },
  {
    "term": "Champion",
    "aliases": [
      "C Logo Patch",
      "Reverse Weave",
      "Champion Sportswear",
      "冠军"
    ],
    "owner": "Hanesbrands Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Red and blue striped 'C' patch on left sleeve/chest."
  },
  {
    "term": "Louis Vuitton",
    "aliases": [
      "LV Monogram",
      "Damier",
      "Damier Azur",
      "Damier Ebene",
      "Neverfull",
      "Speedy",
      "Keepall",
      "Pochette",
      "OnTheGo",
      "路易威登",
      "老花包"
    ],
    "owner": "Louis Vuitton Malletier",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Monogram four-petal floral star and Damier checkerboard pattern heavily litigated."
  },
  {
    "term": "Gucci",
    "aliases": [
      "GG Monogram",
      "Double G",
      "Gucci Web Stripe",
      "Dionysus",
      "Marmont",
      "Horsebit 1955",
      "Jackie 1961",
      "古驰"
    ],
    "owner": "Guccio Gucci S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Interlocking G, red-green stripe, and buckle hardware."
  },
  {
    "term": "Chanel",
    "aliases": [
      "Chanel CC",
      "Double C",
      "Classic Flap",
      "Boy Bag",
      "Chanel 22",
      "Chanel No 5",
      "香奈儿",
      "双C"
    ],
    "owner": "Chanel, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Interlocking CC logo, diamond quilted leather, and perfume bottle trade dress."
  },
  {
    "term": "Hermes",
    "aliases": [
      "Hermès",
      "Birkin",
      "Kelly",
      "Constance",
      "H Constance",
      "Chaîne d'Ancre",
      "Evelyne",
      "Picotin",
      "爱马仕",
      "铂金包",
      "凯莉包",
      "菜篮子"
    ],
    "owner": "Hermes International",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Birkin flap shape, Kelly lock, H-buckle, and silk scarf motifs."
  },
  {
    "term": "Dior",
    "aliases": [
      "Christian Dior",
      "Dior Oblique",
      "Saddle Bag",
      "Lady Dior",
      "Cannage",
      "Book Tote",
      "J'Adore",
      "迪奥",
      "戴妃包",
      "马鞍包"
    ],
    "owner": "Christian Dior Couture",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Oblique monogram jacquard, cannage quilting, and letter charms."
  },
  {
    "term": "Prada",
    "aliases": [
      "Prada Triangle",
      "Saffiano",
      "Re-Nylon",
      "Galleria",
      "Cleo Bag",
      "普拉达"
    ],
    "owner": "Prada S.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Inverted metal triangle plaque and Saffiano crosshatch leather."
  },
  {
    "term": "Balenciaga",
    "aliases": [
      "City Bag",
      "Hourglass Bag",
      "Triple S",
      "Speed Trainer",
      "Le Cagole",
      "巴黎世家"
    ],
    "owner": "Balenciaga",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Chunky sneaker sole trade dress and arched logo typography."
  },
  {
    "term": "Saint Laurent",
    "aliases": [
      "YSL",
      "Yves Saint Laurent",
      "Loulou",
      "Monogram YSL",
      "Kate Bag",
      "Niki Bag",
      "圣罗兰"
    ],
    "owner": "Yves Saint Laurent",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Vertical interlocking YSL monogram logo."
  },
  {
    "term": "Bottega Veneta",
    "aliases": [
      "Intrecciato",
      "Cassette Bag",
      "Pouch Bag",
      "Jodie Bag",
      "葆蝶家"
    ],
    "owner": "Bottega Veneta S.r.l.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Intrecciato woven leather trade dress."
  },
  {
    "term": "Fendi",
    "aliases": [
      "FF Zucca",
      "Baguette Bag",
      "Peekaboo",
      "Double F",
      "芬迪"
    ],
    "owner": "Fendi S.r.l.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Inverted interlocking FF Zucca pattern."
  },
  {
    "term": "Burberry",
    "aliases": [
      "Burberry Check",
      "Nova Check",
      "Haymarket Check",
      "Thomas Burberry",
      "Trench Coat",
      "博柏利",
      "巴宝莉",
      "经典格子"
    ],
    "owner": "Burberry Limited",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Iconic tartan plaid beige/red/black check fabric."
  },
  {
    "term": "Goyard",
    "aliases": [
      "Goyardine",
      "Saint Louis Tote",
      "Anjou",
      "Saïgon",
      "戈雅"
    ],
    "owner": "Maison Goyard",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hand-painted Chevron dotted Y Goyardine canvas."
  },
  {
    "term": "Celine",
    "aliases": [
      "Triomphe",
      "Luggage Bag",
      "Box Bag",
      "Ava Bag",
      "赛琳",
      "凯旋门"
    ],
    "owner": "Celine (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Triomphe double arc metal clasp and phantom bag silhouette."
  },
  {
    "term": "Loewe",
    "aliases": [
      "Anagram",
      "Puzzle Bag",
      "Gate Bag",
      "Hammock Bag",
      "罗意威"
    ],
    "owner": "Loewe S.A. (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Four-L Anagram symbol and geometric puzzle leather panels."
  },
  {
    "term": "Versace",
    "aliases": [
      "Medusa Head",
      "Greca Border",
      "Greek Key",
      "Barocco",
      "范思哲"
    ],
    "owner": "Gianni Versace S.r.l.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Medusa head emblem, Greek fret key border, and Baroque gold scrollwork."
  },
  {
    "term": "Cartier",
    "aliases": [
      "Love Bracelet",
      "Juste un Clou",
      "Panthère",
      "Trinity Ring",
      "Santos de Cartier",
      "Tank Watch",
      "卡地亚"
    ],
    "owner": "Cartier International AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Screw motif Love bangle and bent nail Juste un Clou design patents."
  },
  {
    "term": "Van Cleef & Arpels",
    "aliases": [
      "VCA",
      "Alhambra",
      "Vintage Alhambra",
      "Four Leaf Clover Jewelry",
      "Sweet Alhambra",
      "Frivole",
      "梵克雅宝",
      "四叶草"
    ],
    "owner": "Van Cleef & Arpels SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Beaded contour clover quatrefoil design patent and trade dress."
  },
  {
    "term": "Tiffany & Co.",
    "aliases": [
      "Tiffany Blue",
      "Return to Tiffany",
      "Tiffany T",
      "HardWear",
      "Tiffany Setting",
      "蒂芙尼"
    ],
    "owner": "Tiffany and Company",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Robin egg robin's-egg Tiffany Blue color mark and heart tag."
  },
  {
    "term": "Rolex",
    "aliases": [
      "Submariner",
      "Daytona",
      "Datejust",
      "Oyster Perpetual",
      "GMT-Master",
      "Jubilee Bracelet",
      "Presidential Bracelet",
      "劳力士",
      "水鬼",
      "迪通拿",
      "Rolex GMT",
      "Rolex Pepsi",
      "Rolex Batman",
      "Rolex Kermit",
      "Rolex Hulk",
      "Rolex Root Beer",
      "Rolex Sky-Dweller",
      "Rolex Milgauss",
      "Rolex Explorer",
      "Rolex Explorer II",
      "Rolex Sea-Dweller",
      "Rolex Deepsea",
      "Rolex Cellini",
      "Rolex 1908",
      "Rolex Yacht-Master",
      "Rolex Air-King"
    ],
    "owner": "Rolex Watch U.S.A., Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Crown logo, cyclops magnifier lens, and fluted bezel."
  },
  {
    "term": "Omega",
    "aliases": [
      "Speedmaster",
      "Seamaster",
      "Moonwatch",
      "Constellation",
      "欧米茄"
    ],
    "owner": "Omega SA (Swatch Group)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Greek letter Omega and iconic chronograph designs."
  },
  {
    "term": "Audemars Piguet",
    "aliases": [
      "Royal Oak",
      "Royal Oak Offshore",
      "Octagonal Bezel",
      "爱彼",
      "皇家橡树"
    ],
    "owner": "Audemars Piguet Holding SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Octagonal bezel with 8 hexagonal screws trade dress."
  },
  {
    "term": "Patek Philippe",
    "aliases": [
      "Nautilus",
      "Aquanaut",
      "Calatrava Cross",
      "百达翡丽"
    ],
    "owner": "Patek Philippe SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Porthole case Nautilus and cross crest."
  },
  {
    "term": "Apple",
    "aliases": [
      "iPhone",
      "iPad",
      "AirPods",
      "AirPods Pro",
      "AirPods Max",
      "MacBook",
      "MacBook Pro",
      "Apple Watch",
      "MagSafe",
      "Lightning Cable",
      "Lightning Connector",
      "Magic Mouse",
      "AirTag",
      "苹果",
      "iPhone 8",
      "iPhone 9",
      "iPhone 10",
      "iPhone 11",
      "iPhone 12",
      "iPhone 13",
      "iPhone 14",
      "iPhone 15",
      "iPhone 16",
      "iPhone 11 Pro",
      "iPhone 12 Pro",
      "iPhone 13 Pro",
      "iPhone 14 Pro",
      "iPhone 15 Pro",
      "iPhone 16 Pro",
      "iPhone 11 Pro Max",
      "iPhone 12 Pro Max",
      "iPhone 13 Pro Max",
      "iPhone 14 Pro Max",
      "iPhone 15 Pro Max",
      "iPhone 16 Pro Max",
      "Apple Watch Series 3",
      "Apple Watch Series 4",
      "Apple Watch Series 5",
      "Apple Watch Series 6",
      "Apple Watch Series 7",
      "Apple Watch Series 8",
      "Apple Watch Series 9",
      "Apple Watch Series 10",
      "Apple Watch Ultra",
      "Apple Watch Ultra 2",
      "M1 MacBook",
      "M2 MacBook",
      "M3 MacBook",
      "M4 MacBook",
      "MacBook Air",
      "Mac Studio",
      "Mac Pro"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Bitten apple silhouette logo, MagSafe wireless ring, and trademarked hardware lines."
  },
  {
    "term": "Dyson",
    "aliases": [
      "Supersonic",
      "Airwrap",
      "Corrale",
      "Airstrait",
      "V8 Absolute",
      "V10 Animal",
      "V11 Torque",
      "V12 Detect",
      "V15 Detect",
      "Dyson Vacuum",
      "戴森",
      "吹风机",
      "吸尘器",
      "Dyson V7",
      "Dyson V8",
      "Dyson V10",
      "Dyson V11",
      "Dyson V12",
      "Dyson V15",
      "Dyson Gen5detect",
      "Dyson Omni-glide",
      "Dyson Purifier Cool",
      "Dyson Hot+Cool"
    ],
    "owner": "Dyson Technology Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Cylindrical hair styler multi-styler airflow design patents."
  },
  {
    "term": "GoPro",
    "aliases": [
      "HERO11",
      "HERO12",
      "HERO13",
      "GoPro Mount",
      "Action Cam",
      "Hero Black"
    ],
    "owner": "GoPro, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Two-prong mounting finger buckle interface patent."
  },
  {
    "term": "Beats by Dre",
    "aliases": [
      "Beats Studio",
      "Beats Solo",
      "Beats Fit Pro",
      "Powerbeats",
      "Beats Pill"
    ],
    "owner": "Beats Electronics LLC (Apple)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Lower-case 'b' in circular ear cup design."
  },
  {
    "term": "Bose",
    "aliases": [
      "QuietComfort",
      "QC45",
      "Bose Ultra",
      "SoundLink",
      "Bose Headphones"
    ],
    "owner": "Bose Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Headband yoke profile and active noise cancellation branding."
  },
  {
    "term": "Sony",
    "aliases": [
      "PlayStation",
      "PS5",
      "PS4",
      "DualSense",
      "DualShock",
      "Walkman",
      "索尼",
      "PlayStation 1",
      "PlayStation 2",
      "PlayStation 3",
      "PlayStation 4",
      "PlayStation 5",
      "PS1",
      "PS2",
      "PS3",
      "PS4 Pro",
      "PS5 Pro",
      "PlayStation Portal",
      "PSVR",
      "PSVR2"
    ],
    "owner": "Sony Interactive Entertainment Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Geometric controller button shapes (Triangle, Circle, Cross, Square)."
  },
  {
    "term": "Nintendo",
    "aliases": [
      "Nintendo Switch",
      "Joy-Con",
      "Joycon",
      "Game Boy",
      "NES",
      "任天堂"
    ],
    "owner": "Nintendo of America Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Detachable controller shape, dual-color joy-con design, and console trademarks."
  },
  {
    "term": "Theragun",
    "aliases": [
      "Therabody",
      "TheraFace",
      "Percussive Therapy",
      "Theragun Prime"
    ],
    "owner": "Therabody, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Triangular ergonomic handle percussion massager utility patent."
  },
  {
    "term": "Olaplex",
    "aliases": [
      "No. 3 Hair Perfector",
      "Bond Maintenance",
      "Bis-Aminopropyl Diglycol Dimaleate",
      "No. 4 Shampoo",
      "No. 7 Bonding Oil"
    ],
    "owner": "Olaplex, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Hair bond builder chemical formulations and bottle aesthetics."
  },
  {
    "term": "Stanley Cup",
    "aliases": [
      "Stanley",
      "Stanley 1913",
      "Stanley Tumbler",
      "Stanley Quencher",
      "Quencher H2.0",
      "Adventure Quencher",
      "FlowState Tumbler",
      "40oz Tumbler Stanley",
      "Stanley 20oz",
      "Stanley 30oz",
      "Stanley 40oz",
      "Stanley 64oz",
      "Stanley IceFlow",
      "Stanley Aerolight"
    ],
    "owner": "Pacific Market International LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Aggressive design patent & trademark enforcement on 40oz handled tumblers."
  },
  {
    "term": "PopSockets",
    "aliases": [
      "Pop Socket",
      "PopGrip",
      "PopTop",
      "PopWallet",
      "Phone Grip Accordion",
      "PopGrip Slide",
      "PopMount",
      "MagSafe PopGrip"
    ],
    "owner": "PopSockets LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Collapsible phone grip utility patent and trademark strictly litigated."
  },
  {
    "term": "Bogg Bag",
    "aliases": [
      "Baby Bogg",
      "Bogg Tote",
      "EVA Beach Bag Holes",
      "Bogg Beauty"
    ],
    "owner": "Wholesale Accessory Market, Inc. / Bogg Bag LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "EVA perforated beach bag design patent and trademark TRO target."
  },
  {
    "term": "Scrub Daddy",
    "aliases": [
      "Scrub Mommy",
      "Daddy Caddy",
      "Scrub Daisy",
      "Smile Face Sponge"
    ],
    "owner": "Scrub Daddy, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Smile-face texture changing dual-sided sponge patent & design rights."
  },
  {
    "term": "Tangle Teezer",
    "aliases": [
      "Tangle Teaser",
      "Detangling Hairbrush",
      "Compact Styler"
    ],
    "owner": "Tangle Teezer Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Two-tiered teeth detangling brush design & patent enforcement."
  },
  {
    "term": "Magic Bullet",
    "aliases": [
      "NutriBullet",
      "Nutri Bullet",
      "Baby Bullet",
      "MagicBullet"
    ],
    "owner": "Capbran Holdings, LLC (NutriBullet)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "High-speed personal blender design and trademark."
  },
  {
    "term": "Bunch O Balloons",
    "aliases": [
      "Bunch of Balloons",
      "Water Balloons Quick Fill"
    ],
    "owner": "ZURU LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Self-sealing water balloon multi-stem utility patent relentlessly enforced."
  },
  {
    "term": "OneBlade",
    "aliases": [
      "Philips OneBlade",
      "One Blade Trimmer",
      "OneBlade Pro",
      "飞利浦小金刚"
    ],
    "owner": "Koninklijke Philips N.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Hybrid dual-sided blade shaver head utility patent."
  },
  {
    "term": "Velcro",
    "aliases": [
      "Hook and Loop",
      "Velcro Strap",
      "Velcro Tape",
      "Velcro Fastener"
    ],
    "owner": "Velcro BVBA",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Brand name for hook-and-loop fasteners; not a generic material term."
  },
  {
    "term": "Frisbee",
    "aliases": [
      "Flying Disc",
      "Frisbee Golf"
    ],
    "owner": "Wham-O Holding, Ltd.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for a flying disc toy."
  },
  {
    "term": "Hula Hoop",
    "aliases": [
      "Wham-O Hoop",
      "Plastic Exercise Hoop"
    ],
    "owner": "Wham-O Holding, Ltd.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for toy exercise hoops."
  },
  {
    "term": "Jacuzzi",
    "aliases": [
      "Whirlpool Bath",
      "Hot Tub Jacuzzi"
    ],
    "owner": "Jacuzzi Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered brand name of whirlpool baths and spas."
  },
  {
    "term": "Bubble Wrap",
    "aliases": [
      "Cushioning Film",
      "Inflatable Bubble Packaging"
    ],
    "owner": "Sealed Air Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for air cell cushioning packaging."
  },
  {
    "term": "Post-it",
    "aliases": [
      "Post-it Notes",
      "Sticky Notes Post-it",
      "Post It"
    ],
    "owner": "3M Company",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for repositionable adhesive notes."
  },
  {
    "term": "Band-Aid",
    "aliases": [
      "Adhesive Bandage",
      "Bandaid",
      "Band Aid"
    ],
    "owner": "Johnson & Johnson",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for adhesive bandages."
  },
  {
    "term": "Q-tips",
    "aliases": [
      "Cotton Swab",
      "Q Tips",
      "Q-Tip"
    ],
    "owner": "Unilever United States, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for cotton swabs."
  },
  {
    "term": "ChapStick",
    "aliases": [
      "Lip Balm Chapstick",
      "Chap Stick"
    ],
    "owner": "Suave Brands / GlaxoSmithKline",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for lip balm stick."
  },
  {
    "term": "Popsicle",
    "aliases": [
      "Ice Pop",
      "Frozen Popsicle"
    ],
    "owner": "Unilever IP Holdings B.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for frozen ice treats on sticks."
  },
  {
    "term": "Kleenex",
    "aliases": [
      "Facial Tissue",
      "Kleenex Box"
    ],
    "owner": "Kimberly-Clark Worldwide, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for facial tissue paper."
  },
  {
    "term": "Sharpie",
    "aliases": [
      "Permanent Marker Sharpie"
    ],
    "owner": "Newell Rubbermaid Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for felt-tip permanent markers."
  },
  {
    "term": "Super Glue",
    "aliases": [
      "Cyanoacrylate Adhesive",
      "Superglue"
    ],
    "owner": "The Original Super Glue Corp",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for ethyl cyanoacrylate adhesive."
  },
  {
    "term": "Taser",
    "aliases": [
      "Stun Gun Taser",
      "Conducted Energy Device"
    ],
    "owner": "Axon Enterprise, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for electrical stun weapons."
  },
  {
    "term": "Rollerblade",
    "aliases": [
      "Inline Skates",
      "Roller Blade"
    ],
    "owner": "Nordica S.p.A.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for inline skates."
  },
  {
    "term": "Ping Pong",
    "aliases": [
      "Table Tennis Ping Pong",
      "Ping-Pong Balls"
    ],
    "owner": "Escalade Sports (Parker Brothers)",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for table tennis equipment."
  },
  {
    "term": "Wite-Out",
    "aliases": [
      "Correction Fluid",
      "White Out",
      "Wite Out Tape"
    ],
    "owner": "Société BIC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for correction fluid/tape."
  },
  {
    "term": "Thermos",
    "aliases": [
      "Vacuum Flask",
      "Insulated Thermos"
    ],
    "owner": "Thermos L.L.C.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for insulated vacuum food and beverage flasks."
  },
  {
    "term": "Ziploc",
    "aliases": [
      "Zipper Bag",
      "Ziploc Storage",
      "Zip Top Bag"
    ],
    "owner": "S.C. Johnson & Son, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for re-closable plastic storage bags."
  },
  {
    "term": "Tupperware",
    "aliases": [
      "Food Storage Tupperware"
    ],
    "owner": "Tupperware Brands Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for plastic food containers."
  },
  {
    "term": "Jeep",
    "aliases": [
      "Jeep Wrangler",
      "Jeep Grille",
      "Seven Slot Grille",
      "Rubicon",
      "Sahara",
      "Trail Rated",
      "Gladiator",
      "Cherokee"
    ],
    "owner": "FCA US LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Brand name and 7-slot vertical radiator grille design patent."
  },
  {
    "term": "Harley-Davidson",
    "aliases": [
      "Harley",
      "Bar & Shield",
      "Fat Boy",
      "Sportster",
      "哈雷"
    ],
    "owner": "H-D U.S.A., LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Bar and shield logo, eagle wings, and motorcycle branding."
  },
  {
    "term": "Ferrari",
    "aliases": [
      "Prancing Horse",
      "Scuderia Ferrari",
      "法拉利"
    ],
    "owner": "Ferrari S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Prancing horse shield and vehicle body designs."
  },
  {
    "term": "Lamborghini",
    "aliases": [
      "Raging Bull",
      "Aventador",
      "Huracan",
      "兰博基尼"
    ],
    "owner": "Automobili Lamborghini S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Shield with charging bull and wedge car profiles."
  },
  {
    "term": "Porsche",
    "aliases": [
      "Porsche 911",
      "Porsche Crest",
      "保时捷"
    ],
    "owner": "Dr. Ing. h.c. F. Porsche AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Stuttgart crest and iconic 911 silhouette."
  },
  {
    "term": "BMW",
    "aliases": [
      "Bimmer",
      "Kidney Grille",
      "BMW M",
      "宝马"
    ],
    "owner": "Bayerische Motoren Werke AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Roundel propeller logo, twin-kidney grille, and M stripe tri-color."
  },
  {
    "term": "Mercedes-Benz",
    "aliases": [
      "Three-Pointed Star",
      "AMG",
      "Mercedes",
      "奔驰"
    ],
    "owner": "Mercedes-Benz Group AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Three-pointed star in a circle and AMG badges."
  },
  {
    "term": "Crock-Pot",
    "aliases": [
      "Slow Cooker Crockpot",
      "Crock Pot"
    ],
    "owner": "Sunbeam Products, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Brand name of slow cookers."
  },
  {
    "term": "Jet Ski",
    "aliases": [
      "Personal Watercraft Jet Ski",
      "JetSki"
    ],
    "owner": "Kawasaki Heavy Industries",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark for personal watercraft."
  },
  {
    "term": "Onesies",
    "aliases": [
      "Baby Bodysuit Onesie",
      "One-Piece Baby"
    ],
    "owner": "Gerber Childrenswear LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Gerber aggressively enforces 'Onesies' against e-commerce baby bodysuit sellers."
  },
  {
    "term": "Memory Foam",
    "aliases": [
      "Viscoelastic Foam"
    ],
    "owner": "Tempur-Pedic North America, LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Viscoelastic open-cell polyurethane foam."
  },
  {
    "term": "Pyrex",
    "aliases": [
      "Borosilicate Glass Pyrex"
    ],
    "owner": "Corelle Brands LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Borosilicate heat-resistant kitchenware."
  },
  {
    "term": "Teflon",
    "aliases": [
      "PTFE Non-Stick",
      "Teflon Coating"
    ],
    "owner": "The Chemours Company FC, LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Non-stick fluoropolymer coating brand."
  },
  {
    "term": "Gore-Tex",
    "aliases": [
      "Waterproof Breathable Membrane",
      "Goretex"
    ],
    "owner": "W. L. Gore & Associates, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Waterproof fabric membrane trademark."
  },
  {
    "term": "Kevlar",
    "aliases": [
      "Aramid Fiber",
      "Bulletproof Fiber Kevlar"
    ],
    "owner": "DuPont de Nemours, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "High-strength synthetic aramid fiber."
  },
  {
    "term": "Spandex",
    "aliases": [
      "Elastane Fiber Spandex"
    ],
    "owner": "Invista North America S.A.R.L.",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Polyether-polyurea copolymer synthetic elastane fiber."
  },
  {
    "term": "Ray-Ban",
    "aliases": [
      "Wayfarer",
      "Aviator Sunglasses",
      "Clubmaster",
      "雷朋"
    ],
    "owner": "Luxottica Group S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Iconic sunglass frame silhouettes and metal bridge bar."
  },
  {
    "term": "Oakley",
    "aliases": [
      "Holbrook",
      "Frogskins",
      "Prism Lens",
      "Radar EV",
      "欧克利"
    ],
    "owner": "Oakley, Inc. (Luxottica)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Sport wraparound frames and ellipse 'O' logo."
  },
  {
    "term": "Nirvana",
    "aliases": [
      "Smiley Face Nirvana",
      "Kurt Cobain",
      "In Utero",
      "Nevermind"
    ],
    "owner": "Nirvana, LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Crossed-out eye smiley face and band logo."
  },
  {
    "term": "Queen",
    "aliases": [
      "Freddie Mercury",
      "Bohemian Rhapsody",
      "Queen Crest"
    ],
    "owner": "Queen Productions Limited",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Royal crest and band logos."
  },
  {
    "term": "Led Zeppelin",
    "aliases": [
      "Swan Song",
      "Icarus Logo",
      "Jimmy Page"
    ],
    "owner": "Mythgem, Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Swan song winged man logo."
  },
  {
    "term": "Black Sabbath",
    "aliases": [
      "Ozzy Osbourne",
      "Henry the Demon",
      "Paranoid"
    ],
    "owner": "Monowise Limited",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Demon winged angel logo."
  },
  {
    "term": "Slipknot",
    "aliases": [
      "Slipknot Masks",
      "Nonagram Star",
      "Corey Taylor"
    ],
    "owner": "Slipknot",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Nine-pointed star and mask designs."
  },
  {
    "term": "KISS",
    "aliases": [
      "Gene Simmons",
      "Starchild",
      "Demon Face Paint",
      "Spaceman"
    ],
    "owner": "Kiss Catalog, Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Kabuki stage face paint designs and lightning logo."
  },
  {
    "term": "Bad Bunny",
    "aliases": [
      "El Ultimo Tour",
      "Un Verano Sin Ti",
      "Sad Heart Logo"
    ],
    "owner": "Rimas Entertainment LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Sad heart with single eye graphic logo."
  },
  {
    "term": "Travis Scott",
    "aliases": [
      "Cactus Jack",
      "Astroworld",
      "La Flame"
    ],
    "owner": "LaFlame Enterprises, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Cactus Jack cross face graphic and inverted Swoosh collabs."
  },
  {
    "term": "Taylor Swift",
    "aliases": [
      "The Eras Tour",
      "Midnights",
      "1989",
      "Swiftie",
      "Reputation Snake"
    ],
    "owner": "TAS Rights Management, LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Album titles, lyrics, and signature merchandise strictly defended."
  },
  {
    "term": "Billie Eilish",
    "aliases": [
      "Blohsh",
      "Billie Eilish Figure",
      "Happier Than Ever"
    ],
    "owner": "Lash Music LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Blohsh slanted human stick figure logo."
  },
  {
    "term": "Drake",
    "aliases": [
      "OVO",
      "October's Very Own",
      "OVO Owl",
      "Certified Lover Boy"
    ],
    "owner": "October's Very Own IP Holdings",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Nocturnal owl silhouette logo."
  },
  {
    "term": "Barbie",
    "aliases": [
      "Ken",
      "Dreamhouse",
      "Barbiecore"
    ],
    "owner": "Mattel, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Mattel global brand."
  },
  {
    "term": "Hot Wheels",
    "aliases": [
      "Flame Logo",
      "Diecast Car",
      "Twin Mill",
      "Bone Shaker"
    ],
    "owner": "Mattel, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Red and orange flame loop logo."
  },
  {
    "term": "Monster High",
    "aliases": [
      "Draculaura",
      "Frankie Stein",
      "Clawdeen Wolf",
      "Cleo de Nile"
    ],
    "owner": "Mattel, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Gothic teenage monster dolls."
  },
  {
    "term": "Fisher-Price",
    "aliases": [
      "Little People",
      "Rock-a-Stack",
      "Chatter Telephone"
    ],
    "owner": "Mattel, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Baby and toddler learning toys."
  },
  {
    "term": "American Girl",
    "aliases": [
      "Kirsten",
      "Samantha",
      "Felicity",
      "Truly Me"
    ],
    "owner": "American Girl, LLC (Mattel)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Historical and contemporary 18-inch dolls."
  },
  {
    "term": "Thomas & Friends",
    "aliases": [
      "Thomas the Tank Engine",
      "Sir Topham Hatt",
      "Percy",
      "James"
    ],
    "owner": "Gullane (Thomas) Limited (Mattel)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Smiling train face locomotive designs."
  },
  {
    "term": "PAW Patrol",
    "aliases": [
      "Chase",
      "Marshall",
      "Skye",
      "Rubble",
      "Ryder",
      "汪汪队立大功"
    ],
    "owner": "Spin Master Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Rescue pup badges, vehicle toys, and uniforms."
  },
  {
    "term": "Hatchimals",
    "aliases": [
      "Hatchimal",
      "HatchiBabies",
      "Colleggtibles"
    ],
    "owner": "Spin Master Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Speckled egg hatching interactive plush."
  },
  {
    "term": "Bakugan",
    "aliases": [
      "Bakugan Battle Brawlers",
      "Dan Kuso",
      "Drago"
    ],
    "owner": "Spin Master Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Spherical magnetic pop-open action figures."
  },
  {
    "term": "Air Hogs",
    "aliases": [
      "Zero Gravity Laser",
      "Flight Vector"
    ],
    "owner": "Spin Master Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Remote controlled flying and climbing toys."
  },
  {
    "term": "Timberland",
    "aliases": [
      "Yellow Boot",
      "Tree Logo",
      "6-Inch Premium Boot",
      "添柏岚",
      "大黄靴"
    ],
    "owner": "TBL Licensing LLC (VF Outdoor)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Yellow nubuck work boot styling and tree branch logo."
  },
  {
    "term": "Dr. Martens",
    "aliases": [
      "AirWair",
      "Yellow Stitching",
      "1460 Boot",
      "Bouncing Soles",
      "马丁靴"
    ],
    "owner": "Airwair International Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow welt stitching and two-tone grooved shoe sole edge trade dress."
  },
  {
    "term": "Hunter Boots",
    "aliases": [
      "Hunter Wellington",
      "Hunter Moustache",
      "Welly Boots",
      "猎人雨靴"
    ],
    "owner": "Hunter Boot Limited (ABG)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Mustache curve rubber toe cap and red-trimmed logo."
  },
  {
    "term": "Salomon",
    "aliases": [
      "Salomon XT-6",
      "Speedcross",
      "ACS Pro",
      "Quicklace",
      "萨洛蒙"
    ],
    "owner": "Salomon S.A.S. (Amer Sports)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Sensifit zig-zag upper overlay and Quicklace toggle system."
  },
  {
    "term": "Asics",
    "aliases": [
      "Gel-Kayano",
      "Gel-Nimbus",
      "Tiger Stripes",
      "亚瑟士"
    ],
    "owner": "ASICS Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Crossing ASICS striping lines trade dress."
  },
  {
    "term": "Mizuno",
    "aliases": [
      "RunBird Logo",
      "Wave Rider"
    ],
    "owner": "Mizuno Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "RunBird swooping wing logo."
  },
  {
    "term": "Vibram",
    "aliases": [
      "FiveFingers",
      "Yellow Octagon",
      "Vibram Sole"
    ],
    "owner": "Vibram S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Individual five-toe shoe design patent and yellow octagon badge."
  },
  {
    "term": "NBA",
    "aliases": [
      "National Basketball Association",
      "Jerry West Silhouette",
      "Chicago Bulls",
      "LA Lakers",
      "Golden State Warriors",
      "Boston Celtics"
    ],
    "owner": "NBA Properties, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Dribbling player silhouette and official team crests."
  },
  {
    "term": "NFL",
    "aliases": [
      "National Football League",
      "Super Bowl",
      "Dallas Cowboys",
      "Kansas City Chiefs",
      "Green Bay Packers"
    ],
    "owner": "NFL Properties LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Football shield logo, Lombardi trophy, and franchise logos."
  },
  {
    "term": "MLB",
    "aliases": [
      "Major League Baseball",
      "NY Yankees",
      "Yankees Interlocking NY",
      "LA Dodgers",
      "Dodgers LA"
    ],
    "owner": "Major League Baseball Properties, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Interlocking NY and LA embroidered cap letters."
  },
  {
    "term": "Formula 1",
    "aliases": [
      "F1",
      "Grand Prix",
      "FIA Formula One"
    ],
    "owner": "Formula One Licensing B.V.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Speed-lines 'F1' wordmark and race assets."
  },
  {
    "term": "Yeti",
    "aliases": [
      "Yeti Rambler",
      "Yeti Tundra",
      "Yeti Colster",
      "LoadOut",
      "雪人保温杯"
    ],
    "owner": "Yeti Coolers, LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Roto-molded cooler latch patents and tumbler trade dress."
  },
  {
    "term": "Hydro Flask",
    "aliases": [
      "Wide Mouth Flex Cap",
      "TempShield",
      "Smiling Face Hydro"
    ],
    "owner": "Helen of Troy Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Dual-wall vacuum water bottle profile and running water figure."
  },
  {
    "term": "Simplehuman",
    "aliases": [
      "Sensor Trash Can",
      "Sensor Mirror",
      "Tension Arm Paper Towel"
    ],
    "owner": "Simplehuman LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Hands-free sensor bin and vanity mirror design patents."
  },
  {
    "term": "Ninja",
    "aliases": [
      "Ninja Foodi",
      "Ninja Air Fryer",
      "Ninja Creami",
      "Ninja Blender",
      "Ninja Thirsti"
    ],
    "owner": "SharkNinja Operating LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "DualZone air fryer and ice cream maker designs."
  },
  {
    "term": "Instant Pot",
    "aliases": [
      "Duo Crisp",
      "Instant Vortex",
      "Duo Plus"
    ],
    "owner": "Instant Brands Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Programmable multi-cooker interface and valve patents."
  },
  {
    "term": "Keurig",
    "aliases": [
      "K-Cup",
      "Keurig Pods",
      "K-Mini",
      "K-Supreme"
    ],
    "owner": "Keurig Green Mountain, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Single-serve beverage brewing cartridge utility patents."
  },
  {
    "term": "Kendra Scott",
    "aliases": [
      "Danielle Earrings",
      "Elisa Pendant",
      "Rayne Necklace"
    ],
    "owner": "Kendra Scott, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Filigree stone frame and prong setting design patents."
  },
  {
    "term": "Alex and Ani",
    "aliases": [
      "Wire Bangle",
      "Expandable Wire",
      "Charms Bracelet"
    ],
    "owner": "Alex and Ani, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Expandable sliding wire mechanism utility patent."
  },
  {
    "term": "David Yurman",
    "aliases": [
      "Cable Classic",
      "Cable Bracelet",
      "Cable Collectibles"
    ],
    "owner": "David Yurman IP LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Helix twisted cable wire motif trade dress."
  },
  {
    "term": "Pandora",
    "aliases": [
      "Moments Bracelet",
      "Pandora Charm",
      "Barrel Clasp"
    ],
    "owner": "Pandora A/S",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Threaded modular bead charm bracelet patent & trademarks."
  },
  {
    "term": "Swarovski",
    "aliases": [
      "Swan Logo",
      "Swarovski Crystal",
      "Octagon Crystal"
    ],
    "owner": "Swarovski Aktiengesellschaft",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Facet-cut crystal swan silhouette."
  },
  {
    "term": "Costa Del Mar",
    "aliases": [
      "Costa Sunglasses",
      "580 Lens",
      "Blackfin"
    ],
    "owner": "Costa Del Mar, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Oval 'C' logo and polarized fishing lens trademarks."
  },
  {
    "term": "Maui Jim",
    "aliases": [
      "PolarizedPlus2",
      "Kahi",
      "Ho'okipa"
    ],
    "owner": "Maui Jim, Inc. (Kering)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Script signature on right lens corner."
  },
  {
    "term": "Persol",
    "aliases": [
      "Persol Arrow",
      "Silver Arrow",
      "Meflecto",
      "649 Series"
    ],
    "owner": "Luxottica Group S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Silver Supreme Arrow hinge mechanism trade dress."
  },
  {
    "term": "Rimowa",
    "aliases": [
      "Rimowa Grooves",
      "Classic Flight",
      "Original Cabin",
      "Topas"
    ],
    "owner": "Rimowa GmbH (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Vertical parallel groove surface design on aluminum/polycarbonate suitcases."
  },
  {
    "term": "Samsonite",
    "aliases": [
      "Omni PC",
      "Cosmolite Curv",
      "Freeform"
    ],
    "owner": "Samsonite IP Holdings S.a r.l.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Luggage shell rib patterns."
  },
  {
    "term": "Tumi",
    "aliases": [
      "Alpha 3",
      "Ballistic Nylon",
      "T-Pass",
      "Voyageur"
    ],
    "owner": "Tumi, Inc. (Samsonite)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "FXT ballistic nylon weave and U-zip pocket trade dress."
  },
  {
    "term": "Fjallraven",
    "aliases": [
      "Fjällräven",
      "Kanken",
      "Kånken Backpack",
      "Arctic Fox Logo"
    ],
    "owner": "Fjällräven International AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Round Arctic fox patch and square vinylon backpack shape."
  },
  {
    "term": "Herschel",
    "aliases": [
      "Herschel Supply Co",
      "Classic Backpack",
      "Little America"
    ],
    "owner": "Herschel Supply Company Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Synthetic leather buckle straps and woven white label."
  },
  {
    "term": "Longchamp",
    "aliases": [
      "Le Pliage",
      "Nylon Tote Leather Flap"
    ],
    "owner": "S.A.S. Jean Cassegrain",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Foldable trapezoid nylon tote with snap leather flap trade dress."
  },
  {
    "term": "Marc Jacobs",
    "aliases": [
      "The Tote Bag",
      "The Snapshot",
      "Camera Bag Double J"
    ],
    "owner": "Marc Jacobs Trademarks, L.L.C.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Bold front text 'THE TOTE BAG' and interlocking J hardware."
  },
  {
    "term": "Coach",
    "aliases": [
      "Signature C",
      "Coach Tabby",
      "Horse and Carriage Logo"
    ],
    "owner": "Coach IP HOLDINGS LLC (Tapestry)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Repeating C pattern and horse carriage emblem."
  },
  {
    "term": "Michael Kors",
    "aliases": [
      "MK Logo",
      "Jet Set Travel",
      "Hamilton Tote"
    ],
    "owner": "Michael Kors, L.L.C.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Interlocking circular MK metal charm."
  },
  {
    "term": "Tory Burch",
    "aliases": [
      "Double T",
      "Miller Sandal",
      "Fleming Bag"
    ],
    "owner": "Tory Burch LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Double-T symmetric cutout round medallion."
  },
  {
    "term": "Kate Spade",
    "aliases": [
      "Spade Flower",
      "Sam Bag",
      "Kate Spade New York"
    ],
    "owner": "Kate Spade LLC (Tapestry)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Playing card spade icon."
  },
  {
    "term": "OtterBox",
    "aliases": [
      "Defender Series",
      "Commuter Series",
      "Symmetry Series"
    ],
    "owner": "Otter Products, LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Multi-layer shockproof rugged phone case utility patents."
  },
  {
    "term": "LifeProof",
    "aliases": [
      "FRĒ",
      "NEXT",
      "LifeProof Waterproof"
    ],
    "owner": "TreeFrog Developments, Inc. (OtterBox)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Submersible waterproof phone housing patents."
  },
  {
    "term": "Spigen",
    "aliases": [
      "Tough Armor",
      "Air Cushion Technology",
      "Ultra Hybrid"
    ],
    "owner": "Spigen Korea Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Corner air cushion shock absorption patents."
  },
  {
    "term": "Anker",
    "aliases": [
      "PowerCore",
      "PowerPort",
      "Soundcore",
      "Eufy",
      "GaNPrime",
      "MagGo",
      "Nano Power Bank",
      "Soundcore Liberty"
    ],
    "owner": "Anker Innovations Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Power bank and charging hardware trademarks."
  },
  {
    "term": "Ring",
    "aliases": [
      "Ring Video Doorbell",
      "Ring Chime",
      "Always Home"
    ],
    "owner": "Ring LLC (Amazon)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Smart video doorbell camera design patents."
  },
  {
    "term": "Blink",
    "aliases": [
      "Blink Outdoor",
      "Blink Mini",
      "Blink Video"
    ],
    "owner": "Blink (Amazon)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Compact cube security camera."
  },
  {
    "term": "Fitbit",
    "aliases": [
      "Charge",
      "Versa",
      "Inspire",
      "Fitbit Band"
    ],
    "owner": "Fitbit LLC (Google)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Fitness wristband latch interface patents."
  },
  {
    "term": "Garmin",
    "aliases": [
      "Fenix",
      "Forerunner",
      "Venu",
      "Garmin Mount"
    ],
    "owner": "Garmin Switzerland GmbH",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Quarter-turn bike computer locking mount design."
  },
  {
    "term": "Beautyblender",
    "aliases": [
      "Beauty Blender",
      "Egg Makeup Sponge",
      "Bounce Sponge"
    ],
    "owner": "Rea.deeming Beauty, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Elliptical teardrop-shaped edgeless makeup applicator sponge trade dress."
  },
  {
    "term": "Foreo",
    "aliases": [
      "Luna Facial Cleansing",
      "UFO Mask Device",
      "ISSA Toothbrush"
    ],
    "owner": "FOREO AB",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Silicone ripple texture facial cleansing brush design patents."
  },
  {
    "term": "Laneige",
    "aliases": [
      "Lip Sleeping Mask",
      "Water Bank",
      "Lip Glowy Balm"
    ],
    "owner": "Amorepacific Corporation",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Pastel cosmetic tub jar trade dress."
  },
  {
    "term": "Glossier",
    "aliases": [
      "Boy Brow",
      "Cloud Paint",
      "Milky Jelly Cleanser",
      "Glossier Pink"
    ],
    "owner": "Glossier, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Bubble pouch packaging and minimalist typography."
  },
  {
    "term": "Charlotte Tilbury",
    "aliases": [
      "Pillow Talk",
      "Magic Cream",
      "Airbrush Flawless"
    ],
    "owner": "Charlotte Tilbury Beauty Ltd (Puig)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Rose gold sunburst fluted cosmetic compact designs."
  },
  {
    "term": "Drunk Elephant",
    "aliases": [
      "Protini",
      "Lala Retro",
      "T.L.C. Sukari"
    ],
    "owner": "Drunk Elephant, LLC (Shiseido)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Neon square twist-up airless cream dispenser caps."
  },
  {
    "term": "KONG",
    "aliases": [
      "KONG Classic",
      "KONG Wobbler",
      "Snowman Shape Rubber Toy"
    ],
    "owner": "The KONG Company",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Three-lobed snowman shaped natural rubber dog chew toy 3D trademark."
  },
  {
    "term": "Chuckit!",
    "aliases": [
      "Chuckit Ball Launcher",
      "Ultra Ball"
    ],
    "owner": "Doskocil Manufacturing Company (Petmate)",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Curved flexible plastic ball launcher arm patent."
  },
  {
    "term": "Furminator",
    "aliases": [
      "deShedding Tool",
      "Undercoat Deshedder"
    ],
    "owner": "Spectrum Brands, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Stainless steel undercoat rake blade and ejector button patent."
  },
  {
    "term": "Gymshark",
    "aliases": [
      "Seamless Legging",
      "Gymshark Shark Logo",
      "Gymshark Seamless",
      "Gymshark Lifting"
    ],
    "owner": "Gymshark Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Shark head angular geometric logo."
  },
  {
    "term": "Stone Island",
    "aliases": [
      "Compass Patch",
      "Compass Rose",
      "Ghost Piece"
    ],
    "owner": "Sportswear Company S.p.A. (Moncler)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Left sleeve detachable compass rose badge with two buttons."
  },
  {
    "term": "Moncler",
    "aliases": [
      "Moncler Cockerel",
      "Maya Jacket",
      "Shiny Puffer Down"
    ],
    "owner": "Moncler S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Felt rooster/cockerel mountain peak patch."
  },
  {
    "term": "Canada Goose",
    "aliases": [
      "Arctic Program",
      "Chilliwack",
      "Expedition Parka"
    ],
    "owner": "Canada Goose Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Circular Arctic Program compass patch on left arm."
  },
  {
    "term": "Moose Knuckles",
    "aliases": [
      "Metal Knuckles Logo",
      "Ballistic Bomber"
    ],
    "owner": "Moose Knuckles Canada",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Metallic hoof/knuckle emblem on arm."
  },
  {
    "term": "Rhude",
    "aliases": [
      "Rhude Traxedo",
      "Cigarette Print",
      "Rhude Rheckless"
    ],
    "owner": "Rhude LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Rhude checkerboard and bandana motifs."
  },
  {
    "term": "Amiri",
    "aliases": [
      "MX1 Jeans",
      "Amiri Bones",
      "Bandana Thrash",
      "Skel Top"
    ],
    "owner": "Atelier Amiri LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Leather ribbed biker knee patches and skeleton bone shoe appliqués."
  },
  {
    "term": "Casablanca",
    "aliases": [
      "Charaf Tajer",
      "Casablanca Tennis Club",
      "Silk Shirt Print"
    ],
    "owner": "Casablanca Paris",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Pastel architectural and tennis club silk artwork."
  },
  {
    "term": "Gallery Dept",
    "aliases": [
      "Josue Thomas",
      "Flare Jeans",
      "Dept Carpenter"
    ],
    "owner": "Gallery Dept LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Screenprinted paint splatter and flared hem silhouettes."
  },
  {
    "term": "Billionaire Boys Club",
    "aliases": [
      "BBC Ice Cream",
      "Astronaut Logo",
      "Running Dog"
    ],
    "owner": "Billionaire Boys Club",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Helmet astronaut and running dog graphics."
  },
  {
    "term": "Aime Leon Dore",
    "aliases": [
      "ALD",
      "Queens Crest",
      "Teddy Santis"
    ],
    "owner": "Aimé Leon Dore LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Botanical crest and script embroidery."
  },
  {
    "term": "Kith",
    "aliases": [
      "Ronnie Fieg",
      "Kith Box Logo"
    ],
    "owner": "Kith Retail, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Box logo and collaborative apparel."
  },
  {
    "term": "Represent",
    "aliases": [
      "Represent Clo",
      "Owners Club",
      "Apex Sneaker"
    ],
    "owner": "Represent Clo Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Owners Club arched typography and metal bar initial."
  },
  {
    "term": "Drew House",
    "aliases": [
      "Justin Bieber Drew",
      "Smiley Face Drew",
      "Drew Corduroy"
    ],
    "owner": "Drew House, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow smile face with word \"drew\" as the mouth."
  },
  {
    "term": "Golden Goose",
    "aliases": [
      "Super-Star",
      "Ball Star",
      "Distressed Star Sneaker"
    ],
    "owner": "Golden Goose S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Cutoff leather star patch and pre-distressed vintage scuffs trade dress."
  },
  {
    "term": "Alexander McQueen",
    "aliases": [
      "Oversized Sneaker",
      "McQueen Skull",
      "Chunky Sole"
    ],
    "owner": "Autumnpaper Limited (Kering)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Exaggerated platform sneaker sole and skull scarf motif."
  },
  {
    "term": "Rick Owens",
    "aliases": [
      "Geobasket",
      "Ramones Sneaker",
      "Darkshadow"
    ],
    "owner": "Owenscorp",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Geometric leather panel high top and exaggerated jagged tooth sole."
  },
  {
    "term": "Maison Margiela",
    "aliases": [
      "Tabi Boots",
      "Split Toe",
      "Four White Stitches",
      "Replica Sneaker"
    ],
    "owner": "Maison Margiela (OTB Group)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Split toe camel-toe Tabi shoe trade dress and four white corner stitches."
  },
  {
    "term": "Vivienne Westwood",
    "aliases": [
      "Royal Orb Logo",
      "Saturn Pearl Choker",
      "Armour Ring"
    ],
    "owner": "Vivienne Westwood Limited",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Sovereign Orb with celestial ring of Saturn cross emblem."
  },
  {
    "term": "Diesel",
    "aliases": [
      "Oval D Logo",
      "1DR Bag",
      "Diesel Industry"
    ],
    "owner": "Diesel S.p.A. (OTB Group)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Cutout metal oval D emblem and hardware."
  },
  {
    "term": "Jacquemus",
    "aliases": [
      "Le Chiquito",
      "Le Bambino",
      "Simon Porte Jacquemus"
    ],
    "owner": "Jacquemus SAS",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Micro-bag miniature purse silhouette and golden serif lettering."
  },
  {
    "term": "MCM",
    "aliases": [
      "Cognac Visetos",
      "Heritage Backpack",
      "Laurel Wreath"
    ],
    "owner": "MCM Products AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Cognac leather Visetos monogram and diamond laurel print."
  },
  {
    "term": "Kenzo",
    "aliases": [
      "Tiger Head Embroidered",
      "Kenzo Paris",
      "Boke Flower"
    ],
    "owner": "Kenzo S.A. (LVMH)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Roaring tiger face embroidery across sweatshirts."
  },
  {
    "term": "Moschino",
    "aliases": [
      "Teddy Bear Moschino",
      "Biker Bag",
      "Jeremy Scott"
    ],
    "owner": "Moschino S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Toy bear graphic and leather biker jacket handbag silhouette."
  },
  {
    "term": "Acne Studios",
    "aliases": [
      "Face Patch",
      "Musubi Bag",
      "Toronty Scarf"
    ],
    "owner": "Acne Studios AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Straight-mouthed square face emoticon patch."
  },
  {
    "term": "Comme des Garcons",
    "aliases": [
      "CDG Play",
      "Red Heart with Eyes",
      "Rei Kawakubo"
    ],
    "owner": "Comme des Garcons Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Bug-eyed peeking red heart patch by Filip Pagowski."
  },
  {
    "term": "Ami Paris",
    "aliases": [
      "Ami de Coeur",
      "Alexandre Mattiussi"
    ],
    "owner": "Ami Paris SAS",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Embroidered Ace of Hearts A topped with heart symbol."
  },
  {
    "term": "Barrow",
    "aliases": [
      "Three Eyed Smile",
      "Barrow Bear"
    ],
    "owner": "Daddato S.p.A. (Barrow)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Three-eyed yellow cartoon smiley face icon."
  },
  {
    "term": "Anti Social Social Club",
    "aliases": [
      "ASSC",
      "Weird Shepherd"
    ],
    "owner": "Anti Social Social Club LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Wavy distorted serif typeface text."
  },
  {
    "term": "Ripndip",
    "aliases": [
      "Lord Nermal",
      "Middle Finger Cat"
    ],
    "owner": "Rip N Dip, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "White cat peeking out of pocket giving middle fingers."
  },
  {
    "term": "Peloton",
    "aliases": [
      "Peloton Bike",
      "Peloton Tread"
    ],
    "owner": "Peloton Interactive, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Exercise equipment and video streaming interface."
  },
  {
    "term": "Bowflex",
    "aliases": [
      "SelectTech",
      "Bowflex Dumbbells"
    ],
    "owner": "Nautilus, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Dial-adjustable selectorized dumbbell mechanism patent."
  },
  {
    "term": "TRX",
    "aliases": [
      "Suspension Trainer",
      "TRX Straps"
    ],
    "owner": "Fitness Anywhere LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Suspension strap training system patent & wordmarks."
  },
  {
    "term": "Spalding",
    "aliases": [
      "Spalding Basketball",
      "TF-1000"
    ],
    "owner": "Russell Brands, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Basketball cross-seam design and wordmark."
  },
  {
    "term": "Wilson",
    "aliases": [
      "Wilson Tennis",
      "Pro Staff",
      "Wilson Evolution"
    ],
    "owner": "Wilson Sporting Goods Co.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "W-logo on racket strings and basketball channels."
  },
  {
    "term": "Babolat",
    "aliases": [
      "Pure Drive",
      "Pure Aero",
      "Double Line Logo"
    ],
    "owner": "Babolat VS",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Parallel double line racket string stencil."
  },
  {
    "term": "Head",
    "aliases": [
      "Head Tennis",
      "Radical",
      "Speed"
    ],
    "owner": "Head Technology GmbH",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Wishbone brand emblem."
  },
  {
    "term": "Callaway",
    "aliases": [
      "Big Bertha",
      "Paradym",
      "Odyssey Putter"
    ],
    "owner": "Callaway Golf Company",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Chevron logo and club head geometries."
  },
  {
    "term": "TaylorMade",
    "aliases": [
      "Stealth",
      "Spider Putter",
      "Qi10"
    ],
    "owner": "Taylor Made Golf Company, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "T-bug logo and carbon face technology."
  },
  {
    "term": "Titleist",
    "aliases": [
      "Pro V1",
      "Scotty Cameron",
      "Vokey"
    ],
    "owner": "Acushnet Company",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Script Titleist typography and dimple pattern patents."
  },
  {
    "term": "Shimano",
    "aliases": [
      "Dura-Ace",
      "Ultegra",
      "Deore",
      "SPD Cleats"
    ],
    "owner": "Shimano Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Bicycle derailleur and SPD clipless pedal interface patents."
  },
  {
    "term": "SRAM",
    "aliases": [
      "eTap",
      "Eagle AXS",
      "SRAM Red"
    ],
    "owner": "SRAM, LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Wireless electronic bicycle shifting components."
  },
  {
    "term": "Thule",
    "aliases": [
      "Thule Roof Rack",
      "Thule Chariot"
    ],
    "owner": "Thule Sweden AB",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Aerodynamic wing crossbar and cargo box latch patents."
  },
  {
    "term": "Yakima",
    "aliases": [
      "SkyBox",
      "Yakima Rack"
    ],
    "owner": "Yakima Products, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Vehicle roof rack mounting towers."
  },
  {
    "term": "Coleman",
    "aliases": [
      "Coleman Lantern",
      "Coleman Cooler"
    ],
    "owner": "The Coleman Company, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Camping lantern silhouette logo."
  },
  {
    "term": "Osprey",
    "aliases": [
      "Osprey Packs",
      "Anti-Gravity Suspension",
      "Talon",
      "Tempest"
    ],
    "owner": "Osprey Packs, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Raptor bird spread-wings logo and mesh back panel."
  },
  {
    "term": "Gregory",
    "aliases": [
      "Gregory Mountain Products",
      "Baltoro"
    ],
    "owner": "Samsonite IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Backpack shoulder harness swivels."
  },
  {
    "term": "CamelBak",
    "aliases": [
      "Big Bite Valve",
      "Crux Reservoir"
    ],
    "owner": "CamelBak Products, LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Self-sealing silicone hydration bite valve patent."
  },
  {
    "term": "Nalgene",
    "aliases": [
      "Wide Mouth Bottle",
      "Tritan Sustains"
    ],
    "owner": "Thermo Fisher Scientific Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Loop-top leakproof cap attachment."
  },
  {
    "term": "Tesla",
    "aliases": [
      "Model S",
      "Model 3",
      "Model X",
      "Model Y",
      "Cybertruck",
      "Tesla T Logo"
    ],
    "owner": "Tesla, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Stylized cross-section rotor T-emblem."
  },
  {
    "term": "Ford",
    "aliases": [
      "Mustang",
      "F-150",
      "Blue Oval",
      "Bronco"
    ],
    "owner": "Ford Motor Company",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Running horse Mustang and script Ford oval logo."
  },
  {
    "term": "Chevrolet",
    "aliases": [
      "Chevy Bowtie",
      "Corvette",
      "Crossed Flags",
      "Camaro"
    ],
    "owner": "General Motors LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Gold bowtie and crossed racing flags."
  },
  {
    "term": "Toyota",
    "aliases": [
      "TRD",
      "Toyota Ellipse Logo",
      "Land Cruiser",
      "Tacoma",
      "Tundra",
      "4Runner",
      "Supra",
      "GR Sport"
    ],
    "owner": "Toyota Motor Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Three overlapping ellipses forming a T."
  },
  {
    "term": "Honda",
    "aliases": [
      "Civic Type R",
      "Honda Wing",
      "VTEC"
    ],
    "owner": "Honda Motor Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "H-mark in rounded rectangle and motorcycle wing."
  },
  {
    "term": "Subaru",
    "aliases": [
      "Pleiades Stars",
      "STI",
      "WRX",
      "STI Pink Logo",
      "Boxer Engine",
      "Forester",
      "Outback"
    ],
    "owner": "Subaru Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Six-star cluster Pleiades constellation badge."
  },
  {
    "term": "Audi",
    "aliases": [
      "Four Rings",
      "Quattro"
    ],
    "owner": "Audi AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Four horizontally interlocking rings badge."
  },
  {
    "term": "Volkswagen",
    "aliases": [
      "VW Emblem",
      "GTI",
      "Beetle"
    ],
    "owner": "Volkswagen AG",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Stacked V and W in circle."
  },
  {
    "term": "Volvo",
    "aliases": [
      "Iron Mark",
      "Thor's Hammer Headlight"
    ],
    "owner": "Volvo Trademark Holding AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Circle with diagonal arrow pointing up-right."
  },
  {
    "term": "Canon",
    "aliases": [
      "EOS",
      "Canon Red Ring",
      "L-Series Lens"
    ],
    "owner": "Canon Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Distinctive red accent ring on premium camera lenses."
  },
  {
    "term": "Nikon",
    "aliases": [
      "Nikkor",
      "Nikon Yellow",
      "Z-Mount"
    ],
    "owner": "Nikon Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Red dynamic accent curve on camera grip."
  },
  {
    "term": "Fujifilm",
    "aliases": [
      "Instax",
      "Instax Mini",
      "Fujinon"
    ],
    "owner": "Fujifilm Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Instant film cartridge dimensions and camera body styles."
  },
  {
    "term": "Polaroid",
    "aliases": [
      "Color Spectrum",
      "Polaroid Now",
      "Instant Camera"
    ],
    "owner": "Polaroid Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Five-color rainbow spectrum bar logo."
  },
  {
    "term": "DJI",
    "aliases": [
      "Mavic",
      "Phantom",
      "Osmo",
      "Ronin",
      "Mini 4 Pro"
    ],
    "owner": "SZ DJI Technology Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Drone propeller folding arm mechanisms and gimbal designs."
  },
  {
    "term": "Insta360",
    "aliases": [
      "X3",
      "X4",
      "Flow Gimbal",
      "Invisible Selfie Stick"
    ],
    "owner": "Arashi Vision Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Dual 360-degree camera optical arrangement and algorithms."
  },
  {
    "term": "Aldo",
    "aliases": [
      "Aldo Shoes",
      "Call It Spring"
    ],
    "owner": "Aldo Group Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Footwear brand names."
  },
  {
    "term": "Steve Madden",
    "aliases": [
      "Steve Madden Shoes"
    ],
    "owner": "Steven Madden, Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Footwear and handbag branding."
  },
  {
    "term": "Sam Edelman",
    "aliases": [
      "Felicia Flat",
      "Double E Logo"
    ],
    "owner": "Caleres, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Insole script signature and hardware initials."
  },
  {
    "term": "Stuart Weitzman",
    "aliases": [
      "5050 Boot",
      "Nudist Sandal"
    ],
    "owner": "Stuart Weitzman IP, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Elastic back stretch thigh-high boot trade dress."
  },
  {
    "term": "Jimmy Choo",
    "aliases": [
      "JC Monogram",
      "Romy Pump"
    ],
    "owner": "J. Choo Limited",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Facet JC metal buckle and bridal stilettos."
  },
  {
    "term": "Manolo Blahnik",
    "aliases": [
      "Hangisi",
      "Jeweled Buckle Pump"
    ],
    "owner": "Manolo Blahnik International Limited",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Square crystal encrusted buckle on satin pointed-toe shoe trade dress."
  },
  {
    "term": "Christian Louboutin",
    "aliases": [
      "Red Sole",
      "So Kate",
      "Pigalle",
      "Louboutin Spikes"
    ],
    "owner": "Christian Louboutin",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Glossy bright red lacquered shoe outsole color trademark."
  },
  {
    "term": "Sergio Rossi",
    "aliases": [
      "sr1 Plate",
      "Godiva"
    ],
    "owner": "Sergio Rossi S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Rectangular metal plate over leather strap trade dress."
  },
  {
    "term": "Rare Beauty",
    "aliases": [
      "Selena Gomez",
      "Soft Pinch Liquid Blush",
      "Positive Light",
      "Positive Light Tinted Moisturizer",
      "Find Comfort"
    ],
    "owner": "Rare Beauty, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Sphere-topped applicator wand design."
  },
  {
    "term": "Fenty Skin",
    "aliases": [
      "Fat Water",
      "Hydra Vizor",
      "Total Cleans'r"
    ],
    "owner": "Roc Nation LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Refillable twist packaging."
  },
  {
    "term": "Tatcha",
    "aliases": [
      "The Dewy Skin Cream",
      "The Water Cream",
      "Rice Wash"
    ],
    "owner": "Tatcha LLC (Unilever)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Gold spoon resting on purple jar lid."
  },
  {
    "term": "Sunday Riley",
    "aliases": [
      "Good Genes",
      "Luna Sleeping Oil",
      "A+ High-Dose"
    ],
    "owner": "Sunday Riley Modern Skincare, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hexagonal apothecary bottle designs."
  },
  {
    "term": "Glow Recipe",
    "aliases": [
      "Watermelon Glow",
      "Dew Drops",
      "Plum Plump"
    ],
    "owner": "Glow Recipe, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Melted drip glass bottle silhouette."
  },
  {
    "term": "The Ordinary",
    "aliases": [
      "Niacinamide 10%",
      "Hyaluronic Acid 2%",
      "AHA 30% BHA 2% Peeling Solution",
      "DECIEM"
    ],
    "owner": "DECIEM Beauty Group Inc. (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Minimalist pharmaceutical dropper bottle aesthetic."
  },
  {
    "term": "Paula's Choice",
    "aliases": [
      "Skin Perfecting 2% BHA",
      "Liquid Exfoliant"
    ],
    "owner": "Paula's Choice, LLC (Unilever)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Gray cylindrical bottle with bold vertical lettering."
  },
  {
    "term": "Supergoop!",
    "aliases": [
      "Unseen Sunscreen",
      "Glow Screen",
      "Play Everyday"
    ],
    "owner": "Supergoop, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Bright yellow packaging and circular blue badge."
  },
  {
    "term": "Tower 28",
    "aliases": [
      "SOS Daily Rescue Facial Spray",
      "ShineOn Jelly Lip Gloss"
    ],
    "owner": "Tower 28 Beauty, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Retro translucent purple and pastel sunny packaging."
  },
  {
    "term": "Benefit Cosmetics",
    "aliases": [
      "Hoola Bronzer",
      "They're Real!",
      "Benetint",
      "Porefessional"
    ],
    "owner": "Benefit Cosmetics LLC (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Vintage square cardboard compacts."
  },
  {
    "term": "Urban Decay",
    "aliases": [
      "Naked Palette",
      "All Nighter Setting Spray",
      "Space Cowboy"
    ],
    "owner": "L'Oreal USA Creative, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Naked typography and dual-chamber spray nozzle."
  },
  {
    "term": "Too Faced",
    "aliases": [
      "Better Than Sex Mascara",
      "Chocolate Bar Palette",
      "Lip Injection"
    ],
    "owner": "Too Faced Cosmetics, LLC (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hourglass mascara wand profile and chocolate bar embossing."
  },
  {
    "term": "NARS",
    "aliases": [
      "Orgasm Blush",
      "Radiant Creamy Concealer",
      "Laguna Bronzer"
    ],
    "owner": "NARS Cosmetics, Inc. (Shiseido)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Matte black rubberized soft-touch compact trade dress."
  },
  {
    "term": "MAC Cosmetics",
    "aliases": [
      "Ruby Woo",
      "Velvet Teddy",
      "Studio Fix",
      "Prep + Prime"
    ],
    "owner": "Make-Up Art Cosmetics Inc. (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Bullet lipstick shape trade dress."
  },
  {
    "term": "Morphe",
    "aliases": [
      "James Charles Palette",
      "Morphe Continuous Setting Mist",
      "Morphe Brushes",
      "Continuous Setting Mist"
    ],
    "owner": "Forma Brands LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "MEDIUM",
    "description": "M-crest logo and makeup brush sets."
  },
  {
    "term": "Anastasia Beverly Hills",
    "aliases": [
      "ABH",
      "Brow Wiz",
      "Modern Renaissance",
      "Dipbrow Pomade"
    ],
    "owner": "Anastasia Beverly Hills, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Rose gold lettering and double-ended brow pencil design."
  },
  {
    "term": "Huda Beauty",
    "aliases": [
      "Easy Bake Loose Baking",
      "Empowered Palette",
      "Wishful"
    ],
    "owner": "Huda Beauty FZ-LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Lip-shaped tins and face photography packaging."
  },
  {
    "term": "K18",
    "aliases": [
      "Molecular Repair Hair Mask",
      "Biomimetic Hairscience"
    ],
    "owner": "K18 Biomimetic Hairscience",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Bioactive peptide hair mask packaging and wordmarks."
  },
  {
    "term": "Moroccanoil",
    "aliases": [
      "Argan Oil Treatment",
      "Turquoise Blue Bottle"
    ],
    "owner": "Moroccanoil Israel Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Turquoise packaging and amber glass bottle with vertical orange M."
  },
  {
    "term": "Ouai",
    "aliases": [
      "Wave Spray",
      "Scalp & Body Scrub",
      "Jen Atkin"
    ],
    "owner": "Ouai Haircare (P&G)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Square transparent minimalist typography bottles."
  },
  {
    "term": "Briogeo",
    "aliases": [
      "Don't Despair, Repair!",
      "Scalp Revival"
    ],
    "owner": "Briogeo Hair Care LLC (Wella)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Pastel wave graphic on jar tubes."
  },
  {
    "term": "Gisou",
    "aliases": [
      "Honey Infused Hair Oil",
      "Negin Mirsalehi"
    ],
    "owner": "Gisou B.V.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Honeycomb hexagon graphics and dropper silhouette."
  },
  {
    "term": "Sonos",
    "aliases": [
      "Sonos One",
      "Sonos Move",
      "Sonos Arc",
      "Sonos Roam"
    ],
    "owner": "Sonos, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Multi-room audio mesh speaker grille designs."
  },
  {
    "term": "JBL",
    "aliases": [
      "JBL Flip",
      "JBL Charge",
      "JBL Clip",
      "JBL PartyBox",
      "JBL Boombox",
      "JBL Go",
      "JBL Quantum",
      "JBL Reflect"
    ],
    "owner": "Harman International Industries, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Orange exclamation mark logo and cylindrical rugged speaker form."
  },
  {
    "term": "Marshall",
    "aliases": [
      "Marshall Kilburn",
      "Marshall Stanmore",
      "Marshall Emberton",
      "Major IV"
    ],
    "owner": "Marshall Group AB",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Vintage vinyl amplifier tolex covering and script brass Marshall logo."
  },
  {
    "term": "Logitech",
    "aliases": [
      "Logitech G",
      "MX Master",
      "G502",
      "G Pro X Superlight"
    ],
    "owner": "Logitech Europe S.A.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Ergonomic thumb rest silhouette and G-emblem."
  },
  {
    "term": "Razer",
    "aliases": [
      "Razer Chroma",
      "DeathAdder",
      "BlackWidow",
      "Kraken",
      "Blade"
    ],
    "owner": "Razer (Asia-Pacific) Pte. Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Triple-headed snake green emblem."
  },
  {
    "term": "Corsair",
    "aliases": [
      "Vengeance",
      "K70",
      "Scimitar",
      "Corsair Sails"
    ],
    "owner": "Corsair Memory, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Three sailing ship sails logo."
  },
  {
    "term": "SteelSeries",
    "aliases": [
      "Arctis Nova",
      "Apex Pro",
      "Aerox"
    ],
    "owner": "SteelSeries ApS",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Concentric circle target logo and ski goggle headband."
  },
  {
    "term": "HyperX",
    "aliases": [
      "Cloud II",
      "Cloud Alpha",
      "QuadCast"
    ],
    "owner": "HP Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Red aluminum fork headphone headband design."
  },
  {
    "term": "Elgato",
    "aliases": [
      "Stream Deck",
      "Cam Link",
      "Wave:3",
      "Key Light"
    ],
    "owner": "Corsair Memory, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "LCD key controller grid layout utility patent."
  },
  {
    "term": "Oculus",
    "aliases": [
      "Meta Quest",
      "Quest 2",
      "Quest 3",
      "Touch Controller"
    ],
    "owner": "Meta Platforms, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "VR headset facial interface and halo ring tracking."
  },
  {
    "term": "Ringke",
    "aliases": [
      "Fusion-X",
      "Onyx",
      "Air-S"
    ],
    "owner": "Rearth, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Geometric bumper corner protection designs."
  },
  {
    "term": "UAG",
    "aliases": [
      "Urban Armor Gear",
      "Monarch",
      "Plasma Series"
    ],
    "owner": "Urban Armor Gear, LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Hexagonal screw accents and industrial exoskeleton case back."
  },
  {
    "term": "Casetify",
    "aliases": [
      "Impact Case",
      "Camera Ring Logo",
      "Bounce Case"
    ],
    "owner": "Casetagram Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Black camera border featuring two-tone CASETiFY wordmark."
  },
  {
    "term": "Pitaka",
    "aliases": [
      "MagEZ",
      "Aramid Fiber Case",
      "Air Omni"
    ],
    "owner": "Shenzhen Lingyi Innovation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Diagonal twill aramid carbon weave pattern."
  },
  {
    "term": "Peak Design",
    "aliases": [
      "Everyday Backpack",
      "Capture Clip",
      "Anchor Links",
      "Everyday Sling",
      "Slide Strap"
    ],
    "owner": "Peak Design",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Anchor link quick-disconnect cord and MagSafe slimlink connector."
  },
  {
    "term": "Hot Toys",
    "aliases": [
      "MMS Masterpiece",
      "1/6 Scale Figure"
    ],
    "owner": "Hot Toys Limited",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "High-end collectible action figure lines."
  },
  {
    "term": "Good Smile Company",
    "aliases": [
      "Nendoroid",
      "Figma Figure",
      "Pop Up Parade"
    ],
    "owner": "Good Smile Company, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Chibi swappable facial plate Nendoroid figure design."
  },
  {
    "term": "Kotobukiya",
    "aliases": [
      "Bishoujo",
      "Frame Arms Girl",
      "Megami Device"
    ],
    "owner": "Kotobukiya Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Anime scale figure kit designs."
  },
  {
    "term": "Square Enix",
    "aliases": [
      "Final Fantasy",
      "Kingdom Hearts",
      "Cloud Strife",
      "Buster Sword",
      "Keyblade",
      "Sephiroth",
      "Chocobo",
      "Moogle"
    ],
    "owner": "Square Enix Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Buster sword shape, Keyblade design, and iconic RPG characters."
  },
  {
    "term": "Capcom",
    "aliases": [
      "Street Fighter",
      "Ryu",
      "Chun-Li",
      "Hadouken",
      "Resident Evil",
      "Umbrella Corporation",
      "Monster Hunter"
    ],
    "owner": "Capcom Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Umbrella octagonal red/white logo and fight character designs."
  },
  {
    "term": "Konami",
    "aliases": [
      "Yu-Gi-Oh!",
      "Dark Magician",
      "Blue-Eyes White Dragon",
      "Millennium Puzzle",
      "Metal Gear Solid"
    ],
    "owner": "Konami Digital Entertainment Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Millennium puzzle inverted pyramid and card game back design."
  },
  {
    "term": "SEGA",
    "aliases": [
      "Yakuza",
      "Like a Dragon",
      "Persona",
      "Shin Megami Tensei",
      "Morgana"
    ],
    "owner": "Sega Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Game crests and character assets."
  },
  {
    "term": "Bandai Namco",
    "aliases": [
      "Pac-Man",
      "Tekken",
      "Dark Souls",
      "Elden Ring",
      "Bonfire",
      "Talisman"
    ],
    "owner": "Bandai Namco Entertainment Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Pac-man pizza slice silhouette and soulsborne motifs."
  },
  {
    "term": "Breville",
    "aliases": [
      "Barista Express",
      "Smart Oven",
      "Bambino"
    ],
    "owner": "Breville USA, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Espresso machine pressure gauge and dial design."
  },
  {
    "term": "DeLonghi",
    "aliases": [
      "De'Longhi",
      "Magnifica",
      "Dedica"
    ],
    "owner": "De'Longhi Appliances S.r.l.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Compact espresso machine trade dress."
  },
  {
    "term": "Nespresso",
    "aliases": [
      "Vertuo",
      "OriginalLine",
      "Nespresso Pods",
      "Aeroccino"
    ],
    "owner": "Société des Produits Nestlé S.A.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Dome and fluted coffee capsule shapes and piercing patents."
  },
  {
    "term": "SodaStream",
    "aliases": [
      "Terra",
      "Art",
      "SodaStream Bottle",
      "CO2 Cylinder"
    ],
    "owner": "SodaStream Industries Ltd. (PepsiCo)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Quick connect carbonation cylinder valve patents."
  },
  {
    "term": "KitchenAid",
    "aliases": [
      "Artisan Stand Mixer",
      "Tilt-Head Mixer",
      "KitchenAid Beater"
    ],
    "owner": "Whirlpool Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Bullet-shaped motor housing mixer 3D trade dress."
  },
  {
    "term": "Vitamix",
    "aliases": [
      "Explorian",
      "Ascent Series",
      "Vitamix Tamper",
      "Aer Disc"
    ],
    "owner": "Vita-Mix Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Fluted blender container geometry and blade assembly."
  },
  {
    "term": "Smeg",
    "aliases": [
      "50s Retro Style",
      "FAB28 Refrigerator",
      "Smeg Kettle"
    ],
    "owner": "Smeg S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Rounded 1950s curved chrome handle retro appliance trade dress."
  },
  {
    "term": "Le Creuset",
    "aliases": [
      "Enameled Cast Iron",
      "Dutch Oven",
      "Volcanic Orange",
      "Cerise"
    ],
    "owner": "Le Creuset SAS",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Three concentric ring lid design and gradient vitreous enamel."
  },
  {
    "term": "Staub",
    "aliases": [
      "Cocotte",
      "Chistera Drop Structure",
      "Cast Iron Staub"
    ],
    "owner": "Zwilling J.A. Henckels AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Spiked dimple self-basting lid patent and brass rooster knobs."
  },
  {
    "term": "Zwilling J.A. Henckels",
    "aliases": [
      "Twin Fin",
      "Four Star",
      "Zwilling Twins Logo"
    ],
    "owner": "Zwilling J.A. Henckels AG",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Twin stick figure symbol in square."
  },
  {
    "term": "Wusthof",
    "aliases": [
      "Wüsthof",
      "Trident Logo",
      "Classic Ikon"
    ],
    "owner": "Wüsthof GmbH",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Circle enclosing trident symbol."
  },
  {
    "term": "Shun",
    "aliases": [
      "Damascus Pattern",
      "Classic Chef Knife",
      "KAI Shun"
    ],
    "owner": "Kai Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Rippled composite Damascus steel blade layering."
  },
  {
    "term": "Global Knives",
    "aliases": [
      "Yoshikin",
      "Dimpled Handle",
      "Cromova 18"
    ],
    "owner": "Yoshida Metal Industry Co., Ltd.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Black dotted indented grip pattern on stainless handle."
  },
  {
    "term": "OXO",
    "aliases": [
      "Good Grips",
      "OXO Pop Container",
      "OXO Peeler"
    ],
    "owner": "Helen of Troy Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Thick ribbed oval santoprene rubber grip handle."
  },
  {
    "term": "Brabantia",
    "aliases": [
      "Touch Bin",
      "Bo Waste Bin"
    ],
    "owner": "Brabantia Nederland B.V.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Soft-touch lid opening mechanism."
  },
  {
    "term": "Joseph Joseph",
    "aliases": [
      "Index Chopping Board",
      "Nest 9 Plus",
      "Elevate Utensils"
    ],
    "owner": "Joseph Joseph Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Color-coded tabbed cutting board set stand patent."
  },
  {
    "term": "Bialetti",
    "aliases": [
      "Moka Express",
      "Octagonal Espresso Maker",
      "Little Man with Mustache"
    ],
    "owner": "Bialetti Industrie S.p.A.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Eight-sided faceted aluminum body and mustache mascot trade dress."
  },
  {
    "term": "Chemex",
    "aliases": [
      "Hourglass Coffeemaker",
      "Wood Collar Coffee"
    ],
    "owner": "Chemex Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Hourglass glass flask with wooden collar and leather rawhide tie."
  },
  {
    "term": "AeroPress",
    "aliases": [
      "AeroPress Go",
      "AeroPress XL",
      "Coffee Press Plunger"
    ],
    "owner": "AeroPress, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Cylindrical manual pneumatic coffee plunger patent."
  },
  {
    "term": "Gentle Monster",
    "aliases": [
      "South Side",
      "Her",
      "Frida",
      "GM Sunglasses"
    ],
    "owner": "IICOMBINED Co., Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Two vertical metal bars on sunglass temple."
  },
  {
    "term": "Mykita",
    "aliases": [
      "No-Screw Hinge",
      "Mykita Lite"
    ],
    "owner": "Mykita GmbH",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Screwless folded sheet metal hinge design."
  },
  {
    "term": "Lindberg",
    "aliases": [
      "Air Titanium",
      "Rimless Frame Lindberg",
      "Horn Titanium"
    ],
    "owner": "Lindberg A/S (Kering)",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Screwless titanium spiral wire hinge patent."
  },
  {
    "term": "Dita",
    "aliases": [
      "Grandmaster",
      "Mach-One",
      "Flight.006"
    ],
    "owner": "Dita Eyewear",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hexagonal screw accents on brow bar."
  },
  {
    "term": "Oliver Peoples",
    "aliases": [
      "Gregory Peck",
      "O'Malley",
      "Finley"
    ],
    "owner": "Luxottica Group S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Filigreed custom metal core wire in vintage acetate."
  },
  {
    "term": "Moscot",
    "aliases": [
      "Lemtosh",
      "Miltzen",
      "Dahven"
    ],
    "owner": "Moscot, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Keyhole bridge round acetate frame and diamond rivets."
  },
  {
    "term": "Silhouette",
    "aliases": [
      "Titan Minimal Art",
      "Rimless Silhouette"
    ],
    "owner": "Silhouette International Schmied AG",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Hingeless screwless ultra-light rimless eyewear."
  },
  {
    "term": "TAG Heuer",
    "aliases": [
      "Carrera",
      "Monaco Square Watch",
      "Aquaracer"
    ],
    "owner": "TAG Heuer Branch of LVMH Swiss",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Shield emblem and square-cased Monaco chronograph."
  },
  {
    "term": "Breitling",
    "aliases": [
      "Navitimer",
      "Slide Rule Bezel",
      "Chronomat",
      "Winged B"
    ],
    "owner": "Breitling SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Circular slide rule pilot bezel."
  },
  {
    "term": "IWC Schaffhausen",
    "aliases": [
      "Big Pilot",
      "Portugieser",
      "Portofino"
    ],
    "owner": "IWC Schaffhausen (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Onion crown pilot dial layout."
  },
  {
    "term": "Panerai",
    "aliases": [
      "Luminor",
      "Crown Guard Lever",
      "Radiomir",
      "Sandwich Dial"
    ],
    "owner": "Officine Panerai (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Cushion case and crescent crown-protecting locking lever bridge trade dress."
  },
  {
    "term": "Hublot",
    "aliases": [
      "Big Bang",
      "Classic Fusion",
      "H-Shaped Screws"
    ],
    "owner": "Hublot SA (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Porthole bezel secured by 6 H-shaped titanium screws."
  },
  {
    "term": "Tissot",
    "aliases": [
      "PRX",
      "Powermatic 80",
      "Seastar"
    ],
    "owner": "Tissot SA (Swatch Group)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Integrated flat barrel tonneau case bracelet."
  },
  {
    "term": "Casio",
    "aliases": [
      "G-Shock",
      "Baby-G",
      "Edifice",
      "G-Shock 2100",
      "Casioak",
      "DW-5600"
    ],
    "owner": "Casio Computer Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Octagonal bezel resin shock-resistant watch housing."
  },
  {
    "term": "Seiko",
    "aliases": [
      "Seiko 5",
      "Prospex",
      "Presage",
      "Seiko Diver"
    ],
    "owner": "Seiko Group Corporation",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Wave tsunami engraved caseback and 4 o'clock crown position."
  },
  {
    "term": "Citizen",
    "aliases": [
      "Eco-Drive",
      "Promaster",
      "Tsuyosa"
    ],
    "owner": "Citizen Watch Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Light-powered quartz watch dial."
  },
  {
    "term": "Fossil",
    "aliases": [
      "Fossil Smartwatch",
      "Fossil Watch",
      "Tin Can Box"
    ],
    "owner": "Fossil Group, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Illustrated collector tin packaging."
  },
  {
    "term": "Daniel Wellington",
    "aliases": [
      "DW Watch",
      "NATO Strap DW",
      "Classic Petite"
    ],
    "owner": "Daniel Wellington AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Ultra-thin round dial with reversed 'D' and 'W' logo."
  },
  {
    "term": "Clarks",
    "aliases": [
      "Desert Boot",
      "Wallabee",
      "Crepe Sole Clarks"
    ],
    "owner": "C&J Clark International Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Natural plantation crepe rubber sole and moccasin construction."
  },
  {
    "term": "Timberland Pro",
    "aliases": [
      "Steel Toe Boot",
      "Anti-Fatigue"
    ],
    "owner": "TBL Licensing LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Heavy-duty industrial workwear."
  },
  {
    "term": "Red Wing",
    "aliases": [
      "Iron Ranger",
      "Classic Moc",
      "Red Wing Boots"
    ],
    "owner": "Red Wing Shoe Company, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Goodyear welted cap toe and wing logo."
  },
  {
    "term": "Blundstone",
    "aliases": [
      "500 Series",
      "Chelsea Boot Blundstone",
      "Pull Tabs"
    ],
    "owner": "Blundstone Australia Pty. Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Elastic side gusset and dual woven pull-tags."
  },
  {
    "term": "Danner",
    "aliases": [
      "Mountain Light",
      "Stitchdown Construction"
    ],
    "owner": "Danner, Inc. (LaCrosse)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "D-ring lacing eyelets and Vibram Kletterlift outsole."
  },
  {
    "term": "Allbirds",
    "aliases": [
      "Wool Runner",
      "Tree Dasher",
      "Sugar Zurek"
    ],
    "owner": "Allbirds, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Seamless merino wool felt knit upper."
  },
  {
    "term": "Veja",
    "aliases": [
      "Veja V Logo",
      "Campo",
      "Esplar",
      "V-10"
    ],
    "owner": "Veja Fair Trade SARL",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Contrasting 'V' letter stitched across leather sides."
  },
  {
    "term": "Superga",
    "aliases": [
      "2750 Cotu Classic"
    ],
    "owner": "BasicNet S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Vulcanized rubber sole canvas sneaker."
  },
  {
    "term": "Keds",
    "aliases": [
      "Champion Canvas",
      "Blue Rectangle Label"
    ],
    "owner": "Wolverine World Wide / Designer Brands",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Blue rubber rectangle heel badge."
  },
  {
    "term": "Toms",
    "aliases": [
      "Alpargata",
      "One for One",
      "Toms Slip On"
    ],
    "owner": "TOMS Shoes, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "V-shaped elastic gore and stitched toe seam."
  },
  {
    "term": "Sperry",
    "aliases": [
      "Top-Sider",
      "Boat Shoe Sperry",
      "Razor-Cut Wave-Siping"
    ],
    "owner": "Sperry Top-Sider LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Razor-cut herringbone wave sole tread for wet deck grip."
  },
  {
    "term": "Away",
    "aliases": [
      "The Bigger Carry-On",
      "Away Luggage",
      "Ejectable Battery"
    ],
    "owner": "JRSK, Inc. (Away)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Horizontal molded ribs polycarbonate suitcase with built-in compression pad."
  },
  {
    "term": "Monos",
    "aliases": [
      "Monos Carry-On",
      "Compressible Packing Cubes"
    ],
    "owner": "Monos Travel Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Matte aerospace polycarbonate luggage shell."
  },
  {
    "term": "Beis",
    "aliases": [
      "The Weekender",
      "Shay Mitchell",
      "Bottom Shoe Compartment"
    ],
    "owner": "BEIS LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Structured canvas weekender with zippered hard base."
  },
  {
    "term": "Dagne Dover",
    "aliases": [
      "Landon Carryall",
      "Dakota Backpack",
      "Neoprene Bag",
      "Ace Water Resistant Fanny Pack"
    ],
    "owner": "Dagne Dover, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Water-resistant performance air-mesh neoprene tote bags."
  },
  {
    "term": "Bellroy",
    "aliases": [
      "Slim Sleeve",
      "Hide & Seek",
      "Transit Backpack",
      "Owl Logo",
      "Apex Passport Cover",
      "Sling Mini"
    ],
    "owner": "Bellroy Pty Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Naked debossed owl emblem and pull-tab card storage."
  },
  {
    "term": "Fender",
    "aliases": [
      "Stratocaster",
      "Telecaster",
      "Precision Bass",
      "Jazzmaster",
      "Fender Headstock"
    ],
    "owner": "Fender Musical Instruments Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Asymmetric guitar body curves and headstock profile trademarks."
  },
  {
    "term": "Gibson",
    "aliases": [
      "Les Paul",
      "SG",
      "Flying V",
      "Explorer",
      "Open Book Headstock"
    ],
    "owner": "Gibson Brands, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Les Paul single-cut body shape, bell truss rod cover, and book headstock."
  },
  {
    "term": "Ibanez",
    "aliases": [
      "JEM",
      "RG Series",
      "Steve Vai Handle",
      "Tube Screamer"
    ],
    "owner": "Hoshino Gakki Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Monkey grip handle cutout and green overdrive stompbox."
  },
  {
    "term": "Martin Guitar",
    "aliases": [
      "D-28",
      "Dreadnought",
      "C.F. Martin"
    ],
    "owner": "C.F. Martin & Co., Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Square solid headstock and herringbone purfling."
  },
  {
    "term": "Taylor Guitars",
    "aliases": [
      "Grand Auditorium",
      "Taylor Expression System"
    ],
    "owner": "Taylor-Listug, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Symmetrical acoustic headstock and bridge pin curves."
  },
  {
    "term": "Yamaha",
    "aliases": [
      "Tuning Forks Logo",
      "Clavinova",
      "Pacificia"
    ],
    "owner": "Yamaha Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Three crossed interlocking tuning forks circle badge."
  },
  {
    "term": "Roland",
    "aliases": [
      "TR-808",
      "TR-909",
      "TB-303",
      "Space Echo"
    ],
    "owner": "Roland Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Multi-colored step sequencer button layout."
  },
  {
    "term": "Chainsaw Man",
    "aliases": [
      "Denji",
      "Pochita",
      "Makima",
      "Power",
      "Aki Hayakawa",
      "电锯人",
      "啵奇塔",
      "玛奇玛"
    ],
    "owner": "Tatsuki Fujimoto / Shueisha / MAPPA",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Orange dog with chainsaw head and devil hunter uniforms."
  },
  {
    "term": "Spy x Family",
    "aliases": [
      "Anya Forger",
      "Loid Forger",
      "Yor Forger",
      "Bond Forger",
      "间谍过家家",
      "阿尼亚"
    ],
    "owner": "Tatsuya Endo / Shueisha / WIT STUDIO / CloverWorks",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Anya smug face expression and Eden Academy uniform."
  },
  {
    "term": "Bleach",
    "aliases": [
      "Ichigo Kurosaki",
      "Zangetsu",
      "Soul Reaper",
      "Gotei 13",
      "Hollow Mask",
      "死神",
      "黑崎一护"
    ],
    "owner": "Tite Kubo / Shueisha / TV Tokyo",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Zanpakuto swords, black shihakusho robes, and skull hollow masks."
  },
  {
    "term": "Hunter x Hunter",
    "aliases": [
      "Gon Freecss",
      "Killua Zoldyck",
      "Kurapika",
      "Hisoka",
      "Phantom Brigade",
      "全职猎人",
      "奇犽",
      "西索"
    ],
    "owner": "Yoshihiro Togashi / Shueisha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Twelve-legged spider tattoo and green fishing rod/uniform."
  },
  {
    "term": "JoJo's Bizarre Adventure",
    "aliases": [
      "Jojo",
      "Jotaro Kujo",
      "Star Platinum",
      "Dio Brando",
      "Giorno Giovanna",
      "Golden Wind",
      "JOJO的奇妙冒险",
      "承太郎",
      "迪奥"
    ],
    "owner": "Hirohiko Araki / Shueisha / David Production",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "G-heart motifs, menacing katakana Japanese sound effects, and iconic poses."
  },
  {
    "term": "Tokyo Revengers",
    "aliases": [
      "Manjiro Sano",
      "Mikey",
      "Draken",
      "Tokyo Manji Gang",
      "Toman",
      "东京复仇者"
    ],
    "owner": "Ken Wakui / Kodansha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Black motorcycle gang jacket with Japanese kanji embroidery."
  },
  {
    "term": "Death Note",
    "aliases": [
      "Light Yagami",
      "Ryuk",
      "L Lawliet",
      "Misa Amane",
      "Shinigami",
      "死亡笔记"
    ],
    "owner": "Tsugumi Ohba / Takeshi Obata / Shueisha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Black notebook with gothic English font and apple-eating Shinigami."
  },
  {
    "term": "Neon Genesis Evangelion",
    "aliases": [
      "Evangelion",
      "EVA-01",
      "NERV Logo",
      "Shinji Ikari",
      "Asuka Langley",
      "Rei Ayanami",
      "新世纪福音战士",
      "初号机"
    ],
    "owner": "khara, inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "NERV half-leaf logo, purple/green mecha colorway, and plugsuit designs."
  },
  {
    "term": "Sailor Moon",
    "aliases": [
      "Sailor Senshi",
      "Usagi Tsukino",
      "Tuxedo Mask",
      "Moon Stick",
      "Luna the Cat",
      "Artemis",
      "美少女战士",
      "月野兔"
    ],
    "owner": "Naoko Takeuchi / Toei Animation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Sailor collar costumes, crescent moon wand, and celestial emblems."
  },
  {
    "term": "Berserk",
    "aliases": [
      "Guts",
      "Brand of Sacrifice",
      "Dragonslayer Sword",
      "Griffith",
      "剑风传奇",
      "烙印勇士"
    ],
    "owner": "Kentaro Miura / Hakusensha",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Brand of Sacrifice rune symbol and massive iron slab greatsword."
  },
  {
    "term": "Dark Souls",
    "aliases": [
      "Praise the Sun",
      "Solaire of Astora",
      "Bonfire Lit",
      "Darksign",
      "黑暗之魂",
      "赞美太阳"
    ],
    "owner": "FromSoftware, Inc. / Bandai Namco",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Smiling sun knight chest tabard and coiled sword bonfire."
  },
  {
    "term": "Elden Ring",
    "aliases": [
      "Malenia",
      "Blade of Miquella",
      "Ranni the Witch",
      "Erdtree",
      "Tarnished",
      "艾尔登法环",
      "玛莲妮亚"
    ],
    "owner": "FromSoftware, Inc. / Bandai Namco",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Winged gold Valkyrie helmet, four-armed blue witch doll, and great runes."
  },
  {
    "term": "Bloodborne",
    "aliases": [
      "Hunter's Mark",
      "Saw Cleaver",
      "Lady Maria",
      "Yharnam",
      "血源诅咒"
    ],
    "owner": "Sony Interactive Entertainment Inc. / FromSoftware",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Tricorne hunter hat and rune mark silhouette."
  },
  {
    "term": "God of War",
    "aliases": [
      "Kratos",
      "Leviathan Axe",
      "Blades of Chaos",
      "Atreus",
      "战神",
      "奎托斯"
    ],
    "owner": "Sony Interactive Entertainment LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Red facial tribal tattoo and chained curved blade weapons."
  },
  {
    "term": "The Last of Us",
    "aliases": [
      "Firefly Logo",
      "Ellie Tattoo",
      "Clicker",
      "Joel Miller",
      "最后生还者"
    ],
    "owner": "Sony Interactive Entertainment LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Firefly insect stencil spray-paint logo and moth/fern forearm tattoo."
  },
  {
    "term": "Halo",
    "aliases": [
      "Master Chief",
      "Cortana",
      "Energy Sword",
      "UNSC Logo",
      "光环",
      "士官长"
    ],
    "owner": "Microsoft Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Green Spartan armor with gold reflective visor and twin-plasma energy sword."
  },
  {
    "term": "Fallout",
    "aliases": [
      "Vault Boy",
      "Vault-Tec",
      "Nuka-Cola",
      "Pip-Boy",
      "Brotherhood of Steel",
      "辐射",
      "避难所小子"
    ],
    "owner": "Bethesda Softworks LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Blonde winking boy with thumbs up in blue/yellow jumpsuit."
  },
  {
    "term": "Skyrim",
    "aliases": [
      "The Elder Scrolls",
      "Dovahkiin",
      "Dragonborn",
      "Imperial Dragon Emblem",
      "上古卷轴",
      "天际"
    ],
    "owner": "Bethesda Softworks LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Segmented Imperial dragon crest symbol and horned iron helmet."
  },
  {
    "term": "Doom",
    "aliases": [
      "Doom Slayer",
      "Praetor Suit",
      "BFG 9000",
      "Mark of the Slayer",
      "毁灭战士"
    ],
    "owner": "id Software LLC (Bethesda)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Red crucible blade glyph emblem."
  },
  {
    "term": "Assassin's Creed",
    "aliases": [
      "Hidden Blade",
      "Abstergo",
      "Eagle Skull Crest",
      "Ezio Auditore",
      "刺客信条"
    ],
    "owner": "Ubisoft Entertainment",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Symmetrical triangular eagle skull crest logo and hooded cowl."
  },
  {
    "term": "Grip Strip",
    "aliases": [
      "Cabinet Lock Grip",
      "Anti Slip Grip Pad"
    ],
    "owner": "IdeaVillage Products Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Reusable suction polymer mounting pad."
  },
  {
    "term": "Copper Fit",
    "aliases": [
      "Copper Fit Knee Sleeve",
      "Rapid Relief",
      "Copper Infused"
    ],
    "owner": "IdeaVillage Products Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Copper ion infused compression sleeve textiles."
  },
  {
    "term": "Finishing Touch",
    "aliases": [
      "Flawless Facial Hair Remover",
      "Flawless Brows",
      "Flawless Legs"
    ],
    "owner": "Church & Dwight Co., Inc. (IdeaVillage)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "18-karat gold-plated circular spinning electric shaver head trade dress."
  },
  {
    "term": "Egg Sitter",
    "aliases": [
      "Gel Cushion Egg Sitter",
      "Honeycomb Cushion"
    ],
    "owner": "Ontel Products Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Dual honeycomb elastomer pressure-relieving seat pad patent."
  },
  {
    "term": "Star Shower",
    "aliases": [
      "Laser Lights Motion",
      "Star Shower Garden"
    ],
    "owner": "TeleBrands Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Holographic outdoor festive landscape laser projector housing."
  },
  {
    "term": "Pocket Hose",
    "aliases": [
      "Silver Bullet",
      "Brass Bullet",
      "Expanding Garden Hose"
    ],
    "owner": "TeleBrands Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Expandable accordion outer fabric water hose utility patent."
  },
  {
    "term": "Red Copper",
    "aliases": [
      "Red Copper Pan",
      "Cerami-Tech Non-Stick",
      "Square Pan"
    ],
    "owner": "TeleBrands Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Copper-infused ceramic cookware surface trade dress."
  },
  {
    "term": "Bacon Bowl",
    "aliases": [
      "Perfect Bacon Bowl",
      "Bacon Mold"
    ],
    "owner": "TeleBrands Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Triangular notched bacon shaping mold."
  },
  {
    "term": "Ped Egg",
    "aliases": [
      "Foot File Ped Egg",
      "Callus Remover"
    ],
    "owner": "TeleBrands Corp.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Egg shaped plastic foot skin planer container."
  },
  {
    "term": "Glow Bowl",
    "aliases": [
      "Motion Activated Toilet Light",
      "Toilet Night Light"
    ],
    "owner": "Glowbowl LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Flexible arm bowl-hanging LED night light patent."
  },
  {
    "term": "Mopar",
    "aliases": [
      "Mopar Performance",
      "Omega M Logo",
      "Hemi"
    ],
    "owner": "FCA US LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Segmented blue 'M' block logo and Hemi engine trademarks."
  },
  {
    "term": "Shelby",
    "aliases": [
      "Cobra Snake Logo",
      "Shelby GT500",
      "Super Snake"
    ],
    "owner": "Carroll Shelby Licensing, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Coiled striking cobra snake emblem and racing dual stripes."
  },
  {
    "term": "Brembo",
    "aliases": [
      "Red Brake Caliper",
      "Brembo Racing"
    ],
    "owner": "Brembo S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "B-letter containing circular brake disc emblem."
  },
  {
    "term": "Sparco",
    "aliases": [
      "Sparco Racing Seats",
      "Sparco Harness"
    ],
    "owner": "Sparco S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Curved italic racing typography."
  },
  {
    "term": "Recaro",
    "aliases": [
      "Recaro Bucket Seat",
      "Recaro Ergonomics"
    ],
    "owner": "Recaro Holding GmbH",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Integrated headrest side bolster racing seat profile."
  },
  {
    "term": "HKS",
    "aliases": [
      "HKS Turbo",
      "Hi-Power Exhaust"
    ],
    "owner": "HKS Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Japanese aftermarket tuning brand logos."
  },
  {
    "term": "Aspirin",
    "aliases": [
      "Bayer Aspirin"
    ],
    "owner": "Bayer AG",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Trademark in Canada, Mexico and European countries."
  },
  {
    "term": "Cellophane",
    "aliases": [
      "Cellophane Film",
      "Cellophane Wrap"
    ],
    "owner": "Innovia Films",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Registered trademark in many nations."
  },
  {
    "term": "Escalator",
    "aliases": [
      "Otis Escalator"
    ],
    "owner": "Otis Elevator Company",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Historic elevator trade name."
  },
  {
    "term": "Kerosene",
    "aliases": [
      "Abraham Gesner Kerosene"
    ],
    "owner": "Abraham Gesner",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Historic trade term."
  },
  {
    "term": "Laundromat",
    "aliases": [
      "Coin Laundry Laundromat"
    ],
    "owner": "Westinghouse Electric Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Trademark for coin-operated wash laundry."
  },
  {
    "term": "Linoleum",
    "aliases": [
      "Linoleum Flooring"
    ],
    "owner": "Frederick Walton",
    "category": "Utility Patent",
    "lawsuitRisk": "MEDIUM",
    "description": "Historically protected floor covering."
  },
  {
    "term": "Teleprompter",
    "aliases": [
      "TelePrompTer"
    ],
    "owner": "TelePrompTer Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Electronic speech prompting display brand."
  },
  {
    "term": "Videotape",
    "aliases": [
      "Ampex Videotape"
    ],
    "owner": "Ampex Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Magnetic recording tape."
  },
  {
    "term": "Yo-Yo",
    "aliases": [
      "Duncan Yo-Yo",
      "Duncan Imperial"
    ],
    "owner": "Duncan Toys Company",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Trademark in Canada and UK."
  },
  {
    "term": "Zamboni",
    "aliases": [
      "Ice Resurfacer Zamboni"
    ],
    "owner": "Frank J. Zamboni & Co., Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Ice resurfacing machine registered trademark."
  },
  {
    "term": "App Store",
    "aliases": [
      "Apple App Store"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Digital application distribution marketplace."
  },
  {
    "term": "Retina Display",
    "aliases": [
      "Retina Screen"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "High pixel density screen trademark."
  },
  {
    "term": "FaceTime",
    "aliases": [
      "Face Time Video"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Video calling service and software."
  },
  {
    "term": "Touch ID",
    "aliases": [
      "Fingerprint Touch ID"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Biometric fingerprint authentication mark."
  },
  {
    "term": "Face ID",
    "aliases": [
      "TrueDepth Face ID"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Facial recognition authentication mark."
  },
  {
    "term": "Live Photos",
    "aliases": [
      "Live Photo"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Animated capture photography mark."
  },
  {
    "term": "Dynamic Island",
    "aliases": [
      "Interactive Dynamic Island"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Pill-shaped pill cutout display interface."
  },
  {
    "term": "Siri",
    "aliases": [
      "Hey Siri"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Intelligent voice assistant."
  },
  {
    "term": "Time Machine",
    "aliases": [
      "Apple Time Machine Backup"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Automated incremental backup system."
  },
  {
    "term": "FireWire",
    "aliases": [
      "IEEE 1394 FireWire"
    ],
    "owner": "Apple Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "High-speed serial data bus interface."
  },
  {
    "term": "Thunderbolt",
    "aliases": [
      "Thunderbolt 3",
      "Thunderbolt 4",
      "Thunderbolt 5"
    ],
    "owner": "Intel Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "High-speed peripheral bus protocol."
  },
  {
    "term": "Bluetooth",
    "aliases": [
      "Bluetooth Smart",
      "Bluetooth LE"
    ],
    "owner": "Bluetooth SIG, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Short-range wireless communication standard."
  },
  {
    "term": "Wi-Fi",
    "aliases": [
      "WiFi",
      "Wi-Fi Certified"
    ],
    "owner": "Wi-Fi Alliance",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Wireless local area network certification trademark."
  },
  {
    "term": "USB-C",
    "aliases": [
      "Type-C",
      "USB Type-C"
    ],
    "owner": "USB Implementers Forum",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Universal reversible serial bus connector standard."
  },
  {
    "term": "HDMI",
    "aliases": [
      "HDMI 2.1",
      "High-Definition Multimedia Interface"
    ],
    "owner": "HDMI Licensing Administrator, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Digital audio/video transmission interface."
  },
  {
    "term": "Dolby",
    "aliases": [
      "Dolby Atmos",
      "Dolby Vision",
      "Dolby Digital"
    ],
    "owner": "Dolby Laboratories Licensing Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Audio compression and HDR imaging standards."
  },
  {
    "term": "IMAX",
    "aliases": [
      "IMAX Theater",
      "IMAX Enhanced"
    ],
    "owner": "IMAX Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Large format cinema projection and sound."
  },
  {
    "term": "Walkman",
    "aliases": [
      "Sony Walkman"
    ],
    "owner": "Sony Group Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Portable audio player trademark."
  },
  {
    "term": "Discman",
    "aliases": [
      "Sony Discman"
    ],
    "owner": "Sony Group Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Portable CD player trademark."
  },
  {
    "term": "Memory Stick",
    "aliases": [
      "Sony Memory Stick PRO Duo"
    ],
    "owner": "Sony Group Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Flash memory card format."
  },
  {
    "term": "South Park",
    "aliases": [
      "Eric Cartman",
      "Stan Marsh",
      "Kyle Broflovski",
      "Kenny McCormick",
      "Butters Stotch"
    ],
    "owner": "Comedy Partners",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Cutout animation characters."
  },
  {
    "term": "Rick and Morty",
    "aliases": [
      "Rick Sanchez",
      "Morty Smith",
      "Pickle Rick",
      "Mr. Meeseeks",
      "Portal Gun"
    ],
    "owner": "Cartoon Network, Inc. (Adult Swim)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Pickle Rick plush, portal gun replicas, and sci-fi art."
  },
  {
    "term": "The Simpsons",
    "aliases": [
      "Homer Simpson",
      "Bart Simpson",
      "Marge Simpson",
      "Lisa Simpson",
      "Maggie",
      "Duff Beer"
    ],
    "owner": "Twentieth Century Fox Film Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow skinned characters, Duff beer logo, and donut with pink frosting."
  },
  {
    "term": "Family Guy",
    "aliases": [
      "Peter Griffin",
      "Stewie Griffin",
      "Brian Griffin",
      "Quagmire"
    ],
    "owner": "Twentieth Century Fox Film Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Animated comedy cast merchandise."
  },
  {
    "term": "Futurama",
    "aliases": [
      "Bender",
      "Philip J. Fry",
      "Turanga Leela",
      "Planet Express"
    ],
    "owner": "Twentieth Century Fox Film Corporation",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Planet Express spaceship and Bender robot."
  },
  {
    "term": "SpongeBob SquarePants",
    "aliases": [
      "SpongeBob",
      "Patrick Star",
      "Squidward",
      "Mr. Krabs",
      "Krabby Patty",
      "Plankton",
      "海绵宝宝",
      "派大星",
      "章鱼哥"
    ],
    "owner": "Viacom International Inc. (Nickelodeon)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow sponge with brown pants, Krusty Krab logo, and plush toys."
  },
  {
    "term": "Avatar: The Last Airbender",
    "aliases": [
      "Aang",
      "Appa",
      "Korra",
      "Zuko",
      "Katara",
      "Fire Nation",
      "Air Nomad",
      "降世神通"
    ],
    "owner": "Viacom International Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Four element bending symbols, blue forehead arrow, and six-legged flying bison."
  },
  {
    "term": "Teenage Mutant Ninja Turtles",
    "aliases": [
      "TMNT",
      "Leonardo",
      "Raphael",
      "Donatello",
      "Michelangelo",
      "Shredder",
      "忍者神龟"
    ],
    "owner": "Viacom International Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Colored eye bandanas, turtle shell motif, and pizza obsession."
  },
  {
    "term": "Looney Tunes",
    "aliases": [
      "Bugs Bunny",
      "Daffy Duck",
      "Tweety",
      "Sylvester",
      "Tasmanian Devil",
      "Taz",
      "Road Runner",
      "Wile E. Coyote",
      "兔八哥",
      "翠儿鸟"
    ],
    "owner": "Warner Bros. Entertainment Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Concentric red circle backdrop, carrot-chomping rabbit, and classic slapstick icons."
  },
  {
    "term": "Tom and Jerry",
    "aliases": [
      "Tom Cat",
      "Jerry Mouse",
      "Spike Bulldog",
      "猫和老鼠",
      "汤姆和杰瑞"
    ],
    "owner": "Turner Entertainment Co. (Warner Bros.)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Cat and mouse duo cartoon chases."
  },
  {
    "term": "Scooby-Doo",
    "aliases": [
      "Mystery Machine",
      "Shaggy Rogers",
      "Velma Dinkley",
      "Daphne Blake",
      "Fred Jones"
    ],
    "owner": "Hanna-Barbera Productions, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Turquoise and orange floral Mystery Machine van trade dress."
  },
  {
    "term": "The Flintstones",
    "aliases": [
      "Fred Flintstone",
      "Barney Rubble",
      "Wilma",
      "Dino"
    ],
    "owner": "Hanna-Barbera Productions, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Orange animal skin tunic with black triangles."
  },
  {
    "term": "Sesame Street",
    "aliases": [
      "Elmo",
      "Big Bird",
      "Cookie Monster",
      "Oscar the Grouch",
      "Bert and Ernie",
      "芝麻街"
    ],
    "owner": "Sesame Workshop",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Furry red puppet Elmo, blue Cookie Monster, and yellow Big Bird."
  },
  {
    "term": "The Muppets",
    "aliases": [
      "Kermit the Frog",
      "Miss Piggy",
      "Fozzie Bear",
      "Gonzo",
      "Animal"
    ],
    "owner": "The Muppets Studio, LLC (Disney)",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Green frog with pointed collar and glamorous pig."
  },
  {
    "term": "Godzilla",
    "aliases": [
      "King of the Monsters",
      "Kaiju",
      "Mechagodzilla",
      "Mothra",
      "King Ghidorah",
      "哥斯拉"
    ],
    "owner": "Toho Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Giant radioactive reptilian monster dorsal fins and roar."
  },
  {
    "term": "King Kong",
    "aliases": [
      "Skull Island",
      "Kong",
      "Great Ape"
    ],
    "owner": "Universal City Studios LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Giant gorilla climbing skyscraper motif."
  },
  {
    "term": "Chopard",
    "aliases": [
      "Happy Diamonds",
      "Mille Miglia",
      "Alpine Eagle",
      "萧邦"
    ],
    "owner": "Chopard International SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Free-floating moving diamonds between sapphire crystals."
  },
  {
    "term": "Breguet",
    "aliases": [
      "Tourbillon",
      "Breguet Hands",
      "Classique",
      "宝玑"
    ],
    "owner": "Montres Breguet SA (Swatch Group)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hollow eccentric moon tip blued hands and coin-edge case."
  },
  {
    "term": "Blancpain",
    "aliases": [
      "Fifty Fathoms",
      "Villeret"
    ],
    "owner": "Blancpain SA (Swatch Group)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Unidirectional sapphire bezel dive watch."
  },
  {
    "term": "Jaeger-LeCoultre",
    "aliases": [
      "Reverso",
      "Master Ultra Thin",
      "积家"
    ],
    "owner": "Jaeger-LeCoultre (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Swiveling reversible rectangular art deco watch case trade dress."
  },
  {
    "term": "Vacheron Constantin",
    "aliases": [
      "Overseas",
      "Patrimony",
      "Maltese Cross",
      "江诗丹顿"
    ],
    "owner": "Vacheron Constantin (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Maltese Cross emblem and notched bezel resembling half-crosses."
  },
  {
    "term": "Graff",
    "aliases": [
      "Graff Diamonds",
      "Butterfly Silhouette"
    ],
    "owner": "Graff Diamonds Limited",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Diamond butterfly jewelry motifs."
  },
  {
    "term": "Bulgari",
    "aliases": [
      "Bvlgari",
      "Serpenti",
      "B.zero1",
      "Octo Finissimo",
      "宝格丽"
    ],
    "owner": "Bulgari S.p.A. (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Tubogas flexible spiral coiled serpent snake watch trade dress and B.zero1 colosseum ring."
  },
  {
    "term": "Mikimoto",
    "aliases": [
      "Akoya Pearls",
      "Mikimoto Pearls",
      "M-Charm",
      "御木本"
    ],
    "owner": "K. Mikimoto & Co., Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Graduated Akoya pearl strand and M-logo signature."
  },
  {
    "term": "Buccellati",
    "aliases": [
      "Opera Tulle",
      "Rigato Engraving"
    ],
    "owner": "Buccellati (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Hand-engraved lace honeycomb gold surface technique."
  },
  {
    "term": "Damiani",
    "aliases": [
      "Belle Epoque",
      "Margherita"
    ],
    "owner": "Damiani S.p.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Geometric film-strip cross motif."
  },
  {
    "term": "Cutler and Gross",
    "aliases": [
      "Kingsman Glasses",
      "Cutler & Gross"
    ],
    "owner": "Cutler and Gross Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Chunky acetate British bespoke frames."
  },
  {
    "term": "Jacques Marie Mage",
    "aliases": [
      "JMM",
      "Dealan",
      "Taos",
      "Molino"
    ],
    "owner": "Jacques Marie Mage LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "10mm thick cured cellulose acetate and custom arrowhead front pins."
  },
  {
    "term": "Matsuda",
    "aliases": [
      "Iron Man 3 Sunglasses",
      "Matsuda Engraving",
      "M3023"
    ],
    "owner": "Matsuda Eyewear",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Intricate hand-engraved titanium side shields."
  },
  {
    "term": "Fellow",
    "aliases": [
      "Stagg EKG",
      "Ode Grinder",
      "Carter Move Mug",
      "Corvo EKG"
    ],
    "owner": "Fellow Industries, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Minimalist fluted gooseneck electric kettle silhouette and counterbalanced handle patent."
  },
  {
    "term": "Moccamaster",
    "aliases": [
      "Technivorm",
      "KBGV Select",
      "One-Cup"
    ],
    "owner": "Technivorm B.V.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Industrial European aluminum rectangular housing filter coffee brewer."
  },
  {
    "term": "Hario",
    "aliases": [
      "V60",
      "Hario Skerton",
      "Buono Kettle"
    ],
    "owner": "Hario Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "60-degree cone with interior spiral ribs coffee dripper."
  },
  {
    "term": "Kalita",
    "aliases": [
      "Kalita Wave",
      "Wave Filter 185"
    ],
    "owner": "Kalita Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Flat bottom three-hole pour-over dripper and accordion fluted paper filters."
  },
  {
    "term": "Baratza",
    "aliases": [
      "Encore",
      "Virtuoso",
      "Sette 270"
    ],
    "owner": "Breville USA (Baratza)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Conical burr electric coffee grinder with stepped adjustment ring."
  },
  {
    "term": "Eureka",
    "aliases": [
      "Mignon Specialita",
      "Eureka Oro"
    ],
    "owner": "Conti Valerio S.r.l.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Micrometric stepless adjustment knob and compact square body."
  },
  {
    "term": "Comandante",
    "aliases": [
      "C40 MK4",
      "Nitro Blade Grinder"
    ],
    "owner": "Comandante German Grinder Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Wooden veneer wrapped manual hand coffee grinder with dual ball bearings."
  },
  {
    "term": "1Zpresso",
    "aliases": [
      "K-Ultra",
      "JX-Pro",
      "Q2 Grinder"
    ],
    "owner": "1Zpresso Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "External dial ring calibrated hand coffee grinder."
  },
  {
    "term": "Nanoleaf",
    "aliases": [
      "Nanoleaf Shapes",
      "Nanoleaf Lines",
      "Nanoleaf Canvas",
      "Nanoleaf Light Panels"
    ],
    "owner": "Nanoleaf Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Modular interlocking geometric RGB LED wall light tiles."
  },
  {
    "term": "Philips Hue",
    "aliases": [
      "Hue Bridge",
      "Hue Lightstrip",
      "Hue Play Bar"
    ],
    "owner": "Signify Holding B.V.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Zigbee mesh connected lighting ecosystem."
  },
  {
    "term": "Govee",
    "aliases": [
      "Govee RGBIC",
      "DreamView",
      "Envisual TV Backlight",
      "Glide Wall Light",
      "RGBIC Backlight",
      "Envisual TV Sync"
    ],
    "owner": "Shenzhen Intellirocks Tech",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Dual-camera TV screen color sync LED backlighting system."
  },
  {
    "term": "Aqara",
    "aliases": [
      "Aqara Hub",
      "Door and Window Sensor",
      "Curtain Driver"
    ],
    "owner": "Lumi United Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Smart home sensors and wireless switches."
  },
  {
    "term": "SwitchBot",
    "aliases": [
      "Curtain Robot",
      "Bot Button Pusher",
      "Lock Ultra"
    ],
    "owner": "Woan Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Mechanical arm rocker switch pushing automation bot patent."
  },
  {
    "term": "Shure",
    "aliases": [
      "SM7B",
      "SM58",
      "MV7",
      "SE215",
      "舒尔"
    ],
    "owner": "Shure Incorporated",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Cylindrical dynamic vocal studio broadcast microphone shape trade dress."
  },
  {
    "term": "Rode",
    "aliases": [
      "Røde",
      "Wireless GO",
      "Rode VideoMic",
      "Rodecaster Pro"
    ],
    "owner": "Freedman Electronics Pty Ltd (RODE)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Compact square clip-on wireless transmitter microphone form factor."
  },
  {
    "term": "Audio-Technica",
    "aliases": [
      "ATH-M50x",
      "AT2020",
      "LP120X",
      "铁三角",
      "M50xBT2",
      "Sound Burger"
    ],
    "owner": "Audio-Technica Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Circumaural monitor headphones with 90-degree swiveling earcups."
  },
  {
    "term": "Sennheiser",
    "aliases": [
      "HD 600",
      "HD 650",
      "HD 800 S",
      "Momentum 4",
      "森海塞尔",
      "Momentum True Wireless",
      "HD 560S"
    ],
    "owner": "Sennheiser electronic GmbH & Co. KG",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Open-back metal mesh oval ear cup acoustic design."
  },
  {
    "term": "Beyerdynamic",
    "aliases": [
      "DT 770 PRO",
      "DT 990 PRO",
      "DT 1990",
      "拜雅"
    ],
    "owner": "Beyerdynamic GmbH & Co. KG",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Velour silver-grey round ear cushions and spring steel headband."
  },
  {
    "term": "Focusrite",
    "aliases": [
      "Scarlett 2i2",
      "Scarlett Solo",
      "Clarett+"
    ],
    "owner": "Focusrite Audio Engineering Ltd",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Anodized bright red aluminum unibody audio interface chassis trade dress."
  },
  {
    "term": "Universal Audio",
    "aliases": [
      "Apollo Twin",
      "Apollo x4",
      "Volt 276"
    ],
    "owner": "Universal Audio, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Large central rotary aluminum encoder knob on desktop console."
  },
  {
    "term": "Genelec",
    "aliases": [
      "8010",
      "8030",
      "G Three",
      "SAM Monitors"
    ],
    "owner": "Genelec Oy",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Curved cast-aluminum Minimum Diffraction Enclosure (MDE) monitor shape."
  },
  {
    "term": "Secretlab",
    "aliases": [
      "TITAN Evo",
      "Secretlab Chair",
      "SoftWeave Plus"
    ],
    "owner": "Secretlab SG Pte. Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Integrated four-way L-ADAPT lumbar support gaming chair."
  },
  {
    "term": "Herman Miller",
    "aliases": [
      "Aeron Chair",
      "Embody",
      "Sayl Chair",
      "赫曼米勒"
    ],
    "owner": "Herman Miller, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Pellicle suspension elastomeric mesh and parabolic posture-fit back ergonomics patents."
  },
  {
    "term": "Steelcase",
    "aliases": [
      "Gesture Chair",
      "Leap Chair",
      "Amia"
    ],
    "owner": "Steelcase Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "LiveBack contoured flexible spine backrest chair mechanism."
  },
  {
    "term": "Benchmade",
    "aliases": [
      "Axis Lock",
      "Bugout",
      "Osborne 940",
      "Griptilian"
    ],
    "owner": "Benchmade Knife Company, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Ambidextrous AXIS sliding bar locking knife mechanism patent & butterfly logo."
  },
  {
    "term": "Spyderco",
    "aliases": [
      "Round Hole",
      "Para Military 2",
      "Delica 4",
      "Compression Lock"
    ],
    "owner": "Spyderco, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Trademarked circular blade thumb opening hole (Round Hole)."
  },
  {
    "term": "Chris Reeve",
    "aliases": [
      "Sebenza",
      "Reeve Integral Lock"
    ],
    "owner": "Chris Reeve Knives",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Framelock integral titanium lock bar folding knife."
  },
  {
    "term": "Leatherman",
    "aliases": [
      "Wave Plus",
      "Surge",
      "Skeletool",
      "Free P4",
      "莱特曼"
    ],
    "owner": "Leatherman Tool Group, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Folding multi-tool plier with inside-accessible locking implements."
  },
  {
    "term": "Victorinox",
    "aliases": [
      "Swiss Army Knife",
      "Cross & Shield Logo",
      "Classic SD",
      "维氏瑞士军刀"
    ],
    "owner": "Victorinox AG",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Red cellidor handle scales with white cross inside heraldic shield badge."
  },
  {
    "term": "Mystery Ranch",
    "aliases": [
      "3-Zip Design",
      "Urban Assault",
      "2 Day Assault"
    ],
    "owner": "Mystery Ranch, Ltd. (YETI)",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Distinctive Y-shaped three-zipper quick-access pack front patent."
  },
  {
    "term": "Nomatic",
    "aliases": [
      "Travel Pack",
      "Nomatic Backpack",
      "Peter McKinnon Camera Bag"
    ],
    "owner": "Nomatic LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Matte water-resistant tarpaulin front face with magnetic water bottle pockets."
  },
  {
    "term": "Aer",
    "aliases": [
      "Travel Pack 3",
      "City Pack Pro",
      "Duffel Pack"
    ],
    "owner": "Aer SF LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Central vertical exterior zipper and 1680D Cordura ballistic nylon face."
  },
  {
    "term": "Goruck",
    "aliases": [
      "GR1",
      "GR2",
      "Rucker",
      "Bombproof Laptop"
    ],
    "owner": "GORUCK LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "MOLLE webbing rows and flat-opening clamshell tactical backpack."
  },
  {
    "term": "Owala",
    "aliases": [
      "FreeSip",
      "Owala Water Bottle",
      "Sip or Swig"
    ],
    "owner": "BlenderBottle Company",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Patented FreeSip 2-in-1 straw and chug opening with locking push-button cap."
  },
  {
    "term": "BlenderBottle",
    "aliases": [
      "Classic Shaker",
      "Wire Whisk Ball",
      "BlenderBall"
    ],
    "owner": "BlenderBottle Company",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Surgical grade stainless wire whisk ball for mixing protein powder."
  },
  {
    "term": "Cirkul",
    "aliases": [
      "Cirkul Bottle",
      "Flavor Cartridge",
      "Dial Flavor"
    ],
    "owner": "Cirkul, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Adjustable dial flavor cartridge beverage delivery system."
  },
  {
    "term": "Air Up",
    "aliases": [
      "Scent Pod Bottle",
      "Retronasal Olfaction"
    ],
    "owner": "air up GmbH",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Aroma scented pod hydration bottle technology."
  },
  {
    "term": "Larq",
    "aliases": [
      "PureVis",
      "UV-C Self Cleaning Bottle"
    ],
    "owner": "LARQ Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "UV-C LED cap water purification technology."
  },
  {
    "term": "Hydro Flask",
    "aliases": [
      "Hydro Flask Tumbler",
      "All Around Travel Tumbler"
    ],
    "owner": "Helen of Troy Limited",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Ergonomic tumbler with flexible straw lid."
  },
  {
    "term": "Simple Modern",
    "aliases": [
      "Voyager Tumbler",
      "Trek Tumbler",
      "Simple Modern Cup"
    ],
    "owner": "Simple Modern",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Double-wall insulated drinkware and sleek silicone straws."
  },
  {
    "term": "Beast Blender",
    "aliases": [
      "Beast Health",
      "B10 Health Blender",
      "Ribbed Blender Vessel"
    ],
    "owner": "Beast Health, LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Ribbed ultra-thick Tritan vessel and electronic dial base."
  },
  {
    "term": "Our Place",
    "aliases": [
      "Always Pan",
      "Perfect Pot",
      "Cast Iron Always Pan"
    ],
    "owner": "Our Place",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Matte pastel multi-cooker pan with integrated beechwood spatula rest."
  },
  {
    "term": "Caraway",
    "aliases": [
      "Caraway Cookware",
      "Ceramic Non-Stick Set",
      "Caraway Pan"
    ],
    "owner": "Caraway Home, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Mineral-based ceramic non-stick surface and custom pan storage racks."
  },
  {
    "term": "Great Jones",
    "aliases": [
      "The Dutchess",
      "Holy Sheet",
      "Hot Dish"
    ],
    "owner": "Great Jones Goods Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Oval matte enameled cast iron Dutch oven with looped loop handles."
  },
  {
    "term": "HexClad",
    "aliases": [
      "Hybrid Cookware",
      "Gordon Ramsay Pan",
      "Hexagon Laser Etched"
    ],
    "owner": "HexClad Cookware",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Laser-etched hexagon pattern peaks and valleys hybrid stainless-nonstick pan patent."
  },
  {
    "term": "Misen",
    "aliases": [
      "Misen Chef Knife",
      "Misen Carbon Steel"
    ],
    "owner": "Misen, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Blue sloped bolster kitchen knife grip."
  },
  {
    "term": "Material Kitchen",
    "aliases": [
      "The reBlade",
      "The Angled Board",
      "The Iconics"
    ],
    "owner": "Material Kitchen Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Modern recycled plastic cutting boards and magnetic knife stands."
  },
  {
    "term": "Yamazaki Home",
    "aliases": [
      "Tosca",
      "Tower Line",
      "Steel Magnet Rack"
    ],
    "owner": "Yamazaki Tableware Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Japanese minimalist white powder-coated steel and natural wood home storage."
  },
  {
    "term": "Abercrombie & Fitch",
    "aliases": [
      "Abercrombie",
      "A&F",
      "Hollister",
      "Gilly Hicks"
    ],
    "owner": "Abercrombie & Fitch Trading Co.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Apparel wordmarks and seagull logo."
  },
  {
    "term": "American Eagle",
    "aliases": [
      "AEO",
      "Aerie",
      "Eagle Logo"
    ],
    "owner": "Retail Royalty Company (American Eagle)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Flying eagle silhouette and intimates branding."
  },
  {
    "term": "Zara",
    "aliases": [
      "Zara Woman",
      "Zara Man",
      "Zara Trafaluc"
    ],
    "owner": "Industria de Diseño Textil, S.A. (Inditex)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Overlapping serif wordmark."
  },
  {
    "term": "Pull&Bear",
    "aliases": [
      "Pull and Bear"
    ],
    "owner": "Inditex S.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Youth streetwear retail brand."
  },
  {
    "term": "Bershka",
    "aliases": [
      "Bershka BSK"
    ],
    "owner": "Inditex S.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Fast fashion brand."
  },
  {
    "term": "Massimo Dutti",
    "aliases": [
      "Massimo Dutti Shield"
    ],
    "owner": "Inditex S.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Smart tailored fashion brand."
  },
  {
    "term": "H&M",
    "aliases": [
      "Hennes & Mauritz",
      "H&M Move",
      "Divided by H&M"
    ],
    "owner": "H & M Hennes & Mauritz GBC AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Red brushstroke H&M lettering."
  },
  {
    "term": "COS",
    "aliases": [
      "Collection of Style"
    ],
    "owner": "H&M Hennes & Mauritz GBC AB",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Architectural minimalist fashion label."
  },
  {
    "term": "Uniqlo",
    "aliases": [
      "Heattech",
      "Airism",
      "Ultra Light Down",
      "LifeWear"
    ],
    "owner": "Fast Retailing Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Red and white square katakana/english logo."
  },
  {
    "term": "GU",
    "aliases": [
      "GU Japan"
    ],
    "owner": "Fast Retailing Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Casual fast fashion brand."
  },
  {
    "term": "GAP",
    "aliases": [
      "GapKids",
      "BabyGap",
      "Gap 1969"
    ],
    "owner": "Gap (Apparel) LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Navy blue square box logo."
  },
  {
    "term": "Old Navy",
    "aliases": [
      "Old Navy Active"
    ],
    "owner": "Old Navy, LLC (Gap)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Oval typography."
  },
  {
    "term": "Banana Republic",
    "aliases": [
      "BR Monogram"
    ],
    "owner": "Banana Republic (ITM) Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Safari heritage and elevated apparel."
  },
  {
    "term": "Urban Outfitters",
    "aliases": [
      "UO",
      "BDG Denim",
      "Out From Under"
    ],
    "owner": "Urban Outfitters, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Vintage-inspired apparel and lifestyle."
  },
  {
    "term": "Anthropologie",
    "aliases": [
      "Anthro",
      "Maeve",
      "Pilcro"
    ],
    "owner": "Anthropologie, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Boho-chic apparel and home decor."
  },
  {
    "term": "Free People",
    "aliases": [
      "FP Movement",
      "We The Free"
    ],
    "owner": "Free People of PA LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Festival and bohemian style apparel."
  },
  {
    "term": "ASOS",
    "aliases": [
      "ASOS Design",
      "ASOS Edition"
    ],
    "owner": "ASOS plc",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Online fashion private label brands."
  },
  {
    "term": "Shein",
    "aliases": [
      "Shein Curve",
      "MOTF",
      "Romwe",
      "Dazy"
    ],
    "owner": "Roadget Business Pte. Ltd. (Shein)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Ultra-fast fashion sub-labels."
  },
  {
    "term": "Fashion Nova",
    "aliases": [
      "Nova Men",
      "Nova Sport"
    ],
    "owner": "Fashion Nova, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Viral bodycon apparel wordmarks."
  },
  {
    "term": "Boohoo",
    "aliases": [
      "BoohooMAN",
      "Nasty Gal",
      "PrettyLittleThing",
      "PLT"
    ],
    "owner": "Boohoo Group plc",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fast fashion e-commerce brands."
  },
  {
    "term": "Alphalete",
    "aliases": [
      "Alphalete Athletics",
      "Amplify Leggings",
      "Christian Guzman"
    ],
    "owner": "Alphalete Athletics LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Athletic lifestyle badge."
  },
  {
    "term": "NVGTN",
    "aliases": [
      "Navigation Apparel",
      "Contour Seamless"
    ],
    "owner": "NVGTN LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Popular booty contour seamless leggings."
  },
  {
    "term": "YoungLA",
    "aliases": [
      "Young LA",
      "Block YLA Logo"
    ],
    "owner": "YoungLA Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Trending bodybuilding and streetwear."
  },
  {
    "term": "Darcsport",
    "aliases": [
      "Darc Sport",
      "Wolves Club",
      "She Wolves"
    ],
    "owner": "Civil Regime, Inc. (Darc Sport)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Wolf head graphic and 'NFGU / Never Fucking Give Up' slogans."
  },
  {
    "term": "Rawgear",
    "aliases": [
      "Bradley Martyn Rawgear"
    ],
    "owner": "Rawgear LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fitness apparel line."
  },
  {
    "term": "Fabletics",
    "aliases": [
      "Kate Hudson Fabletics"
    ],
    "owner": "Fabletics, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Subscription athletic wear."
  },
  {
    "term": "Sweaty Betty",
    "aliases": [
      "Power Leggings",
      "Zero Gravity"
    ],
    "owner": "Sweaty Betty Limited (Wolverine)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "British activewear brand."
  },
  {
    "term": "Outdoor Voices",
    "aliases": [
      "Exercise Dress",
      "Doing Things"
    ],
    "owner": "Outdoor Voices, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Colorblocked recreational activewear."
  },
  {
    "term": "Vuori",
    "aliases": [
      "Kore Short",
      "Performance Jogger",
      "DreamKnit"
    ],
    "owner": "Vuori, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Four square grid logo and performance fabrics."
  },
  {
    "term": "Rhone",
    "aliases": [
      "Commuter Pant",
      "GoldFusion"
    ],
    "owner": "Rhone Apparel, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Interlocking cross stitch logo."
  },
  {
    "term": "Mack Weldon",
    "aliases": [
      "Silver XT",
      "Airknitx"
    ],
    "owner": "Mack Weldon Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Men's premium basics and underwear."
  },
  {
    "term": "Tommy John",
    "aliases": [
      "Second Skin",
      "Cool Cotton"
    ],
    "owner": "Tommy John, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Horizontal fly and stay-put waistband patents."
  },
  {
    "term": "MeUndies",
    "aliases": [
      "FeelFree",
      "MicroModal"
    ],
    "owner": "MeUndies Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Subscription underwear prints."
  },
  {
    "term": "Quad Lock",
    "aliases": [
      "QuadLock",
      "Dual-Stage Lock",
      "Poncho Quad Lock",
      "Moto Mount"
    ],
    "owner": "Annex Products Pty Ltd (Quad Lock)",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Dual-stage twist-lock phone mounting interface utility patent strictly litigated."
  },
  {
    "term": "Ridge Wallet",
    "aliases": [
      "The Ridge",
      "Minimalist Metal Wallet",
      "Cavity Tray"
    ],
    "owner": "The Ridge Wallet LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Elastic-band dual-plate RFID blocking metal wallet utility patent."
  },
  {
    "term": "Ekster",
    "aliases": [
      "Parliament Wallet",
      "Cardholder Trigger",
      "Ekster Tracker"
    ],
    "owner": "Ekster B.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Push-button quick-card ejection wallet mechanism patent."
  },
  {
    "term": "Secrid",
    "aliases": [
      "Cardprotector",
      "Miniwallet",
      "Twinwallet"
    ],
    "owner": "Secrid B.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Patented lever-action aluminum cardprotector mechanism."
  },
  {
    "term": "Orbitkey",
    "aliases": [
      "Key Organiser",
      "Orbitkey Ring",
      "Nest Desk"
    ],
    "owner": "Orbitkey Pty Ltd",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Pivoting screw-band key stacking tool."
  },
  {
    "term": "KeySmart",
    "aliases": [
      "Key Organiser Compact",
      "KeySmart Pro"
    ],
    "owner": "Curv Group LLC (KeySmart)",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Swiss Army style pivoting key holder patent."
  },
  {
    "term": "Tile",
    "aliases": [
      "Tile Mate",
      "Tile Pro",
      "Tile Sticker",
      "Life360 Tile"
    ],
    "owner": "Tile, Inc. (Life360)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Bluetooth locator square tag."
  },
  {
    "term": "Chipolo",
    "aliases": [
      "Chipolo ONE",
      "Chipolo CARD"
    ],
    "owner": "Chipolo d.o.o.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Circular bluetooth key finder."
  },
  {
    "term": "Baseus",
    "aliases": [
      "Baseus Blade",
      "GaN Pro Charger"
    ],
    "owner": "Shenzhen Times Innovation Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "3C consumer electronic peripherals."
  },
  {
    "term": "UGREEN",
    "aliases": [
      "Nexode",
      "HiTune",
      "Revodok"
    ],
    "owner": "Ugreen Group Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "GaN fast chargers and USB-C hubs."
  },
  {
    "term": "Belkin",
    "aliases": [
      "BoostCharge",
      "SoundForm",
      "Auto-Tracking Stand Pro"
    ],
    "owner": "Belkin International, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "MagSafe wireless charging dock designs."
  },
  {
    "term": "Dodge",
    "aliases": [
      "Hellcat",
      "Demon",
      "Scat Pack",
      "Challenger",
      "Charger",
      "SRT"
    ],
    "owner": "FCA US LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Hellcat snarling wildcat head emblem and SRT wordmark."
  },
  {
    "term": "RAM",
    "aliases": [
      "RAM 1500",
      "Ram Head Logo",
      "Bighorn"
    ],
    "owner": "FCA US LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Embossed bighorn ram head crest badge."
  },
  {
    "term": "Corvette",
    "aliases": [
      "Stingray",
      "Z06",
      "ZR1",
      "Crossed Flags Corvette"
    ],
    "owner": "General Motors LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Crossed checkered and fleur-de-lis flags logo."
  },
  {
    "term": "Camaro",
    "aliases": [
      "ZL1",
      "SS Badge Camaro",
      "IROC-Z"
    ],
    "owner": "General Motors LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Shield emblem and muscle car badging."
  },
  {
    "term": "Mustang",
    "aliases": [
      "Shelby GT350",
      "Mach-E",
      "Pony Emblem"
    ],
    "owner": "Ford Motor Company",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Galloping chrome pony horse emblem."
  },
  {
    "term": "Nissan",
    "aliases": [
      "GT-R",
      "Nismo",
      "Z-Proto",
      "Skyline GT-R"
    ],
    "owner": "Nissan Motor Co., Ltd.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "GTR red and chrome block emblem."
  },
  {
    "term": "Mazda",
    "aliases": [
      "Miata",
      "MX-5",
      "Rotary Wankel",
      "Mazdaspeed"
    ],
    "owner": "Mazda Motor Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Stylized winged V in oval."
  },
  {
    "term": "Mitsubishi",
    "aliases": [
      "Three Diamonds",
      "Evolution",
      "Lancer Evo"
    ],
    "owner": "Mitsubishi Corporation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Tri-star three red rhombi diamonds."
  },
  {
    "term": "Kylie Skin",
    "aliases": [
      "Walnut Face Scrub",
      "Foaming Face Wash"
    ],
    "owner": "King Kylie, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Pink skincare line."
  },
  {
    "term": "SKKN BY KIM",
    "aliases": [
      "Kim Kardashian",
      "Refillable Skincare"
    ],
    "owner": "Kimsaprincess Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Pumice stone neutral sculptural cosmetics."
  },
  {
    "term": "Rhode",
    "aliases": [
      "Hailey Bieber",
      "Peptide Lip Treatment",
      "Glazing Milk"
    ],
    "owner": "Rhode-Beauty LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Curved silicone lip case phone attachment and peptide lip balms."
  },
  {
    "term": "Summer Fridays",
    "aliases": [
      "Lip Butter Balm",
      "Jet Lag Mask"
    ],
    "owner": "Summer Fridays, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Pastel squeeze tubes with block serif branding."
  },
  {
    "term": "Saie",
    "aliases": [
      "Glowy Super Gel",
      "Dew Blush",
      "Slip Tint"
    ],
    "owner": "Saie Beauty LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Lilac purple cap packaging."
  },
  {
    "term": "Kosas",
    "aliases": [
      "Revealer Concealer",
      "Wet Lip Oil",
      "Cloud Set"
    ],
    "owner": "Kosas Cosmetics, Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Bright yellow packaging typography."
  },
  {
    "term": "Ilia",
    "aliases": [
      "Super Serum Skin Tint",
      "Limitless Lash"
    ],
    "owner": "Ilia Beauty Inc.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "White minimalist droppers with black lowercase ilia."
  },
  {
    "term": "Merit",
    "aliases": [
      "Minimalist Complexion Stick",
      "Flush Balm"
    ],
    "owner": "Merit Beauty LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Gold and navy luxury makeup tubes."
  },
  {
    "term": "Patrick Ta",
    "aliases": [
      "Major Headlines Blush",
      "Monochrome Moment"
    ],
    "owner": "Patrick Ta Beauty LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Rose gold mirrored metallic compacts."
  },
  {
    "term": "One/Size",
    "aliases": [
      "Patrick Starrr",
      "On 'Til Dawn Setting Spray"
    ],
    "owner": "One/Size Beauty, LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Red chrome setting spray canister."
  },
  {
    "term": "Ultimate Ears",
    "aliases": [
      "UE Boom",
      "Wonderboom",
      "Megaboom"
    ],
    "owner": "Logitech Europe S.A.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Large '+' and '-' volume buttons on fabric tube."
  },
  {
    "term": "JLab",
    "aliases": [
      "Go Air Pop",
      "JBuds Air"
    ],
    "owner": "JLab Audio",
    "category": "Tech / Gadget",
    "lawsuitRisk": "MEDIUM",
    "description": "Affordable wireless earbuds with integrated USB charging cable."
  },
  {
    "term": "Skullcandy",
    "aliases": [
      "Crusher Wireless",
      "Hesh",
      "Dime",
      "Indy"
    ],
    "owner": "Skullcandy, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Stylized human skull silhouette emblem."
  },
  {
    "term": "YKK",
    "aliases": [
      "YKK Zipper",
      "Excella Zipper"
    ],
    "owner": "YKK Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "World leading zipper manufacturer trademark."
  },
  {
    "term": "Riri",
    "aliases": [
      "Riri Zipper",
      "M6 Zipper"
    ],
    "owner": "Riri Group",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Swiss luxury metallic zipper hardware."
  },
  {
    "term": "Boa Fit System",
    "aliases": [
      "BOA Dial",
      "BOA Lacing",
      "BOA Technology"
    ],
    "owner": "Boa Technology Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Dial-based micro-adjustable cable lacing system patent."
  },
  {
    "term": "Fidlock",
    "aliases": [
      "Magnetic Buckle",
      "V-Buckle",
      "Fidlock Snap"
    ],
    "owner": "FIDLOCK GmbH",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Magnetic-mechanical fastener utility patents for helmets, bags and apparel."
  },
  {
    "term": "Cordura",
    "aliases": [
      "Cordura Fabric",
      "Ballistic Cordura"
    ],
    "owner": "Invista North America S.a.r.l.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "High-tenacity nylon fabric trademark."
  },
  {
    "term": "Dyneema",
    "aliases": [
      "Ultra High Molecular Weight Polyethylene",
      "UHMWPE Dyneema"
    ],
    "owner": "Avient Corporation",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "World strongest fiber trademark."
  },
  {
    "term": "X-Pac",
    "aliases": [
      "Dimension-Polyant",
      "VX21",
      "X-Pac Fabric"
    ],
    "owner": "Dimension-Polyant GmbH",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Laminated multi-layer sailcloth pack textile."
  },
  {
    "term": "Polartec",
    "aliases": [
      "Polartec Fleece",
      "Alpha Direct",
      "Power Stretch"
    ],
    "owner": "Milliken & Company",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Synthetic fleece and active insulation fabric."
  },
  {
    "term": "Thinsulate",
    "aliases": [
      "3M Thinsulate",
      "Microfiber Thermal Insulation"
    ],
    "owner": "3M Company",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Thermal synthetic microfiber insulation brand."
  },
  {
    "term": "PrimaLoft",
    "aliases": [
      "PrimaLoft Gold",
      "Synthetic Down Alternative"
    ],
    "owner": "PrimaLoft, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Microfiber synthetic down insulation brand."
  },
  {
    "term": "Vibram Megagrip",
    "aliases": [
      "Megagrip Sole",
      "Vibram XS Edge"
    ],
    "owner": "Vibram S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "High-performance sticky rubber compound for approach and trail shoes."
  },
  {
    "term": "Continental Rubber",
    "aliases": [
      "Continental Sole Adidas"
    ],
    "owner": "Continental AG",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Traction rubber compound used in running outsoles."
  },
  {
    "term": "Michelin Sole",
    "aliases": [
      "Michelin Rubber Outsole"
    ],
    "owner": "Compagnie Générale des Établissements Michelin",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Tire tread inspired performance shoe soles."
  },
  {
    "term": "Ortholite",
    "aliases": [
      "OrthoLite Insole",
      "Open-Cell Foam Insole"
    ],
    "owner": "O2 Partners, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Breathable open-cell polyurethane comfort footbed brand."
  },
  {
    "term": "Superfeet",
    "aliases": [
      "Green Insole",
      "Carbon Insole"
    ],
    "owner": "Superfeet Worldwide LLC",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Biomechanical arch support shape footbed patents."
  },
  {
    "term": "Gorilla Glass",
    "aliases": [
      "Corning Gorilla Glass",
      "Victus"
    ],
    "owner": "Corning Incorporated",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Alkali-aluminosilicate toughened glass cover brand."
  },
  {
    "term": "Ceramic Shield",
    "aliases": [
      "Apple Ceramic Shield"
    ],
    "owner": "Apple Inc. / Corning",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Nanoscale ceramic crystal embedded smartphone glass."
  },
  {
    "term": "Sapphire Crystal",
    "aliases": [
      "Synthetic Sapphire Glass"
    ],
    "owner": "Kyocera Corporation",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "MEDIUM",
    "description": "Crystalline aluminum oxide watch crystal."
  },
  {
    "term": "Zeiss",
    "aliases": [
      "Carl Zeiss",
      "T* Coating",
      "Zeiss Lenses"
    ],
    "owner": "Carl Zeiss AG",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Anti-reflective optical coating and lens geometry."
  },
  {
    "term": "Leica",
    "aliases": [
      "Leica Camera",
      "Leica Red Dot",
      "Summilux",
      "Noctilux"
    ],
    "owner": "Leica Camera AG",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Script Leica signature and red circle emblem."
  },
  {
    "term": "Hasselblad",
    "aliases": [
      "Medium Format",
      "Hasselblad Camera",
      "V System"
    ],
    "owner": "Victor Hasselblad AB",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Square medium format camera silhouette and H-emblem."
  },
  {
    "term": "Autel Robotics",
    "aliases": [
      "EVO Lite",
      "EVO Nano",
      "EVO Max"
    ],
    "owner": "Autel Robotics Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Consumer and enterprise quadcopter drones."
  },
  {
    "term": "Skydio",
    "aliases": [
      "Skydio 2+",
      "Autonomous Drone"
    ],
    "owner": "Skydio, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "360-degree computer vision autonomous tracking drone."
  },
  {
    "term": "Traxxas",
    "aliases": [
      "Slash",
      "X-Maxx",
      "Rustler",
      "T-Maxx"
    ],
    "owner": "Traxxas LP",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "RC monster truck chassis designs and wordmarks."
  },
  {
    "term": "Arrma",
    "aliases": [
      "Kraton",
      "Typhon",
      "Infraction",
      "Felony"
    ],
    "owner": "Horizon Hobby, LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "High-speed brushless bash RC cars."
  },
  {
    "term": "Axial",
    "aliases": [
      "SCX10",
      "SCX24",
      "Capra Rock Crawler"
    ],
    "owner": "Horizon Hobby, LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Scale rock crawling off-road chassis patents."
  },
  {
    "term": "Jellycat",
    "aliases": [
      "Bashful Bunny",
      "Amuseable",
      "Jellycat London"
    ],
    "owner": "Jellycat Limited",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Soft plush bunny with long droopy ears and smiling food plushies."
  },
  {
    "term": "Steiff",
    "aliases": [
      "Button in Ear",
      "Knopf im Ohr",
      "Teddy Bear Steiff"
    ],
    "owner": "Margarete Steiff GmbH",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Yellow fabric tag with metal ear button trademark."
  },
  {
    "term": "Ty Beanie Babies",
    "aliases": [
      "Beanie Baby",
      "Ty Heart Tag",
      "Beanie Boos"
    ],
    "owner": "Ty Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Red heart cardboard tag attached to plush animals."
  },
  {
    "term": "Build-A-Bear",
    "aliases": [
      "Build-A-Bear Workshop",
      "Heart Ceremony"
    ],
    "owner": "Build-A-Bear Workshop, Inc.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Custom stuffed teddy bear retail experience."
  },
  {
    "term": "Calico Critters",
    "aliases": [
      "Sylvanian Families",
      "Epoch Critters"
    ],
    "owner": "Epoch Company, Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Flocked animal miniature doll families."
  },
  {
    "term": "Bugaboo",
    "aliases": [
      "Bugaboo Fox",
      "Bugaboo Donkey",
      "Bugaboo Butterfly"
    ],
    "owner": "Bugaboo International B.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Modular stroller folding chassis design patents."
  },
  {
    "term": "Stokke",
    "aliases": [
      "Tripp Trapp",
      "Xplory Stroller",
      "Stokke Sleepi"
    ],
    "owner": "Stokke AS",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Tripp Trapp adjustable wooden high chair 3D trade dress."
  },
  {
    "term": "Babyzen",
    "aliases": [
      "YOYO Stroller",
      "YOYO2",
      "YOYO Connect"
    ],
    "owner": "Babyzen SAS (Stokke)",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Patented compact ultra-folding airline carry-on stroller frame."
  },
  {
    "term": "Uppababy",
    "aliases": [
      "Vista V2",
      "Cruz V2",
      "Uppababy Mesa"
    ],
    "owner": "Monahan Products, LLC (UPPAbaby)",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Telescoping stroller handlebar and expandable multi-child seating frame."
  },
  {
    "term": "Nuna",
    "aliases": [
      "Nuna PIPA",
      "Nuna RAVA",
      "Nuna MIXX"
    ],
    "owner": "Nuna International B.V.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "True lock infant car seat base installation mechanism."
  },
  {
    "term": "Doona",
    "aliases": [
      "Car Seat & Stroller",
      "Liki Trike"
    ],
    "owner": "Simple Parenting Ltd (Doona)",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Integrated wheels drop-down infant car seat converting to stroller patent."
  },
  {
    "term": "Ergobaby",
    "aliases": [
      "Omni 360",
      "Embrace Baby Carrier",
      "Ergonomic Carrier"
    ],
    "owner": "The ERGO Baby Carrier, Inc.",
    "category": "Utility Patent",
    "lawsuitRisk": "HIGH",
    "description": "Structured ergonomic hip-healthy bucket seat infant carrier."
  },
  {
    "term": "Longines",
    "aliases": [
      "HydroConquest",
      "Master Collection"
    ],
    "owner": "Longines Watch Co. Francillon Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Rado",
    "aliases": [
      "Captain Cook",
      "True Square",
      "High-Tech Ceramic"
    ],
    "owner": "Rado Watch Co. Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Hamilton",
    "aliases": [
      "Khaki Field",
      "Ventura",
      "Murph"
    ],
    "owner": "Hamilton International Ltd.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Certina",
    "aliases": [
      "DS Action",
      "Turtle Crest"
    ],
    "owner": "Certina SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "MEDIUM",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Mido",
    "aliases": [
      "Ocean Star",
      "Baroncelli"
    ],
    "owner": "Mido SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "MEDIUM",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Oris",
    "aliases": [
      "Aquis",
      "Big Crown Pointer Date",
      "ProPilot"
    ],
    "owner": "Oris SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Tudor",
    "aliases": [
      "Black Bay",
      "Pelagos",
      "Snowflake Hands"
    ],
    "owner": "Montres Tudor SA (Rolex)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Nomos Glashutte",
    "aliases": [
      "Nomos Tangente",
      "Nomos Metro",
      "Nomos Club Campus"
    ],
    "owner": "NOMOS Glashütte",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Grand Seiko",
    "aliases": [
      "Snowflake Dial",
      "White Birch",
      "Spring Drive"
    ],
    "owner": "Seiko Group Corporation",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Frederique Constant",
    "aliases": [
      "Highlife",
      "Heart Beat"
    ],
    "owner": "Frederique Constant SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Maurice Lacroix",
    "aliases": [
      "Aikon",
      "Masterpiece"
    ],
    "owner": "Maurice Lacroix SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Raymond Weil",
    "aliases": [
      "Freelancer",
      "Toccata"
    ],
    "owner": "Raymond Weil SA",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "MEDIUM",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Baume & Mercier",
    "aliases": [
      "Riviera",
      "Dodecagonal Bezel"
    ],
    "owner": "Baume & Mercier (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Bell & Ross",
    "aliases": [
      "BR 03",
      "Circle in Square"
    ],
    "owner": "Bell & Ross",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Ulysse Nardin",
    "aliases": [
      "Freak",
      "Marine Chronometer"
    ],
    "owner": "Ulysse Nardin (Kering)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Zenith",
    "aliases": [
      "El Primero",
      "Chronomaster",
      "Tri-Color Dials"
    ],
    "owner": "Zenith SA (LVMH)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Girard-Perregaux",
    "aliases": [
      "Laureato",
      "Octagonal Bezel on Circle"
    ],
    "owner": "Sowind Group (Kering)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Glashutte Original",
    "aliases": [
      "PanoMaticLunar",
      "SeaQ"
    ],
    "owner": "Glashütter Uhrenbetrieb GmbH",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Montblanc",
    "aliases": [
      "Meisterstuck",
      "White Star",
      "Starwalker"
    ],
    "owner": "Montblanc-Simplo GmbH (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "S.T. Dupont",
    "aliases": [
      "Ligne 2",
      "Dupont Cling",
      "Diamond Head"
    ],
    "owner": "S.T. Dupont S.A.",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Dunhill",
    "aliases": [
      "Rollagas",
      "Dunhill White Spot"
    ],
    "owner": "Alfred Dunhill, Ltd. (Richemont)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "HIGH",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Chubbies",
    "aliases": [
      "Chubbies Shorts",
      "5.5 Inch Inseam"
    ],
    "owner": "Chubbies, Inc. (Solo Brands)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Birddogs",
    "aliases": [
      "Built-in Underwear Gym Shorts",
      "Birddog Pants"
    ],
    "owner": "Birddogs, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "True Classic",
    "aliases": [
      "True Classic Tees",
      "Fitted Crew Neck"
    ],
    "owner": "True Classic Tees, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Fresh Clean Tees",
    "aliases": [
      "Fresh Clean Threads"
    ],
    "owner": "Fresh Clean Tees LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Bylt Basics",
    "aliases": [
      "BYLT Premium Basics",
      "Drop-Cut",
      "Lux Blend"
    ],
    "owner": "BYLT Basics, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Cuts Clothing",
    "aliases": [
      "AO Curve Hem",
      "Tomboy Tee"
    ],
    "owner": "Cuts Clothing, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Buck Mason",
    "aliases": [
      "Curved Hem Slub",
      "Felted Wool"
    ],
    "owner": "Buck Mason LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Untuckit",
    "aliases": [
      "Wrinkle Free Shirt",
      "Sailboat Logo"
    ],
    "owner": "Untuckit LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Mizzen+Main",
    "aliases": [
      "Leeward Dress Shirt",
      "Performance Fabric Dress Shirt"
    ],
    "owner": "Mizzen and Main LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "State Cashmere",
    "aliases": [
      "Inner Mongolia Cashmere"
    ],
    "owner": "State Cashmere LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "MEDIUM",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Naadam",
    "aliases": [
      "Sustainable Mongolian Cashmere"
    ],
    "owner": "Naadam Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Quince",
    "aliases": [
      "$50 Mongolian Cashmere",
      "Washable Silk"
    ],
    "owner": "Last Brand, Inc. (Quince)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Everlane",
    "aliases": [
      "The Day Glove",
      "Radical Transparency"
    ],
    "owner": "Everlane, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Reformation",
    "aliases": [
      "Ref Dresses",
      "Sustainable Fashion Ref"
    ],
    "owner": "Reformation",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Aritzia",
    "aliases": [
      "Super Puff",
      "Wilfred",
      "Babaton",
      "Sunday Best",
      "TNA"
    ],
    "owner": "Aritzia LP",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Shark",
    "aliases": [
      "Shark FlexStyle",
      "Shark HydroVac",
      "Shark IQ Robot"
    ],
    "owner": "SharkNinja Operating LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Tech / Gadget"
  },
  {
    "term": "Cosori",
    "aliases": [
      "Air Fryer Dual Blaze",
      "TurboBlaze"
    ],
    "owner": "Arovast Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Levoit",
    "aliases": [
      "Core 300",
      "VortexAir",
      "Air Purifier Levoit"
    ],
    "owner": "Arovast Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Dreo",
    "aliases": [
      "PolyFan",
      "Falcon Flow",
      "Tower Fan Dreo"
    ],
    "owner": "Shenzhen Hesung Innovation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Roborock",
    "aliases": [
      "Roborock S7",
      "Roborock S8",
      "Dyad Pro"
    ],
    "owner": "Beijing Roborock Technology Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Tech / Gadget"
  },
  {
    "term": "Ecovacs",
    "aliases": [
      "DEEBOT T20",
      "Omni Station"
    ],
    "owner": "Ecovacs Robotics Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Dreame",
    "aliases": [
      "DreameBot L20",
      "Dreame Hair Glory"
    ],
    "owner": "Dreame Technology (Suzhou) Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Tineco",
    "aliases": [
      "Floor One S5",
      "Pure One S15",
      "Wet Dry Vacuum"
    ],
    "owner": "Tineco Intelligent Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Bissell",
    "aliases": [
      "Little Green",
      "SpotClean Pro",
      "CrossWave"
    ],
    "owner": "Bissell Homecare, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Tech / Gadget"
  },
  {
    "term": "Brooks Running",
    "aliases": [
      "Ghost 15",
      "Adrenaline GTS",
      "Glycerin"
    ],
    "owner": "Brooks Sports, Inc. (Berkshire)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Saucony",
    "aliases": [
      "Endorphin Speed",
      "Kinvara",
      "Triumph",
      "River Creek Logo"
    ],
    "owner": "Wolverine World Wide, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Altra Running",
    "aliases": [
      "Lone Peak",
      "Torin",
      "FootShape Toe Box",
      "Zero Drop"
    ],
    "owner": "VF Outdoor, LLC",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Fashion / Footwear"
  },
  {
    "term": "La Sportiva",
    "aliases": [
      "Bushido",
      "Solution Climbing Shoe",
      "Olimpo Logo"
    ],
    "owner": "La Sportiva S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Scarpa",
    "aliases": [
      "Vapor V",
      "Instinct VS",
      "Mojito"
    ],
    "owner": "Calzaturificio S.C.A.R.P.A. S.p.A.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Black Diamond",
    "aliases": [
      "Camalot",
      "Spot Headlamp",
      "Distance Carbon"
    ],
    "owner": "Black Diamond Equipment, Ltd.",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Utility Patent"
  },
  {
    "term": "Petzl",
    "aliases": [
      "GRIGRI",
      "TIKKA",
      "Petzl Carabiner"
    ],
    "owner": "Petzl Distribution",
    "category": "Utility Patent",
    "lawsuitRisk": "EXTREME",
    "description": "Utility Patent"
  },
  {
    "term": "Mammut",
    "aliases": [
      "Eiger Extreme",
      "Mammoth Logo"
    ],
    "owner": "Mammut Sports Group AG",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Ortovox",
    "aliases": [
      "Diract Voice",
      "Merino Mountain"
    ],
    "owner": "Ortovox Sportartikel GmbH",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tech / Gadget"
  },
  {
    "term": "Deuter",
    "aliases": [
      "Aircontact",
      "Speed Lite"
    ],
    "owner": "Deuter Sport GmbH",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Fashion / Footwear"
  },
  {
    "term": "Maison Francis Kurkdjian",
    "aliases": [
      "Baccarat Rouge 540",
      "Grand Soir",
      "Aqua Universalis"
    ],
    "owner": "LVMH",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Byredo",
    "aliases": [
      "Gypsy Water",
      "Bal d'Afrique",
      "Mojave Ghost"
    ],
    "owner": "Puig (Byredo)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Diptyque",
    "aliases": [
      "Baies Candle",
      "Philosykos",
      "Do Son",
      "Oval Label"
    ],
    "owner": "Diptyque Paris (Manzanita)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Le Labo",
    "aliases": [
      "Santal 33",
      "Another 13",
      "Rose 31",
      "The Noir 29"
    ],
    "owner": "Le Labo (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Jo Malone",
    "aliases": [
      "Wood Sage & Sea Salt",
      "English Pear & Freesia",
      "Cream Box Black Ribbon"
    ],
    "owner": "Jo Malone London (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Tom Ford",
    "aliases": [
      "Lost Cherry",
      "Tobacco Vanille",
      "Oud Wood",
      "Black Orchid"
    ],
    "owner": "Tom Ford (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Creed",
    "aliases": [
      "Aventus",
      "Silver Mountain Water",
      "Green Irish Tweed"
    ],
    "owner": "Kering Beauté (Creed)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Parfums de Marly",
    "aliases": [
      "Delina",
      "Layton",
      "Sedley"
    ],
    "owner": "Parfums de Marly",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Kilian Paris",
    "aliases": [
      "Love Don't Be Shy",
      "Angels' Share",
      "Black Phantom"
    ],
    "owner": "By Kilian (Estee Lauder)",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Luxury & Lifestyle"
  },
  {
    "term": "Thrasher",
    "aliases": [],
    "owner": "Thrasher IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Thrasher. Monitored for trademark compliance."
  },
  {
    "term": "HUF",
    "aliases": [],
    "owner": "HUF IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: HUF. Monitored for trademark compliance."
  },
  {
    "term": "Volcom",
    "aliases": [],
    "owner": "Volcom IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Volcom. Monitored for trademark compliance."
  },
  {
    "term": "Element",
    "aliases": [],
    "owner": "Element IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Element. Monitored for trademark compliance."
  },
  {
    "term": "Santa Cruz",
    "aliases": [],
    "owner": "Santa Cruz IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Santa Cruz. Monitored for trademark compliance."
  },
  {
    "term": "Independent Truck",
    "aliases": [],
    "owner": "Independent Truck IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Independent Truck. Monitored for trademark compliance."
  },
  {
    "term": "Spitfire Wheels",
    "aliases": [],
    "owner": "Spitfire Wheels IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Spitfire Wheels. Monitored for trademark compliance."
  },
  {
    "term": "Bones Wheels",
    "aliases": [],
    "owner": "Bones Wheels IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bones Wheels. Monitored for trademark compliance."
  },
  {
    "term": "Zero Skateboards",
    "aliases": [],
    "owner": "Zero Skateboards IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Zero Skateboards. Monitored for trademark compliance."
  },
  {
    "term": "Girl Skateboards",
    "aliases": [],
    "owner": "Girl Skateboards IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Girl Skateboards. Monitored for trademark compliance."
  },
  {
    "term": "Baker Skateboards",
    "aliases": [],
    "owner": "Baker Skateboards IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Baker Skateboards. Monitored for trademark compliance."
  },
  {
    "term": "Alien Workshop",
    "aliases": [],
    "owner": "Alien Workshop IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Alien Workshop. Monitored for trademark compliance."
  },
  {
    "term": "Obey",
    "aliases": [],
    "owner": "Obey IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Obey. Monitored for trademark compliance."
  },
  {
    "term": "Brixton",
    "aliases": [],
    "owner": "Brixton IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Brixton. Monitored for trademark compliance."
  },
  {
    "term": "Diamond Supply Co",
    "aliases": [],
    "owner": "Diamond Supply Co IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Diamond Supply Co. Monitored for trademark compliance."
  },
  {
    "term": "The Hundreds",
    "aliases": [],
    "owner": "The Hundreds IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: The Hundreds. Monitored for trademark compliance."
  },
  {
    "term": "Lafayette",
    "aliases": [],
    "owner": "Lafayette IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Lafayette. Monitored for trademark compliance."
  },
  {
    "term": "Butter Goods",
    "aliases": [],
    "owner": "Butter Goods IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Butter Goods. Monitored for trademark compliance."
  },
  {
    "term": "Dime MTL",
    "aliases": [],
    "owner": "Dime MTL IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Dime MTL. Monitored for trademark compliance."
  },
  {
    "term": "Polar Skate Co",
    "aliases": [],
    "owner": "Polar Skate Co IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Polar Skate Co. Monitored for trademark compliance."
  },
  {
    "term": "Alltimers",
    "aliases": [],
    "owner": "Alltimers IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Alltimers. Monitored for trademark compliance."
  },
  {
    "term": "Bronze 56K",
    "aliases": [],
    "owner": "Bronze 56K IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bronze 56K. Monitored for trademark compliance."
  },
  {
    "term": "Fucking Awesome",
    "aliases": [],
    "owner": "Fucking Awesome IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Fucking Awesome. Monitored for trademark compliance."
  },
  {
    "term": "Hockey Skateboards",
    "aliases": [],
    "owner": "Hockey Skateboards IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hockey Skateboards. Monitored for trademark compliance."
  },
  {
    "term": "Frankies Bikinis",
    "aliases": [],
    "owner": "Frankies Bikinis IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Frankies Bikinis. Monitored for trademark compliance."
  },
  {
    "term": "Triangl",
    "aliases": [],
    "owner": "Triangl IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Triangl. Monitored for trademark compliance."
  },
  {
    "term": "Monday Swimwear",
    "aliases": [],
    "owner": "Monday Swimwear IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Monday Swimwear. Monitored for trademark compliance."
  },
  {
    "term": "Kulani Kinis",
    "aliases": [],
    "owner": "Kulani Kinis IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kulani Kinis. Monitored for trademark compliance."
  },
  {
    "term": "Boutine LA",
    "aliases": [],
    "owner": "Boutine LA IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Boutine LA. Monitored for trademark compliance."
  },
  {
    "term": "White Fox Boutique",
    "aliases": [],
    "owner": "White Fox Boutique IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: White Fox Boutique. Monitored for trademark compliance."
  },
  {
    "term": "Tiger Mist",
    "aliases": [],
    "owner": "Tiger Mist IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tiger Mist. Monitored for trademark compliance."
  },
  {
    "term": "Meshki",
    "aliases": [],
    "owner": "Meshki IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Meshki. Monitored for trademark compliance."
  },
  {
    "term": "Princess Polly",
    "aliases": [],
    "owner": "Princess Polly IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Princess Polly. Monitored for trademark compliance."
  },
  {
    "term": "Oh Polly",
    "aliases": [],
    "owner": "Oh Polly IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Oh Polly. Monitored for trademark compliance."
  },
  {
    "term": "Club L London",
    "aliases": [],
    "owner": "Club L London IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Club L London. Monitored for trademark compliance."
  },
  {
    "term": "House of CB",
    "aliases": [],
    "owner": "House of CB IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: House of CB. Monitored for trademark compliance."
  },
  {
    "term": "Missguided",
    "aliases": [],
    "owner": "Missguided IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Missguided. Monitored for trademark compliance."
  },
  {
    "term": "PrettyLittleThing",
    "aliases": [],
    "owner": "PrettyLittleThing IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: PrettyLittleThing. Monitored for trademark compliance."
  },
  {
    "term": "Showpo",
    "aliases": [],
    "owner": "Showpo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Showpo. Monitored for trademark compliance."
  },
  {
    "term": "Hello Molly",
    "aliases": [],
    "owner": "Hello Molly IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hello Molly. Monitored for trademark compliance."
  },
  {
    "term": "Beginning Boutique",
    "aliases": [],
    "owner": "Beginning Boutique IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Beginning Boutique. Monitored for trademark compliance."
  },
  {
    "term": "Dolls Kill",
    "aliases": [],
    "owner": "Dolls Kill IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Dolls Kill. Monitored for trademark compliance."
  },
  {
    "term": "Killstar",
    "aliases": [],
    "owner": "Killstar IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Killstar. Monitored for trademark compliance."
  },
  {
    "term": "Victoria's Secret",
    "aliases": [],
    "owner": "Victoria's Secret IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Victoria's Secret. Monitored for trademark compliance."
  },
  {
    "term": "Victoria's Secret PINK",
    "aliases": [
      "VS PINK",
      "Love PINK"
    ],
    "owner": "PINK IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Victoria's Secret PINK. Monitored for trademark compliance."
  },
  {
    "term": "Savage X Fenty",
    "aliases": [],
    "owner": "Savage X Fenty IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Savage X Fenty. Monitored for trademark compliance."
  },
  {
    "term": "Intimissimi",
    "aliases": [],
    "owner": "Intimissimi IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Intimissimi. Monitored for trademark compliance."
  },
  {
    "term": "La Perla",
    "aliases": [],
    "owner": "La Perla IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: La Perla. Monitored for trademark compliance."
  },
  {
    "term": "Agent Provocateur",
    "aliases": [],
    "owner": "Agent Provocateur IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Agent Provocateur. Monitored for trademark compliance."
  },
  {
    "term": "Bluebella",
    "aliases": [],
    "owner": "Bluebella IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bluebella. Monitored for trademark compliance."
  },
  {
    "term": "Cosabella",
    "aliases": [],
    "owner": "Cosabella IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cosabella. Monitored for trademark compliance."
  },
  {
    "term": "Hank Panky",
    "aliases": [],
    "owner": "Hank Panky IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hank Panky. Monitored for trademark compliance."
  },
  {
    "term": "Wacoal",
    "aliases": [],
    "owner": "Wacoal IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wacoal. Monitored for trademark compliance."
  },
  {
    "term": "Chantelle",
    "aliases": [],
    "owner": "Chantelle IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Chantelle. Monitored for trademark compliance."
  },
  {
    "term": "Natori",
    "aliases": [],
    "owner": "Natori IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Natori. Monitored for trademark compliance."
  },
  {
    "term": "Aubade",
    "aliases": [],
    "owner": "Aubade IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Aubade. Monitored for trademark compliance."
  },
  {
    "term": "Suitsupply",
    "aliases": [],
    "owner": "Suitsupply IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Suitsupply. Monitored for trademark compliance."
  },
  {
    "term": "Bonobos",
    "aliases": [],
    "owner": "Bonobos IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bonobos. Monitored for trademark compliance."
  },
  {
    "term": "Indochino",
    "aliases": [],
    "owner": "Indochino IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Indochino. Monitored for trademark compliance."
  },
  {
    "term": "Charles Tyrwhitt",
    "aliases": [],
    "owner": "Charles Tyrwhitt IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Charles Tyrwhitt. Monitored for trademark compliance."
  },
  {
    "term": "Brooks Brothers",
    "aliases": [],
    "owner": "Brooks Brothers IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Brooks Brothers. Monitored for trademark compliance."
  },
  {
    "term": "J.Crew",
    "aliases": [],
    "owner": "J.Crew IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: J.Crew. Monitored for trademark compliance."
  },
  {
    "term": "Madewell",
    "aliases": [],
    "owner": "Madewell IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Madewell. Monitored for trademark compliance."
  },
  {
    "term": "Club Monaco",
    "aliases": [],
    "owner": "Club Monaco IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Club Monaco. Monitored for trademark compliance."
  },
  {
    "term": "Ted Baker",
    "aliases": [],
    "owner": "Ted Baker IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ted Baker. Monitored for trademark compliance."
  },
  {
    "term": "Reiss",
    "aliases": [],
    "owner": "Reiss IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Reiss. Monitored for trademark compliance."
  },
  {
    "term": "Hawes & Curtis",
    "aliases": [],
    "owner": "Hawes & Curtis IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hawes & Curtis. Monitored for trademark compliance."
  },
  {
    "term": "T.M.Lewin",
    "aliases": [],
    "owner": "T.M.Lewin IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: T.M.Lewin. Monitored for trademark compliance."
  },
  {
    "term": "Paul Smith",
    "aliases": [],
    "owner": "Paul Smith IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Paul Smith. Monitored for trademark compliance."
  },
  {
    "term": "Hackett",
    "aliases": [],
    "owner": "Hackett IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hackett. Monitored for trademark compliance."
  },
  {
    "term": "Wrangler",
    "aliases": [],
    "owner": "Wrangler IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wrangler. Monitored for trademark compliance."
  },
  {
    "term": "Lee",
    "aliases": [],
    "owner": "Lee IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Lee. Monitored for trademark compliance."
  },
  {
    "term": "G-Star RAW",
    "aliases": [],
    "owner": "G-Star RAW IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: G-Star RAW. Monitored for trademark compliance."
  },
  {
    "term": "True Religion",
    "aliases": [],
    "owner": "True Religion IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: True Religion. Monitored for trademark compliance."
  },
  {
    "term": "Nudie Jeans",
    "aliases": [],
    "owner": "Nudie Jeans IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Nudie Jeans. Monitored for trademark compliance."
  },
  {
    "term": "AG Jeans",
    "aliases": [],
    "owner": "AG Jeans IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: AG Jeans. Monitored for trademark compliance."
  },
  {
    "term": "7 For All Mankind",
    "aliases": [],
    "owner": "7 For All Mankind IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: 7 For All Mankind. Monitored for trademark compliance."
  },
  {
    "term": "Citizens of Humanity",
    "aliases": [],
    "owner": "Citizens of Humanity IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Citizens of Humanity. Monitored for trademark compliance."
  },
  {
    "term": "PAIGE",
    "aliases": [],
    "owner": "PAIGE IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: PAIGE. Monitored for trademark compliance."
  },
  {
    "term": "Mother Denim",
    "aliases": [],
    "owner": "Mother Denim IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mother Denim. Monitored for trademark compliance."
  },
  {
    "term": "Frame Denim",
    "aliases": [],
    "owner": "Frame Denim IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Frame Denim. Monitored for trademark compliance."
  },
  {
    "term": "J Brand",
    "aliases": [],
    "owner": "J Brand IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: J Brand. Monitored for trademark compliance."
  },
  {
    "term": "Ksubi",
    "aliases": [],
    "owner": "Ksubi IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ksubi. Monitored for trademark compliance."
  },
  {
    "term": "R13",
    "aliases": [],
    "owner": "R13 IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: R13. Monitored for trademark compliance."
  },
  {
    "term": "Havaianas",
    "aliases": [],
    "owner": "Havaianas IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Havaianas. Monitored for trademark compliance."
  },
  {
    "term": "Ipanema",
    "aliases": [],
    "owner": "Ipanema IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ipanema. Monitored for trademark compliance."
  },
  {
    "term": "FitFlop",
    "aliases": [],
    "owner": "FitFlop IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: FitFlop. Monitored for trademark compliance."
  },
  {
    "term": "Sanuk",
    "aliases": [],
    "owner": "Sanuk IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sanuk. Monitored for trademark compliance."
  },
  {
    "term": "Teva",
    "aliases": [],
    "owner": "Teva IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Teva. Monitored for trademark compliance."
  },
  {
    "term": "Chaco",
    "aliases": [],
    "owner": "Chaco IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Chaco. Monitored for trademark compliance."
  },
  {
    "term": "Keen",
    "aliases": [],
    "owner": "Keen IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Keen. Monitored for trademark compliance."
  },
  {
    "term": "Merrell",
    "aliases": [],
    "owner": "Merrell IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Merrell. Monitored for trademark compliance."
  },
  {
    "term": "Columbia",
    "aliases": [],
    "owner": "Columbia IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Columbia. Monitored for trademark compliance."
  },
  {
    "term": "Sorel",
    "aliases": [],
    "owner": "Sorel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sorel. Monitored for trademark compliance."
  },
  {
    "term": "Moon Boot",
    "aliases": [],
    "owner": "Moon Boot IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Moon Boot. Monitored for trademark compliance."
  },
  {
    "term": "Bogs",
    "aliases": [],
    "owner": "Bogs IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bogs. Monitored for trademark compliance."
  },
  {
    "term": "Kamik",
    "aliases": [],
    "owner": "Kamik IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kamik. Monitored for trademark compliance."
  },
  {
    "term": "Muck Boot",
    "aliases": [],
    "owner": "Muck Boot IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Muck Boot. Monitored for trademark compliance."
  },
  {
    "term": "Xtratuf",
    "aliases": [],
    "owner": "Xtratuf IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Xtratuf. Monitored for trademark compliance."
  },
  {
    "term": "Sebago",
    "aliases": [],
    "owner": "Sebago IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sebago. Monitored for trademark compliance."
  },
  {
    "term": "K-Swiss",
    "aliases": [],
    "owner": "K-Swiss IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: K-Swiss. Monitored for trademark compliance."
  },
  {
    "term": "Fila",
    "aliases": [],
    "owner": "Fila IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Fila. Monitored for trademark compliance."
  },
  {
    "term": "Ellesse",
    "aliases": [],
    "owner": "Ellesse IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ellesse. Monitored for trademark compliance."
  },
  {
    "term": "Sergio Tacchini",
    "aliases": [],
    "owner": "Sergio Tacchini IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sergio Tacchini. Monitored for trademark compliance."
  },
  {
    "term": "Kappa",
    "aliases": [],
    "owner": "Kappa IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kappa. Monitored for trademark compliance."
  },
  {
    "term": "Lotto",
    "aliases": [],
    "owner": "Lotto IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Lotto. Monitored for trademark compliance."
  },
  {
    "term": "Diadora",
    "aliases": [],
    "owner": "Diadora IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Diadora. Monitored for trademark compliance."
  },
  {
    "term": "Le Coq Sportif",
    "aliases": [],
    "owner": "Le Coq Sportif IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Le Coq Sportif. Monitored for trademark compliance."
  },
  {
    "term": "Feiyue",
    "aliases": [],
    "owner": "Feiyue IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Feiyue. Monitored for trademark compliance."
  },
  {
    "term": "Alaïa",
    "aliases": [],
    "owner": "Alaïa IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Alaïa. Monitored for trademark compliance."
  },
  {
    "term": "Maison Kitsuné",
    "aliases": [],
    "owner": "Maison Kitsuné IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Maison Kitsuné. Monitored for trademark compliance."
  },
  {
    "term": "Isabel Marant",
    "aliases": [],
    "owner": "Isabel Marant IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Isabel Marant. Monitored for trademark compliance."
  },
  {
    "term": "Anine Bing",
    "aliases": [],
    "owner": "Anine Bing IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Anine Bing. Monitored for trademark compliance."
  },
  {
    "term": "Toteme",
    "aliases": [],
    "owner": "Toteme IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Toteme. Monitored for trademark compliance."
  },
  {
    "term": "Khaite",
    "aliases": [],
    "owner": "Khaite IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Khaite. Monitored for trademark compliance."
  },
  {
    "term": "The Row",
    "aliases": [],
    "owner": "The Row IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: The Row. Monitored for trademark compliance."
  },
  {
    "term": "Gabriela Hearst",
    "aliases": [],
    "owner": "Gabriela Hearst IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Gabriela Hearst. Monitored for trademark compliance."
  },
  {
    "term": "Proenza Schouler",
    "aliases": [],
    "owner": "Proenza Schouler IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Proenza Schouler. Monitored for trademark compliance."
  },
  {
    "term": "Altuzarra",
    "aliases": [],
    "owner": "Altuzarra IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Altuzarra. Monitored for trademark compliance."
  },
  {
    "term": "Christopher Kane",
    "aliases": [],
    "owner": "Christopher Kane IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Christopher Kane. Monitored for trademark compliance."
  },
  {
    "term": "JW Anderson",
    "aliases": [],
    "owner": "JW Anderson IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: JW Anderson. Monitored for trademark compliance."
  },
  {
    "term": "Simone Rocha",
    "aliases": [],
    "owner": "Simone Rocha IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Simone Rocha. Monitored for trademark compliance."
  },
  {
    "term": "Cecilie Bahnsen",
    "aliases": [],
    "owner": "Cecilie Bahnsen IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cecilie Bahnsen. Monitored for trademark compliance."
  },
  {
    "term": "Coperni",
    "aliases": [],
    "owner": "Coperni IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Coperni. Monitored for trademark compliance."
  },
  {
    "term": "Marine Serre",
    "aliases": [],
    "owner": "Marine Serre IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Marine Serre. Monitored for trademark compliance."
  },
  {
    "term": "Courrèges",
    "aliases": [],
    "owner": "Courrèges IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Courrèges. Monitored for trademark compliance."
  },
  {
    "term": "Paco Rabanne",
    "aliases": [],
    "owner": "Paco Rabanne IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Paco Rabanne. Monitored for trademark compliance."
  },
  {
    "term": "Mugler",
    "aliases": [],
    "owner": "Mugler IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mugler. Monitored for trademark compliance."
  },
  {
    "term": "Jean Paul Gaultier",
    "aliases": [],
    "owner": "Jean Paul Gaultier IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Jean Paul Gaultier. Monitored for trademark compliance."
  },
  {
    "term": "Dries Van Noten",
    "aliases": [],
    "owner": "Dries Van Noten IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Dries Van Noten. Monitored for trademark compliance."
  },
  {
    "term": "Ann Demeulemeester",
    "aliases": [],
    "owner": "Ann Demeulemeester IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ann Demeulemeester. Monitored for trademark compliance."
  },
  {
    "term": "Haider Ackermann",
    "aliases": [],
    "owner": "Haider Ackermann IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Haider Ackermann. Monitored for trademark compliance."
  },
  {
    "term": "Yohji Yamamoto",
    "aliases": [],
    "owner": "Yohji Yamamoto IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Yohji Yamamoto. Monitored for trademark compliance."
  },
  {
    "term": "Issey Miyake",
    "aliases": [],
    "owner": "Issey Miyake IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Issey Miyake. Monitored for trademark compliance."
  },
  {
    "term": "Comme des Garçons",
    "aliases": [],
    "owner": "Comme des Garçons IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Comme des Garçons. Monitored for trademark compliance."
  },
  {
    "term": "Junya Watanabe",
    "aliases": [],
    "owner": "Junya Watanabe IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Junya Watanabe. Monitored for trademark compliance."
  },
  {
    "term": "Sacai",
    "aliases": [],
    "owner": "Sacai IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sacai. Monitored for trademark compliance."
  },
  {
    "term": "Undercover",
    "aliases": [],
    "owner": "Undercover IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Undercover. Monitored for trademark compliance."
  },
  {
    "term": "Visvim",
    "aliases": [],
    "owner": "Visvim IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Visvim. Monitored for trademark compliance."
  },
  {
    "term": "Kapital",
    "aliases": [],
    "owner": "Kapital IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kapital. Monitored for trademark compliance."
  },
  {
    "term": "Mastermind Japan",
    "aliases": [],
    "owner": "Mastermind Japan IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mastermind Japan. Monitored for trademark compliance."
  },
  {
    "term": "Neighborhood",
    "aliases": [],
    "owner": "Neighborhood IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Neighborhood. Monitored for trademark compliance."
  },
  {
    "term": "WTAPS",
    "aliases": [],
    "owner": "WTAPS IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: WTAPS. Monitored for trademark compliance."
  },
  {
    "term": "Human Made",
    "aliases": [],
    "owner": "Human Made IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Human Made. Monitored for trademark compliance."
  },
  {
    "term": "Fragment Design",
    "aliases": [],
    "owner": "Fragment Design IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Fragment Design. Monitored for trademark compliance."
  },
  {
    "term": "Sophnet",
    "aliases": [],
    "owner": "Sophnet IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sophnet. Monitored for trademark compliance."
  },
  {
    "term": "Cav Empt",
    "aliases": [],
    "owner": "Cav Empt IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cav Empt. Monitored for trademark compliance."
  },
  {
    "term": "Mansur Gavriel",
    "aliases": [],
    "owner": "Mansur Gavriel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mansur Gavriel. Monitored for trademark compliance."
  },
  {
    "term": "Staud",
    "aliases": [],
    "owner": "Staud IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Staud. Monitored for trademark compliance."
  },
  {
    "term": "Cult Gaia",
    "aliases": [],
    "owner": "Cult Gaia IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cult Gaia. Monitored for trademark compliance."
  },
  {
    "term": "Polène",
    "aliases": [],
    "owner": "Polène IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Polène. Monitored for trademark compliance."
  },
  {
    "term": "Songmont",
    "aliases": [],
    "owner": "Songmont IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Songmont. Monitored for trademark compliance."
  },
  {
    "term": "Demellier",
    "aliases": [],
    "owner": "Demellier IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Demellier. Monitored for trademark compliance."
  },
  {
    "term": "Strathberry",
    "aliases": [],
    "owner": "Strathberry IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Strathberry. Monitored for trademark compliance."
  },
  {
    "term": "Wandler",
    "aliases": [],
    "owner": "Wandler IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wandler. Monitored for trademark compliance."
  },
  {
    "term": "By Far",
    "aliases": [],
    "owner": "By Far IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: By Far. Monitored for trademark compliance."
  },
  {
    "term": "Elleme",
    "aliases": [],
    "owner": "Elleme IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Elleme. Monitored for trademark compliance."
  },
  {
    "term": "Aesther Ekme",
    "aliases": [],
    "owner": "Aesther Ekme IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Aesther Ekme. Monitored for trademark compliance."
  },
  {
    "term": "Loro Piana",
    "aliases": [],
    "owner": "Loro Piana IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Loro Piana. Monitored for trademark compliance."
  },
  {
    "term": "Brunello Cucinelli",
    "aliases": [],
    "owner": "Brunello Cucinelli IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Brunello Cucinelli. Monitored for trademark compliance."
  },
  {
    "term": "Berluti",
    "aliases": [],
    "owner": "Berluti IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Berluti. Monitored for trademark compliance."
  },
  {
    "term": "Valextra",
    "aliases": [],
    "owner": "Valextra IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Valextra. Monitored for trademark compliance."
  },
  {
    "term": "Delvaux",
    "aliases": [],
    "owner": "Delvaux IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Delvaux. Monitored for trademark compliance."
  },
  {
    "term": "Moynat",
    "aliases": [],
    "owner": "Moynat IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Moynat. Monitored for trademark compliance."
  },
  {
    "term": "Mark Cross",
    "aliases": [],
    "owner": "Mark Cross IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mark Cross. Monitored for trademark compliance."
  },
  {
    "term": "Fontana Milano",
    "aliases": [],
    "owner": "Fontana Milano IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Fontana Milano. Monitored for trademark compliance."
  },
  {
    "term": "Serapian",
    "aliases": [],
    "owner": "Serapian IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Serapian. Monitored for trademark compliance."
  },
  {
    "term": "Smythson",
    "aliases": [],
    "owner": "Smythson IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Smythson. Monitored for trademark compliance."
  },
  {
    "term": "Aspinal of London",
    "aliases": [],
    "owner": "Aspinal of London IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Aspinal of London. Monitored for trademark compliance."
  },
  {
    "term": "Le Specs",
    "aliases": [],
    "owner": "Le Specs IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Le Specs. Monitored for trademark compliance."
  },
  {
    "term": "Quay Australia",
    "aliases": [],
    "owner": "Quay Australia IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Quay Australia. Monitored for trademark compliance."
  },
  {
    "term": "Blenders Eyewear",
    "aliases": [],
    "owner": "Blenders Eyewear IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Blenders Eyewear. Monitored for trademark compliance."
  },
  {
    "term": "Diff Eyewear",
    "aliases": [],
    "owner": "Diff Eyewear IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Diff Eyewear. Monitored for trademark compliance."
  },
  {
    "term": "Goodr",
    "aliases": [],
    "owner": "Goodr IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Goodr. Monitored for trademark compliance."
  },
  {
    "term": "Shady Rays",
    "aliases": [],
    "owner": "Shady Rays IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Shady Rays. Monitored for trademark compliance."
  },
  {
    "term": "Privé Revaux",
    "aliases": [],
    "owner": "Privé Revaux IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Privé Revaux. Monitored for trademark compliance."
  },
  {
    "term": "Sunski",
    "aliases": [],
    "owner": "Sunski IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sunski. Monitored for trademark compliance."
  },
  {
    "term": "Kaenon",
    "aliases": [],
    "owner": "Kaenon IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kaenon. Monitored for trademark compliance."
  },
  {
    "term": "Smith Optics",
    "aliases": [],
    "owner": "Smith Optics IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Smith Optics. Monitored for trademark compliance."
  },
  {
    "term": "Spy Optic",
    "aliases": [],
    "owner": "Spy Optic IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Spy Optic. Monitored for trademark compliance."
  },
  {
    "term": "Dragon Alliance",
    "aliases": [],
    "owner": "Dragon Alliance IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Dragon Alliance. Monitored for trademark compliance."
  },
  {
    "term": "Electric California",
    "aliases": [],
    "owner": "Electric California IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Electric California. Monitored for trademark compliance."
  },
  {
    "term": "VonZipper",
    "aliases": [],
    "owner": "VonZipper IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: VonZipper. Monitored for trademark compliance."
  },
  {
    "term": "Biossance",
    "aliases": [],
    "owner": "Biossance IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Biossance. Monitored for trademark compliance."
  },
  {
    "term": "Farmacy",
    "aliases": [],
    "owner": "Farmacy IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Farmacy. Monitored for trademark compliance."
  },
  {
    "term": "Herbivore Botanicals",
    "aliases": [],
    "owner": "Herbivore Botanicals IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Herbivore Botanicals. Monitored for trademark compliance."
  },
  {
    "term": "Youth to the People",
    "aliases": [],
    "owner": "Youth to the People IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Youth to the People. Monitored for trademark compliance."
  },
  {
    "term": "First Aid Beauty",
    "aliases": [],
    "owner": "First Aid Beauty IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: First Aid Beauty. Monitored for trademark compliance."
  },
  {
    "term": "Origins",
    "aliases": [],
    "owner": "Origins IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Origins. Monitored for trademark compliance."
  },
  {
    "term": "Kiehl's",
    "aliases": [],
    "owner": "Kiehl's IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kiehl's. Monitored for trademark compliance."
  },
  {
    "term": "Clinique",
    "aliases": [],
    "owner": "Clinique IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Clinique. Monitored for trademark compliance."
  },
  {
    "term": "Estée Lauder",
    "aliases": [],
    "owner": "Estée Lauder IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Estée Lauder. Monitored for trademark compliance."
  },
  {
    "term": "Lancôme",
    "aliases": [],
    "owner": "Lancôme IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Lancôme. Monitored for trademark compliance."
  },
  {
    "term": "Shiseido",
    "aliases": [],
    "owner": "Shiseido IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Shiseido. Monitored for trademark compliance."
  },
  {
    "term": "SK-II",
    "aliases": [],
    "owner": "SK-II IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: SK-II. Monitored for trademark compliance."
  },
  {
    "term": "Sulwhasoo",
    "aliases": [],
    "owner": "Sulwhasoo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Sulwhasoo. Monitored for trademark compliance."
  },
  {
    "term": "Innisfree",
    "aliases": [],
    "owner": "Innisfree IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Innisfree. Monitored for trademark compliance."
  },
  {
    "term": "Cosrx",
    "aliases": [],
    "owner": "Cosrx IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cosrx. Monitored for trademark compliance."
  },
  {
    "term": "Beauty of Joseon",
    "aliases": [],
    "owner": "Beauty of Joseon IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Beauty of Joseon. Monitored for trademark compliance."
  },
  {
    "term": "Round Lab",
    "aliases": [],
    "owner": "Round Lab IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Round Lab. Monitored for trademark compliance."
  },
  {
    "term": "Anua",
    "aliases": [],
    "owner": "Anua IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Anua. Monitored for trademark compliance."
  },
  {
    "term": "Torriden",
    "aliases": [],
    "owner": "Torriden IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Torriden. Monitored for trademark compliance."
  },
  {
    "term": "Medicube",
    "aliases": [],
    "owner": "Medicube IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Medicube. Monitored for trademark compliance."
  },
  {
    "term": "Bioderma",
    "aliases": [],
    "owner": "Bioderma IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bioderma. Monitored for trademark compliance."
  },
  {
    "term": "La Roche-Posay",
    "aliases": [],
    "owner": "La Roche-Posay IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: La Roche-Posay. Monitored for trademark compliance."
  },
  {
    "term": "Avene",
    "aliases": [],
    "owner": "Avene IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Avene. Monitored for trademark compliance."
  },
  {
    "term": "Vichy",
    "aliases": [],
    "owner": "Vichy IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Vichy. Monitored for trademark compliance."
  },
  {
    "term": "CeraVe",
    "aliases": [],
    "owner": "CeraVe IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: CeraVe. Monitored for trademark compliance."
  },
  {
    "term": "Cetaphil",
    "aliases": [],
    "owner": "Cetaphil IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cetaphil. Monitored for trademark compliance."
  },
  {
    "term": "Eucerin",
    "aliases": [],
    "owner": "Eucerin IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Eucerin. Monitored for trademark compliance."
  },
  {
    "term": "Aquaphor",
    "aliases": [],
    "owner": "Aquaphor IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Aquaphor. Monitored for trademark compliance."
  },
  {
    "term": "Living Proof",
    "aliases": [],
    "owner": "Living Proof IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Living Proof. Monitored for trademark compliance."
  },
  {
    "term": "Color Wow",
    "aliases": [],
    "owner": "Color Wow IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Color Wow. Monitored for trademark compliance."
  },
  {
    "term": "Pureology",
    "aliases": [],
    "owner": "Pureology IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Pureology. Monitored for trademark compliance."
  },
  {
    "term": "Aveda",
    "aliases": [],
    "owner": "Aveda IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Aveda. Monitored for trademark compliance."
  },
  {
    "term": "Bumble and bumble",
    "aliases": [],
    "owner": "Bumble and bumble IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bumble and bumble. Monitored for trademark compliance."
  },
  {
    "term": "Oribe",
    "aliases": [],
    "owner": "Oribe IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Oribe. Monitored for trademark compliance."
  },
  {
    "term": "Kerastase",
    "aliases": [],
    "owner": "Kerastase IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kerastase. Monitored for trademark compliance."
  },
  {
    "term": "Redken",
    "aliases": [],
    "owner": "Redken IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Redken. Monitored for trademark compliance."
  },
  {
    "term": "Matrix",
    "aliases": [],
    "owner": "Matrix IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Matrix. Monitored for trademark compliance."
  },
  {
    "term": "Paul Mitchell",
    "aliases": [],
    "owner": "Paul Mitchell IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Paul Mitchell. Monitored for trademark compliance."
  },
  {
    "term": "Joico",
    "aliases": [],
    "owner": "Joico IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Joico. Monitored for trademark compliance."
  },
  {
    "term": "Schwarzkopf",
    "aliases": [],
    "owner": "Schwarzkopf IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Schwarzkopf. Monitored for trademark compliance."
  },
  {
    "term": "Wella",
    "aliases": [],
    "owner": "Wella IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wella. Monitored for trademark compliance."
  },
  {
    "term": "L'Oréal Professionnel",
    "aliases": [],
    "owner": "L'Oréal Professionnel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: L'Oréal Professionnel. Monitored for trademark compliance."
  },
  {
    "term": "ghd",
    "aliases": [],
    "owner": "ghd IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: ghd. Monitored for trademark compliance."
  },
  {
    "term": "BaByliss",
    "aliases": [],
    "owner": "BaByliss IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: BaByliss. Monitored for trademark compliance."
  },
  {
    "term": "T3 Micro",
    "aliases": [],
    "owner": "T3 Micro IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: T3 Micro. Monitored for trademark compliance."
  },
  {
    "term": "Hot Tools",
    "aliases": [],
    "owner": "Hot Tools IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hot Tools. Monitored for trademark compliance."
  },
  {
    "term": "Revlon One-Step",
    "aliases": [],
    "owner": "Revlon One-Step IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Revlon One-Step. Monitored for trademark compliance."
  },
  {
    "term": "Drybar",
    "aliases": [],
    "owner": "Drybar IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Drybar. Monitored for trademark compliance."
  },
  {
    "term": "Conair",
    "aliases": [],
    "owner": "Conair IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Conair. Monitored for trademark compliance."
  },
  {
    "term": "AKG",
    "aliases": [],
    "owner": "AKG IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: AKG. Monitored for trademark compliance."
  },
  {
    "term": "Beats",
    "aliases": [],
    "owner": "Beats IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Beats. Monitored for trademark compliance."
  },
  {
    "term": "Harman Kardon",
    "aliases": [],
    "owner": "Harman Kardon IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Harman Kardon. Monitored for trademark compliance."
  },
  {
    "term": "Bang & Olufsen",
    "aliases": [],
    "owner": "Bang & Olufsen IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bang & Olufsen. Monitored for trademark compliance."
  },
  {
    "term": "Bowers & Wilkins",
    "aliases": [],
    "owner": "Bowers & Wilkins IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bowers & Wilkins. Monitored for trademark compliance."
  },
  {
    "term": "Klipsch",
    "aliases": [],
    "owner": "Klipsch IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Klipsch. Monitored for trademark compliance."
  },
  {
    "term": "Polk Audio",
    "aliases": [],
    "owner": "Polk Audio IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Polk Audio. Monitored for trademark compliance."
  },
  {
    "term": "KEF",
    "aliases": [],
    "owner": "KEF IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: KEF. Monitored for trademark compliance."
  },
  {
    "term": "Definitive Technology",
    "aliases": [],
    "owner": "Definitive Technology IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Definitive Technology. Monitored for trademark compliance."
  },
  {
    "term": "MartinLogan",
    "aliases": [],
    "owner": "MartinLogan IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: MartinLogan. Monitored for trademark compliance."
  },
  {
    "term": "Denon",
    "aliases": [],
    "owner": "Denon IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Denon. Monitored for trademark compliance."
  },
  {
    "term": "Marantz",
    "aliases": [],
    "owner": "Marantz IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Marantz. Monitored for trademark compliance."
  },
  {
    "term": "Onkyo",
    "aliases": [],
    "owner": "Onkyo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Onkyo. Monitored for trademark compliance."
  },
  {
    "term": "Pioneer",
    "aliases": [],
    "owner": "Pioneer IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Pioneer. Monitored for trademark compliance."
  },
  {
    "term": "Cambridge Audio",
    "aliases": [],
    "owner": "Cambridge Audio IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cambridge Audio. Monitored for trademark compliance."
  },
  {
    "term": "NAD Electronics",
    "aliases": [],
    "owner": "NAD Electronics IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: NAD Electronics. Monitored for trademark compliance."
  },
  {
    "term": "Rotel",
    "aliases": [],
    "owner": "Rotel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Rotel. Monitored for trademark compliance."
  },
  {
    "term": "McIntosh",
    "aliases": [],
    "owner": "McIntosh IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: McIntosh. Monitored for trademark compliance."
  },
  {
    "term": "Logitech G",
    "aliases": [],
    "owner": "Logitech G IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Logitech G. Monitored for trademark compliance."
  },
  {
    "term": "Roccat",
    "aliases": [],
    "owner": "Roccat IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Roccat. Monitored for trademark compliance."
  },
  {
    "term": "Glorious Gaming",
    "aliases": [],
    "owner": "Glorious Gaming IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Glorious Gaming. Monitored for trademark compliance."
  },
  {
    "term": "Finalmouse",
    "aliases": [],
    "owner": "Finalmouse IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Finalmouse. Monitored for trademark compliance."
  },
  {
    "term": "Wooting",
    "aliases": [],
    "owner": "Wooting IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wooting. Monitored for trademark compliance."
  },
  {
    "term": "Ducky Keyboard",
    "aliases": [],
    "owner": "Ducky Keyboard IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ducky Keyboard. Monitored for trademark compliance."
  },
  {
    "term": "Keychron",
    "aliases": [],
    "owner": "Keychron IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Keychron. Monitored for trademark compliance."
  },
  {
    "term": "Varmilo",
    "aliases": [],
    "owner": "Varmilo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Varmilo. Monitored for trademark compliance."
  },
  {
    "term": "Akko",
    "aliases": [],
    "owner": "Akko IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Akko. Monitored for trademark compliance."
  },
  {
    "term": "Epomaker",
    "aliases": [],
    "owner": "Epomaker IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Epomaker. Monitored for trademark compliance."
  },
  {
    "term": "Drop",
    "aliases": [],
    "owner": "Drop IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Drop. Monitored for trademark compliance."
  },
  {
    "term": "NovelKeys",
    "aliases": [],
    "owner": "NovelKeys IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: NovelKeys. Monitored for trademark compliance."
  },
  {
    "term": "GMMK",
    "aliases": [],
    "owner": "GMMK IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: GMMK. Monitored for trademark compliance."
  },
  {
    "term": "LIFX",
    "aliases": [],
    "owner": "LIFX IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: LIFX. Monitored for trademark compliance."
  },
  {
    "term": "TP-Link Kasa",
    "aliases": [],
    "owner": "TP-Link Kasa IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: TP-Link Kasa. Monitored for trademark compliance."
  },
  {
    "term": "Tapo",
    "aliases": [],
    "owner": "Tapo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tapo. Monitored for trademark compliance."
  },
  {
    "term": "Wyze",
    "aliases": [],
    "owner": "Wyze IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wyze. Monitored for trademark compliance."
  },
  {
    "term": "Eufy",
    "aliases": [],
    "owner": "Eufy IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Eufy. Monitored for trademark compliance."
  },
  {
    "term": "Arlo",
    "aliases": [],
    "owner": "Arlo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Arlo. Monitored for trademark compliance."
  },
  {
    "term": "Nest",
    "aliases": [],
    "owner": "Nest IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Nest. Monitored for trademark compliance."
  },
  {
    "term": "Ecobee",
    "aliases": [],
    "owner": "Ecobee IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ecobee. Monitored for trademark compliance."
  },
  {
    "term": "Honeywell Home",
    "aliases": [],
    "owner": "Honeywell Home IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Honeywell Home. Monitored for trademark compliance."
  },
  {
    "term": "August Home",
    "aliases": [],
    "owner": "August Home IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: August Home. Monitored for trademark compliance."
  },
  {
    "term": "Yale",
    "aliases": [],
    "owner": "Yale IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Yale. Monitored for trademark compliance."
  },
  {
    "term": "Schlage",
    "aliases": [],
    "owner": "Schlage IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Schlage. Monitored for trademark compliance."
  },
  {
    "term": "Kwikset",
    "aliases": [],
    "owner": "Kwikset IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kwikset. Monitored for trademark compliance."
  },
  {
    "term": "Ultraloq",
    "aliases": [],
    "owner": "Ultraloq IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Ultraloq. Monitored for trademark compliance."
  },
  {
    "term": "Cuisinart",
    "aliases": [],
    "owner": "Cuisinart IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Cuisinart. Monitored for trademark compliance."
  },
  {
    "term": "De'Longhi",
    "aliases": [],
    "owner": "De'Longhi IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: De'Longhi. Monitored for trademark compliance."
  },
  {
    "term": "Blendtec",
    "aliases": [],
    "owner": "Blendtec IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Blendtec. Monitored for trademark compliance."
  },
  {
    "term": "Anova Culinary",
    "aliases": [],
    "owner": "Anova Culinary IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Anova Culinary. Monitored for trademark compliance."
  },
  {
    "term": "Joule",
    "aliases": [],
    "owner": "Joule IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Joule. Monitored for trademark compliance."
  },
  {
    "term": "Meater",
    "aliases": [],
    "owner": "Meater IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Meater. Monitored for trademark compliance."
  },
  {
    "term": "ThermoWorks",
    "aliases": [],
    "owner": "ThermoWorks IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: ThermoWorks. Monitored for trademark compliance."
  },
  {
    "term": "Thermapen",
    "aliases": [],
    "owner": "Thermapen IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Thermapen. Monitored for trademark compliance."
  },
  {
    "term": "Corkcicle",
    "aliases": [],
    "owner": "Corkcicle IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Corkcicle. Monitored for trademark compliance."
  },
  {
    "term": "Contigo",
    "aliases": [],
    "owner": "Contigo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Contigo. Monitored for trademark compliance."
  },
  {
    "term": "S'well",
    "aliases": [],
    "owner": "S'well IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: S'well. Monitored for trademark compliance."
  },
  {
    "term": "Zojirushi",
    "aliases": [],
    "owner": "Zojirushi IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Zojirushi. Monitored for trademark compliance."
  },
  {
    "term": "Tiger",
    "aliases": [],
    "owner": "Tiger IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tiger. Monitored for trademark compliance."
  },
  {
    "term": "Acaia",
    "aliases": [],
    "owner": "Acaia IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Acaia. Monitored for trademark compliance."
  },
  {
    "term": "Timemore",
    "aliases": [],
    "owner": "Timemore IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Timemore. Monitored for trademark compliance."
  },
  {
    "term": "Mountain Hardwear",
    "aliases": [],
    "owner": "Mountain Hardwear IP Holdings",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mountain Hardwear. Monitored for trademark compliance."
  },
  {
    "term": "Marmot",
    "aliases": [],
    "owner": "Marmot IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Marmot. Monitored for trademark compliance."
  },
  {
    "term": "Outdoor Research",
    "aliases": [],
    "owner": "Outdoor Research IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Outdoor Research. Monitored for trademark compliance."
  },
  {
    "term": "Vasque",
    "aliases": [],
    "owner": "Vasque IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Vasque. Monitored for trademark compliance."
  },
  {
    "term": "Lowa",
    "aliases": [],
    "owner": "Lowa IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Lowa. Monitored for trademark compliance."
  },
  {
    "term": "Asolo",
    "aliases": [],
    "owner": "Asolo IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Asolo. Monitored for trademark compliance."
  },
  {
    "term": "Zamberlan",
    "aliases": [],
    "owner": "Zamberlan IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Zamberlan. Monitored for trademark compliance."
  },
  {
    "term": "Suunto",
    "aliases": [],
    "owner": "Suunto IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Suunto. Monitored for trademark compliance."
  },
  {
    "term": "Polar",
    "aliases": [],
    "owner": "Polar IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Polar. Monitored for trademark compliance."
  },
  {
    "term": "COROS",
    "aliases": [],
    "owner": "COROS IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: COROS. Monitored for trademark compliance."
  },
  {
    "term": "Wahoo Fitness",
    "aliases": [],
    "owner": "Wahoo Fitness IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wahoo Fitness. Monitored for trademark compliance."
  },
  {
    "term": "Stages Cycling",
    "aliases": [],
    "owner": "Stages Cycling IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Stages Cycling. Monitored for trademark compliance."
  },
  {
    "term": "Tacx",
    "aliases": [],
    "owner": "Tacx IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tacx. Monitored for trademark compliance."
  },
  {
    "term": "Zwift",
    "aliases": [],
    "owner": "Zwift IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Zwift. Monitored for trademark compliance."
  },
  {
    "term": "Playmobil",
    "aliases": [],
    "owner": "Playmobil IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Playmobil. Monitored for trademark compliance."
  },
  {
    "term": "Hasbro",
    "aliases": [],
    "owner": "Hasbro IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hasbro. Monitored for trademark compliance."
  },
  {
    "term": "Mattel",
    "aliases": [],
    "owner": "Mattel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Mattel. Monitored for trademark compliance."
  },
  {
    "term": "Bandai",
    "aliases": [],
    "owner": "Bandai IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Bandai. Monitored for trademark compliance."
  },
  {
    "term": "Takara Tomy",
    "aliases": [],
    "owner": "Takara Tomy IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Takara Tomy. Monitored for trademark compliance."
  },
  {
    "term": "Matchbox",
    "aliases": [],
    "owner": "Matchbox IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Matchbox. Monitored for trademark compliance."
  },
  {
    "term": "Airsoft",
    "aliases": [],
    "owner": "Airsoft IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Airsoft. Monitored for trademark compliance."
  },
  {
    "term": "Tokyo Marui",
    "aliases": [],
    "owner": "Tokyo Marui IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tokyo Marui. Monitored for trademark compliance."
  },
  {
    "term": "KWA",
    "aliases": [],
    "owner": "KWA IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: KWA. Monitored for trademark compliance."
  },
  {
    "term": "G&G Armament",
    "aliases": [],
    "owner": "G&G Armament IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: G&G Armament. Monitored for trademark compliance."
  },
  {
    "term": "VFC",
    "aliases": [],
    "owner": "VFC IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: VFC. Monitored for trademark compliance."
  },
  {
    "term": "Team Losi Racing",
    "aliases": [],
    "owner": "Team Losi Racing IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Team Losi Racing. Monitored for trademark compliance."
  },
  {
    "term": "Kyosho",
    "aliases": [],
    "owner": "Kyosho IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Kyosho. Monitored for trademark compliance."
  },
  {
    "term": "Tamiya",
    "aliases": [],
    "owner": "Tamiya IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Tamiya. Monitored for trademark compliance."
  },
  {
    "term": "Hasegawa",
    "aliases": [],
    "owner": "Hasegawa IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Hasegawa. Monitored for trademark compliance."
  },
  {
    "term": "Revell",
    "aliases": [],
    "owner": "Revell IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Revell. Monitored for trademark compliance."
  },
  {
    "term": "Airfix",
    "aliases": [],
    "owner": "Airfix IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Airfix. Monitored for trademark compliance."
  },
  {
    "term": "Warhammer",
    "aliases": [],
    "owner": "Warhammer IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Warhammer. Monitored for trademark compliance."
  },
  {
    "term": "Games Workshop",
    "aliases": [],
    "owner": "Games Workshop IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Games Workshop. Monitored for trademark compliance."
  },
  {
    "term": "Citadel",
    "aliases": [],
    "owner": "Citadel IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Citadel. Monitored for trademark compliance."
  },
  {
    "term": "Wizards of the Coast",
    "aliases": [],
    "owner": "Wizards of the Coast IP Holdings",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO registered brand: Wizards of the Coast. Monitored for trademark compliance."
  },
  {
    "term": "SanDisk",
    "aliases": [
      "Extreme PRO",
      "Ultra Dual Drive"
    ],
    "owner": "Western Digital Technologies, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Flash memory card and USB drive trademarks."
  },
  {
    "term": "Western Digital",
    "aliases": [
      "WD Black",
      "WD Blue",
      "WD Red",
      "My Passport"
    ],
    "owner": "Western Digital Technologies, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Hard drive and storage solutions."
  },
  {
    "term": "Seagate",
    "aliases": [
      "Barracuda",
      "FireCuda",
      "IronWolf",
      "One Touch"
    ],
    "owner": "Seagate Technology LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Storage hardware lines."
  },
  {
    "term": "Samsung",
    "aliases": [
      "Galaxy S24",
      "Galaxy Z Flip",
      "Galaxy Z Fold",
      "Galaxy Buds",
      "Galaxy Watch"
    ],
    "owner": "Samsung Electronics Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Smartphone models and wearable trademarks."
  },
  {
    "term": "Google",
    "aliases": [
      "Pixel",
      "Pixel Pro",
      "Pixel Watch",
      "Pixel Buds",
      "Nest Cam",
      "Chromecast"
    ],
    "owner": "Google LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Hardware device line trademarks."
  },
  {
    "term": "Microsoft",
    "aliases": [
      "Surface Pro",
      "Surface Laptop",
      "Xbox Series X",
      "Xbox Controller"
    ],
    "owner": "Microsoft Corporation",
    "category": "Tech / Gadget",
    "lawsuitRisk": "EXTREME",
    "description": "Computing and gaming hardware."
  },
  {
    "term": "Alienware",
    "aliases": [
      "Alienware m16",
      "Alienware Aurora"
    ],
    "owner": "Dell Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Alien head emblem and gaming hardware."
  },
  {
    "term": "ASUS",
    "aliases": [
      "ROG",
      "Republic of Gamers",
      "ZenBook",
      "TUF Gaming",
      "ROG Ally"
    ],
    "owner": "ASUSTeK Computer Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Eye emblem and gaming hardware line."
  },
  {
    "term": "MSI",
    "aliases": [
      "MSI Dragon",
      "Raider",
      "MAG Series"
    ],
    "owner": "Micro-Star International Co., Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Red dragon shield logo."
  },
  {
    "term": "Acer",
    "aliases": [
      "Predator",
      "Nitro",
      "Swift",
      "Aspire"
    ],
    "owner": "Acer Incorporated",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Predator geometric gaming logo."
  },
  {
    "term": "Lenovo",
    "aliases": [
      "ThinkPad",
      "Legion",
      "Yoga",
      "IdeaPad",
      "TrackPoint"
    ],
    "owner": "Lenovo (Singapore) Pte. Ltd.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Red rubber TrackPoint pointing stick and ThinkPad typography."
  },
  {
    "term": "HP",
    "aliases": [
      "OMEN",
      "Spectre",
      "Envy",
      "Pavilion"
    ],
    "owner": "HP Hewlett Packard Group LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Omen diamond emblem and laptop lines."
  },
  {
    "term": "Dell",
    "aliases": [
      "XPS",
      "Inspiron",
      "Latitude"
    ],
    "owner": "Dell Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Slanted E logo and PC product lines."
  },
  {
    "term": "Mophie",
    "aliases": [
      "Juice Pack",
      "Powerstation",
      "Snap+"
    ],
    "owner": "mophie LLC (ZAGG)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Battery cases and wireless charging pads."
  },
  {
    "term": "ZAGG",
    "aliases": [
      "InvisibleShield",
      "Gear4",
      "Braven"
    ],
    "owner": "ZAGG Inc",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Tempered glass screen protectors."
  },
  {
    "term": "Incipio",
    "aliases": [
      "Duo",
      "Grip",
      "Organicore"
    ],
    "owner": "Incipio, LLC (Vinci)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Protective phone cases."
  },
  {
    "term": "Tech21",
    "aliases": [
      "Evo Check",
      "FlexShock",
      "Pure Clear"
    ],
    "owner": "Tech21 UK Limited",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Impact protection material patents."
  },
  {
    "term": "Speck",
    "aliases": [
      "CandyShell",
      "Presidio",
      "Grip Case"
    ],
    "owner": "Speck Products (Samsonite)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Dual-layer raised rubber ridges case patent."
  },
  {
    "term": "Survivor",
    "aliases": [
      "Griffin Survivor",
      "Clear Wallet"
    ],
    "owner": "Vinci Brands LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Military specification rugged cases."
  },
  {
    "term": "Torras",
    "aliases": [
      "Ostand",
      "Guardian",
      "Diamond Clear"
    ],
    "owner": "Shenzhen Torras Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "360-degree rotating ring kickstand phone case patent."
  },
  {
    "term": "ESR",
    "aliases": [
      "HaloLock",
      "Armorite",
      "Rebound"
    ],
    "owner": "Electronic Silk Road (ESR)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "MagSafe compatible kickstand ring cases."
  },
  {
    "term": "Nillkin",
    "aliases": [
      "CamShield",
      "Frosted Shield"
    ],
    "owner": "Shenzhen Nillkin Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Sliding camera lens cover case patent."
  },
  {
    "term": "Benks",
    "aliases": [
      "ArmorAir",
      "MagClap",
      "Grand Pro"
    ],
    "owner": "Shenzhen Benks Technology",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Kevlar aramid fiber phone accessories."
  },
  {
    "term": "Nomad",
    "aliases": [
      "Horween Leather Case",
      "Base Station",
      "Rugged Case"
    ],
    "owner": "Nomad Goods, Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Vegetable tanned leather phone accessories."
  },
  {
    "term": "Native Union",
    "aliases": [
      "Drop Wireless Charger",
      "Belt Cable",
      "Sling"
    ],
    "owner": "Design Pool Limited (Native Union)",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Zebra stripe braided cables and weighted charging knots."
  },
  {
    "term": "Twelve South",
    "aliases": [
      "BookBook",
      "Curve Stand",
      "AirFly",
      "HiRise"
    ],
    "owner": "Twelve South LLC",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "Vintage leather book phone case trade dress and Bluetooth transmitter."
  },
  {
    "term": "All-Clad",
    "aliases": [],
    "owner": "All-Clad Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: All-Clad."
  },
  {
    "term": "Calphalon",
    "aliases": [],
    "owner": "Calphalon Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Calphalon."
  },
  {
    "term": "Lodge Cast Iron",
    "aliases": [],
    "owner": "Lodge Cast Iron Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lodge Cast Iron."
  },
  {
    "term": "T-fal",
    "aliases": [],
    "owner": "T-fal Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: T-fal."
  },
  {
    "term": "Farberware",
    "aliases": [],
    "owner": "Farberware Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Farberware."
  },
  {
    "term": "GreenPan",
    "aliases": [],
    "owner": "GreenPan Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: GreenPan."
  },
  {
    "term": "Anolon",
    "aliases": [],
    "owner": "Anolon Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Anolon."
  },
  {
    "term": "Circulon",
    "aliases": [],
    "owner": "Circulon Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Circulon."
  },
  {
    "term": "Ballarini",
    "aliases": [],
    "owner": "Ballarini Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ballarini."
  },
  {
    "term": "Demeyere",
    "aliases": [],
    "owner": "Demeyere Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Demeyere."
  },
  {
    "term": "Mauviel",
    "aliases": [],
    "owner": "Mauviel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mauviel."
  },
  {
    "term": "Ruffoni",
    "aliases": [],
    "owner": "Ruffoni Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ruffoni."
  },
  {
    "term": "Scanpan",
    "aliases": [],
    "owner": "Scanpan Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Scanpan."
  },
  {
    "term": "Swiss Diamond",
    "aliases": [],
    "owner": "Swiss Diamond Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Swiss Diamond."
  },
  {
    "term": "Woll",
    "aliases": [],
    "owner": "Woll Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Woll."
  },
  {
    "term": "Fissler",
    "aliases": [],
    "owner": "Fissler Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fissler."
  },
  {
    "term": "WMF",
    "aliases": [],
    "owner": "WMF Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: WMF."
  },
  {
    "term": "Silit",
    "aliases": [],
    "owner": "Silit Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Silit."
  },
  {
    "term": "Rösle",
    "aliases": [],
    "owner": "Rösle Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rösle."
  },
  {
    "term": "Kuhn Rikon",
    "aliases": [],
    "owner": "Kuhn Rikon Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kuhn Rikon."
  },
  {
    "term": "Zyliss",
    "aliases": [],
    "owner": "Zyliss Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Zyliss."
  },
  {
    "term": "Microplane",
    "aliases": [],
    "owner": "Microplane Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Microplane."
  },
  {
    "term": "Benriner",
    "aliases": [],
    "owner": "Benriner Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Benriner."
  },
  {
    "term": "Kyocera",
    "aliases": [],
    "owner": "Kyocera Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kyocera."
  },
  {
    "term": "Bodum",
    "aliases": [],
    "owner": "Bodum Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bodum."
  },
  {
    "term": "Espro",
    "aliases": [],
    "owner": "Espro Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Espro."
  },
  {
    "term": "Fellow Stagg",
    "aliases": [],
    "owner": "Fellow Stagg Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fellow Stagg."
  },
  {
    "term": "Nuova Simonelli",
    "aliases": [],
    "owner": "Nuova Simonelli Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Nuova Simonelli."
  },
  {
    "term": "La Marzocco",
    "aliases": [],
    "owner": "La Marzocco Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: La Marzocco."
  },
  {
    "term": "Rocket Espresso",
    "aliases": [],
    "owner": "Rocket Espresso Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rocket Espresso."
  },
  {
    "term": "Profitec",
    "aliases": [],
    "owner": "Profitec Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Profitec."
  },
  {
    "term": "Lelit",
    "aliases": [],
    "owner": "Lelit Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lelit."
  },
  {
    "term": "Gaggia",
    "aliases": [],
    "owner": "Gaggia Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Gaggia."
  },
  {
    "term": "Rancilio",
    "aliases": [],
    "owner": "Rancilio Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rancilio."
  },
  {
    "term": "Breville Bambino",
    "aliases": [],
    "owner": "Breville Bambino Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Breville Bambino."
  },
  {
    "term": "Sage Appliances",
    "aliases": [],
    "owner": "Sage Appliances Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Sage Appliances."
  },
  {
    "term": "Jura",
    "aliases": [],
    "owner": "Jura Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Jura."
  },
  {
    "term": "Miele",
    "aliases": [],
    "owner": "Miele Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Miele."
  },
  {
    "term": "Bosch",
    "aliases": [],
    "owner": "Bosch Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bosch."
  },
  {
    "term": "Siemens",
    "aliases": [],
    "owner": "Siemens Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Siemens."
  },
  {
    "term": "Gaggenau",
    "aliases": [],
    "owner": "Gaggenau Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Gaggenau."
  },
  {
    "term": "Neff",
    "aliases": [],
    "owner": "Neff Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Neff."
  },
  {
    "term": "AEG",
    "aliases": [],
    "owner": "AEG Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: AEG."
  },
  {
    "term": "Electrolux",
    "aliases": [],
    "owner": "Electrolux Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Electrolux."
  },
  {
    "term": "DeWalt",
    "aliases": [],
    "owner": "DeWalt Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: DeWalt."
  },
  {
    "term": "Milwaukee Tool",
    "aliases": [],
    "owner": "Milwaukee Tool Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Milwaukee Tool."
  },
  {
    "term": "Makita",
    "aliases": [],
    "owner": "Makita Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Makita."
  },
  {
    "term": "Bosch Tools",
    "aliases": [],
    "owner": "Bosch Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bosch Tools."
  },
  {
    "term": "Ryobi",
    "aliases": [],
    "owner": "Ryobi Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ryobi."
  },
  {
    "term": "Ridgid",
    "aliases": [],
    "owner": "Ridgid Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ridgid."
  },
  {
    "term": "Craftsman",
    "aliases": [],
    "owner": "Craftsman Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Craftsman."
  },
  {
    "term": "Black+Decker",
    "aliases": [],
    "owner": "Black+Decker Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Black+Decker."
  },
  {
    "term": "Kobalt",
    "aliases": [],
    "owner": "Kobalt Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kobalt."
  },
  {
    "term": "Stanley Tools",
    "aliases": [],
    "owner": "Stanley Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Stanley Tools."
  },
  {
    "term": "Irwin Tools",
    "aliases": [],
    "owner": "Irwin Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Irwin Tools."
  },
  {
    "term": "Lenox",
    "aliases": [],
    "owner": "Lenox Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lenox."
  },
  {
    "term": "Channellock",
    "aliases": [],
    "owner": "Channellock Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Channellock."
  },
  {
    "term": "Knipex",
    "aliases": [],
    "owner": "Knipex Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Knipex."
  },
  {
    "term": "Wera",
    "aliases": [],
    "owner": "Wera Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Wera."
  },
  {
    "term": "Wiha",
    "aliases": [],
    "owner": "Wiha Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Wiha."
  },
  {
    "term": "Klein Tools",
    "aliases": [],
    "owner": "Klein Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Klein Tools."
  },
  {
    "term": "Snap-on",
    "aliases": [],
    "owner": "Snap-on Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Snap-on."
  },
  {
    "term": "Matco Tools",
    "aliases": [],
    "owner": "Matco Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Matco Tools."
  },
  {
    "term": "Mac Tools",
    "aliases": [],
    "owner": "Mac Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mac Tools."
  },
  {
    "term": "Cornwell Tools",
    "aliases": [],
    "owner": "Cornwell Tools Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cornwell Tools."
  },
  {
    "term": "GearWrench",
    "aliases": [],
    "owner": "GearWrench Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: GearWrench."
  },
  {
    "term": "Tekton",
    "aliases": [],
    "owner": "Tekton Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Tekton."
  },
  {
    "term": "Proto",
    "aliases": [],
    "owner": "Proto Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Proto."
  },
  {
    "term": "Facom",
    "aliases": [],
    "owner": "Facom Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Facom."
  },
  {
    "term": "Hazet",
    "aliases": [],
    "owner": "Hazet Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hazet."
  },
  {
    "term": "Stahlwille",
    "aliases": [],
    "owner": "Stahlwille Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Stahlwille."
  },
  {
    "term": "Gerber Gear",
    "aliases": [],
    "owner": "Gerber Gear Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Gerber Gear."
  },
  {
    "term": "SOG Knives",
    "aliases": [],
    "owner": "SOG Knives Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: SOG Knives."
  },
  {
    "term": "Kershaw Knives",
    "aliases": [],
    "owner": "Kershaw Knives Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kershaw Knives."
  },
  {
    "term": "Zero Tolerance",
    "aliases": [],
    "owner": "Zero Tolerance Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Zero Tolerance."
  },
  {
    "term": "CRKT",
    "aliases": [],
    "owner": "CRKT Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: CRKT."
  },
  {
    "term": "Buck Knives",
    "aliases": [],
    "owner": "Buck Knives Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Buck Knives."
  },
  {
    "term": "Cold Steel",
    "aliases": [],
    "owner": "Cold Steel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cold Steel."
  },
  {
    "term": "Ka-Bar",
    "aliases": [],
    "owner": "Ka-Bar Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ka-Bar."
  },
  {
    "term": "Fallkniven",
    "aliases": [],
    "owner": "Fallkniven Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fallkniven."
  },
  {
    "term": "Morakniv",
    "aliases": [],
    "owner": "Morakniv Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Morakniv."
  },
  {
    "term": "Opinel",
    "aliases": [],
    "owner": "Opinel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Opinel."
  },
  {
    "term": "Helle Knives",
    "aliases": [],
    "owner": "Helle Knives Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Helle Knives."
  },
  {
    "term": "Boker",
    "aliases": [],
    "owner": "Boker Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Boker."
  },
  {
    "term": "Fox Knives",
    "aliases": [],
    "owner": "Fox Knives Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fox Knives."
  },
  {
    "term": "LionSteel",
    "aliases": [],
    "owner": "LionSteel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: LionSteel."
  },
  {
    "term": "Extrema Ratio",
    "aliases": [],
    "owner": "Extrema Ratio Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Extrema Ratio."
  },
  {
    "term": "Specialized",
    "aliases": [],
    "owner": "Specialized Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Specialized."
  },
  {
    "term": "Trek Bicycle",
    "aliases": [],
    "owner": "Trek Bicycle Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Trek Bicycle."
  },
  {
    "term": "Cannondale",
    "aliases": [],
    "owner": "Cannondale Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cannondale."
  },
  {
    "term": "Giant Bicycles",
    "aliases": [],
    "owner": "Giant Bicycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Giant Bicycles."
  },
  {
    "term": "Santa Cruz Bicycles",
    "aliases": [],
    "owner": "Santa Cruz Bicycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Santa Cruz Bicycles."
  },
  {
    "term": "Cervelo",
    "aliases": [],
    "owner": "Cervelo Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cervelo."
  },
  {
    "term": "Pinarello",
    "aliases": [],
    "owner": "Pinarello Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Pinarello."
  },
  {
    "term": "Colnago",
    "aliases": [],
    "owner": "Colnago Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Colnago."
  },
  {
    "term": "Bianchi",
    "aliases": [],
    "owner": "Bianchi Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bianchi."
  },
  {
    "term": "Scott Sports",
    "aliases": [],
    "owner": "Scott Sports Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Scott Sports."
  },
  {
    "term": "BMC Switzerland",
    "aliases": [],
    "owner": "BMC Switzerland Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: BMC Switzerland."
  },
  {
    "term": "Canyon Bicycles",
    "aliases": [],
    "owner": "Canyon Bicycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Canyon Bicycles."
  },
  {
    "term": "Orbea",
    "aliases": [],
    "owner": "Orbea Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Orbea."
  },
  {
    "term": "Cube Bikes",
    "aliases": [],
    "owner": "Cube Bikes Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cube Bikes."
  },
  {
    "term": "Kona Bikes",
    "aliases": [],
    "owner": "Kona Bikes Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kona Bikes."
  },
  {
    "term": "Yeti Cycles",
    "aliases": [],
    "owner": "Yeti Cycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Yeti Cycles."
  },
  {
    "term": "Pivot Cycles",
    "aliases": [],
    "owner": "Pivot Cycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Pivot Cycles."
  },
  {
    "term": "Transition Bikes",
    "aliases": [],
    "owner": "Transition Bikes Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Transition Bikes."
  },
  {
    "term": "Norco Bicycles",
    "aliases": [],
    "owner": "Norco Bicycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Norco Bicycles."
  },
  {
    "term": "Marin Bikes",
    "aliases": [],
    "owner": "Marin Bikes Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Marin Bikes."
  },
  {
    "term": "GT Bicycles",
    "aliases": [],
    "owner": "GT Bicycles Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: GT Bicycles."
  },
  {
    "term": "Mongoose",
    "aliases": [],
    "owner": "Mongoose Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mongoose."
  },
  {
    "term": "Fox Racing",
    "aliases": [],
    "owner": "Fox Racing Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fox Racing."
  },
  {
    "term": "Troy Lee Designs",
    "aliases": [],
    "owner": "Troy Lee Designs Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Troy Lee Designs."
  },
  {
    "term": "Alpinestars",
    "aliases": [],
    "owner": "Alpinestars Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Alpinestars."
  },
  {
    "term": "Dainese",
    "aliases": [],
    "owner": "Dainese Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Dainese."
  },
  {
    "term": "Castelli",
    "aliases": [],
    "owner": "Castelli Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Castelli."
  },
  {
    "term": "Rapha",
    "aliases": [],
    "owner": "Rapha Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rapha."
  },
  {
    "term": "Assos",
    "aliases": [],
    "owner": "Assos Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Assos."
  },
  {
    "term": "MAAP",
    "aliases": [],
    "owner": "MAAP Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: MAAP."
  },
  {
    "term": "Pas Normal Studios",
    "aliases": [],
    "owner": "Pas Normal Studios Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Pas Normal Studios."
  },
  {
    "term": "Giro",
    "aliases": [],
    "owner": "Giro Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Giro."
  },
  {
    "term": "Bell Helmets",
    "aliases": [],
    "owner": "Bell Helmets Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bell Helmets."
  },
  {
    "term": "POC Sports",
    "aliases": [],
    "owner": "POC Sports Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: POC Sports."
  },
  {
    "term": "Kask",
    "aliases": [],
    "owner": "Kask Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kask."
  },
  {
    "term": "Lazer Helmets",
    "aliases": [],
    "owner": "Lazer Helmets Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lazer Helmets."
  },
  {
    "term": "Oakley Cycling",
    "aliases": [],
    "owner": "Oakley Cycling Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Oakley Cycling."
  },
  {
    "term": "100% Eyewear",
    "aliases": [],
    "owner": "100% Eyewear Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: 100% Eyewear."
  },
  {
    "term": "Sweet Protection",
    "aliases": [],
    "owner": "Sweet Protection Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Sweet Protection."
  },
  {
    "term": "Arc'teryx Veilance",
    "aliases": [],
    "owner": "Arc'teryx Veilance Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Arc'teryx Veilance."
  },
  {
    "term": "Houdini Sportswear",
    "aliases": [],
    "owner": "Houdini Sportswear Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Houdini Sportswear."
  },
  {
    "term": "Norrona",
    "aliases": [],
    "owner": "Norrona Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Norrona."
  },
  {
    "term": "Fjallraven Kanken",
    "aliases": [],
    "owner": "Fjallraven Kanken Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fjallraven Kanken."
  },
  {
    "term": "Klattermusen",
    "aliases": [],
    "owner": "Klattermusen Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Klattermusen."
  },
  {
    "term": "Teton Gravity",
    "aliases": [],
    "owner": "Teton Gravity Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Teton Gravity."
  },
  {
    "term": "Helly Hansen",
    "aliases": [],
    "owner": "Helly Hansen Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Helly Hansen."
  },
  {
    "term": "Musto",
    "aliases": [],
    "owner": "Musto Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Musto."
  },
  {
    "term": "Gill Marine",
    "aliases": [],
    "owner": "Gill Marine Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Gill Marine."
  },
  {
    "term": "Zhik",
    "aliases": [],
    "owner": "Zhik Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Zhik."
  },
  {
    "term": "O'Neill",
    "aliases": [],
    "owner": "O'Neill Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: O'Neill."
  },
  {
    "term": "Rip Curl",
    "aliases": [],
    "owner": "Rip Curl Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rip Curl."
  },
  {
    "term": "Billabong",
    "aliases": [],
    "owner": "Billabong Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Billabong."
  },
  {
    "term": "Quiksilver",
    "aliases": [],
    "owner": "Quiksilver Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Quiksilver."
  },
  {
    "term": "Roxy",
    "aliases": [],
    "owner": "Roxy Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Roxy."
  },
  {
    "term": "Hurley",
    "aliases": [],
    "owner": "Hurley Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hurley."
  },
  {
    "term": "Volcom Stone",
    "aliases": [],
    "owner": "Volcom Stone Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Volcom Stone."
  },
  {
    "term": "RVCA",
    "aliases": [],
    "owner": "RVCA Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: RVCA."
  },
  {
    "term": "Vissla",
    "aliases": [],
    "owner": "Vissla Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Vissla."
  },
  {
    "term": "Outerknown",
    "aliases": [],
    "owner": "Outerknown Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Outerknown."
  },
  {
    "term": "Florence Marine X",
    "aliases": [],
    "owner": "Florence Marine X Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Florence Marine X."
  },
  {
    "term": "Catch Surf",
    "aliases": [],
    "owner": "Catch Surf Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Catch Surf."
  },
  {
    "term": "Channel Islands Surfboards",
    "aliases": [],
    "owner": "Channel Islands Surfboards Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Channel Islands Surfboards."
  },
  {
    "term": "Red Paddle Co",
    "aliases": [],
    "owner": "Red Paddle Co Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Red Paddle Co."
  },
  {
    "term": "Starboard SUP",
    "aliases": [],
    "owner": "Starboard SUP Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Starboard SUP."
  },
  {
    "term": "Naish",
    "aliases": [],
    "owner": "Naish Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Naish."
  },
  {
    "term": "Duotone",
    "aliases": [],
    "owner": "Duotone Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Duotone."
  },
  {
    "term": "Cabrinha",
    "aliases": [],
    "owner": "Cabrinha Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Cabrinha."
  },
  {
    "term": "Slingshot Sports",
    "aliases": [],
    "owner": "Slingshot Sports Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Slingshot Sports."
  },
  {
    "term": "Hyperlite",
    "aliases": [],
    "owner": "Hyperlite Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hyperlite."
  },
  {
    "term": "Liquid Force",
    "aliases": [],
    "owner": "Liquid Force Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Liquid Force."
  },
  {
    "term": "Ruffwear",
    "aliases": [],
    "owner": "Ruffwear Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ruffwear."
  },
  {
    "term": "Kurgo",
    "aliases": [],
    "owner": "Kurgo Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kurgo."
  },
  {
    "term": "KONG Company",
    "aliases": [],
    "owner": "KONG Company Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: KONG Company."
  },
  {
    "term": "Outward Hound",
    "aliases": [],
    "owner": "Outward Hound Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Outward Hound."
  },
  {
    "term": "West Paw",
    "aliases": [],
    "owner": "West Paw Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: West Paw."
  },
  {
    "term": "Nylabone",
    "aliases": [],
    "owner": "Nylabone Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Nylabone."
  },
  {
    "term": "Benebone",
    "aliases": [],
    "owner": "Benebone Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Benebone."
  },
  {
    "term": "PetSafe",
    "aliases": [],
    "owner": "PetSafe Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: PetSafe."
  },
  {
    "term": "Invisible Fence",
    "aliases": [],
    "owner": "Invisible Fence Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Invisible Fence."
  },
  {
    "term": "SportDOG",
    "aliases": [],
    "owner": "SportDOG Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: SportDOG."
  },
  {
    "term": "Garmin Alpha",
    "aliases": [],
    "owner": "Garmin Alpha Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Garmin Alpha."
  },
  {
    "term": "Fi Collar",
    "aliases": [],
    "owner": "Fi Collar Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Fi Collar."
  },
  {
    "term": "Whistle Health",
    "aliases": [],
    "owner": "Whistle Health Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Whistle Health."
  },
  {
    "term": "Tractive",
    "aliases": [],
    "owner": "Tractive Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Tractive."
  },
  {
    "term": "Litter-Robot",
    "aliases": [],
    "owner": "Litter-Robot Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Litter-Robot."
  },
  {
    "term": "Petlibro",
    "aliases": [],
    "owner": "Petlibro Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Petlibro."
  },
  {
    "term": "Catit",
    "aliases": [],
    "owner": "Catit Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Catit."
  },
  {
    "term": "Sure Petcare",
    "aliases": [],
    "owner": "Sure Petcare Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Sure Petcare."
  },
  {
    "term": "Furbo",
    "aliases": [],
    "owner": "Furbo Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Furbo."
  },
  {
    "term": "Petcube",
    "aliases": [],
    "owner": "Petcube Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Petcube."
  },
  {
    "term": "K&H Pet Products",
    "aliases": [],
    "owner": "K&H Pet Products Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: K&H Pet Products."
  },
  {
    "term": "Frisco",
    "aliases": [],
    "owner": "Frisco Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Frisco."
  },
  {
    "term": "BarkBox",
    "aliases": [],
    "owner": "BarkBox Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: BarkBox."
  },
  {
    "term": "Super Chewer",
    "aliases": [],
    "owner": "Super Chewer Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Super Chewer."
  },
  {
    "term": "VTech",
    "aliases": [],
    "owner": "VTech Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: VTech."
  },
  {
    "term": "LeapFrog",
    "aliases": [],
    "owner": "LeapFrog Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: LeapFrog."
  },
  {
    "term": "Melissa & Doug",
    "aliases": [],
    "owner": "Melissa & Doug Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Melissa & Doug."
  },
  {
    "term": "Hape",
    "aliases": [],
    "owner": "Hape Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hape."
  },
  {
    "term": "Brio",
    "aliases": [],
    "owner": "Brio Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Brio."
  },
  {
    "term": "Janod",
    "aliases": [],
    "owner": "Janod Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Janod."
  },
  {
    "term": "Grimm's Spiel und Holz",
    "aliases": [],
    "owner": "Grimm's Spiel und Holz Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Grimm's Spiel und Holz."
  },
  {
    "term": "Ostheimer",
    "aliases": [],
    "owner": "Ostheimer Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Ostheimer."
  },
  {
    "term": "Schleich",
    "aliases": [],
    "owner": "Schleich Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Schleich."
  },
  {
    "term": "Papo",
    "aliases": [],
    "owner": "Papo Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Papo."
  },
  {
    "term": "Safari Ltd",
    "aliases": [],
    "owner": "Safari Ltd Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Safari Ltd."
  },
  {
    "term": "CollectA",
    "aliases": [],
    "owner": "CollectA Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: CollectA."
  },
  {
    "term": "Mojo Fun",
    "aliases": [],
    "owner": "Mojo Fun Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mojo Fun."
  },
  {
    "term": "Breyer Horses",
    "aliases": [],
    "owner": "Breyer Horses Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Breyer Horses."
  },
  {
    "term": "Sylvanian Families",
    "aliases": [],
    "owner": "Sylvanian Families Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Sylvanian Families."
  },
  {
    "term": "Aquabeads",
    "aliases": [],
    "owner": "Aquabeads Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Aquabeads."
  },
  {
    "term": "Perler Beads",
    "aliases": [],
    "owner": "Perler Beads Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Perler Beads."
  },
  {
    "term": "Crayola",
    "aliases": [],
    "owner": "Crayola Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Crayola."
  },
  {
    "term": "Kinetic Sand",
    "aliases": [],
    "owner": "Kinetic Sand Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Kinetic Sand."
  },
  {
    "term": "Slime Cra-Z-Art",
    "aliases": [],
    "owner": "Slime Cra-Z-Art Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Slime Cra-Z-Art."
  },
  {
    "term": "Silly Putty",
    "aliases": [],
    "owner": "Silly Putty Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Silly Putty."
  },
  {
    "term": "Etch A Sketch",
    "aliases": [],
    "owner": "Etch A Sketch Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Etch A Sketch."
  },
  {
    "term": "Mahi-Mahi",
    "aliases": [],
    "owner": "Mahi-Mahi Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mahi-Mahi."
  },
  {
    "term": "Moleskine",
    "aliases": [],
    "owner": "Moleskine Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Moleskine."
  },
  {
    "term": "Leuchtturm1917",
    "aliases": [],
    "owner": "Leuchtturm1917 Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Leuchtturm1917."
  },
  {
    "term": "Rhodia",
    "aliases": [],
    "owner": "Rhodia Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Rhodia."
  },
  {
    "term": "Clairefontaine",
    "aliases": [],
    "owner": "Clairefontaine Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Clairefontaine."
  },
  {
    "term": "Midori Traveler's",
    "aliases": [],
    "owner": "Midori Traveler's Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Midori Traveler's."
  },
  {
    "term": "Hobonichi Techo",
    "aliases": [],
    "owner": "Hobonichi Techo Global Inc.",
    "category": "Tech / Gadget",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hobonichi Techo."
  },
  {
    "term": "Lamy",
    "aliases": [],
    "owner": "Lamy Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lamy."
  },
  {
    "term": "Pilot Pen",
    "aliases": [],
    "owner": "Pilot Pen Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Pilot Pen."
  },
  {
    "term": "Uni-ball",
    "aliases": [],
    "owner": "Uni-ball Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Uni-ball."
  },
  {
    "term": "Pentel",
    "aliases": [],
    "owner": "Pentel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Pentel."
  },
  {
    "term": "Zebra Pen",
    "aliases": [],
    "owner": "Zebra Pen Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Zebra Pen."
  },
  {
    "term": "Tombow",
    "aliases": [],
    "owner": "Tombow Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Tombow."
  },
  {
    "term": "Sakura Pigma Micron",
    "aliases": [],
    "owner": "Sakura Pigma Micron Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Sakura Pigma Micron."
  },
  {
    "term": "Copic Markers",
    "aliases": [],
    "owner": "Copic Markers Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Copic Markers."
  },
  {
    "term": "Prismacolor",
    "aliases": [],
    "owner": "Prismacolor Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Prismacolor."
  },
  {
    "term": "Faber-Castell",
    "aliases": [],
    "owner": "Faber-Castell Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Faber-Castell."
  },
  {
    "term": "Staedtler",
    "aliases": [],
    "owner": "Staedtler Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Staedtler."
  },
  {
    "term": "Derwent",
    "aliases": [],
    "owner": "Derwent Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Derwent."
  },
  {
    "term": "Caran d'Ache",
    "aliases": [],
    "owner": "Caran d'Ache Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Caran d'Ache."
  },
  {
    "term": "Winsor & Newton",
    "aliases": [],
    "owner": "Winsor & Newton Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Winsor & Newton."
  },
  {
    "term": "Liquitex",
    "aliases": [],
    "owner": "Liquitex Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Liquitex."
  },
  {
    "term": "Golden Artist Colors",
    "aliases": [],
    "owner": "Golden Artist Colors Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Golden Artist Colors."
  },
  {
    "term": "Amsterdam Acrylics",
    "aliases": [],
    "owner": "Amsterdam Acrylics Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Amsterdam Acrylics."
  },
  {
    "term": "Chaco Sandals",
    "aliases": [],
    "owner": "Chaco Sandals Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Chaco Sandals."
  },
  {
    "term": "Teva Original",
    "aliases": [],
    "owner": "Teva Original Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Teva Original."
  },
  {
    "term": "Keen Newport",
    "aliases": [],
    "owner": "Keen Newport Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Keen Newport."
  },
  {
    "term": "Bedrock Sandals",
    "aliases": [],
    "owner": "Bedrock Sandals Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Bedrock Sandals."
  },
  {
    "term": "Luna Sandals",
    "aliases": [],
    "owner": "Luna Sandals Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Luna Sandals."
  },
  {
    "term": "Xero Shoes",
    "aliases": [],
    "owner": "Xero Shoes Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Xero Shoes."
  },
  {
    "term": "Vivobarefoot",
    "aliases": [],
    "owner": "Vivobarefoot Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Vivobarefoot."
  },
  {
    "term": "Lems Shoes",
    "aliases": [],
    "owner": "Lems Shoes Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Lems Shoes."
  },
  {
    "term": "Inov-8",
    "aliases": [],
    "owner": "Inov-8 Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Inov-8."
  },
  {
    "term": "Topo Athletic",
    "aliases": [],
    "owner": "Topo Athletic Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Topo Athletic."
  },
  {
    "term": "Newton Running",
    "aliases": [],
    "owner": "Newton Running Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Newton Running."
  },
  {
    "term": "On Cloud",
    "aliases": [],
    "owner": "On Cloud Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: On Cloud."
  },
  {
    "term": "Hoka One One",
    "aliases": [],
    "owner": "Hoka One One Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Hoka One One."
  },
  {
    "term": "Brooks Ghost",
    "aliases": [],
    "owner": "Brooks Ghost Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Brooks Ghost."
  },
  {
    "term": "Saucony Endorphin",
    "aliases": [],
    "owner": "Saucony Endorphin Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Saucony Endorphin."
  },
  {
    "term": "Mizuno Wave",
    "aliases": [],
    "owner": "Mizuno Wave Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Mizuno Wave."
  },
  {
    "term": "Asics Gel",
    "aliases": [],
    "owner": "Asics Gel Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Asics Gel."
  },
  {
    "term": "Diadora Heritage",
    "aliases": [],
    "owner": "Diadora Heritage Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Diadora Heritage."
  },
  {
    "term": "Karhu",
    "aliases": [],
    "owner": "Karhu Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Karhu."
  },
  {
    "term": "Walsh",
    "aliases": [],
    "owner": "Walsh Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Walsh."
  },
  {
    "term": "Wilson Evolution",
    "aliases": [],
    "owner": "Wilson Evolution Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Wilson Evolution."
  },
  {
    "term": "Molten",
    "aliases": [],
    "owner": "Molten Global Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "USPTO active registered commercial brand: Molten."
  },
  {
    "term": "Pop Mart",
    "aliases": [
      "Labubu",
      "The Monsters",
      "Zimomo",
      "Mokoko",
      "Skullpanda",
      "Dimoo",
      "Hirono",
      "Crybaby",
      "POPMART",
      "泡泡玛特",
      "拉布布"
    ],
    "owner": "Beijing Pop Mart Cultural & Creative Co., Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Massive 2024-2026 federal TRO litigation wave targeting Labubu plush keychains, blind boxes, and monster art figurines."
  },
  {
    "term": "Syna World",
    "aliases": [
      "Syna",
      "Central Cee Syna",
      "Syna World Tracksuit",
      "Syna Twinset",
      "Syna Beanie"
    ],
    "owner": "Syna World Ltd (Central Cee)",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "UK drill rapper Central Cee street streetwear brand strictly litigated for unbranded tracksuits and beanies."
  },
  {
    "term": "Skibidi Toilet",
    "aliases": [
      "DaFuq!?Boom!",
      "Titan Cameraman",
      "Titan Speakerman",
      "Titan TV Man",
      "Skibidi",
      "马桶人",
      "监控人"
    ],
    "owner": "Alexey Gerasimov / Invisible Narratives",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Viral YouTube animated series IP heavily counterfeited in Halloween costumes, plushies, and printed tees."
  },
  {
    "term": "Minus Two",
    "aliases": [
      "Minus Two Cargo",
      "-2 Cargo",
      "Minus Two Streetwear"
    ],
    "owner": "Minus Two Clothing Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Viral baggy utility cargo pants with printed front graphics subject to European and US customs seizures."
  },
  {
    "term": "Broken Planet",
    "aliases": [
      "Broken Planet Market",
      "BPM Hoodie",
      "Broken Planet Tracksuit"
    ],
    "owner": "Broken Planet Market Ltd",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "UK sustainable streetwear brand with puff-print cosmic typography targeted by counterfeit operations."
  },
  {
    "term": "Eric Emanuel",
    "aliases": [
      "EE Shorts",
      "Eric Emanuel Shorts",
      "EE Basic Short",
      "EE Mesh Short"
    ],
    "owner": "Eric Emanuel Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Heavy Illinois federal court TRO litigant; mesh basketball shorts with interlocking EE logo strictly defended."
  },
  {
    "term": "Telfar",
    "aliases": [
      "Telfar Bag",
      "Bushwick Birkin",
      "Telfar Shopping Bag",
      "Telfar Logo"
    ],
    "owner": "Telfar LLC",
    "category": "Luxury & Lifestyle",
    "lawsuitRisk": "EXTREME",
    "description": "Embossed circular TC logo vegan leather shopping tote bags frequently targeted in counterfeit lawsuits."
  },
  {
    "term": "Sol de Janeiro",
    "aliases": [
      "Bum Bum Cream",
      "Cheirosa 68",
      "Cheirosa 59",
      "Cheirosa 40",
      "Cheirosa 71",
      "Brazilian Crush",
      "Sol de Janeiro Mist"
    ],
    "owner": "Sol de Janeiro USA, Inc. (L'Occitane)",
    "category": "Cosmetics / Beauty",
    "lawsuitRisk": "EXTREME",
    "description": "Iconic yellow-tub body cream and numbered fragrance body mists aggressively monitored on Amazon and TikTok Shop."
  },
  {
    "term": "Stanley Quencher",
    "aliases": [
      "Stanley Cup",
      "Quencher H2.0",
      "FlowState Tumbler",
      "Stanley 40oz",
      "Stanley 30oz",
      "Stanley 1913"
    ],
    "owner": "Pacific Market International, LLC (PMI Worldwide)",
    "category": "Kitchen / Drinkware",
    "lawsuitRisk": "EXTREME",
    "description": "Massive global viral drinkware with patented rotating 3-position lid and ergonomic handle; hundreds of stores frozen."
  },
  {
    "term": "SharkNinja",
    "aliases": [
      "Ninja Blast",
      "Ninja Creami",
      "Ninja Blender",
      "Shark FlexStyle"
    ],
    "owner": "SharkNinja Operating LLC",
    "category": "Home Appliances / Lighting",
    "lawsuitRisk": "HIGH",
    "description": "Portable cordless blending tumbler and frozen ice cream maker utility patents."
  },
  {
    "term": "Baggu",
    "aliases": [
      "Crescent Bag",
      "Medium Nylon Crescent Bag",
      "Standard Baggu"
    ],
    "owner": "Baggu LLC",
    "category": "Bags / Luggage",
    "lawsuitRisk": "HIGH",
    "description": "Viral nylon crescent crossbody bag design and reusable shopping totes."
  },
  {
    "term": "Calpak",
    "aliases": [
      "Luka Duffel",
      "Luka Belt Bag",
      "Calpak Travel"
    ],
    "owner": "California Pak LLC",
    "category": "Bags / Luggage",
    "lawsuitRisk": "MEDIUM",
    "description": "Puffy quilted nylon travel bags and trolley-sleeve duffel bags."
  },
  {
    "term": "Béis",
    "aliases": [
      "Beis",
      "The Weekender",
      "Beis Travel",
      "Shay Mitchell Beis"
    ],
    "owner": "Béis LLC",
    "category": "Bags / Luggage",
    "lawsuitRisk": "HIGH",
    "description": "Bottom-zipper shoe compartment weekender travel bags."
  },
  {
    "term": "Ganni",
    "aliases": [
      "Ganni Bou Bag",
      "Ganni Butterfly",
      "Ganni Tee"
    ],
    "owner": "Ganni A/S",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "HIGH",
    "description": "Braided handle hexagonal Bou bag and iconic butterfly graphic logo."
  },
  {
    "term": "Sabrina Carpenter",
    "aliases": [
      "Short n' Sweet",
      "Espresso",
      "Taste",
      "Please Please Please",
      "Feather"
    ],
    "owner": "Sabrina Carpenter / Island Records",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "2024-2025 blockbuster tour merchandising, kiss-mark graphics, and lyric typography."
  },
  {
    "term": "Zach Bryan",
    "aliases": [
      "Zach Bryan Merch",
      "Something in the Orange",
      "Quittin Time Tour"
    ],
    "owner": "Zach Bryan Music LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Country music singer tour shirts and typography strictly policed in federal court."
  },
  {
    "term": "Morgan Wallen",
    "aliases": [
      "One Night At A Time Tour",
      "Morgan Wallen Merch",
      "Last Night"
    ],
    "owner": "Morgan Wallen Music LLC",
    "category": "Character / Entertainment",
    "lawsuitRisk": "HIGH",
    "description": "Country music superstar tour apparel and portrait bootlegs targeted in TRO orders."
  },
  {
    "term": "Cactus Jack",
    "aliases": [
      "Travis Scott Merch",
      "Utopia",
      "Jackboys",
      "Astroworld",
      "Jumpman Jack"
    ],
    "owner": "LaFlame Enterprises, Inc.",
    "category": "Fashion / Footwear",
    "lawsuitRisk": "EXTREME",
    "description": "Cross logo and doodle typography heavily litigated across eBay, Etsy, and Shopify."
  },
  {
    "term": "Sanrio High Risk",
    "aliases": [
      "Kuromi",
      "Cinnamoroll",
      "My Melody",
      "Pochacco",
      "Pompompurin",
      "Keroppi",
      "Badtz-Maru",
      "库洛米",
      "美乐蒂",
      "玉桂狗"
    ],
    "owner": "Sanrio Company, Ltd.",
    "category": "Character / Entertainment",
    "lawsuitRisk": "EXTREME",
    "description": "Secondary Sanrio characters heavily dropshipped as car accessories, press-on nails, and phone cases."
  }
];
