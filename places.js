// 已经建好模型的地点。以后做好新模型，在这里加一项即可。
// links 是这座城市下面的分支：t 名称，k 类别（见 BRANCH，按那里的顺序排），d 一句说明，u 网址（网址后面的 #名字 会直接落到城市里的那座建筑），at 是微缩场景里标签的位置，没有就不标
// 国家由 COUNTRY 按城市名查，新的城市名要加进去，导览按国家、城市、项目三级排
// dir：地球上引线先往哪边拉（右为正，下为正），挡住别的标签时会自动换方向
window.PLACES=[
 {id:'lecco',name:'Lecco',kind:'住过',lat:45.856,lon:9.393,mini:'lecco',dir:[1,-1],links:[
  {t:'Lecco 全城',k:'城市模型',u:'lecco/',at:[-.12,1.2,.02]},
  {t:'毕设小木屋',k:'设计项目',d:'高校长，Piani d’Erna 山上的 7 栋小屋',u:'lecco/#cabins',at:[.62,.52,-.25]},
  {t:'Lecco 小屋',k:'小屋',u:'lecco-room/',at:[.5,.74,.42]}]},
 {id:'casa',name:'Bosisio Parini',kind:'设计作品',lat:45.8025,lon:9.2868,mini:'casa',dir:[-1,1],az:-.62,links:[
  {t:'Casa Francesco',k:'设计项目',d:'高校长、廖教授、罗局长，湖边老楼改造和湖滨公园',u:'casa/',at:[.2,.68,-.1]}]},
 {id:'milan',name:'Milan',kind:'住过',lat:45.4642,lon:9.1919,mini:'milan',dir:[-1,-1],links:[
  {t:'Milan 全城',k:'城市模型',u:'milan/',at:[-.08,.92,-.1]},
  {t:'Milan 小屋',k:'小屋',u:'milan-room/',at:[.55,.6,.42]},
  {t:'小菇亭子',k:'设计项目',d:'罗先生、袁女士、高校长等',u:'milan/#mushroom',at:[.255,.24,.1]},
  {t:'其他设计项目',k:'设计项目',d:'待补充',wait:1}]},
 {id:'beijing',name:'北京',kind:'住过',lat:39.9,lon:116.4,mini:'beijing',dir:[1,-1],old:['daxing'],links:[
  {t:'北京全市',k:'城市模型',u:'beijing/',at:[-.1,.64,-.1]},
  {t:'大兴区',k:'城市模型',u:'daxing/',at:[.02,.24,.68]},
  {t:'北京小屋',k:'小屋',d:'大葫芦、龟背竹和靠墙的书桌',u:'beijing-room/'},
  {t:'北京办公室',k:'办公室',d:'旧木屋顶的办公室',u:'office/'}]},
 {id:'xian',name:'西安',kind:'城市模型',lat:34.26,lon:108.94,mini:'xian',dir:[-1,-1],links:[
  {t:'西安全市',k:'城市模型',u:'xian/',at:[0,.62,-.15]}]},
 // az：飞近时的朝向。香港从九龙隔着维港看港岛
 {id:'hongkong',name:'香港',kind:'城市模型',lat:22.2935,lon:114.1694,mini:'hongkong',dir:[1,1],az:Math.PI+.3,links:[
  {t:'香港全城',k:'城市模型',u:'hongkong/',at:[.02,.86,.42]},
  {t:'海角潮音',k:'设计项目',d:'廖先生，鲤鱼门石矿场的螺旋灯塔',u:'hongkong/#tidal',at:[.71,.36,-.44]},
  {t:'不知道哪个bro的room',k:'小屋',d:'廖先生设计的小房间，有飘窗和铁窗花',u:'bro-room/'},
  {t:'汇丰总行大厦',k:'精修建筑',u:'hongkong/#hsbc'},
  {t:'李兆基建筑学大楼',k:'精修建筑',d:'香港中文大学',u:'hongkong/#cuhkarch'},
  {t:'兰芳园',k:'精修建筑',d:'中环总店',u:'hongkong/#lfy'}]},
 // 旅行记录：没有城市模型，点开看照片。照片放 trips/<id>/，n.jpg 是大图，ns.jpg 是缩略图。at 是地点，day 是日期；只能推测的写明“推测”
 {id:'rome',name:'Rome',kind:'去过',lat:41.9,lon:12.5,dir:[-1,1],note:'2024年4月去过，照片暂不公开'},
 // 设计作品：不是用户去过的地方，单独一类
 {id:'kiln',name:'Sicily',kind:'设计作品',lat:36.7125,lon:14.7576,mini:'kiln',dir:[1,1],links:[
  {t:'砖窑温室',k:'设计项目',d:'罗局长，海边老砖窑改成的大棚',u:'kiln/',at:[.12,.98,-.12]}]},
 // 去过、模型以后再做（用户 2026-12-30 给的名单）。todo：还没有模型；ask：位置没确认，标签和卡片上会写明
 {id:'como',name:'Como',kind:'去过',lat:45.8081,lon:9.0852,dir:[-1, 0.15],todo:1},
 {id:'florence',name:'Florence',kind:'去过',lat:43.7696,lon:11.2558,dir:[1, 1],todo:1},
 {id:'venice',name:'Venice',kind:'去过',lat:45.4408,lon:12.3155,dir:[1, -1],todo:1},
 {id:'favara',name:'Favara',kind:'去过',lat:37.3186,lon:13.6631,dir:[-1, 1],todo:1},
 {id:'piacenza',name:'Piacenza',kind:'去过',lat:45.0526,lon:9.693,dir:[1, 1],todo:1,links:[
  // 用户说这里有设计项目，资料之后补；wait 是还打不开的占位
  {t:'设计项目',k:'设计项目',d:'待补充',wait:1}]},
 {id:'devero',name:'Alpe Devero',kind:'去过',lat:46.3172,lon:8.2606,dir:[-1, -1],todo:1},
 {id:'basel',name:'Basel',kind:'去过',lat:47.5596,lon:7.5886,dir:[-1, -1],todo:1},
 {id:'zurich',name:'Zurich',kind:'去过',lat:47.3769,lon:8.5417,dir:[1, -1],todo:1},
 {id:'luzern',name:'Luzern',kind:'去过',lat:47.0502,lon:8.3093,dir:[-1, 0.15],todo:1},
 {id:'locarno',name:'Locarno',kind:'去过',lat:46.1709,lon:8.7995,dir:[-1, 0.15],todo:1},
 {id:'lugano',name:'Lugano',kind:'去过',lat:46.0037,lon:8.9511,dir:[1, -1],todo:1},
 {id:'berlin',name:'Berlin',kind:'去过',lat:52.52,lon:13.405,dir:[1, -1],todo:1},
 {id:'budapest',name:'Budapest',kind:'去过',lat:47.4979,lon:19.0402,dir:[1, -1],todo:1},
 {id:'greece',name:'希腊',kind:'去过',lat:39.07,lon:22.95,dir:[1, 1],todo:1,ask:'位置是大概的，具体哪座城市或岛待确认'},
 // 用户去过（2026-12-31），照片之后上传
 {id:'vitra',name:'Weil am Rhein',kind:'去过',lat:47.6025,lon:7.6185,dir:[-1,-1],links:[
  {t:'Vitra Campus',k:'园区',d:'建筑大师们设计的家具园区',u:'vitra/'}]},
 {id:'bellagio',name:'Bellagio',kind:'去过',lat:45.9878,lon:9.262,dir:[1,-1],todo:1},
 {id:'helsinki',name:'Helsinki',kind:'去过',lat:60.1699,lon:24.9384,dir:[1,-1],todo:1},
 {id:'amsterdam',name:'Amsterdam',kind:'去过',lat:52.3676,lon:4.9041,dir:[-1,-1],todo:1},
 // 用户只说这里有设计项目，没说去过
 {id:'istanbul',name:'Istanbul',kind:'设计作品',lat:41.0082,lon:28.9784,dir:[1,1],links:[
  {t:'设计项目',k:'设计项目',d:'待补充',wait:1}]}
];
// 国外城市一律用英文名（用户 2026-12-30），中国城市和国家名用中文。中文名只用来查找和输入
window.EN=Object.fromEntries(`莱科:Lecco 米兰:Milan 罗马:Rome 西西里:Sicily 佛罗伦萨:Florence 威尼斯:Venice 都灵:Turin 博洛尼亚:Bologna 那不勒斯:Naples 热那亚:Genoa 比萨:Pisa 维罗纳:Verona 科莫:Como 贝加莫:Bergamo 法瓦拉:Favara 皮亚琴察:Piacenza 贝拉焦:Bellagio 东京:Tokyo 大阪:Osaka 京都:Kyoto 札幌:Sapporo 首尔:Seoul 釜山:Busan 曼谷:Bangkok 清迈:Chiang_Mai 普吉:Phuket 新加坡:Singapore 吉隆坡:Kuala_Lumpur 巴厘岛:Bali 雅加达:Jakarta 河内:Hanoi 胡志明市:Ho_Chi_Minh_City 马尼拉:Manila 新德里:New_Delhi 孟买:Mumbai 迪拜:Dubai 伊斯坦布尔:Istanbul 开罗:Cairo 内罗毕:Nairobi 开普敦:Cape_Town 莫斯科:Moscow 圣彼得堡:Saint_Petersburg 伦敦:London 曼彻斯特:Manchester 爱丁堡:Edinburgh 剑桥:Cambridge 牛津:Oxford 都柏林:Dublin 巴黎:Paris 里昂:Lyon 尼斯:Nice 苏黎世:Zurich 日内瓦:Geneva 卢加诺:Lugano 巴塞尔:Basel 卢塞恩:Luzern 洛迦诺:Locarno 柏林:Berlin 慕尼黑:Munich 法兰克福:Frankfurt 汉堡:Hamburg 科隆:Cologne 阿姆斯特丹:Amsterdam 代尔夫特:Delft 布鲁塞尔:Brussels 巴塞罗那:Barcelona 马德里:Madrid 里斯本:Lisbon 维也纳:Vienna 布拉格:Prague 布达佩斯:Budapest 华沙:Warsaw 雅典:Athens 哥本哈根:Copenhagen 斯德哥尔摩:Stockholm 奥斯陆:Oslo 赫尔辛基:Helsinki 雷克雅未克:Reykjavik 纽约:New_York 波士顿:Boston 华盛顿:Washington 费城:Philadelphia 芝加哥:Chicago 洛杉矶:Los_Angeles 旧金山:San_Francisco 西雅图:Seattle 拉斯维加斯:Las_Vegas 休斯敦:Houston 迈阿密:Miami 檀香山:Honolulu 多伦多:Toronto 温哥华:Vancouver 蒙特利尔:Montreal 墨西哥城:Mexico_City 里约热内卢:Rio_de_Janeiro 圣保罗:Sao_Paulo 布宜诺斯艾利斯:Buenos_Aires 悉尼:Sydney 墨尔本:Melbourne 布里斯班:Brisbane 珀斯:Perth 奥克兰:Auckland 皇后镇:Queenstown`.split(' ').map(s=>{const[a,b]=s.split(':');return[a,b.replaceAll('_',' ')]}));
window.KINDS={去过:'#a9c6b0',上学:'#bcb3d2',留学:'#a6c3d4',住过:'#dfac9e',城市模型:'#e2c88e',设计作品:'#b9b5aa'};
// 分支的类别和颜色，按这个顺序排
window.BRANCH={城市模型:'#e2c88e',设计项目:'#9cc9ab',园区:'#a9bfd8',小屋:'#dfac9e',办公室:'#c9b79a',精修建筑:'#bcb3d2',旅行照片:'#a6c3d4'};
// 国家和下面的城市。导览里国家的先后按 PLACES 里出现的先后
window.COUNTRY=(m=>s=>m[s]||m[Object.keys(EN).find(k=>EN[k]==s)]||'其他')(Object.fromEntries(`意大利:莱科 Bosisio_Parini 米兰 罗马 西西里 佛罗伦萨 威尼斯 都灵 博洛尼亚 那不勒斯 热那亚 比萨 维罗纳 科莫 贝加莫 法瓦拉 皮亚琴察 Alpe_Devero 贝拉焦
中国:北京 上海 广州 深圳 成都 重庆 杭州 南京 苏州 武汉 西安 天津 青岛 济南 大连 沈阳 长春 哈尔滨 石家庄 太原 郑州 合肥 南昌 长沙 福州 厦门 南宁 桂林 昆明 大理 丽江 贵阳 海口 三亚 兰州 西宁 银川 呼和浩特 乌鲁木齐 拉萨 宁波 无锡 香港 澳门 台北
日本:东京 大阪 京都 札幌
韩国:首尔 釜山
泰国:曼谷 清迈 普吉
新加坡:新加坡
马来西亚:吉隆坡
印度尼西亚:巴厘岛 雅加达
越南:河内 胡志明市
菲律宾:马尼拉
印度:新德里 孟买
阿联酋:迪拜
土耳其:伊斯坦布尔
埃及:开罗
肯尼亚:内罗毕
南非:开普敦
俄罗斯:莫斯科 圣彼得堡
英国:伦敦 曼彻斯特 爱丁堡 剑桥 牛津
爱尔兰:都柏林
法国:巴黎 里昂 尼斯
瑞士:苏黎世 日内瓦 卢加诺 巴塞尔 卢塞恩 洛迦诺
德国:柏林 慕尼黑 法兰克福 汉堡 科隆 Weil_am_Rhein
荷兰:阿姆斯特丹 代尔夫特
比利时:布鲁塞尔
西班牙:巴塞罗那 马德里
葡萄牙:里斯本
奥地利:维也纳
捷克:布拉格
匈牙利:布达佩斯
波兰:华沙
希腊:雅典 希腊
丹麦:哥本哈根
瑞典:斯德哥尔摩
挪威:奥斯陆
芬兰:赫尔辛基
冰岛:雷克雅未克
美国:纽约 波士顿 华盛顿 费城 芝加哥 洛杉矶 旧金山 西雅图 拉斯维加斯 休斯敦 迈阿密 檀香山
加拿大:多伦多 温哥华 蒙特利尔
墨西哥:墨西哥城
巴西:里约热内卢 圣保罗
阿根廷:布宜诺斯艾利斯
澳大利亚:悉尼 墨尔本 布里斯班 珀斯
新西兰:奥克兰 皇后镇`.split('\n').flatMap(l=>{const[c,t]=l.split(':');return t.split(' ').map(n=>[n.replaceAll('_',' '),c])})));
// 可以直接按名字添加的城市：名称 纬度 经度
window.CITIES=`北京 39.9 116.4,上海 31.23 121.47,广州 23.13 113.26,深圳 22.54 114.06,成都 30.57 104.07,重庆 29.56 106.55,杭州 30.27 120.16,南京 32.06 118.8,苏州 31.3 120.59,武汉 30.59 114.31,西安 34.34 108.94,天津 39.08 117.2,青岛 36.07 120.38,济南 36.65 117.12,大连 38.91 121.61,沈阳 41.8 123.43,长春 43.82 125.32,哈尔滨 45.8 126.53,石家庄 38.04 114.51,太原 37.87 112.55,郑州 34.75 113.63,合肥 31.82 117.23,南昌 28.68 115.86,长沙 28.23 112.94,福州 26.07 119.3,厦门 24.48 118.09,南宁 22.82 108.37,桂林 25.27 110.29,昆明 25.04 102.71,大理 25.61 100.27,丽江 26.86 100.23,贵阳 26.65 106.63,海口 20.04 110.34,三亚 18.25 109.51,兰州 36.06 103.83,西宁 36.62 101.78,银川 38.49 106.23,呼和浩特 40.84 111.75,乌鲁木齐 43.83 87.62,拉萨 29.65 91.14,宁波 29.87 121.55,无锡 31.49 120.31,香港 22.32 114.17,澳门 22.2 113.54,台北 25.03 121.57,东京 35.68 139.69,大阪 34.69 135.5,京都 35.01 135.77,札幌 43.06 141.35,首尔 37.57 126.98,釜山 35.18 129.08,曼谷 13.76 100.5,清迈 18.79 98.98,普吉 7.88 98.39,新加坡 1.35 103.82,吉隆坡 3.14 101.69,巴厘岛 -8.41 115.19,雅加达 -6.21 106.85,河内 21.03 105.85,胡志明市 10.82 106.63,马尼拉 14.6 120.98,新德里 28.61 77.21,孟买 19.08 72.88,迪拜 25.2 55.27,伊斯坦布尔 41.01 28.98,开罗 30.04 31.24,内罗毕 -1.29 36.82,开普敦 -33.92 18.42,莫斯科 55.76 37.62,圣彼得堡 59.93 30.34,伦敦 51.51 -.13,曼彻斯特 53.48 -2.24,爱丁堡 55.95 -3.19,剑桥 52.21 .12,牛津 51.75 -1.26,都柏林 53.35 -6.26,巴黎 48.86 2.35,里昂 45.76 4.84,尼斯 43.71 7.26,米兰 45.46 9.19,罗马 41.9 12.5,佛罗伦萨 43.77 11.26,威尼斯 45.44 12.32,都灵 45.07 7.69,博洛尼亚 44.49 11.34,那不勒斯 40.85 14.27,热那亚 44.41 8.93,比萨 43.72 10.4,维罗纳 45.44 10.99,科莫 45.81 9.09,贝加莫 45.7 9.67,苏黎世 47.38 8.54,日内瓦 46.2 6.14,卢加诺 46 8.95,柏林 52.52 13.4,慕尼黑 48.14 11.58,法兰克福 50.11 8.68,汉堡 53.55 9.99,科隆 50.94 6.96,阿姆斯特丹 52.37 4.9,代尔夫特 52.01 4.36,布鲁塞尔 50.85 4.35,巴塞罗那 41.39 2.17,马德里 40.42 -3.7,里斯本 38.72 -9.14,维也纳 48.21 16.37,布拉格 50.08 14.44,布达佩斯 47.5 19.04,华沙 52.23 21.01,雅典 37.98 23.73,哥本哈根 55.68 12.57,斯德哥尔摩 59.33 18.07,奥斯陆 59.91 10.75,赫尔辛基 60.17 24.94,雷克雅未克 64.15 -21.94,纽约 40.71 -74.01,波士顿 42.36 -71.06,华盛顿 38.91 -77.04,费城 39.95 -75.17,芝加哥 41.88 -87.63,洛杉矶 34.05 -118.24,旧金山 37.77 -122.42,西雅图 47.61 -122.33,拉斯维加斯 36.17 -115.14,休斯敦 29.76 -95.37,迈阿密 25.76 -80.19,檀香山 21.31 -157.86,多伦多 43.65 -79.38,温哥华 49.28 -123.12,蒙特利尔 45.5 -73.57,墨西哥城 19.43 -99.13,里约热内卢 -22.91 -43.17,圣保罗 -23.55 -46.63,布宜诺斯艾利斯 -34.6 -58.38,悉尼 -33.87 151.21,墨尔本 -37.81 144.96,布里斯班 -27.47 153.03,珀斯 -31.95 115.86,奥克兰 -36.85 174.76,皇后镇 -45.03 168.66`.split(',').map(s=>{const[n,a,b]=s.trim().split(' ');return{name:EN[n]||n,cn:n,lat:+a,lon:+b}});

// 各模型首屏要用的数据，点开城市时先取
window.PRE={"lecco/": ["../lib/three.min.eb8549.js", "cls0.webp", "land0.webp", "terrain.bin"], "milan/": ["../lib/three.min.eb8549.js", "cls0.webp", "land0.webp", "terrain.bin"], "beijing/": ["../lib/three.min.ac4679.js", "base.bin", "far.bin", "kit.bin", "lines.bin", "mask.webp", "over0.webp"], "xian/": ["../lib/three.min.ac4679.js", "base.bin", "far.bin", "kit.bin", "lines.bin", "mask.webp", "over0.webp"], "hongkong/": ["../lib/three.min.ac4679.js", "base.bin", "far.bin", "kit.bin", "lines.bin", "mask.webp", "over0.webp"], "kiln/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin", "site.bin"], "casa/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin", "site.bin"], "lecco-room/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "flat.bin", "kit.bin"], "milan-room/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "rooms/flat/kit.bin", "rooms/sofa/kit.bin"], "office/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin"], "bro-room/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin"], "beijing-room/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin"], "vitra/": ["../lib/three.core.min.js", "../lib/three.module.min.js", "kit.bin", "site.bin"]};
