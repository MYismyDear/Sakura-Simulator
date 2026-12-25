/* =====================================================================
 *  00a0 · 界面文案（静态模板 data-i18n 键）—— 简体中文为模板原文
 *  格式：key: [English, 日本語]；繁體中文由 tools 里的 OpenCC 脚本生成到 00b_i18n_tw.js
 * ===================================================================== */
(function () {
  var UI = {};
  var D = function (k, en, ja) { UI[k] = [en, ja]; };

  D('doc.title', 'Sakura Garden · SAKURA SIMULATOR', '桜の庭 · SAKURA SIMULATOR');
  D('a11y.scene', 'Sakura Garden 3D scene', '桜の庭 3Dシーン');
  D('a11y.map', 'Sakura Village map', '桜花村の地図');

  // ---- 载入 / 品牌 ----
  D('brand.title', 'Sakura Garden', '桜の庭');
  D('brand.tag', 'Spring Reverie', '春の幻想');
  D('loader.foot', 'Welcome to the garden of spring', '春の庭へ、ようこそ');

  // ---- 顶栏按钮 ----
  D('btn.book', 'Compendium', '風物図鑑');
  D('btn.book.t', 'Compendium (K)', '風物図鑑 (K)');
  D('btn.map', 'Village Map', '村の地図');
  D('btn.map.t', 'Village Map (M)', '村の地図 (M)');
  D('btn.audio', 'Ambient Sound', '環境音');
  D('btn.audio.t', 'Ambient Sound (B)', '環境音 (B)');
  D('btn.photo', 'Photo Mode', '撮影モード');
  D('btn.photo.t', 'Photo Mode (P)', '撮影モード (P)');
  D('btn.zen', 'Zen Viewing', '静心観賞');
  D('btn.zen.t', 'Zen Viewing (N)', '静心観賞 (N)');
  D('btn.hide', 'Hide UI', 'UIを隠す');
  D('btn.hide.t', 'Hide UI (H)', 'UIを隠す (H)');
  D('btn.help', 'How to Play', '操作ガイド');
  D('btn.help.t', 'How to Play', '操作ガイド');
  D('lang.label', 'Language', '言語');

  // ---- HUD ----
  D('hud.petals', 'Petals Collected', '集めた花びら');
  D('hud.coins', 'Sakura Coins', '桜コイン');
  D('hud.coinmark', 'Teramachi Tsūhō', '寺町通宝');
  D('hud.sigils', 'Sakura Sigils', '桜の刻印');

  // ---- 提示条 ----
  D('hints.move', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Walk', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> 散策');
  D('hints.look', '<i class="hint-dot"></i>Move mouse to look', '<i class="hint-dot"></i>マウスで見回す');
  D('hints.crouch', '<kbd>C</kbd> Crouch', '<kbd>C</kbd> しゃがむ');
  D('hints.prone', '<kbd>V</kbd> Prone', '<kbd>V</kbd> 伏せる');
  D('hints.interact', '<kbd>E</kbd> Interact', '<kbd>E</kbd> 調べる');
  D('hints.book', '<kbd>K</kbd> Compendium', '<kbd>K</kbd> 風物図鑑');
  D('hints.map', '<kbd>M</kbd> Map', '<kbd>M</kbd> 地図');
  D('hints.zen', '<kbd>N</kbd> Zen', '<kbd>N</kbd> 静心');
  D('weatherdock.label', 'Time & Weather', '時刻と天気');
  D('audiotip', 'Tap the screen to wake the wind and the stream', '画面に触れて、風と小川の音を呼び覚ます');

  // ---- 静心 ----
  D('zen.return', 'Press any key · Return to the garden', '任意のキーで · 庭へ戻る');

  // ---- 摄影 ----
  D('photo.brand', 'Photo Mode', '撮影モード');
  D('photo.prev', '‹ Filter', '‹ フィルター');
  D('photo.next', 'Filter ›', 'フィルター ›');
  D('photo.shoot', 'Save Photo', '写真を保存');
  D('photo.exit', 'Exit', '終了');
  D('photo.help', 'Drag to look · WASD to move · Q / E up & down · Scroll to zoom · Z / X switch filter · Enter to shoot · H hide UI', 'ドラッグで見回す · WASD で移動 · Q / E で昇降 · ホイールでズーム · Z / X でフィルター · Enter で撮影 · H でUI非表示');

  // ---- 触屏 ----
  D('touch.interact', 'Interact', '調べる');

  // ---- 帮助面板 ----
  D('help.close', 'Close', '閉じる');
  D('help.title', "A Wanderer's Guide to the Garden", '庭園散策ガイド');
  D('help.move.t', 'Walking', '散策');
  D('help.move', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / arrow keys · hold <kbd>Shift</kbd> to jog', '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / 矢印キー · <kbd>Shift</kbd> 長押しで小走り');
  D('help.stance.t', 'Crouch / Prone', 'しゃがみ / 伏せ');
  D('help.stance', '<kbd>C</kbd> to crouch and sneak, <kbd>V</kbd> to drop prone; press again to stand back up (press <kbd>V</kbd> while crouching to go prone, <kbd>C</kbd> while prone to crouch). You can still move while crouched or prone — just slower, and you can\'t run. Prone brings your eye level down to the grass and the eaves for a closer look at the scenery', '<kbd>C</kbd> でしゃがみ足音を潜め、<kbd>V</kbd> で伏せ姿勢。もう一度押すと立ち上がります（しゃがみ中に <kbd>V</kbd> で伏せ、伏せ中に <kbd>C</kbd> でしゃがみ）。しゃがみ・伏せのままでも移動できますが、足取りは遅く走れません。伏せると視点が地面近くまで下がり、草むらや軒下の景色を間近で眺められます');
  D('help.look.t', 'Looking Around', '見回す');
  D('help.look', 'Click an empty spot, then move the mouse to look around (<kbd>Esc</kbd> releases the cursor) · or click and drag · scroll to zoom', '何もない場所をクリックしてからマウスを動かすと見回せます（<kbd>Esc</kbd> でカーソル解放）· ドラッグでも可 · ホイールでズーム');
  D('help.lang.t', 'Language', '言語');
  D('help.lang', 'Use the globe button at the top right to switch between <b>English</b> (default) / <b>日本語</b> / <b>繁體中文</b> / <b>简体中文</b>. Interface text changes instantly and your choice is saved in this browser', '右上の地球ボタンで <b>English</b>（既定）/ <b>日本語</b> / <b>繁體中文</b> / <b>简体中文</b> をいつでも切り替えられます。表示はすぐに切り替わり、選択はこのブラウザに保存されます');
  D('help.coins.t', 'Sakura Coins & Compendium', '桜コインと風物図鑑');
  D('help.coins', 'The <kbd>Sakura Coins</kbd> (Teramachi Tsūhō) at the top left are the village currency: earn them by gathering petals, praying at the old temple and Inari shrine, receiving a <kbd>goshuin</kbd> seal at the shamusho (once a day), drawing an omikuji (instant fortune), fishing at the riverside dock and completing photo requests. Press <kbd>K</kbd> or tap the book button to open the <kbd>Compendium</kbd>: five volumes — Goshuin, Fish, Specialties, Masks and Photo Requests — and everything you collect is recorded there. Progress is saved automatically in this browser', '左上の<kbd>桜コイン</kbd>（寺町通宝）は村の通貨です。花びらを拾う、古寺や稲荷小社に参拝する、社務所で<kbd>御朱印</kbd>をいただく（一日一度）、おみくじを引く（その場で運勢）、渓畔の釣り台で釣る、撮影依頼を達成する、などで貯まります。<kbd>K</kbd> または上部の本ボタンで<kbd>風物図鑑</kbd>を開けます：御朱印・魚・名物・面・撮影依頼の五冊で、集めた風物はすべて記録されます。進行状況はこのブラウザに自動保存されます');
  D('help.fish.t', 'Riverside Fishing (rod in the scene)', '渓畔の釣り（その場で竿を手に）');
  D('help.fish', 'At the <kbd>riverside fishing dock</kbd> upstream on the north bank of the Vermilion Bridge: step onto the wooden deck and press <kbd>E</kbd> to pick up the rod — you will see the bamboo rod, line and red-and-white float in view. Press <kbd>E</kbd> or <kbd>Space</kbd> to cast toward the water. When the float starts to nibble, hold steady; the instant it <kbd>plunges under</kbd>, press <kbd>E</kbd> / <kbd>Space</kbd> again to strike: the fish is yanked out on the hook (species and size at a glance), traded for Sakura Coins on the spot and recorded in the <kbd>Compendium</kbd>. Press <kbd>Esc</kbd> or leave the dock to put the rod away. There are no pop-up minigames — everything happens right in front of you', '朱橋の北岸上流にある<kbd>渓畔の釣り台</kbd>へ。木の台に上がって <kbd>E</kbd> で竿を手に取ると、手元の竹竿・釣り糸・赤白のウキが視界に入ります。<kbd>E</kbd> か <kbd>スペース</kbd> で水面へ投げ込みましょう。ウキが小さく揺れても焦らず、<kbd>ぐっと沈んだ</kbd>瞬間にもう一度 <kbd>E</kbd> / <kbd>スペース</kbd> で合わせると、魚が針にかかったまま水面から飛び出します（種類と大きさが一目で分かります）。その場で桜コインに換わり、魚種は<kbd>風物図鑑</kbd>にも記録されます。<kbd>Esc</kbd> か釣り台を離れると竿をしまいます。ポップアップ式のミニゲームはなく、すべて目の前の景色の中で起こります');
  D('help.teramachi.t', 'The New Temple District (around the old temple)', '寺町の新景（古寺を囲んで）');
  D('help.teramachi', 'A whole temple district now rings the Old Temple, Ōun-den: on the west side the <kbd>chōzuya</kbd> (purify your hands), the <kbd>shamusho</kbd> (goshuin seals), the <kbd>Senbon Torii</kbd> and the <kbd>Inari Shrine</kbd> (pray for the day\'s blessing); on the east side the <kbd>ema rack</kbd> (write a wish plaque), the <kbd>omikuji</kbd> and the <kbd>post office</kbd> (drop postcards in the red mailbox); on the northern terrace the <kbd>Miharashidai</kbd> overlook (walk in and lean on the railing — <kbd>Sakuragaoka Station</kbd> sits on the hillside right across from it) and the nodate tea seats; at the western foot of the hill the <kbd>Hanakasumi Florist</kbd>, the <kbd>Hanakasumi Greenhouse</kbd> and a vegetable garden where you can buy bouquets. By the stream stands the <kbd>boathouse</kbd> (its rear door stands open toward the bank — walk through the house onto the pier) with its short pier: press <kbd>E</kbd> to <kbd>take a boat ride</kbd>. The double-ended boat is rowed forward and backward with <kbd>W</kbd>/<kbd>S</kbd> without turning around; move the mouse to look freely at both banks, and press <kbd>E</kbd> / <kbd>Esc</kbd> at any time to pull ashore at the nearest bank — the boat stays moored where you leave it, ready for another ride. At the south end of Machi Street is the <kbd>watermill hut</kbd>; <kbd>Sakuragaoka Station</kbd> lies on the northern hillside directly opposite the overlook (a station sign and stone lanterns mark the square, and a stepping-stone path leads up): there is a waiting room, a roofed platform and rails, and the slow train calls at regular intervals along the <kbd>Sakuragaoka Loop</kbd> (a closed, level railway circling the whole village along the hillside). You can board and look around, and decide when it departs from the platform or the driver\'s cab (see "Sakuragaoka Slow Train" below). <kbd>Hanakagesō</kbd> (northeast of the temple district) is your own home; at its door you can <kbd>furnish</kbd> it with zabuton cushions, a pine bonsai, an andon lamp and a glass wind chime', '古寺・桜雲殿の周りに寺町がぐるりと整いました：西側に<kbd>手水舎</kbd>（身を清める）、<kbd>社務所</kbd>（御朱印をいただく）、<kbd>千本鳥居</kbd>と<kbd>稲荷小社</kbd>（参拝で当日の加護）；東側に<kbd>絵馬掛所</kbd>（絵馬を書く）、<kbd>おみくじ</kbd>、<kbd>郵便局</kbd>（赤いポストに絵はがきを投函）；北の高台には<kbd>見晴台</kbd>（柵沿いまで歩いて凭れられます。向かいの山腹が<kbd>桜ヶ丘駅</kbd>）と野点茶席；西の山裾には<kbd>花屋 花霞</kbd>、<kbd>花霞温室</kbd>と菜園があり、花束を買えます。渓畔には<kbd>舟小屋</kbd>（裏口が岸側に開いていて、家の中を通って桟橋へ出られます）と短い桟橋があり、<kbd>E</kbd> で<kbd>小舟に乗れます</kbd>：両頭の小舟は <kbd>W</kbd>/<kbd>S</kbd> で前後に漕ぐだけで向きを変える必要がなく、マウスで両岸を自由に見回せます。<kbd>E</kbd> / <kbd>Esc</kbd> でいつでも近くの岸に上がれ、小舟は下りた場所に停まったままなので、またいつでも乗れます。町通りの南端は<kbd>水車小屋</kbd>、<kbd>桜ヶ丘駅</kbd>は見晴台の真向かいの北側山腹にあります（駅前広場に駅名標と石灯籠、踏み石の小道を上がれば到着）：待合室・屋根付きホーム・線路があり、鈍行が<kbd>桜ヶ丘環状線</kbd>（村を一周する閉じた線路。全区間水平で山腹に沿っています）を走って定期的に入線します。車内を見学でき、ホームや運転台から発車のタイミングも決められます（下の「桜ヶ丘の鈍行」参照）。<kbd>花隠舎</kbd>（寺町の北東）はあなたの自宅で、玄関先で<kbd>座布団・松の盆栽・行灯・ガラスの風鈴</kbd>を<kbd>しつらえ</kbd>られます');
  D('help.train.t', 'Sakuragaoka Slow Train (board & inspect · control departures)', '桜ヶ丘の鈍行（車内見学・発車操作）');
  D('help.train', '<kbd>Sakuragaoka Station</kbd> faces the overlook: the slow train runs the <kbd>Sakuragaoka Loop</kbd>, a full circle around the village — leaving the platform eastward, curving past East Hill, South Field and West Woods before returning. It pulls in every so often, and once stopped the platform-side doors slide open. Walk to a door and press <kbd>E</kbd> to <kbd>board</kbd>: both cars have red-velvet benches, wooden floors, hanging straps, luggage and warm lamps, and you can walk through them freely. At the front <kbd>driver\'s cab</kbd> you will find the master controller, speedometer, brake gauge and departure lamp. The <kbd>departure signal box</kbd> on the west side of the platform holds a brass bell and a "hold" wooden tag: ring the <kbd>departure bell</kbd> — if the train is not in yet it is called in early; if it is standing, it sends the <kbd>departure signal</kbd> (doors close first, then it leaves about 3 seconds later). Hang the <kbd>hold tag</kbd> and the signal turns red: the train waits at the platform until you ring the bell, move the controller or remove the tag. On board you can also move the cab\'s <kbd>master controller</kbd> to depart directly; once seated, the train carries you once around Sakura Village (sakura groves, the stream valley, South Field and the far hills drifting past the windows). You cannot get off while it is moving — wait until it stops back at Sakuragaoka Station and the doors reopen, then press <kbd>E</kbd> beside a door to <kbd>get off</kbd>. Press <kbd>E</kbd> on a bench to stand up; stand by a door and press <kbd>E</kbd> to leave', '<kbd>桜ヶ丘駅</kbd>は見晴台の真向かい。鈍行は村を一周する<kbd>桜ヶ丘環状線</kbd>を走ります：ホームを東へ出発し、東の丘・南の野・西の林を巡って桜ヶ丘駅へ戻ります。しばらくごとに入線し、停車するとホーム側のドアが両開きになります。ドアのそばで <kbd>E</kbd> を押すと<kbd>乗車</kbd>：二両編成の車内には赤いビロードのロングシート、木の床、吊り革、荷物、暖かな灯りがあり、自由に歩いて見学できます。いちばん前の<kbd>運転台</kbd>には主幹制御器、速度計、ブレーキ計、発車表示灯があります。ホーム西側の<kbd>発車信号所</kbd>には銅の鐘と「待避」の木札が掛かっています：<kbd>発車鐘</kbd>を鳴らすと、列車がまだ来ていなければ早めの入線を促し、停車中なら<kbd>発車信号</kbd>を送ります（ドアが先に閉まり、約3秒後に発車）。<kbd>待避札</kbd>を掛けると信号が赤になり、鐘を鳴らす・制御器を動かす・札を外すまで鈍行はホームで待ち続けます。車内の運転台で<kbd>主幹制御器</kbd>を動かして直接発車させることもでき、座ってしまえば桜花村を一周します（窓の外を桜林・渓谷・南の野・遠い山がゆっくり流れていきます）。走行中は降りられません。桜ヶ丘駅に戻って停車し、ドアが再び開いてから、ドアのそばで <kbd>E</kbd> を押して<kbd>下車</kbd>します。ロングシートでは <kbd>E</kbd> で立ち上がり、ドアのそばでは <kbd>E</kbd> で下車します');
  D('help.weather.t', 'Weather & Seasons', '天気と季節');
  D('help.weather', 'Two extra buttons sit to the right of the time capsule at the bottom: <kbd>Weather</kbd> cycles clear / rain / snow (rain streaks, fine snow and dimmed daylight change in real time); <kbd>Season</kbd> cycles spring / summer / autumn / winter — in summer a <kbd>kawadoko</kbd> deck is built by the stream and a <kbd>bon-odori tower</kbd> with Tanabata bamboo decorations rises on Minamimachi New Street; in winter rows of <kbd>snow lanterns</kbd> glow along the approach', '画面下のタイムカプセルの右側にボタンが二つ増えました：<kbd>天気</kbd>は晴れ／雨／雪を切り替え（雨筋・細雪・曇った空の明るさがリアルタイムに変化）、<kbd>季節</kbd>は春／夏／秋／冬を切り替えます。夏は渓畔に<kbd>川床</kbd>が組まれ、南町新街には<kbd>盆踊り櫓</kbd>と七夕竹飾りが立ち、冬は参道の両側に<kbd>雪灯籠</kbd>が灯ります');
  D('help.interact.t', 'Interacting', 'ふれあい');
  D('help.interact', 'Press <kbd>E</kbd>, or simply click wind chimes, benches, paper umbrellas, house switches and curtains, and sigils in the scene', '<kbd>E</kbd>、またはシーン内の風鈴・ベンチ・和傘・家屋のスイッチやカーテン・刻印を直接クリック');
  D('help.houses.t', 'Houses', '家屋');
  D('help.houses', 'Five houses on Minamimachi New Street can be entered through sliding doors: Sabō Hanaikada, Wagashi Hakuro, Shuntōdō Book Room, Sakura-yado Annex and Tea Room Hanamizuki. The doors slide open as you approach; inside are <kbd>switches</kbd> for the lights and <kbd>curtains</kbd> to draw, and sofas, round stools, reading chairs and zaisu seats to rest on. The <kbd>drawers</kbd> of tansu chests and desks open, the <kbd>gramophone</kbd> at Hanaikada and the <kbd>shamisen</kbd> at Hanamizuki play music, the <kbd>tea set</kbd> on a low table pours tea, and you can crawl under the <kbd>kotatsu</kbd> at Sakura-yado Annex to warm up', '南町新街には引き戸で入れる家屋が五棟あります：茶房 花筏、和菓子 白露、春灯堂 書房、桜宿 別館、茶室 花水木。近づくと引き戸が自動で開きます。中には灯りをつける<kbd>スイッチ</kbd>と<kbd>カーテン</kbd>があり、ソファ・丸椅子・読書椅子・座椅子に座ってひと休みできます。箪笥や机の<kbd>引き出し</kbd>は開けられ、茶房 花筏の<kbd>蓄音機</kbd>、茶室 花水木の<kbd>三味線</kbd>は音を奏で、座卓の<kbd>茶器</kbd>でお茶を淹れられ、桜宿 別館の<kbd>炬燵</kbd>にも潜り込んで温まれます');
  D('help.onsen.t', 'Hanakasumi Onsen', '花霞温泉');
  D('help.onsen', 'From the middle of the approach (a little south of the Vermilion Bridge), turn west into the stone-paved <kbd>Yu-no-Komichi</kbd> — a "Hanakasumi Onsen" signpost marks the corner, and stone lanterns line the way to the bathhouse door. The <kbd>Hanakasumi Onsen</kbd> on the village\'s western edge (its noren reads "ゆ") opens to a push: at the entrance, the <kbd>reception</kbd> on the left hands you a hinoki tag, the <kbd>clothes basket</kbd> on the right opens, and beyond lie a <kbd>kotatsu</kbd>, rest-area benches and a <kbd>milk cabinet</kbd>. Walk through the rest area and out the back door to the yard — the <kbd>footbath</kbd> is to the right of the stone steps, and further along the stepping stones, behind a bamboo fence, lies the sunken <kbd>rotenburo</kbd> (open-air bath): a broad pool flush with the ground, with room for several people to sit along the rim at once, each perched on a rim stone with feet dipped in (nobody climbs all the way in from here) and no overlapping seats. Press <kbd>E</kbd> to sit, <kbd>Space</kbd> to stand; you can also step over the rim and <kbd>walk right into the pool</kbd> freely — the water reaches your calves and you can climb back onto the rim any time. For an indoor soak, walk a few steps south along the street: the townhouse <kbd>Yūnagi Bathhouse</kbd> has a hinoki <kbd>indoor bath</kbd> and washing area, where you can likewise sit on the rim or walk into the water. Afterwards, a bottle of ice-cold milk is the finest finish. Steam curls from the ventilators on the roof', '参道の中ほど（朱橋の少し南）から西へ折れると、石畳の<kbd>湯の小道</kbd>が始まります。角に「花霞温泉」の道しるべが立ち、石灯籠が並ぶ道を進むと温泉館の玄関に着きます。村の西の外れにある<kbd>花霞温泉</kbd>（暖簾には「ゆ」）は引き戸を開けて入れます：玄関左手の<kbd>受付</kbd>で桧の手牌を受け取り、右手の<kbd>脱衣籠</kbd>は開けられます。奥には<kbd>炬燵</kbd>、休憩所の木の椅子、<kbd>牛乳櫃</kbd>があります。休憩所を抜けて裏口から裏庭へ——石段の右手が<kbd>足湯</kbd>、踏み石を進むと竹垣に囲まれた<kbd>露天風呂</kbd>が地面に沈み込むように広がっています：広い湯船で縁は地面と同じ高さ、縁には何人も並んで腰掛けられ、みな縁の大きな石に座って足だけを湯に浸します（そのまま全身で入ることはありません）。それぞれの席は重なりません。<kbd>E</kbd> で腰掛け、<kbd>スペース</kbd> で立つ。縁をまたいで<kbd>湯船の中を歩く</kbd>こともでき、湯はすね辺りまで。いつでも縁に上がって出られます。室内で浸かりたいときは、通りを南へ数歩歩けば町屋<kbd>夕凪湯屋</kbd>に桧の<kbd>内湯</kbd>と洗い場があり、同じく縁に座って足を浸したり、湯船に入ったりできます。湯上がりに冷たい牛乳を一瓶、これが最高です。屋根の換気楼からは湯気がゆらりと立ちのぼります');
  D('help.rest.t', 'Resting', 'ひと休み');
  D('help.rest', 'Wooden benches seat two, the picnic mat has four cushions, and sofas and seats in the houses can be used too: <kbd>E</kbd> to sit, <kbd>Space</kbd> to stand. Seats on the onsen rim are for sitting on the edge with your feet in the water. Double and single beds in Sakura-yado Annex and the village cottages can be slept in — once lying down, press <kbd>R</kbd> to sleep until morning', '木のベンチは二席、ピクニックマットには四つの座布団、家屋のソファや座具にも座れます：<kbd>E</kbd> で着席、<kbd>スペース</kbd> で立つ。温泉の縁の席は縁の石に座って足だけを浸します。桜宿 別館や民家のダブルベッド・シングルベッドでは横になれ、横になったら <kbd>R</kbd> で朝まで眠れます');
  D('help.map.t', 'Map', '地図');
  D('help.map', '<kbd>M</kbd> opens the Sakura Village map: the approach, Vermilion Bridge, teahouses, old temple, Machi Street, Minamimachi New Street and every house (gold-edged ones can be entered) match the real scene one to one', '<kbd>M</kbd> で桜花村の地図を開きます：参道・朱橋・茶屋・古寺・町通り・南町新街、そして一棟ごとの家屋（金縁は入れる家）まで、実際の景色と一対一で対応しています');
  D('help.village.t', 'Sakura Village', '桜花村');
  D('help.village', 'This village is the whole world: the "Sakura Village" signpost stands at the south entrance, and across the Vermilion Bridge lie the teahouses, torii and old temple; the approach runs south through Machi Street and Minamimachi New Street down to the South Gate and the village fence', '世界にあるのはこの小さな村だけです：南口に「桜花村」の道しるべが立ち、参道を進んで朱橋を渡れば茶屋・鳥居・古寺。参道は南へ町通りと南町新街を抜け、「桜花村」の南門と村境の木柵へと続きます');
  D('help.photo.t', 'Photography', '撮影');
  D('help.photo', '<kbd>P</kbd> enters the free camera · <kbd>Z</kbd><kbd>X</kbd> switch filters · <kbd>Enter</kbd> saves', '<kbd>P</kbd> でフリーカメラ · <kbd>Z</kbd><kbd>X</kbd> でフィルター切替 · <kbd>Enter</kbd> で保存');
  D('help.zen.t', 'Zen Viewing', '静心観賞');
  D('help.zen', 'Press <kbd>N</kbd> or simply stay still, and the camera becomes a looping short film: five scenes — blossoms on the approach, the Vermilion Bridge over the stream, the teahouse wind chime, the temple bell and a starry night view — cycle by', '<kbd>N</kbd>、またはしばらくじっとしていると、カメラは繰り返し上映されるショートフィルムになります：参道の花影、朱橋と流れ、茶屋の風鈴、古寺の鐘、星夜の遠望の五幕が巡ります');
  D('help.daynight.t', 'Day & Night', '昼夜');
  D('help.daynight', 'Dawn and dusk follow your device clock: 5–9 early morning, 9–16:30 daytime, 16:30 dusk, 18:30 nightfall, from 20:00 night. The time capsule at the bottom shows the current time', '夜明けと暮れは端末の時計に従います：5〜9時は早朝、9〜16:30は昼、16:30は夕暮れ、18:30に入夜、20時からは夜。画面下のタイムカプセルに現在時刻が表示されます');
  D('help.festival.t', 'Night Festival Stalls & Morning Market', '夜祭の屋台と朝市');
  D('help.festival', 'The stalls on Minamimachi New Street and Machi Street open by real time: from <b>18:00–22:00</b> four night-festival stalls light up — moon-viewing dango, charcoal skewers, goldfish scooping and Hyakumen-ya (masks); from <b>6:00–9:00</b> they give way to morning-market stalls — market squid, market dango (Minamimachi New Street) and market greens (Machi Street); at other hours the stalls are shuttered, leaving only the wooden frames. When open, walk up to the counter and press <kbd>E</kbd> to buy a portion; lanterns, noren curtains, banners, lantern strings and bunting all light up, and festival hayashi music of shinobue and taiko plays at the street corner. Every night at <b>20:00</b> fireworks bloom over the southern sky of Minamimachi New Street; on Fridays, Saturdays, Sundays and the three festival days 4/6, 7/19 and 8/17 there is a grander display — just stand in the street and look up to the south', '南町新街と町通りの屋台は現実の時刻に合わせて開きます：<b>18:00–22:00</b> は夜祭の屋台が四つ灯りをともします——月見団子、炭火串焼き、金魚すくい、百面屋（お面）。<b>6:00–9:00</b> は朝市の屋台に替わります——朝市の烏賊、朝市の団子（南町新街）、朝市の野菜（町通り）。それ以外の時間は店じまいで、木の骨組みだけが残ります。開いているときはカウンターに近づいて <kbd>E</kbd> で一品買えます。提灯・暖簾・幟・横丁の提灯飾り・色旗が一斉に灯り、街角には篠笛と太鼓の祭囃子が響きます。毎晩 <b>20:00</b> に南町新街の南の夜空に花火が上がり、金・土・日と祭典日の 4/6・7/19・8/17 はさらに盛大な花火大会になります——通りに立って南を見上げてください');
  D('help.atmo.t', 'Atmosphere', '雰囲気');
  D('help.atmo', '<kbd>1</kbd>–<kbd>6</kbd> temporarily switch Clear Afternoon, Dusk, Blue Hour, Starry Night, Cherry Blossom Blizzard and First Light (the next time period, or clicking the time capsule, restores real-time day and night)', '<kbd>1</kbd>–<kbd>6</kbd> で晴朗な午後・夕暮れ・ブルーアワー・星夜・桜吹雪・初光の朝を一時的に切り替え（次の時間帯に入るかタイムカプセルを押すと、現実時刻の昼夜に戻ります）');
  D('help.sound.t', 'Sound', 'サウンド');
  D('help.sound', '<kbd>B</kbd> toggles the ambient sound woven from wind, stream, birdsong and wind chimes', '<kbd>B</kbd> で風・小川・鳥の声・風鈴で編まれた環境音をオン／オフ');
  D('help.hide.t', 'Hide UI', 'UIを隠す');
  D('help.hide', '<kbd>H</kbd> hides every interface element so the garden is all yours', '<kbd>H</kbd> ですべてのUIを隠し、庭だけを楽しめます');
  D('help.note', 'Tip: every night at 20:00 fireworks bloom in the sky south of Minamimachi New Street — grander on Fridays, Saturdays, Sundays and the festival days 4/6, 7/19 and 8/17. Once night falls, remember to look up to the south.', 'ひとこと：毎晩 20:00 に南町新街の南の夜空へ花火が上がります。金・土・日と祭典日の 4/6・7/19・8/17 はさらに盛大。日が暮れたら南の空を見上げてみてください。');

  // ---- 风物图鉴 ----
  D('book.kicker', 'COMPENDIUM · Illustrated Ledger', 'COMPENDIUM · 風物帳');
  D('book.title', 'Sakura Garden · Compendium', '桜の庭 · 風物図鑑');
  D('book.foot', 'Goshuin, fish, specialties, masks and photo requests — everything you collect is recorded here.', '御朱印・魚・名物・面・撮影依頼——集めた風物はすべてここに記されます。');
  D('book.close', 'Close Compendium', '図鑑を閉じる');

  // ---- 花隐舍布置 ----
  D('furnish.kicker', 'MY HOME · Hanakagesō', 'MY HOME · 花隠舎');
  D('furnish.title', 'Furnish & Arrange', 'しつらえと配置');
  D('furnish.sub', 'Spend Sakura Coins to add a piece of furniture to Hanakagesō; anything you own can be <em>set out</em> or <em>put away</em> at any time.', '桜コインで花隠舎に家具をひとつ。手に入れた家具はいつでも<em>飾る</em>／<em>しまう</em>ができます。');

  // ---- 地图 ----
  D('map.kicker', 'MAP · Illustrated Chart', 'MAP · 絵図');
  D('map.title', 'Sakura Garden · Village Map', '桜の庭 · 村の地図');
  D('map.lg.house', '<i class="lg lg-house"></i>Townhouses', '<i class="lg lg-house"></i>町屋');
  D('map.lg.enter', '<i class="lg lg-enter"></i>Enterable houses', '<i class="lg lg-enter"></i>入れる家屋');
  D('map.lg.gate', '<i class="lg lg-gate"></i>South Gate', '<i class="lg lg-gate"></i>南門');
  D('map.lg.temple', '<i class="lg lg-temple"></i>Temples & shrines', '<i class="lg lg-temple"></i>寺社');
  D('map.lg.torii', '<i class="lg lg-torii"></i>Torii', '<i class="lg lg-torii"></i>鳥居');
  D('map.lg.pagoda', '<i class="lg lg-pagoda"></i>Five-story pagoda', '<i class="lg lg-pagoda"></i>五重塔');
  D('map.lg.tea', '<i class="lg lg-tea"></i>Teahouses', '<i class="lg lg-tea"></i>茶屋');
  D('map.lg.shrine', '<i class="lg lg-shrine"></i>Temple district', '<i class="lg lg-shrine"></i>寺町');
  D('map.lg.station', '<i class="lg lg-station"></i>Station', '<i class="lg lg-station"></i>駅舎');
  D('map.lg.player', '<i class="lg lg-player"></i>Your location', '<i class="lg lg-player"></i>現在地');
  D('map.tip', '<kbd>M</kbd> or <kbd>Esc</kbd> to close · drawn from the same data as the scene', '<kbd>M</kbd> または <kbd>Esc</kbd> で地図を閉じる · 建物は実際のシーンと同じデータから描画');

  D('hidden.hint', 'Press <kbd>H</kbd> to bring the UI back', '<kbd>H</kbd> でUIを戻す');

  // ---- 致命错误 ----
  D('fatal.title', 'Spring would not wake', 'この春を呼び覚ませませんでした');

  window.I18N_UI_SRC = UI;
})();
