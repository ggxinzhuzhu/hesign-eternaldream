// 西安。at：对应 landmarks.json 里地点名称的开头，介绍也取自那里。h：标记离地高度（米）
{const WALL='https://www.wanderinchina.com/zh/destinations/xian/city-wall/',PAG='https://www.wanderinchina.com/zh/destinations/xian/giant-wild-goose-pagoda/',ZGL='https://i.ifeng.com/c/8x6fauBi0Wm',BMY='https://www.bmy.com.cn/jingtai/bmyweb/ticketing.html';
window.CITY={id:'xian',zh:'西安',en:'Xi’an',
land:[
{n:'钟楼',en:'Bell Tower',at:'钟楼',img:'zhonglou',ic:'tower',h:42,tip:'2026 年 10 月 11 日起每天 8:30 到 18:00 开放，17:30 停止检票。',url:ZGL},
{n:'鼓楼',en:'Drum Tower',at:'鼓楼',img:'gulou',ic:'tower',h:40,tip:'2026 年 10 月 11 日起每天 8:30 到 18:00 开放，17:30 停止检票。',url:ZGL},
{n:'城墙·永宁门',en:'City Wall, South Gate',at:'城墙·永宁门',img:'yongning',ic:'land',h:38,tip:'城墙上可以租自行车，绕一圈 13.74 公里，约 1.5 到 2 小时。南门 3 月至 10 月开到 22:00，11 月至次年 2 月到 20:00。',url:WALL},
{n:'大雁塔',en:'Giant Wild Goose Pagoda',at:'大雁塔',img:'dayanta',ic:'tower',h:72,tip:'进大慈恩寺要买门票，登塔票进寺后在塔下另买。北广场的音乐喷泉免费，冬季停演。',url:PAG},
{n:'小雁塔',en:'Small Wild Goose Pagoda',at:'小雁塔',img:'xiaoyanta',ic:'tower',h:50,tip:'小雁塔在西安博物院里。博物院平时周二闭馆，旺季可能取消闭馆，去之前先看公告。',url:'https://cbgc.scol.com.cn/news/6224283'},
{n:'大唐不夜城',en:'Grand Tang Mall',at:'大唐不夜城',img:'buyecheng',ic:'shop',h:40},
{n:'陕西历史博物馆',en:'Shaanxi History Museum',at:'陕西历史博物馆',img:'shanli',ic:'museum',h:36,tip:'要在馆方微信公众号预约，提前 5 天、每天 17:00 放票。平时周一闭馆，带身份证原件。',url:'https://travel.sina.cn/2026-06-27/detail-iniewhan4496529.d.html'},
{n:'大唐芙蓉园',en:'Tang Paradise',at:'大唐芙蓉园',img:'furong',ic:'park',h:48,tip:'紫云楼三楼晚上有《鼓》演出，19:00 开始，约 50 分钟，另外收费。',url:'https://www.dahepiao.com/lvyounews1/20250912529905.html'},
{n:'大明宫·丹凤门',en:'Daming Palace',at:'大明宫·丹凤门',img:'danfeng',ic:'land',h:45},
{n:'秦始皇兵马俑',en:'Terracotta Army',at:'秦始皇兵马俑',img:'bingmayong',ic:'museum',h:34,tip:'必须提前网上实名订票。11 月 16 日至 3 月 15 日 16:30 停止检票，其余时间 17:00。同一张票当天可以坐免费摆渡车去丽山园。',url:BMY},
{n:'华清宫与骊山',en:'Huaqing Palace',at:'华清宫与骊山',img:'huaqing',ic:'hill',h:40,tip:'上骊山可以坐索道，有门票和索道的联票。',url:'https://www.dahepiao.com/lvyounews1/20250626518372.html'},
{n:'长安塔·世博园',en:'Chang’an Tower',at:'长安塔·世博园',img:'changanta',ic:'park',h:105,tip:'公园免费。进长安塔要提前预约，17:00 停止入场。',url:'https://chinatripedia.com/?p=3564'},
{n:'西安奥体中心',en:'Olympic Sports Center',at:'西安奥体中心',img:'aoti',ic:'ball',h:70},
{n:'高新 CBD',en:'Hi-tech Zone CBD',at:'高新 CBD',img:'gaoxin',ic:'tower',h:360}],
routes:[
{n:'第一次来西安',d:'从钟楼出发，看老城和城墙，最后到小雁塔。',stops:[{n:'钟楼'},{n:'鼓楼'},{n:'回民街',at:'回民街',ic:'food'},{n:'西安碑林博物馆',at:'西安碑林博物馆',ic:'museum'},{n:'城墙·永宁门'},{n:'小雁塔'}]},
{n:'唐长安的一天',d:'上午看唐代宫殿遗址和博物馆，傍晚到大唐不夜城看灯。',stops:[{n:'大明宫·丹凤门'},{n:'陕西历史博物馆'},{n:'大雁塔'},{n:'大唐芙蓉园'},{n:'曲江池',at:'曲江池',ic:'water'},{n:'大唐不夜城'}]},
{n:'临潼看秦陵',d:'城东的一整天。先看兵马俑，再去秦始皇陵和华清宫。',stops:[{n:'秦始皇兵马俑'},{n:'秦始皇陵',at:'秦始皇陵',ic:'hill'},{n:'华清宫与骊山'}]},
{n:'新西安',d:'看近些年建起来的车站、场馆和高楼。',stops:[{n:'西安北站',at:'西安北站',ic:'train'},{n:'西安奥体中心'},{n:'长安塔·世博园'},{n:'高新 CBD'}]}],
nofav:'收藏里没有找到西安的地点。'}}
