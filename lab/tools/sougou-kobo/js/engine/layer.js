/* レイヤーの形と、そこから世界の位置を出す計算。
   PHASE 1 ではトランスフォームは静的な値。PHASE 2 でここにピン（キーフレーム）が乗る。 */

import { M, uid, ptInQuad } from './math.js?v=444';
import { valuesAt as evalAt, setPin, shiftTrack, remapTime } from './anim.js?v=444';
import { isCam, camOf, camMatrix, depthLen, is3D, quad3D,
         camOrbiting, sheetQuad3D, quadFromM, camDefocus,
         withShake } from './camera.js?v=444';
import { deformPoint, swayPose, swayTilt } from './puppet.js?v=444';
import { cageDeformPoint, cageMoved, homography, applyH } from './warp.js?v=444';
import { handTime } from './hand.js?v=444';
import { physAngle } from './phys.js?v=444';
import { WORK_KEYS } from '../state.js?v=444';

/** レイヤーを1つ作る。frames はアセットIDの配列＝コマ列（PHASE 1 では1枚） */
/** カメラを 1つ 作る。まん中に、ズーム1で 置く。
    絵は 持たないが、よこ・たて・ズーム・かたむきに ピンが うてる。 */
export function newCamLayer(project){
  const l = newLayer('カメラ', []);
  l.kind = 'cam';
  l.x = project.w / 2;
  l.y = project.h / 2;
  l.lockAspect = true;
  l.z = 0;                       // ドリー（前後に 動く）
  l.aim = false;                 // 注視点を つかうか
  l.tx = project.w / 2;          // 注視点
  l.ty = project.h / 2;
  l.td = 0;
  l.fd = 0;                      // ピントの おくゆき
  l.dof = 0;                     // ピンぼけの つよさ
  l.shake = 0;                   // 手ぶれ
  l.shakeSpd = 1;
  /* カギは かけない。絵には 出ない ので 絵の上では つかめず
     （pickLayer が vis:false を とばす）、
     カギの しるしが ならびに 出ると まぎらわしい だけ。 */
  return l;
}

/** 音の 行。絵は 出さない。タイムラインに 波形を 出す ための もの。
    音そのものは 1つしか 持たない ので、この 行も 1つだけ。 */
export function newAudioLayer(name){
  const l = newLayer(name || 'おと', []);
  l.kind = 'audio';
  l.locked = true;        // 絵の上では さわれない
  return l;
}

export const isAudioLayer = (l) => !!l && l.kind === 'audio';

export function newLayer(name, assetIds){
  return {
    id: uid('L'),
    kind: 'image',      // 'image' | 'text' | 'folder'
    name: name || 'レイヤー',
    frames: assetIds ? [...assetIds] : [],
    visible: true,
    locked: false,     // カギ。かけると 絵の上では さわれない
    parent: null,       // 親レイヤーのid（PHASE 2）
    clip: false,        // ほかのレイヤーの形で ぬく
    clipTo: null,       // どのレイヤーの形で ぬくか（null なら すぐ下）

    // トランスフォーム
    x: 0, y: 0,         // キャンバス座標。回転軸がここに来る
    rot: 0,
    scaleX: 1, scaleY: 1,
    lockAspect: true,   // たてよこの比をそろえたままにするか
    opacity: 1,

    // 絵の中のどこを中心に回すか（0.5,0.5 = まんなか）
    pivot: { x: 0.5, y: 0.5 },

    tracks: {},         // ch -> [{t,v,c}]  ピン
    loop: null,         // { from, to, mode:'loop'|'pingpong' }

    // エフェクト
    pins: [],           // パペットピン
    stiff: 1.4,         // ピンのかたさ。大きいほど骨っぽく、小さいほどやわらかい
    mesh: null,         // ピンを刺したときに張るあみ（保存はしない）

    tint: { color:'#F2A0B8', amount:0 },   // 塗り（色と強さ）
    stroke: { color:'#FFFEF7', width:0 },   // ふちどり（色と太さ）
    blur: 0,                                // ぼかし（px）
    mblur: 0,                               // うごきブラー（ざんぞう）0〜1
    hand: null,                             // 手がき風（null なら なし）
    span: null,                             // 出す ところ（null なら ずっと 出す）
    cage: null,                             // ゆがみ・自由変形の かご（null なら まっすぐ）
    flipX: false, flipY: false              // 反転
  };
}

export { evalAt as valuesAt };

/**
 * 全レイヤーのワールド行列を出す。
 * 親を先に計算する必要があるので、親をたどりながら memo する。
 * 戻り値: { [layerId]: { m, v, asset } }
 */
/** その姿が パペットピンで 曲がっているか（1本でも動いていれば） */
function bent(pose){
  const pins = pose.v.pins;
  if(!pins || pins.length < 2) return false;
  return pins.some(p => Math.abs(p.dx) > 0.01 || Math.abs(p.dy) > 0.01);
}

function assetOf(project, layer, frame){
  if(isPaint(layer)) return { id: '#' + layer.id, name: layer.name, w: layer.pw, h: layer.ph };
  const id = layer.frames[frame || 0] || layer.frames[0];
  return id ? project.assets[id] : null;
}

/* ================= パラパラフォルダ =================
   フォルダの 中身を「1まいずつ 順ぐりに」見せる。
   ＝ 中の レイヤーが そのまま コマに なる。

   1まいずつ 別の レイヤーの ままなので、
   コマごとに 場所や 大きさを 変えられる。
   （1つの レイヤーに コマを つめる やり方だと そこが できない）

   たたんで おけば タイムラインは フォルダの 1行だけ。 */
export function newFlip(){
  return {
    on: true,
    spf: 1 / 8,        // 1コマ 何秒か（8コマ／秒）
    start: 0,          // いつから はじめるか
    mode: 'loop'       // 'loop' ずっと / 'once' 1回だけ / 'ping' 往復
  };
}

export const isFlip = (l) => !!(l && isFolder(l) && l.flip && l.flip.on);

/**
 * その時こくで「何コマめ」を 見せるか。
 *   n … コマの 数
 * 戻り値 … 0〜n-1
 */
export function flipIndex(flip, n, time){
  if(n <= 0) return 0;
  const spf = Math.max(1 / 60, flip.spf || 1 / 8);
  const k = Math.floor((time - (flip.start || 0)) / spf);
  if(k <= 0) return 0;                       // はじまる 前は 1コマめ
  if(flip.mode === 'once') return Math.min(k, n - 1);
  if(flip.mode === 'ping'){
    if(n === 1) return 0;
    const m = k % (2 * n - 2);               // …0,1,2,1,0,1,2…
    return m < n ? m : (2 * n - 2 - m);
  }
  return k % n;                              // ずっと くり返す
}

/** そのレイヤーが「出す ところ」の 中に いるか */
export function inSpan(l, time){
  const s = l.span;
  if(!s) return true;                       // きめて いなければ ずっと 出す
  const a = s.from == null ? -Infinity : s.from;
  const b = s.to   == null ?  Infinity : s.to;
  return time >= a - 1e-6 && time <= b + 1e-6;
}


/* フォルダの 中みが ぜんぶ「カメラに 合わせない」か。
   中に フォルダが あれば その 中まで 見る。
   から の フォルダは ふつう あつかい（false）。 */
function allPinned(project, f){
  const mem = membersOf(project, f);
  if(!mem.length) return false;
  return mem.every(m => m.noCam === true || (isFolder(m) && allPinned(project, m)));
}

export function computeAll(project, time){
  const byId = {};
  project.layers.forEach(l => byId[l.id] = l);

  /* カメラ。いちばん外がわに 1回だけ かける。
     親に くっついて いる ものは 親ごしに かかる ので、
     おくゆきは 親（フォルダ）の ぶんが つかわれる。 */
  const cam = camOf(project, time);
  const camV = cam ? withShake(evalAt(cam, time), cam, time, project) : null;
  const ccx = project.w / 2, ccy = project.h / 2;
  /* カメラが まわりこんで いる あいだは、まっすぐな 板でも
     「おくが せまい」形に なる ので、ぜんぶ 四すみで 描く。 */
  const orbit = camOrbiting(camV);

  const out = {};
  const solving = {};
  const sheetOf = {};                 // 立体に する フォルダ（あとで 紙の 大きさを きめる）

  /* パラパラフォルダは「いま どの コマを 見せるか」を
     フォルダ 1つにつき 1回だけ 出す（毎まい 数え直すと 重い） */
  const flipShow = {};
  const showing = (f) => {
    if(flipShow[f.id] === undefined){
      const mem = membersOf(project, f);
      const i = flipIndex(f.flip, mem.length, srcTime(f));
      flipShow[f.id] = mem.length ? mem[i].id : null;
    }
    return flipShow[f.id];
  };

  /* ---------- 時間を いじる（タイムリマップ） ----------
     フォルダの 時間を いじったら、中身も いっしょに その 時間で 動く
     （AEの プリコンポと 同じ）。
     baseTime … その レイヤーに とどく 時こく（親ごしの ぶん）
     srcTime  … その レイヤーが 自分の 中で つかう 時こく */
  const tMemo = {};
  const baseTime = (l) => {
    if(tMemo[l.id] !== undefined) return tMemo[l.id];
    tMemo[l.id] = time;                       // ぐるぐる よけ
    const f = nearestFolder(project, l);
    let b = f ? srcTime(f) : time;
    /* 🔁 差分つなぎ … その 差分が 出た ときに、中身を 頭から 動かす */
    if(f && f.kidTime){
      const k = f.kidTime;
      const len = k.len > 0 ? k.len : 0;
      const m = len ? ((b % len) + len) % len : b;
      let lt = Math.max(0, m - k.t0);
      if(k.span > 0) lt = lt % k.span;          // みじかい 動きは くり返す
      b = lt + (k.from || 0);
    }
    return tMemo[l.id] = b;
  };
  const srcTime = (l) => remapTime(l, baseTime(l));

  const solve = (l) => {
    if(out[l.id]) return out[l.id];
    if(solving[l.id]) return null;      // 親子が輪になっていたら諦める
    solving[l.id] = true;

    /* 手がき風で「うごきも コマ落とし」に していたら、
       このレイヤーだけ 時こくを コマの きざみに そろえる。 */
    /* 親（フォルダ）が 時間を いじって いれば、その 時こくで 読む。
       自分の 時間いじりは evalAt の 中で かかる。 */
    const lt = baseTime(l);
    const v = evalAt(l, handTime(l, lt));

    /* ゆれ（かみのゆれ など）。
       ピンを 打たずに その場で 出すので、なめらかで、
       あとから 数字を 変えても すぐ 効く。 */
    if(l.sway && l.sway.on){
      if((l.pins || []).length > 1){
        // 骨が あるとき … 根元から 毛先へ しなる
        const sp = swayPose(l.pins, l.sway, srcTime(l));
        if(sp) v.pins = sp;
      } else {
        // 骨が ないとき … じくを 中心に かたむける
        v.rot += swayTilt(l.sway, srcTime(l));
      }
    }
    /* 🌀 ばね（物理）。親の 動きに ふられて ゆれる ぶん */
    if(l.phys && l.phys.on) v.rot += physAngle(project, l, time, computeAll);

    const p = (l.parent && byId[l.parent]) ? solve(byId[l.parent]) : null;

    /* 親が パペットピンで 曲がっているときは、
       くっついている場所も いっしょに 曲がってほしい。
       （うでを曲げたら 手も ついていく）
       つく場所を 親の絵の中の点になおして、その点が どこへ動いたかを見る。 */
    let lx = v.x, ly = v.y, lrot = v.rot;
    if(p && bent(p)){
      const pl = p.layer, pa = assetOf(project, pl, p.v.frame);
      if(pa){
        const ox = pa.w * pl.pivot.x, oy = pa.h * pl.pivot.y;
        const d = deformPoint(p.v.pins, pl.stiff, lx + ox, ly + oy);
        lx = d.x - ox; ly = d.y - oy; lrot = v.rot + d.rot;
      }
    }

    /* 親を ゆがめた ときも、くっついて いる 子は ついてくる。
       つく 場所を 親の 絵の中の 点に なおして、
       その点が かごで どこへ 行くかを 見る。 */
    /* フォルダは 中身を 1まいに まとめてから ゆがめる ので、
       ここで 中身を 動かすと 二重に かかって しまう。
       ふつうの おやこ（絵の レイヤーに ぶら下げた もの）だけ。 */
    if(p && p.layer.cage && !isFolder(p.layer)){
      const pl = p.layer;
      const cg = p.v.cagePts
        ? { w:pl.cage.w, h:pl.cage.h, cols:pl.cage.cols, rows:pl.cage.rows, pts:p.v.cagePts }
        : pl.cage;
      const pa = assetOf(project, pl, p.v.frame);
      if(pa && cageMoved(cg)){
        const ox = pa.w * pl.pivot.x, oy = pa.h * pl.pivot.y;
        const d = cageDeformPoint(cg, lx + ox, ly + oy);
        lx = d.x - ox; ly = d.y - oy; lrot = lrot + d.rot;
      }
    }

    const local = M.trs(lx, ly, lrot, v.scaleX, v.scaleY);
    let m = p ? M.mul(p.m, local) : local;

    /* カメラを だれが 受けとるか。

       ふつうは 親の いない レイヤーが 1回だけ 受けとり、
       子は 親の 姿ごしに ついてくる（二重に かからない）。

       「バラで 動かす」（AEの コラップス）を 入れた フォルダは
       自分では 受けとらず、中身に そのまま 通す。
       すると 中身の 1まい 1まいが 自分の おくゆきで 動く
       ＝ フォルダの 中でも おくゆきの ずれが 出る。 */
    const free = p ? p.camFree : true;            // ここまで カメラが 来て いるか
    const collapsed = isFolder(l) && !!l.collapse;
    /* 「カメラに 合わせない」＝ 画面に はりつけ。
       セリフ枠・ロゴ・字まくの ように、カメラが ゆれても
       いっしょに ゆれて ほしく ない ものに つかう。 */
    /* フォルダは、中みが ぜんぶ「合わせない」なら フォルダ ごと
       はりつけに する。
       カメラは いちばん 外の レイヤーが 1回だけ 受けとる しくみ なので、
       セリフ枠を フォルダに 入れると、枠じしんが 合わせない でも
       フォルダが 受けとった カメラで いっしょに 動いて しまって いた。 */
    const pinned = l.noCam === true || (isFolder(l) && allPinned(project, l));
    const takesCam = !!camV && !isCam(l) && free && !collapsed && !pinned;

    /* フォルダは 中身を 1まいの 紙に まとめて から 出す。
       カメラが まわりこんで いる（または フォルダ自身を たおして いる）
       ときは、その 紙ごと 立体に する（下の sheet）。 */
    /* カメラが なくても、フォルダ自身を たおして あれば 立体に する
       （ふつうの レイヤーと 同じ。カメラは あれば いっしょに かかる）。 */
    const sheet3D = !p && !isCam(l) && !pinned && isFolder(l) && !collapsed
                    && (orbit || is3D(v)) && membersOf(project, l).length > 0;

    /* カメラを かける まえの 姿。
       親が すでに カメラを 受けとって いても、
       ここだけは カメラ ぬきで つないで いく
       （子の 四すみを 出す ときに つかう）。 */
    const mNoCam = p ? M.mul(p.mNoCam, local) : local;
    if(takesCam && !sheet3D) m = M.mul(camMatrix(camV, ccx, ccy, depthLen(v)), m);

    /* コマごとの ずれ。
       べつの ところに あった 絵を コマに した ときに、
       もとの 場所の まま 出す ための もの。
       ここで 姿に 入れておくと、描くのも・さわるのも・
       ぶら下がっている 子も ぜんぶ そろう。 */
    if(l.frameOff){
      const aid = l.frames[v.frame] || l.frames[0];
      const off = l.frameOff[aid];
      if(off){
        m = M.mul(m, M.trs(off.dx || 0, off.dy || 0, off.rot || 0,
                           off.sx == null ? 1 : off.sx,
                           off.sy == null ? 1 : off.sy));
      }
    }

    /* フォルダに入れたものは、フォルダの すけ具合 と 目印 を受けつぐ。
       ふつうの親子（AEと同じ）では受けつがない。 */
    /* フォルダの すけ具合 は、中身を1まいにまとめてから かける（c2d）。
       ここで かけると 二重になるので さわらない。 */
    const inFolder = !!(p && isFolder(p.layer));
    /* 「ここから ここまで 出す」。
       フォルダに かけると 中身も いっしょに 出たり 消えたり する
       （中身は フォルダの 見え方を うけつぐ ので）。 */
    /* 出す ところは「その レイヤーに とどく 時こく」で みる。
       フォルダが 時間を いじって いる（差分つなぎの 頭から など）ときに
       作品の 時こくで みると、中身が 出る ところの 外に なって 消えて いた。 */
    let vis = l.visible !== false && inSpan(l, baseTime(l)) && (inFolder ? p.vis : true);
    if(isCam(l) || l.kind === 'audio') vis = false;   // カメラ・音は 絵に 出ない

    /* パラパラフォルダの 中は、いまの コマ だけを 見せる */
    if(vis && inFolder && isFlip(p.layer) && showing(p.layer) !== l.id) vis = false;

    /* 立体（3D）に して あれば、四すみが 画面の どこに 来るかも 出す。
       描くときは これに 絵を はめる（ゆがみ・骨の あとに かける）。
       おやこの 子は 親ごしに 動く ので、ここでは 自分の ぶんだけ。 */
    /* いつも 正面を むく（ビルボード）。
       カメラが まわりこんだ ぶんだけ 板も まわす と、
       むきが 打ちけし合って、いつも こっちを 向いて いる ように なる。 */
    const v3 = (l.billboard && camV && orbit)
      ? { ...v, rx: (v.rx || 0) + (camV.rx || 0), ry: (v.ry || 0) + (camV.ry || 0) }
      : v;

    /* 四すみで 描くか。
       ・自分が たおれて いる（rx/ry）… カメラが なくても 立体に なる
       ・カメラが まわりこんで いる  … まっすぐな 板も おくが せまく なる
       どちらも「自分で うつす 番」の レイヤーだけ
       （親の 中の ものは 親ごしに 出る。バラで 動かす フォルダの 中身は べつ）。 */
    const mine = !p || free;
    let quad = null;
    if(sheet3D){
      /* まとめた 紙ぜんたいを 立体に する（フォルダ）。
         紙の 大きさは あとで 中身から きめ直す（下の しあげ）。 */
      quad = sheetQuad3D(l, v3, project, camV);
      sheetOf[l.id] = { v: v3, camV };
    } else if((is3D(v3) || (orbit && !pinned)) && !isCam(l) && mine && !p){
      const a = assetOf(project, l, v.frame);
      if(a) quad = quad3D(l, v3, a, project, pinned ? null : camV);
    } else if((is3D(v3) || (orbit && !pinned)) && !isCam(l) && mine && p){
      /* バラで 動かす フォルダの 中身。親の ぶんも 入った 姿（m）から
         四すみを 出す ―― ここで さっき カメラを かけて いる ので、
         その ぶんを 抜いた 姿で 計算する。 */
      const a = assetOf(project, l, v.frame);
      if(a) quad = quadFromM(l, v3, a, mNoCam, project, camV);
    } else if(p && !isFolder(p.layer) && p.quad && !isCam(l) && !pinned){
      /* 親が 四すみで 描かれて いる（カメラが まわりこんで いる など）のに、
         子は ふつうの 行列の まま だった。
         行列の カメラは「おくが せまい」を 出せない ので、
         親の 絵と 子の 絵が ずれて いた（ピンで 動かす 髪 など）。
         子も 親ごしの 姿から 四すみを 出して、同じ うつし方に そろえる。 */
      const a = assetOf(project, l, v.frame);
      if(a) quad = quadFromM(l, v3, a, mNoCam, project, camV);
    }

    /* ピンぼけ（被写界深度）。ピントの おくゆきから 離れた 紙ほど ぼける。
       もともとの ぼかしに 足す ので、レイヤーの ぼかしは そのまま きく。 */
    if(camV && !isCam(l) && mine){
      const df = camDefocus(camV, depthLen(v));
      if(df > 0.01) v.blur = (v.blur || 0) + df;
    }

    solving[l.id] = false;
    /* 子は カメラを 自分で 受けとる ひつようが あるか */
    const camFree = collapsed ? free : false;
    /* 「画面に はりつけ」かどうかを 姿に のせて おく。
       魚眼レンズは できあがった 絵ぜんたいを 貼り直す ので、
       はりつけた セリフ枠まで ゆがんで しまって いた。
       c2d は これを 見て、レンズの あとに 別に 描く。 */
    return out[l.id] = { m, mNoCam, v, vis, quad, layer: l, camFree, pinned };
  };

  project.layers.forEach(solve);

  /* ---- しあげ: 立体に した フォルダの 紙を、中身に 合わせて ちぢめる ----

     中身は キャンバスぜんぶの 紙に まとめて 出す ので、
     はじめは キャンバスと 同じ 大きさの 板として うつして いた。
     でも それだと、たおした とき 板の はしが カメラより 手前に
     つき出て しまい、うつせなく なる（60度で 831ドットも 手前）。

     中身を かこむ しかく だけを 板に すれば、その ぶん
     つき出さない ので、ふかく たおしても だいじょうぶ。
     まわる じくも 中身の まん中に なって、思ったとおりに 動く。

     中身の 姿は もう 出て いる（カメラは かかって いない）ので、
     ここで かこむ しかくが 出せる。 */
  for(const id of Object.keys(sheetOf)){
    const f = byId[id];
    const po = out[id];
    if(!f || !po) continue;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    /* フォルダの 中の フォルダも 中まで 見る。
       見ないと、その 中の 絵が 板から はみ出て 切れて しまう
       （中が フォルダだけ だと 板じたいが できない）。 */
    /* 中みの かげ・ひかり・ふちどりは 絵の そとへ ひろがる。
       その ぶんも 板に 入れて おかないと、たおした とたん
       かげが まるごと 切れて 消える（実測: たおすと かげの
       こさ 62 → 0 に なって いた）。 */
    const kidPad = (k, kv) => {
      let p = (kv.strokeW || 0) + (kv.blur || 0) * 3;
      if(kv.shadowAmount > 0.001){
        p = Math.max(p, Math.abs(kv.shadowX || 0) + Math.abs(kv.shadowY || 0)
                      + (kv.shadowBlur || 0) + (kv.shadowSoft || 0) * 2);
      }
      if(kv.glowAmount > 0.001) p = Math.max(p, (kv.glowSize || 0) * 2);
      return p;
    };
    const eat = (g, depth) => {
      if(depth > 16) return;
      for(const k of membersOf(project, g)){
        if(isFolder(k)){ eat(k, depth + 1); continue; }
        const kp = out[k.id];
        if(!kp || kp.vis === false) continue;
        const a = assetOf(project, k, kp.v.frame);
        if(!a) continue;
        const c = cornersOf(k, kp.m, a);
        if(!c) continue;
        const kp2 = kidPad(k, kp.v);
        for(const q of c){
          x0 = Math.min(x0, q.x - kp2); y0 = Math.min(y0, q.y - kp2);
          x1 = Math.max(x1, q.x + kp2); y1 = Math.max(y1, q.y + kp2);
        }
      }
    };
    eat(f, 0);
    if(!isFinite(x0) || x1 - x0 < 1 || y1 - y0 < 1) continue;
    /* ふちどり・ぼかしは 絵の そとへ ひろがる ので、その ぶんの
       あきを 紙に 持たせる。ぴったりだと ふちが 出る ところが
       無くて、ふちどりが まるごと 消えて しまう。 */
    const sv = sheetOf[id].v;
    const pad = (sv.strokeW || 0) + (sv.blur || 0) * 3 + 2;
    const rect = { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
    const q = sheetQuad3D(f, sheetOf[id].v, project, sheetOf[id].camV, rect);
    if(q){ po.quad = q; po.sheetRect = rect; }
  }

  return out;
}

/** レイヤーの画像がキャンバス上で占める四隅を返す */
export function cornersOf(layer, m, asset){
  if(!asset) return null;
  let w = asset.w, h = asset.h;
  let ox = -w * layer.pivot.x;
  let oy = -h * layer.pivot.y;
  /* 動く文字は 紙が 画面ぜんたいの 大きさ。わくも つかむ ところも
     文字の まわりだけに する（Lyrica の ように 文字に ぴったりの わく） */
  const t = layer._tight;
  if(t && t.x1 > t.x0 && t.y1 > t.y0){
    ox += t.x0; oy += t.y0; w = t.x1 - t.x0; h = t.y1 - t.y0;
  }
  return [
    M.apply(m, ox,     oy),
    M.apply(m, ox + w, oy),
    M.apply(m, ox + w, oy + h),
    M.apply(m, ox,     oy + h)
  ];
}

/**
 * 親を付け替える。見た目が動かないように、子の値を計算しなおす。
 * （PSDから読むと各レイヤーが「キャンバスに収める倍率」を持っているので、
 *   そのまま繋ぐと親の倍率が二重にかかって子が小さくなってしまう）
 */
export function setParent(project, layer, newParentId, time, onKey){
  if(newParentId === layer.id || isDescendant(project, newParentId, layer.id)) return false;

  const tr = layer.tracks || {};
  /* うごきのピンが 打ってあるときは、その時こく ぜんぶで つじつまを合わせる。
     いまの時間だけ 直すと、ほかの時間で 場所が とんでしまう。 */
  const times = new Set();
  ['x','y','rot','scaleX','scaleY'].forEach(ch => {
    (tr[ch] || []).forEach(k => times.add(+k.t.toFixed(3)));
  });
  times.add(+(time || 0).toFixed(3));
  const list = [...times].sort((a, b) => a - b);

  // 付けかえる前の 見た目（ワールド）を、時こくごとに おぼえる
  const worlds = {};
  for(const t of list){
    const p = computeAll(project, t)[layer.id];
    if(p) worlds[t] = p.m;
  }
  if(!worlds[list[0]] && !computeAll(project, time)[layer.id]){
    layer.parent = newParentId || null;
    return true;
  }

  layer.parent = newParentId || null;

  let now = null;
  for(const t of list){
    const w = worlds[t];
    if(!w) continue;
    const after = computeAll(project, t);
    const pw = (layer.parent && after[layer.parent]) ? after[layer.parent].m : M.ident();
    const d = M.decompose(M.mul(M.inv(pw), w));

    if(Math.abs(t - (time || 0)) < 1e-3){
      // いまの時間ぶんは 素の値も 直す
      layer.x = d.x; layer.y = d.y;
      layer.rot = d.rot;
      layer.scaleX = d.scaleX; layer.scaleY = d.scaleY;
      now = d;
    }
    // 打ってある ピンだけ 書きかえる（勝手に ピンは ふやさない）
    if(tr.x && tr.x.some(k => Math.abs(k.t - t) < 1e-3)) setPin(layer, 'x', t, d.x);
    if(tr.y && tr.y.some(k => Math.abs(k.t - t) < 1e-3)) setPin(layer, 'y', t, d.y);
    if(tr.rot && tr.rot.some(k => Math.abs(k.t - t) < 1e-3)) setPin(layer, 'rot', t, d.rot);
    if(tr.scaleX && tr.scaleX.some(k => Math.abs(k.t - t) < 1e-3)) setPin(layer, 'scaleX', t, d.scaleX);
    if(tr.scaleY && tr.scaleY.some(k => Math.abs(k.t - t) < 1e-3)) setPin(layer, 'scaleY', t, d.scaleY);
  }

  if(!now){
    const after = computeAll(project, time);
    const pw = (layer.parent && after[layer.parent]) ? after[layer.parent].m : M.ident();
    const w = worlds[+(time || 0).toFixed(3)];
    if(w){
      const d = M.decompose(M.mul(M.inv(pw), w));
      layer.x = d.x; layer.y = d.y;
      layer.rot = d.rot;
      layer.scaleX = d.scaleX; layer.scaleY = d.scaleY;
      now = d;
    }
  }
  if(onKey && now) onKey(now);
  return true;
}

/* ---------- 絵の ある ところだけ つかむ ----------

   四角（わく）だけで 見て いると、すけて いる ところでも
   つかんだ ことに なる。セリフ枠の ように 画面ぜんたいを おおう
   レイヤーが 1まい ある だけで、その 下の 絵が ぜんぶ つかめなく なる。
   （「上の レイヤーが 反応して しまう」の 正体）

   そこで、わくの 中に 入って いたら
   「その 点に ほんとうに 絵が あるか（すけて いないか）」を たしかめる。
   1×1 の 小さな 紙に その まわり すこしを うつして、
   すけ具合を 見るだけ なので 軽い。 */
let hitC = null;
function alphaAt(img, u, v, w, h){
  if(!img || !(img.naturalWidth || img.width)) return 255;   // 分からない ときは つかめる
  if(u < 0 || v < 0 || u > w || v > h) return 0;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const sx = u / w * iw, sy = v / h * ih;
  /* まわり すこしを ならして 見る（細い 線でも つかめる ように） */
  const r = Math.max(2, Math.round(Math.min(iw, ih) / 120));
  if(!hitC){
    hitC = document.createElement('canvas');
    hitC.width = 1; hitC.height = 1;
  }
  const g = hitC.getContext('2d', { willReadFrequently: true });
  g.clearRect(0, 0, 1, 1);
  try{
    g.drawImage(img, Math.max(0, sx - r), Math.max(0, sy - r),
                Math.min(iw, r * 2), Math.min(ih, r * 2), 0, 0, 1, 1);
    return g.getImageData(0, 0, 1, 1).data[3];
  }catch(_){ return 255; }        // よその 絵など、読めない ときは つかめる
}

/** わくの 中の 点を「絵の 中の どこか」に 直す */
function toImagePt(layer, pose, asset, x, y){
  const w = asset.w, h = asset.h;
  if(pose.quad){
    /* 立体。四すみ → 絵の しかく へ もどす */
    const H = homography(pose.quad,
      [{x:0,y:0}, {x:w,y:0}, {x:w,y:h}, {x:0,y:h}]);
    const p = applyH(H, x, y);
    return { u: p.x, v: p.y, w, h };
  }
  const inv = M.inv(pose.m);
  const p = M.apply(inv, x, y);
  return { u: p.x + w * layer.pivot.x, v: p.y + h * layer.pivot.y, w, h };
}

/** その点に 絵が あるか（すけて いない か） */
function inkAt(layer, pose, asset, imgs, x, y){
  if(!imgs) return true;                       // 絵を もらって いない ときは 見ない
  const img = imgs[(layer.frames || [])[pose.v.frame] || (layer.frames || [])[0]]
            || layer._tkC || layer._rmC || layer._pc || layer._blC;
  if(!img) return true;
  const q = toImagePt(layer, pose, asset, x, y);
  return alphaAt(img, q.u, q.v, q.w, q.h) > 8;
}

/** そのレイヤーが (x,y) を含んでいるか */
export function hitsLayer(layer, pose, assets, x, y, imgs){
  if(!layer || !pose || pose.vis === false || !layer.visible) return false;
  if(layer.locked) return false;        // カギが かかっていたら つかめない
  if(isFolder(layer)) return false;
  const asset = assets[layer.frames[pose.v.frame] || layer.frames[0]]
             || (layer.pw ? { w: layer.pw, h: layer.ph } : null);
  if(!asset) return false;
  const q = pose.quad || cornersOf(layer, pose.m, asset);
  if(!(q && ptInQuad(x, y, q))) return false;
  return inkAt(layer, pose, asset, imgs, x, y);
}

/** キャンバス座標 (x,y) にあるレイヤーを、手前から探す */
export function pickLayer(project, poses, assets, x, y, imgs){
  // layers[0] が一番手前なので、そのまま前から見る
  let box = null;                       // 絵は 無いが わくには 入って いた もの
  for(const l of drawOrder(project)){
    if(!l.visible || l.locked) continue;
    const p = poses[l.id]; if(!p || p.vis === false) continue;
    const asset = assets[(l.frames || [])[p.v.frame] || (l.frames || [])[0]]
               || (l.pw ? { w: l.pw, h: l.ph } : null);
    /* 立体に なって いる ものは、四すみが すでに 出て いる。
       ふつうの 四角で 見ると たおした ぶんだけ ずれて つかめない。 */
    const q = p.quad || (asset ? cornersOf(l, p.m, asset) : null);
    if(!(q && ptInQuad(x, y, q))) continue;
    if(asset && inkAt(l, p, asset, imgs, x, y)) return l;   // 絵が ある ＝ これ
    if(!box) box = l;                                       // すけて いた。おぼえて おく
  }
  /* どれにも 絵が 無かった ときは、いちばん 手前の わくを かえす
     （まっさらな 紙や、まだ 読みこみ中の 絵を つかめなく しない ため） */
  return box;
}

/** そのレイヤーの子孫かどうか（親子付けの輪を防ぐ） */
export function isDescendant(project, id, ofId){
  const byId = {};
  project.layers.forEach(l => byId[l.id] = l);
  let cur = byId[id];
  let guard = 0;
  while(cur && cur.parent && guard++ < 200){
    if(cur.parent === ofId) return true;
    cur = byId[cur.parent];
  }
  return false;
}


/* ================= フォルダ（まとめる） =================
   フォルダは「絵を持たないレイヤー」。中身は親子でくっつくので、
   フォルダを動かす・回す・うすくする だけで まとめて効く。

   ふつうの親子と違うところは3つ。
     ・重なり順が フォルダの場所に まとまる（PSDのグループと同じ）
     ・すけ具合 と 目のマーク が 中身に伝わる
     ・タイムラインで たためる
*/

export const isFolder = (l) => !!l && l.kind === 'folder';

/** 自分で 紙に 描く レイヤー（おえかき・いろ）。絵の ファイルを 持たない */
export const isPaint = (l) => !!l && (l.kind === 'paint' || l.kind === 'solid');

/**
 * まっさらな おえかきレイヤー。
 * 紙の 大きさは キャンバスと 同じ。すけたまま なので、
 * 上に かさねて 書きこみに つかえる。
 */
export function newPaintLayer(name, w, h){
  const l = newLayer(name || 'おえかき', []);
  l.kind = 'paint';
  l.pw = w; l.ph = h;
  l.strokes = [];
  l.reveal = null;          // 書いた順に 出す（つかうときだけ 作る）
  l.x = w / 2; l.y = h / 2;
  return l;
}

/** ひとつの 色で ぬりつぶした レイヤー */
export function newSolidLayer(name, w, h, color){
  const l = newLayer(name || 'いろ', []);
  l.kind = 'solid';
  l.pw = w; l.ph = h;
  l.color = color || '#F2A0B8';
  l.x = w / 2; l.y = h / 2;
  return l;
}

/* ちょうせいの かみ（AEの 調整レイヤー）。
   自分は 見えない。下に ある ものへ まとめて
   色の調整・ぼかしを かける ための 紙。
   四角を 小さく すれば、その ところ だけに かかる。 */
export function newAdjustLayer(name, w, h){
  const l = newLayer(name || 'ちょうせい', []);
  l.kind = 'adjust';
  l.pw = w; l.ph = h;
  l.x = w / 2; l.y = h / 2;
  l.bright = 1; l.contrast = 1; l.sat = 1; l.hue = 0;
  /* 画面ぜんたいに ひろがって いる ので、絵の上では さわれない ように
     して おく（下の 絵が えらべなく なって しまう）。
     場所や 大きさを 変えたい ときは カギを はずす。 */
  l.locked = true;
  return l;
}

export const isAdjust = (l) => !!l && l.kind === 'adjust';

export function newFolder(name){
  const f = newLayer(name || 'フォルダ', []);
  f.kind = 'folder';
  f.open = true;
  return f;
}

/** そのレイヤーが 直接入っているフォルダ（いちばん近い先祖のフォルダ） */
export function nearestFolder(project, layer){
  const byId = {};
  project.layers.forEach(l => byId[l.id] = l);
  let cur = layer, guard = 0;
  while(cur && cur.parent && guard++ < 200){
    const p = byId[cur.parent];
    if(!p) return null;
    if(isFolder(p)) return p;
    cur = p;
  }
  return null;
}

/** フォルダの中身（そのフォルダが いちばん近いフォルダ になるもの） */
export function membersOf(project, folder){
  return project.layers.filter(l => nearestFolder(project, l) === folder);
}

/**
 * 描く順番。手前から並べる。
 * フォルダは 自分の場所で 中身にすりかわる。
 */
export function drawOrder(project){
  const out = [];
  const emit = (l) => {
    if(isFolder(l)) membersOf(project, l).forEach(emit);
    else out.push(l);
  };
  project.layers.forEach(l => { if(!nearestFolder(project, l)) emit(l); });
  return out;
}

/** タイムラインに出す行。たたんでいるフォルダの中身は出さない */
export function treeRows(project){
  const rows = [];
  const walk = (l, depth) => {
    rows.push({ layer: l, depth });
    if(isFolder(l) && l.open !== false){
      membersOf(project, l).forEach(c => walk(c, depth + 1));
    }
  };
  project.layers.forEach(l => { if(!nearestFolder(project, l)) walk(l, 0); });
  return rows;
}

/**
 * えらんだレイヤーを 新しいフォルダに入れる。
 * フォルダの回転じくは みんなの まん中に置くので、回すと自然にまわる。
 * 見た目は変わらない（setParent が 中身の値を計算しなおす）。
 */
export function groupInto(project, ids, time, name){
  const want = new Set(ids);
  const targets = project.layers.filter(l => want.has(l.id));
  if(!targets.length) return null;

  // 親ごと選んでいるときは、親だけ動かせば子もついてくる
  const top = targets.filter(l => !targets.some(t => t.id !== l.id && isDescendant(project, l.id, t.id)));
  if(!top.length) return null;

  const poses = computeAll(project, time);
  let sx = 0, sy = 0, n = 0;
  top.forEach(l => { const p = poses[l.id]; if(p){ sx += p.m.tx; sy += p.m.ty; n++; } });

  const f = newFolder(name);
  if(n){ f.x = sx / n; f.y = sy / n; }

  /* フォルダの中へ 移すのは、えらんだものと その子・孫 ぜんぶ。
     子を おいていくと、その子は 遠くに のこったまま
     フォルダの中身として 数えられるので、重なり順が 入れかわってしまう。 */
  const inside = project.layers.filter(l =>
    top.includes(l) || top.some(t => isDescendant(project, l.id, t.id)));

  const at = Math.min(...inside.map(l => project.layers.indexOf(l)));
  project.layers.splice(at, 0, f);

  // 並び順は そのままに、フォルダのすぐ下へ かたまりで 寄せる
  const moved = project.layers.filter(l => inside.includes(l));
  moved.forEach(l => project.layers.splice(project.layers.indexOf(l), 1));
  project.layers.splice(project.layers.indexOf(f) + 1, 0, ...moved);

  // 親を つけかえるのは いちばん上の ものだけ（子は そのまま ついてくる）
  top.forEach(l => setParent(project, l, f.id, time));
  return f;
}

/** フォルダを ほどく。中身は その場に残る */
export function ungroup(project, folder, time){
  const kids = project.layers.filter(l => l.parent === folder.id);
  kids.forEach(k => setParent(project, k, folder.parent || null, time));
  const i = project.layers.indexOf(folder);
  if(i >= 0) project.layers.splice(i, 1);
  return kids.length;
}

/**
 * ☑ でえらんだものを、まとめて 1つの親につける。
 * 見た目は変わらない。輪になるもの（自分の子を親にする等）は とばす。
 * 戻り値は くっついた枚数。
 */
export function attachMany(project, ids, parentId, time){
  let n = 0;
  for(const id of ids){
    const l = project.layers.find(x => x.id === id);
    if(!l || l.id === parentId) continue;
    if(setParent(project, l, parentId, time)) n++;
  }
  return n;
}

/**
 * ほかのレイヤーの絵を、このレイヤーの「コマ」として取りこむ。
 * PSDだと 目のあいた絵・とじた絵が べつのレイヤーになっていることが多いので、
 * それを1枚にまとめないと まばたきが作れない。
 * 取りこんだレイヤーは 消える。
 */
export function mergeAsFrames(project, target, ids, time){
  /* コマに する 絵は、もともと べつべつの ところに 置いてある。
     （PSD の 目あき・目とじ は 大きさも 場所も ちがう）
     ただ ならべると、コマが 変わるたびに 絵が 飛んでしまう。
     そこで「取りこむ前は どこに 居たか」を コマごとに おぼえて、
     出す ときに その ぶん ずらす。 */
  const before = computeAll(project, time || 0);
  const tm = before[target.id] && before[target.id].m;

  let n = 0;
  for(const id of ids){
    if(id === target.id) continue;
    const l = project.layers.find(x => x.id === id);
    if(!l || isFolder(l) || !l.frames.length) continue;

    let off = null;
    if(tm && before[l.id]){
      const d = M.decompose(M.mul(M.inv(tm), before[l.id].m));
      // ほとんど 同じ ところなら おぼえない（データを ふやさない）
      if(Math.abs(d.x) > 0.01 || Math.abs(d.y) > 0.01 ||
         Math.abs(d.rot) > 0.01 ||
         Math.abs(d.scaleX - 1) > 0.001 || Math.abs(d.scaleY - 1) > 0.001){
        off = { dx: d.x, dy: d.y, rot: d.rot, sx: d.scaleX, sy: d.scaleY };
      }
    }

    l.frames.forEach(a => {
      if(target.frames.includes(a)) return;
      target.frames.push(a);
      if(off){
        target.frameOff = target.frameOff || {};
        target.frameOff[a] = off;
      }
    });
    // この子についていたものは、取りこみ先へ ひきつぐ
    project.layers.forEach(x => { if(x.parent === l.id) x.parent = target.id; });
    project.layers.splice(project.layers.indexOf(l), 1);
    n++;
  }
  return n;
}

/**
 * コマを バラして、また 1まいずつの レイヤーに もどす。
 *
 * まとめた ときに「もとは どこに 居たか」を おぼえてあるので、
 * それを つかって もとの 場所に もどす。
 * 1コマめは いまの レイヤーに のこす。
 *
 * 戻り値 … 出した レイヤーの ならび
 */
export function splitFrames(project, layer, time){
  const frames = layer.frames || [];
  if(frames.length < 2) return [];

  const at = project.layers.indexOf(layer);
  const off = layer.frameOff || {};
  const made = [];

  // 2コマめ から うしろを 外へ 出す（ならびは 上から 順）
  for(let i = frames.length - 1; i >= 1; i--){
    const aid = frames[i];
    const a = project.assets[aid];
    const l = newLayer((a && a.name) || (layer.name + ' ' + (i + 1)), [aid]);

    // 大きさ・かたむき・じく・親 は もとの レイヤーに そろえる
    l.x = layer.x; l.y = layer.y;
    l.rot = layer.rot;
    l.scaleX = layer.scaleX; l.scaleY = layer.scaleY;
    l.pivot = { x: layer.pivot.x, y: layer.pivot.y };
    l.parent = layer.parent;
    l.opacity = layer.opacity;

    // まとめた ときの ずれを もどす
    const o = off[aid];
    if(o){
      const m = M.mul(M.trs(l.x, l.y, l.rot, l.scaleX, l.scaleY),
                      M.trs(o.dx || 0, o.dy || 0, o.rot || 0,
                            o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy));
      const d = M.decompose(m);
      l.x = d.x; l.y = d.y; l.rot = d.rot;
      l.scaleX = d.scaleX; l.scaleY = d.scaleY;
    }

    project.layers.splice(at + 1, 0, l);
    made.unshift(l);
  }

  // のこすのは 1コマめだけ
  layer.frames = [frames[0]];
  delete layer.frameOff;
  // コマの 切りかえピンは もう いらない
  if(layer.tracks) delete layer.tracks.frame;

  return made;
}

/**
 * 親の じく（アンカー）を 動かしても 子が ずれないように、
 * 子の いまの見た目を おぼえてから 直す。
 * fn の中で 親の x/y/pivot を いじる。
 */
/**
 * じく（アンカー）を ずらす。絵も 子も 動かさない。
 *
 *   dax, day … 絵の 中で じくを どれだけ ずらすか（絵の ものさし）
 *
 * なぜ ここに 置くか
 *   じくを ずらすと、その レイヤーの ものさしの 原点が ずれる。
 *   見た目を 止めるには
 *     ・自分   … まわり方・大きさを 通した ぶんだけ 場所を 反対に ずらす
 *     ・子ども … 親の ものさしで ずれた ぶんだけ 反対に ずらす（いつも 同じ ぶん）
 *   自分の ずらし ぶんは まわり方で 変わる ので、
 *   うごきの キーフレーム 1つ 1つで 出し直す。
 *   （いまの 時こく だけで 出すと、ほかの 時こくで 絵が ずれる）
 */
export function moveAnchorKeepAll(project, layer, dax, day, time, setPivot){
  const tr = layer.tracks || {};
  const has = (c) => !!(tr[c] && tr[c].length);
  const moved = (c) => (tr[c] || []).map(k => k.t);

  /* まわり方・大きさが 変わる ところ ぜんぶ。
     ここで ずらし ぶんが 変わる。 */
  const set = new Set([...moved('rot'), ...moved('scaleX'), ...moved('scaleY'),
                       ...moved('x'), ...moved('y')]);
  const times = [...set].sort((a, b) => a - b);

  const worldShift = (t) => {
    const v = evalAt(layer, t);
    const m = M.trs(0, 0, v.rot, v.scaleX, v.scaleY);
    return { dx: m.a * dax + m.c * day, dy: m.b * dax + m.d * day, v };
  };

  if(times.length && (has('rot') || has('scaleX') || has('scaleY'))){
    /* まわりながら 動く ものは、キーフレームごとに 出し直す。
       x・y の キーフレームが まだ 無い ところにも 打って、
       その 時こくの 見た目を 止める。

       キーフレームと キーフレームの あいだも 見て おく。
       まわり方は なめらかな 線で つながって いる ので、
       はしだけ 合わせても 間が すこし ずれる。
       0.1秒 おきに 打って、間も そろえる。 */
    const fine = [];
    for(let i = 0; i < times.length; i++){
      fine.push(times[i]);
      const a = times[i], b = times[i + 1];
      if(b == null) continue;
      const n = Math.min(40, Math.floor((b - a) / 0.1));
      for(let j = 1; j <= n; j++){
        const t = +(a + (b - a) * j / (n + 1)).toFixed(3);
        if(t > a && t < b) fine.push(t);
      }
    }
    const want = fine.map(t => ({ t, ...worldShift(t) }));
    want.forEach(({ t, dx, dy, v }) => {
      setPin(layer, 'x', t, v.x + dx, 'smooth');
      setPin(layer, 'y', t, v.y + dy, 'smooth');
    });
    const now = worldShift(time);
    layer.x += now.dx; layer.y += now.dy;
  } else {
    const now = worldShift(time);
    layer.x += now.dx; layer.y += now.dy;
    shiftTrack(layer, 'x', now.dx);
    shiftTrack(layer, 'y', now.dy);
  }

  setPivot();

  /* 子どもは 親の ものさしの 中に いる。
     原点が (dax, day) ずれた ので、同じだけ 反対に ずらせば
     どの 時こくでも 動かない。 */
  project.layers.forEach(k => {
    if(k.parent !== layer.id) return;
    k.x -= dax; k.y -= day;
    shiftTrack(k, 'x', -dax);
    shiftTrack(k, 'y', -day);
  });
}

export function keepChildren(project, layer, time, fn){
  const kids = project.layers.filter(l => l.parent === layer.id);
  if(!kids.length){ fn(); return 0; }

  const before = computeAll(project, time);
  const world = {};
  const wasAt = {};
  kids.forEach(k => {
    if(!before[k.id]) return;
    world[k.id] = before[k.id].m;
    // いまの時間の 見え方（ピンが あれば ピンの値）
    wasAt[k.id] = { x: before[k.id].v.x, y: before[k.id].v.y };
  });

  fn();

  const after = computeAll(project, time);
  let n = 0;
  for(const k of kids){
    const w = world[k.id];
    if(!w || !after[layer.id]) continue;
    const d = M.decompose(M.mul(M.inv(after[layer.id].m), w));

    /* 場所は「どれだけ ずらすか」で 直す。
       うごきのピンが 打ってあると 素の値は 見られないので、
       ピンも 同じだけ ずらさないと その子だけ 動いてしまう。 */
    const dx = d.x - wasAt[k.id].x;
    const dy = d.y - wasAt[k.id].y;
    k.x += dx; k.y += dy;
    shiftTrack(k, 'x', dx);
    shiftTrack(k, 'y', dy);

    // まわり方・大きさは ピンが 無いときだけ 直す（じくの 移動では 変わらない）
    const tr = k.tracks || {};
    if(!(tr.rot && tr.rot.length)) k.rot = d.rot;
    if(!(tr.scaleX && tr.scaleX.length)) k.scaleX = d.scaleX;
    if(!(tr.scaleY && tr.scaleY.length)) k.scaleY = d.scaleY;
    n++;
  }
  return n;
}

/**
 * ☑ でえらんだ レイヤーを まとめて けす。
 * フォルダを けすときは 中身も いっしょに。
 * ぶら下がっていた ほかのレイヤーは 親を はずして その場に のこす。
 */
/** けす ことに なる レイヤーを ぜんぶ 出す（けす 前に かぞえる ため） */
export function willRemove(project, ids){
  const kill = new Set();
  const add = (id, deep) => {
    if(kill.has(id)) return;
    kill.add(id);
    const l = project.layers.find(x => x.id === id);
    const into = deep || (l && isFolder(l));
    if(into) project.layers.forEach(x => { if(x.parent === id) add(x.id, true); });
  };
  (ids || []).forEach(id => add(id, false));
  return [...kill];
}

export function removeLayers(project, ids){
  const kill = new Set();

  /* フォルダを けす ときは、中身を ぜんぶ いっしょに けす。

     ここで 気を つける ところ ―― 中身は フォルダの 直の 子 だけ とは かぎらない。
     「うごき追加」で 入れた キャラは
       フォルダ → 体 → 頭 → 前髪
     の ように つながって いる。フォルダの 子（体）しか たどらないと、
     頭より 先が 親なしで のこる（フォルダだけ ほどけた ように 見える）。
     だから フォルダの 中は どこまでも たどる。

     ふつうの レイヤーを けす ときは 子を のこす（AEと 同じ）。
     下の 行で 親を 外して、その場に のこる。 */
  const add = (id, deep) => {
    if(kill.has(id)) return;
    kill.add(id);
    const l = project.layers.find(x => x.id === id);
    const into = deep || (l && isFolder(l));
    if(into) project.layers.forEach(x => { if(x.parent === id) add(x.id, true); });
  };
  ids.forEach(id => add(id, false));

  project.layers = project.layers.filter(l => !kill.has(l.id));
  project.layers.forEach(l => { if(l.parent && kill.has(l.parent)) l.parent = null; });
  return kill.size;
}

/**
 * レイヤーを 写す（コピー）。
 * 絵そのもの（アセット）は 使いまわすので 重くならない。
 * 親子は、いっしょに写したものの中で つなぎ直す。
 */
/* 作業だけの ものは state.js に まとめてある（ふえたら そちらに 足す） */
const SKIPKEY = WORK_KEYS;

export function copyLayers(project, ids){
  const set = new Set(ids);
  const src = project.layers.filter(l => set.has(l.id));
  // あみ（mesh）と 描画用の配列は 持っていかない（張り直せる）
  return JSON.parse(JSON.stringify(src, (k, v) =>
    (SKIPKEY.has(k)) ? undefined : v));
}

/** 写したものを はりつける。すこし ずらして 手前に 置く */
export function pasteLayers(project, copied, opt = {}){
  if(!copied || !copied.length) return [];
  const shift = opt.shift == null ? 24 : opt.shift;
  const map = {};
  const made = copied.map(o => {
    const l = JSON.parse(JSON.stringify(o));
    map[o.id] = l.id = uid('L');
    l.pins = (l.pins || []).map(p => Object.assign({}, p));
    l.mesh = null; l._xy = null; l._hmesh = null; l._hbase = null; l._bxy = null;
    l.x += shift; l.y += shift;
    if(!/ のコピー$/.test(l.name)) l.name = l.name + ' のコピー';
    return l;
  });
  // 親子は 写した中だけで つなぎ直す。外の親は そのまま
  made.forEach(l => { if(l.parent && map[l.parent]) l.parent = map[l.parent]; });
  project.layers.unshift(...made);
  return made;
}

/**
 * レイヤーを ふくせい（1タップで コピー＆はりつけ）。
 *
 * 「はりつけ」と ちがって
 *   ・ずらさない（同じ 場所に かさなる）
 *   ・いちばん上ではなく、もとの すぐ上に 置く
 *   ・フォルダの中に いたら 同じ フォルダの中に 入る
 * ので、目の 左右を つくる ときなどに そのまま つかえる。
 *
 * 絵そのもの（アセット）は 使いまわすので、ふやしても 重くならない。
 */
export function duplicateLayers(project, ids){
  // フォルダを ふくせいするなら 中身も いっしょに
  const set = new Set();
  const add = (id) => {
    if(set.has(id)) return;
    set.add(id);
    const l = project.layers.find(x => x.id === id);
    if(l && isFolder(l)) project.layers.forEach(x => { if(x.parent === id) add(x.id); });
  };
  ids.forEach(add);
  if(!set.size) return [];

  // ならびを くずさないよう、もとの ならび順で 写す
  const order = project.layers.filter(l => set.has(l.id));
  const at = project.layers.indexOf(order[0]);

  const map = {};
  const made = order.map(o => {
    const l = JSON.parse(JSON.stringify(o, (k, v) =>
      (SKIPKEY.has(k)) ? undefined : v));
    map[o.id] = l.id = uid('L');
    l.pins = (l.pins || []).map(q => Object.assign({}, q));
    l.mesh = null; l._xy = null; l._hmesh = null; l._hbase = null; l._bxy = null;
    l.name = o.name + ' 2';
    return l;
  });
  // 写した 中どうしの おやこは つなぎ直す。外の親は そのまま ひきつぐ
  made.forEach(l => { if(l.parent && map[l.parent]) l.parent = map[l.parent]; });

  project.layers.splice(at, 0, ...made);
  return made;
}

/** そのレイヤーたち＋中身＋入っている フォルダ を ぜんぶ あつめる */
export function withKinAndFolders(project, ids){
  const set = new Set();
  const down = (id) => {
    if(set.has(id)) return;
    set.add(id);
    const l = project.layers.find(x => x.id === id);
    if(l && isFolder(l)) project.layers.forEach(x => { if(x.parent === id) down(x.id); });
  };
  ids.forEach(down);
  // 入れものの フォルダも 入れる（フォルダの 効果を かけたまま 焼くため）
  const byId = {};
  project.layers.forEach(l => byId[l.id] = l);
  [...set].forEach(id => {
    let l = byId[id], guard = 0;
    while(l && l.parent && guard++ < 64){ set.add(l.parent); l = byId[l.parent]; }
  });
  return set;
}
