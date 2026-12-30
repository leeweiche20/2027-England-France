export interface SpotGuide {
  id: string;
  kind: 'history' | 'food';
  title: string;
  matchKeys: string[];
  // For sights
  history?: string;
  highlights?: string[];
  // For restaurants / cafes
  mustOrders?: string[];
  // Shared practical tip (20-sec read on site)
  tip: string;
}

export const SPOT_GUIDES: SpotGuide[] = [
  // ===== DAY 1 · 倫敦 =====
  {
    id: 'covent-garden',
    kind: 'history',
    title: 'Covent Garden 柯芬園',
    matchKeys: ['Covent Garden 柯芬園'],
    history: '原為中世紀西敏修道院的菜園（Convent Garden），17 世紀起成為倫敦最具代表性的果菜花卉市場，1980 年改建為融合市集與街頭演出的玻璃拱頂商場。',
    highlights: [
      '抬頭欣賞 19 世紀保留至今的維多利亞鐵藝玻璃天井。',
      'Piazza 廣場常有經審查通過的街頭藝術家與歌劇表演。',
    ],
    tip: '傍晚點燈最有氣氛，Apple Market 周邊聚集手作攤位與百年小店。',
  },
  {
    id: 'neals-yard',
    kind: 'history',
    title: 'Neal’s Yard 與 Seven Dials',
    matchKeys: ['Neal’s Yard'],
    history: 'Seven Dials 在 17 世紀以放射狀七條街道與中央日晷柱聞名；鄰近的 Neal’s Yard 曾是髒亂的倉庫巷弄，1970 年代被社區改造成繽紛彩繪的環保健康小庭院。',
    highlights: [
      'Neal’s Yard 窄巷內滿是鮮黃、靛藍與珊瑚紅外牆，是倫敦經典拍照角落。',
      'Seven Dials 圓環中央立有重建的六面（搭配柱頂）日晷紀念柱。',
    ],
    tip: '庭院入口相當低調，從 Short’s Gardens 或 Monmouth St 彎進去很容易錯過。',
  },
  {
    id: 'flat-iron',
    kind: 'food',
    title: 'Flat Iron 牛排（Covent Garden）',
    matchKeys: ['Flat Iron'],
    mustOrders: [
      'Flat Iron Steak（招牌肩胛板腱牛排）：價格親民、肉嫩多汁，推薦點 Medium Rare。',
      'Creamed Spinach（奶油菠菜）或 Crispy Aubergine（酥脆茄子）：配菜評價極高。',
      'Beef Dripping Chips（牛油炸薯條）：搭配特製青醬或胡椒醬很對味。',
    ],
    tip: '免費附贈爆米花開胃；餐後會給一支小菜刀造型代幣，出門時記得換一支免費海鹽焦糖霜淇淋。',
  },

  // ===== DAY 2 · 倫敦 =====
  {
    id: 'baker-street',
    kind: 'history',
    title: 'Baker Street 與福爾摩斯景點',
    matchKeys: ['Baker Street'],
    history: '柯南・道爾在小說中將福爾摩斯住處設定在貝克街 221B 號；書寫當時貝克街門牌只編到 85 號，如今則在實際的 237–241 號之間設立福爾摩斯博物館並掛上 221B 門牌。',
    highlights: [
      '出站即可尋找經典剪影磁磚壁畫與戶外福爾摩斯銅像。',
      '即使不入館，一樓禮品店與維多利亞門面仍非常好拍。',
    ],
    tip: '若要順道買紀念品，逛完後步行 8 分鐘即可接上獨立書店 Daunt Books。',
  },
  {
    id: 'daunt-books',
    kind: 'history',
    title: 'Daunt Books',
    matchKeys: ['Daunt Books'],
    history: '建於 1910 年的愛德華時代老建築，被譽為全球最美書店之一，原本專賣旅遊書，最大特色是「依國家分類」而非書種。',
    highlights: [
      '往深處走到後廳，仰看三層深橡木書廊、天窗採光與彩色玻璃窗。',
      '招牌帆布托特包印有書店手繪建築插畫，是熱門伴手禮。',
    ],
    tip: '週日人潮較集中，拍照時留意不要擋住後方樓梯與窄走道。',
  },
  {
    id: 'nhm',
    kind: 'history',
    title: '自然史博物館 Natural History Museum',
    matchKeys: ['自然史博物館'],
    history: '1881 年開幕的羅曼復興式「自然大教堂」，建築外牆與拱頂雕刻滿了動植物與化石圖騰，收藏超過 8,000 萬件自然標本。',
    highlights: [
      'Hintze Hall 中央大廳懸掛的巨大藍鯨骨架「Hope」。',
      '恐龍展區（Dinosaurs）與會震動的地震模擬空間、礦物寶石室。',
    ],
    tip: '強烈建議提前免費預約時段，從 South Kensington 站地下通道可避開雨水與地面車流。',
  },
  {
    id: 'hyde-park',
    kind: 'history',
    title: 'Hyde Park 海德公園',
    matchKeys: ['Hyde Park'],
    history: '曾是亨利八世 1536 年的皇家狩獵場，17 世紀正式對公眾開放，是倫敦最著名的皇家公園之一，也是演說者之角（Speakers’ Corner）所在地。',
    highlights: [
      'Serpentine 九曲湖畔適合放慢步調看水鳥與秋葉倒影。',
      '若走近東北角可看到象徵言論自由的 Speakers’ Corner。',
    ],
    tip: '從自然史博物館北行過來散步剛剛好，往東順勢接上 Harrods 所在的 Knightsbridge。',
  },
  {
    id: 'harrods',
    kind: 'history',
    title: 'Harrods 哈洛德百貨',
    matchKeys: ['Harrods'],
    history: '創立於 1849 年的傳奇奢華百貨，由茶葉雜貨舖起家，如今以紅磚外牆與夜晚點亮的萬顆燈泡聞名，是英國皇室與全球旅人必訪地標。',
    highlights: [
      'Food Halls 美食大廳的維多利亞磁磚天花板與甜點櫃。',
      '埃及風手扶梯（Egyptian Escalator）與茶葉／伴手禮專區、Jellycat 櫃位。',
    ],
    tip: '室內非常容易迷路，想買 Jellycat 與茶葉建議直接看樓層導覽鎖定櫃位。',
  },
  {
    id: 'burger-lobster',
    kind: 'food',
    title: 'Burger & Lobster（Knightsbridge）',
    matchKeys: ['Burger & Lobster'],
    mustOrders: [
      'Whole Lobster（整隻龍蝦）：可選清蒸或炭烤，必搭檸檬蒜味奶油醬。',
      'Lobster Roll（龍蝦堡）：冰涼龍蝦肉拌微酸美乃滋，夾進烤奶油布里歐麵包。',
      'Combo 雙人拼盤：同時吃到龍蝦＋牛肉漢堡＋薯條沙拉最划算。',
    ],
    tip: '位於 Harvey Nichols 百貨 5 樓（Harrods 步行約 3 分鐘），週日也營業到晚上。',
  },

  // ===== DAY 3 · 倫敦 =====
  {
    id: 'buckingham',
    kind: 'history',
    title: 'Buckingham Palace 白金漢宮衛兵交接',
    matchKeys: ['Buckingham Palace'],
    history: '自 1837 年維多利亞女王登基後成為英國君主在倫敦的正式官邸，紅衣熊皮帽衛兵交接儀式延續自 17 世紀，象徵守護王室的軍禮傳統。',
    highlights: [
      '軍樂隊常在儀式前後演奏進行曲或經典流行曲改編。',
      '可抬頭確認旗桿：升英國王室旗代表國王人在宮內，升國旗則不在。',
    ],
    tip: '維多利亞紀念碑台階視野較佳，建議至少提早 30–40 分鐘卡位。',
  },
  {
    id: 'westminster-abbey',
    kind: 'history',
    title: 'Westminster Abbey 西敏寺',
    matchKeys: ['Westminster Abbey'],
    history: '近千年來英國君主加冕與王室婚禮的聖地（自 1066 年征服者威廉起幾乎所有英王皆在此加冕），也是牛頓、達爾文、狄更斯等名人的長眠處。',
    highlights: [
      '中殿仰看極高挑的哥德式肋架拱頂，以及加冕椅（Coronation Chair）。',
      '詩人角（Poets’ Corner）與達爾文、牛頓、霍金的紀念墓碑。',
      '亨利七世禮拜堂如扇貝般綻放的垂飾扇形拱頂。',
    ],
    tip: '現場免費提供中文語音導覽，建議預留完整 1.5 小時慢慢聽。',
  },
  {
    id: 'big-ben',
    kind: 'history',
    title: 'Big Ben 大笨鐘與國會大廈',
    matchKeys: ['Big Ben'],
    history: '大笨鐘正式名稱為「伊莉莎白塔」，建於 1859 年大火後的西敏宮重建工程；「Big Ben」其實是指塔內重達 13.5 噸的大銅鐘本身。',
    highlights: [
      '鐘面剛完成大型修復，金色齒輪與普魯士藍指針色澤鮮明。',
      '走到西敏橋（Westminster Bridge）中段能同時拍下大笨鐘與國會長廊倒影。',
    ],
    tip: '整點會敲響著名的西敏寺鐘聲，橋上人潮多請留意隨身物品。',
  },
  {
    id: 'fallow',
    kind: 'food',
    title: 'Fallow 現代英式料理',
    matchKeys: ['Fallow'],
    mustOrders: [
      'Corn Ribs（酥炸玉米肋條）：裹滿香料粉、招牌必點開胃菜。',
      'Mushroom Parfait（蘑菇慕斯抹醬）：搭配熱麵包與香菇凍，極受好評。',
      'Cod’s Head（烤鱈魚頭）：餐廳以永續全食利用聞名，風味濃郁意外驚豔。',
    ],
    tip: '屬於倫敦超難訂熱門名店，一定要事先官網訂位，甜點 Chelsea Tart 也很推薦。',
  },
  {
    id: 'city-cruises',
    kind: 'history',
    title: 'City Cruises 泰晤士河遊船',
    matchKeys: ['City Cruises'],
    history: '泰晤士河數百年來是倫敦最重要的貿易與交通動脈，乘船沿河向東能用不同於步行的低視角串聯千禧橋、聖保羅與倫敦塔橋。',
    highlights: [
      '露天甲板拍照毫無反光；怕冷也能坐下層溫暖玻璃艙。',
      '沿途船上常有風趣的英文現場導覽解說橋樑故事。',
    ],
    tip: '泰晤士河面風較大，傍晚出發建議多帶一件防風外套。',
  },
  {
    id: 'london-eye',
    kind: 'history',
    title: 'London Eye 倫敦眼',
    matchKeys: ['London Eye 倫敦眼'],
    history: '為慶祝千禧年於 2000 年啟用，高 135 公尺、共有 32 個封閉玻璃艙（象徵大倫敦 32 個行政區），轉一圈約 30 分鐘，原本只是臨時建築卻因大受歡迎永久保留。',
    highlights: [
      '黃昏場次可同時看見白金漢宮、大笨鐘與倫敦天際線漸次亮燈。',
      '玻璃艙行進非常平穩，幾乎沒有晃動感。',
    ],
    tip: '排隊時通常會先過安檢，預訂時段前 15 分鐘到即可。',
  },
  {
    id: 'blacklock',
    kind: 'food',
    title: 'Blacklock 炭烤英式肉排',
    matchKeys: ['Blacklock'],
    mustOrders: [
      'All-In（綜合肉排拼盤）：一次吃到牛、豬、羊排，底層鋪滿吸飽肉汁的烤餅（Flatbread）。',
      'Beef Dripping Chips（牛油薯條）或 Charred Cauliflower（炭烤花椰菜）。',
      'White Chocolate Cheesecake（白巧克力起司蛋糕）：現場一大盆挖上桌的招牌收尾。',
    ],
    tip: '氣氛熱鬧輕鬆，招牌肉排用鐵熨斗壓烤（Blacklock 源自鐵熨斗品牌）逼出焦香。',
  },

  // ===== DAY 4 · 倫敦 =====
  {
    id: 'tower-of-london',
    kind: 'history',
    title: 'Tower of London 倫敦塔',
    matchKeys: ['Tower of London'],
    history: '由征服者威廉在 1066 年後動工興建，曾是諾曼王朝城堡、皇家宮殿、造幣廠、動物園與處決重犯的監獄（如亨利八世的第二任王后安・博林）。',
    highlights: [
      '一開門先直奔「Crown Jewels 皇冠珠寶館」，免排長隊看帝國皇冠與大鑽石。',
      '白塔（White Tower）皇家軍械收藏與中世紀城堡主建築。',
      '草坪上的傳說烏鴉（傳言烏鴉若離開倫敦塔，王國就會傾覆）。',
    ],
    tip: '可參加門口紅黑制服衛兵（Yeoman Warder / Beefeater）的免費幽默導覽，故事很精彩。',
  },
  {
    id: 'borough-market',
    kind: 'food',
    title: 'Borough Market 波羅市場',
    matchKeys: ['Borough Market'],
    mustOrders: [
      'The Black Pig（慢烤豬肉漢堡）或 Humble Crumble（熱烤蘋果奶酥派）。',
      'Kappacasein（起司三明治 Toastie）或 Richard Haward’s 生蠔攤。',
      'Monmouth Coffee（市場邊精品手沖或 Flat White，搭配現烤可頌）。',
    ],
    tip: '建議 12 點前到避開尖峰人潮；週日之外大多攤位活絡，記得多帶衛生紙方便邊走邊吃。',
  },
  {
    id: 'st-pauls',
    kind: 'history',
    title: 'St Paul’s Cathedral 聖保羅大教堂',
    matchKeys: ['St Paul’s Cathedral'],
    history: '1666 年倫敦大火燒毀舊堂後，由建築大師雷恩（Christopher Wren）重建，1710 年完工；二戰德軍空襲倫敦時它奇蹟般屹立不搖，成為英國堅韌精神象徵。',
    highlights: [
      '巴洛克風格巨大穹頂內部壁畫與金碧輝煌的主祭壇。',
      '有體力可登階至「Whispering Gallery 耳語廊」甚至戶外黃金廊俯瞰倫敦。',
    ],
    tip: '教堂內部禁止攝影；地下室（Crypt）安葬著威靈頓公爵與納爾遜將軍。',
  },
  {
    id: 'leadenhall',
    kind: 'history',
    title: 'Leadenhall Market 利德賀市場',
    matchKeys: ['Leadenhall Market'],
    history: '歷史可追溯至 14 世紀羅馬時期廣場，現存維多利亞華麗穹頂改建於 1881 年，是《哈利波特》第一集「斜角巷」與破釜酒吧入口的取景地。',
    highlights: [
      '暗紅與奶油金配色的鑄鐵拱頂、鵝卵石地面與典雅商店門面。',
      '電影裡破釜酒吧的藍色木門位於市場南側 Bull’s Head Passage。',
    ],
    tip: '平日中午是金融城上班族聚餐高峰，下午 3 點過後拍空景最舒服。',
  },
  {
    id: 'one-new-change',
    kind: 'history',
    title: 'One New Change 屋頂露台',
    matchKeys: ['One New Change'],
    history: '由法國建築大師 Jean Nouvel 設計的現代玻璃商場，緊貼聖保羅大教堂東側，是倫敦著名的免費開放屋頂視角。',
    highlights: [
      '搭透明景觀電梯直達 6 樓免費露台，幾乎零遮蔽正對聖保羅大教堂巨型圓頂。',
    ],
    tip: '比起 Sky Garden 不用提前搶票，天氣好時順路上來 10 分鐘拍照超划算。',
  },
  {
    id: 'sky-garden',
    kind: 'history',
    title: 'Sky Garden 空中花園',
    matchKeys: ['Sky Garden'],
    history: '位於 20 Fenchurch Street（外號「對講機大樓」）35 層頂樓，是倫敦少見免費開放預約的超高層玻璃溫室觀景台，結合室內熱帶植栽與 360 度環景視野。',
    highlights: [
      '南側露台直望泰晤士河對岸碎片塔（The Shard）、塔橋與倫敦塔。',
      '西側能看到聖保羅大教堂圓頂矗立在金融城高樓間。',
    ],
    tip: '免費票通常提前 3 週週一釋出且很快秒殺；入場需安檢，記得隨身帶護照正本備查。',
  },
  {
    id: 'hope-smithfield',
    kind: 'food',
    title: 'The Hope Smithfield',
    matchKeys: ['The Hope Smithfield'],
    mustOrders: [
      'Handmade British Pie（每日手工英式鹹派，常有燉牛肉或雞肉蘑菇口味）。',
      'Scotch Egg（蘇格蘭炸蛋）或配搭薯泥與肉汁（Mash & Gravy）。',
      '在地精釀生啤酒（Cask Ale）體驗倫敦百年酒吧文化。',
    ],
    tip: '就位於 Smithfield 肉品市場旁，搭車回 Bloomsbury 很順路；若想換口味也可去 Sky Garden 旁的 Blacklock City。',
  },

  // ===== DAY 5 · 倫敦郊區 =====
  {
    id: 'cambridge',
    kind: 'history',
    title: 'Cambridge 劍橋大學城',
    matchKeys: ['Cambridge'],
    history: '創立於 1209 年的英語世界第二古老大學，徐志摩的《再別康橋》與牛頓、達爾文、圖靈等科學巨擘都與這座沿康河展開的學院城緊密相連。',
    highlights: [
      '國王學院禮拜堂（King’s College Chapel）壯麗的歌德式扇形穹頂。',
      '康河撐篙（Punting）經過數學橋、嘆息橋與學院後花園。',
    ],
    tip: '團體一日遊停留時間有限，建議先確認是否含國王學院門票或撐篙，集合點記準。',
  },
  {
    id: 'oxford',
    kind: 'history',
    title: 'Oxford 牛津大學城',
    matchKeys: ['Oxford 牛津'],
    history: '英語世界最古老大學城（11 世紀末已有教學紀錄），由三十多所獨立學院組成，被詩人稱作「夢幻尖塔之城」，亦是《哈利波特》多處場景靈感來源。',
    highlights: [
      '基督堂學院（Christ Church）大廳與石階（霍格華茲餐廳原型）。',
      '拉德克利夫圓廳（Radcliffe Camera）巴洛克圓頂圖書館外觀。',
      '嘆息橋（Bridge of Sighs）與愛麗絲夢遊仙境主題老店。',
    ],
    tip: '蜂蜜色 Cotswold 石牆在下午斜陽下特別漂亮，穿好走的鞋子穿梭石板路。',
  },

  // ===== DAY 6 · 倫敦郊區 =====
  {
    id: 'windsor',
    kind: 'history',
    title: 'Windsor Castle 溫莎城堡',
    matchKeys: ['Windsor Castle'],
    history: '全球最古老、規模最大且持續有人居住的皇家城堡，自征服者威廉於 11 世紀建起以來，一直是英國王室近千年的週末與重要節慶居所。',
    highlights: [
      '國家套房（State Apartments）內的歷代名畫與兵器廳。',
      '聖喬治禮拜堂（St George’s Chapel）：亨利八世與已故女王伊莉莎白二世安息地。',
      '瑪麗皇后玩偶屋：精緻程度宛如微縮皇宮。',
    ],
    tip: '聖喬治禮拜堂有時於週日不開放遊客參觀（你的行程是週四，安排剛好！）。',
  },
  {
    id: 'stonehenge',
    kind: 'history',
    title: 'Stonehenge 巨石陣',
    matchKeys: ['Stonehenge'],
    history: '建於約西元前 3000–2000 年新石器與青銅時期，部分藍石竟然從 200 多公里外的威爾斯運來，精準對齊夏至日出與冬至日落，至今仍是史前天文與祭祀之謎。',
    highlights: [
      '沿環形步道觀察巨大的三石牌坊（Trilithon）榫接構造。',
      '遊客中心展示的史前村落茅屋重建模型與出土陶器。',
    ],
    tip: '草原空曠且常起強風，即使晴天也建議多備薄風衣與保暖帽。',
  },
  {
    id: 'bath',
    kind: 'history',
    title: 'Bath Roman Baths 巴斯羅馬浴場',
    matchKeys: ['Bath Roman Baths'],
    history: '西元 70 年左右羅馬人在此唯一的天然溫泉眼建起浴場神廟，18 世紀喬治亞時期更發展為英國上流社會的優雅溫泉度假城（珍・奧斯汀曾長住於此）。',
    highlights: [
      '翡翠綠露天大浴池（Great Bath）蒸氣繚繞與周圍羅馬神廟柱廊。',
      '出土的米涅瓦女神鍍金銅頭像與古老許願咒語鉛板。',
    ],
    tip: '館內可免費領取中文語音導覽；附近皇家新月樓（Royal Crescent）若時間夠也很值得一看。',
  },

  // ===== DAY 7 · 倫敦 =====
  {
    id: 'british-museum',
    kind: 'history',
    title: 'British Museum 大英博物館',
    matchKeys: ['British Museum'],
    history: '1753 年成立、1759 年對公眾開放，是世界首座國立公共博物館，藏品超過 800 萬件，見證數千年橫跨埃及、希臘、美索不達米亞與亞洲的人類文明。',
    highlights: [
      '鎮館必看：羅塞塔石碑（解開古埃及象形文字關鍵）、帕德嫩神廟石雕、摩艾像 Hoa Hakananai’a。',
      '中庭大廳（Great Court）：玻璃鋼骨穹頂環抱圓形閱覽室，採光絕美。',
      '兩河流域亞述人面牛身守護神浮雕與古埃及木乃伊廳。',
    ],
    tip: '館藏龐大，3 小時建議鎖定 4–5 個核心展廳，不要試圖走完每一層。',
  },
  {
    id: 'circolo-popolare',
    kind: 'food',
    title: 'Circolo Popolare 義式餐廳',
    matchKeys: ['Circolo Popolare'],
    mustOrders: [
      'La Gran Carbonara / Lemon Pasta：整顆帕瑪森起司輪拌製或酸爽西西里檸檬麵。',
      'Neapolitan Pizza（拿坡里窯烤披薩，餅皮蓬鬆帶豹紋焦點）。',
      'Incomparable Lemon Pie（超浮誇超高蛋白霜檸檬塔，拍照必點）。',
    ],
    tip: '牆面鋪滿 2 萬個酒瓶與垂墜植栽，超適合拍大景；份量偏大，兩人點 2 主菜＋1 前菜即可。',
  },
  {
    id: 'british-library',
    kind: 'history',
    title: 'British Library 大英圖書館',
    matchKeys: ['British Library'],
    history: '英國國家圖書館，典藏超過 1.7 億件文獻，其免費的「Treasures Gallery 珍寶廳」珍藏密度堪稱博物館等級。',
    highlights: [
      '1215 年《大憲章》（Magna Carta）原件與達文西手稿筆記。',
      '莎士比亞《第一對開本》、披頭四（Beatles）手寫歌詞草稿。',
      '大廳中央挑高 6 層的「國王圖書館」玻璃書塔。',
    ],
    tip: '珍寶廳光線偏暗保護手稿，禁止閃光燈；這裡非常安靜適合歇腳充電。',
  },
  {
    id: 'selfridges',
    kind: 'history',
    title: 'Selfridges 百貨',
    matchKeys: ['Selfridges'],
    history: '1909 年由美國企業家 Harry Gordon Selfridge 創立，首創把香水彩妝放在一樓、鼓勵「只是逛逛也可以」的現代百貨體驗，亦是英國影集《Selfridge 先生》原型。',
    highlights: [
      '一樓建築柱廊與以創意藝術著名的牛津街櫥窗設計。',
      'Food Hall 甜點區、設計師包袋與 Jellycat 熱門專櫃。',
    ],
    tip: '與隔壁 15 分鐘前的哈利波特旗艦店相近，時間緊湊建議事先列好購買清單。',
  },
  {
    id: 'bancone',
    kind: 'food',
    title: 'Bancone 手工義大利麵',
    matchKeys: ['Bancone'],
    mustOrders: [
      'Silk Handkerchiefs（絲綢手帕寬麵）：必點中的必點！核桃奶油醬頂上打一顆金黃蛋黃。',
      'Spicy Pork & Nduja Ragu（辣味肉醬手工短麵）。',
      'Focaccia 搭配油漬橄欖或 Burrata，開胃剛剛好。',
    ],
    tip: '你訂的是 17:30，記得跟店員說 19:00 要看《獅子王》，他們上菜節奏非常熟練。',
  },
  {
    id: 'lion-king',
    kind: 'history',
    title: 'The Lion King《獅子王》音樂劇',
    matchKeys: ['The Lion King'],
    history: '改編自 1994 年迪士尼動畫，1999 年起在倫敦 Lyceum 劇院駐演超過四分之一個世紀，由導演 Julie Taymor 將非洲傳統面具與巨型偶戲完美結合。',
    highlights: [
      '開場曲〈Circle of Life〉長頸鹿、大象與飛鳥會從觀眾席兩側走道緩緩進場。',
      '劇院建築本身為 19 世紀典雅古蹟，一進場就很有西區儀式感。',
    ],
    tip: '開場 3 分鐘是全劇最震撼畫面，務必提前 20 分鐘入座以免錯過。',
  },

  // ===== DAY 8 · 倫敦 → 巴黎 =====
  {
    id: 'notting-hill',
    kind: 'history',
    title: 'Notting Hill 與 Portobello Market',
    matchKeys: ['Notting Hill', 'Portobello Market'],
    history: '19 世紀曾是郊區牧場與磚窯區，後發展為加勒比海移民社群與藝文人士聚居地，以粉彩排屋、諾丁丘嘉年華及 1999 年同名愛情電影聞名全球。',
    highlights: [
      '週六是古董市集最盛大的一天，銀器、黑膠、復古飾品攤位綿延整條街。',
      'Westbourne Grove 與 Lancaster Road 兩側是經典馬卡龍色排屋。',
    ],
    tip: '市集人潮多且窄，注意扒手並嚴守 12:30–13:00 左右啟程往 St Pancras。',
  },
  {
    id: 'eurostar',
    kind: 'history',
    title: 'St Pancras 國際車站與 Eurostar',
    matchKeys: ['St Pancras International'],
    history: '紅磚新哥德式建築落成於 1868 年，曾險些遭拆除，保存修復後成為歐洲之星英國總站，透過英法海底隧道最快約 2 小時 15 分就能直達巴黎市中心。',
    highlights: [
      '大廳內的巨型青銅情侶雕像《The Meeting Place》與〈I Want My Time With You〉霓虹字。',
      '月台上方跨度達 74 公尺的 Barlow Shed 維多利亞鋼構拱頂。',
    ],
    tip: '英國出境與法國入境都在此一次完成（刷護照與安檢），務必至少提早 60–90 分鐘抵達報到。',
  },

  // ===== DAY 9 · 巴黎 =====
  {
    id: 'luxembourg',
    kind: 'history',
    title: 'Luxembourg Gardens 盧森堡花園',
    matchKeys: ['盧森堡花園'],
    history: '1612 年由法國王后瑪麗・德・美第奇下令興建，靈感來自她家鄉佛羅倫斯的碧提宮，如今是巴黎人最愛曬太陽、發呆與放木帆船的城市綠洲。',
    highlights: [
      '八角水池旁的綠色鐵椅可自由搬動面向陽光。',
      '北側林蔭下的梅迪奇噴泉（Fontaine Médicis）倒影極具詩意。',
    ],
    tip: '早晨 9 點前後氣氛最靜謐，非常適合帶一顆可頌坐著吃早餐。',
  },
  {
    id: 'notre-dame',
    kind: 'history',
    title: 'Notre-Dame 巴黎聖母院',
    matchKeys: ['Notre-Dame'],
    history: '1163 年動工、歷經近兩世紀才完成的法國哥德式代表作，見證拿破崙加冕；2019 年遭遇大火後耗時五年精細修復，已於 2024 年底重新對外開放。',
    highlights: [
      '修復後潔白明亮的石灰岩穹頂與經典玫瑰花窗。',
      '正門三道拱門上的末日審判浮雕與高聳雙鐘樓。',
    ],
    tip: '塞納河對岸左岸往回拍能收入完整的飛扶壁（Flying Buttress）側面輪廓。',
  },
  {
    id: 'sainte-chapelle',
    kind: 'history',
    title: 'Sainte-Chapelle 聖禮拜堂',
    matchKeys: ['Sainte-Chapelle'],
    history: '路易九世（聖路易）為珍藏耶穌荊棘冠等聖物，於 1248 年火速建成這座皇家私人禮拜堂，僅用 7 年就打造出哥德式建築史上的光影奇蹟。',
    highlights: [
      '登上二樓主堂：15 面高約 15 公尺的彩繪玻璃幾乎取代牆壁，描繪超過千幅聖經故事。',
      '細看西側巨大的啟示錄玫瑰花窗與滿天星斗藍色拱頂。',
    ],
    tip: '陽光斜照（尤其晴天下午）色彩最迷人；持 Pass 仍需事前預約時段並通過法院安檢。',
  },
  {
    id: 'shakespeare-co',
    kind: 'history',
    title: 'Shakespeare and Company 莎士比亞書店',
    matchKeys: ['Shakespeare and Company'],
    history: '1951 年由美國人 George Whitman 創立（承襲海明威世代的老書店名號），數十年來收留過數萬名落腳寫作的流浪文青，被稱作「世界左岸的烏托邦」。',
    highlights: [
      '店內免費蓋上可愛的紀念章（可請店員蓋在買的新書扉頁）。',
      '窄小木樓梯上去的閱讀室，寫著 "Be not inhospitable to strangers..." 經典名言。',
    ],
    tip: '店內禁止拍照，門外常有排隊人潮，挑早上或平日離峰去會順暢很多。',
  },
  {
    id: 'cafe-de-flore',
    kind: 'food',
    title: 'Café de Flore 花神咖啡',
    matchKeys: ['Café de Flore'],
    mustOrders: [
      'Chocolat chaud（經典熱巧克力）：附上一壺濃郁熱可可與鮮奶油。',
      'Croissant 或 Pain au Chocolat（經典奶油可頌／巧克力捲）。',
      'Café crème（法式拿鐵）搭配火腿起司吐司（Croque-Monsieur）。',
    ],
    tip: '存在主義大師沙特與波娃當年寫作據點；戶外籐椅座位最有巴黎感，想體驗二樓紅絨沙發也能問店員。',
  },
  {
    id: 'pantheon',
    kind: 'history',
    title: 'Panthéon 巴黎萬神殿',
    matchKeys: ['Panthéon'],
    history: '原為路易十五許願康復後興建的聖日內維耶大教堂，法國大革命後改為安葬國家偉人的世俗殿堂，正面刻著「偉人們，祖國感謝你們」。',
    highlights: [
      '大廳中央晃動的「傅科擺」（Foucault Pendulum）：1851 年在此直接證明地球自轉。',
      '地下墓室長眠著伏爾泰、盧梭、雨果、左拉與居禮夫人等先賢。',
    ],
    tip: '穹頂高挑莊嚴，若開放登頂，上面俯瞰巴黎與艾菲爾鐵塔的視角極佳。',
  },
  {
    id: 'brasserie-des-pres',
    kind: 'food',
    title: 'Brasserie des Prés',
    matchKeys: ['Brasserie des Prés'],
    mustOrders: [
      'Oeuf Mayonnaise（法式蛋黃醬水煮蛋）：巴黎小酒館評比常勝前菜。',
      'Saucisse-Purée（肉腸佐奶油馬鈴薯泥）或 Confit de Canard（油封鴨腿）。',
      'Profiterole（手工泡芙淋溫熱巧克力醬）。',
    ],
    tip: '與 Pink Mamma 同屬風格超強的 Nouvelle Garde 集團，週日全天營業不停歇，早點去或先訂位都很安心。',
  },

  // ===== DAY 10 · 巴黎 =====
  {
    id: 'chaillot',
    kind: 'history',
    title: 'Palais de Chaillot 夏佑宮（人權廣場）',
    matchKeys: ['Palais de Chaillot'],
    history: '為 1937 年巴黎世界博覽會興建的新古典雙翼建築，兩翼之間的人權廣場（Trocadéro）與階梯，是所有明信片拍攝艾菲爾鐵塔的標準對稱機位。',
    highlights: [
      '清晨順光時鐵塔金屬紋理最清晰，兩翼雕像群很有氣勢。',
      '廣場正對面即為百年茶屋 Carette Trocadéro。',
    ],
    tip: '熱門拍照點偶有兜售鑰匙圈或簽名黨，專心拍照並顧好隨身包袋。',
  },
  {
    id: 'eiffel',
    kind: 'history',
    title: 'Eiffel Tower 艾菲爾鐵塔',
    matchKeys: ['Eiffel Tower'],
    history: '為紀念法國大革命 100 週年與 1889 年萬國博覽會興建，高約 330 公尺，最初許多藝文人士聯名痛批它是「巨大黑鐵怪物」，原本只計畫保留 20 年，卻成為巴黎永恆象徵。',
    highlights: [
      '二樓（2nd Floor）視角最完整清晰，看得出巴黎奧斯曼放射街區；頂層（Summit）則是最高體驗。',
      '入夜後每到整點會閃爍 5 分鐘金色碎鑽燈光（La Tour Eiffel scintille）。',
    ],
    tip: '票券通常提前 60 天開賣且不包含於巴黎 Pass，記得搶早場電梯票節省排隊。',
  },
  {
    id: 'arc-de-triomphe',
    kind: 'history',
    title: 'Arc de Triomphe 凱旋門',
    matchKeys: ['Arc de Triomphe'],
    history: '拿破崙在奧斯特里茨戰役大勝後於 1806 年下令興建，紀念法國軍隊榮耀；1921 年在門下設置一戰「無名戰士墓」，長明火每晚 18:30 由老兵重燃。',
    highlights: [
      '門墩右側著名的《馬賽曲》出發浮雕，以及門內刻滿將軍與戰役名稱的石牆。',
      '攻頂（無電梯約 284 階）俯瞰 12 條大道從戴高樂廣場放射展開，夕陽時超震撼。',
    ],
    tip: '絕對不要橫越圓環車流！請從香榭麗舍端走專用地下通道過街。',
  },
  {
    id: 'champs-elysees',
    kind: 'history',
    title: 'Champs-Élysées 香榭麗舍大道',
    matchKeys: ['Champs-Élysées'],
    history: '法文原意為希臘神話中英雄靈魂安息的「極樂田野」，17 世紀由太陽王路易十四的園藝大師規劃為林蔭大道，如今連接協和廣場與凱旋門，是國慶閱兵與環法終點。',
    highlights: [
      '由凱旋門往協和廣場方向緩緩下坡，散步視野一路開闊。',
      '大道兩側聚集 LV 旗艦店、Ladurée 百年馬卡龍與典雅拱廊。',
    ],
    tip: '逛累了也能拐進鄰近蒙田大道（Avenue Montaigne），人較少、氣氛更安靜優雅。',
  },

  // ===== DAY 11 · 巴黎 =====
  {
    id: 'versailles',
    kind: 'history',
    title: 'Palace of Versailles 凡爾賽宮本館',
    matchKeys: ['Palace of Versailles'],
    history: '「太陽王」路易十四將父親的狩獵行宮擴建為歐洲最奢華的絕對王權中心（1682 年起遷都於此），直到 1789 年法國大革命爆發才終結王室居所時代。',
    highlights: [
      '鏡廳（Galerie des Glaces）：17 面落地鏡對應 17 面花園窗，亦是《凡爾賽條約》簽署地。',
      '國王與王后大套房的太陽神阿波羅廳與法式極致天花壁畫。',
      '皇家禮拜堂（Chapelle Royale）白金配色雙層柱廊。',
    ],
    tip: '門票預約時段前 20–30 分鐘抵達安檢最穩；本館內有免費官方語音導覽或 App。',
  },
  {
    id: 'lafayette',
    kind: 'history',
    title: 'Galeries Lafayette 拉法葉百貨',
    matchKeys: ['Galeries Lafayette'],
    history: '1912 年落成的新拜占庭式華麗彩色玻璃穹頂（高 43 公尺）令人屏息，原意是讓每位進來購物的巴黎女子都覺得自己像走進皇宮劇院。',
    highlights: [
      '抬頭拍彩色玻璃圓頂，也可免費走到 8 樓頂樓露台遠眺歌劇院與鐵塔。',
      '本館與 Gourmet 美食館相連，集中所有精品與伴手禮（記得帶實體護照辦退稅）。',
    ],
    tip: '想拍穹頂正面照，可直接上 3 樓的延伸玻璃觀景台排隊。',
  },
  {
    id: 'cafe-de-la-paix',
    kind: 'food',
    title: 'Café de la Paix 和平咖啡館',
    matchKeys: ['Café de la Paix'],
    mustOrders: [
      'Soupe à l’oignon（法式焗烤洋蔥湯）：湯頭濃郁，拉絲起司香氣十足。',
      'Mille-feuille（招牌法式千層派）或現做季節甜點。',
      'Escargots（蒜香烤田螺）或海鮮冷盤體驗經典老派巴黎儀式感。',
    ],
    tip: '1862 年與巴黎歌劇院由同一位建築師 Garnier 設計開業，金碧輝煌的天花壁畫本身就是古蹟。',
  },

  // ===== DAY 12 · 巴黎 =====
  {
    id: 'louvre',
    kind: 'history',
    title: 'Musée du Louvre 羅浮宮',
    matchKeys: ['Musée du Louvre'],
    history: '最早建於 1190 年抵禦維京人的中世紀堡壘，後來演變為皇家宮殿，法國大革命後於 1793 年改為對全民開放的藝術博物館；1989 年由貝聿銘設計的玻璃金字塔完工。',
    highlights: [
      '羅浮三寶：米洛的維納斯（Sully 館）、薩莫色雷斯勝利女神（Denon 階梯）、蒙娜麗莎（Denon 館 1F / 2 樓法式計法）。',
      '拿破崙三世套房（Richelieu 館）極度浮誇的水晶吊燈與深紅天鵝絨。',
      '迦納的婚禮（就在蒙娜麗莎正對面，千萬別轉頭錯過！）。',
    ],
    tip: '提前查好想看的展館入口；從地下商場 Carrousel du Louvre 進倒金字塔通常比地面排隊更快。',
  },
  {
    id: 'sanukiya',
    kind: 'food',
    title: 'Sanukiya 讚岐烏龍麵',
    matchKeys: ['Sanukiya'],
    mustOrders: [
      'Tempura Udon（炸蝦天婦羅熱湯烏龍麵）：現揉手打麵條彈牙滑順。',
      'Bukkake / Cold Udon（冷烏龍麵）：更能吃出小麥麵體嚼勁，夏天或趕路很清爽。',
      'Chicken Karaage（日式唐揚炸雞）搭配半熟溫泉蛋。',
    ],
    tip: '離羅浮宮步行只要 5 分鐘且無午休！排隊雖快但尖峰仍可能等 15–20 分鐘。',
  },
  {
    id: 'tuileries',
    kind: 'history',
    title: 'Jardin des Tuileries 杜樂麗花園',
    matchKeys: ['Jardin des Tuileries'],
    history: '16 世紀由凱瑟琳・德・美第奇興建於杜樂麗宮前，後由凡爾賽園藝大師勒諾特改造成經典法式對稱軸線花園，將羅浮宮、協和廣場與凱旋門串在一條筆直視線上。',
    highlights: [
      '兩側修剪工整的栗子樹林蔭道與古典雕塑。',
      '沿著水池往協和廣場方向走，即可順路進入橘園美術館。',
    ],
    tip: '若遇下雨可改走北側 Rue de Rivoli 有頂拱廊街，還能順看百年甜點 Angelina。',
  },
  {
    id: 'orangerie',
    kind: 'history',
    title: 'Musée de l’Orangerie 橘園美術館',
    matchKeys: ['Orangerie'],
    history: '原為杜樂麗宮冬天種植柑橘樹的溫室，莫內晚年將巨幅《睡蓮》聯作捐贈給法國慶祝一戰結束，並親自參與設計這兩間自然採光的橢圓形展廳。',
    highlights: [
      '一樓兩間全白橢圓大廳的 360 度環繞《睡蓮》巨畫（坐中央長椅沉浸最美）。',
      '地下樓藏有塞尚、雷諾瓦、馬諦斯、畢卡索與莫迪里亞尼精品畫作。',
    ],
    tip: '空間尺度舒服不累腳，建議放慢節奏坐個 20 分鐘感受天光變化。',
  },
  {
    id: 'crazy-horse',
    kind: 'history',
    title: 'Crazy Horse 瘋馬秀',
    matchKeys: ['Crazy Horse'],
    history: '1951 年創立於巴黎第 8 區，不同於紅磨坊的華麗歌舞，瘋馬秀以極致精準的幾何燈光、光影投影與前衛法式美學著稱，曾與 Louboutin、Beyoncé 等合作。',
    highlights: [
      '場地小巧私密，幾乎每個位子都看得很清楚。',
      '表演結合藝術燈光與幽默橋段，展現優雅且戲劇感強的巴黎夜生活。',
    ],
    tip: '演出全程嚴禁拍照錄影，建議穿著簡約得體（Smart Casual）提早 20–30 分鐘報到。',
  },

  // ===== DAY 13 · 巴黎 =====
  {
    id: 'orsay',
    kind: 'history',
    title: 'Musée d’Orsay 奧賽美術館',
    matchKeys: ['Musée d\'Orsay'],
    history: '原為 1900 年世博會興建的華麗火車站，差點面臨拆除改建旅館，最終於 1986 年重生為全球最著名的印象派與後印象派藝術殿堂。',
    highlights: [
      '直上 5 樓印象派展廳：梵谷《星夜・隆河》、雷諾瓦《煎餅磨坊的舞會》、馬奈、莫內與竇加。',
      '5 樓巨大透明鐘面後方剪影拍照（望向對岸蒙馬特聖心堂）。',
      '一樓中央大道原為火車軌道，壯麗鐵藝拱頂讓人一進門就震撼。',
    ],
    tip: '建議一入場先直衝 5 樓，避開旅行團由下往上擁擠的人潮。',
  },
  {
    id: 'les-antiquaires',
    kind: 'food',
    title: 'Les Antiquaires 法式小酒館',
    matchKeys: ['Les Antiquaires'],
    mustOrders: [
      'Confit de Canard（經典油封鴨腿配香煎馬鈴薯）。',
      'Bœuf Bourguignon（勃根地紅酒燉牛肉）。',
      'Steak Tartare（法式生牛肉塔塔）或 Soupe à l’oignon（洋蔥湯）。',
    ],
    tip: '就在奧賽美術館步行 3 分鐘處，營業時間超長，幾乎無午休且份量道地實在。',
  },
  {
    id: 'deux-magots',
    kind: 'food',
    title: 'Les Deux Magots 雙叟咖啡',
    matchKeys: ['Les Deux Magots'],
    mustOrders: [
      'Chocolat Chaud à l’ancienne（傳統濃稠熱巧克力）。',
      'Tarte Tatin（反轉焦糖蘋果塔）或經典千層酥。',
      'Café Filtre / Café Crème（傳統法式咖啡）。',
    ],
    tip: '與隔壁花神咖啡齊名，名字源自店內柱上兩尊古老的中國木雕商人像；正好與 10/3 花神分日品嚐。',
  },
  {
    id: 'bourse-de-commerce',
    kind: 'history',
    title: 'Bourse de Commerce 商業交易所（皮諾美術館）',
    matchKeys: ['Bourse de Commerce'],
    history: '建築融合 18 世紀圓形糧倉與 19 世紀鐵藝玻璃穹頂，2021 年由日本建築大師安藤忠雄在圓廳內置入巨大清水模圓柱，改造成當代藝術藏館。',
    highlights: [
      '中庭仰看清水模圓牆對比 19 世紀環形貿易主題壁畫，衝突感極強。',
      '展覽以當代裝置與前衛藝術為主，視當季特展輪替。',
    ],
    tip: '不含於巴黎 Pass，記得提前買時段票；館內也藏有視野不錯的咖啡空間。',
  },

  // ===== DAY 14 · 巴黎 =====
  {
    id: 'catacombs',
    kind: 'history',
    title: 'Paris Catacombs 巴黎地下墓穴',
    matchKeys: ['Paris Catacombs'],
    history: '18 世紀末巴黎市區墓園爆滿且衛生惡化，政府將約 600 萬具先人遺骨遷入地下 20 公尺深的舊石灰岩採石場，整齊排列成莊嚴的「死亡帝國」。',
    highlights: [
      '入口石楣刻著著名警語：「停下！這裡是死亡的帝國（Arrête! C’est ici l’empire de la mort）」。',
      '步行約 1.5 公里的地下長廊，常年恆溫約 14°C 且濕涼。',
    ],
    tip: '強烈提醒：門票只在前 7 天開放搶訂，10/1 在倫敦逛大英時記得設鬧鐘！現場要走約百階螺旋梯且無廁所，建議帶薄外套。',
  },
  {
    id: 'palais-garnier',
    kind: 'history',
    title: 'Palais Garnier 巴黎歌劇院',
    matchKeys: ['Palais Garnier'],
    history: '由建築師 Charles Garnier 耗時 14 年於 1875 年完成，是拿破崙三世時期極致奢華的新巴洛克宮殿，更是知名小說與音樂劇《歌劇魅影》的故事舞台。',
    highlights: [
      'Grand Escalier 大理石主階梯：當時巴黎上流社會「看人與被看」的伸展台。',
      '主劇院觀眾席抬頭看夏卡爾（Chagall）1964 年繪製的夢幻穹頂壁畫。',
      '宛如凡爾賽鏡廳般金光閃閃的 Grand Foyer 大休息廳。',
    ],
    tip: '若遇當天有劇團彩排，主觀眾席可能會暫時關閉，訂票時留意官網公告。',
  },
  {
    id: 'bouillon-chartier',
    kind: 'food',
    title: 'Le Bouillon Chartier 百年食堂',
    matchKeys: ['Le Bouillon Chartier'],
    mustOrders: [
      'Escargots（經典蒜香烤蝸牛，平價入門必試）。',
      'Confit de Canard（油封鴨腿）或 Poireaux Vinaigrette（法式油醋韭蔥）。',
      'Mousse au Chocolat（滑順巧克力慕斯）或 Crème Chantilly（鮮奶油泡芙）。',
    ],
    tip: '1896 年開業、裝潢保留美好年代木頭桌椅與行李架；服務生會把點單直接寫在紙桌巾上超有特色，平日全天無午休。',
  },
  {
    id: 'sacre-coeur',
    kind: 'history',
    title: 'Sacré-Cœur 聖心堂',
    matchKeys: ['Sacré-Cœur'],
    history: '普法戰爭後為祈求和平興建於蒙馬特制高點，採用羅馬—拜占庭式雪白石灰岩，雨水沖刷時會釋出方解石，因此歷經百年仍保持潔白耀眼。',
    highlights: [
      '堂前階梯與草坡是巴黎最開闊的免費市景觀景台，黃昏夕陽絕美。',
      '堂內穹頂擁有全法最大規模的彩色馬賽克基督聖像壁畫。',
    ],
    tip: '搭纜車省力很多（一般地鐵票即可刷）；前坡階梯偶有「手環黨」搭訕，揮手微笑拒絕、保持前進即可。',
  },
  {
    id: 'maison-rose',
    kind: 'history',
    title: 'La Maison Rose 粉紅小屋',
    matchKeys: ['La Maison Rose'],
    history: '位於蒙馬特小巷轉角，1908 年由畫家 Laure Gargallo 漆成粉紅配綠窗，常出現於畫家莫里斯・郁特里羅（Utrillo）畫作與《艾蜜莉在巴黎》場景中。',
    highlights: [
      '從 Rue de l’Abreuvoir 往上回拍，能同時拍下粉紅轉角與後方聖心堂白頂。',
    ],
    tip: '傍晚街角拍照人潮較少，即使沒入內用餐也能在附近巷弄體驗老蒙馬特村莊感。',
  },
  {
    id: 'pink-mamma',
    kind: 'food',
    title: 'Pink Mamma 義式玻璃屋餐廳',
    matchKeys: ['Pink Mamma'],
    mustOrders: [
      'La Fameuse Pâte à la Truffe（招牌黑松露寬扁麵，幾乎每桌必點）。',
      'Burrata / Stracciatella（鮮濃義式水牛乳酪冷盤）。',
      'Tiramisu（經典提拉米蘇）或窯烤拿坡里披薩。',
    ],
    tip: '四層樓裝潢風格各異，最搶手的是頂樓玻璃溫室；務必 30 天前法國時間 09:00 準時上官網搶位！',
  },
  {
    id: 'moulin-rouge',
    kind: 'history',
    title: 'Moulin Rouge 紅磨坊',
    matchKeys: ['Moulin Rouge'],
    history: '1889 年（與艾菲爾鐵塔同年）開幕於蒙馬特腳下，是現代「康康舞（French Cancan）」的發源地，也是畫家羅特列克畢生最愛的靈感舞台。',
    highlights: [
      '劇場大門上旋轉的鮮紅大風車霓虹，是巴黎夜生活最經典標記。',
      '《Féerie》秀融合華麗羽毛裝、特技、水舞與熱烈康康舞節奏。',
    ],
    tip: '服裝要求較正式（避免運動服、短褲、拖鞋）；表演時禁止攝影拍照。',
  },

  // ===== DAY 15 · 巴黎 =====
  {
    id: 'merci',
    kind: 'history',
    title: 'Merci 瑪黑選物概念店',
    matchKeys: ['Merci'],
    history: '創立於 2009 年的老廠房改建選物店，以「結合設計、質感生活與公益回饋」聞名，中庭停放的紅色復古 Fiat 500 小車是瑪黑區最具代表性的拍照符號。',
    highlights: [
      '經典 Merci Logo 帆布托特包（多種季節限定色，超適合送禮）。',
      '一樓二手書牆咖啡區、餐具亞麻織品與簡約家飾。',
    ],
    tip: '週六中午後排隊結帳人較多，建議 10 點開門前後先來最輕鬆。',
  },
  {
    id: 'fleux',
    kind: 'history',
    title: 'Fleux 家居設計選物',
    matchKeys: ['Fleux'],
    history: '橫跨瑪黑區同一條街數間店面的巴黎人氣生活設計店，網羅北歐與法國新銳品牌，風格幽默、色彩大膽且極具品味。',
    highlights: [
      '燈具、蠟燭香氛、餐桌小物、明信片與設計感包包配件。',
    ],
    tip: '就在 Benedict 午餐餐廳同一條街步行 1 分鐘，逛完直接吃飯剛剛好。',
  },
  {
    id: 'benedict',
    kind: 'food',
    title: 'Benedict 瑪黑區',
    matchKeys: ['Benedict'],
    mustOrders: [
      'Truffle Eggs Benedict（松露班尼迪克蛋）或 Salmon Benedict（煙燻鮭魚）。',
      'Cheddar / Crispy Chicken Burger（手工厚切漢堡配松露薯條）。',
      'Pain Perdu（法式奶油焦糖吐司，甜蜜收尾）。',
    ],
    tip: '週六 11:00 就開門且下午不休息，很適合巴黎最後一天悠閒吃飽再收買伴手禮。',
  },
  {
    id: 'brigitte-tanaka',
    kind: 'history',
    title: 'Brigitte Tanaka 刺繡選物',
    matchKeys: ['Brigitte Tanaka'],
    history: '由法國設計師 Brigitte 與日本設計師 Tanaka 共同創立，以「透明歐根紗刺繡環保提袋」風靡巴黎與亞洲，幽默呈現法棍、紅酒、藥妝店等巴黎日常意象。',
    highlights: [
      '極輕量透明網紗袋，摺疊幾乎不佔行李空間，非常適合作為壓軸伴手禮。',
    ],
    tip: '店面在巴黎第 1 區杜樂麗旁，離瑪黑區較遠（約 2.5–3 km）；回 Opéra 飯店拿行李前順路過來最省時。',
  },
  {
    id: 'rsvp',
    kind: 'history',
    title: 'RSVP 巴黎皮件',
    matchKeys: ['RSVP'],
    history: '巴黎低調小眾精品皮件品牌，主打法國設計、無明顯大 Logo、以柔和圓潤線條與頂級小牛皮呈現內斂法式優雅。',
    highlights: [
      '熱門限量款如 Golden Eyes、Batman 等，部分包款採限量編號生產。',
    ],
    tip: '店鋪與 Merci 相鄰（步行 2 分鐘），可記得帶實體護照詢問單筆退稅條件。',
  },
  {
    id: 'seine-cruise',
    kind: 'history',
    title: '塞納河遊船',
    matchKeys: ['塞納河遊船'],
    history: '塞納河兩岸從羅浮宮到艾菲爾鐵塔一帶已被列為世界文化遺產，乘船一小時可一次串聯新橋、聖母院、奧賽、協和廣場與鐵塔。',
    highlights: [
      '黃昏出發能同時捕捉藍調夕陽與艾菲爾鐵塔亮燈瞬間。',
      '新橋（Pont Neuf）其實是巴黎現存最古老的石橋（1607 年落成）。',
    ],
    tip: '坐在船頭或上層露天座位視野最佳；入秋傍晚河風涼，記得備外套。',
  },
];

export function findSpotGuide(eventTitle: string): SpotGuide | null {
  if (eventTitle.startsWith('前往 ')) return null;
  const lower = eventTitle.toLowerCase();
  for (const g of SPOT_GUIDES) {
    if (g.matchKeys.some((k) => lower.includes(k.toLowerCase()))) {
      return g;
    }
  }
  return null;
}
