/* =====================================================================
 *  00a1 · 动态文案词典 A（天空氛围 / 地名 / 茶屋 / 古寺 / 长椅 / 野餐 / 印记 / 屋台）
 *  格式：D('简体中文源文', 'English', '日本語')；日本語留空 '' 表示与中文相同
 * ===================================================================== */
(function () {
  var DICT = {};
  var D = function (zh, en, ja) { DICT[zh] = [en, ja || '']; };

  // ---- 02_sky：时段 / 氛围题字 ----
  D('晴朗午后', 'Clear Afternoon', '晴朗な午後');
  D('春 · 午后', 'Spring · Afternoon', '春 · 午後');
  D('晴空樱庭', 'Sakura Garden Under Clear Skies', '晴空の桜庭');
  D('风过樱枝，落英如雪', 'Wind through the branches, petals falling like snow', '風は桜の枝を渡り、花びらは雪のように舞う');
  D('浪漫黄昏', 'Golden Dusk', 'ロマンチックな夕暮れ');
  D('暮 · 逢魔', 'Dusk · Twilight Hour', '暮 · 逢魔が時');
  D('暮色樱庭', 'Sakura Garden at Dusk', '暮色の桜庭');
  D('落日熔金，归鸟入云', 'The setting sun melts into gold; birds return to the clouds', '落日は金に溶け、帰り鳥は雲へ入る');
  D('蓝调时分', 'Blue Hour', 'ブルーアワー');
  D('宵 · 蓝调', 'Evening · Blue Hour', '宵 · ブルーアワー');
  D('蓝调樱庭', 'Sakura Garden in Blue Hour', 'ブルーアワーの桜庭');
  D('天色将暗，灯火初明', 'The sky deepens and the first lamps are lit', '空が翳り、灯りがともり始める');
  D('繁星夜晚', 'Starry Night', '満天の星夜');
  D('夜 · 星樱', 'Night · Stars and Blossoms', '夜 · 星と桜');
  D('星夜樱庭', 'Sakura Garden Under the Stars', '星夜の桜庭');
  D('月照花林，灯影浮香', 'Moonlight on blossoming woods, lantern shadows drifting with scent', '月は花の林を照らし、灯影に香りが漂う');
  D('樱吹雪', 'Blossom Blizzard', '桜吹雪');
  D('花 · 吹雪', 'Blossoms · Blizzard', '花 · 吹雪');
  D('风起花如雪，春深不知处', 'Wind rises and blossoms fall like snow; spring deepens beyond knowing', '風立てば花は雪のごとし、春の深さを知らず');
  D('初光清晨', 'First Light', '初光の朝');
  D('晨 · 初光', 'Dawn · First Light', '晨 · 初光');
  D('晨光樱庭', 'Sakura Garden at First Light', '晨光の桜庭');
  D('鸟声初起，花露未干', 'Birds begin to sing; dew still clings to the blossoms', '鳥の声が初めて響き、花の露はまだ乾かぬ');
  D('清晨', 'Early Morning', '早朝');
  D('白昼', 'Daytime', '昼');
  D('黄昏', 'Dusk', '夕暮れ');
  D('入夜', 'Nightfall', '夜');
  D('夜晚', 'Night', '夜');

  // ---- 03_terrain：屋舍名（招牌 / 地图 / 图鉴）----
  D('茶房 花筏', 'Sabō Hanaikada (Tea House)', '茶房 花筏');
  D('花筏', 'Hanaikada', '花筏');
  D('和菓子 白露', 'Wagashi Hakuro', '和菓子 白露');
  D('春灯堂 书房', 'Shuntōdō Book Room', '春灯堂 書房');
  D('春灯', 'Shuntō', '春灯');
  D('桜宿 别馆', 'Sakura-yado Annex', '桜宿 別館');
  D('一泊', 'One Night Stay', '一泊');
  D('茶室 花水木', 'Tea Room Hanamizuki', '茶室 花水木');
  D('和敬', 'Harmony & Respect', '和敬');
  D('樱居', 'Sakurai Cottage', '桜居');
  D('汐见小屋', 'Shiomi Hut', '汐見小屋');
  D('汐见', 'Shiomi', '汐見');
  D('葵屋', 'Aoi-ya', '葵屋');
  D('葵', 'Aoi', '葵');
  D('団子 月見', 'Dango Tsukimi', '団子 月見');
  D('甘味 花宴', 'Sweets Hanautage', '甘味 花宴');
  D('茶房 小春', 'Sabō Koharu', '茶房 小春');
  D('春風 別邸', 'Harukaze Annex', '春風 別邸');
  D('花霞 温泉', 'Hanakasumi Onsen', '花霞温泉');
  D('花霞', 'Hanakasumi', '花霞');
  D('夕凪 汤屋', 'Yūnagi Bathhouse', '夕凪湯屋');
  D('夕凪', 'Yūnagi', '夕凪');
  D('桜庵 別館', 'Sakura-an Annex', '桜庵 別館');
  D('甘味 朝凪', 'Sweets Asanagi', '甘味 朝凪');
  D('雑貨屋 小春屋', 'Koharu-ya General Store', '雑貨屋 小春屋');
  D('小春', 'Koharu', '小春');
  D('花隐舍', 'Hanakagesō', '花隠舎');
  D('花隐', 'Hanakage', '花隠');
  D('花屋 花霞', 'Hanakasumi Florist', '花屋 花霞');

  // ---- 05b_torii_tea：参道鸟居 / 春风茶屋 ----
  D('风铃轻响', 'The wind chime rings softly', '風鈴がかすかに鳴る');
  D('纸签随风轻曳，像是春天在低语', 'Paper fortunes sway in the breeze, as if spring were whispering', '紙のおみくじが風に揺れ、春がささやいているようだ');
  D('合掌 · 参拜鸟居', 'Pray · Bow at the Torii', '合掌 · 鳥居に参拝');
  D('参道鸟居', 'Approach Torii', '参道の鳥居');
  D('合掌祈愿', 'Join palms and make a wish', '合掌して願いを込める');
  D('风过鸟居，落樱为君让开一条花径', 'Wind passes through the torii; falling petals part to make you a path of flowers', '風が鳥居を抜け、落ちた桜があなたのために花の道を開ける');
  D('愿此春长驻', 'May this spring linger forever', 'この春がいつまでも続きますように');
  D('花影常伴君行', 'May blossom shadows walk with you always', '花の影がいつもあなたの傍らにありますように');
  D('心之所向，皆是樱色', 'Wherever the heart turns, there is the colour of sakura', '心の向かう先は、すべて桜色');
  D('轻触风铃', 'Ring the wind chime', '風鈴にそっと触れる');
  D('驻足 · 春风茶屋', 'Pause · Harukaze Teahouse', '立ち寄る · 春風茶屋');
  D('春风茶屋', 'Harukaze Teahouse', '春風茶屋');
  D('樱饼两三枚，新茶一盏，窗外春风正暖。', 'Two or three sakura-mochi, a cup of new tea, and the spring breeze warm beyond the window.', '桜餅を二、三個、新茶を一杯。窓の外の春風はちょうど暖かい。');
  D('今日抹茶，点得恰好。', "Today's matcha is whisked just right.", '今日の抹茶は、ちょうどいい点て加減。');
  D('檐下风铃，正数着来往的春风。', 'Under the eaves, the wind chime keeps count of the passing spring breeze.', '軒先の風鈴が、行き交う春風を数えている。');
  D('花见团子，还是三色的最上镜。', 'For hanami dango, the three-coloured ones always photograph best.', '花見団子はやはり三色が一番映える。');

  // ---- 05c_temple：古寺 · 樱云殿 / 梵钟 ----
  D('瞻仰 · 古寺樱云殿', 'Visit · Old Temple Ōun-den', '参拝 · 古寺 桜雲殿');
  D('古寺 · 樱云殿', 'Old Temple · Ōun-den', '古寺 · 桜雲殿');
  D('钟声未歇，庭中樱雪已落满石阶。', 'Before the bell fades, cherry snow has already covered the stone steps of the courtyard.', '鐘の余韻も消えぬうちに、庭の桜雪は石段に降り積もった。');
  D('殿前樱云低垂，像是替春天守门。', 'Before the hall the cherry clouds hang low, as if guarding spring\'s gate.', '御殿の前の桜雲は低く垂れ、春の門番を務めているようだ。');
  D('风过重檐，檐角的风铎轻轻一响。', 'Wind crosses the layered eaves; a corner wind-bell answers softly.', '風が重なる軒を渡り、軒先の風鐸がかすかに鳴る。');
  D('阶上落花无人扫，自有春风来翻书。', 'No one sweeps the fallen petals on the steps; the spring breeze turns the pages instead.', '石段の落花を掃う人はなく、春風がひとり頁をめくる。');
  D('撞响 · 古寺梵钟', 'Strike · The Temple Bell', '撞く · 古寺の梵鐘');
  D('梵钟钟楼', 'Bell Tower', '梵鐘の鐘楼');
  D('古寺梵钟', 'Old Temple Bell', '古寺の梵鐘');
  D('钟声悠悠，惊起一林春鸟', 'The bell tolls long and slow, startling a grove of spring birds', '鐘の音は悠々と響き、林の春の鳥たちを驚かせる');
  D('五重塔', 'Five-story Pagoda', '五重塔');

  // ---- 05d_places：木椅 / 站牌 ----
  D('小憩 · 木椅', 'Rest · Wooden Bench', 'ひと休み · 木のベンチ');
  D('木椅', 'Wooden Bench', '木のベンチ');
  D('小憩 · ', 'Rest · ', 'ひと休み · ');
  D('木椅已满', 'The bench is full', 'ベンチは満席');
  D('两张座位都有人了，稍等片刻再一起听风吧。', 'Both seats are taken — wait a moment and listen to the wind together.', '二つの席はどちらも埋まっています。少し待ってから一緒に風を聞きましょう。');
  D('小憩片刻', 'Take a little rest', 'しばしのひと休み');
  D('坐下听风，樱瓣落在膝头，像一封春天的信。', 'Sitting to listen to the wind, a petal lands on your knee like a letter from spring.', '座って風を聞けば、花びらが膝に舞い降りる。春からの手紙のようだ。');
  D('风很轻，时间也慢了下来。', 'The wind is gentle, and time slows down with it.', '風はとても穏やかで、時間もゆっくりになる。');
  D('溪声与鸟鸣，恰好各占一半。', 'The stream and the birdsong share the air in equal halves.', '小川のせせらぎと鳥の声、ちょうど半々に響いている。');
  D('抬手接住一瓣花，掌心便有了春天。', 'Reach out to catch a petal, and spring rests in your palm.', '手を伸ばして花びらを受け止めれば、掌に春が宿る。');
  D('小憩 · 参道木椅', 'Rest · Approach Bench', 'ひと休み · 参道のベンチ');
  D('小憩 · 花下木椅', 'Rest · Bench Beneath the Blossoms', 'ひと休み · 花の下のベンチ');
  D('小憩 · 听溪木椅', 'Rest · Stream-side Bench', 'ひと休み · せせらぎのベンチ');
  D('小憩 · 溪畔木椅', 'Rest · Riverside Bench', 'ひと休み · 渓畔のベンチ');
  D('小憩 · 望殿木椅', 'Rest · Hall-view Bench', 'ひと休み · 御殿を望むベンチ');
  D('小憩 · 古寺后庭', 'Rest · Old Temple Back Garden', 'ひと休み · 古寺の裏庭');
  D('小憩 · 候车木椅', 'Rest · Waiting Bench', 'ひと休み · 待合のベンチ');
  D('驻足 · 樱丘站牌', 'Pause · Sakuragaoka Station Sign', '立ち寄る · 桜ヶ丘の駅名標');
  D('樱丘站牌', 'Sakuragaoka Station Sign', '桜ヶ丘の駅名標');
  D('樱丘站 · 下一站春天', 'Sakuragaoka Station · Next stop, spring', '桜ヶ丘駅 · 次の駅は春');
  D('木牌上写着「桜ヶ丘」，风替每一位旅人翻好了时刻表。', 'The wooden sign reads "Sakuragaoka"; the wind has turned the timetable for every traveller.', '木の札には「桜ヶ丘」とある。風が旅人ごとに時刻表をめくってくれた。');
  D('开往春天的慢车，永远还有一班。', 'For the slow train bound for spring, there is always one more service.', '春へ向かう鈍行は、いつでも次の一本がある。');
  D('站牌边的花槽里，春天正在检票。', 'In the flower box by the sign, spring is checking tickets.', '駅名標のそばの花壇で、春が改札をしている。');
  D('从这里出发，每一站都开满樱花。', 'Depart from here, and every stop blooms with sakura.', 'ここから出発すれば、どの駅にも桜が満開だ。');

  // ---- 05e_town：町街店铺招牌 ----
  D('花見茶寮', 'Hanami Tea Lounge', '花見茶寮');
  D('甘味処 桜庵', 'Sakura-an Sweets', '甘味処 桜庵');
  D('花見堂', 'Hanamidō', '花見堂');
  D('和菓子 春霞', 'Wagashi Harugasumi', '和菓子 春霞');
  D('団子 三色', 'Three-colour Dango', '団子 三色');
  D('桜宿', 'Sakura-yado', '桜宿');
  D('茶房 花霞', 'Sabō Hanakasumi', '茶房 花霞');
  D('春風旅館', 'Harukaze Inn', '春風旅館');
  D('甘味 花月', 'Sweets Kagetsu', '甘味 花月');
  D('和菓子 松風', 'Wagashi Matsukaze', '和菓子 松風');

  // ---- 05f_picnic：朱红和伞 / 花下茶席 ----
  D('朱红和伞', 'Vermilion Wagasa Umbrella', '朱色の和傘');
  D('轻轻一转，伞面的春色便旋成了小小旋风。', 'One gentle twirl, and the spring colours on the umbrella spin into a little whirlwind.', 'そっと回せば、傘の春色が小さなつむじ風に変わる。');
  D('伞下藏着一小片不下雨的春天。', 'Beneath the umbrella hides a little patch of spring where it never rains.', '傘の下には、雨の降らない小さな春が隠れている。');
  D('转呀转，把落花都转成了舞。', 'Round and round, till the fallen petals turn into dancers.', 'くるりくるり、落ちた花もみんな踊りに変わる。');
  D('和伞「朱鹭」，据说能借来三月的风。', 'The wagasa named "Toki" is said to borrow the wind of March.', '和傘「朱鷺」は、三月の風を借りてこられるという。');
  D('轻旋 · 朱红和伞', 'Twirl · Vermilion Umbrella', 'くるり · 朱色の和傘');
  D('野餐 · 花下茶席', 'Picnic · Tea Seat Beneath the Blossoms', 'ピクニック · 花の下の茶席');
  D('野餐垫已满', 'The picnic mat is full', 'ピクニックマットは満席');
  D('四张坐垫都坐了人，先等一等再入席吧。', 'All four cushions are taken — wait a little before joining the feast.', '四つの座布団はすべて埋まっています。少し待ってから席に着きましょう。');
  D('花下茶席', 'Tea Seat Beneath the Blossoms', '花の下の茶席');
  D('新茶尚温，团子三色，樱饼两枚——春天刚好够分。', 'New tea still warm, dango in three colours, two sakura-mochi — spring is portioned just right.', '新茶はまだ温かく、団子は三色、桜餅は二つ——春はちょうど分け合える。');
  D('茶香混着花香，是樱之庭限定的味道。', 'Tea scent mingling with blossoms — a flavour found only in Sakura Garden.', '茶の香りと花の香りが混ざり合う、桜の庭だけの味。');
  D('三色团子要一口一串，才不算辜负春天。', 'Three-colour dango should be eaten a skewer at a time, or you are not doing spring justice.', '三色団子は一串ずつぱくりと食べてこそ、春に応えるというもの。');
  D('把盏听风，连时间都放轻了脚步。', 'Cup in hand, listening to the wind — even time softens its step.', '盃を傾けて風を聞けば、時間さえ足音を潜める。');

  // ---- 05g_sigils：五枚印记 ----
  D('花影之印', 'Sigil of Blossom Shadows', '花影の刻印');
  D('古樱树下，第一瓣落花认出了你。', 'Beneath the old cherry tree, the first falling petal recognised you.', '古桜の木の下、最初の花びらがあなたを見分けた。');
  D('风铃之印', 'Sigil of the Wind Chime', '風鈴の刻印');
  D('风', 'Wind', '風');
  D('茶屋檐角的风铃，把春风折成了一封信。', 'The wind chime on the teahouse eaves folded the spring breeze into a letter.', '茶屋の軒先の風鈴が、春風を一通の手紙に折りたたんだ。');
  D('朱桥之印', 'Sigil of the Vermilion Bridge', '朱橋の刻印');
  D('桥', 'Bridge', '橋');
  D('朱桥倒影之下，溪水替你藏好了一枚春天。', 'Beneath the bridge\'s reflection, the stream kept a piece of spring safe for you.', '朱橋の影の下、小川があなたのために春をひとつしまってくれた。');
  D('钟声之印', 'Sigil of the Temple Bell', '鐘の音の刻印');
  D('钟', 'Bell', '鐘');
  D('梵钟余音绕梁，落进钟楼背后的花影里。', 'The bell\'s long echo circled the beams and settled among the blossom shadows behind the tower.', '梵鐘の余韻は梁を巡り、鐘楼の背後の花影へと落ちていった。');
  D('云顶之印', 'Sigil of the Cloud Summit', '雲頂の刻印');
  D('云', 'Cloud', '雲');
  D('古寺后庭，云影与落花一同停在你掌心。', 'In the temple\'s back garden, cloud shadows and fallen petals came to rest in your palm.', '古寺の裏庭で、雲の影と落花がそろってあなたの掌に止まった。');
  D('拾取 · ', 'Collect · ', '手に取る · ');

  // ---- 05h_buildings / 05l_towns ----
  D('樱花村 · 南町', 'Sakura Village · Minamimachi', '桜花村 · 南町');
  D('樱花村', 'Sakura Village', '桜花村');
  D('樱云殿钟声与茶屋风铃相伴的小村。参道穿过朱桥，北岸是春风茶屋与古寺，古寺四周如今是一片热闹的寺町：手水舍、绘马挂所、おみくじ、社务所、稻荷小社与千本鸟居，还有邮便局、花屋 花霞 与温室、花隐舍、见晴台（正对面的山腰上就是樱丘站，凭栏能望见慢车进出站）、野点茶席、水车小屋、舟小屋与樱丘站；南门连着町街与南町新街；茶房花筏、和菓子白露、春灯堂、桜宿别馆、茶室花水木、小春屋、花隐舍、村西外缘的「花霞 温泉」（从参道中段向西拐进「汤之小道」，石板路一直通到门前）与町屋「夕凪 汤屋」八处屋舍可推门入内，开灯、拉帘、小坐、泡汤、添置家具皆宜。樱子、海拉与葵住在村里，会在参道、溪畔、町街、寺町与屋舍间自由漫步。',
    'A small village where the bell of Ōun-den keeps company with the teahouse wind chime. The approach crosses the Vermilion Bridge; on the north bank stand Harukaze Teahouse and the old temple, and around the temple a lively district has grown: the chōzuya, the ema rack, omikuji, the shamusho, the Inari Shrine and Senbon Torii, plus the post office, Hanakasumi Florist and its greenhouse, Hanakagesō, the Miharashidai overlook (Sakuragaoka Station sits on the hillside right across from it, and the slow train can be watched pulling in from the railing), the nodate tea seats, the watermill hut, the boathouse and Sakuragaoka Station. The South Gate links Machi Street and Minamimachi New Street. Eight buildings open to a push — Sabō Hanaikada, Wagashi Hakuro, Shuntōdō, Sakura-yado Annex, Tea Room Hanamizuki, Koharu-ya, Hanakagesō, and on the village\'s western edge Hanakasumi Onsen (turn west from the middle of the approach into Yu-no-Komichi, and the stone path leads to its door) and the townhouse Yūnagi Bathhouse — for lights, curtains, a seat, a soak or new furniture. Sakurako, Haira and Aoi live in the village and wander freely along the approach, by the stream, and through Machi Street, the temple district and the houses.',
    '桜雲殿の鐘の音と茶屋の風鈴が寄り添う小さな村。参道は朱橋を渡り、北岸には春風茶屋と古寺があります。古寺の周りには今、賑やかな寺町が広がっています：手水舎、絵馬掛所、おみくじ、社務所、稲荷小社と千本鳥居、さらに郵便局、花屋 花霞と温室、花隠舎、見晴台（真向かいの山腹が桜ヶ丘駅で、柵に凭れると鈍行の入出駅が見えます）、野点茶席、水車小屋、舟小屋、桜ヶ丘駅。南門は町通りと南町新街につながっています。茶房 花筏、和菓子 白露、春灯堂、桜宿 別館、茶室 花水木、小春屋、花隠舎、村の西の外れの「花霞温泉」（参道の中ほどから西へ「湯の小道」へ折れ、石畳がそのまま玄関まで続きます）、そして町屋「夕凪湯屋」の八棟は引き戸を開けて入れ、灯りをつけ、カーテンを引き、腰掛け、湯に浸かり、家具をしつらえることができます。桜子、海拉、葵の三人は村に暮らし、参道や渓畔、町通り、寺町、家々の間を自由に歩き回っています。');

  // ---- 05m_map：地图标注（画布文字经 I18N.t 翻译）----
  D('朱桥', 'Vermilion Bridge', '朱橋');
  D('参道', 'Approach', '参道');
  D('汤之小道', 'Yu-no-Komichi', '湯の小道');
  D('南町新街', 'Minamimachi New Street', '南町新街');
  D('夜祭屋台 · 朝市', 'Night Stalls · Morning Market', '夜祭屋台 · 朝市');
  D('町街朝市', 'Machi Street Morning Market', '町通り朝市');
  D('南门', 'South Gate', '南門');
  D('村界木栅', 'Village Fence', '村境の木柵');
  D('手水舍 · 绘马', 'Chōzuya · Ema', '手水舎 · 絵馬');
  D('社务所', 'Shamusho', '社務所');
  D('稻荷小社', 'Inari Shrine', '稲荷小社');
  D('千本鸟居', 'Senbon Torii', '千本鳥居');
  D('邮便局', 'Post Office', '郵便局');
  D('温室', 'Greenhouse', '温室');
  D('见晴台', 'Miharashidai Overlook', '見晴台');
  D('野点茶席', 'Nodate Tea Seats', '野点茶席');
  D('水车小屋', 'Watermill Hut', '水車小屋');
  D('舟小屋', 'Boathouse', '舟小屋');
  D('樱丘站', 'Sakuragaoka Station', '桜ヶ丘駅');
  D('小春屋', 'Koharu-ya', '小春屋');
  D('祭囃子太鼓台', 'Festival Drum Tower', '祭囃子太鼓台');
  D('当前位置', 'You Are Here', '現在地');
  D('樱花村 · 四时皆春', 'Sakura Village · Spring in Every Season', '桜花村 · 四季いつも春');
  D(' · 室内', ' · Indoors', ' · 屋内');
  D('稻荷小社 · 千本鸟居', 'Inari Shrine · Senbon Torii', '稲荷小社 · 千本鳥居');
  D('花屋 花霞 · 温室', 'Hanakasumi Florist · Greenhouse', '花屋 花霞 · 温室');
  D('舟小屋 · 栈桥', 'Boathouse · Pier', '舟小屋 · 桟橋');
  D('溪畔钓台', 'Riverside Fishing Dock', '渓畔の釣り台');
  D('参道北段', 'Upper Approach', '参道北段');
  D('町街 · 朝市', 'Machi Street · Morning Market', '町通り · 朝市');
  D('町街', 'Machi Street', '町通り');
  D('南町新街 · 夜祭屋台', 'Minamimachi New Street · Night Stalls', '南町新街 · 夜祭屋台');
  D('南町新街 · 朝市', 'Minamimachi New Street · Morning Market', '南町新街 · 朝市');
  D('南口', 'South Entrance', '南口');
  D('村外草坡', 'Meadows Beyond the Village', '村外の草の丘');
  D('当前位置 · ', 'You Are Here · ', '現在地 · ');
  D('建筑 ', 'Buildings ', '建物 ');
  D(' 处', ' spots', ' か所');

  // ---- 05n_festival：夜祭屋台 / 朝市 ----
  D('夜祭', 'Night Festival', '夜祭');
  D('夜祭屋台', 'Night Festival Stalls', '夜祭屋台');
  D('朝市', 'Morning Market', '朝市');
  D('月见团子', 'Moon-viewing Dango', '月見団子');
  D('三色 · 现串', 'Three colours · freshly skewered', '三色 · 実演串刺し');
  D('团子', 'Dango', '団子');
  D('买一串 · 三色团子', 'Buy a skewer · Three-colour Dango', '一串買う · 三色団子');
  D('月见团子 · 三色团子', 'Moon-viewing Dango · Three-colour Dango', '月見団子 · 三色団子');
  D('小糸递来一串还冒着热气的三色团子：樱饼粉、黄豆粉白、抹茶绿，甜咸的酱汁在舌尖慢慢化开。', 'Koito hands you a steaming skewer of three-colour dango: sakura pink, soybean-flour white and matcha green, with a sweet-savoury glaze melting slowly on your tongue.', '小糸が湯気の立つ三色団子を一串差し出した：桜餅色の桃、きな粉の白、抹茶の緑。甘辛いたれが舌の上でゆっくり溶けていく。');
  D('炭火烤串', 'Charcoal Skewers', '炭火串焼き');
  D('酱烧 · 盐烧', 'Glazed · Salt-grilled', 'たれ焼き · 塩焼き');
  D('烤串', 'Skewers', '串焼き');
  D('买两串 · 炭火烤串', 'Buy two skewers · Charcoal Skewers', '二串買う · 炭火串焼き');
  D('炭火烤串 · 酱烧与盐烧', 'Charcoal Skewers · Glazed and Salt-grilled', '炭火串焼き · たれ焼きと塩焼き');
  D('阿炭从炭炉上夹起两串滋滋作响的烤串，酱香混着炭火气扑面而来——趁热咬下去，肉汁在嘴里炸开。', 'A-Tan lifts two sizzling skewers from the charcoal: the aroma of glaze and charcoal rushes at you — bite while hot and the juices burst in your mouth.', '阿炭が炭火から二本の串焼きを引き上げる。たれの香ばしさと炭の匂いが顔いっぱいに広がり、熱いうちに齧れば肉汁が口の中で弾ける。');
  D('捞金鱼', 'Goldfish Scooping', '金魚すくい');
  D('一网一百钱', 'One net, one hundred coins', '一網百銭');
  D('金鱼', 'Goldfish', '金魚');
  D('捞一网 · 金鱼', 'Scoop a net · Goldfish', '一網すくう · 金魚');
  D('捞金鱼 · 纸网一沉', 'Goldfish Scooping · The paper net dips', '金魚すくい · 紙の網が沈む');
  D('阿鲤把纸网递到你手里：看准那条红白琉金——纸网轻轻一沉，水花溅起，它摇着尾巴落进了你的小木盆！', 'A-Koi puts a paper net in your hand: you eye the red-and-white ryukin — the net dips gently, a splash rises, and it flicks its tail into your little wooden bowl!', '阿鯉が紙のポイを手渡してくれた：紅白の琉金を狙い定め——ポイがそっと沈み、水しぶきが上がって、尾を振りながら小さな木の器へ飛び込んだ！');
  D('百面屋', 'Hyakumen-ya (Hundred Masks)', '百面屋');
  D('狐面 · 花面', 'Fox masks · Flower masks', '狐面 · 花面');
  D('面具', 'Masks', 'お面');
  D('挑一副 · 面具', 'Pick a mask', '一枚選ぶ · お面');
  D('百面屋 · 白狐面具', 'Hyakumen-ya · White Fox Mask', '百面屋 · 白狐面');
  D('小面替你系好面具的细绳：白狐的眼角往上挑着，映着灯笼的光。今晚走在祭典街上，你也成了画里的人。', 'Komen ties the mask\'s cord for you: the white fox\'s eyes tilt upward, catching the lantern light. Walking the festival street tonight, you are part of the picture too.', '小面がお面の紐を結んでくれた：白狐の目尻は吊り上がり、提灯の灯りを映している。今夜の祭りの通りを歩けば、あなたも一幅の絵の中の人だ。');
  D('朝市 · 花枝', 'Morning Market · Squid', '朝市 · 烏賊');
  D('朝市花枝', 'Morning Market Squid', '朝市の烏賊');
  D('现烤乌贼', 'Fresh-grilled squid', '焼きたて烏賊');
  D('花枝', 'Squid', '烏賊');
  D('买一串 · 现烤花枝', 'Buy a skewer · Fresh-grilled Squid', '一串買う · 焼きたて烏賊');
  D('朝市花枝 · 现烤一串', 'Morning Market Squid · Grilled to order', '朝市の烏賊 · 焼きたて一串');
  D('阿汐从冰上夹起一只花枝，刷上酱油撒上七味粉，在炭火上翻了两圈——咬下去弹牙又多汁，带着清晨的鲜。', 'A-Shio picks a squid off the ice, brushes it with soy and dusts it with shichimi, turning it twice over the coals — springy and juicy, with the freshness of early morning.', '阿汐が氷の上から烏賊を一匹つまみ上げ、醤油を塗って七味を振り、炭火の上で二度返す——噛めば弾力があり汁気たっぷり、朝いちばんの鮮度。');
  D('朝市 · 团子', 'Morning Market · Dango', '朝市 · 団子');
  D('朝市团子', 'Morning Market Dango', '朝市の団子');
  D('红豆 · 芝麻', 'Red bean · Sesame', '小豆 · 胡麻');
  D('买一串 · 朝市团子', 'Buy a skewer · Morning Market Dango', '一串買う · 朝市の団子');
  D('朝市团子 · 刚出蒸笼', 'Morning Market Dango · Straight from the steamer', '朝市の団子 · 蒸したて');
  D('小穗掀开蒸笼，白蒙蒙的热气扑了满脸：红豆、芝麻、抹茶各一颗，软软糯糯，是清晨最踏实的甜。', 'Koho lifts the steamer lid and a cloud of steam rushes at you: one red bean, one sesame, one matcha — soft and chewy, the most comforting sweetness of the morning.', '小穂が蒸籠の蓋を開けると、白い湯気が顔いっぱいに立ちのぼった：小豆、胡麻、抹茶がそれぞれ一粒。やわらかくもちもちで、朝いちばんの素直な甘さ。');
  D('朝市 · 时蔬', 'Morning Market · Vegetables', '朝市 · 野菜');
  D('朝市时蔬', 'Morning Market Vegetables', '朝市の野菜');
  D('朝摘新鲜', 'Picked fresh this morning', '朝摘み新鮮');
  D('时蔬', 'Vegetables', '野菜');
  D('买一篮 · 朝摘时蔬', 'Buy a basket · Morning-picked Vegetables', '一籠買う · 朝摘み野菜');
  D('朝市时蔬 · 一篮新鲜', 'Morning Market Vegetables · A basket of freshness', '朝市の野菜 · 一籠の新鮮');
  D('阿菜往竹篮里装了番茄、黄瓜和胡萝卜，叶子上还挂着露水：「回去炒一盘，甜得很！」', 'A-Na packs tomatoes, cucumbers and carrots into a bamboo basket, dew still on the leaves: "Stir-fry them at home — they\'re so sweet!"', '阿菜が竹籠にトマトときゅうり、人参を入れてくれた。葉にはまだ露が光る：「帰って炒めたら、甘くておいしいよ！」');
  D('入夜 18:00–22:00 南町新街亮起夜祭屋台，清晨 6:00–9:00 摆出朝市，每晚 20:00 还有烟花。', 'From 18:00–22:00 the night-festival stalls light up on Minamimachi New Street; from 6:00–9:00 the morning market sets out; and fireworks bloom every night at 20:00.', '18:00–22:00 は南町新街に夜祭屋台が灯り、朝 6:00–9:00 は朝市が並び、毎晩 20:00 には花火も上がります。');
  D('樱钱不够', 'Not enough Sakura Coins', '桜コインが足りません');
  D('」要 ', '" costs ', '」は ');
  D(' 樱钱。拾些花瓣、去社务所拝领御朱印、拍照或在溪畔钓台垂钓都能赚到。', ' Sakura Coins. Gather petals, receive a goshuin seal at the shamusho, take photos or fish at the riverside dock to earn more.', ' 桜コイン。花びらを拾う、社務所で御朱印をいただく、写真を撮る、渓畔の釣り台で釣る、などで貯まります。');
  D('三色团子', 'Three-colour Dango', '三色団子');
  D('烤花枝', 'Grilled Squid', '焼き烏賊');
  D('白狐面具', 'White Fox Mask', '白狐面');
  D('花面', 'Flower Mask', '花面');
  D('鬼面', 'Oni Mask', '鬼面');
  D('樱面', 'Sakura Mask', '桜面');
  D('红琉金', 'Red Ryukin', '紅琉金');
  D('墨金鱼', 'Ink Goldfish', '墨金魚');
  D('橙丹顶', 'Orange Tanchō', '橙丹頂');
  D('白樱锦', 'White Sakura-nishiki', '白桜錦');
  D('（樱钱 -', '(Sakura Coins -', '（桜コイン -');
  D('祭典夜 · 烟花大会', 'Festival Night · Grand Fireworks', '祭典の夜 · 花火大会');
  D('周五、周末与祭典日的 20:00，南町新街的夜空会绽开一整场烟花——抬头往南边看！', 'At 20:00 on Fridays, weekends and festival days, a full fireworks display bursts over Minamimachi New Street — look up to the south!', '金曜・週末・祭典日の 20:00、南町新街の夜空いっぱいに花火が咲き誇ります——南の空を見上げて！');
  D('夜祭 · 烟花', 'Night Festival · Fireworks', '夜祭 · 花火');
  D('每晚 20:00，南町新街的夜空都会放一场烟花。周五、周六、周日与祭典日还有更盛大的烟花大会。', 'Every night at 20:00 fireworks bloom over Minamimachi New Street. On Fridays, Saturdays, Sundays and festival days there is a grander display.', '毎晩 20:00、南町新街の夜空に花火が上がります。金・土・日と祭典日には、さらに盛大な花火大会があります。');
  D('夜祭屋台 · 开张了', 'Night Festival Stalls · Now Open', '夜祭屋台 · 開店');
  D('南町新街的四间屋台亮起了灯笼：团子、烤串、捞金鱼、面具，营业到 22:00。', 'Four stalls on Minamimachi New Street have lit their lanterns: dango, skewers, goldfish scooping and masks, open until 22:00.', '南町新街の四つの屋台に提灯が灯りました：団子、串焼き、金魚すくい、お面。22:00 まで営業します。');
  D('朝市 · 开张了', 'Morning Market · Now Open', '朝市 · 開店');
  D('清晨的朝市摆出来了：花枝、团子、时蔬，营业到 9:00。', 'The morning market is laid out: squid, dango and fresh vegetables, open until 9:00.', '朝の朝市が並びました：烏賊、団子、野菜。9:00 まで営業します。');
  D('夜祭屋台 · 收摊了', 'Night Festival Stalls · Closed', '夜祭屋台 · 店じまい');
  D('灯笼一盏盏熄了，屋台只剩木棚架。明晚 18:00 再开。', 'The lanterns have gone out one by one, leaving only wooden frames. Back tomorrow at 18:00.', '提灯が一つまた一つと消え、屋台は木の骨組みだけになりました。また明日の 18:00 に。');
  D('朝市 · 收摊了', 'Morning Market · Closed', '朝市 · 店じまい');
  D('货筐都收起来了，只剩棚架立在街边。明早 6:00 再来。', 'The baskets are packed away and only the frames stand by the street. Back tomorrow at 6:00.', '籠はすっかり片付けられ、通りの脇には骨組みだけが立っています。また明朝 6:00 に。');

  window.I18N_DICT_SRC = Object.assign(window.I18N_DICT_SRC || {}, DICT);
})();
