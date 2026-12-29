// 北京。at：对应 landmarks.json 里地标名称的开头。h：标记离地高度（米）。开放时间查证于 2026-12-28，来源为北京市政府网站
{
const G='https://english.beijing.gov.cn/',AXIS=G+'specials/strollthroughbeijing/ajourneyalongthecentralaxis/202611/t20261109_4938467.html',YHY=G+'specials/strollthroughbeijing/imperialgardens/202611/t20261109_4938611.html';
window.CITY={id:'beijing',zh:'北京',en:'Beijing',nofav:'收藏里还没有北京的地点。可以在下面添加。',
land:[
{n:'天安门',en:'Tiananmen',at:'天安门',img:'tiananmen',ic:'land',h:45,tip:'进天安门广场要提前 1 到 7 天实名预约，按预约的时段和安检口进入。',url:'https://tamgw.beijing.gov.cn/zhengwugongkai/tzgg/202609/t20260924_4880476.html'},
{n:'故宫',en:'Forbidden City',at:'故宫',img:'gugong',ic:'land',h:48,tip:'不卖当天票，要在官方小程序或网站提前买。8:30 开门，最晚入场旺季 16:10、淡季 15:30。周一闭馆，法定节假日除外。',url:G+'travellinginbeijing/museums/202603/t20260320_4562527.html'},
{n:'天坛',en:'Temple of Heaven',at:'天坛',img:'tiantan',ic:'land',h:50,tip:'祈年殿等景点 8:00 开放，旺季到 18:00、淡季到 17:00。周一不开，法定节假日除外。',url:AXIS},
{n:'正阳门（前门）',en:'Zhengyangmen',at:'正阳门（前门）',img:'qianmen',ic:'tower',h:55,zh:'明清北京内城的正南门，俗称前门。它在中轴线上，北面是天安门广场，南面是箭楼和前门大街。',et:'The main south gate of the old Inner City, on the Central Axis between Tiananmen Square and Qianmen Street.',tip:'城楼和箭楼要分别在线预约，每天 17:00 放出第 7 天的名额，现场不能约。',url:'https://news.bjd.com.cn/2026/07/30/11893425.shtml'},
{n:'鼓楼',en:'Drum Tower',at:'鼓楼',img:'gulou',ic:'tower',h:60,zh:'古代北京的报时中心，和北面的钟楼前后相望，是中轴线的北端。四周是成片的胡同。',et:'With the Bell Tower behind it, the Drum Tower kept time for the old city and marks the north end of the Central Axis.'},
{n:'北海白塔',en:'White Pagoda, Beihai Park',at:'北海白塔',img:'baita',ic:'park',h:50,zh:'清顺治八年（1651 年）建的藏式佛塔，立在北海的琼华岛上。北海公园是保存至今的古代皇家园林。',et:'A Tibetan-style pagoda built in 1651 on Jade Flower Island in Beihai, a former imperial garden.',tip:'公园 11 月到 3 月 6:30 到 20:00，19:30 停止入园；4 月到 10 月 6:00 到 21:00，20:30 停止入园。',url:G+'travellinginbeijing/parks/202603/t20260320_4562533.html'},
{n:'颐和园',en:'Summer Palace',at:'颐和园',img:'yiheyuan',ic:'park',h:60,tip:'佛香阁 11 月到 3 月 8:30 到 17:00，4 月到 10 月 8:00 到 18:00，闭馆前半小时停止入场。周一不开，法定节假日除外；园子本身每天开放。',url:YHY},
{n:'国家大剧院',en:'National Centre for the Performing Arts',at:'国家大剧院',img:'ncpa',ic:'museum',h:62,zh:'2007 年启用，法国建筑师保罗·安德鲁设计。椭球形的钛板和玻璃外壳立在水面中央，从水下长廊进入。',et:'Opened in 2007 and designed by Paul Andreu: a titanium-and-glass shell in a lake, entered through an underwater passage.'},
{n:'中信大厦',en:'CITIC Tower',at:'国贸 CBD',img:'citic',ic:'tower',h:545},
{n:'央视总部大楼',en:'CCTV Headquarters',at:'央视总部大楼',img:'cctv',ic:'tower',h:250,zh:'高 234 米，由大都会建筑事务所（OMA）设计。两座倾斜的塔楼在顶部和底部相连，围成一个扭转的环。',et:'A 234-metre continuous loop by OMA: two leaning towers joined at the top and at the base.'},
{n:'鸟巢',en:'National Stadium',at:'鸟巢',img:'nest',ic:'ball',h:85},
{n:'水立方',en:'Water Cube',at:'水立方',img:'cube',ic:'water',h:45,zh:'国家游泳中心。外墙由气泡一样的膜结构拼成，2008 年奥运会比游泳，2022 年冬奥会改成“冰立方”比冰壶。',et:'The National Aquatics Centre, clad in bubble-like membrane cushions. Swimming in 2008, curling in 2022.'},
{n:'望京 SOHO',en:'Wangjing SOHO',at:'望京 SOHO',img:'wangjing',ic:'tower',h:215,zh:'扎哈·哈迪德建筑事务所设计的三座流线形塔楼，最高约 200 米，从机场进城的路上就能看见。',et:'Three curving towers by Zaha Hadid Architects, up to about 200 metres tall, seen on the way in from the airport.'},
{n:'中央电视塔',en:'Central TV Tower',at:'中央电视塔',img:'tvtower',ic:'tower',h:415,zh:'含天线高 405 米，在西三环边，紧邻玉渊潭公园。塔上有露天观景台。',et:'405 metres tall including its mast, beside Yuyuantan Park on the west Third Ring Road, with an open-air deck.'},
{n:'首钢大跳台',en:'Big Air Shougang',at:'首钢大跳台',img:'bigair',ic:'hill',h:75},
{n:'北京大兴国际机场',en:'Daxing International Airport',at:'北京大兴国际机场',img:'daxing',ic:'plane',h:70},
{n:'八达岭长城',en:'Great Wall at Badaling',at:'八达岭长城',img:'badaling',ic:'hill',h:25,tip:'4 月到 10 月 6:30 到 16:30，11 月到 3 月 7:30 到 16:00。不用预约，可以现场买票。',url:G+'travellinginbeijing/attractions/202603/t20260320_4562521.html'},
{n:'慕田峪长城',en:'Great Wall at Mutianyu',at:'慕田峪长城',img:'mutianyu',ic:'hill',h:25,tip:'3 月 16 日到 11 月 15 日 7:30 到 18:00，其余时间 8:00 到 17:30。不用预约，可以现场买票。',url:G+'specials/ticketing/attractions/202407/t20240717_3751593.html'}],
routes:[
{n:'中轴线一路向北',d:'从天坛走到钟鼓楼，把老北京的骨架看一遍。避开周一。',stops:[{n:'天坛'},{n:'正阳门（前门）'},{n:'天安门'},{n:'故宫'},{n:'景山',at:'景山',ic:'park',zh:'故宫北门对面的小山。登上山顶的万春亭，能俯瞰整座故宫和中轴线。',et:'The hill behind the Forbidden City. Its summit pavilion looks down over the whole palace.',tip:'11 月到 3 月 6:30 到 20:00，4 月到 10 月 6:00 到 21:00，闭园前半小时停止入园。',url:G+'specials/strollthroughbeijing/imperialgardens/202611/t20261109_4938709.html'},{n:'鼓楼'}]},
{n:'皇家园林',d:'从城里的北海出发，一直看到西山脚下。',stops:[{n:'北海白塔'},{n:'圆明园',at:'圆明园',ic:'park',zh:'清代皇家园林，1860 年被英法联军焚毁，现在是遗址公园。',et:'An imperial garden burned by Anglo-French troops in 1860, now a park of ruins.'},{n:'颐和园'},{n:'香山',at:'香山',ic:'hill',zh:'北京西郊的皇家园林，秋天看红叶的名山。',et:'A former imperial park in the Western Hills, known for its red autumn leaves.'}]},
{n:'新北京的建筑',d:'从大剧院一路看到冬奥跳台，适合打车或坐地铁分段走。',stops:[{n:'国家大剧院'},{n:'中信大厦'},{n:'央视总部大楼'},{n:'望京 SOHO'},{n:'鸟巢'},{n:'水立方'},{n:'中央电视塔'},{n:'首钢大跳台'}]},
{n:'四段长城',d:'几段长城相隔很远，实际去玩一天选一段就好，这里可以一口气看完。',stops:[{n:'居庸关',at:'居庸关',ic:'tower',zh:'昌平区。两山夹着的关城，是从北京往西北去的要道。',et:'Changping District. A fortified pass between two mountains on the road northwest.'},{n:'八达岭长城'},{n:'慕田峪长城'},{n:'司马台长城',at:'司马台长城',ic:'hill'}]}]};
}
