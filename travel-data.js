// =====================================================================
//  Travel log — edit this list to update the map on the homepage.
//
//  One entry per place:
//    year     : year of the trip (null if you don't remember — it goes into the "Over the years" group)
//    country  : English country name          countryZh : Chinese name
//    iso      : ISO 3166-1 numeric code (3 digits, as a string) — colours the country on the map
//    flag     : flag emoji
//    city / cityZh : optional. Leave them out to pin the whole country.
//    lat / lon     : optional. Pin position; if missing, the pin goes to the country's centre.
//    note / noteZh : optional one-line note shown in the tooltip.
//
//  Numeric codes: Austria 040, United Kingdom 826, Canada 124, USA 840, China 156,
//  Japan 392, France 250, Germany 276, Italy 380, Spain 724, Switzerland 756,
//  Singapore 702, South Korea 410, Australia 036 (full list: ISO 3166-1 numeric).
// =====================================================================
(function () {
  var CA = { country: 'Canada', countryZh: '加拿大', iso: '124', flag: '🇨🇦' };
  var HU = { country: 'Hungary', countryZh: '匈牙利', iso: '348', flag: '🇭🇺' };
  var AT = { country: 'Austria', countryZh: '奥地利', iso: '040', flag: '🇦🇹' };
  var UK = { country: 'United Kingdom', countryZh: '英国', iso: '826', flag: '🇬🇧' };
  var FR = { country: 'France', countryZh: '法国', iso: '250', flag: '🇫🇷' };
  var IT = { country: 'Italy', countryZh: '意大利', iso: '380', flag: '🇮🇹' };
  var VA = { country: 'Vatican City', countryZh: '梵蒂冈', iso: '336', flag: '🇻🇦' };
  var CH = { country: 'Switzerland', countryZh: '瑞士', iso: '756', flag: '🇨🇭' };
  var DE = { country: 'Germany', countryZh: '德国', iso: '276', flag: '🇩🇪' };
  var GR = { country: 'Greece', countryZh: '希腊', iso: '300', flag: '🇬🇷' };
  var QA = { country: 'Qatar', countryZh: '卡塔尔', iso: '634', flag: '🇶🇦' };
  var SE = { country: 'Sweden', countryZh: '瑞典', iso: '752', flag: '🇸🇪' };
  var FI = { country: 'Finland', countryZh: '芬兰', iso: '246', flag: '🇫🇮' };
  var NO = { country: 'Norway', countryZh: '挪威', iso: '578', flag: '🇳🇴' };
  var MP = { country: 'Northern Mariana Islands', countryZh: '北马里亚纳群岛', iso: '580', flag: '🇲🇵' };
  var ID = { country: 'Indonesia', countryZh: '印度尼西亚', iso: '360', flag: '🇮🇩' };
  var CN = { country: 'China', countryZh: '中国', iso: '156', flag: '🇨🇳' };
  var MY = { country: 'Malaysia', countryZh: '马来西亚', iso: '458', flag: '🇲🇾' };

  function p(year, c, city, cityZh, lat, lon) {
    return Object.assign({ year: year, city: city, cityZh: cityZh, lat: lat, lon: lon }, c);
  }

  window.TRAVELS = [
    // ---------------- 2026 ----------------
    p(2026, CA, 'Toronto', '多伦多', 43.6532, -79.3832),
    p(2026, CA, 'Vancouver', '温哥华', 49.2827, -123.1207),
    p(2026, CA, 'Calgary', '卡尔加里', 51.0447, -114.0719),
    p(2026, CA, 'Banff', '班夫', 51.1784, -115.5708),
    p(2026, CA, 'Yellowknife', '黄刀', 62.4540, -114.3718),
    p(2026, CA, 'Niagara Falls', '尼亚加拉瀑布', 43.0896, -79.0849),
    p(2026, CA, 'Quebec City', '魁北克城', 46.8139, -71.2080),
    p(2026, CA, 'Montreal', '蒙特利尔', 45.5019, -73.5674),
    p(2026, HU, 'Budapest', '布达佩斯', 47.4979, 19.0402),
    p(2026, AT, 'Vienna', '维也纳', 48.2082, 16.3738),
    p(2026, AT, 'Salzkammergut Lakes', '萨尔茨卡默古特湖区', 47.6500, 13.6000),
    p(2026, UK, 'London', '伦敦', 51.5074, -0.1278),
    p(2026, UK, 'Edinburgh', '爱丁堡', 55.9533, -3.1883),
    p(2026, UK, 'Leeds', '利兹', 53.8008, -1.5491),

    // ---------------- 2025 ----------------
    p(2025, FR, 'Paris', '巴黎', 48.8566, 2.3522),
    p(2025, FR, 'Nice', '尼斯', 43.7102, 7.2620),
    p(2025, IT, 'Venice', '威尼斯', 45.4408, 12.3155),
    p(2025, IT, 'Rome', '罗马', 41.9028, 12.4964),
    p(2025, IT, 'Milan', '米兰', 45.4642, 9.1900),
    p(2025, VA, 'Vatican City', '梵蒂冈城', 41.9029, 12.4534),
    p(2025, CH, 'First', '菲斯特山', 46.6597, 8.0545),
    p(2025, CH, 'Grindelwald', '格林德瓦', 46.6242, 8.0414),
    p(2025, CH, 'Bern', '伯尔尼', 46.9480, 7.4474),
    p(2025, CH, 'Zurich', '苏黎世', 47.3769, 8.5417),
    p(2025, CH, 'Lucerne', '卢塞恩', 47.0502, 8.3093),
    p(2025, CH, 'Interlaken', '因特拉肯', 46.6863, 7.8632),
    p(2025, CH, 'Lungern', '龙格恩', 46.7858, 8.1597),
    p(2025, DE, 'Berlin', '柏林', 52.5200, 13.4050),
    p(2025, DE, 'Munich', '慕尼黑', 48.1351, 11.5820),
    p(2025, GR, 'Kos', '科斯岛', 36.8933, 27.2877),
    p(2025, QA),   // country only — pinned at the country's centre

    // ---------------- 2019 ----------------
    p(2019, SE),
    p(2019, FI),
    Object.assign(p(2019, NO), { lat: 61.5, lon: 9.0 }),  // fixed pin: Norway's centroid falls in the sea because of Svalbard

    // ---------------- 2016 ----------------
    p(2016, ID),

    // ---------------- 2015 ----------------
    p(2015, MP, 'Saipan', '塞班岛', 15.1850, 145.7467),

    // ---------------- 2013 ----------------
    Object.assign(p(2013, MY), { lat: 3.8, lon: 102.0 }),  // fixed pin on the peninsula (the country centroid falls in the sea)

    // ---------------- China (no year) ----------------
    p(null, CN, 'Hailar', '海拉尔', 49.2116, 119.7362),
    p(null, CN, 'Chifeng', '赤峰', 42.2578, 118.8869),
    p(null, CN, 'Hohhot', '呼和浩特', 40.8424, 111.7490),
    p(null, CN, 'Beijing', '北京', 39.9042, 116.4074),
    p(null, CN, 'Tianjin', '天津', 39.3434, 117.3616),
    p(null, CN, 'Saihanba', '塞罕坝', 42.4000, 117.3000),
    p(null, CN, 'Zibo', '淄博', 36.8131, 118.0549),
    p(null, CN, 'Mount Tai', '泰山', 36.2560, 117.1010),
    p(null, CN, 'Weihai', '威海', 37.5131, 122.1204),
    p(null, CN, 'Yantai', '烟台', 37.4638, 121.4479),
    p(null, CN, 'Qingdao', '青岛', 36.0671, 120.3826),
    p(null, CN, 'Nanjing', '南京', 32.0603, 118.7969),
    p(null, CN, 'Shanghai', '上海', 31.2304, 121.4737),
    p(null, CN, 'Suzhou', '苏州', 31.2990, 120.5853),
    p(null, CN, 'Jiaxing', '嘉兴', 30.7461, 120.7555),
    p(null, CN, 'Shaoxing', '绍兴', 30.0300, 120.5800),
    p(null, CN, 'Hangzhou', '杭州', 30.2741, 120.1551),
    p(null, CN, 'Ningbo', '宁波', 29.8683, 121.5440),
    p(null, CN, 'Taizhou', '台州', 28.6564, 121.4208),
    p(null, CN, 'Wenzhou', '温州', 27.9938, 120.6994),
    p(null, CN, 'Lishui', '丽水', 28.4517, 119.9229),
    p(null, CN, 'Fuzhou', '福州', 26.0745, 119.2965),
    p(null, CN, 'Xiamen', '厦门', 24.4798, 118.0894),
    p(null, CN, 'Shantou', '汕头', 23.3541, 116.6819),
    p(null, CN, "Nan'ao Island", '南澳岛', 23.4210, 117.0230),
    p(null, CN, 'Chaozhou', '潮州', 23.6567, 116.6226),
    p(null, CN, 'Jieyang', '揭阳', 23.5497, 116.3727),
    p(null, CN, 'Shenzhen', '深圳', 22.5431, 114.0579),
    p(null, CN, 'Hong Kong', '香港', 22.3193, 114.1694),
    p(null, CN, 'Macau', '澳门', 22.1987, 113.5439),
    p(null, CN, 'Zhongshan', '中山', 22.5176, 113.3926),
    p(null, CN, 'Guilin', '桂林', 25.2736, 110.2900),
    p(null, CN, 'Haikou', '海口', 20.0444, 110.1999),
    p(null, CN, 'Sanya', '三亚', 18.2528, 109.5119),
    p(null, CN, 'Chongqing', '重庆', 29.5630, 106.5516),
    p(null, CN, 'Chengdu', '成都', 30.5728, 104.0668),
    p(null, CN, 'Jiuzhaigou', '九寨沟', 33.2600, 103.9180),
    p(null, CN, 'Zhangjiajie', '张家界', 29.1170, 110.4793),
    p(null, CN, 'Tianmen Mountain', '天门山', 29.0520, 110.4810),
    p(null, CN, 'Changsha', '长沙', 28.2282, 112.9388),
    p(null, CN, 'Wuhan', '武汉', 30.5928, 114.3055),
    p(null, CN, 'Luoyang', '洛阳', 34.6197, 112.4540),
    p(null, CN, "Xi'an", '西安', 34.3416, 108.9398)
  ];
})();

// =====================================================================
//  Wishlist — places I want to go. Same fields as above, no year needed.
//  Shown as hollow green pins; not counted in the stats.
// =====================================================================
window.WISHLIST = [
  { country: 'Iceland', countryZh: '冰岛', iso: '352', flag: '🇮🇸', lat: 64.9, lon: -18.6 },
  { city: 'Yellowstone National Park', cityZh: '黄石国家公园', country: 'United States', countryZh: '美国', iso: '840', flag: '🇺🇸', lat: 44.4280, lon: -110.5885 },
  { city: 'Hawaii', cityZh: '夏威夷', country: 'United States', countryZh: '美国', iso: '840', flag: '🇺🇸', lat: 20.25, lon: -156.33 }
];
