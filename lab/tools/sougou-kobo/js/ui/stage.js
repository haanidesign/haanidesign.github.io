/* ステージ。絵を見せて、指で直接さわれるようにするところ。 */

import { kataStep, kataDone } from '../engine/bonekata.js?v=444';
import { newSway as newSwayK } from '../engine/puppet.js?v=444';
import { M, clamp } from '../engine/math.js?v=444';
import { cleanPath } from '../engine/path.js?v=444';
import { computeAll, pickLayer, hitsLayer, isFolder, membersOf,
         keepChildren, moveAnchorKeepAll, cornersOf } from '../engine/layer.js?v=444';
import { liveMasks } from '../engine/mask.js?v=444';
import { quadOfLayer, boxOf, snapTargets, snapMove, drawGuides, drawReadout, drawSafe } from './stagehelp.js?v=444';
import { glyphSpots, setOff, offOf } from '../moji/text.js?v=444';
import { S, beginEdit, commitEdit, edit, onChange, selected, frameAsset, frameImage } from '../state.js?v=444';
import { hasPins, setPin, valuesAt, pinChX, pinChY, shiftTrack } from '../engine/anim.js?v=444';
import { buildMesh, buildMeshRect, meshSizeFor, newPin, precompute, needsPrecompute, deform, strokeMesh,
         bendChain } from '../engine/puppet.js?v=444';
import { createRenderer } from '../render/renderer.js?v=444';
import { attachInput } from './input.js?v=444';
import { bubbleGeom } from '../engine/talk.js?v=444';
import { newStroke, paintDirty } from '../engine/paint.js?v=444';
import { newCage, idxAt, restAt, movePoint, quadOf, setQuad,
         resetCage, cageFlat, cageHasKeys, cageKeys,
         cageToTime, paintLock, hasLock, transformLock,
         copyPts, setPts } from '../engine/warp.js?v=444';

import { camOf, camMatrix, depthLen, isCam, withShake } from '../engine/camera.js?v=444';
import { inCamView } from '../render/camview.js?v=444';
import { ORBIT_MAX } from '../engine/camera.js?v=444';

/* ---- 作業中の 画質 ----
   絵を のせると、毎コマ ぜんぶ 描き直すのが おもい。
   作って いる あいだだけ 小さく 描いて、画面で ひきのばす。
   書き出す ときは 作品の 大きさで 焼くので、ここは 関係ない。 */
export const QUAL = [
  [1, 'きれい'], [0.75, 'ふつう'], [0.55, 'かるい'], [0.4, 'とても かるい']
];
const QKEY = 'sougou-kobo.quality';
let qual = 1;
try{
  const v = parseFloat(localStorage.getItem(QKEY));
  if(v > 0.2 && v <= 1) qual = v;
}catch(e){}
export const quality = () => qual;
export function setQuality(v){
  qual = Math.min(1, Math.max(0.3, +v || 1));
  try{ localStorage.setItem(QKEY, String(qual)); }catch(e){}
}
export function qualName(){
  const hit = QUAL.find(x => Math.abs(x[0] - qual) < .02);
  return hit ? hit[1] : 'きれい';
}
export function nextQuality(){
  const i = QUAL.findIndex(x => Math.abs(x[0] - qual) < .02);
  return QUAL[(i + 1 + QUAL.length) % QUAL.length][0];
}

/** 骨の 型を 打ち おわった とき。ゆれる 型なら ゆれを つける */
export function finishKata(l){
  const g = S.boneGuide;
  if(!g) return;
  S.boneGuide = null;
  if(g.kata.sway && l && l.pins && l.pins.length >= 2){
    edit('ゆれを つける', () => { l.sway = Object.assign(newSwayK(), { on: true }); });
  }
  if(kataNotify) kataNotify(g, l);
}
let kataNotify = null;
export const setKataNotify = (fn) => { kataNotify = fn; };

export function createStage(canvas, host, toast, onTraced, onGesture){
  const R = createRenderer(canvas);
  let poses = {};
  let handles = null;
  let drag = null;
  let viewStart = null;
  let pinchWarp = null;      // 2本指で かたまりを うごかしている とちゅう
  let pinchCam = null;       // のぞき窓を つまんで 引き／アップ している とちゅう

  /* 指の うごき（キャンバスの ドット）を、カメラを かける 前の 長さに もどす。
     カメラで 2ばいに 寄って いる ときは、指を 100 動かすと
     絵は 200 動いて 見える。その ぶんを 割りもどす。 */
  function unCam(l, dx, dy){
    const cam = camOf(S.proj, S.time);
    if(!cam || isCam(l)) return { x: dx, y: dy };
    const cm = camMatrix(withShake(valuesAt(cam, S.time), cam, S.time, S.proj),
                         S.proj.w / 2, S.proj.h / 2, depthLen(valuesAt(l, S.time)));
    return M.dir(M.inv(cm), dx, dy);
  }

  /* ---- 画面と座標 ---- */
  function resize(){
    const r = host.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2) * quality();
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    const oldW = canvas.width, oldH = canvas.height;

    canvas.width = w;
    canvas.height = h;
    canvas.style.width = r.width + 'px';
    canvas.style.height = r.height + 'px';

    /* 見え方（S.view）は キャンバスの ドットで もって いる。
       画質を 変えると ドットの 数が 変わる ので、そのままだと
       絵の 場所も 大きさも ずれる。同じ ぶんだけ かけ直して、
       画面の 見た目は 動かさない ように する。 */
    if(oldW > 1 && oldH > 1 && (oldW !== w || oldH !== h)){
      const kx = w / oldW, ky = h / oldH;
      const k = Math.min(kx, ky);
      S.view.z *= k;
      S.view.x *= kx;
      S.view.y *= ky;
    }
  }

  function fit(){
    const z = Math.min(canvas.width / S.proj.w, canvas.height / S.proj.h) * 0.88;
    S.view.z = z;
    S.view.x = (canvas.width  - S.proj.w * z) / 2;
    S.view.y = (canvas.height - S.proj.h * z) / 2;
  }

  const toCanvas = (p) => ({
    x: (p.x - S.view.x) / S.view.z,
    y: (p.y - S.view.y) / S.view.z
  });

  /* のぞき窓（右上の カメラの 小さい 図）を いま さわれるか。
     ペイント中・ワープ中 などは 出して いない ので さわれない。 */
  function camWidget(){
    if(S.paintMode || S.warpMode || S.traceMode || S.pinMode) return null;
    return camOf(S.proj, S.time);
  }
  /* のぞき窓の 上か（p は 画面の 生の ドット） */
  function onCamWidget(p){
    return !!camWidget() && inCamView(canvas, p.x, p.y);
  }
  /** 板を たおせる かぎり。真横まで 行くと 線に なって 見えなく なる */
  const TILT_MAX = 80;

  /** カメラの ズームの かぎり（設定の スライダーと そろえる） */
  const CAM_Z_MIN = 0.2, CAM_Z_MAX = 4;

  /* ホイールで 引き・アップ。
     1こま ずつ もどす に なると「1回 まわしただけ」を もどすのに
     何回も おす ことに なる ので、まわし終わってから 1つに まとめる。 */
  let camWheelT = null;
  function camZoomTo(cam, z){
    if(camWheelT) clearTimeout(camWheelT);
    else beginEdit('カメラの 引き・アップ');
    cam.scaleX = z; cam.scaleY = z;
    liveKey(cam, ['scaleX', 'scaleY']);
    camWheelT = setTimeout(() => {
      camWheelT = null;
      commitEdit();
    }, 400);
    onChange();
  }

  /* 💬 吹き出しの つまみ。からだの まん中と しっぽの さきに 小さな まる。
     ここを つかめば 動かせる、と わかる ように する。 */
  function drawBubbleGrips(l){
    if(l.kind !== 'talk' || !l.talk || l.talk.shape !== 'bubble') return;
    const pose = poses[l.id];
    if(!pose) return;
    const asset = frameAsset(l, 0);
    if(!asset) return;
    const G = bubbleGeom(l.talk, asset.w, asset.h);
    const ctx = R.ctx;
    const toScreen = (x, y) => {
      const q = M.apply(pose.m, x - asset.w * l.pivot.x, y - asset.h * l.pivot.y);
      return { x: q.x * S.view.z + S.view.x, y: q.y * S.view.z + S.view.y };
    };
    const dpr = canvas.width / Math.max(1, canvas.clientWidth || canvas.width);
    const r = 8 * dpr;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.lineWidth = 2 * dpr;
    const dot = (pt, color) => {
      ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#1E1C14'; ctx.stroke();
    };
    /* からだの つまみは 字に かからない ように 上の ふちに 置く
       （からだの どこを つかんでも 動く。これは 目じるし） */
    const c = toScreen(G.cx, G.cy - G.ry), tip = toScreen(G.tipX, G.tipY);
    dot(c, '#FFFFFF');
    dot(tip, '#E1DD60');
    ctx.restore();
  }

  /* ---- 描画 ---- */
  function draw(){
    poses = R.draw(S.proj, S.imgs, S.time, S.view);
    const l = selected();
    if(S.pinMode && l){
      drawPuppet(l);
      handles = null;                 // ピンモード中は枠のハンドルを出さない
    } else if(S.traceMode || S.paintMode || S.warpMode){
      handles = null;                 // なぞり中・ペイント中も 枠は 出さない
    } else {
      handles = l && l.visible ? R.drawSelection(S.proj, l, poses, S.view) : null;
    }
    if(S.warpMode && l) drawCage(l);
    if(l) drawMask(l);
    if(l && !S.pinMode && !S.traceMode && !S.paintMode && !S.warpMode) drawBubbleGrips(l);
    if(isCam(l)) drawCamPath(l);
    if(S.traceMode) drawTraceZone();
    if(S.tracePts) drawTrace();
    /* カメラが ある あいだは、そとから 見た 図を すみに 出す。
       ここを なぞると カメラが まわりこむ ので、
       カメラの 行を えらんで いなくても つかえる ように して ある。
       （ペイント中・ワープ中 は 絵の じゃまに なる ので 出さない） */
    if(camWidget()) R.camView(S.proj, S.time, l ? l.id : null);
    if(l && l.kind === 'moji' && !S.pinMode && !S.traceMode && !S.paintMode && !S.warpMode) drawGlyphBoxes(l);
    if(S.guide) drawSafe(R.ctx, S.view, S.proj, S.guide);
    if(S._guides) drawGuides(R.ctx, S.view, S.proj, S._guides);
    if(S._readout) drawReadout(R.ctx, S._readout.text, S._readout.p);
  }

  /* ---- 🔤 動く文字の 1文字ずつ（Lyrica の 文字オフセット）----
     えらんで いる 動く文字の 字ごとに うすい わくを 出す。
     わくを タップ ＝ その 字を えらぶ（もう一度で はずす）。
     えらんだ 字を つまむと、その 字だけ 動く。 */
  function mjSel(l){
    if(!l || l.kind !== 'moji') return [];
    if(S.mjCharLayer !== l.id) return [];
    return S.mjChars || [];
  }
  function glyphRects(l){
    const pose = poses[l.id] || livePoses()[l.id];
    if(!pose || !l._mjC) return null;
    let spots;
    try{ spots = glyphSpots(l._mjC.getContext('2d'), l.moji); }catch(e){ return null; }
    const w = l.pw || S.proj.w, h = l.ph || S.proj.h;
    return { pose, w, h, spots: spots.map(s => ({ idx: s.idx, ch: s.ch,
      x0: w / 2 + s.x - s.w / 2, x1: w / 2 + s.x + s.w / 2,
      y0: h / 2 + s.y - s.h / 2, y1: h / 2 + s.y + s.h / 2 })) };
  }
  function glyphAt(l, cp){
    if(!l || l.kind !== 'moji') return null;
    const G = glyphRects(l); if(!G) return null;
    const ip = toImage(l, G.pose, cp); if(!ip) return null;
    const pad = 6 / Math.max(0.05, S.view.z);
    let best = null, bd = Infinity;
    for(const r of G.spots){
      if(ip.x < r.x0 - pad || ip.x > r.x1 + pad || ip.y < r.y0 - pad || ip.y > r.y1 + pad) continue;
      const d = Math.hypot(ip.x - (r.x0 + r.x1) / 2, ip.y - (r.y0 + r.y1) / 2);
      if(d < bd){ bd = d; best = r; }
    }
    return best;
  }
  function drawGlyphBoxes(l){
    const G = glyphRects(l); if(!G) return;
    const sel = mjSel(l);
    const ctx = R.ctx, z = S.view.z;
    ctx.save();
    ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
    for(const r of G.spots){
      const on = sel.includes(r.idx);
      const q = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]
        .map(([x, y]) => fromImage(l, G.pose, { x, y }));
      if(q.some(v => !v)) continue;
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y); for(let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y); ctx.closePath();
      if(on){ ctx.fillStyle = 'rgba(225,221,96,.28)'; ctx.fill(); }
      ctx.setLineDash(on ? [] : [4 / z, 3 / z]);
      ctx.lineWidth = (on ? 2.5 : 1) / z;
      ctx.strokeStyle = on ? '#E1DD60' : 'rgba(255,254,247,.75)';
      ctx.stroke();
      if(!on){ ctx.strokeStyle = 'rgba(30,28,20,.45)'; ctx.lineDashOffset = 3.5 / z; ctx.stroke(); ctx.lineDashOffset = 0; }
    }
    ctx.restore();
  }
  let downWasSel = false;

  /* ---------- 🎥 カメラの みち ----------

     カメラは 絵に 出ない ので、キーフレームを うっても
     「どこを どう 通るのか」が まったく 見えなかった。
     えらんで いる あいだ、通り道と キーフレームの 点を 出す。
     点は つまんで 動かせる（キーフレームの 場所を 直に なおせる）。

     出す のは よこ・たての 通り道。前後（ドリー）は
     右上の のぞき窓の ほうで 見える。 */
  function camPinTimes(cam){
    const tr = cam.tracks || {};
    const set = new Set();
    ['x', 'y'].forEach(ch => (tr[ch] || []).forEach(k => set.add(+k.t.toFixed(3))));
    return [...set].sort((a, b) => a - b);
  }

  function camPathPts(cam){
    const ts = camPinTimes(cam);
    if(ts.length < 2) return null;
    const a = ts[0], b = ts[ts.length - 1];
    const n = Math.max(24, Math.min(160, Math.round((b - a) * 30)));
    const out = [];
    for(let i = 0; i <= n; i++){
      const t = a + (b - a) * (i / n);
      const v = valuesAt(cam, t);
      out.push({ x: v.x, y: v.y });
    }
    return out;
  }

  function drawCamPath(cam){
    const line = camPathPts(cam);
    if(!line) return;
    const ctx = R.ctx, z = S.view.z;
    ctx.save();
    ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);

    ctx.beginPath();
    ctx.moveTo(line[0].x, line[0].y);
    for(let i = 1; i < line.length; i++) ctx.lineTo(line[i].x, line[i].y);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 6 / z; ctx.strokeStyle = 'rgba(30,28,20,.35)'; ctx.stroke();
    ctx.setLineDash([10 / z, 7 / z]);
    ctx.lineWidth = 2.5 / z; ctx.strokeStyle = '#E1DD60'; ctx.stroke();
    ctx.setLineDash([]);

    // キーフレームの 点。いまの 時こくに いちばん 近い ものは 大きく
    const ts = camPinTimes(cam);
    ts.forEach(t => {
      const v = valuesAt(cam, t);
      const now = Math.abs(t - S.time) < 0.05;
      const r = (now ? 11 : 8) / z;
      ctx.beginPath(); ctx.arc(v.x, v.y, r, 0, 7);
      ctx.fillStyle = now ? '#F2A0B8' : '#E1DD60';
      ctx.fill();
      ctx.lineWidth = 3 / z; ctx.strokeStyle = '#FFFEF7'; ctx.stroke();
      ctx.lineWidth = 1.6 / z; ctx.strokeStyle = '#1E1C14'; ctx.stroke();
    });

    // いま カメラが いる ところ
    const vc = valuesAt(cam, S.time);
    ctx.beginPath();
    ctx.moveTo(vc.x - 16 / z, vc.y); ctx.lineTo(vc.x + 16 / z, vc.y);
    ctx.moveTo(vc.x, vc.y - 16 / z); ctx.lineTo(vc.x, vc.y + 16 / z);
    ctx.lineWidth = 4 / z; ctx.strokeStyle = '#FFFEF7'; ctx.stroke();
    ctx.lineWidth = 2 / z; ctx.strokeStyle = '#1E1C14'; ctx.stroke();
    ctx.restore();
  }

  /** カメラの みちの 点を つまんだか（キャンバスざひょう） */
  function hitCamPin(cam, cp){
    const r = 20 / S.view.z;
    const ts = camPinTimes(cam);
    for(const t of ts){
      const v = valuesAt(cam, t);
      if(Math.hypot(cp.x - v.x, cp.y - v.y) < r) return t;
    }
    return null;
  }

  /* えらんで いる レイヤーの ✂ マスクの 形を 点線で 出す。
     出して おかないと、どこを ぬいたのか あとで わからない。 */
  function drawMask(l){
    const ms = liveMasks(l);
    if(!ms.length) return;
    const pose = poses[l.id];
    if(!pose) return;
    const anim = pose.v.maskPts || null;

    const ctx = R.ctx, z = S.view.z;
    ms.forEach((m, mi) => {
      const src = (anim && anim[mi]) || m.pts;
      let pts;
      if(isFolder(l)){
        pts = src;                                  // 画面の ざひょう そのまま
      } else {
        const a = frameAsset(l, pose.v.frame);
        if(!a) return;
        const pvx = (l.pivot && l.pivot.x != null) ? l.pivot.x : 0.5;
        const pvy = (l.pivot && l.pivot.y != null) ? l.pivot.y : 0.5;
        pts = src.map(p => M.apply(pose.m, p.x - a.w * pvx, p.y - a.h * pvy));
      }

      ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for(let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.closePath();
      ctx.setLineDash([8 / z, 6 / z]);
      ctx.lineWidth = 3 / z;
      ctx.strokeStyle = 'rgba(255,254,247,.9)';
      ctx.stroke();
      ctx.lineWidth = 1.5 / z;
      // ぬく マスクは 赤っぽく（たす ものと 見わけ が つくように）
      ctx.strokeStyle = (m.mode === 'sub') ? '#D45B7F' : '#5B7FD4';
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }

  /* ---------- ワープ・自由変形の かご ---------- */
  /** 筆の 太さ（絵の中の ドット） */
  function brushR(l){
    const cg = l.cage;
    if(!cg) return 40;
    return Math.max(6, Math.min(cg.w, cg.h) * S.lockBrush);
  }
  /** かごの あみの目 → キャンバスの ざひょう */
  function cageToCanvas(l, pose, p){
    // フォルダの かごは キャンバスの ざひょう そのもの
    if(isFolder(l)) return { x: p.x, y: p.y };
    const asset = frameAsset(l, pose.v.frame);
    if(!asset) return null;
    return M.apply(pose.m, p.x - asset.w * l.pivot.x, p.y - asset.h * l.pivot.y);
  }

  function drawCage(l){
    if(!l.cage) return;
    const pose = poses[l.id] || livePoses()[l.id];
    if(!pose) return;
    const ctx = R.ctx;
    /* キーフレームが うって あれば その 時こくの 形を 出す */
    const cg = (pose.v.cagePts && S.warpDrag !== l.id)
      ? { w:l.cage.w, h:l.cage.h, cols:l.cage.cols, rows:l.cage.rows, pts: pose.v.cagePts }
      : l.cage;
    const at = (i, j) => cageToCanvas(l, pose, cg.pts[idxAt(cg, i, j)]);

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const z = S.view.z;
    const P = (p) => ({ x: p.x * z + S.view.x, y: p.y * z + S.view.y });

    // あみの すじ
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(30,28,20,.35)';
    for(let j = 0; j <= cg.rows; j++){
      ctx.beginPath();
      for(let i = 0; i <= cg.cols; i++){
        const q = P(at(i, j));
        i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
      }
      ctx.stroke();
    }
    for(let i = 0; i <= cg.cols; i++){
      ctx.beginPath();
      for(let j = 0; j <= cg.rows; j++){
        const q = P(at(i, j));
        j ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
      }
      ctx.stroke();
    }

    // 四すみの わく（自由変形の めじるし）
    const corners = [[0,0],[cg.cols,0],[cg.cols,cg.rows],[0,cg.rows]];
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#E24A4A';
    ctx.beginPath();
    corners.forEach(([i, j], k) => {
      const q = P(at(i, j));
      k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
    });
    ctx.closePath();
    ctx.stroke();

    // つまむ ところ
    const dot = (q, r, fill) => {
      ctx.beginPath();
      ctx.rect(q.x - r, q.y - r, r * 2, r * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#1E1C14';
      ctx.stroke();
    };
    if(S.warpMode === 'warp' || S.warpMode === 'lock'){
      const lock = l.cage.lock || [];
      for(let j = 0; j <= cg.rows; j++){
        for(let i = 0; i <= cg.cols; i++){
          const k = idxAt(cg, i, j);
          const on = S.warpSel === k;
          // かためた 目は 赤。引っぱっても 動かない
          const col = lock[k] ? '#E24A4A' : (on ? '#F2A0B8' : '#7B61E8');
          dot(P(at(i, j)), on ? 9 : 6, col);
        }
      }
      /* かためた ところを 赤く ぼんやり ぬる（どこを 止めたか 見える） */
      if(hasLock(l.cage)){
        ctx.fillStyle = 'rgba(226,74,74,.18)';
        for(let j = 0; j < cg.rows; j++){
          for(let i = 0; i < cg.cols; i++){
            const c4 = [[i,j],[i+1,j],[i+1,j+1],[i,j+1]];
            if(!c4.every(([a, b]) => lock[idxAt(cg, a, b)])) continue;
            ctx.beginPath();
            c4.forEach(([a, b], n) => {
              const q = P(at(a, b));
              n ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y);
            });
            ctx.closePath();
            ctx.fill();
          }
        }
      }
      /* 2本指で うごかして いる あいだ、いま 何度／何% かを 出す */
      if(S.warpHint){
        let sx = 0, sy = 0, n = 0;
        (l.cage.lock || []).forEach((on, k) => {
          if(!on) return;
          const q = P(cageToCanvas(l, pose, cg.pts[k]));
          sx += q.x; sy += q.y; n++;
        });
        if(n){
          const x = sx / n, y = sy / n;
          ctx.font = '700 16px "M PLUS Rounded 1c", sans-serif';
          ctx.textAlign = 'center';
          const w = ctx.measureText(S.warpHint).width + 20;
          ctx.fillStyle = 'rgba(30,28,20,.85)';
          ctx.beginPath();
          ctx.roundRect(x - w / 2, y - 46, w, 28, 14);
          ctx.fill();
          ctx.fillStyle = '#E1DD60';
          ctx.fillText(S.warpHint, x, y - 27);
        }
      }

      // 筆の わっか
      if(S.warpMode === 'lock' && S.brushAt){
        const q = P(cageToCanvas(l, pose, S.brushAt));
        const rr = brushR(l) * S.view.z * (pose.v.scaleX || 1);
        ctx.beginPath();
        ctx.arc(q.x, q.y, rr, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = S.lockErase ? 'rgba(30,28,20,.7)' : 'rgba(226,74,74,.9)';
        ctx.stroke();
      }
    } else {
      corners.forEach(([i, j]) => dot(P(at(i, j)), 10, '#E24A4A'));
    }
    ctx.restore();
  }

  /** さわった ところに いちばん 近い あみの目 */
  function pickCagePoint(l, cp, onlyCorners){
    if(!l.cage) return -1;
    const pose = poses[l.id] || livePoses()[l.id];
    if(!pose) return -1;
    const cg = (pose.v.cagePts && S.warpDrag !== l.id)
      ? { w:l.cage.w, h:l.cage.h, cols:l.cage.cols, rows:l.cage.rows, pts: pose.v.cagePts }
      : l.cage;
    const list = [];
    if(onlyCorners){
      [[0,0],[cg.cols,0],[cg.cols,cg.rows],[0,cg.rows]]
        .forEach(([i, j]) => list.push(idxAt(cg, i, j)));
    } else {
      for(let k = 0; k < cg.pts.length; k++) list.push(k);
    }
    let best = -1, bd = Infinity;
    const near = 26 / Math.max(0.05, S.view.z);      // 指の 太さ ぶん
    for(const k of list){
      const q = cageToCanvas(l, pose, cg.pts[k]);
      if(!q) continue;
      const d = Math.hypot(q.x - cp.x, q.y - cp.y);
      if(d < bd){ bd = d; best = k; }
    }
    return bd <= near ? best : -1;
  }

  /* スマホは 画面の はしから 指を すべらせると「もどる」に なる。
     ページからは 止められないので、
     「ここより 内がわから はじめてね」という わくを 出す。 */
  const EDGE = 26;                    // はしから これくらいは 危ない

  function drawTraceZone(){
    const ctx = R.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const w = canvas.width, h = canvas.height;
    const dpr = w / (canvas.clientWidth || w);
    const m = EDGE * dpr;
    ctx.setLineDash([12 * dpr, 9 * dpr]);
    ctx.lineWidth = 3 * dpr;
    ctx.strokeStyle = 'rgba(242,160,184,.85)';
    ctx.strokeRect(m, m, w - m * 2, h - m * 2);
    ctx.setLineDash([]);
    ctx.restore();
  }

  /** さわった ところが 画面の はしすぎないか */
  function nearEdge(p){
    const r = canvas.getBoundingClientRect();
    return (p.x - r.left) < EDGE || (r.right - p.x) < EDGE;
  }

  /** なぞった みちを 出す */
  function drawTrace(){
    const pts = S.tracePts;
    if(!pts || pts.length < 2) return;
    const ctx = R.ctx, z = S.view.z;
    ctx.save();
    ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for(let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.lineWidth = 7 / z; ctx.strokeStyle = 'rgba(255,254,247,.9)'; ctx.stroke();
    ctx.lineWidth = 4 / z; ctx.strokeStyle = '#F2A0B8'; ctx.stroke();
    // はじめと おわり
    const mark = (p, fill) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 9 / z, 0, 7);
      ctx.fillStyle = fill; ctx.fill();
      ctx.lineWidth = 3 / z; ctx.strokeStyle = '#FFFEF7'; ctx.stroke();
      ctx.lineWidth = 1.6 / z; ctx.strokeStyle = '#1E1C14'; ctx.stroke();
    };
    mark(pts[0], '#7AC4A0');
    mark(pts[pts.length - 1], '#E1DD60');
    ctx.restore();
  }

  /** ピンモード中の見た目：あみと、刺さっているパペットピン */
  function drawPuppet(l){
    const pose = poses[l.id]; if(!pose) return;
    const folder = isFolder(l);
    const asset = folder ? null : frameAsset(l, pose.v.frame);
    if(!folder && !asset) return;
    const ctx = R.ctx, z = S.view.z;
    const v = valuesAt(l, S.time);

    /* パペットピンが 1本も 無いときは 何も 出ないので、どこを おせば よいか
       分からなかった。絵の わくを 点線で 出しておく。
       （フォルダは キャンバス ぜんたいが 絵） */
    ctx.save();
    ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
    let q = null;
    if(folder){
      q = [{x:0,y:0},{x:S.proj.w,y:0},{x:S.proj.w,y:S.proj.h},{x:0,y:S.proj.h}];
    } else {
      q = cornersOf(l, pose.m, asset);
    }
    if(q){
      ctx.beginPath();
      ctx.moveTo(q[0].x, q[0].y);
      for(let i = 1; i < 4; i++) ctx.lineTo(q[i].x, q[i].y);
      ctx.closePath();
      ctx.setLineDash([10 / z, 7 / z]);
      ctx.lineWidth = 4 / z; ctx.strokeStyle = 'rgba(255,254,247,.9)'; ctx.stroke();
      ctx.lineWidth = 2 / z; ctx.strokeStyle = '#F2A0B8'; ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    if(l.mesh && v.pins.length){
      ctx.save();
      ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
      if(!folder){
        // フォルダの あみは キャンバスの ざひょう そのままなので、
        // レイヤーの 置きかたを かけない
        const m = pose.m;
        ctx.transform(m.a, m.b, m.c, m.d, m.tx, m.ty);
        ctx.translate(-asset.w * l.pivot.x, -asset.h * l.pivot.y);
      }
      if(needsPrecompute(l.mesh, v.pins, l.stiff)) precompute(l.mesh, v.pins, l.stiff);
      const n = l.mesh.verts.length;
      const xy = new Float32Array(n * 2);
      deform(l.mesh, v.pins, xy);
      // あみは 絵の じゃまに ならないよう うすく 細く
      strokeMesh(ctx, l.mesh, xy, 0.7 / (z * (folder ? 1 : (pose.v.scaleX || 1))), 'rgba(30,28,20,.10)');
      ctx.restore();
    }

    ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
    l.pins.forEach((p, i) => {
      const vp = v.pins[i] || p;
      const at = fromImage(l, pose, { x: p.u + vp.dx, y: p.v + vp.dy });
      if(!at) return;
      const sel = i === S.pinSel;
      const r = (sel ? 12 : 10) / z;
      ctx.beginPath();
      // かんせつは 四角。ひと目で 折れる所だと分かるように
      if(p.joint) ctx.rect(at.x - r, at.y - r, r * 2, r * 2);
      else ctx.arc(at.x, at.y, r, 0, 7);
      ctx.fillStyle = p.type === 'fix' ? '#7AC4A0' : p.joint ? '#E1DD60' : '#F2A0B8';
      ctx.fill();
      ctx.lineWidth = 4 / z; ctx.strokeStyle = '#FFFEF7'; ctx.stroke();
      ctx.lineWidth = 2.4 / z; ctx.strokeStyle = '#1E1C14'; ctx.stroke();
      if(p.type === 'fix'){
        ctx.beginPath();
        ctx.moveTo(at.x - 5/z, at.y); ctx.lineTo(at.x + 5/z, at.y);
        ctx.moveTo(at.x, at.y - 5/z); ctx.lineTo(at.x, at.y + 5/z);
        ctx.lineWidth = 2.4 / z; ctx.stroke();
      }
    });
  }

  /* さわられた時点の配置。描画を待たずにその場で出す。
     （タブが裏にいると requestAnimationFrame が止まるので、
       直前の描画結果に頼ると最初のタップが効かなくなる） */
  function livePoses(){
    poses = computeAll(S.proj, S.time);
    return poses;
  }

  /* さわった場所にあるレイヤー。
     いま選んでいるものが指の下にあれば、それを優先する。
     そうしないと、重なった手前のレイヤーに毎回さらわれて狙ったものを動かせない。 */
  function pickPreferSelected(cp, P){
    const cur = selected();
    /* いま えらんで いる ものは、わくの 中なら どこでも そのまま。

       すけて いる ところを のぞく 見かた（v210）を えらんで いる ものにも
       かけると、かたむけ・大きさを いじって いる さいちゅうに
       わくの 中の すけた ところを さわった だけで、
       べつの レイヤーに 持って いかれて しまう。
       ＝「設定中の わくを つかみたい のに ちがうのを つかむ」 */
    if(hitsLayer(cur, P[cur && cur.id], S.proj.assets, cp.x, cp.y)) return cur;

    // フォルダは 絵を持たないので、中身のどれかに さわったら フォルダのままにする。
    // そうしないと フォルダを つかんで動かせない。
    if(isFolder(cur) && membersOf(S.proj, cur)
        .some(k => hitsLayer(k, P[k.id], S.proj.assets, cp.x, cp.y))) return cur;

    return pickLayer(S.proj, P, S.proj.assets, cp.x, cp.y, S.imgs);
  }

  /* ================= パペットピン ================= */

  /** キャンバス座標 → その絵の中の座標 */
  function toImage(l, pose, cp){
    // フォルダは キャンバス ぜんたいが 絵。さわった所が そのまま 絵の中の点
    if(isFolder(l)) return { x: cp.x, y: cp.y };
    const asset = frameAsset(l, pose.v.frame);
    if(!asset) return null;
    const inv = M.inv(pose.m);
    const p = M.apply(inv, cp.x, cp.y);
    /* あみで ゆがめても、レイヤーの 中の ものさしは 変わらない。
       ゆがんだ 絵は「同じ ものさしの ちがう 場所」に 出ているだけ なので、
       ここで 出る 数は そのまま キーフレームに つかえる
       （パペットピンは ゆがめた あとの 形に ささる）。 */
    return { x: p.x + asset.w * l.pivot.x, y: p.y + asset.h * l.pivot.y };
  }

  /** 絵の中の座標 → キャンバス座標 */
  function fromImage(l, pose, ip){
    // フォルダは キャンバスの ざひょう そのもの
    if(isFolder(l)) return { x: ip.x, y: ip.y };
    const asset = frameAsset(l, pose.v.frame);
    if(!asset) return null;
    return M.apply(pose.m, ip.x - asset.w * l.pivot.x, ip.y - asset.h * l.pivot.y);
  }

  /** パペットピンを刺すとき、まだあみが無ければ張る */
  function ensureMesh(l){
    if(l.mesh) return true;
    if(isFolder(l)){
      /* フォルダは 絵を 持たないので、キャンバス ぜんたいを
         1まいの 絵と みなして あみを 張る。
         パペットピンの ものさしは キャンバスの ドット。 */
      const long = Math.max(S.proj.w, S.proj.h);
      const n = 16;
      const cols = Math.max(2, Math.round(n * S.proj.w / long));
      const rows = Math.max(2, Math.round(n * S.proj.h / long));
      l.mesh = buildMeshRect(S.proj.w, S.proj.h, cols, rows);
      return true;
    }
    const img = frameImage(l, 0);
    if(!img || !img.complete) return false;
    const { cols, rows } = meshSizeFor(img);
    /* コマが 何まいか ある もの（口パクなど）は、ぜんぶの コマを
       かさねた 形に あみを 張る。1まいめ だけから 張ると、
       口を あけた コマが あみの 外に なって 出て こない。 */
    const all = [];
    for(let i = 0; i < (l.frames ? l.frames.length : 0); i++){
      const im = frameImage(l, i);
      if(im && im.complete) all.push(im);
    }
    l.mesh = buildMesh(all.length ? all : img, cols, rows);
    l._meshN = l.frames ? l.frames.length : 0;
    return true;
  }

  /** いま指の下にあるキーフレーム（画面上の距離で判定） */
  function pickPin(l, pose, cp){
    if(!l.pins || !l.pins.length) return -1;
    const v = valuesAt(l, S.time);
    const r = 22 / S.view.z;
    let best = -1, bd = r;
    l.pins.forEach((p, i) => {
      const vp = v.pins[i] || p;
      const at = fromImage(l, pose, { x: p.u + vp.dx, y: p.v + vp.dy });
      if(!at) return;
      const d = Math.hypot(at.x - cp.x, at.y - cp.y);
      if(d < bd){ bd = d; best = i; }
    });
    return best;
  }

  /** ピンモード中にタップしたとき：刺す か けす */
  function tapInPinMode(cp){
    const l = selected();
    if(!l) return toast('レイヤーをえらんでね');
    if(l.locked) return toast('🔒 カギが かかっています');
    const P = livePoses();
    const pose = P[l.id]; if(!pose) return;

    const i = pickPin(l, pose, cp);
    if(S.pinKind === 'del'){
      if(i < 0) return;
      edit('キーフレームを削除', () => {
        const pin = l.pins[i];
        delete (l.tracks || {})[pinChX(pin.id)];
        delete (l.tracks || {})[pinChY(pin.id)];
        l.pins.splice(i, 1);
        if(l.mesh) l.mesh.dirty = true;
        if(!l.pins.length){ l.mesh = null; l._xy = null; }
      });
      S.pinSel = -1;
      onChange();
      return;
    }
    // 「かんせつ」でパペットピンをおすと、そこが カクッと折れるように なる／もどる
    if(i >= 0 && S.pinKind === 'joint'){
      const pin = l.pins[i];
      edit(pin.joint ? 'かんせつを やめる' : 'かんせつにする', () => {
        pin.joint = !pin.joint;
        if(l.mesh) l.mesh.dirty = true;
      });
      S.pinSel = i;
      toast(pin.joint ? 'ここで カクッと 折れます' : 'なめらかに もどしました');
      onChange();
      return;
    }
    if(i >= 0){ S.pinSel = i; onChange(); return; }   // すでにあるキーフレームを選ぶだけ

    const ip = toImage(l, pose, cp);
    if(!ip) return;
    const box = isFolder(l)
      ? { w: S.proj.w, h: S.proj.h }
      : (() => { const a = frameAsset(l, pose.v.frame); return a ? { w: a.w, h: a.h } : null; })();
    if(!box) return;
    if(ip.x < 0 || ip.y < 0 || ip.x > box.w || ip.y > box.h){
      return toast(isFolder(l) ? 'キャンバスの中を おしてね' : '絵の上を おしてね');
    }
    if(!ensureMesh(l)) return toast('絵を よみこみ中です');

    /* 🦴 骨の 型を えらんで いる ときは、型の 順に ピンの 種類を きめる */
    const g = S.boneGuide;
    const gs = g ? kataStep(g) : null;
    edit(g ? '骨を 打つ（' + gs.name + '）' : 'パペットピンをさす', () => {
      if(g && g.i === 0 && g.fresh) l.pins = [];
      l.pins.push(newPin(ip.x, ip.y,
        gs ? (gs.fix ? 'fix' : 'move') : (S.pinKind === 'fix' ? 'fix' : 'move'),
        gs ? gs.joint : S.pinKind === 'joint'));
      l.mesh.dirty = true;
    });
    S.pinSel = l.pins.length - 1;
    if(g){
      g.i++;
      if(kataDone(g)) finishKata(l);
      else toast('つぎは「' + kataStep(g).name + '」を おしてね');
      onChange();
      return;
    }
    toast(S.pinKind === 'fix'   ? 'とめるパペットピンを さしました'
        : S.pinKind === 'joint' ? 'かんせつパペットピンを さしました（ここで折れる）'
        : 'うごかすパペットピンを さしました');
    onChange();
  }

  /* ---- ハンドルの当たり判定 ---- */
  function hitHandle(cp){
    if(!handles) return null;
    /* 指は マウスより 太い。つまみの まわりを ひろめに とる
       （18 だと 指では よく はずれて、下の レイヤーを つかんで しまう）。 */
    const r = 26 / S.view.z;
    /* 動く文字は じくが 文字の まん中に ある。つかむと 文字を 動かしたい のに
       じくが 動いて しまう ので、文字では じくを つかませない */
    const curL = selected();
    const noAnchor = curL && curL.kind === 'moji';
    // じく（まん中）は他のハンドルより先に見る
    if(!noAnchor && handles.anchor && Math.hypot(cp.x - handles.anchor.x, cp.y - handles.anchor.y) < r) return 'anchor';
    for(const [k, h] of Object.entries(handles)){
      if(k === 'anchor') continue;
      if(Math.hypot(cp.x - h.x, cp.y - h.y) < r) return k;
    }
    return null;
  }

  /**
   * 回転のじく（アンカー）を動かす。絵は動かさずに、じくだけずらす。
   * じくは絵の中の割合（0〜1）で持っているので、ずらしたぶんだけ
   * レイヤーの位置を反対に動かして、見た目を止める。
   */
  function moveAnchor(l, pose, ip){
    const asset = frameAsset(l, pose.v.frame);
    if(!asset) return;
    const nx = clamp(ip.x / asset.w, -1, 2);
    const ny = clamp(ip.y / asset.h, -1, 2);

    const dax = (nx - l.pivot.x) * asset.w;
    const day = (ny - l.pivot.y) * asset.h;

    /* じくを ずらすと レイヤーの ものさしの 原点が ずれる。
       絵も 子も 動かさない ように、その ぶんを うち消す。
       まわりながら 動く ものは 時こくごとに うち消す 量が ちがう ので、
       キーフレーム 1つ 1つで 出し直す（moveAnchorKeepAll の 中）。 */
    moveAnchorKeepAll(S.proj, l, dax, day, S.time, () => {
      l.pivot.x = nx; l.pivot.y = ny;
    });
  }

  /** フォルダの じく。絵が 無いので 原点そのものを 動かす */
  function moveFolderAnchor(l, cp, poses){
    const pm = l.parent && poses[l.parent] ? poses[l.parent].m : null;
    const want = pm ? M.apply(M.inv(pm), cp.x, cp.y) : { x: cp.x, y: cp.y };
    const v = valuesAt(l, S.time);
    const dx = want.x - v.x, dy = want.y - v.y;
    if(!dx && !dy) return;

    keepChildren(S.proj, l, S.time, () => {
      l.x += dx; l.y += dy;
      shiftTrack(l, 'x', dx);
      shiftTrack(l, 'y', dy);
    });
  }

  /* 動かしている最中も見た目が追いつくように、キーフレームがあるレイヤーは
     そのチャンネルのキーフレームをいまの時間に置きながら動かす */
  function liveKey(l, chs){
    if(!l || !hasPins(l)) return;
    chs.forEach(c => setPin(l, c, S.time, l[c], 'smooth'));
  }

  /* ---- 操作 ---- */
  const input = attachInput(canvas, {
    onDown(p){
      const cp = toCanvas(p);
      if(S._lensTap) return;              // 🔭 深度レンズの タップ待ち
      if(S.traceMode) return;             // なぞり中は 選択を 変えない
      if(S.pinMode) return;               // ピンモード中は選択を変えない
      if(S.paintMode) return;             // ペイント中も 変えない
      if(S.warpMode) return;              // ワープ中も 変えない
      if(hitHandle(cp)) return;           // ハンドルはドラッグ開始時に処理する
      const hit = pickPreferSelected(cp, livePoses());
      downWasSel = !!hit && hit.id === S.sel;
      if(hit && hit.id !== S.sel){ S.sel = hit.id; onChange(); }
    },

    /* 2本指トン＝もどす、3本指トン＝やりなおし。
       絵の上なら どこでも きく（ペイント中・ワープ中 も おなじ）。 */
    onMultiTap(n){
      if(onGesture) onGesture(n);
    },

    onTap(p){
      const cp = toCanvas(p);
      if(S._lensTap){                     // 🔭 深度レンズ: 絵の 中の 場所を わたす
        const T = S._lensTap; S._lensTap = null;
        const l = S.proj.layers.find(x => x.id === T.id), pose = l && livePoses()[l.id];
        const a = l && pose && frameAsset(l, pose.v.frame), ip = a && toImage(l, pose, cp);
        if(!ip || ip.x < 0 || ip.y < 0 || ip.x > a.w || ip.y > a.h){ toast('絵の 外でした'); return; }
        T.fn(ip.x / a.w, ip.y / a.h); return;
      }
      if(S.traceMode) return;
      if(S.paintMode) return;
      if(S.warpMode) return;
      if(S.pinMode){ tapInPinMode(cp); return; }
      if(hitHandle(cp)) return;
      /* 🔤 えらんで いた 動く文字の 字を タップ ＝ その 字を えらぶ */
      const cur = selected();
      if(cur && cur.kind === 'moji' && downWasSel){
        const g = glyphAt(cur, cp);
        if(g){
          const was = mjSel(cur);
          S.mjCharLayer = cur.id;
          S.mjChars = was.length === 1 && was[0] === g.idx ? [] : [g.idx];
          onChange();
          return;
        }
      }
      const hit = pickPreferSelected(cp, livePoses());
      if(!hit && S.sel){ S.sel = null; onChange(); }   // なにもない所を押したら選択を外す
    },

    onDragStart(p, byLongPress){
      const cp = toCanvas(p);
      if(S._lensTap) return;
      const l = selected();
      const P = livePoses();

      /* のぞき窓の 中を なぞったら、カメラが まわりこむ。
         ここは 画面の すみに 出して いる 別の 図 なので、
         絵の ざひょう（cp）では なく 生の ドット（p）で 見る。 */
      /* カメラの みちの 点を つまむ。のぞき窓より 先に 見る と
         窓の 下に かくれた 点が つかめなく なる ので、窓の あとで。 */
      if(isCam(l) && !onCamWidget(p)){
        const t = hitCamPin(l, cp);
        if(t != null){
          beginEdit('カメラの キーフレームを うごかす');
          const v0 = valuesAt(l, t);
          drag = { kind:'campin', l, t, cp0: cp, x0: v0.x, y0: v0.y };
          return;
        }
      }

      if(onCamWidget(p)){
        const cam = camWidget();
        beginEdit('カメラを まわす');
        drag = { kind:'camorbit', l: cam, p0:p, rx0: cam.rx || 0, ry0: cam.ry || 0 };
        return;
      }

      /* ワープ・自由変形。あみの目を つまんで 動かす。 */
      if(S.warpMode === 'lock'){
        if(!l || !l.cage){ drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p }; return; }
        const ip = toImage(l, P[l.id], cp);
        if(!ip){ drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p }; return; }
        beginEdit(S.lockErase ? 'かためたのを とかす' : 'かためる');
        S.brushAt = ip;
        paintLock(l.cage, ip.x, ip.y, brushR(l), !S.lockErase);
        drag = { kind:'lock', l };
        onChange();
        return;
      }

      if(S.warpMode){
        if(!l || !l.cage){
          drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p };
          return;
        }
        const k = pickCagePoint(l, cp, S.warpMode === 'free');
        if(k < 0){ drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p }; return; }
        S.warpSel = k;
        beginEdit(S.warpMode === 'free' ? '自由変形' : 'ワープ');
        /* キーフレームが うって あれば、いま 見えている 形から いじる
           （そうしないと 前の 形に もどって しまう） */
        if(cageHasKeys(l)) cageToTime(l, P[l.id] && P[l.id].v.cagePts);
        /* 引っぱって いる あいだは かごの 形を そのまま 見せる。
           （キーフレームから 読むと、まだ 書いて いない ぶんが もどって しまう） */
        S.warpDrag = l.id;
        drag = { kind:'cage', l, k, quad0: quadOf(l.cage) };
        onChange();
        return;
      }

      /* ペイント。えらんでいる ペイントレイヤーの 紙に 線を ひく。
         レイヤーの 中の ざひょうで おぼえるので、
         あとから レイヤーを 動かしても 絵は ついてくる。 */
      if(S.paintMode){
        if(!l || l.kind !== 'paint'){
          toast('ペイントレイヤーを えらんでね');
          drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p };
          return;
        }
        const ip = toImage(l, P[l.id], cp);
        if(!ip){ drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p }; return; }
        beginEdit(S.penErase ? 'けしゴム' : 'ペン');
        const st = newStroke(S.penColor, S.penWidth, S.penErase);
        st.pts.push({ x: ip.x, y: ip.y });
        l.strokes = l.strokes || [];
        l.strokes.push(st);
        paintDirty(l);
        drag = { kind:'paint', l, st };
        onChange();
        return;
      }

      /* みちを なぞる。指の あとを ためるだけ。
         どう 動かすかは あとで きめる（何秒で 通るか など）。 */
      if(S.traceMode){
        if(nearEdge(p)){
          toast('画面の はしからは はじめないでね（もどるに なります）');
        }
        S.tracePts = [{ x: cp.x, y: cp.y }];
        drag = { kind: 'trace' };
        onChange();
        return;
      }

      /* カギが かかっている レイヤーは 絵の上では さわれない。
         うっかり ずらしてしまう 事故を ふせぐ。
         なおしたい ときは タイムラインの 🔒 を おして あける。 */
      if(l && l.locked){
        toast('🔒 カギが かかっています（タイムラインの 🔒 で あけられます）');
        drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p };
        return;
      }

      if(S.pinMode){
        if(!l){ drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p }; return; }
        const i = pickPin(l, P[l.id], cp);
        if(i >= 0 && S.pinKind !== 'del'){
          S.pinSel = i;
          beginEdit('キーフレームをうごかす');
          const pin = l.pins[i];
          const v = valuesAt(l, S.time).pins[i] || pin;
          const vv = valuesAt(l, S.time);
          drag = { kind:'puppet', l, i, ip0: toImage(l, P[l.id], cp),
                   dx0: v.dx, dy0: v.dy, u0: pin.u, v0: pin.v,
                   snap: l.pins.map((p, k) => {
                     const s = vv.pins[k] || p;
                     return { dx: s.dx, dy: s.dy };
                   }) };
          // 曲げの計算はパペットピンの現在値を見るので、いまの時間の値に合わせておく
          l.pins.forEach((p, k) => { const s = vv.pins[k] || p; p.dx = s.dx; p.dy = s.dy; });
          onChange();
          return;
        }
        drag = { kind:'pan', vx:S.view.x, vy:S.view.y, p0:p };
        return;
      }

      /* 💬 吹き出し。えらんで いる セリフが 吹き出しなら、
         絵の 上で「しっぽの さき」か「からだ」を つかんで 動かす。
         しっぽの さきを 先に 見る（からだの 中に あっても つかめる ように）。 */
      if(l && l.kind === 'talk' && l.talk && l.talk.shape === 'bubble' && P[l.id]){
        const ip = toImage(l, P[l.id], cp);
        const W = l.pw || S.proj.w, H = l.ph || S.proj.h;
        if(ip){
          const G = bubbleGeom(l.talk, W, H);
          const grab = Math.max(G.size * 1.4, 40 / Math.max(0.05, S.view.z));
          const nearTip = Math.hypot(ip.x - G.tipX, ip.y - G.tipY) < grab;
          const inBody = ((ip.x - G.cx) / G.rx) ** 2 + ((ip.y - G.cy) / G.ry) ** 2 <= 1.15;
          if(nearTip || inBody){
            beginEdit(nearTip ? 'しっぽを うごかす' : '吹き出しを うごかす');
            drag = { kind: nearTip ? 'btail' : 'bubble', l, ip0: ip, W, H,
                     bx0: l.talk.bx == null ? 0.5 : l.talk.bx,
                     by0: l.talk.by == null ? 0.28 : l.talk.by,
                     tx0: l.talk.tx == null ? 0.5 : l.talk.tx,
                     ty0: l.talk.ty == null ? 0.52 : l.talk.ty };
            return;
          }
        }
      }

      const h = hitHandle(cp);

      if(l && h === 'anchor'){
        beginEdit('じくを うごかす');
        drag = { kind:'anchor', l };
        return;
      }

      if(l && h === 'scale'){
        beginEdit('大きさをかえる');
        const c = { x: P[l.id].m.tx, y: P[l.id].m.ty };
        // 回転していても正しく効くよう、レイヤーの向きに合わせた軸で測る
        const rad = (P[l.id].v.rot || 0) * Math.PI / 180;
        const ax = { x: Math.cos(rad), y: Math.sin(rad) };
        const ay = { x: -Math.sin(rad), y: Math.cos(rad) };
        const d0 = { x: cp.x - c.x, y: cp.y - c.y };
        drag = {
          kind:'scale', l, c, ax, ay,
          r0: Math.max(1, Math.hypot(d0.x, d0.y)),
          px0: Math.max(1, Math.abs(d0.x * ax.x + d0.y * ax.y)),
          py0: Math.max(1, Math.abs(d0.x * ay.x + d0.y * ay.y)),
          sx0: l.scaleX, sy0: l.scaleY
        };
        return;
      }
      if(l && h === 'rotate'){
        beginEdit('まわす');
        const c = { x: P[l.id].m.tx, y: P[l.id].m.ty };
        drag = { kind:'rotate', l, c, a0: Math.atan2(cp.y - c.y, cp.x - c.x), r0: l.rot };
        return;
      }
      /* 青い つまみ＝立体。よこに なぞると 板が よこに まわり、
         たてに なぞると おくへ たおれる。カメラの のぞき窓と 同じ 手ざわり。 */
      if(l && h === 'tilt'){
        beginEdit('立体に する');
        drag = { kind:'tilt', l, p0: p, rx0: l.rx || 0, ry0: l.ry || 0 };
        return;
      }

      /* 🔤 えらんだ 字を つまんだ ＝ その 字だけ 動かす */
      if(l && l.kind === 'moji' && mjSel(l).length){
        const g = glyphAt(l, cp);
        if(g && mjSel(l).includes(g.idx)){
          const ip = toImage(l, P[l.id], cp);
          beginEdit('1文字を うごかす');
          drag = { kind:'mjchar', l, ip0: ip, o0: mjSel(l).map(i => ({ i, o: offOf(l.moji, i) })) };
          return;
        }
      }

      const hit = pickPreferSelected(cp, P);
      if(hit){
        if(hit.id !== S.sel){ S.sel = hit.id; onChange(); }
        beginEdit('うごかす');
        drag = { kind:'move', l: hit, x0: hit.x, y0: hit.y, cp0: cp };
        /* すいつき（Lyrica の ように まん中・はし・ほかの 絵に）。
           自分と 子・親は 先に のぞく */
        const skip = new Set([hit.id]);
        const kids = (id) => S.proj.layers.forEach(x => { if(x.parent === id && !skip.has(x.id)){ skip.add(x.id); kids(x.id); } });
        kids(hit.id);
        for(let pp = hit.parent; pp && !skip.has(pp); ){ skip.add(pp); const o = S.proj.layers.find(x => x.id === pp); pp = o && o.parent; }
        drag.box0 = boxOf(quadOfLayer(hit, P[hit.id]));
        drag.targets = drag.box0 ? snapTargets(S.proj, P, skip) : null;
        if(byLongPress) toast('つかんだ');
        return;
      }

      // 絵がないところ＝画面を動かす
      drag = { kind:'pan', vx: S.view.x, vy: S.view.y, p0: p };
    },

    onDrag(p){
      if(!drag) return;
      const cp = toCanvas(p);

      /* 💬 吹き出しを 動かす。からだを 動かしても しっぽの さきは その まま
         （しゃべって いる 人の 口もとから はなれない ように）。 */
      if(drag.kind === 'bubble' || drag.kind === 'btail'){
        const l = drag.l;
        const pose = poses[l.id] || livePoses()[l.id];
        const ip = pose ? toImage(l, pose, cp) : null;
        if(!ip) return;
        const dx = (ip.x - drag.ip0.x) / drag.W, dy = (ip.y - drag.ip0.y) / drag.H;
        if(drag.kind === 'bubble'){
          l.talk.bx = clamp(drag.bx0 + dx, -0.1, 1.1);
          l.talk.by = clamp(drag.by0 + dy, -0.1, 1.1);
        } else {
          l.talk.tx = clamp(drag.tx0 + dx, -0.2, 1.2);
          l.talk.ty = clamp(drag.ty0 + dy, -0.2, 1.2);
        }
        onChange();
        return;
      }

      if(drag.kind === 'puppet'){
        const l = drag.l;
        const pose = poses[l.id] || livePoses()[l.id];
        const ip = toImage(l, pose, cp);
        if(!ip) return;
        const pin = l.pins[drag.i];

        if(pin.type === 'fix'){
          // とめるパペットピンは支点なので、刺す場所そのものを動かす
          const ddx = ip.x - drag.ip0.x, ddy = ip.y - drag.ip0.y;
          pin.u = drag.u0 + ddx;
          pin.v = drag.v0 + ddy;
          if(l.mesh) l.mesh.dirty = true;
        } else {
          // 骨を曲げる。支点より先のパペットピンがぜんぶ付いてくる
          l.pins.forEach((p, k) => { p.dx = drag.snap[k].dx; p.dy = drag.snap[k].dy; });
          bendChain(l.pins, drag.i, ip.x, ip.y);
          if(hasPins(l)){
            l.pins.forEach(p => {
              if(p.type === 'fix') return;
              setPin(l, pinChX(p.id), S.time, p.dx, 'smooth');
              setPin(l, pinChY(p.id), S.time, p.dy, 'smooth');
            });
          }
        }
        onChange();
        return;
      }

      if(drag.kind === 'lock'){
        const l = drag.l;
        const ip = toImage(l, poses[l.id] || livePoses()[l.id], cp);
        if(!ip) return;
        S.brushAt = ip;
        paintLock(l.cage, ip.x, ip.y, brushR(l), !S.lockErase);
        onChange();
        return;
      }

      if(drag.kind === 'cage'){
        const l = drag.l;
        const ip = toImage(l, poses[l.id] || livePoses()[l.id], cp);
        if(!ip) return;
        if(S.warpMode === 'free'){
          /* 四すみ … つまんだ かどだけ 動かして、
             中の あみの目は そこから 出しなおす */
          const cg = l.cage;
          const cor = [[0,0],[cg.cols,0],[cg.cols,cg.rows],[0,cg.rows]]
            .map(([i, j]) => idxAt(cg, i, j));
          const w = cor.indexOf(drag.k);
          if(w < 0) return;
          const quad = drag.quad0.map(q => ({ x: q.x, y: q.y }));
          quad[w] = { x: ip.x, y: ip.y };
          setQuad(cg, quad);
        } else {
          movePoint(l.cage, drag.k, ip.x, ip.y, S.warpSoft);
        }
        /* ここでは パペットピンを 書かない。
           あみの目は 3×3 でも 32本、8×8だと 162本 ある。
           指を うごかす たびに ぜんぶ 書き直すと 重くて
           止まって しまう。書くのは 指を はなした とき 1回だけ。 */
        onChange();
        return;
      }

      if(drag.kind === 'paint'){
        const l = drag.l;
        const ip = toImage(l, poses[l.id] || livePoses()[l.id], cp);
        if(!ip) return;
        const pts = drag.st.pts;
        const last = pts[pts.length - 1];
        // 近すぎる 点は ためない（指の ふるえ よけ・かるくする）
        if(!last || Math.hypot(ip.x - last.x, ip.y - last.y) > 1.5){
          pts.push({ x: ip.x, y: ip.y });
          paintDirty(l);
          onChange();
        }
        return;
      }

      if(drag.kind === 'trace'){
        const pts = S.tracePts || (S.tracePts = []);
        const last = pts[pts.length - 1];
        if(!last || Math.hypot(cp.x - last.x, cp.y - last.y) > 3){
          pts.push({ x: cp.x, y: cp.y });
          onChange();
        }
        return;
      }

      if(drag.kind === 'anchor'){
        const l = drag.l;
        const pose = poses[l.id] || livePoses()[l.id];
        if(isFolder(l)){
          moveFolderAnchor(l, cp, poses);
        } else {
          const ip = toImage(l, pose, cp);
          if(ip) moveAnchor(l, pose, ip);
        }
        onChange();
        return;
      }

      if(drag.kind === 'campin'){
        const l = drag.l;
        const nx = drag.x0 + (cp.x - drag.cp0.x);
        const ny = drag.y0 + (cp.y - drag.cp0.y);
        setPin(l, 'x', drag.t, nx, 'smooth');
        setPin(l, 'y', drag.t, ny, 'smooth');
        /* いま その 時こくを 見て いるなら、素の 姿も そろえて おく
           （パペットピンが 1本も 無い ところで 見た目が とばない ように） */
        if(Math.abs(drag.t - S.time) < 0.05){ l.x = nx; l.y = ny; }
        onChange();
        return;
      }

      if(drag.kind === 'tilt'){
        const l = drag.l;
        const dpr = Math.max(1, canvas.width / Math.max(1, canvas.clientWidth || canvas.width));
        const k = 45 / (100 * dpr);              // 100ドット なぞって だいたい 45度
        l.ry = clamp(drag.ry0 + (p.x - drag.p0.x) * k, -TILT_MAX, TILT_MAX);
        l.rx = clamp(drag.rx0 - (p.y - drag.p0.y) * k, -TILT_MAX, TILT_MAX);
        liveKey(l, ['rx', 'ry']);
        onChange();
        return;
      }

      if(drag.kind === 'camorbit'){
        const l = drag.l;
        const dpr = Math.max(1, canvas.width / Math.max(1, canvas.clientWidth || canvas.width));
        // 100ドット なぞって だいたい 45度
        const k = 45 / (100 * dpr);
        const ry = drag.ry0 + (p.x - drag.p0.x) * k;
        const rx = drag.rx0 - (p.y - drag.p0.y) * k;
        l.ry = clamp(ry, -ORBIT_MAX, ORBIT_MAX);
        l.rx = clamp(rx, -ORBIT_MAX, ORBIT_MAX);
        liveKey(l, ['rx', 'ry']);
        onChange();
        return;
      }

      if(drag.kind === 'mjchar'){
        const l = drag.l, pose = poses[l.id] || livePoses()[l.id];
        const ip = pose ? toImage(l, pose, cp) : null;
        if(ip && drag.ip0){
          const sz = Math.max(1, l.moji.size || 100);
          const ex = (ip.x - drag.ip0.x) / sz, ey = (ip.y - drag.ip0.y) / sz;
          drag.o0.forEach(({ i, o }) => setOff(l.moji, i, { x: +(o.x + ex).toFixed(3), y: +(o.y + ey).toFixed(3) }));
          S._readout = { text: 'よこ ' + (drag.o0[0].o.x + ex).toFixed(2) + '  たて ' + (drag.o0[0].o.y + ey).toFixed(2), p };
        }
        onChange();
        return;
      }

      if(drag.kind === 'move'){
        const l = drag.l;
        let dx = cp.x - drag.cp0.x, dy = cp.y - drag.cp0.y;
        S._guides = null;
        if(drag.box0 && drag.targets){
          const dpr = canvas.width / Math.max(1, canvas.clientWidth || canvas.width);
          const sn = snapMove(drag.box0, dx, dy, drag.targets, 9 * dpr / Math.max(0.01, S.view.z));
          dx = sn.dx; dy = sn.dy;
          if(sn.gx != null || sn.gy != null) S._guides = sn;
        }
        const pm = l.parent && poses[l.parent] ? poses[l.parent].m : null;
        if(pm){
          const inv = M.inv(pm);
          const d = M.dir(inv, dx, dy);
          l.x = drag.x0 + d.x; l.y = drag.y0 + d.y;
        } else {
          /* カメラで 寄って いる ときは、指の うごきの ぶんだけ
             動かすと 行きすぎる（画面では k ばいに 見えて いる ため）。
             カメラの ぶんを もどしてから 足す。 */
          const d = unCam(l, dx, dy);
          l.x = drag.x0 + d.x; l.y = drag.y0 + d.y;
        }
        liveKey(l, ['x','y']);
        S._readout = { text: 'X ' + Math.round(l.x) + '  Y ' + Math.round(l.y), p };
      } else if(drag.kind === 'scale'){
        const l = drag.l;
        if(l.lockAspect !== false){
          const r = Math.hypot(cp.x - drag.c.x, cp.y - drag.c.y);
          const k = clamp(r / drag.r0, 0.02, 40);
          l.scaleX = clamp(drag.sx0 * k, 0.02, 40);
          l.scaleY = clamp(drag.sy0 * k, 0.02, 40);
        } else {
          // 比をそろえないときは、よことたてを別々に
          const d = { x: cp.x - drag.c.x, y: cp.y - drag.c.y };
          const px = Math.abs(d.x * drag.ax.x + d.y * drag.ax.y);
          const py = Math.abs(d.x * drag.ay.x + d.y * drag.ay.y);
          l.scaleX = clamp(drag.sx0 * (px / drag.px0), 0.02, 40);
          l.scaleY = clamp(drag.sy0 * (py / drag.py0), 0.02, 40);
        }
        liveKey(l, ['scaleX', 'scaleY']);
        S._readout = { text: Math.abs(l.scaleX - l.scaleY) < 1e-3 ? Math.round(l.scaleX * 100) + '%'
          : Math.round(l.scaleX * 100) + '% × ' + Math.round(l.scaleY * 100) + '%', p };
      } else if(drag.kind === 'rotate'){
        const a = Math.atan2(cp.y - drag.c.y, cp.x - drag.c.x);
        let deg = drag.r0 + (a - drag.a0) * 180 / Math.PI;
        drag.l.rot = Math.abs(deg % 15) < 2.2 ? Math.round(deg / 15) * 15 : deg;  // 15度に軽く吸い付く
        liveKey(drag.l, ['rot']);
        S._readout = { text: Math.round(drag.l.rot) + '°', p };
      } else if(drag.kind === 'pan'){
        S.view.x = drag.vx + (p.x - drag.p0.x);
        S.view.y = drag.vy + (p.y - drag.p0.y);
      }
      onChange();
    },

    onDragEnd(){
      if(S._guides || S._readout){ S._guides = null; S._readout = null; setTimeout(() => onChange(), 0); }
      if(drag && drag.kind === 'mjchar'){ drag = null; commitEdit(); onChange(); return; }
      if(drag && drag.kind === 'trace'){
        drag = null;
        S.tracePts = cleanPath(S.tracePts || [], 3);
        if(S.tracePts.length < 2){
          S.tracePts = null;
          toast('もう少し 長く なぞってね');
        } else if(onTraced){
          onTraced();
        }
        onChange();
        return;
      }
      if(drag && drag.kind === 'lock'){
        drag = null;
        S.brushAt = null;
        commitEdit();
        onChange();
        return;
      }
      if(drag && drag.kind === 'cage'){
        const l = drag.l;
        drag = null;
        S.warpDrag = null;
        // キーフレームが うって あれば、いまの 時こくの キーフレームに する
        if(cageHasKeys(l)) cageKeys(l, S.time);
        commitEdit();
        onChange();
        return;
      }
      if(drag && drag.kind === 'paint'){
        const l = drag.l;
        // 何も ひけて いなければ その ひとふでは 取りけす
        if(!drag.st.pts.length) l.strokes.pop();
        paintDirty(l);
        drag = null;
        commitEdit();
        onChange();
        return;
      }
      if(drag && (drag.kind === 'puppet' || drag.kind === 'anchor')){ commitEdit(); drag = null; return; }
      if(drag && drag.kind !== 'pan'){
        /* すでにキーフレームが打たれているレイヤーなら、動かした結果を
           いまの時間のキーフレームとして残す（キーフレームが1つも無いうちは素の位置を変えるだけ）。 */
        const l = drag.l;
        if(l && hasPins(l)){
          const chs = drag.kind === 'campin' ? []
                    : drag.kind === 'move'  ? ['x','y']
                    : drag.kind === 'scale' ? ['scaleX','scaleY']
                    : drag.kind === 'rotate'? ['rot']
                    : (drag.kind === 'camorbit' || drag.kind === 'tilt') ? ['rx','ry'] : [];
          chs.forEach(c => setPin(l, c, S.time, l[c], 'smooth'));
        }
        commitEdit();
      }
      drag = null;
    },

    onPinchStart(g){
      /* のぞき窓を 2本指で つまんだら、画面では なく カメラの ズーム。
         ひろげる＝アップ（寄る）、すぼめる＝引き（下がる）。
         奥ゆきの ある 絵なら、手前の ものほど はやく 近づいて くる。 */
      if(onCamWidget({ x: g.cx, y: g.cy })){
        const cam = camWidget();
        beginEdit('カメラの 引き・アップ');
        pinchCam = { cam, z0: (cam.scaleX == null ? 1 : cam.scaleX) || 1, d: g.d };
        viewStart = null;                 // 画面じたいは 動かさない
        return;
      }

      viewStart = { ...S.view, cx: g.cx, cy: g.cy, d: g.d };

      /* ワープ中 で、筆で なぞった かたまりが あれば、
         2本指は 画面では なく かたまりを うごかす。
         くいっと まわす・大きく する・ずらす が できる。 */
      const l = selected();
      if(S.warpMode === 'warp' && l && l.cage && hasLock(l.cage)){
        beginEdit('かたまりを まわす');
        S.warpDrag = l.id;
        pinchWarp = { l, a: g.a, d: g.d, cx: g.cx, cy: g.cy, pts0: copyPts(l.cage) };
      }
    },

    onPinch(now, start){
      /* かたまりを 2本指で うごかす。

         2本指は「まわす」と「大きさ」が いっしょに 出て しまう。
         まわしたい だけ なのに 大きさも 変わると、
         ぐにゃぐにゃ して 思ったように いかない。

         そこで「どっちを したいのか」を さいしょに 1回だけ きめて、
         指を はなすまで それだけを かける。
           ・すこし まわしたら → まわす だけ
           ・すこし ひろげたら → 大きさ だけ
         もう一方を したい ときは 指を はなして やり直す。

         きまった あとは きざみに そろえる（1°／1%）ので、
         数字が ぴたっと 止まる。 */
      if(pinchWarp){
        const l = pinchWarp.l;
        setPts(l.cage, pinchWarp.pts0);            // いつも もとの 形から やり直す

        let da = now.a - pinchWarp.a;
        while(da > Math.PI) da -= Math.PI * 2;      // まわりすぎない ように
        while(da < -Math.PI) da += Math.PI * 2;
        const rawK = clamp(now.d / Math.max(1, pinchWarp.d), 0.2, 6);

        // どっちを したいか、まだ きまって いなければ きめる
        if(!pinchWarp.mode){
          const rotScore = Math.abs(da * 180 / Math.PI) / 7;    // 7° で 1
          const sclScore = Math.abs(rawK - 1) / 0.12;           // 12% で 1
          if(rotScore >= 1 || sclScore >= 1){
            pinchWarp.mode = rotScore >= sclScore ? 'rot' : 'scale';
          }
        }

        let rot = 0, k = 1;
        if(pinchWarp.mode === 'rot'){
          let deg = da * 180 / Math.PI;
          // 15°の ふしめに 近ければ そこへ そろえる
          const near = Math.round(deg / 15) * 15;
          if(Math.abs(deg - near) < 3) deg = near;
          else deg = Math.round(deg);            // それ以外は 1°きざみ
          rot = deg * Math.PI / 180;
          S.warpHint = 'まわす ' + (deg > 0 ? '+' : '') + deg + '°';
        } else if(pinchWarp.mode === 'scale'){
          let pct = Math.round(rawK * 100);
          if(Math.abs(pct - 100) < 3) pct = 100;  // もとの 大きさに そろえる
          k = pct / 100;
          S.warpHint = '大きさ ' + pct + '%';
        } else {
          S.warpHint = 'まわす or 大きさ …';
        }

        // 指の 動きは 画面の ドット。絵の中の ドットに なおす
        const z = Math.max(0.001, S.view.z) * (livePoses()[l.id] ? (livePoses()[l.id].v.scaleX || 1) : 1);
        let dx = (now.cx - pinchWarp.cx) / z;
        let dy = (now.cy - pinchWarp.cy) / z;
        // ほんの少しの ぶれでは 動かさない
        if(Math.hypot(now.cx - pinchWarp.cx, now.cy - pinchWarp.cy) < 6){ dx = 0; dy = 0; }
        else { dx = Math.round(dx); dy = Math.round(dy); }

        transformLock(l.cage, rot, k, dx, dy, S.warpSoft);
        onChange();
        return;
      }

      if(pinchCam){
        const k = clamp(now.d / Math.max(1, pinchCam.d), 0.15, 12);
        const z = clamp(pinchCam.z0 * k, CAM_Z_MIN, CAM_Z_MAX);
        pinchCam.cam.scaleX = z;
        pinchCam.cam.scaleY = z;
        liveKey(pinchCam.cam, ['scaleX', 'scaleY']);
        onChange();
        return;
      }

      if(!viewStart) return;
      const k = clamp(now.d / Math.max(1, start.d), 0.15, 12);
      const z = clamp(viewStart.z * k, 0.05, 12);
      // つまんだ中心を動かさないように寄せる
      const wx = (viewStart.cx - viewStart.x) / viewStart.z;
      const wy = (viewStart.cy - viewStart.y) / viewStart.z;
      S.view.z = z;
      S.view.x = now.cx - wx * z;
      S.view.y = now.cy - wy * z;
      onChange();
    },

    onPinchEnd(){
      viewStart = null;
      if(pinchCam){
        const cam = pinchCam.cam;
        pinchCam = null;
        // すでに キーフレームが うって あれば、いまの 時こくに 残す
        if(hasPins(cam)) ['scaleX', 'scaleY'].forEach(
          c => setPin(cam, c, S.time, cam[c], 'smooth'));
        commitEdit();
        onChange();
        return;
      }
      // 2本指で かたまりを うごかして いたら、ここで しまう
      if(pinchWarp){
        const l = pinchWarp.l;
        pinchWarp = null;
        S.warpDrag = null;
        S.warpHint = null;
        if(cageHasKeys(l)) cageKeys(l, S.time);
        commitEdit();
        onChange();
      }
    },

    onWheel(p, dy){
      /* のぞき窓の 上では、画面では なく カメラの 引き・アップ。
         マウスの ホイールでも 同じ ことが できる ように。 */
      if(onCamWidget(p)){
        const cam = camWidget();
        const z0 = (cam.scaleX == null ? 1 : cam.scaleX) || 1;
        camZoomTo(cam, clamp(z0 * (dy > 0 ? 0.92 : 1.087), CAM_Z_MIN, CAM_Z_MAX));
        return;
      }

      const before = toCanvas(p);
      S.view.z = clamp(S.view.z * (dy > 0 ? 0.9 : 1.11), 0.05, 12);
      const after = toCanvas(p);
      S.view.x += (after.x - before.x) * S.view.z;
      S.view.y += (after.y - before.y) * S.view.z;
      onChange();
    }
  });

  return { resize, fit, draw, get poses(){ return poses; }, get drag(){ return drag; }, input };
}
