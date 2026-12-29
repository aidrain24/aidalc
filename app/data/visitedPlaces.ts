// Visited places in Taiwan, derived from Aidrain's Google Maps Timeline
// export (Dec 2026). Privacy-filtered: home/work/dorm and everyday
// high-frequency places are excluded; coordinates rounded to 4dp.
export type VisitedPlace = {
  name: string;
  area: string;
  city: string;
  lat: number;
  lon: number;
  visits: number;
  first: string;
  last: string;
};

export const VISITED_PLACES: VisitedPlace[] = [
  {
    "name": "Visited spot in Gushan District",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6254,
    "lon": 120.2741,
    "visits": 18,
    "first": "2026-01-13",
    "last": "2026-10-27"
  },
  {
    "name": "Visited spot in Sanmin District",
    "area": "Sanmin District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.638,
    "lon": 120.2962,
    "visits": 15,
    "first": "2025-08-04",
    "last": "2026-10-16"
  },
  {
    "name": "Visited spot in Renwu District",
    "area": "Renwu District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6814,
    "lon": 120.3515,
    "visits": 12,
    "first": "2025-06-29",
    "last": "2026-07-31"
  },
  {
    "name": "Visited spot in Zuoying District",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6805,
    "lon": 120.2925,
    "visits": 9,
    "first": "2025-07-23",
    "last": "2026-10-05"
  },
  {
    "name": "Visited spot in Mituo District",
    "area": "Mituo District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7618,
    "lon": 120.2346,
    "visits": 7,
    "first": "2026-06-12",
    "last": "2026-08-17"
  },
  {
    "name": "金獅湖大酒店",
    "area": "Sanmin District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6636,
    "lon": 120.3274,
    "visits": 7,
    "first": "2026-06-18",
    "last": "2026-08-11"
  },
  {
    "name": "小樂寵Pet (第四排)",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6661,
    "lon": 120.2996,
    "visits": 5,
    "first": "2026-05-03",
    "last": "2026-11-27"
  },
  {
    "name": "Visited spot in Gangshan District",
    "area": "Gangshan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7933,
    "lon": 120.2996,
    "visits": 4,
    "first": "2025-07-04",
    "last": "2026-09-27"
  },
  {
    "name": "Visited spot in Qijin District",
    "area": "Qijin District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6102,
    "lon": 120.2669,
    "visits": 4,
    "first": "2026-05-25",
    "last": "2026-10-27"
  },
  {
    "name": "Visited spot in Xinxing District",
    "area": "Xinxing District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6314,
    "lon": 120.3019,
    "visits": 4,
    "first": "2026-05-04",
    "last": "2026-10-27"
  },
  {
    "name": "公園路",
    "area": "Mituo District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.764,
    "lon": 120.2433,
    "visits": 4,
    "first": "2026-06-12",
    "last": "2026-08-11"
  },
  {
    "name": "H&M",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6699,
    "lon": 120.3029,
    "visits": 3,
    "first": "2026-07-06",
    "last": "2026-12-14"
  },
  {
    "name": "Hakka Cultural Venue",
    "area": "Sanmin District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6513,
    "lon": 120.2959,
    "visits": 3,
    "first": "2026-07-06",
    "last": "2026-07-07"
  },
  {
    "name": "Kaohsiung Municipal Siaogang Hospital",
    "area": "Xiaogang District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.5674,
    "lon": 120.3633,
    "visits": 3,
    "first": "2025-06-17",
    "last": "2026-12-09"
  },
  {
    "name": "Visited spot in Lingya District",
    "area": "Lingya District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6123,
    "lon": 120.3006,
    "visits": 3,
    "first": "2026-02-19",
    "last": "2026-06-23"
  },
  {
    "name": "Visited spot in Qiaotou District",
    "area": "Qiaotou District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7466,
    "lon": 120.3199,
    "visits": 3,
    "first": "2026-01-10",
    "last": "2026-03-28"
  },
  {
    "name": "Visited spot in South District",
    "area": "South District, Tainan",
    "city": "Tainan",
    "lat": 22.9503,
    "lon": 120.178,
    "visits": 3,
    "first": "2026-06-14",
    "last": "2026-06-14"
  },
  {
    "name": "丼丼屋",
    "area": "Dashu District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7295,
    "lon": 120.4063,
    "visits": 3,
    "first": "2026-10-03",
    "last": "2026-10-03"
  },
  {
    "name": "龍泉寺登山口",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6554,
    "lon": 120.2732,
    "visits": 3,
    "first": "2026-05-25",
    "last": "2026-06-23"
  },
  {
    "name": "E-da World Theme Park",
    "area": "Dashu District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7308,
    "lon": 120.409,
    "visits": 2,
    "first": "2026-10-03",
    "last": "2026-10-03"
  },
  {
    "name": "Hohsin Bus Nanzi Station",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7227,
    "lon": 120.3322,
    "visits": 2,
    "first": "2025-07-09",
    "last": "2025-11-10"
  },
  {
    "name": "Kaohsiung Municipal Sanmin Home Economics & Commerce Vocational High School",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6664,
    "lon": 120.3031,
    "visits": 2,
    "first": "2026-08-16",
    "last": "2026-10-08"
  },
  {
    "name": "Visited spot in Datong Village",
    "area": "Datong Village, Nantou County",
    "city": "Nantou County",
    "lat": 24.044,
    "lon": 121.1564,
    "visits": 2,
    "first": "2026-02-17",
    "last": "2026-02-17"
  },
  {
    "name": "Visited spot in Fengshan District",
    "area": "Fengshan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6422,
    "lon": 120.3492,
    "visits": 2,
    "first": "2026-02-05",
    "last": "2026-06-13"
  },
  {
    "name": "Visited spot in Kanjiao Village",
    "area": "Kanjiao Village, Yunlin County",
    "city": "Yunlin County",
    "lat": 23.6084,
    "lon": 120.5445,
    "visits": 2,
    "first": "2026-02-17",
    "last": "2026-02-17"
  },
  {
    "name": "Visited spot in Liming Village",
    "area": "Liming Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6869,
    "lon": 120.6017,
    "visits": 2,
    "first": "2026-09-21",
    "last": "2026-10-22"
  },
  {
    "name": "Visited spot in Nanzi District",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7272,
    "lon": 120.3266,
    "visits": 2,
    "first": "2026-08-10",
    "last": "2026-08-12"
  },
  {
    "name": "Visited spot in West Central District",
    "area": "West Central District, Tainan",
    "city": "Tainan",
    "lat": 22.9975,
    "lon": 120.1965,
    "visits": 2,
    "first": "2026-12-27",
    "last": "2026-12-27"
  },
  {
    "name": "伍龍殿",
    "area": "Nanxi District, Tainan",
    "city": "Tainan",
    "lat": 23.1863,
    "lon": 120.5609,
    "visits": 2,
    "first": "2026-12-28",
    "last": "2026-12-28"
  },
  {
    "name": "木棧道",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6528,
    "lon": 120.2599,
    "visits": 2,
    "first": "2026-05-25",
    "last": "2026-06-23"
  },
  {
    "name": "紅磨坊咖啡",
    "area": "Jialu Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.2766,
    "lon": 120.6491,
    "visits": 2,
    "first": "2026-05-12",
    "last": "2026-05-12"
  },
  {
    "name": "順發3C量販",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7208,
    "lon": 120.2888,
    "visits": 2,
    "first": "2025-06-22",
    "last": "2026-03-01"
  },
  {
    "name": "Agongdian Forest Park",
    "area": "Yanchao District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8114,
    "lon": 120.3439,
    "visits": 1,
    "first": "2026-06-12",
    "last": "2026-06-12"
  },
  {
    "name": "CTBC Bank",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6578,
    "lon": 120.3034,
    "visits": 1,
    "first": "2026-05-07",
    "last": "2026-05-07"
  },
  {
    "name": "Cargo Apron",
    "area": "Xiaogang District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.5749,
    "lon": 120.3472,
    "visits": 1,
    "first": "2025-06-17",
    "last": "2025-06-17"
  },
  {
    "name": "Chimei Museum",
    "area": "Rende District, Tainan",
    "city": "Tainan",
    "lat": 22.9346,
    "lon": 120.226,
    "visits": 1,
    "first": "2026-12-27",
    "last": "2026-12-27"
  },
  {
    "name": "Dandan Hamburger",
    "area": "Yanchao District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7932,
    "lon": 120.3619,
    "visits": 1,
    "first": "2026-06-12",
    "last": "2026-06-12"
  },
  {
    "name": "Datanpi Wanglai Park",
    "area": "Guanmiao District, Tainan",
    "city": "Tainan",
    "lat": 22.9573,
    "lon": 120.3408,
    "visits": 1,
    "first": "2026-06-18",
    "last": "2026-06-18"
  },
  {
    "name": "Glaizers Cafe",
    "area": "Qianzhen District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.5949,
    "lon": 120.3058,
    "visits": 1,
    "first": "2026-07-06",
    "last": "2026-07-06"
  },
  {
    "name": "Hi-Life",
    "area": "Ailiao Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6945,
    "lon": 120.6291,
    "visits": 1,
    "first": "2026-10-22",
    "last": "2026-10-22"
  },
  {
    "name": "Jiading Wetland Tourist center",
    "area": "Jiading District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8834,
    "lon": 120.1976,
    "visits": 1,
    "first": "2026-06-14",
    "last": "2026-06-14"
  },
  {
    "name": "Kezailiao Fish Market",
    "area": "Ziguan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7268,
    "lon": 120.2554,
    "visits": 1,
    "first": "2026-11-09",
    "last": "2026-11-09"
  },
  {
    "name": "Lantian Road",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7287,
    "lon": 120.2854,
    "visits": 1,
    "first": "2026-09-13",
    "last": "2026-09-13"
  },
  {
    "name": "Much",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6823,
    "lon": 120.2882,
    "visits": 1,
    "first": "2025-07-23",
    "last": "2025-07-23"
  },
  {
    "name": "Pamma",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6845,
    "lon": 120.2947,
    "visits": 1,
    "first": "2025-07-23",
    "last": "2025-07-23"
  },
  {
    "name": "Pxmart",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7107,
    "lon": 120.2932,
    "visits": 1,
    "first": "2025-06-17",
    "last": "2025-06-17"
  },
  {
    "name": "Sindong 6th Street",
    "area": "Qiaotou District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7486,
    "lon": 120.3135,
    "visits": 1,
    "first": "2026-08-05",
    "last": "2026-08-05"
  },
  {
    "name": "Tainan Flowers Night Market",
    "area": "North District, Tainan",
    "city": "Tainan",
    "lat": 23.0112,
    "lon": 120.2002,
    "visits": 1,
    "first": "2026-12-27",
    "last": "2026-12-27"
  },
  {
    "name": "Tianliao Moon World Visitor Center",
    "area": "Tianliao District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8858,
    "lon": 120.3897,
    "visits": 1,
    "first": "2026-06-18",
    "last": "2026-06-18"
  },
  {
    "name": "Visited spot in Alian District",
    "area": "Alian District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8792,
    "lon": 120.3312,
    "visits": 1,
    "first": "2026-06-18",
    "last": "2026-06-18"
  },
  {
    "name": "Visited spot in Dashe District",
    "area": "Dashe District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7296,
    "lon": 120.3687,
    "visits": 1,
    "first": "2026-06-29",
    "last": "2026-06-29"
  },
  {
    "name": "Visited spot in Dashu District",
    "area": "Dashu District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6829,
    "lon": 120.3858,
    "visits": 1,
    "first": "2025-07-16",
    "last": "2025-07-16"
  },
  {
    "name": "Visited spot in Dawu Village",
    "area": "Dawu Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6538,
    "lon": 120.4756,
    "visits": 1,
    "first": "2026-06-11",
    "last": "2026-06-11"
  },
  {
    "name": "Visited spot in Haikou Village",
    "area": "Haikou Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.0899,
    "lon": 120.7153,
    "visits": 1,
    "first": "2026-05-12",
    "last": "2026-05-12"
  },
  {
    "name": "Visited spot in Iamtiaⁿ District",
    "area": "Iamtiaⁿ District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6261,
    "lon": 120.2805,
    "visits": 1,
    "first": "2026-06-24",
    "last": "2026-06-24"
  },
  {
    "name": "Visited spot in Jiading District",
    "area": "Jiading District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8928,
    "lon": 120.1825,
    "visits": 1,
    "first": "2026-06-14",
    "last": "2026-06-14"
  },
  {
    "name": "Visited spot in Kending Village",
    "area": "Kending Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 21.9483,
    "lon": 120.7798,
    "visits": 1,
    "first": "2026-05-12",
    "last": "2026-05-12"
  },
  {
    "name": "Visited spot in Laobi Village",
    "area": "Laobi Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6333,
    "lon": 120.5982,
    "visits": 1,
    "first": "2026-06-11",
    "last": "2026-06-11"
  },
  {
    "name": "Visited spot in North District",
    "area": "North District, Tainan",
    "city": "Tainan",
    "lat": 23.0016,
    "lon": 120.1963,
    "visits": 1,
    "first": "2026-12-28",
    "last": "2026-12-28"
  },
  {
    "name": "Visited spot in Qianjin District",
    "area": "Qianjin District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6303,
    "lon": 120.2977,
    "visits": 1,
    "first": "2026-06-12",
    "last": "2026-06-12"
  },
  {
    "name": "Visited spot in Wan'an Village",
    "area": "Wan'an Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6222,
    "lon": 120.6491,
    "visits": 1,
    "first": "2026-09-21",
    "last": "2026-09-21"
  },
  {
    "name": "Visited spot in Wugong Village",
    "area": "Wugong Village, Nantou County",
    "city": "Nantou County",
    "lat": 23.9786,
    "lon": 120.9943,
    "visits": 1,
    "first": "2026-02-17",
    "last": "2026-02-17"
  },
  {
    "name": "Visited spot in Xiaogang District",
    "area": "Xiaogang District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.5789,
    "lon": 120.3436,
    "visits": 1,
    "first": "2026-05-22",
    "last": "2026-05-22"
  },
  {
    "name": "Visited spot in Zhenxing Village",
    "area": "Zhenxing Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.7417,
    "lon": 120.6065,
    "visits": 1,
    "first": "2026-06-13",
    "last": "2026-06-13"
  },
  {
    "name": "Visited spot in 菜寮",
    "area": "菜寮, Tainan",
    "city": "Tainan",
    "lat": 23.0632,
    "lon": 120.3887,
    "visits": 1,
    "first": "2026-12-28",
    "last": "2026-12-28"
  },
  {
    "name": "Xizi Bay Beach Entrance",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6227,
    "lon": 120.2619,
    "visits": 1,
    "first": "2026-01-25",
    "last": "2026-01-25"
  },
  {
    "name": "familyshoes",
    "area": "Renwu District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.678,
    "lon": 120.3471,
    "visits": 1,
    "first": "2026-10-16",
    "last": "2026-10-16"
  },
  {
    "name": "半屏山觀景臺",
    "area": "Nanzi District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6984,
    "lon": 120.3101,
    "visits": 1,
    "first": "2026-11-22",
    "last": "2026-11-22"
  },
  {
    "name": "南171",
    "area": "Zuozhen District, Tainan",
    "city": "Tainan",
    "lat": 22.9927,
    "lon": 120.4099,
    "visits": 1,
    "first": "2026-06-18",
    "last": "2026-06-18"
  },
  {
    "name": "台鐵本舖",
    "area": "Zuoying District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6874,
    "lon": 120.3074,
    "visits": 1,
    "first": "2025-07-23",
    "last": "2025-07-23"
  },
  {
    "name": "土城正統鹿耳門聖母廟",
    "area": "Annan District, Tainan",
    "city": "Tainan",
    "lat": 23.068,
    "lon": 120.1272,
    "visits": 1,
    "first": "2026-12-27",
    "last": "2026-12-27"
  },
  {
    "name": "屏鵝公路",
    "area": "Fenggang Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.1952,
    "lon": 120.6915,
    "visits": 1,
    "first": "2026-05-12",
    "last": "2026-05-12"
  },
  {
    "name": "德聖路",
    "area": "Dazhuang Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.3852,
    "lon": 120.5662,
    "visits": 1,
    "first": "2026-05-12",
    "last": "2026-05-12"
  },
  {
    "name": "思源亭",
    "area": "Niaosong District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6604,
    "lon": 120.352,
    "visits": 1,
    "first": "2026-10-16",
    "last": "2026-10-16"
  },
  {
    "name": "武嶺瞭望臺",
    "area": "Deluku Village, Nantou County",
    "city": "Nantou County",
    "lat": 24.1371,
    "lon": 121.2757,
    "visits": 1,
    "first": "2026-02-17",
    "last": "2026-02-17"
  },
  {
    "name": "瑪北道路",
    "area": "Majia Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6846,
    "lon": 120.6835,
    "visits": 1,
    "first": "2026-10-22",
    "last": "2026-10-22"
  },
  {
    "name": "義來藝去Eagle餐廳",
    "area": "Gushan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6592,
    "lon": 120.2993,
    "visits": 1,
    "first": "2026-11-27",
    "last": "2026-11-27"
  },
  {
    "name": "老英格蘭",
    "area": "Chunyang Village, Nantou County",
    "city": "Nantou County",
    "lat": 24.0377,
    "lon": 121.158,
    "visits": 1,
    "first": "2026-02-17",
    "last": "2026-02-17"
  },
  {
    "name": "自強步道",
    "area": "Gangshan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.8115,
    "lon": 120.3322,
    "visits": 1,
    "first": "2026-06-12",
    "last": "2026-06-12"
  },
  {
    "name": "蚵仔寮營區",
    "area": "Ziguan District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.7237,
    "lon": 120.2534,
    "visits": 1,
    "first": "2026-06-02",
    "last": "2026-06-02"
  },
  {
    "name": "達拉嘎撈橋",
    "area": "Beiye Village, Pingtung County",
    "city": "Pingtung County",
    "lat": 22.6962,
    "lon": 120.6456,
    "visits": 1,
    "first": "2026-06-11",
    "last": "2026-06-11"
  },
  {
    "name": "高雄二二八和平紀念碑",
    "area": "Iamtiaⁿ District, Kaohsiung",
    "city": "Kaohsiung",
    "lat": 22.6256,
    "lon": 120.2875,
    "visits": 1,
    "first": "2026-10-10",
    "last": "2026-10-10"
  }
];
