export type CityCode = 'uk' | 'fr';
export type EventType = 'move' | 'rest' | 'spot' | 'meal' | 'coffee' | 'run' | 'show';
export type PaceLevel = 'low' | 'mid' | 'high';
export type PocketCategory = 'attr' | 'uk-rest' | 'uk-cafe' | 'fr-rest' | 'fr-cafe' | 'fr-bakery';

export interface ItineraryEvent {
  time: string;
  tag: string;
  type: EventType;
  title: string;
  station?: string;
  note?: string;
  lat?: number;
  lng?: number;
  pinColor?: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  isoDate: string;
  city: CityCode;
  theme: string;
  pace: PaceLevel;
  paceLabel: string;
  fatigue: number;
  tags: string[];
  summary: string;
  guide: string;
  rain?: string;
  runLoop?: [number, number][];
  events: ItineraryEvent[];
}

export interface PocketItem {
  id: string;
  cat: PocketCategory;
  city: string;
  typeLabel: string;
  scheduled: boolean;
  schedLabel?: string;
  name: string;
  desc: string;
  fitDay: number;
  fitDays: number[];
  fitText: string;
  query?: string;
}

export interface BookingAlert {
  id: string;
  openLabel: string;
  openSub: string;
  openIso: string; // Used for countdown & .ics export
  tripDay: number;
  tripDateLabel: string;
  title: string;
  reminder: string;
  urgent?: boolean;
  url?: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  custom?: boolean;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface ReservationMemo {
  id: string;
  category: string;
  label: string;
  dateHint: string;
  provider: string;
  code: string;
  notes: string;
}

export const TRIP_START_ISO = '2027-09-25';
export const TRIP_END_ISO = '2027-10-09';

export const LONDON_RUN_ROUTE: [number, number][] = [
  [51.5233, -0.126],
  [51.526, -0.1257],
  [51.5295, -0.1256],
  [51.5325, -0.1255],
  [51.5355, -0.1255],
  [51.537, -0.129],
  [51.538, -0.132],
  [51.539, -0.1355],
  [51.538, -0.132],
  [51.537, -0.129],
  [51.5355, -0.1255],
  [51.5325, -0.1255],
  [51.5295, -0.1256],
  [51.526, -0.1257],
  [51.5233, -0.126],
];

export const PARIS_RUN_LOOP: [number, number][] = [
  [48.8784, 2.306],
  [48.8802, 2.3072],
  [48.8812, 2.3095],
  [48.8806, 2.312],
  [48.8785, 2.3112],
  [48.8775, 2.3088],
  [48.8784, 2.306],
];

export const itineraryData: ItineraryDay[] = [
  {
    day: 1,
    date: '9/25（六）',
    isoDate: '2027-09-25',
    city: 'uk',
    theme: '抵達倫敦、Covent Garden、Flat Iron 晚餐',
    pace: 'low',
    paceLabel: '抵達適應日',
    fatigue: 35,
    tags: ['uk'],
    summary: '12:25 抵 LHR T3 → 入境往飯店 → 15:45 Covent Garden → Neal’s Yard、Seven Dials → 18:40 Flat Iron 牛排',
    guide: '當日以抵達及適應環境為主，不安排需要預約的景點；各段均已預留步行／地鐵緩衝，Flat Iron 就在 Covent Garden 步行 4–7 分鐘處，極順路。',
    events: [
      { time: '12:25–14:30', tag: '抵達交通', type: 'move', title: '抵達倫敦 Heathrow T3、入境、領取行李、前往市區飯店', station: 'Piccadilly Line 直達 Russell Square 站（Bloomsbury）', lat: 51.4713, lng: -0.4567, pinColor: '#475569' },
      { time: '14:30–15:30', tag: '飯店休息', type: 'rest', title: '飯店寄放行李、稍作休息（Bloomsbury 參考區）', station: 'Russell Square 站 / Holborn 站', lat: 51.523, lng: -0.1245, pinColor: '#234E70' },
      { time: '15:45–17:30', tag: '街區散步', type: 'spot', title: 'Covent Garden 柯芬園', station: 'Covent Garden 站（飯店搭車／步行約 15 分）', lat: 51.5117, lng: -0.124, pinColor: '#9A6B2F' },
      { time: '17:40–18:30', tag: '街區散步', type: 'spot', title: 'Neal’s Yard、Seven Dials', station: '由 Covent Garden 步行約 6 分鐘', lat: 51.5145, lng: -0.1264, pinColor: '#9A6B2F' },
      { time: '18:40–20:10', tag: '已排入晚餐', type: 'meal', title: 'Flat Iron（Covent Garden 店：17-18 Henrietta St）', station: '距 Seven Dials 步行約 7 分鐘', note: '平價人氣牛排（20:10 後返回飯店休息）', lat: 51.5112, lng: -0.1235, pinColor: '#A16207' },
    ],
  },
  {
    day: 2,
    date: '9/26（日）',
    isoDate: '2027-09-26',
    city: 'uk',
    theme: 'Baker Street、Daunt Books、自然史博物館、Burger & Lobster',
    pace: 'mid',
    paceLabel: '適中步調',
    fatigue: 62,
    tags: ['uk'],
    summary: 'Baker St → 11:00 Daunt Books → 午餐 → 13:20 自然史博物館 → Hyde Park → Harrods → 18:40 Burger & Lobster',
    guide: '午餐於 Baker St 或 South Kensington 車站周邊彈性簡餐（含約 20 分鐘地鐵轉乘緩衝）；晚餐選在 Harrods 對面的 Burger & Lobster Knightsbridge（Harvey Nichols 5F），週日營業至 22:00。',
    rain: '若遇下雨可把 Hyde Park 散步縮短或直接移入 Harrods 室內逛街。',
    events: [
      { time: '09:30–10:30', tag: '街區觀光', type: 'spot', title: 'Baker Street、福爾摩斯相關景點', station: 'Baker Street 站', lat: 51.5237, lng: -0.1585, pinColor: '#234E70' },
      { time: '11:00–12:00', tag: '書店購物', type: 'spot', title: 'Daunt Books', station: 'Marylebone High St（步行約 9 分鐘）', note: '週日 11:00 後前往', lat: 51.5204, lng: -0.152, pinColor: '#9A6B2F' },
      { time: '12:00–13:00', tag: '彈性用餐', type: 'meal', title: '午餐（Marylebone 或 South Kensington 周邊簡餐）', note: '餐後預留 20 分鐘搭車前往南肯辛頓' },
      { time: '13:20–15:50', tag: '博物館 2.5h', type: 'spot', title: '自然史博物館 Natural History Museum', station: 'South Kensington 站（地下通道直達）', note: '需留意免費預約', lat: 51.4967, lng: -0.1764, pinColor: '#234E70' },
      { time: '16:10–17:00', tag: '公園散步', type: 'spot', title: 'Hyde Park 海德公園', station: '博物館北行約 15–20 分鐘', lat: 51.5055, lng: -0.165, pinColor: '#245345' },
      { time: '17:15–18:30', tag: '百貨購物', type: 'spot', title: 'Harrods、Jellycat', station: 'Knightsbridge 站（自公園步行約 11 分鐘）', lat: 51.4994, lng: -0.1632, pinColor: '#9A6B2F' },
      { time: '18:40–20:10', tag: '已排入晚餐', type: 'meal', title: 'Burger & Lobster（Knightsbridge / Harvey Nichols 5F）', station: 'Harrods 步行約 5 分鐘（Knightsbridge 站旁）', note: '週日營業至 22:00（20:10 後返回飯店）', lat: 51.5015, lng: -0.1597, pinColor: '#A16207' },
    ],
  },
  {
    day: 3,
    date: '9/27（一）',
    isoDate: '2027-09-27',
    city: 'uk',
    theme: 'Regent’s Canal 5km、白金漢宮衛兵交接、西敏寺、倫敦眼、遊船',
    pace: 'mid',
    paceLabel: '5km 晨跑＋河岸',
    fatigue: 68,
    tags: ['uk', 'run', 'pass'],
    summary: '07:00 Regent’s Canal 5km → 11:00 衛兵交接 → 西敏寺／大笨鐘 → 14:15 Fallow → 16:05 咖啡 → 17:15 倫敦眼 → 18:30 遊船 → 19:50 Blacklock',
    guide: '白金漢宮衛兵交接通常安排於特定日期約 11:00，但 2027 年 9/27 是否舉行仍須以官方日曆確認。Fallow 已順延 15 分鐘至 14:15 留足步行緩衝，並依序微調南岸咖啡、倫敦眼、遊船與晚餐時間，確保 Fallow、Blacklock 均保留 1.5 小時、咖啡保留 1 小時。',
    rain: '若遇大雨，早晨 5km 可改於飯店健身房；泰晤士河遊船為室內玻璃艙照常可搭。',
    runLoop: LONDON_RUN_ROUTE,
    events: [
      { time: '07:00–07:50', tag: '5km 晨跑', type: 'run', title: 'Regent’s Canal 5km 慢跑（Bloomsbury → Granary Square → 運河折返）', station: '住宿區步行前往 King’s Cross 運河入口', note: '路線示意；運河步道狹窄、與自行車共用，請注意安全', lat: 51.5355, lng: -0.1255, pinColor: '#245345' },
      { time: '07:50–09:20', tag: '盥洗早餐', type: 'rest', title: '返回飯店、盥洗、早餐', note: '預留約 1.5 小時' },
      { time: '09:20–10:15', tag: '交通與候位', type: 'move', title: '前往白金漢宮，預留衛兵交接觀賞位置', station: '依飯店位置搭地鐵或步行前往', note: '建議提早到場，避免被人潮擋住' },
      { time: '約 11:00–11:45', tag: '儀式待確認', type: 'spot', title: 'Buckingham Palace 白金漢宮衛兵交接（若當日舉行）', station: 'Green Park 站 / St James’s Park 站', note: '2027 年 9/27 是否舉行及確切時刻，須以官方日曆為準；若未舉行，改看白金漢宮外觀及 St James’s Park', lat: 51.5014, lng: -0.1419, pinColor: '#9A6B2F' },
      { time: '11:45–12:10', tag: '步行移動', type: 'move', title: '由白金漢宮周邊步行前往西敏寺', station: '經 St James’s Park 約 15–20 分鐘' },
      { time: '12:10–13:40', tag: '待預約', type: 'spot', title: 'Westminster Abbey 西敏寺', station: 'Westminster 站', note: '參觀時段須依 2027 開放時間及預約確認', lat: 51.4993, lng: -0.1273, pinColor: '#234E70' },
      { time: '13:40–13:55', tag: '地標拍照', type: 'spot', title: 'Big Ben 大笨鐘、國會大廈外觀', station: 'Westminster 站出口即見', lat: 51.5007, lng: -0.1246, pinColor: '#234E70' },
      { time: '14:15–15:45', tag: '已排入午餐', type: 'meal', title: 'Fallow（2 St James\'s Market）', station: '由 Westminster 步行約 18 分或搭車約 10 分至 St James’s Market', note: '現代英式名店，建議事先訂位 14:15；用餐保留 1.5 小時', lat: 51.5091, lng: -0.1332, pinColor: '#A16207' },
      { time: '16:05–17:05', tag: '咖啡 1h', type: 'coffee', title: '咖啡、下午茶（南岸周邊）', station: '前往 Waterloo／South Bank（預留約 20 分交通）', note: '保留完整 1 小時', lat: 51.5054, lng: -0.117, pinColor: '#A16207' },
      { time: '17:15–18:15', tag: '待預約', type: 'spot', title: 'London Eye 倫敦眼', station: 'South Bank 步行約 5 分鐘', lat: 51.5033, lng: -0.1195, pinColor: '#9A6B2F' },
      { time: '18:30–19:30', tag: '班次待確認', type: 'spot', title: 'City Cruises 泰晤士河遊船（London Eye Pier 登船）', station: 'London Eye Pier 碼頭（預留 15 分排隊登船）', note: '18:30 僅為規劃時段；須確認 2027 班表是否有航班，否則整段提前', lat: 51.5036, lng: -0.1201, pinColor: '#234E70' },
      { time: '19:50–21:20', tag: '已排入晚餐', type: 'meal', title: 'Blacklock（Covent Garden 店：16a Bedford St）', station: '下船後步行約 14 分鐘前往（預留 20 分緩衝）', note: '炭烤英式牛排；建議預約 19:50', lat: 51.5105, lng: -0.1255, pinColor: '#A16207' },
    ],
  },
  {
    day: 4,
    date: '9/28（二）',
    isoDate: '2027-09-28',
    city: 'uk',
    theme: '倫敦塔、波羅市場午餐、St Paul’s、Sky Garden、The Hope Smithfield',
    pace: 'high',
    paceLabel: '金融城充實日',
    fatigue: 82,
    tags: ['uk', 'pass'],
    summary: '倫敦塔 → 12:20 Borough Market 午餐 → St Paul’s → One New Change → Leadenhall → 17:15 Sky Garden → 18:40 The Hope Smithfield',
    guide: '已修正金融城折返動線（改為聖保羅 → One New Change → 利德賀市場 → Sky Garden 一路向東不回頭），省下約 2.2 km 折返路程。Sky Garden 暫定 17:15 免費公共觀景區；晚餐 The Hope Smithfield 位於回 Bloomsbury 順路上的 Farringdon（備選 Sky Garden 旁 Blacklock City）。',
    rain: 'Borough Market 與 Leadenhall Market 皆有頂棚遮雨，聖保羅與 Sky Garden 也全為室內空間。',
    events: [
      { time: '09:00–12:00', tag: '待預約', type: 'spot', title: 'Tower of London 倫敦塔', station: 'Tower Hill 站', lat: 51.5081, lng: -0.0759, pinColor: '#234E70' },
      { time: '12:20–13:50', tag: '已排入午餐', type: 'meal', title: 'Borough Market 波羅市場美食（順買 Monmouth Coffee）', station: 'London Bridge 站（自倫敦塔步行約 17 分，已預留緩衝）', lat: 51.5055, lng: -0.091, pinColor: '#A16207' },
      { time: '13:50–14:15', tag: '移動', type: 'move', title: '前往 St Paul’s（可走千禧橋或搭公車）' },
      { time: '14:15–15:45', tag: '景點參觀', type: 'spot', title: 'St Paul’s Cathedral 聖保羅大教堂', station: 'St. Paul\'s 站', lat: 51.5138, lng: -0.0984, pinColor: '#234E70' },
      { time: '15:50–16:20', tag: '觀景台', type: 'spot', title: 'One New Change', station: 'St. Paul\'s 站旁（步行約 3 分鐘）', lat: 51.5135, lng: -0.0956, pinColor: '#9A6B2F' },
      { time: '16:35–17:10', tag: '特色市場', type: 'spot', title: 'Leadenhall Market 利德賀市場', station: 'Monument 站 / Bank 站（步行約 13 分鐘）', lat: 51.5128, lng: -0.0835, pinColor: '#9A6B2F' },
      { time: '17:15–18:15', tag: '待預約', type: 'spot', title: 'Sky Garden 免費公共觀景區', station: 'Monument 站（距利德賀市場步行約 3 分鐘）', note: '傍晚時段；免費票建議搶 17:00／17:15 場', lat: 51.5112, lng: -0.0835, pinColor: '#234E70' },
      { time: '18:40–20:10', tag: '已排入晚餐', type: 'meal', title: 'The Hope Smithfield（94 Cowcross St，英式手工鹹派）', station: 'Farringdon 站（Monument 搭 Circle 線約 8 分，預留 25 分緩衝）', note: '備選：Sky Garden 旁 3 分鐘亦有 Blacklock City', lat: 51.5204, lng: -0.103, pinColor: '#A16207' },
    ],
  },
  {
    day: 5,
    date: '9/29（三）',
    isoDate: '2027-09-29',
    city: 'uk',
    theme: 'Klook 劍橋＋牛津一日遊',
    pace: 'mid',
    paceLabel: 'Klook 團體行程',
    fatigue: 60,
    tags: ['uk', 'klook'],
    summary: '全天：參加 Klook 劍橋＋牛津一日遊 → 晚上返回倫敦就近晚餐、休息',
    guide: '依團體返程時間就近用餐即可，不勉強跨區；若想吃熱湯韓式料理，位於 Angel 的 Masigo 離 Bloomsbury/King\'s Cross 車程僅約 10 分鐘。',
    events: [
      { time: '早上出發', tag: '市區起點', type: 'move', title: '倫敦市區集合出發（Bloomsbury 參考）', station: '依 Klook 憑證集合點', lat: 51.523, lng: -0.1245, pinColor: '#475569' },
      { time: '上午／午間', tag: 'Klook 行程', type: 'spot', title: 'Cambridge 劍橋大學城', lat: 52.2053, lng: 0.1218, pinColor: '#9A6B2F' },
      { time: '下午', tag: 'Klook 行程', type: 'spot', title: 'Oxford 牛津大學城', lat: 51.752, lng: -1.2577, pinColor: '#9A6B2F' },
      { time: '晚上', tag: '彈性晚餐', type: 'meal', title: '返回倫敦、就近晚餐（備選：Angel 區 Masigo Korean）' },
    ],
  },
  {
    day: 6,
    date: '9/30（四）',
    isoDate: '2027-09-30',
    city: 'uk',
    theme: 'Klook 巨石陣＋巴斯羅馬浴場＋溫莎城堡一日遊',
    pace: 'mid',
    paceLabel: 'Klook 團體行程',
    fatigue: 65,
    tags: ['uk', 'klook'],
    summary: '全天：參加 Klook 巨石陣、巴斯羅馬浴場、溫莎城堡一日遊 → 晚上返回倫敦彈性晚餐',
    guide: '完整一日遊返程通常較晚，依下車位置就近吃熱食或早點休息即可。',
    events: [
      { time: '早上出發', tag: '市區起點', type: 'move', title: '倫敦市區集合出發', station: '依 Klook 憑證集合點', lat: 51.5, lng: -0.14, pinColor: '#475569' },
      { time: 'Klook 景點', tag: '團體安排', type: 'spot', title: 'Windsor Castle 溫莎城堡', lat: 51.4839, lng: -0.6044, pinColor: '#9A6B2F' },
      { time: 'Klook 景點', tag: '團體安排', type: 'spot', title: 'Stonehenge 巨石陣', lat: 51.1789, lng: -1.8262, pinColor: '#9A6B2F' },
      { time: 'Klook 景點', tag: '團體安排', type: 'spot', title: 'Bath Roman Baths 巴斯羅馬浴場', lat: 51.3811, lng: -2.3595, pinColor: '#9A6B2F' },
      { time: '晚上', tag: '彈性休息', type: 'meal', title: '返回倫敦、就近晚餐與休息' },
    ],
  },
  {
    day: 7,
    date: '10/1（五）',
    isoDate: '2027-10-01',
    city: 'uk',
    theme: '大英博物館、Circolo Popolare 午餐、牛津街購物、Bancone 晚餐、《獅子王》',
    pace: 'high',
    paceLabel: '館藏＋音樂劇',
    fatigue: 76,
    tags: ['uk', 'show'],
    summary: '大英博物館 → 13:15 Circolo Popolare → 15:00 Harry Potter Shop → 16:05 Selfridges → 17:30 Bancone → 19:30《獅子王》',
    guide: '大英圖書館已調移至 10/2 搭 Eurostar 前順路參觀，讓這天完全不往北折返！午餐 Circolo Popolare 距大英博物館步行 9 分；晚餐 Bancone 距《獅子王》劇院僅步行 8 分超省時！提醒：今天務必設鬧鐘搶 10/8 巴黎地下墓穴門票！',
    events: [
      { time: '10:00–13:00', tag: '博物館 3h', type: 'spot', title: 'British Museum 大英博物館', station: 'Tottenham Court Road 站 / Russell Square 站', note: '建議免費預約入場時段', lat: 51.5194, lng: -0.127, pinColor: '#234E70' },
      { time: '13:15–14:45', tag: '已排入午餐', type: 'meal', title: 'Circolo Popolare（40-41 Rathbone Pl, Fitzrovia）', station: '距大英博物館步行約 9 分鐘（已預留 15 分緩衝）', note: '浮誇華麗義大利餐廳，建議預訂 13:15', lat: 51.5177, lng: -0.1347, pinColor: '#A16207' },
      { time: '15:00–15:45', tag: '重點購物', type: 'spot', title: 'Harry Potter Shop (134-140 Oxford St)', station: 'Tottenham Court Road 站（自餐廳步行約 3 分鐘）', lat: 51.5162, lng: -0.1336, pinColor: '#9A6B2F' },
      { time: '16:05–17:00', tag: '重點購物', type: 'spot', title: 'Selfridges、Jellycat', station: 'Bond Street 站（牛津街搭地鐵或公車約 10–15 分）', note: '重點選購為主', lat: 51.5145, lng: -0.1527, pinColor: '#9A6B2F' },
      { time: '17:00–17:30', tag: '移動', type: 'move', title: '前往 Covent Garden 劇院區', station: 'Central Line 轉車往 Covent Garden / Charing Cross' },
      { time: '17:30–19:00', tag: '已排入晚餐', type: 'meal', title: 'Bancone（Covent Garden 店：39 William IV St）', station: '距 Lyceum 劇院步行約 8 分鐘', note: '人氣手工義大利麵，記得預訂 17:30 並告知 19:00 看劇', lat: 51.5093, lng: -0.1257, pinColor: '#A16207' },
      { time: '19:30–22:00', tag: '音樂劇', type: 'show', title: 'The Lion King《獅子王》音樂劇 (Lyceum Theatre)', station: 'Covent Garden 站 / Temple 站', note: '19:00–19:30 進場；實際場次依 2027 確認', lat: 51.5116, lng: -0.12, pinColor: '#6B21A8' },
    ],
  },
  {
    day: 8,
    date: '10/2（六）',
    isoDate: '2027-10-02',
    city: 'fr',
    theme: 'Notting Hill、Portobello 市集、大英圖書館、下午 Eurostar 前往巴黎',
    pace: 'mid',
    paceLabel: '跨城移動日',
    fatigue: 60,
    tags: ['uk', 'fr'],
    summary: '退房 → Notting Hill → Portobello Market → 11:30 就近午餐 → 12:45 往 St Pancras → 13:30 大英圖書館 → 14:30 Eurostar → 巴黎入住晚餐',
    guide: '已將大英圖書館調移至本日 13:30（就在 St Pancras 旁步行 4 分鐘），並將 Portobello 午餐提前至 11:30–12:45，留足 45 分鐘跨區搭車緩衝；建議搭配 15:30 後之 Eurostar 班次（若班次較早，可縮短圖書館參觀或彈性略過）。',
    events: [
      { time: '08:00–08:45', tag: '退房', type: 'rest', title: '早餐、整理行李、退房', note: '行李可寄放飯店櫃檯或直接帶至 St Pancras 寄物處' },
      { time: '09:15–10:00', tag: '街區散步', type: 'spot', title: 'Notting Hill', station: 'Notting Hill Gate 站（預留 30 分車程）', lat: 51.513, lng: -0.203, pinColor: '#9A6B2F' },
      { time: '10:10–11:30', tag: '週六市集', type: 'spot', title: 'Portobello Market', station: 'Ladbroke Grove 站 / Notting Hill Gate 站（步行約 7 分）', lat: 51.5165, lng: -0.2063, pinColor: '#9A6B2F' },
      { time: '11:30–12:45', tag: '就近用餐', type: 'meal', title: '午餐（Portobello 市集或街區餐館就近吃）', note: '提前用餐，保留 45 分鐘跨區趕車餘裕' },
      { time: '12:45–13:30', tag: '移動', type: 'move', title: '搭車前往 King\'s Cross / St Pancras（約 7 km，含取行李緩衝）', station: 'Hammersmith & City / Circle Line 直達 King\'s Cross St. Pancras' },
      { time: '13:30–14:30', tag: '文化景點', type: 'spot', title: 'British Library 大英圖書館', station: 'St Pancras 旁步行僅約 4 分鐘', note: '常設珍寶廳免費參觀（週六約 09:30–17:00 開放）；行李可先寄於 St Pancras 或館內寄物處', lat: 51.5299, lng: -0.1277, pinColor: '#234E70' },
      { time: '14:30–下午', tag: 'Eurostar', type: 'move', title: 'St Pancras International 辦理出境並搭 Eurostar', station: 'King\'s Cross St. Pancras 站', note: '車次待確認；建議選 15:30 後班次以留足通關餘裕', lat: 51.5319, lng: -0.1263, pinColor: '#234E70' },
      { time: '抵達巴黎', tag: '跨城抵達', type: 'move', title: '抵達巴黎北站 Gare du Nord', station: 'Gare du Nord 站', lat: 48.8809, lng: 2.3553, pinColor: '#853543' },
      { time: '晚上', tag: '彈性晚餐', type: 'meal', title: '前往巴黎飯店入住（Opéra 參考區）、周邊彈性晚餐', station: 'Opéra 站 / Grands Boulevards 站', note: '備選熱麵：La Taverne de Zhao (166 Rue Montmartre)', lat: 48.8715, lng: 2.334, pinColor: '#475569' },
    ],
  },
  {
    day: 9,
    date: '10/3（日）',
    isoDate: '2027-10-03',
    city: 'fr',
    theme: '盧森堡花園、聖母院、聖禮拜堂 (開 Pass)、花神咖啡、萬神殿、Brasserie des Prés',
    pace: 'mid',
    paceLabel: 'Pass 13:00 啟用',
    fatigue: 64,
    tags: ['fr', 'pass'],
    summary: '盧森堡花園早餐 → 聖母院 → 午餐 → 13:00 聖禮拜堂 (開 96h Pass) → 莎士比亞書店 → 15:00 花神咖啡 → 16:20 萬神殿 → 18:00 Brasserie des Prés',
    guide: '貼心避雷：Terra Nera 週日公休，且多數法式正餐館 12:00 才開門！午餐於聖母院周邊彈性簡餐（或 11:30 開門的 Breizh Café／Cosi），下午各段均已補足步行與地鐵緩衝，18:00 後於全天營業的 Brasserie des Prés 用餐。',
    rain: '若早晨下雨，可直接改於聖日耳曼區室內烘焙店／咖啡館內用早餐，免淋雨野餐。',
    events: [
      { time: '08:30–09:30', tag: '公園早餐', type: 'coffee', title: '盧森堡花園 Luxembourg Gardens、早餐（可順買 La Maison d\'Isabelle 可頌）', station: 'RER B Luxembourg 站 / Odéon 站', lat: 48.8462, lng: 2.3372, pinColor: '#245345' },
      { time: '09:50–11:00', tag: '歷史地標', type: 'spot', title: '巴黎聖母院 Notre-Dame', station: 'Cité 站 / Saint-Michel Notre-Dame 站（步行約 19 分）', lat: 48.853, lng: 2.3499, pinColor: '#853543' },
      { time: '11:05–12:35', tag: '彈性用餐', type: 'meal', title: '午餐（聖母院／聖米歇爾周邊簡餐，或 Breizh Café／Cosi）', note: '多數法式餐館 12:00 才開，以早開輕食為主' },
      { time: '13:00–14:00', tag: 'Pass 啟用', type: 'spot', title: 'Sainte-Chapelle 聖禮拜堂（13:00 啟用 4 日 Pass）', station: 'Cité 站（已預留 25 分步行與安檢緩衝）', note: '效期約至 10/7 13:00', lat: 48.8554, lng: 2.345, pinColor: '#9A6B2F' },
      { time: '14:10–14:40', tag: '特色書店', type: 'spot', title: 'Shakespeare and Company 莎士比亞書店', station: '過小橋步行約 6 分鐘', lat: 48.8526, lng: 2.3471, pinColor: '#9A6B2F' },
      { time: '15:00–16:00', tag: '咖啡 1h', type: 'coffee', title: 'Café de Flore 花神咖啡', station: 'Saint-Germain-des-Prés 站（步行約 17 分，預留 20 分）', note: '與雙叟分日安排', lat: 48.854, lng: 2.3326, pinColor: '#A16207' },
      { time: '16:20–17:40', tag: 'Pass 適用', type: 'spot', title: 'Panthéon 巴黎萬神殿', station: 'Cardinal Lemoine 站 / RER B Luxembourg 站（搭車約 15–20 分）', note: '10 月約 18:00 閉館，留意最後入場時間', lat: 48.8462, lng: 2.3464, pinColor: '#853543' },
      { time: '18:00–19:45', tag: '已排入晚餐', type: 'meal', title: 'Brasserie des Prés（6 Cour du Commerce Saint-André, 6區）', station: '距萬神殿步行約 15 分（Odéon 站旁，預留 20 分）', note: '週日照常營業至 00:00（19:00 起供應晚餐／18:00 起有小點或飲品）', lat: 48.8531, lng: 2.3388, pinColor: '#A16207' },
    ],
  },
  {
    day: 10,
    date: '10/4（一）',
    isoDate: '2027-10-04',
    city: 'fr',
    theme: 'Parc Monceau 5km 慢跑 (暫定)、夏佑宮、艾菲爾鐵塔、凱旋門、香榭麗舍',
    pace: 'mid',
    paceLabel: '5km 晨跑＋地標',
    fatigue: 68,
    tags: ['fr', 'run', 'pass'],
    summary: '07:10 Parc Monceau 5km → 09:30 夏佑宮 → 10:50 艾菲爾鐵塔 → 就近午餐 → 塞納河 → 15:50 凱旋門 → 香榭麗舍',
    guide: 'Parc Monceau 路線仍須依飯店位置確認。夏佑宮正對面即為知名百年茶屋 Carette（週一 07:00 開門）；各點間已補足 15–20 分鐘步行／安檢與地鐵緩衝，午晚餐於 Rue Cler 或香榭大道周邊就近用餐。',
    rain: '若遇大雨，早晨慢跑改彈性休息；下午香榭麗舍大道多為室內精品店與百貨拱廊方便躲雨。',
    runLoop: PARIS_RUN_LOOP,
    events: [
      { time: '07:10–08:00', tag: '5km 晨跑', type: 'run', title: 'Parc Monceau 園內 5km 慢跑（約 5 圈；以手錶校正）', station: 'Opéra 搭 Line 3 至 Villiers，或至 Monceau 站', note: '公園開放時間以 2027 官方公告為準', lat: 48.8797, lng: 2.309, pinColor: '#245345' },
      { time: '08:00–09:20', tag: '盥洗交通', type: 'rest', title: '返回飯店、盥洗早餐，再前往夏佑宮', note: '預留交通與整理時間' },
      { time: '09:30–10:30', tag: '全景拍照', type: 'spot', title: 'Palais de Chaillot 夏佑宮、人權廣場（旁有 Carette Trocadéro）', station: 'Trocadéro 站 (Line 6 / 9)', lat: 48.8626, lng: 2.2877, pinColor: '#853543' },
      { time: '10:50–12:50', tag: '待訂票', type: 'spot', title: '艾菲爾鐵塔 Eiffel Tower', station: 'Bir-Hakeim 站 / RER C（步行約 11 分，預留 20 分含安檢）', lat: 48.8584, lng: 2.2945, pinColor: '#853543' },
      { time: '12:55–14:25', tag: '彈性用餐', type: 'meal', title: '午餐（戰神廣場／Rue Cler 市集街就近用餐）', note: '清單無周邊餐廳，不跨區勉強' },
      { time: '14:40–15:30', tag: '河岸散步', type: 'spot', title: '塞納河沿岸散步', station: '自鐵塔周邊步行約 13 分鐘', lat: 48.8638, lng: 2.302, pinColor: '#234E70' },
      { time: '15:50–16:50', tag: 'Pass 適用', type: 'spot', title: 'Arc de Triomphe 凱旋門', station: 'Charles de Gaulle – Étoile 站（搭車／步行約 15–20 分）', lat: 48.8738, lng: 2.295, pinColor: '#9A6B2F' },
      { time: '17:10–18:45', tag: '大道逛街', type: 'spot', title: 'Champs-Élysées 香榭麗舍大道（18:45 後周邊晚餐）', station: 'George V 站 / Franklin D. Roosevelt 站（步行約 17 分）', lat: 48.8698, lng: 2.3078, pinColor: '#9A6B2F' },
    ],
  },
  {
    day: 11,
    date: '10/5（二）',
    isoDate: '2027-10-05',
    city: 'fr',
    theme: '凡爾賽宮本館、Galeries Lafayette、Café de la Paix',
    pace: 'mid',
    paceLabel: '凡爾賽本館＋百貨',
    fatigue: 70,
    tags: ['fr', 'pass'],
    summary: '07:30 出發 → 09:30 凡爾賽宮本館 → 凡爾賽午餐 → 返巴黎 → 15:30 拉法葉百貨 & Jellycat → 18:00 Café de la Paix',
    guide: '凡爾賽宮只參觀本館；午餐於凡爾賽就近享用，晚上已安排歌劇院旁的 Café de la Paix。',
    events: [
      { time: '07:30–09:00', tag: '交通起點', type: 'move', title: '07:30–07:45 巴黎出發（Opéra 參考點）', station: 'RER C 至 Versailles Château Rive Gauche 站', lat: 48.8715, lng: 2.334, pinColor: '#475569' },
      { time: '09:30–12:30', tag: 'Pass＋預約', type: 'spot', title: 'Palace of Versailles 凡爾賽宮本館', station: 'Versailles Château Rive Gauche 站步行約 10 分', note: '約 09:00 抵達安檢；僅參觀本館', lat: 48.8049, lng: 2.1204, pinColor: '#9A6B2F' },
      { time: '12:30–15:30', tag: '就近用餐', type: 'meal', title: '12:30 凡爾賽周邊午餐 → 14:00 返回巴黎市區' },
      { time: '15:30–17:30', tag: '百貨購物', type: 'spot', title: 'Galeries Lafayette 拉法葉百貨、購物及 Jellycat', station: 'Chaussée d\'Antin – La Fayette 站 / Havre-Caumartin 站', lat: 48.8738, lng: 2.332, pinColor: '#853543' },
      { time: '18:00–19:30', tag: '已排入餐飲', type: 'meal', title: 'Café de la Paix 晚餐或下午茶', station: 'Opéra 站', note: '19:30 後返回飯店', lat: 48.8709, lng: 2.3318, pinColor: '#A16207' },
    ],
  },
  {
    day: 12,
    date: '10/6（三）',
    isoDate: '2027-10-06',
    city: 'fr',
    theme: '羅浮宮、Sanukiya 烏龍麵午餐、杜樂麗、橘園、瘋馬秀',
    pace: 'high',
    paceLabel: '雙館＋晚間秀',
    fatigue: 78,
    tags: ['fr', 'show', 'pass'],
    summary: '羅浮宮 (3.5h) → 12:45 Sanukiya 烏龍麵 → 杜樂麗花園 → 橘園美術館 → 回飯店休息 → 瘋馬秀（周邊晚餐）',
    guide: 'Sanukiya（9 Rue d\'Argenteuil）距羅浮宮金字塔步行約 10 分鐘，已預留 15 分緩衝，11:30–22:00 全日無午休（備選同區 Pho 14 Opéra 或 Ha Noi 1988）；瘋馬秀位於 Alma-Marceau，晚餐就近於秀場周邊享用即可。',
    rain: '若遇下雨，杜樂麗花園可改走北側 Rivoli 街有頂長廊（順路逛 Angelina 與 Café Verlet）直通橘園。',
    events: [
      { time: '09:00–12:30', tag: 'Pass＋預約', type: 'spot', title: 'Musée du Louvre 羅浮宮', station: 'Palais Royal – Musée du Louvre 站', lat: 48.8606, lng: 2.3376, pinColor: '#853543' },
      { time: '12:45–14:15', tag: '已排入午餐', type: 'meal', title: 'Sanukiya（9 Rue d\'Argenteuil, 1區 讚岐烏龍麵）', station: '距羅浮宮步行約 10 分鐘（已預留 15 分緩衝）', note: '備選同區：Pho 14 Opéra / Ha Noi 1988', lat: 48.8654, lng: 2.3327, pinColor: '#A16207' },
      { time: '14:25–15:15', tag: '花園散步', type: 'spot', title: 'Jardin des Tuileries 杜樂麗花園（北側有 Angelina）', station: 'Tuileries 站（步行約 7 分鐘）', lat: 48.8635, lng: 2.3275, pinColor: '#245345' },
      { time: '15:25–16:55', tag: 'Pass＋待確認', type: 'spot', title: 'Musée de l\'Orangerie 橘園美術館', station: 'Concorde 站（穿過花園步行約 6 分鐘）', lat: 48.8638, lng: 2.3227, pinColor: '#9A6B2F' },
      { time: '17:15–19:00', tag: '休息 1.75h', type: 'rest', title: '返回飯店、休息（Opéra 參考區）', station: '自橘園搭車／步行約 15–20 分', lat: 48.8715, lng: 2.334, pinColor: '#475569' },
      { time: '晚上／表演前後', tag: '場次未定', type: 'show', title: 'Crazy Horse 瘋馬秀 ＋ 第 8 區周邊就近晚餐', station: 'Alma – Marceau 站', note: '場次尚未確定，就近於秀場周邊用餐', lat: 48.8656, lng: 2.3015, pinColor: '#6B21A8' },
    ],
  },
  {
    day: 13,
    date: '10/7（四）',
    isoDate: '2027-10-07',
    city: 'fr',
    theme: '奧賽美術館、Les Antiquaires 午餐、雙叟咖啡、商業交易所、遊船',
    pace: 'mid',
    paceLabel: 'Pass 壓線收尾',
    fatigue: 64,
    tags: ['fr', 'pass'],
    summary: '09:30 奧賽 → 12:10 Les Antiquaires 午餐 → 13:55 雙叟咖啡 → Bourse de Commerce → 塞納河遊船 → 晚餐',
    guide: 'Les Antiquaires 距奧賽步行約 4 分鐘、去雙叟步行約 10 分鐘，各段均已預留 10–25 分移動緩衝；晚上若想專程搭車約 15–20 分鐘吃米其林或特別大餐，可從口袋庫訂 Virtus 或 Le Train Bleu。',
    events: [
      { time: '09:30–12:00', tag: 'Pass 效期末', type: 'spot', title: 'Musée d\'Orsay 奧賽美術館', station: 'Solférino 站 / RER C Musée d\'Orsay 站', note: '仍在 96h 效期內', lat: 48.86, lng: 2.3266, pinColor: '#853543' },
      { time: '12:10–13:40', tag: '已排入午餐', type: 'meal', title: 'Les Antiquaires（13 Rue du Bac, 7區 法式小酒館）', station: '距奧賽美術館步行僅 4 分鐘（已預留 10 分緩衝）', note: '每日 07:00–02:00 營業，招牌油封鴨與紅酒燉牛肉', lat: 48.8586, lng: 2.3287, pinColor: '#A16207' },
      { time: '13:55–14:55', tag: '咖啡 1h', type: 'coffee', title: 'Les Deux Magots 雙叟咖啡', station: 'Saint-Germain-des-Prés 站（步行約 10 分鐘，預留 15 分）', lat: 48.854, lng: 2.3332, pinColor: '#A16207' },
      { time: '14:55–15:20', tag: '移動', type: 'move', title: '前往 Bourse de Commerce（約 1.5 km，預留 25 分交通）' },
      { time: '15:20–17:20', tag: '美術館 2h', type: 'spot', title: 'Bourse de Commerce 商業交易所／皮諾私人美術館', station: 'Les Halles 站 / Louvre – Rivoli 站', lat: 48.8628, lng: 2.3428, pinColor: '#9A6B2F' },
      { time: '傍晚', tag: '遊船', type: 'spot', title: '塞納河遊船（市區碼頭參考）', station: 'Pont Neuf 新橋碼頭周邊（步行約 10 分鐘）', lat: 48.8573, lng: 2.3413, pinColor: '#234E70' },
      { time: '晚上', tag: '彈性晚餐', type: 'meal', title: '晚餐、返回飯店（欲吃特別大餐可搭車赴 12 區 Virtus／Le Train Bleu）' },
    ],
  },
  {
    day: 14,
    date: '10/8（五）',
    isoDate: '2027-10-08',
    city: 'fr',
    theme: '地下墓穴、歌劇院、Bouillon Chartier、蒙馬特、Pink Mamma、紅磨坊',
    pace: 'high',
    paceLabel: '高步行注意日',
    fatigue: 86,
    tags: ['fr', 'show'],
    summary: '地下墓穴 → 巴黎歌劇院 → 13:45 Bouillon Chartier → 蒙馬特咖啡 → 聖心堂 → La Maison Rose → 18:45 Pink Mamma → 紅磨坊',
    guide: '各段均已補足步行／上山纜車緩衝！午餐 Bouillon Chartier 距歌劇院步行 13 分鐘（全天無午休）；晚餐 Pink Mamma 剛好配合晚場 18:45 開門時間，用餐後步行僅 4 分鐘直達紅磨坊！提醒 30 天前搶訂 Pink Mamma。',
    events: [
      { time: '09:45–11:15', tag: '待搶票', type: 'spot', title: 'Paris Catacombs 巴黎地下墓穴', station: 'Denfert-Rochereau 站 (Line 4 / 6 / RER B)', lat: 48.8338, lng: 2.3324, pinColor: '#475569' },
      { time: '11:15–12:00', tag: '交通', type: 'move', title: '前往巴黎歌劇院（約 5.3 km，預留 45 分交通）' },
      { time: '12:00–13:30', tag: '古蹟 1.5h', type: 'spot', title: 'Palais Garnier 巴黎歌劇院', station: 'Opéra 站', lat: 48.872, lng: 2.3316, pinColor: '#9A6B2F' },
      { time: '13:45–15:15', tag: '已排入午餐', type: 'meal', title: 'Le Bouillon Chartier（7 Rue du Faubourg Montmartre）', station: '距歌劇院步行約 13 分鐘（已預留 15 分緩衝）', note: '百年平價法式食堂，全日無午休', lat: 48.8719, lng: 2.3431, pinColor: '#A16207' },
      { time: '15:35–16:35', tag: '蒙馬特咖啡', type: 'coffee', title: '前往蒙馬特 → 咖啡、休息', station: 'Anvers 站 (Line 2) 轉纜車上山（預留 20 分交通）', lat: 48.8829, lng: 2.3447, pinColor: '#A16207' },
      { time: '16:45–17:45', tag: '教堂景觀', type: 'spot', title: 'Sacré-Cœur 聖心堂', station: '纜車山頂站步行約 7 分鐘', lat: 48.8867, lng: 2.3431, pinColor: '#853543' },
      { time: '17:55–18:30', tag: '街區拍照', type: 'spot', title: 'La Maison Rose', station: '聖心堂步行約 5 分鐘', lat: 48.8878, lng: 2.3396, pinColor: '#853543' },
      { time: '18:45–20:15', tag: '已排入晚餐', type: 'meal', title: 'Pink Mamma（20bis Rue de Douai, Pigalle）', station: '距紅磨坊步行僅 4 分鐘（自 La Maison Rose 步行約 12 分）', note: '務必於 30 天前官網搶訂 18:45 晚場開門時段', lat: 48.8823, lng: 2.3338, pinColor: '#A16207' },
      { time: '晚上', tag: '場次未定', type: 'show', title: 'Moulin Rouge 紅磨坊表演', station: 'Blanche 站 (Line 2)', note: '須依訂票場次調整當晚節奏（20:15 用完餐適合接 21:00 場次）', lat: 48.8841, lng: 2.3323, pinColor: '#6B21A8' },
    ],
  },
  {
    day: 15,
    date: '10/9（六）',
    isoDate: '2027-10-09',
    city: 'fr',
    theme: 'Merci、RSVP、Fleux、Benedict 午餐、Brigitte Tanaka、前往 CDG',
    pace: 'low',
    paceLabel: '順路採買返程',
    fatigue: 50,
    tags: ['fr'],
    summary: '退房寄行李 → Merci → RSVP → Fleux → 12:50 Benedict 午餐 → Brigitte Tanaka → 回 Opéra 領行李 → 15:50 往 CDG',
    guide: '已修正折返動線！先逛相鄰的 Merci 與 RSVP（步行 2 分鐘），再往西逛 Fleux 並留足 1.5 小時吃 Benedict；最後搭車赴第 1 區 Brigitte Tanaka，離 Opéra 飯店步行僅 9 分鐘，領完行李 15:50 前往 CDG 仍有約 6 小時非常餘裕。',
    rain: '若遇下雨可把瑪黑區街逛濃縮為 Merci＋拉法葉／有頂走廊選物店。',
    events: [
      { time: '09:00–09:45', tag: '退房寄放', type: 'rest', title: '早餐、退房及寄放行李（Opéra 飯店參考）', station: 'Opéra 站', lat: 48.8715, lng: 2.334, pinColor: '#475569' },
      { time: '10:10–11:00', tag: '瑪黑選物', type: 'spot', title: 'Merci (111 Bd Beaumarchais)', station: 'Saint-Sébastien – Froissart 站 (Line 8，預留 25 分交通)', note: '實際開門時間依 2027 公告', lat: 48.8608, lng: 2.3669, pinColor: '#9A6B2F' },
      { time: '11:05–11:45', tag: '瑪黑皮件', type: 'spot', title: 'RSVP (8 Rue Saint-Claude)、瑪黑區周邊購物', station: '與 Merci 相鄰（步行約 2 分鐘）', lat: 48.8604, lng: 2.3652, pinColor: '#9A6B2F' },
      { time: '12:00–12:45', tag: '瑪黑選物', type: 'spot', title: 'Fleux (Rue Ste-Croix-de-la-Bretonnerie)', station: 'Hôtel de Ville 站 / Rambuteau 站（自 RSVP 步行約 11 分）', lat: 48.858, lng: 2.3563, pinColor: '#9A6B2F' },
      { time: '12:50–14:20', tag: '已排入午餐', type: 'meal', title: 'Benedict（19 Rue Ste-Croix-de-la-Bretonnerie, 瑪黑區）', station: '與 Fleux 同條街步行 1 分鐘', note: '已留足完整 1.5 小時（備選：Bistro Instinct / Breizh Café）', lat: 48.8576, lng: 2.3571, pinColor: '#A16207' },
      { time: '14:40–15:20', tag: '第1區選物', type: 'spot', title: 'Brigitte Tanaka (18 Rue Saint-Roch, 1區)', station: 'Pyramides 站 / Tuileries 站（預留 20 分車程）', note: '排在最後一站，離 Opéra 飯店步行僅約 9 分鐘', lat: 48.8669, lng: 2.3324, pinColor: '#853543' },
      { time: '15:30–15:50', tag: '領行李', type: 'rest', title: '返回飯店、領取行李（Opéra 站）' },
      { time: '15:50 後～21:55', tag: '機場返程', type: 'move', title: '15:50 前往 CDG 機場 → 21:55 CDG T3 起飛', station: 'RER B 請搭至 Aéroport Charles de Gaulle 1 站（步行往 T3）', lat: 49.0097, lng: 2.5479, pinColor: '#475569' },
    ],
  },
];

export const pocketData: PocketItem[] = [
  { id: 'p-giverny', cat: 'attr', city: '巴黎近郊', typeLabel: '未排入景點', scheduled: false, name: '莫內花園（Giverny 莫內故居與水蓮池）', desc: '維持排除；需半日至一日往返吉維尼。', fitDay: 12, fitDays: [12], fitText: '替代鑑賞：10/6 橘園美術館看《睡蓮》' },
  { id: 'p-trianon', cat: 'attr', city: '凡爾賽', typeLabel: '未排入景點', scheduled: false, name: '大特里亞農宮、小特里亞農宮與瑪麗皇后農莊', desc: '10/5 僅參觀凡爾賽宮本館，省下大量步行體力並保留下午逛百貨時間。', fitDay: 11, fitDays: [11], fitText: '查看 10/5 凡爾賽本館行程' },
  { id: 'p-little-venice', cat: 'attr', city: '倫敦', typeLabel: '未排入景點', scheduled: false, name: 'Little Venice 小威尼斯（＋ Cafe Laville 運河餐廳）', desc: '為保留 10/2 下午 Eurostar 報到通關餘裕而拿掉；若車次較晚可補入上午。', fitDay: 8, fitDays: [8], fitText: '備選安插：10/2（視 Eurostar 車次）' },
  { id: 'p-alt-run', cat: 'attr', city: '倫敦／巴黎', typeLabel: '備選晨跑點', scheduled: false, name: '備選 5km 路線（Russell Square 短圈／塞納河左岸）', desc: '主方案採 Regent’s Canal 與 Parc Monceau；視天氣與飯店位置可隨時替換。', fitDay: 10, fitDays: [3, 10], fitText: '查看 10/4 晨跑行程' },

  { id: 'p-flatiron', cat: 'uk-rest', city: '倫敦', typeLabel: '牛排', scheduled: true, schedLabel: '已排入 9/25 晚餐', name: 'Flat Iron', desc: '平價人氣牛排（Covent Garden 店：17-18 Henrietta St）。', fitDay: 1, fitDays: [1, 7], fitText: '查看 Day 1 (9/25) 晚餐安排' },
  { id: 'p-bancone', cat: 'uk-rest', city: '倫敦', typeLabel: '義式手工麵', scheduled: true, schedLabel: '已排入 10/1 晚餐', name: 'Bancone', desc: '絲綢手帕義大利麵，Covent Garden 店就在《獅子王》劇院旁 4 分鐘。', fitDay: 7, fitDays: [1, 7], fitText: '查看 Day 7 (10/1) 晚餐安排' },
  { id: 'p-blacklock', cat: 'uk-rest', city: '倫敦', typeLabel: '英式牛排肉類', scheduled: true, schedLabel: '已排入 9/27 晚餐', name: 'Blacklock', desc: '炭烤牛排與肉類拼盤（Covent Garden / Soho / City 皆有店）。', fitDay: 3, fitDays: [3, 4], fitText: '查看 Day 3 (9/27) 晚餐安排' },
  { id: 'p-fallow', cat: 'uk-rest', city: '倫敦', typeLabel: '現代英式', scheduled: true, schedLabel: '已排入 9/27 午餐', name: 'Fallow', desc: 'St James\'s 高評價現代英式料理，距白金漢宮步行約 10 分。', fitDay: 3, fitDays: [3], fitText: '查看 Day 3 (9/27) 午餐安排' },
  { id: 'p-burgerlobster', cat: 'uk-rest', city: '倫敦', typeLabel: '龍蝦漢堡', scheduled: true, schedLabel: '已排入 9/26 晚餐', name: 'Burger & Lobster', desc: '整隻龍蝦與和牛漢堡（Knightsbridge 店就在 Harrods 對面）。', fitDay: 2, fitDays: [2, 7], fitText: '查看 Day 2 (9/26) 晚餐安排' },
  { id: 'p-hope', cat: 'uk-rest', city: '倫敦', typeLabel: '英式派料理', scheduled: true, schedLabel: '已排入 9/28 晚餐', name: 'The Hope Smithfield', desc: '英式酒吧料理與手工鹹派，回 Bloomsbury 順路。', fitDay: 4, fitDays: [4], fitText: '查看 Day 4 (9/28) 晚餐安排' },
  { id: 'p-circolo', cat: 'uk-rest', city: '倫敦', typeLabel: '義式料理', scheduled: true, schedLabel: '已排入 10/1 午餐', name: 'Circolo Popolare', desc: 'Fitzrovia 浮誇天井義大利餐廳，距大英博物館步行 7 分。', fitDay: 7, fitDays: [7], fitText: '查看 Day 7 (10/1) 午餐安排' },
  { id: 'p-gloria', cat: 'uk-rest', city: '倫敦', typeLabel: '義式料理', scheduled: false, name: 'Gloria Trattoria', desc: '位於東倫敦 Shoreditch（離主要景點區較遠，不勉強繞過去）。', fitDay: 4, fitDays: [4], fitText: '若想前往：離 Day 4 (9/28) 倫敦塔較近' },
  { id: 'p-laville', cat: 'uk-rest', city: '倫敦', typeLabel: '運河餐廳', scheduled: false, name: 'Cafe Laville', desc: '小威尼斯運河橋上玻璃景觀餐廳（視 10/2 Eurostar 車次）。', fitDay: 8, fitDays: [8], fitText: '備選：10/2（僅限晚班 Eurostar）' },
  { id: 'p-masigo', cat: 'uk-rest', city: '倫敦', typeLabel: '韓式料理', scheduled: false, name: 'Masigo Korean', desc: '位於 Angel／Islington，適合 Klook 返程晚上專程吃熱湯料理。', fitDay: 5, fitDays: [5, 6], fitText: '備選：9/29–9/30 一日遊返程晚餐' },

  { id: 'p-monmouth', cat: 'uk-cafe', city: '倫敦', typeLabel: '精品咖啡', scheduled: true, schedLabel: '已排入 9/28 波羅市場', name: 'Monmouth Coffee', desc: '波羅市場店與 Covent Garden 店皆極具人氣。', fitDay: 4, fitDays: [1, 4], fitText: '查看 Day 4 (9/28) 波羅市場' },
  { id: 'p-watchhouse', cat: 'uk-cafe', city: '倫敦', typeLabel: '精品咖啡', scheduled: false, name: 'WatchHouse', desc: '設計感精品連鎖咖啡（Marylebone、Somerset House、Borough）。', fitDay: 2, fitDays: [2, 3, 4], fitText: '順路：9/26 Marylebone / 9/28' },
  { id: 'p-arome', cat: 'uk-cafe', city: '倫敦', typeLabel: '人氣烘焙', scheduled: false, name: 'Arome Bakery', desc: '蜂蜜奶油厚吐司、味噌培根可頌（Covent Garden／Soho）。', fitDay: 1, fitDays: [1, 7], fitText: '順路：9/25 柯芬園 / 10/1' },

  { id: 'p-despres', cat: 'fr-rest', city: '巴黎', typeLabel: '法式小酒館', scheduled: true, schedLabel: '已排入 10/3 晚餐', name: 'Brasserie des Prés', desc: '聖日耳曼區復古法式小酒館，週日照常全天營業。', fitDay: 9, fitDays: [9], fitText: '查看 Day 9 (10/3) 晚餐安排' },
  { id: 'p-antiquaires', cat: 'fr-rest', city: '巴黎', typeLabel: '法式小酒館', scheduled: true, schedLabel: '已排入 10/7 午餐', name: 'Les Antiquaires', desc: '距奧賽美術館步行僅 3 分鐘的正統法式小酒館。', fitDay: 13, fitDays: [13], fitText: '查看 Day 13 (10/7) 午餐安排' },
  { id: 'p-chartier', cat: 'fr-rest', city: '巴黎', typeLabel: '平價法式食堂', scheduled: true, schedLabel: '已排入 10/8 午餐', name: 'Le Bouillon Chartier', desc: '百年平價工人食堂（Grands Boulevards，距歌劇院 9 分）。', fitDay: 14, fitDays: [11, 14], fitText: '查看 Day 14 (10/8) 午餐安排' },
  { id: 'p-virtus', cat: 'fr-rest', city: '巴黎', typeLabel: '米其林精緻', scheduled: false, name: 'Virtus', desc: '東巴黎 12 區一星法日料理（距市中心遊船約 15–20 分車程，可作為 10/7 特別晚餐）。', fitDay: 13, fitDays: [13], fitText: '若欲專程品嚐：建議訂 10/7 晚餐' },
  { id: 'p-pinkmamma', cat: 'fr-rest', city: '巴黎', typeLabel: '義式玻璃屋', scheduled: true, schedLabel: '已排入 10/8 晚餐', name: 'Pink Mamma', desc: 'Pigalle 四層樓玻璃屋義大利菜，距紅磨坊步行 6 分。', fitDay: 14, fitDays: [14], fitText: '查看 Day 14 (10/8) 晚餐安排' },
  { id: 'p-instinct', cat: 'fr-rest', city: '巴黎', typeLabel: '法式小酒館', scheduled: false, name: 'Bistro Instinct', desc: '瑪黑區現代創意法式小酒館（週六若不吃 Benedict 可替換）。', fitDay: 15, fitDays: [15], fitText: '備選：10/9 瑪黑區午餐' },
  { id: 'p-trainbleu', cat: 'fr-rest', city: '巴黎', typeLabel: '歷史餐廳', scheduled: false, name: 'Le Train Bleu', desc: '12 區里昂車站二樓百年宮殿級餐廳（離主要景點區較遠，未強迫排入）。', fitDay: 13, fitDays: [13], fitText: '備選：10/7 晚間特別大餐' },
  { id: 'p-aveyron', cat: 'fr-rest', city: '巴黎', typeLabel: '傳統法菜', scheduled: false, name: 'L\'Auberge Aveyronnaise', desc: '12 區 Bercy 道地南法家鄉菜（離市中心較遠，不勉強繞路）。', fitDay: 13, fitDays: [13], fitText: '備選：10/7 晚間聚餐' },
  { id: 'p-terranera', cat: 'fr-rest', city: '巴黎', typeLabel: '義式料理', scheduled: false, name: 'Terra Nera', desc: '《艾蜜莉在巴黎》取景地（註：週日公休，10/3 去萬神殿時不會開）。', fitDay: 9, fitDays: [], fitText: '週日公休提醒（勿排 10/3）' },
  { id: 'p-sanukiya', cat: 'fr-rest', city: '巴黎', typeLabel: '日式烏龍麵', scheduled: true, schedLabel: '已排入 10/6 午餐', name: 'Sanukiya', desc: '讚岐手打烏龍麵，距羅浮宮步行 5 分鐘且無午休。', fitDay: 12, fitDays: [11, 12], fitText: '查看 Day 12 (10/6) 午餐安排' },
  { id: 'p-hanoi', cat: 'fr-rest', city: '巴黎', typeLabel: '越南料理', scheduled: false, name: 'Ha Noi 1988', desc: '越式料理與河粉店（1 區／4 區多處分店，可作為 10/6 午餐備選）。', fitDay: 12, fitDays: [12], fitText: '備選：10/6 或 Opéra 周邊' },
  { id: 'p-pho14', cat: 'fr-rest', city: '巴黎', typeLabel: '越南河粉', scheduled: false, name: 'Pho 14', desc: '越南河粉名店（Opéra 歌劇院旁亦有分店）。', fitDay: 11, fitDays: [11, 12], fitText: '備選：Opéra 區' },
  { id: 'p-benedict', cat: 'fr-rest', city: '巴黎', typeLabel: '早午餐漢堡', scheduled: true, schedLabel: '已排入 10/9 午餐', name: 'Benedict Burger', desc: '位於瑪黑區與 Fleux 同一條街步行 1 分鐘（週六 11:00 開門）。', fitDay: 15, fitDays: [15], fitText: '查看 Day 15 (10/9) 午餐安排' },
  { id: 'p-carette', cat: 'fr-rest', city: '巴黎', typeLabel: '甜點輕食', scheduled: false, name: 'Carette', desc: '經典熱巧克力與馬卡龍（Trocadéro 人權廣場旁＆孚日廣場）。', fitDay: 10, fitDays: [10, 15], fitText: '順路：10/4 夏佑宮 / 10/9 瑪黑' },
  { id: 'p-zhao', cat: 'fr-rest', city: '巴黎', typeLabel: '中式麵食', scheduled: false, name: 'La Taverne de Zhao', desc: '陝西涼皮、肉夾饃與辣拌麵（166 Rue Montmartre 近 Opéra 飯店區）。', fitDay: 8, fitDays: [8, 11, 15], fitText: '順路：10/2 抵巴黎晚餐 / 10/9' },

  { id: 'p-angelina', cat: 'fr-cafe', city: '巴黎', typeLabel: '百年甜點', scheduled: false, name: 'Angelina', desc: '濃郁熱巧克力與蒙布朗（杜樂麗花園北側 Rivoli 街）。', fitDay: 12, fitDays: [12], fitText: '順路：10/6 羅浮宮～杜樂麗' },
  { id: 'p-verlet', cat: 'fr-cafe', city: '巴黎', typeLabel: '傳統咖啡館', scheduled: false, name: 'Café Verlet', desc: '百年烘焙咖啡館，緊鄰羅浮宮與 Palais Royal。', fitDay: 12, fitDays: [12], fitText: '順路：10/6 羅浮宮旁' },
  { id: 'p-motors', cat: 'fr-cafe', city: '巴黎', typeLabel: '精品咖啡', scheduled: false, name: 'Motors Coffee', desc: '位於 Châtelet／Bourse de Commerce 商業交易所旁。', fitDay: 13, fitDays: [13], fitText: '順路：10/7 Bourse de Commerce' },
  { id: 'p-breizh', cat: 'fr-cafe', city: '巴黎', typeLabel: '法式可麗餅', scheduled: false, name: 'Breizh Café', desc: '布列塔尼鹹甜可麗餅（瑪黑區、聖日耳曼 Odéon）。', fitDay: 15, fitDays: [9, 15], fitText: '順路：10/9 瑪黑 / 10/3 左岸' },
  { id: 'p-coeur', cat: 'fr-cafe', city: '巴黎', typeLabel: '精品咖啡', scheduled: false, name: 'Coeur Coffee Roasters', desc: '精品咖啡烘焙店（依路線順購）。', fitDay: 12, fitDays: [12], fitText: '依當日路線順購' },
  { id: 'p-liv', cat: 'fr-cafe', city: '巴黎', typeLabel: '咖啡館', scheduled: false, name: 'LIV Coffee Shop', desc: '咖啡候選店。', fitDay: 11, fitDays: [11], fitText: '依當日路線順購' },
  { id: 'p-cosi', cat: 'fr-cafe', city: '巴黎', typeLabel: '咖啡輕食', scheduled: false, name: 'Cosi', desc: '左岸聖日耳曼區咖啡輕食與三明治（54 Rue de Seine）。', fitDay: 9, fitDays: [9], fitText: '順路：10/3 左岸午餐備選' },
  { id: 'p-pistacherie', cat: 'fr-cafe', city: '巴黎', typeLabel: '堅果甜點', scheduled: false, name: 'La Pistacherie', desc: '開心果冰淇淋與堅果甜點伴手禮。', fitDay: 15, fitDays: [15], fitText: '順路：10/9 瑪黑或市中心' },

  { id: 'p-isabelle', cat: 'fr-bakery', city: '巴黎', typeLabel: '得獎可頌', scheduled: false, name: 'La Maison d\'Isabelle', desc: '左岸得獎牛油可頌名店（近萬神殿與聖母院）。', fitDay: 9, fitDays: [9], fitText: '順路：10/3 上午左岸' },
  { id: 'p-ph', cat: 'fr-bakery', city: '巴黎', typeLabel: '馬卡龍', scheduled: false, name: 'Pierre Hermé', desc: 'Ispahan 玫瑰覆盆子荔枝馬卡龍（花神旁、瑪黑、拉法葉）。', fitDay: 9, fitDays: [9, 11, 15], fitText: '順路：10/3 / 10/5 / 10/9' },
  { id: 'p-yann', cat: 'fr-bakery', city: '巴黎', typeLabel: '千層派', scheduled: false, name: 'Yann Couvreur', desc: '招牌千層派與小狐狸巧克力（瑪黑區、拉法葉）。', fitDay: 15, fitDays: [11, 15], fitText: '順路：10/9 瑪黑 / 10/5 拉法葉' },
  { id: 'p-bomie', cat: 'fr-bakery', city: '巴黎', typeLabel: '現代烘焙', scheduled: false, name: 'BO&MIE Saint-Martin', desc: '創意可頌與維也納甜麵包（近瑪黑／羅浮宮）。', fitDay: 15, fitDays: [12, 15], fitText: '順路：10/9 瑪黑 / 10/6 羅浮宮' },
  { id: 'p-coco', cat: 'fr-bakery', city: '巴黎', typeLabel: '可麗露', scheduled: false, name: 'Coco Cannelés', desc: '波爾多風味外酥內軟可麗露。', fitDay: 12, fitDays: [12], fitText: '依經過區域順購' },
  { id: 'p-miemie', cat: 'fr-bakery', city: '巴黎', typeLabel: '天然酵母', scheduled: false, name: 'Boulangerie MieMie', desc: '11 區酸種與可頌烘焙坊（距 Merci 步行約 10 分鐘）。', fitDay: 15, fitDays: [15], fitText: '順路：10/9 Merci 周邊' },
  { id: 'p-emma', cat: 'fr-bakery', city: '巴黎', typeLabel: '手工甜點', scheduled: false, name: 'Emma Duvéré', desc: '11 區手工甜點與鹹派咖啡店（近 Merci 東側）。', fitDay: 15, fitDays: [15], fitText: '順路：10/9 Merci 周邊' },
  { id: 'p-madeleine', cat: 'fr-bakery', city: '巴黎', typeLabel: '瑪德蓮', scheduled: false, name: 'Le Comptoir de Madeleine', desc: '第 9 區現烤溫熱瑪德蓮，近 Opéra／拉法葉／蒙馬特。', fitDay: 14, fitDays: [11, 14], fitText: '順路：10/5 拉法葉 / 10/8 蒙馬特' },
];

export const bookingAlerts: BookingAlert[] = [
  {
    id: 'bk-eiffel',
    openLabel: '2027/08 月初',
    openSub: '約 60 天前',
    openIso: '2027-08-05',
    tripDay: 10,
    tripDateLabel: '10/04（一）',
    title: '艾菲爾鐵塔登頂電梯票',
    reminder: '開賣即搶上午時段（不含於巴黎 Pass）',
  },
  {
    id: 'bk-skygarden',
    openLabel: '2027/09/06（一）',
    openSub: '前 3 週週一',
    openIso: '2027-09-06',
    tripDay: 4,
    tripDateLabel: '09/28（二）',
    title: '倫敦 Sky Garden 免費票',
    reminder: '倫敦時間早上釋票，搶 17:00／17:15 場',
  },
  {
    id: 'bk-museums',
    openLabel: '2027/09 月初',
    openSub: '前 3–4 週',
    openIso: '2027-09-01',
    tripDay: 7,
    tripDateLabel: '全行程博物館',
    title: '大英・自然史・羅浮・凡爾賽・聖禮拜堂',
    reminder: '持 Pass 亦需預約入場時段',
  },
  {
    id: 'bk-pinkmamma',
    openLabel: '2027/09/08（三）',
    openSub: '提前 30 天',
    openIso: '2027-09-08',
    tripDay: 14,
    tripDateLabel: '10/08（五）',
    title: 'Pink Mamma 晚餐訂位',
    reminder: 'Big Mamma 官網於 30 天前法國時間 09:00 開放搶訂',
  },
  {
    id: 'bk-catacombs',
    openLabel: '2027/10/01（五）',
    openSub: '人在倫敦！',
    openIso: '2027-10-01',
    tripDay: 14,
    tripDateLabel: '10/08（五）',
    title: '巴黎地下墓穴 Catacombs',
    reminder: '僅限參觀前 7 天巴黎時間整點釋票，當天逛大英博物館記得設鬧鐘！',
    urgent: true,
  },
];

export const defaultChecklistGroups: ChecklistGroup[] = [
  {
    id: 'grp-confirm',
    title: '尚待確認與訂位事項',
    items: [
      { id: 'c1', text: '倫敦（建議 Bloomsbury）、巴黎（建議 Opéra）實際飯店位置與房型' },
      { id: 'c2', text: '依實際飯店門牌校正 9/27 Regent’s Canal 與 10/4 Parc Monceau 兩條 5km 路線' },
      { id: 'c3', text: '10/2 下午 Eurostar 實際車次（確定後微調 Notting Hill 與大英圖書館停留時間）' },
      { id: 'c4', text: '演出場次確認：10/1《獅子王》、10/6 瘋馬秀、10/8 紅磨坊' },
      { id: 'c5', text: '重點餐廳訂位：Fallow(9/27)、Blacklock(9/27)、Circolo Popolare(10/1)、Bancone(10/1)、Brasserie des Prés(10/3)、Café de la Paix(10/5)、Pink Mamma(10/8，30天前搶)' },
      { id: 'c6', text: '2027 年官方營業時間覆核（特別留意 10/9 Merci / Fleux / Brigitte Tanaka / RSVP）' },
    ],
  },
  {
    id: 'grp-tickets',
    title: '英法景點預約與 Pass',
    items: [
      { id: 'b1', text: '倫敦 9/27 預約：白金漢宮衛兵交接（先確認官方日曆）、西敏寺、倫敦眼、City Cruises 遊船（先確認班表）' },
      { id: 'b2', text: '倫敦 9/28 預約：倫敦塔、Sky Garden（免費公共區；欲看夜景須改訂餐廳或酒吧）' },
      { id: 'b3', text: '倫敦免費館＆團體：9/26 自然史博物館、10/1 大英博物館、9/29 & 9/30 Klook 兩日遊' },
      { id: 'b4', text: '巴黎博物館通行證（4日／96h）：預計 10/3 13:00 聖禮拜堂啟用至 10/7 13:00' },
      { id: 'b5', text: '巴黎預約景點：聖禮拜堂、凡爾賽宮本館、羅浮宮、橘園（確認 2027 規定）、奧賽' },
      { id: 'b6', text: '巴黎另購門票：10/4 艾菲爾鐵塔、10/7 Bourse de Commerce & 遊船、10/8 地下墓穴 & 歌劇院' },
    ],
  },
];

export const parisPassTimeline = [
  { day: 9, date: '10/3（日）', time: '13:00', name: '聖禮拜堂 Sainte-Chapelle', note: '啟用 96h 計時', hourOffset: 0 },
  { day: 9, date: '10/3（日）', time: '16:20', name: '巴黎萬神殿 Panthéon', note: '16:20–17:40', hourOffset: 3.3 },
  { day: 10, date: '10/4（一）', time: '15:50', name: '凱旋門 Arc de Triomphe', note: '15:50–16:50（鐵塔另購）', hourOffset: 26.8 },
  { day: 11, date: '10/5（二）', time: '09:30', name: '凡爾賽宮本館 Versailles', note: '09:30–12:30（僅本館）', hourOffset: 44.5 },
  { day: 12, date: '10/6（三）', time: '09:00', name: '羅浮宮 ＋ 橘園美術館', note: '留意 2027 預約規定', hourOffset: 68 },
  { day: 13, date: '10/7（四）', time: '09:30', name: '奧賽美術館 Musée d\'Orsay', note: '09:30–12:00（壓線效期內）', hourOffset: 92.5 },
];

export const londonPaidSights = [
  { day: 3, date: '9/27（一）', name: '西敏寺 Westminster Abbey', note: '12:10–13:40（依官方開放時段確認）' },
  { day: 3, date: '9/27（一）', name: '倫敦眼 London Eye', note: '17:15–18:15（依票務時段確認）' },
  { day: 3, date: '9/27（一）', name: 'City Cruises 泰晤士河遊船', note: '暫抓 18:30；須先確認 2027 是否有航班' },
  { day: 4, date: '9/28（二）', name: '倫敦塔 Tower of London', note: '09:00–12:00' },
  { day: 4, date: '9/28（二）', name: '聖保羅大教堂 St Paul\'s', note: '14:15–15:45' },
];

export const defaultReservationMemos: ReservationMemo[] = [
  { id: 'm-flight-out', category: '航班', label: '去程 / 回程航班', dateHint: '9/25 12:25 抵 LHR T3 · 10/9 21:55 離 CDG T3', provider: '', code: '', notes: '' },
  { id: 'm-eurostar', category: '跨城', label: 'Eurostar 倫敦 → 巴黎', dateHint: '10/2 下午 St Pancras → Gare du Nord', provider: 'Eurostar', code: '', notes: '' },
  { id: 'm-hotel-uk', category: '住宿', label: '倫敦住宿（7 晚）', dateHint: '9/25–10/2 建議 Bloomsbury / Russell Square', provider: '', code: '', notes: '' },
  { id: 'm-hotel-fr', category: '住宿', label: '巴黎住宿（7 晚）', dateHint: '10/2–10/9 建議 Opéra / Grands Boulevards', provider: '', code: '', notes: '' },
  { id: 'm-shows', category: '演出', label: '《獅子王》・瘋馬秀・紅磨坊', dateHint: '10/1 · 10/6 · 10/8', provider: '', code: '', notes: '' },
  { id: 'm-klook', category: '一日遊', label: 'Klook 倫敦郊區兩日遊', dateHint: '9/29 劍橋牛津 · 9/30 巨石陣巴斯溫莎', provider: 'Klook', code: '', notes: '' },
];

export const planningPrinciples = [
  {
    num: '01',
    title: '固定住宿，減少搬遷',
    items: [
      '倫敦入住 7 晚、巴黎入住 7 晚，各城市以一間住宿為主。',
      '10/2 搭乘 Eurostar 從倫敦前往巴黎。',
      '減少頻繁更換飯店及搬運行李的時間，把更多時間留給景點與體驗。',
    ],
  },
  {
    num: '02',
    title: '依地理區域集中規劃',
    items: [
      '將位置相近的景點安排在同一天，減少跨區移動與交通折返。',
      '依照景點所在區域串聯步行路線，讓觀光動線更順暢。',
      '購物、咖啡廳及特色餐廳盡量安排在鄰近景點，避免為單一目的地額外繞路。',
    ],
  },
  {
    num: '03',
    title: '依景點性質安排停留時間',
    items: [
      '大型博物館：約 2.5–3.5 小時；城堡、宮殿：半天或更長時間。',
      '一般地標及街區：預留散步、拍照與探索時間。',
      '正餐至少 1.5 小時；咖啡廳、甜點店至少 1 小時。',
    ],
  },
  {
    num: '04',
    title: '優先固定預約行程',
    items: [
      '倫敦：劍橋牛津、巨石陣巴斯溫莎一日遊，以及《獅子王》音樂劇。',
      '巴黎：凡爾賽宮、羅浮宮、瘋馬秀及紅磨坊表演。',
      '先確定固定活動日期與時段，再安排附近景點，降低衝突風險。',
    ],
  },
  {
    num: '05',
    title: '配合 Pass 有效期限',
    items: [
      '巴黎景點依 Paris Museum Pass 96 小時有效時間集中安排。',
      '以預計首次使用時間（10/3 13:00）作為啟用基準，倒推參觀順序。',
      '不屬於 Pass 範圍的景點、表演及交通票券另外安排購票。',
    ],
  },
  {
    num: '06',
    title: '觀光、文化與休閒交錯',
    items: [
      '交錯安排城市觀光、博物館、郊區一日遊及購物行程。',
      '避免連續多天高強度步行，每座城市各安排一次早晨 5km 慢跑。',
      '晚間保留特色餐廳、河上遊船及經典表演等體驗。',
    ],
  },
  {
    num: '07',
    title: '保留景點，優先優化動線',
    items: [
      '所有已確認的景點皆納入整體規劃，不任意刪減。',
      '若單日過於緊湊，優先調整順序、停留時間與交通方式，並清楚標示注意日。',
    ],
  },
];
