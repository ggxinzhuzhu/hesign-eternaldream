// 莱科。at：对应 nav.json 里机位名称的开头；没有机位的写 ll:[纬度,经度]。h：标记离地高度（米）
window.CITY={id:'lecco',zh:'莱科',en:'Lecco',
land:[
{n:'圣尼科洛教堂',en:'Basilica di San Nicolò',at:'圣尼科洛教堂',img:'nicolo',ic:'land',h:100},
{n:'九月二十日广场',en:'Piazza XX Settembre',at:'九月二十日广场',img:'xx',ic:'tower',h:35},
{n:'曼佐尼故居',en:'Villa Manzoni',at:'曼佐尼故居',img:'manzoni',ic:'museum',h:30},
{n:'莱科湖滨',en:'Lungolago di Lecco',at:'莱科湖滨',img:'lungolago',ic:'water',h:20},
{n:'阿佐内·维斯孔蒂桥',en:'Ponte Azzone Visconti',at:'阿佐内·维斯孔蒂桥',img:'ponte',ic:'water',h:22},
{n:'佩斯卡雷尼科',en:'Pescarenico',at:'佩斯卡雷尼科',img:'pescarenico',ic:'land',h:30},
{n:'米兰理工莱科校区',en:'Politecnico di Milano',at:'米兰理工莱科校区',img:'polimi',ic:'book',h:35},
{n:'马尔格拉泰湖滨',en:'Lungolago di Malgrate',at:'马尔格拉泰湖滨',img:'malgrate',ic:'water',h:20},
{n:'埃尔纳高原',en:'Piani d’Erna',at:'埃尔纳高原',img:'erna',ic:'hill',h:40,tip:'缆车的运行时间随季节和天气变化，中午一般停一小时，12 月 25 日停运。出发前请再查当天时间。',url:'https://pianidibobbio.com/en/price-times/piani-derna'},
{n:'毕业设计小木屋',en:'Erna Cabins',at:'毕业设计小木屋',img:'cabins',ic:'hill',h:36},
{n:'雷塞戈内山',en:'Monte Resegone',at:'雷塞戈内山',img:'resegone',ic:'hill',h:60}],
routes:[
{n:'《约婚夫妇》的莱科',d:'曼佐尼小说里的地方，从他家的别墅走到湖边渔村和山脚。',stops:[{n:'曼佐尼故居'},{n:'佩斯卡雷尼科'},{n:'阿夸泰',at:'阿夸泰',ic:'land',zh:'传说中女主角露琪亚的家之一，现在是一家小酒馆。圣乔治教堂据说是阿邦迪奥神父原本要为两人主婚的地方。',et:'Home to one of Lucia’s two supposed houses, now an osteria, and to the church of San Giorgio.',tip:'小说没有写明确切地点，这些都是后人的推测。',url:'https://www.italia.it/it/lombardia/cosa-fare/cosa-vedere-a-lecco-i-luoghi-dei-promessi-sposi'},{n:'奥拉泰',at:'奥拉泰',ic:'land',zh:'另一处传说中的露琪亚家，不开放参观。圣维塔莱与瓦莱里亚教堂被认为是两人最后成婚的地方。',et:'The second supposed house of Lucia, not open to visitors, and the church where the couple are said to have finally married.',url:'https://www.italia.it/it/lombardia/cosa-fare/cosa-vedere-a-lecco-i-luoghi-dei-promessi-sposi',tip:'房子只能在外面看。'},{n:'因诺米纳托城堡',at:'因诺米纳托城堡',ic:'tower'}]},
{n:'湖边散步',d:'从老城广场走到湖边，过桥到对岸回看莱科。',stops:[{n:'九月二十日广场'},{n:'圣尼科洛教堂'},{n:'莱科湖滨',tip:'从切尔梅纳蒂广场走到圣斯特凡诺，傍晚看日落最好。',url:'https://www.italia.it/it/lombardia/cosa-fare/cosa-vedere-a-lecco-i-luoghi-dei-promessi-sposi'},{n:'肯尼迪桥',at:'肯尼迪桥',ic:'water'},{n:'马尔格拉泰湖滨'},{n:'阿佐内·维斯孔蒂桥'}]},
{n:'上山看湖',d:'坐缆车上埃尔纳高原，再认一认城市四周的山。',stops:[{n:'埃尔纳高原'},{n:'雷塞戈内山'},{n:'圣马蒂诺山',at:'圣马蒂诺山',ic:'hill'},{n:'巴罗山',at:'巴罗山',ic:'hill'}]}]};
// 城市名换成英文；zh 后面留空格，因为会接“城市手册”
EN.deep(CITY);CITY.zh='Lecco ';
