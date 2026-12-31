// 米兰。at：对应 nav.json 里机位名称的开头；没有机位的写 ll:[纬度,经度]。h：标记离地高度（米）
window.CITY={id:'milan',zh:'米兰',en:'Milano',
land:[
{n:'米兰大教堂',en:'Duomo di Milano',at:'米兰大教堂',img:'duomo',ic:'land',h:112,tip:'屋顶露台可以走楼梯（250 多级）或坐电梯上去，下来只有楼梯。下雨、结冰或大风时可能关闭。',url:'https://www.milanofree.it/milano/turismo/terrazze-duomo-di-milano-prezzi-orari-ascensore-o-scale-e-prenotazioni.html'},
{n:'埃马努埃莱二世长廊',en:'Galleria Vittorio Emanuele II',at:'埃马努埃莱二世长廊',img:'galleria',ic:'shop',h:50},
{n:'斯卡拉歌剧院',en:'Teatro alla Scala',at:'斯卡拉歌剧院',img:'scala',ic:'land',h:45},
{n:'斯福尔扎城堡',en:'Castello Sforzesco',at:'斯福尔扎城堡',img:'castello',ic:'tower',h:75},
{n:'感恩圣母堂',en:'Santa Maria delle Grazie',at:'感恩圣母堂',img:'grazie',ic:'land',h:45,tip:'看《最后的晚餐》必须提前订票，周一闭馆。',url:'https://cultura.gov.it/luogo/museo-del-cenacolo-vinciano'},
{n:'米兰中央车站',en:'Milano Centrale',at:'米兰中央车站',img:'centrale',ic:'train',h:55},
{n:'垂直森林',en:'Bosco Verticale',at:'垂直森林',img:'bosco',ic:'park',h:122},
{n:'小菇亭子',en:'Mushroom Pavilion',ll:[45.48418596,9.19234190],img:'mushroom',ic:'park',h:7,r:19,
zh:'罗先生、袁女士、高校长等设计。形状来自蘑菇：35 道木肋排成菌盖，中间的地板拱起来，就是一条弯弯的长椅。屋面折片夏天合拢挡太阳，冬天打开透光。',
et:'A timber pavilion by Mr Luo, Ms Yuan, Principal Gao and others. Thirty-five ribs form a mushroom cap; the floor rises into a winding bench, and the folded roof panels close in summer and open in winter.'},
{n:'裕信塔',en:'Torre UniCredit',at:'盖·奥伦蒂广场',img:'unicredit',ic:'tower',h:235},
{n:'维拉斯卡塔楼',en:'Torre Velasca',at:'维拉斯卡塔楼',img:'velasca',ic:'tower',h:110},
{n:'CityLife 三塔',en:'CityLife',at:'CityLife',img:'citylife',ic:'tower',h:212},
{n:'圣西罗球场',en:'Stadio Giuseppe Meazza',at:'圣西罗球场',img:'sansiro',ic:'ball',h:75},
{n:'普拉达基金会',en:'Fondazione Prada',at:'普拉达基金会',img:'prada',ic:'museum',h:65}],
routes:[
{n:'第一次来米兰',d:'老城的经典走法，从大教堂一直走到和平门。',stops:[{n:'米兰大教堂'},{n:'埃马努埃莱二世长廊'},{n:'斯卡拉歌剧院'},{n:'布雷拉美术馆',at:'布雷拉宫',ic:'museum',tip:'周二到周日 8:30 到 19:15，最晚 18:00 入场，周一闭馆。馆里有曼特尼亚、拉斐尔和海耶兹的名作。',url:'https://www.milanofree.it/milano/turismo/brera-milano-quartiere-mercatino-e-pinacoteca-2026.html'},{n:'斯福尔扎城堡'},{n:'森皮奥内公园',at:'森皮奥内公园',ic:'park'},{n:'和平门',at:'和平门',ic:'land'}]},
{n:'从达·芬奇到运河',d:'先看《最后的晚餐》，再经过几座老教堂走到运河边吃晚饭。',stops:[{n:'感恩圣母堂'},{n:'圣安布罗焦教堂',at:'圣安布罗焦教堂',ic:'land'},{n:'圣洛伦佐教堂与古罗马柱',at:'圣洛伦佐教堂',ic:'land'},{n:'达尔塞纳码头',at:'达尔塞纳',ic:'water'},{n:'大运河',at:'大运河',ic:'water',tip:'每月最后一个周日，运河两岸有古董市集，一般 8:30 到 18:30。',url:'https://www.milanofree.it/milano/eventi/mercatone-dellantiquariato-sui-navigli-calendario-2026-orari-e-come-arrivare.html'}]},
{n:'新米兰的高楼',d:'从中央车站走到新门区，最后去 CityLife。',stops:[{n:'米兰中央车站'},{n:'皮雷利大厦',at:'皮雷利大厦',ic:'tower'},{n:'裕信塔'},{n:'树木图书馆公园',at:'树木图书馆公园',ic:'park'},{n:'小菇亭子'},{n:'垂直森林'},{n:'CityLife 三塔'}]}]};
// 城市名换成英文；zh 后面留空格，因为会接“城市手册”
EN.deep(CITY);CITY.zh='Milan ';
