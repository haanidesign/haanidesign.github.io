/* HAANI LAB — ツール定義
   追加するときは、この配列に1つオブジェクトを足すだけ。
   cat: "manga" | "anime" | "other"    status: "live" | "wip" | "broken" */
const TOOLS = [
  {
    no: 1,
    slug: "sozai-maker",
    title: "素材メーカー",
    desc: "背景パターン・パーティクル・フレーム・トランジションの4系統をパラメータで作り分け。透過の連番PNGをZIPで書き出せる。",
    tags: ["AE素材", "ループ素材", "連番PNG"],
    cat: "anime",
    thumb: "thumbs/sozai-maker.png",
    url: "tools/sozai-maker/index.html",
    status: "live"
  },
  {
    no: 2,
    slug: "effect-maker",
    title: "エフェクトメーカー",
    desc: "光・衝撃・魔法・漫符・天気・画面効果など49種のアニメ風エフェクト。コマ打ちと線のゆれを付けて、透過の連番PNG・WebM・スプライトで書き出す。",
    tags: ["AE素材", "エフェクト", "連番PNG"],
    cat: "anime",
    thumb: "thumbs/effect-maker.png",
    url: "tools/effect-maker/index.html",
    status: "live"
  },
  {
    no: 3,
    slug: "psd-avatar-studio",
    title: "PSD アバタースタジオ",
    desc: "PSD立ち絵に表情・視線・髪と胸の物理を当ててリアルタイムに動かし、そのままループWebMとして書き出す。マウス追従とマイク口パクにも対応。自動の動きが気に入らないパーツは手で直せて、「顔が右を向いたときだけこうずれる」という直しも覚えさせられる。",
    tags: ["PSD", "立ち絵", "手直し", "WebM書き出し"],
    cat: "anime",
    thumb: "thumbs/psd-avatar-studio.png",
    url: "tools/psd-avatar-studio/index.html",
    status: "live"
  },
  {
    no: 4,
    slug: "psd-bone-anime",
    title: "ボーン変形アニメ",
    desc: "パーツの上に骨を引いてメッシュ変形させる、髪や布のうねり用。親子関係と呼吸も設定でき、動画・連番・JSONで出力。",
    tags: ["PSD", "ボーン変形", "アニメーション"],
    cat: "anime",
    thumb: "thumbs/psd-bone-anime.png",
    url: "tools/psd-bone-anime/index.html",
    status: "live"
  },
  {
    no: 5,
    slug: "dot-maker",
    title: "DOT MAKER",
    desc: "イラストをドット絵に変換。粗さ・色数・ディザ・レトロ機風パレットを選んで、等倍〜8倍のPNGで保存できる。",
    tags: ["ドット絵", "画像変換", "パレット"],
    cat: "other",
    thumb: "thumbs/dot-maker.png",
    url: "tools/dot-maker/index.html",
    status: "live"
  },
  {
    no: 6,
    slug: "anime-design-studio",
    title: "アニメデザイン工房",
    desc: "ドット等倍のキャンバスにレイヤーとパレットで描き、コマを並べてタイムラインで再生しながら作るアニメ制作台。レイヤーを前後のコマへ移動・コピーでき、しあげのドット化加工つき。GIF・MP4・連番PNG・画像で書き出し。",
    tags: ["お絵かき", "コマアニメ", "GIF書き出し"],
    cat: "anime",
    thumb: "thumbs/anime-design-studio.png",
    url: "tools/anime-design-studio/index.html",
    status: "live"
  },
  {
    no: 7,
    slug: "anime-design-mobile",
    title: "アニメデザイン工房 モバイル",
    desc: "工房のスマホ版。画面下のツールバーと引き出しシートに機能をまとめてあり、指だけで描いてコマを並べられる。2本指でつまんで拡大縮小。GIF・MP4で保存できる。",
    tags: ["お絵かき", "コマアニメ", "スマホ", "GIF書き出し"],
    cat: "anime",
    thumb: "thumbs/anime-design-mobile.png",
    url: "tools/anime-design-mobile/index.html",
    status: "live"
  },
  {
    no: 8,
    slug: "7days-kanojo",
    title: "7日間の彼女",
    desc: "月曜から日曜まで、毎日ちがう彼女に会う。毎日「昨日どこにいたか」を聞かれ、答えるたびに機嫌とうたがいメーターが動く。所要15〜20分。",
    tags: ["ゲーム", "アドベンチャー", "うたがいメーター"],
    cat: "game",
    thumb: "thumbs/7days-kanojo.png",
    url: "tools/7days-kanojo/index.html",
    status: "live"
  },
  {
    no: 9,
    slug: "7days-kareshi",
    title: "7日間の彼氏",
    desc: "「7日間の彼女」の彼氏版。会う相手が7人の彼氏に入れ替わり、同じ7日間を反対側から遊ぶ。所要15〜20分。",
    tags: ["ゲーム", "アドベンチャー", "うたがいメーター"],
    cat: "game",
    thumb: "thumbs/7days-kareshi.png",
    url: "tools/7days-kareshi/index.html",
    status: "live"
  },
  {
    no: 10,
    slug: "mini-spine",
    title: "ミニSpine",
    desc: "PSDを投げ込むとレイヤーがそのままパーツになり、名前やグループから仮の骨格まで組んでくれる2Dリグ台。本家Spineに合わせて回転・移動・スケール・シアーのツールを分け、ローカル/親/ワールドの座標系、コンペンセイト、IK、Undoまで揃えてある。UIを消した配信モードにするとOBSのブラウザソースにそのまま置け、マイクで口パク・自動まばたきするPNGTuberになる。",
    tags: ["PSD", "ボーン", "メッシュ変形", "IK", "PNGTuber"],
    cat: "anime",
    thumb: "thumbs/mini-spine.svg",
    url: "tools/mini-spine/index.html",
    status: "live"
  },
  {
    no: 11,
    slug: "anime-kobo",
    title: "アニメ工房",
    desc: "スマホでアニメを作る台。最初にたて・ましかく・よこから形を選び、PSDやPNGを読み込んで指で並べる。コマの切り替わる時間を1つずつ自分で置けるので、パラパラの間を自由に作れる。MP4で書き出してそのままSNSへ。",
    tags: ["スマホ", "アニメーション", "キーフレーム", "PSD", "MP4"],
    cat: "anime",
    thumb: "thumbs/anime-kobo.svg",
    url: "tools/anime-kobo/index.html",
    status: "wip"
  },
  {
    no: 12,
    slug: "param-doll",
    title: "パラメータ人形",
    desc: "Live2Dのパラメータ画面をスマホに持ってきた台。PSDを投げるとレイヤーがパーツになり、「目の開閉」「顔の左右」などのスライダーを作って、点ごとに形を覚えさせるとその間をなめらかに動く。パーツにピンを刺して引っぱれば、まわりのあみがついてきて髪や布がぐにゃっと曲がる。うごきタブでキーを打てばアニメになり、MP4で書き出せる。",
    tags: ["スマホ", "PSD", "パラメータ", "ピン変形", "MP4"],
    cat: "anime",
    thumb: "thumbs/param-doll.svg",
    url: "tools/param-doll/index.html",
    status: "live"
  },
  {
    no: 13,
    slug: "koi-scene",
    title: "恋愛ゲーム画面メーカー",
    desc: "スマホで恋愛ゲームの一場面を作る台。なまえとセリフを打って、背景とキャラのPNGを選ぶだけ。画面をタップすると文字がぽぽぽっと出て、長い文は自動で次のページへ送られる。立ちいちは ひだり／まんなか／みぎ、背景が変わるところだけ暗転が入る。作ったものはJSONで持ち出せる。",
    tags: ["スマホ", "ノベルゲーム", "立ち絵", "文字送り"],
    cat: "game",
    thumb: "thumbs/koi-scene.svg",
    url: "tools/koi-scene/index.html",
    status: "live"
  },
  {
    no: 14,
    slug: "gururi",
    title: "ぐるり 360°",
    desc: "360度パノラマを描く台。球のまま見ながらそのまま描ける。ゆかと天井のパース線、地平線と消失点つきで、目線の高さはメートルで決める。糸人間を床に立たせて下絵にもできる（ポーズ5種）。ペン・けしゴム・ぬりつぶし・スポイト、レイヤーは濃さと並べ替え、色は色わから。2本ゆびでなぞれば描きながら回せて、2本トンでもどす・3本トンでやり直す。こまかい所は歪みのない四角に切り出して、いつものお絵かきアプリで描いてから戻せる。真上と真下も普通の絵として描ける。タブレットでも動く。",
    tags: ["360度", "パノラマ", "背景", "パース線", "糸人間", "レイヤー", "タブレット"],
    cat: "other",
    thumb: "thumbs/gururi.svg",
    url: "tools/gururi/index.html",
    status: "live"
  },
  {
    no: 15,
    slug: "tegaki-vector",
    title: "手書き風ベクター",
    desc: "きれいすぎる線画を、手で描いたような線に直す台。PSDを渡すとレイヤーごとに読み、ベクターパスのレイヤーはそのまま、絵のレイヤーは中心線を拾ってベクターに起こす。ゆらぎ・入り抜き・太さのムラ・はみ出しを付けて、SVGのまま書き出せる。元のレイヤーを残したままPSDに手書き線レイヤーを足して保存でき、Photoshopではシェイプ（ベクター）として編集できる。ゆらぎ違いを複数枚出せば、そのままボイル（ふるえる止め絵）になる。",
    tags: ["PSD", "SVG", "ベクター", "線画", "手描き風", "ボイル", "レイヤー書き出し"],
    cat: "anime",
    thumb: "thumbs/tegaki-vector.svg",
    url: "tools/tegaki-vector/index.html",
    status: "live"
  },
  {
    no: 16,
    slug: "techo",
    title: "ノート",
    desc: "1枚の紙に、文字も写真も手書きも重ねて残せるノート。写真は貼り付け・ドラッグ・えらぶの3通りで入り、ペンは写真の上にも引ける。紙の右はしに見出しシールが並び、押すとその束へめくれる。1ページ＝1か月の予定表も同じ束に置けて、枡をさわればそのまま書ける。中の文字は束をまたいで探せて、新しい順・古い順・名前順に並べかえられる。書いたURLはそのまま押して飛べる。ゆびで紙を横にはらうとめくれ、はなした勢いで行き先が決まる。大きさは＋−でいつでも変えられ、どの画面でも同じ寸法で組まれる。読むだけの公開ページ（view.html）つき。",
    tags: ["手帳", "メモ", "手書き", "予定表", "検索", "スマホ", "公開ページ"],
    cat: "other",
    thumb: "thumbs/techo.svg",
    url: "tools/techo/index.html",
    status: "live"
  },
  {
    no: 17,
    slug: "koma-wari",
    title: "コマ割り表",
    desc: "ネームのはじめに使うコマ割りのひな型を、いくらでも作れる台。段とコマ数と傾きを決めると、右上から左下へ番号のふられたコマ割りが何枚も出てくる。ただの枠ではなく、そのコマの形に合った大きさで素体（ミニキャラ／頭身あり）がすでに入っているので、絵の大きさに迷わない。コマを押せば下にひきだしが開き、だれ・顔（18種）・ポーズ（12種）・大きさ（顔アップ〜全身）・左右・2人目を選んでセリフを打てる。セリフは1行＝1コマでまとめて流しこめて、そのまま簡易マンガになる。ページごとPNG・表ぜんぶPNG・印刷、作りかけはJSONで保存できる。",
    tags: ["ネーム", "コマ割り", "素体", "ミニキャラ", "PNG書き出し", "印刷"],
    cat: "manga",
    thumb: "thumbs/koma-wari.svg",
    url: "tools/koma-wari/index.html",
    status: "live"
  },
  {
    no: 18,
    slug: "chara-kobo",
    title: "キャラクター工房",
    desc: "キャラの動きと表情を確かめる台。3Dのモデルは外から読まず、ページの中で組み立てている。",
    tags: ["3D", "モデル", "モーション", "表情", "リップシンク"],
    cat: "anime",
    thumb: "thumbs/chara-kobo.svg",
    url: "tools/chara-kobo/index.html",
    status: "live"
  },
  {
    no: 19,
    slug: "project-guardian",
    title: "プロジェクト・ガーディアン",
    desc: "閉じている間も進む放置ゲーム。昼はドームの畑・発電・植物園・ろ過装置が自動で回り、手伝うとミニゲームが始まって一気に増える。夜だけ外に出られて、灰そうじと発掘。掘ると昔の道具が出てきてドームが強くなる。なかまは5人、それぞれ得意な仕事がある。",
    tags: ["放置ゲーム", "ミニゲーム", "スマホ", "こども"],
    cat: "game",
    thumb: "thumbs/project-guardian.svg",
    url: "tools/project-guardian/index.html",
    status: "live"
  },
  {
    no: 20,
    slug: "blister-design",
    title: "ブリスター設計室",
    desc: "ブリスターパック風キーホルダー（1mm＋3mm＋3mmの3層アクリル）の版下を組む台。台紙の絵と文字、中身パーツ、ビス穴の位置を決めると、パーツの透過PNGから輪郭をひろって白フチ付きのカット線と2枚目の窓を作る。フチの余白・穴とのあき・細い所の太さ・解像度を見て直す所を出す。台紙PNG、パーツPNG、原寸のカット線SVG、仕様メモを書き出せる。",
    tags: ["アクリル", "グッズ", "版下", "カット線", "SVG書き出し"],
    cat: "other",
    thumb: "thumbs/blister-design.svg",
    url: "tools/blister-design/index.html",
    status: "live"
  },
  {
    no: 21,
    slug: "bongo",
    title: "ぼんご",
    desc: "打ったキーの横の位置に合わせて、左右の手が動くキャラクターの台。タブレットモードでは、ペンを持った手の絵がマウスについてくる。しばらく何もしないと待機の絵1枚にかわる。PSDを落とすとレイヤー名で振り分け、非表示の差分も名前が合えば使う。位置はステージの上で絵をつかんで合わせる。ひな形のPSDつき。",
    tags: ["配信", "オーバーレイ", "キーボード", "PSD", "差し替え"],
    cat: "other",
    thumb: "thumbs/bongo.svg",
    url: "tools/bongo/index.html",
    status: "live"
  },
  {
    no: 22,
    slug: "douga-kobo",
    title: "動画工房",
    desc: "タブレットの よこ画面で つかう 動画の編集台。音を 入れると 曲の はやさを さがして、タイムラインに 小節の すじを 引き、ふだが 拍に くっつく。歌詞は 1行ずつ 拍で ならべられて、文字は 出かた22種・ずっと つづく うごき12種・消えかた9種、たて書き・文字づめ・書たいの さしかえも できる。画ぜんたいには まわり暗く・ざらざら・色ずれと、拍で 出る ぴかっ・ゆれ・ズーム。切り貼り、色あい、音の 大きさ、くりかえし 見る ところ、段の かぎ。指で じかに うごかし、2本指で 大きさと かたむき、2本指トンで もどす。MP4で 1コマずつ 焼いて 書き出し、素材ごと 1ファイルに まとめて 持ち出せる。ホーム画面に 置ける。",
    tags: ["動画編集", "タブレット", "リリックビデオ", "BPM", "MP4書き出し"],
    cat: "anime",
    thumb: "thumbs/douga-kobo.svg",
    url: "tools/douga-kobo/index.html",
    status: "live"
  },
  {
    no: 23,
    slug: "task-calendar",
    title: "予定カレンダー",
    desc: "公開ページのスケジュールと同じ並び・同じ見た目で、Notion から取り込んだ予定を月ごとに見る台。画像のある予定はそのまま絵で出る。土日祝はお休みとして色を変え、祝日の名前も添える。ちがうのは書ける所で、日付を右クリックすればその場で予定を足せて、予定をつつけば時こくと画像を差し替えられる。足した分はこの端末の中だけに持つ。月ごと1枚のPNGに書き出せる。",
    tags: ["Notion", "予定", "カレンダー", "画像書き出し"],
    cat: "other",
    thumb: "thumbs/task-calendar.svg",
    url: "tools/task-calendar/index.html",
    status: "live"
  },
  {
    no: 24,
    slug: "gb-loop",
    title: "GBループ切り抜き",
    desc: "GB・BBの動画から背景を抜いて、素材ごとに分け、同じ絵に戻る区間をループにする。切り出す範囲とコマごとの表示時間も出す。APNG・連番PNG・スプライトシート・WebMで書き出せる。",
    tags: ["GB素材", "クロマキー", "ループ素材", "APNG"],
    cat: "anime",
    thumb: "thumbs/gb-loop.svg",
    url: "tools/gb-loop/index.html",
    status: "live"
  },
  {
    no: 25,
    slug: "matome",
    title: "画像まとめ",
    desc: "何枚でも画像を1枚にまとめる。A4・正方形などの大きさにすき間が少なくなるように並べる。見切れの量と余白の削りを選べる。PNG・JPGで書き出せる。1枚ずつ切りかわる動画にもできる。",
    tags: ["画像", "コラージュ", "PNG書き出し"],
    cat: "other",
    thumb: "thumbs/matome.svg",
    url: "tools/matome/index.html",
    status: "live"
  },
  {
    no: 26,
    slug: "nokoshi-iro",
    title: "のこし色",
    desc: "写真の中から 残す色を 1つ えらび、ほかを モノクロに する。色の はばと ぼかし、効かせる 範囲（円・四角・囲む・塗る）、モノクロの トーンを 決められる。カメラの 映像に かけながら 撮ることも できる。フレーム・色見本・カラーコード付きで、比率を えらんで 書き出す。",
    tags: ["写真", "色", "モノクロ", "スマホ"],
    cat: "other",
    thumb: "thumbs/nokoshi-iro.svg",
    url: "tools/nokoshi-iro/index.html",
    status: "live"
  },
  {
    no: 27,
    slug: "sougou-kobo",
    title: "総合工房",
    desc: "アニメ工房に、動画工房と ミニSpine の 作品を レイヤーとして 入れられる ように した もの。",
    tags: ["アニメーション", "動画編集", "ボーン", "MP4"],
    cat: "anime",
    thumb: "thumbs/sougou-kobo.svg",
    url: "tools/sougou-kobo/index.html",
    status: "wip"
  },
  {
    no: 28,
    slug: "kaitai-dot",
    title: "ドット解体",
    desc: "イラストを 色数の 少ない ドット絵に する。色の組み・影と光の色・ディザ・ふち線を 選んで、整数倍の PNG で 保存する。",
    tags: ["ドット絵", "画像変換", "パレット"],
    cat: "other",
    thumb: "thumbs/dot-maker.png",
    url: "tools/kaitai-dot/index.html",
    status: "live"
  },
  {
    no: 29,
    slug: "giongo-kobo",
    title: "擬音工房",
    desc: "漫画の擬音の描き文字を作る。PNG・SVGで保存。",
    tags: ["漫画", "擬音", "PNG"],
    cat: "manga",
    thumb: "thumbs/giongo-kobo.png",
    url: "tools/giongo-kobo/index.html",
    status: "live"
  },
  {
    no: 30,
    slug: "thumb-check",
    title: "サムネ確認",
    desc: "サムネを モノクロ・ぼかし・2値・縮小で 見て、明暗と 視線の 順番を 確かめる。下に 黒グラデを かけた ときの 比べも できる。",
    tags: ["サムネ", "モノクロ", "コントラスト"],
    cat: "other",
    thumb: "thumbs/thumb-check.svg",
    url: "tools/thumb-check/index.html",
    status: "live"
  },
  {
    no: 31,
    slug: "shindo-lens",
    title: "深度レンズ",
    desc: "写真の 奥行きを AI で 読みとって、距離で ぼかし・霧・色調・ライト・切り抜き・立体を かける。",
    tags: ["写真", "深度", "ぼかし"],
    cat: "other",
    thumb: "thumbs/shindo-lens.svg",
    url: "tools/shindo-lens/index.html",
    status: "live"
  },
  {
    no: 32,
    slug: "akuyaku-soukanzu",
    title: "悪役令嬢 人物相関図",
    desc: "漫画「悪役令嬢、旅に出る。」1〜37話の人物相関図と人物紹介。顔をタップすると、その人のつながりだけが光る。",
    tags: ["漫画", "相関図", "人物紹介"],
    cat: "manga",
    thumb: "thumbs/akuyaku-soukanzu.jpg",
    url: "tools/akuyaku-soukanzu/index.html",
    status: "live"
  },
  {
    no: 33,
    slug: "akuyaku-chara",
    title: "悪役令嬢 キャラ紹介",
    desc: "漫画「悪役令嬢、旅に出る。」の人物を、たびのしおりの見開きで1人ずつ。初登場の話数スタンプ、旅のどこで出てきたか、つながり。",
    tags: ["漫画", "人物紹介", "たびのしおり"],
    cat: "manga",
    thumb: "thumbs/akuyaku-chara.jpg",
    url: "tools/akuyaku-soukanzu/chara/index.html",
    status: "live"
  },
  {
    no: 34,
    slug: "ugoku-haikei",
    title: "うごく背景",
    desc: "ループで動く背景を作る。15のセットと118の部品を組み合わせて、色を変え、自分の絵を足し、つまんで動かす。動画と透過の連番PNGで書き出せる。",
    tags: ["動く背景", "ループ", "動画書き出し"],
    cat: "anime",
    thumb: "thumbs/ugoku-haikei.jpg",
    url: "tools/ugoku-haikei/index.html",
    status: "live"
  }
];

const CATEGORIES = [
  { key: "all",   label: "すべて" },
  { key: "manga", label: "漫画制作" },
  { key: "anime", label: "アニメーション" },
  { key: "game",  label: "ゲーム" },
  { key: "other", label: "その他" }
];
