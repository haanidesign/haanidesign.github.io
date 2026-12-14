/* 起動と組み立て。 */

import { initFavTools } from './ui/favtools.js?v=479';
import { initToolGroups } from './ui/toolgroups.js?v=479';
import { loadSavedFonts } from './moji/text.js?v=479';
import { addAnimImageFile, mayAnimate } from './io/animimg.js?v=479';
import './ui/uiscale.js?v=479';
import { setJzRedraw } from './moji/jizura.js?v=479';
import { setJzToast } from './moji/jzshim.js?v=479';
import { duplicateLayers } from './engine/layer.js?v=479';
import { createHoneUI } from './rig/honeui.js?v=479';
import { isHone, newHoneLayer, setMouthSource } from './rig/hone.js?v=479';
import { computeAll as computeAllH } from './engine/layer.js?v=479';
import { createOverview } from './ui/overview.js?v=479';
import { buildNarabeSheet } from './ui/narabe.js?v=479';
import { initSpineLive } from './ui/spinelive.js?v=479';
import { initSpineSave } from './ui/spinesave.js?v=479';
import { GUIDES } from './ui/stagehelp.js?v=479';
import { setMojiRedraw } from './moji/shim.js?v=479';
import { BONE_KATA, kataStep } from './engine/bonekata.js?v=479';
import { M } from './engine/math.js?v=479';
import { S, newProject, onChange, onRestore, undo, redo, edit, resetUndo,
         beginEdit, commitEdit,
         canUndo, canRedo, undoLabel, undoDepth, selected, frameAsset } from './state.js?v=479';
import { groupInto, ungroup, isFolder, membersOf, newAudioLayer, setParent,
         copyLayers, pasteLayers, removeLayers, computeAll } from './engine/layer.js?v=479';
import { createStage, finishKata, setKataNotify, QUAL, quality, setQuality, qualName, nextQuality } from './ui/stage.js?v=479';
import { createRenderer } from './render/renderer.js?v=479';
import { createTimeline } from './ui/timeline.js?v=479';
import { fmtTime, setPin } from './engine/anim.js?v=479';
import { toMasks, newMask, maskAnimated, resamplePoly, setMaskKeys } from './engine/mask.js?v=479';
import { createSheet, setDockHook, canDock, setFileOpener, buildLayerSheet, buildMotionSheet, buildTextSheet,
         buildEnterSheet, buildTraceSheet, buildBeatSheet, buildCamSheet,
         buildFinishSheet,
         buildParentSheet, buildDocSheet, buildBgSheet, buildFaceSheet, clipRow,
         buildExportSheet, buildEaseSheet, buildDoneSheet,
         setParentOpener, setBgPicker,
         setAudioPicker, setBusy, setPlayer, setTracer, setFrameAdder, setImageReplacer,
         setNotifier, buildPathSheet, buildPaintSheet, setPainter,
         setEaseAsker, colorPick, buildFlipSheet, buildSwaySheet, buildCharaSheet, buildShigusaSheet, buildPartsSheet, buildUtaSheet, buildMojiSheet, buildHayasaSheet, buildShiageSheet, buildTsunagiSheet, buildHoneMotionSheet, buildHoneFaceSheet, buildSozaiSheet, buildDanSheet, buildFudaSheet, buildSabunSheet, setSpanner,
         setTrainer, setPathReopener, setCamOpener, setLayerOpener, setMasker, setAudioSync,
         setWarper } from './ui/sheet.js?v=479';

import { showNewDoc } from './ui/newdoc.js?v=479';
import { addImageFiles, addFramesToLayer, replaceLayerImages, loadImage } from './io/image.js?v=479';
import { fitToCanvas, isBg } from './io/bg.js?v=479';
import * as Audio from './io/audio.js?v=479';
import { isTalk, blipTimes } from './engine/talk.js?v=479';
import { autoSaver, listDocs, loadDoc, deleteDoc, copyDoc, migrateOld,
         newId, whenText, MAX_DOCS, saveDoc } from './io/store.js?v=479';
import { importPsd } from './io/psd.js?v=479';
import { buildEffectSheet } from './io/effect.js?v=479';
import { readHandoff, handoffProject, appendHandoff, doneHandoff, sendToDouga } from './io/handoff.js?v=479';
import { autoRig, rigReport, rigRootOf } from './io/rig.js?v=479';
import { makeSabun } from './io/sabun.js?v=479';
import { addVideoFile, isVideoFile, VIDEO_MAX_SEC } from './io/video.js?v=479';
import { splitTextChars } from './io/text.js?v=479';
import { exportAE } from './io/ae.js?v=479';
import { exportVideo, exportGif, exportAlphaWebm, exportApng, saveVideo, canShareFile,
         canUseWebCodecs } from './io/export.js?v=479';
import { pathKeys, pathLength } from './engine/path.js?v=479';
import { paintDirty } from './engine/paint.js?v=479';
import { newCage, resetCage, cageFlat, cageKeys, cageHasKeys,
         clearCageKeys, clearLock, hasLock } from './engine/warp.js?v=479';
import { initSakuhin, markClean as skClean, markNew as skNew } from './ui/sakuhin.js?v=479';
import { plain as plainProj, bumpChange } from './state.js?v=479';
import { setTsunagiOpeners, audioRows, buildBgSheet as buildBgSheet2, buildLinesSheet, buildSerifuSheet,
         heading as tHead, button as tBtn, btnRow as tRow } from './ui/sheet.js?v=479';
import { buildKoeSheet, buildMotteSheet, setTsunagiHooks, resetTsunagi } from './ui/tsunagi.js?v=479';

const $ = (s) => document.querySelector(s);

const stageHost = $('#stage');
const canvas = $('#stageCv');
const listHost = $('#list');
const fileInput = $('#file');

const stage = createStage(canvas, stageHost, toast, () => onTraced(), (n) => multiTap(n));

/* ---------- 作業中の 画質 ----------
   小さく 描いて 画面で ひきのばす ぶん、指の うごきが なめらかに なる。
   書き出しは 作品の 大きさで 焼くので、ここを 下げても きれいなまま。 */
function showQual(){
  const b = document.getElementById('qBtn');
  if(!b) return;
  b.textContent = '画質 ' + qualName();
  b.classList.toggle('low', quality() < 1);
}
document.getElementById('qBtn').onclick = () => {
  setQuality(nextQuality());
  showQual();
  stage.resize();
  stage.draw();
  toast('画質を「' + qualName() + '」に した（書き出しは いつも きれい）', 2600);
};
showQual();

/* 2本指トン＝もどす / 3本指トン＝やりなおし。
   ボタンと おなじ ことを する（絵から 手を はなさずに やりなおせる）。

   この トンを 見て いる ところは 2つ ある。
     ・絵の 上（ポインタの できごと）
     ・画面ぜんたい（タッチの できごと）
   スマホは どちらも 送って くる ので、絵の 上で トンと すると
   2つ とも 鳴って、2回 もどって しまった。
   さいしょの 1回だけ 通して、すぐ あとの ぶんは 捨てる。 */
let lastTapUndo = 0;
function multiTap(n){
  const now = performance.now();
  if(now - lastTapUndo < 500) return;      // もう 鳴った ぶん
  lastTapUndo = now;
  /* つまみを なぞって いる とちゅう なら、そこまでを ひと区切りに する */
  commitEdit();
  if(n === 2){
    const l = undo();
    toast(l ? '↩ もどした: ' + l : 'もどせる ものが ないよ');
  } else if(n === 3){
    const l = redo();
    toast(l ? '↪ やりなおし: ' + l : 'やりなおせる ものが ないよ');
  }
}
const timeline = createTimeline(listHost, { toast });
document.getElementById('tlShift').addEventListener('click', () => timeline.openShift());
const sheet = createSheet($('#sheet'), $('#sheetBack'));

/* ================= 画面の更新 ================= */
let dirty = true;
function refresh(){
  dirty = true;
  if(S.honeMode && !isHone(selected())) setTimeout(() => setHoneMode(false), 0);
  if(S.pinMode) kataGuide();
  timeline.build();
  if(S.spanEdit) spanInfo();
  if(S.warpMode) warpUI();
  $('#undo').disabled = !canUndo();
  $('#redo').disabled = !canRedo();
  $('#undo').title = canUndo() ? 'もどす: ' + undoLabel() : 'もどす';
  $('#docSize').textContent = `${S.proj.w}×${S.proj.h} ／ ${S.proj.duration}秒`;
  sheet.refresh();
}
onChange(refresh);
setMojiRedraw(() => { dirty = true; });
initToolGroups();                 // なかまを たたむ（★ より 先に：★ の 写しは たたまない）
initFavTools((m) => toast(m));   // ★ お気に入りの 道具
loadSavedFonts();   // 読みこんで ある フォントを もどす

/* 🛰 俯瞰。ステージの 右に 小窓で 出す（見るだけ） */
const ov = createOverview($('#stage'));
function setOverview(on){
  ov.show(on);
  $('#ovBtn').classList.toggle('on', on);
  dirty = true;
}
ov.setClose(() => setOverview(false));
$('#ovBtn').addEventListener('click', () => setOverview(!ov.open));

/* 🦴 骨モード。えらんで いる のが 骨キャラ なら 骨を 組む・動かす。
   絵を えらんで いれば（☑ が あれば ☑ の ぶん）その 絵から 骨キャラを つくる。 */
const honeUI = createHoneUI({ canvas: $('#stageCv'), bar: $('#honemode'), toast, redraw: () => { dirty = true; } });
function setHoneMode(on){
  if(on && S.pinMode) setPinMode(false);
  if(on && S.paintMode) setPaintMode(false);
  S.honeMode = on;
  if(!on) S.honeSetup = false;
  $('#honemode').hidden = !on;
  $('#hone').classList.toggle('on', on);
  if(on) honeUI.open();
  dirty = true;
}
honeUI.done.addEventListener('click', () => setHoneMode(false));
/* 骨キャラの 口(開)・口(閉) … 曲・声の 大きさで ぱくぱく */
setMouthSource((t) => {
  if(!Audio.A.env) return false;
  const off = (S.proj.audio && S.proj.audio.offset) || 0;
  return Audio.loudnessAt(t - off) > 0.35;
});
honeUI.setFace(() => sheet.open('👁 目・口', (box) => buildHoneFaceSheet(box)));
honeUI.setMotions(() => { honeUI.setPhase('anim', true); sheet.open('✨ よくある動き', (box) => buildHoneMotionSheet(box, honeUI.bone)); });

/* 動画工房の 道具 */
setJzRedraw(() => { dirty = true; });
/* テロップ・文字のみちの フォントが とどいたら 描きなおす */
if(document.fonts) document.fonts.addEventListener('loadingdone', () => { dirty = true; });
setJzToast((m) => toast(m));
/* 🖼 絵・動画 … 絵を 入れる ことは ぜんぶ ここ。
   読みこむ（PSD・画像・動画）／背景／この 作品の 素材／PC の ほかの 道具から。
   まえは 追加・素材・うごき追加・差分つなぎ・背景・もってくる と 6つに わかれて いた */
const pickFiles = (rig, sabun) => { rigNext = !!rig; sabunNext = !!sabun; fileInput.click(); };
function yomuRows(box){
  const NL = String.fromCharCode(10);
  const note = (s) => { const e = document.createElement('div'); e.className = 'empty'; e.style.textAlign = 'left'; e.textContent = s; return e; };
  box.appendChild(tHead('📂 ファイルを 読みこむ'));
  box.appendChild(note('PSD・PNG・JPEG・動画（MP4 など）・動く GIF／APNG・音。' + NL + '画面に ドロップしても 入ります。'));
  box.appendChild(tRow(tBtn('📂 ファイルを えらぶ', () => { sheet.close(); pickFiles(false, false); }, 'btn-g')));
  box.appendChild(tHead('🏃 キャラの PSD を 動き つきで'));
  box.appendChild(note('レイヤー名（頭・髪・目・うで など）を 見て、' + NL + 'ゆれ・おやこ・じくを まとめて つけます。' + NL + 'あとから「動き」→「キャラのうごき」で 直せます。'));
  box.appendChild(tRow(tBtn('🏃 キャラの PSD を えらぶ', () => { sheet.close(); pickFiles(true, false); })));
  box.appendChild(tHead('🔁 差分の PSD を つなぐ'));
  box.appendChild(note('いちばん上の グループを 1まいずつ 差分として、' + NL + '順に 切りかえて 出します。'));
  box.appendChild(tRow(tBtn('🔁 差分の PSD を えらぶ', () => { sheet.close(); pickFiles(false, true); })));
}
const openE = (key) => sheet.openPages('🖼 絵・動画', [
  { key: 'yomu',   label: '読みこむ', build: (box) => yomuRows(box) },
  { key: 'haikei', label: '背景',     build: (box) => buildBgSheet2(box, () => sheet.close()) },
  { key: 'sozai',  label: '素材',     build: (box) => buildSozaiSheet(box, () => { sheet.close(); pickFiles(false, false); }) },
  { key: 'motte',  label: 'ほかの 道具', build: (box) => buildMotteSheet(box) }
], key || 'yomu');
const openSozai = (key) => openE(key === 'motte' ? 'motte' : 'sozai');
/* 🗣 こえ・📥 もってくる（PC の 読み上げサーバー・ほかの 道具と つなぐ） */
/* 🔊 音 … 読みこみ・録音・声を 作る・はやさ を 1つに */
const openOto = (key) => sheet.openPages('🔊 音', [
  { key: 'oto', label: '音',       build: (box) => audioRows(box, () => sheet.close()) },
  { key: 'koe', label: '声を 作る', build: (box) => buildKoeSheet(box) },
  { key: 'bpm', label: 'はやさ',    build: (box) => buildHayasaSheet(box) }
], key || 'oto');
$('#dkOto').addEventListener('click', () => openOto());
const openKoe = () => openOto('koe');
const openMotte = () => openSozai('motte');
$('#dkKoe').addEventListener('click', openKoe);
$('#dkMotte').addEventListener('click', openMotte);
setTsunagiOpeners(openKoe, openMotte);
setTsunagiHooks({
  toast: (m) => toast(m),
  busy: (on, m) => busy(on, m),
  syncAudio: () => syncAudioLayer(),
  addFiles: (files) => { rigNext = false; sabunNext = false; return handleFiles(files); },
  refresh: () => { refresh(); sheet.refresh(); }
});
$('#dkDan').addEventListener('click', () => sheet.open('☰ ならび', (box) => buildDanSheet(box)));
$('#dkFuda').addEventListener('click', () => sheet.open('🎫 ふだ', (box) => buildFudaSheet(box)));
$('#dkUta').addEventListener('click', () => sheet.open('🎵 うた', (box) => buildUtaSheet(box)));
$('#dkMoji').addEventListener('click', () => sheet.open('🔤 もじ', (box) => buildMojiSheet(box)));
$('#dkHayasa').addEventListener('click', () => sheet.open('🥁 はやさ', (box) => buildHayasaSheet(box)));
/* 🎞 しあげ … 画面ぜんたいの 仕上げ と 場面の つなぎ を 1つに */
$('#dkShiage').addEventListener('click', () => sheet.openPages('🎞 しあげ', [
  { key: 'shiage',  label: '画面の 仕上げ', build: (box) => buildShiageSheet(box, () => sheet.close()) },
  { key: 'tsunagi', label: '場面の つなぎ', build: (box) => buildTsunagiSheet(box) }
], 'shiage'));
/* ✨ エフェクト … レイヤーを 1まい 足す 飾り（光・衝撃・漫符・天気）と 集中線・流線 */
$('#dkEffect').addEventListener('click', () => sheet.openPages('✨ エフェクト', [
  { key: 'fx',    label: '光・衝撃 など', build: (box) => buildEffectSheet(box, {
      toast, refresh: () => { refresh(); sheet.close(); }, busy: (m) => m ? busy(true, m) : busy(false) }) },
  { key: 'lines', label: '集中線・流線', build: (box) => buildLinesSheet(box, () => sheet.close()) }
], 'fx'));
$('#dkTsunagi').addEventListener('click', () => sheet.open('🔀 つなぎ', (box) => buildTsunagiSheet(box)));
/* ✂ きる … いまの 時こくで 2つに。前は ここまで、うしろは ここから 出る（キーは どちらにも のこる） */
$('#dkKiru').addEventListener('click', () => {
  const l = selected();
  if(!l || l.kind === 'cam') return toast('きる レイヤーを えらんでね');
  const t = +S.time.toFixed(3);
  const s0 = l.span || {};
  const from = s0.from == null ? 0 : s0.from, to = s0.to == null ? S.proj.duration : s0.to;
  if(t <= from + 0.01 || t >= to - 0.01) return toast('出て いる ところの まん中で きってね');
  let b = null;
  edit('きる', () => {
    b = duplicateLayers(S.proj, [l.id])[0];
    l.span = { from: s0.from == null ? null : s0.from, to: t };
    b.span = { from: t, to: s0.to == null ? null : s0.to };
    b.name = l.name + '（うしろ）';
    S.sel = b.id;
  });
  toast(t.toFixed(2) + '秒で きりました');
  refresh();
});
$('#hone').addEventListener('click', () => {
  if(S.honeMode) return setHoneMode(false);
  const l = selected();
  if(isHone(l)) return setHoneMode(true);
  const ids = [...new Set([...(S.pick || []), ...(l ? [l.id] : [])])];
  const src = S.proj.layers.filter(x => ids.includes(x.id) && x.kind === 'image' && x.frames && x.frames.length);
  if(!src.length) return toast('骨を つける 絵を えらんでね（☑ で いくつも えらべます）');
  const all = computeAllH(S.proj, S.time);
  const parts = [];
  /* うしろの 絵から（あとに 足した ものが 手前に 描かれる） */
  [...src].reverse().forEach(x => {
    const e = all[x.id]; if(!e) return;
    const aid = x.frames[0], a = S.proj.assets[aid]; if(!a) return;
    const m = e.mNoCam || e.m, pv = x.pivot || { x: .5, y: .5 };
    parts.push({ name: x.name, asset: aid,
      place: { a: m.a, b: m.b, c: m.c, d: m.d,
               tx: m.tx - (m.a * a.w * pv.x + m.c * a.h * pv.y),
               ty: m.ty - (m.b * a.w * pv.x + m.d * a.h * pv.y) } });
  });
  let made = null;
  edit('骨キャラを つくる', () => {
    made = newHoneLayer(S.proj, parts);
    const at = Math.min(...src.map(x => S.proj.layers.indexOf(x)));
    S.proj.layers.splice(Math.max(0, at), 0, made);
    src.forEach(x => { x.visible = false; });
    S.sel = made.id; S.pick = [];
  });
  toast(parts.length + 'まいで 骨キャラを つくりました（もとの 絵は かくしました）。➕ で 骨を 足そう');
  refresh();
  setHoneMode(true);
  honeUI.setTool('add');
});   // 動く文字の 書たいが とどいたら 描きなおす
onRestore(() => refresh());

/* 設定を 右に つけた／はずした ぶん、絵の 場所を ずらす。
   ずらさないと、見えて いた ところが 幕の 下に 入って しまう。
   ズームは そのまま に する（つけるたび に 大きさが 変わると 目が つかれる）。 */
setDockHook((on) => {
  const w = parseFloat(getComputedStyle(document.documentElement)
              .getPropertyValue('--dock-w')) || 340;
  S.view.x += (on ? -w / 2 : w / 2);
  setTimeout(() => { stage.resize(); refresh(); }, 0);
});

/* ---- じどう保存 ----
   ブラウザで もどってしまっても 作りかけが 残るように、
   手が止まったら 端末の中へ しまう。 */
const saver = autoSaver(() => S.proj, {
  wait: 1200,
  getId: () => S.docId,
  getAudio: () => (Audio.A.bytes ? { name: Audio.A.name, bytes: Audio.A.bytes } : null),
  getThumb: () => makeThumb(),
  onDone: (ok, err) => {
    if(ok) return;
    if(!saveWarned){ saveWarned = true; toast('じどう保存が できません（' + (err && err.message || '') + '）'); }
  }
});
let saveWarned = false;
onChange(() => { if(S.ready) saver.touch(); });

/* ---- 右の 設定は いつも 出して おく（動画工房と おなじ） ----
   よこ画面の タブレットでは、なにも ひらいて いない ときも 右に
   えらんだ レイヤーの 設定を 出す。えらび直すと その レイヤーに かわる。
   ほかの 道具（表情・カメラ など）を ひらいた ときは そちらが 出る。
   絵を 直接 いじる モード（ペン・ゆがみ・骨 など）の あいだは 出さない */
(() => {
  let auto = false, shownFor = undefined, busy = false;
  const inMode = () => S.warpMode || S.pinMode || S.paintMode || S.traceMode || S.spanEdit || S.honeMode;
  const hint = (box) => {
    const p = document.createElement('p');
    p.className = 'sheet-hint';
    p.textContent = 'タイムラインの レイヤーか 絵を さわると、ここに 設定が 出ます。';
    box.appendChild(p);
  };
  const show = () => {
    const l = selected();
    busy = true;
    try{
      if(l) sheet.open('レイヤー — ' + l.name, (box) => buildLayerSheet(box, () => sheet.close()));
      else sheet.open('せってい', hint);
    }finally{ busy = false; }
    auto = true; shownFor = S.sel || null;
    $('#sheet').classList.add('autop');
  };
  const back = () => setTimeout(() => {
    if(!S.ready || !canDock() || inMode() || sheet.isOpen()) return;
    show();
  }, 0);
  onChange(() => {
    if(busy || !S.ready || !canDock() || inMode()) return;
    if(!sheet.isOpen()){ show(); return; }
    if(auto && (S.sel || null) !== shownFor) show();
  });
  // ほかの 道具で ひらいた ときは「自動で 出した もの」では ない
  const _open = sheet.open, _pages = sheet.openPages;
  const manual = () => { auto = false; $('#sheet').classList.remove('autop'); };
  sheet.open = (...a) => { if(!busy) manual(); return _open(...a); };
  if(_pages) sheet.openPages = (...a) => { manual(); return _pages(...a); };
  // 道具の 設定を とじたら、えらんだ レイヤーの 設定に もどる
  new MutationObserver(() => { if(!sheet.isOpen()) back(); })
    .observe($('#sheet'), { attributes: true, attributeFilter: ['class'] });
})();
window.addEventListener('pagehide', () => { if(S.ready) saver.now(); });
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState === 'hidden' && S.ready) saver.now();
});

let lastT = performance.now();
let lastStageW = 0, lastStageH = 0;

/* 💬 セリフの「ぽ」。さいせい中に、その コマで 出た 文字の ぶんだけ 鳴らす。
   1コマに 何個も 重なる ことが ある ので、多くても 2つ までに して おく
   （それ いじょう 重ねても うるさく なるだけ）。 */
let blipSeen = -1;
function blipBetween(a, b){
  if(b - a > 0.5){ blipSeen = b; return; }       // 時間を とばした ときは 鳴らさない
  const hits = [];
  for(const l of S.proj.layers){
    if(!isTalk(l) || l.visible === false) continue;
    for(const q of blipTimes(l)){
      if(q.t > a && q.t <= b && q.t > blipSeen){ hits.push(q); if(hits.length > 2) break; }
    }
    if(hits.length > 2) break;
  }
  blipSeen = b;
  for(let i = 0; i < Math.min(2, hits.length); i++) Audio.playBlip(0.22, hits[i].hz);
}
(function loop(){
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastT) / 1000);
  lastT = now;

  if(S.playing){
    /* 音が 鳴っているときは 音の時計に 合わせる。
       絵のほうが 重くて遅れても、口の形が 声から ずれない。 */
    const at = Audio.currentTime();
    const was = S.time;
    S.time = (at == null) ? S.time + dt : at;
    /* 💬 この コマの あいだに 出た 文字の ぶんだけ「ぽ」と 鳴らす */
    if(S.time > was) blipBetween(was, S.time);
    if(S.time >= S.proj.duration){
      S.time = 0;
      blipSeen = -1;
      if(Audio.hasAudio()){                        // くり返すときは 音も 頭から
        const v = (S.proj.audio && S.proj.audio.volume != null) ? S.proj.audio.volume : 1;
        if(Audio.audioEnabled(S.proj)) Audio.play(0, v, (S.proj.audio && S.proj.audio.offset) || 0);
      }
    }
    $('#tnow').textContent = S.time.toFixed(1);
    timeline.updatePlayhead();
    dirty = true;
  }
  // 目もりを さわるなど、ほかの所で 止まったときも 音を そろえる
  if(!S.playing && Audio.isPlaying()) Audio.stop();

  /* 絵の 欄の 大きさが 変わって いないか、毎コマ たしかめる。

     ウィンドウを 変えなくても 欄の 大きさは 変わる
     （シートの 出し入れ、タイムラインの たたみ、
       アドレスバーの 出入り、道具の ならびなおし など）。
     気づかないと 紙が 古いままに なって、下の ほうが 切れて 見える。
     はかるだけ なので 軽い。 */
  const sr = stageHost.getBoundingClientRect();
  if(Math.abs(sr.width - lastStageW) > 0.5 || Math.abs(sr.height - lastStageH) > 0.5){
    lastStageW = sr.width; lastStageH = sr.height;
    stage.resize();
    dirty = true;
  }

  if(dirty){ stage.draw(); honeUI.draw($('#stageCv').getContext('2d')); ov.draw(S.proj, S.time); dirty = false; }
  else if(ov.open && ov.needs()) ov.draw(S.proj, S.time);
  requestAnimationFrame(loop);
})();

/* 作品の 見本の絵。さいしょの画面の ならびに つかう。
   小さく描くだけなので 重くない。 */
let thumbCv = null;
function makeThumb(){
  try{
    if(!S.proj.layers.length) return null;
    const long = Math.max(S.proj.w, S.proj.h);
    const k = 220 / long;
    if(!thumbCv) thumbCv = document.createElement('canvas');
    thumbCv.width = Math.max(2, Math.round(S.proj.w * k));
    thumbCv.height = Math.max(2, Math.round(S.proj.h * k));
    const R = createRenderer(thumbCv);
    R.draw(S.proj, S.imgs, 0, { x:0, y:0, z:1 }, { forExport: true, scale: k });
    return thumbCv.toDataURL('image/jpeg', 0.7);
  }catch(_){ return null; }
}

/* ================= 通知 ================= */
let toastTimer = null;
function toast(msg){
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 1800);
}
function busy(on, msg){
  $('#busy').classList.toggle('on', !!on);
  if(msg) $('#busyMsg').textContent = msg;
}

/* ================= 読み込み ================= */
/** PSD かどうかを、名前・種類・中身の順に見て決める。
    Android では名前も種類もあてにならないことがあるので、
    最後は先頭4バイトの「8BPS」で確かめる。 */
async function looksLikePsd(f){
  if(/\.psd$/i.test(f.name)) return true;
  if(/photoshop/i.test(f.type || '')) return true;
  if(/^image\/(png|jpeg|jpg|webp|gif|bmp)$/i.test(f.type || '')) return false;
  try{
    const head = new Uint8Array(await f.slice(0, 4).arrayBuffer());
    return head[0] === 0x38 && head[1] === 0x42 && head[2] === 0x50 && head[3] === 0x53;
  }catch(_){ return false; }
}

/* 「うごき つきで よみこむ」を おした あいだだけ true。
   PSD を 入れた あと、名前から あたりを つけて ゆれ・おやこ・じくを つける。 */
let rigNext = false;
let sabunNext = false;
/* 入れる ときは 聞かない。
   5秒で ひとまわり・うごきは「しぜん」で 入れて、
   直したく なったら モーション →「🧍 キャラのうごき」で 変える。
   （入れる たびに 2回 聞かれるのが わずらわしい、という ことで こう した） */
const RIG_LOOP = 5;
const RIG_MOTION = 'しぜん';

async function handleFiles(files){
  const all = [...files];
  const psd = [], imgs = [], other = [], vids = [];
  for(const f of all){
    if(isVideoFile(f)) vids.push(f);
    else if(await looksLikePsd(f)) psd.push(f);
    else if(/^image\//.test(f.type || '')) imgs.push(f);
    else other.push(f);
  }
  if(vids.length){
    try{
      for(const f of vids){
        busy(true, '動画を よみこみ中…');
        let r = null;
        beginEdit('動画を 入れる');
        try{
          r = await addVideoFile(f, { onProgress: (i, n) => busy(true, '動画を 絵に して います… ' + i + ' / ' + n) });
        }finally{ commitEdit(); }
        /* 音が まだ なければ、動画の 音を 使う */
        let au = '';
        if(!Audio.hasAudio()){
          try{
            await Audio.loadAudio(f, f.name);
            S.proj.audio = { name: f.name, volume: 1, duration: Audio.A.buf.duration };
            au = '・音も 入れました';
          }catch(_){}
        }
        if(r.sec > S.proj.duration) S.proj.duration = Math.ceil(r.sec);
        toast('動画を ' + r.frames + 'コマに しました' + au
          + (r.cut ? '（' + VIDEO_MAX_SEC + '秒で 切りました）' : ''));
      }
    }catch(err){
      toast(err.message || '動画を よみこめませんでした');
    }finally{
      busy(false);
      refresh();
    }
    if(!psd.length && !imgs.length) return;
  }
  /* 🎞 動く GIF・WebP・APNG は コマに ほどいて パラパラの レイヤーに。
     動かない ものは ふつうの 画像として 下で 読む */
  if(imgs.some(mayAnimate)){
    const still = [];
    let made = 0;
    for(const f of imgs){
      if(!mayAnimate(f)){ still.push(f); continue; }
      let r = null;
      busy(true, '動く 画像を ほどいて います…');
      beginEdit('動く 画像を 入れる');
      try{
        r = await addAnimImageFile(f, { onProgress: (i, n) => busy(true, '動く 画像を コマに して います… ' + i + ' / ' + n) });
      }catch(err){ console.warn(err); }
      finally{ commitEdit(); busy(false); }
      if(r){ made++; toast('動く 画像を ' + r.frames + 'コマに しました（' + r.sec.toFixed(2) + '秒で くり返し）'); }
      else still.push(f);
    }
    imgs.length = 0; imgs.push(...still);
    if(made) refresh();
    if(!psd.length && !imgs.length) return;
  }
  if(!psd.length && !imgs.length){
    toast(other.length
      ? 'これは読めません（PSD・PNG・JPEG・動画 をえらんでね）'
      : 'PSD・PNG・JPEG を選んでね');
    return;
  }

  try{
    if(psd.length){
      busy(true, 'PSDをよみこみ中…');
      const r = await importPsd(psd[0]);
      if(sabunNext && r.layers && r.layers.length){
        let f = null;
        edit('差分つなぎ', () => {
          f = makeSabun(S.proj, r.layers, psd[0].name.replace(/\.psd$/i, '') || '差分');
        });
        toast(f ? `差分 ${f.sabun && S.proj.layers.filter(l => l.parent === f.id).length}まいを つなぎました`
                : 'グループが 1つしか ないので つなげませんでした');
      } else if(rigNext && r.layers && r.layers.length){
        let rep = null;
        edit('うごきを つける', () => {
          rep = autoRig(S.proj, r.layers, (l) => frameAsset(l, 0), {
            loop: RIG_LOOP,
            motion: RIG_MOTION,
            folder: true,
            folderName: psd[0].name.replace(/\.psd$/i, '') || 'キャラ'
          });
        });
        toast(`${r.count}まいのレイヤーをよみこみました`);
        setTimeout(() => alert(rigReport(rep)), 320);
      } else {
        toast(`${r.count}まいのレイヤーをよみこみました`);
      }
    }
    /* 🔁 差分つなぎ で PNG・JPEG を えらんだ とき … 1まい ＝ 差分 1まい として つなぐ
       （ファイル名の じゅん。1.png → 2.png → …） */
    if(imgs.length && sabunNext && !psd.length){
      busy(true, '画像をよみこみ中…');
      const before = new Set(S.proj.layers.map(l => l.id));
      const n = await addImageFiles(imgs, false);
      const made = S.proj.layers.filter(l => !before.has(l.id));
      if(made.length < 2){
        toast(n ? '差分には 2まい いじょう えらんでね（いまは ふつうに 入れました）' : 'よみこめませんでした');
      } else {
        let f = null;
        edit('差分つなぎ', () => { f = makeSabun(S.proj, made, (imgs[0].name || '差分').replace(/[\d_\-\s]*\.[a-z0-9]+$/i, '') || '差分'); });
        toast(f ? '差分 ' + S.proj.layers.filter(l => l.parent === f.id).length + 'まいを つなぎました' : 'つなげませんでした');
      }
      imgs.length = 0;
    }
    if(imgs.length){
      busy(true, '画像をよみこみ中…');
      // PNGを2枚以上まとめて選んだら、コマ列にするか聞く
      let asFrames = false;
      if(imgs.length > 1){
        busy(false);
        asFrames = confirm(
          `${imgs.length}まい えらびました。\n\n` +
          `OK … 1つのレイヤーの「コマ」にする（パラパラアニメ用）\n` +
          `キャンセル … べつべつのレイヤーにする`
        );
        busy(true, '画像をよみこみ中…');
      }
      const n = await addImageFiles(imgs, asFrames);
      toast(asFrames ? `${n}コマのレイヤーを作りました` : `${n}まいよみこみました`);
    }
  }catch(err){
    toast(err.message || 'よみこめませんでした');
  }finally{
    busy(false);
    refresh();
  }
}

fileInput.addEventListener('change', (e) => {
  handleFiles(e.target.files);
  e.target.value = '';
});

/* ドラッグ＆ドロップ（PC） */
['dragenter','dragover'].forEach(ev =>
  stageHost.addEventListener(ev, (e) => { e.preventDefault(); $('#drop').classList.add('on'); }));
['dragleave','drop'].forEach(ev =>
  stageHost.addEventListener(ev, (e) => { e.preventDefault(); $('#drop').classList.remove('on'); }));
stageHost.addEventListener('drop', (e) => {
  if(e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
});

/* ================= ボタン ================= */
/* ついか ＝ 絵をよみこむ。文字は となりの「もじ」ボタン。 */
$('#add').addEventListener('click', () => openE());
$('#addRig').addEventListener('click', () => { rigNext = true; sabunNext = false; fileInput.click(); });
$('#addSabun').addEventListener('click', () => { rigNext = false; sabunNext = true; fileInput.click(); });

/* もじ ＝ 文字を つくる／なおす。ここは 文字のことだけ。
   「決定」を おすまで 画面には 出ない。 */
/* 🅰 文字 … ふつうの 文字・動く 文字（テロップ・みち・積み上げ）・セリフ・歌詞 を 1つに。
   まえは「テキスト」「もじ」「うた」と 3つ あって、どれに 何が あるか 分かりにくかった */
$('#text').addEventListener('click', () => sheet.openPages('🅰 文字', [
  { key: 'futsu',  label: 'ふつう',   build: (box) => buildTextSheet(box, () => sheet.close()) },
  { key: 'ugoku',  label: '動く 文字', build: (box) => buildMojiSheet(box) },
  { key: 'serifu', label: 'セリフ',   build: (box) => buildSerifuSheet(box) },
  { key: 'uta',    label: '歌詞',     build: (box) => buildUtaSheet(box) }
], (() => { const l = selected(); return !l ? 'futsu' : l.kind === 'moji' ? 'ugoku' : l.kind === 'talk' ? 'serifu' : 'futsu'; })()));

/* ---- クリップ ＝ えらんだレイヤーの形で ぬく ---- */
$('#clip').addEventListener('click', () => {
  const l = selected();
  if(!l) return toast('レイヤーをえらんでね');
  sheet.open('クリップ（' + l.name + '）', (box) => {
    const nl = String.fromCharCode(10);
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '「' + l.name + '」を、えらんだ レイヤーの形で ぬきます。' + nl
      + 'かみのけを かおの形で ぬく、もようを からだの形で ぬく、' + nl
      + 'といった 使いかたが できます。';
    box.appendChild(e);
    box.appendChild(clipRow(l));
  });
});

/* ---- なぞって うごかす ----
   ① みちを なぞる（絵の上）
   ② 何秒で 通るかを きめる
   ③ 道のりで 等分に キーフレームを うつ */
function setTraceMode(on){
  if(on && S.paintMode) setPaintMode(false);
  S.traceMode = !!on;
  if(!on){ S.tracePts = null; S.train = null; S.maskFor = null; }
  $('#tracemode').hidden = !on;
  if(on){
    S.playing = false;
    stopSound();
    toast('ピンクの わくの 内がわから なぞってね');
  }
  refresh();
}

/* なぞった みち（キャンバスの ざひょう）を、
   その レイヤーが 持っている ざひょう（親から 見た ところ）に 直す。 */
function pathForLayer(l, pts){
  const poses = computeAll(S.proj, S.time);
  const pm = l.parent && poses[l.parent] ? poses[l.parent].m : null;
  if(!pm) return pts.map(p => ({ x: p.x, y: p.y }));
  const inv = M.inv(pm);
  return pts.map(p => {
    const q = M.apply(inv, p.x, p.y);
    return { x: q.x, y: q.y };
  });
}

/* ---- ✂ マスク ----
   かこんだ 形で その レイヤーを 切りぬく。
   形の もちかたが 2とおり ある。
     ふつうの レイヤー … 絵の 中の ざひょう（動かすと ついてくる）
     フォルダ         … 画面の ざひょう（画面に すわった まま）
   アフターエフェクトの マスクと 同じ 考え方。 */
setMasker((l, opt) => {
  if(!l) return toast('レイヤーを えらんでね');
  S.sel = l.id;
  S.maskFor = l.id;
  /* どう つかう かこみか … あたらしく 足す／その マスクを かこみ直す */
  maskAim = { mode: (opt && opt.mode) || 'add', at: opt && opt.at != null ? opt.at : -1 };
  sheet.close();
  setTraceMode(true);
  toast(maskAim.at >= 0 ? 'この マスクの 形を かこみ直してね'
                        : (maskAim.mode === 'sub' ? 'ぬく ところを かこんでね'
                                                  : '切りぬく 形を ぐるっと かこんでね'));
});

/* いま かこんで いる マスクの ゆくえ */
let maskAim = { mode: 'add', at: -1 };

function maskFromTrace(l, pts){
  if(isFolder(l)) return pts.map(p => ({ x: Math.round(p.x), y: Math.round(p.y) }));
  const poses = computeAll(S.proj, S.time);
  const po = poses[l.id];
  const a = frameAsset(l, po ? po.v.frame : 0);
  if(!po || !a) return null;
  const pvx = (l.pivot && l.pivot.x != null) ? l.pivot.x : 0.5;
  const pvy = (l.pivot && l.pivot.y != null) ? l.pivot.y : 0.5;
  const inv = M.inv(po.m);
  return pts.map(p => {
    const q = M.apply(inv, p.x, p.y);
    return { x: Math.round(q.x + a.w * pvx), y: Math.round(q.y + a.h * pvy) };
  });
}

function onTraced(){
  /* ✂ マスクを かこんで いる とちゅう なら、みちでは なく マスク */
  if(S.maskFor){
    const l = S.proj.layers.find(x => x.id === S.maskFor);
    const pts = l && S.tracePts && S.tracePts.length >= 3
      ? maskFromTrace(l, S.tracePts) : null;
    S.maskFor = null;
    if(!pts){ setTraceMode(false); return toast('うまく かこめませんでした'); }
    edit('マスクを かける', () => {
      const ms = toMasks(l);
      const at = (maskAim.at >= 0 && maskAim.at < ms.length) ? maskAim.at : -1;
      if(at < 0){
        ms.push(newMask(pts, maskAim.mode));
      } else {
        const old = ms[at];
        if(maskAnimated(l) && old.pts && old.pts.length >= 3){
          /* キーフレームが うって あるなら、点の 数を そろえて
             いまの 時こくの 形として キーフレームに する
             （数が ずれると キーフレームと 形が 合わなく なる） */
          const fit = resamplePoly(pts, old.pts.length);
          setMaskKeys(l, at, S.time, fit, setPin);
        } else {
          old.pts = pts;
        }
      }
      l._maskKey = null;
    });
    toast(pts.length + 'コの 点で 切りぬきました');
    setTraceMode(false);
    return;
  }

  const train = S.train;
  const l = train ? train.chars[0] : selected();
  if(!l || !S.tracePts || S.tracePts.length < 2) return;

  const open = () => sheet.open(train ? '🚂 なぞった みち' : 'なぞった みち',
    (box) => buildPathSheet(box, () => sheet.close(), S.tracePts, (opt) => {

    /* ---- 列車 ----
       1字ずつ おくれて 出発する。おくれる ぶんだけ
       うしろに ならぶ ので、つながって 走って いるように 見える。 */
    if(train){
      const chars = train.chars;
      const n = { v: 0 };
      /* 車間は「みちの 上で 何ドット あける か」。
         秒で きめると、ゆっくり 走らせた とき 車間まで つまって
         団子に なって しまう。ドットで きめれば、はやさを かえても
         ならびは 変わらない。 */
      const len = Math.max(1, pathLength(S.tracePts));
      const gapSec = (opt.gapPx || 0) / len * opt.dur;
      edit('一文字ずつ みちを 走る', () => {
        chars.forEach((c, i) => {
          const start = S.time + i * gapSec;
          n.v += pathKeys(c, pathForLayer(c, S.tracePts), {
            start, dur: opt.dur, ease: opt.ease, count: opt.count,
            orient: opt.orient, orientOff: opt.orientOff
          });
          /* 走って いる あいだ だけ 出す。
             きめないと、出るまえ・着いたあとに はしっこへ たまる。 */
          if(opt.only) c.span = { from: +start.toFixed(2),
                                  to: +(start + opt.dur).toFixed(2) };
          else delete c.span;
          /* 文字は 読めないと 意味が ない ので、
             残像は えらんだ ぶんだけ。0 なら カメラの ぶんも うけない。 */
          c.mblur = opt.mb || 0;
          c.noMB = !(opt.mb > 0.001);
        });
        /* まとめた フォルダにも 同じ きまりを かける。
           フォルダに カメラの 残像が かかると、
           中の 字の 設定は 通りこされて しまう。 */
        if(train.folder){
          train.folder.mblur = opt.mb || 0;
          train.folder.noMB = !(opt.mb > 0.001);
        }
      });
      toast(chars.length + '文字が 走ります');
      S.train = null;
      setTraceMode(false);
      return;
    }

    const n = { v: 0 };
    edit(opt.orient ? '進む むきに むけて うごかす' : 'なぞった みちで うごかす', () => {
      n.v = pathKeys(l, pathForLayer(l, S.tracePts), {
        start: S.time, dur: opt.dur, ease: opt.ease, count: opt.count,
        orient: opt.orient, orientOff: opt.orientOff
      });
    });
    toast(n.v ? (opt.orient ? '進む むきに 頭を むけて うごきます'
                            : Math.round(n.v / 2) + 'コの キーフレームで うごきます')
              : 'うてませんでした');
    setTraceMode(false);
  }));

  setPathReopener(open);
  open();
}

/* ---- 🚂 一文字ずつ 走らせる ----
   えらんで いる 文字を 1字ずつの レイヤーに ばらしてから、
   ふつうの「みちを なぞる」に 入る。 */
setTrainer(async () => {
  const l = selected();
  if(!l || l.kind !== 'text') return toast('文字レイヤーを えらんでね');
  beginEdit('一文字ずつに わける');
  const r = await splitTextChars(l);
  const made = r.chars || [];
  if(!made.length){ commitEdit(); return toast('2文字いじょう ないと わけられません'); }
  commitEdit();
  S.train = { chars: made, folder: r.folder || null, from: l.id };
  S.sel = made[0].id;
  toast(made.length + '文字に わけました。みちを なぞってね');
  sheet.close();
  setTraceMode(true);
});
setTracer(() => {
  if(!selected()) return toast('レイヤーを えらんでね');
  sheet.close();
  setTraceMode(true);
});
$('#trClose').addEventListener('click', () => setTraceMode(false));

/* ---- ペイント ----
   ペンで 書いている あいだは、絵の上の さわりを ぜんぶ ペンに する。
   （うっかり レイヤーを 動かして しまわない ように） */
function setPaintMode(on){
  S.paintMode = on;
  $('#paintmode').hidden = !on;
  $('#paint').classList.toggle('on', on);
  if(on){
    if(S.pinMode) setPinMode(false);
    if(S.traceMode) setTraceMode(false);
    toast(S.penErase ? 'けしゴムです' : '絵の上を なぞって かこう');
  }
  paintUI();
  refresh();
}
function paintUI(){
  $('#pnPen').classList.toggle('on', !S.penErase);
  $('#pnEraser').classList.toggle('on', S.penErase);
  $('#pnSize').textContent = Math.round(S.penWidth);
  $('#pnColor').style.color = S.penColor;
}
setPainter(() => {
  const l = selected();
  if(!l || l.kind !== 'paint'){
    return toast('ペイントの かみを えらんでね');
  }
  sheet.close();
  setPaintMode(true);
});
$('#paint').addEventListener('click', () => {
  if(S.paintMode) return setPaintMode(false);
  sheet.open('ペイント', (box) => buildPaintSheet(box, () => sheet.close()));
});
$('#pnClose').addEventListener('click', () => setPaintMode(false));

/* ---- ワープ・自由変形 ----
   絵の上に あみの目（かご）を かぶせて 引っぱる。
   ・自由変形 … 赤い 四すみだけ。中は 自動で ついてくる
   ・ワープ   … むらさきの あみの目を 1つずつ */
const SOFTS = [['かたい', 0], ['やわ 小', 0.8], ['やわ 中', 1.2], ['やわ 大', 2]];
const BRUSHES = [['筆 細', 0.10], ['筆 中', 0.18], ['筆 太', 0.30]];
let brushI = 1;
const GRIDS = [2, 3, 4, 6, 8];
let softI = 2, gridI = 1;

function warpUI(){
  const lw = selected();
  $('#wpKey').classList.toggle('on', !!(lw && cageHasKeys(lw)));
  $('#wpFree').classList.toggle('on', S.warpMode === 'free');
  $('#wpWarp').classList.toggle('on', S.warpMode === 'warp');
  $('#wpLock').classList.toggle('on', S.warpMode === 'lock');
  $('#wpLock').textContent = S.warpMode === 'lock' && S.lockErase ? '🧽 とかす' : '🖌 かためる';
  $('#wpBrush').textContent = BRUSHES[brushI][0];
  $('#wpBrush').hidden = S.warpMode !== 'lock';
  $('#wpSoft').textContent = SOFTS[softI][0];
  $('#wpSoft').disabled = S.warpMode !== 'warp';
  const l = selected();
  $('#wpGrid').textContent = 'あみ ' + (l && l.cage ? l.cage.cols + '×' + l.cage.rows
                                                    : GRIDS[gridI] + '×' + GRIDS[gridI]);
}

function setWarpMode(mode){
  if(mode && S.pinMode) setPinMode(false);
  if(mode && S.paintMode) setPaintMode(false);
  S.warpMode = mode || null;
  S.warpSel = -1;
  $('#warpmode').hidden = !S.warpMode;
  warpUI();
  refresh();
}
setWarper((l) => {
  /* フォルダは 中身を 1まいに まとめてから ゆがめるので、
     かごは キャンバスの 大きさで 作る（キーフレームのときと 同じ）。 */
  const a = isFolder(l) ? { w: S.proj.w, h: S.proj.h } : frameAsset(l, 0);
  if(!a) return toast('絵の ない レイヤーには つかえません');
  if(!l.cage){
    edit('ワープを はじめる', () => {
      l.cage = newCage(a.w, a.h, GRIDS[gridI], GRIDS[gridI]);
    });
  }
  sheet.close();
  setWarpMode('free');
  toast('赤い 四すみを ひっぱって 形を 変えよう');
});
$('#wpClose').addEventListener('click', () => setWarpMode(null));
$('#wpFree').addEventListener('click', () => setWarpMode('free'));
$('#wpWarp').addEventListener('click', () => {
  setWarpMode('warp');
  toast('むらさきの あみの目を つまんで ひっぱろう');
});

/* 筆で なぞって かためる。
   ぬった ところは 動かなく なるので、
   そのまわりを 引っぱっても 形が くずれない
   （顔は そのままで かみだけ ゆらす、など）。
   もう一度 おすと「とかす」がわに 切りかわる。 */
/* 筆で なぞって「かたまり」に する。
   なぞった ところは 中の 形を たもった まま まるごと 動く。
   まわりは 近いほど ついてくるので、ゴムのように のびる。
   （うでを まるごと 持ち上げる、顔を そのまま 動かす など） */
$('#wpLock').addEventListener('click', () => {
  if(S.warpMode === 'lock'){
    S.lockErase = !S.lockErase;
    warpUI();
    return toast(S.lockErase ? 'なぞると とけます' : 'なぞると かたまります');
  }
  setWarpMode('lock');
  S.lockErase = false;
  warpUI();
  toast('まとめて 動かしたい ところを 筆で なぞってね' + String.fromCharCode(10)
    + 'そのあと「🫳 ワープ」で つまむと まるごと 持ち上がります');
});
$('#wpBrush').addEventListener('click', () => {
  brushI = (brushI + 1) % BRUSHES.length;
  S.lockBrush = BRUSHES[brushI][1];
  warpUI();
  refresh();
});
$('#wpSoft').addEventListener('click', () => {
  softI = (softI + 1) % SOFTS.length;
  S.warpSoft = SOFTS[softI][1];
  warpUI();
  toast('やわらかさ … ' + SOFTS[softI][0]);
});
$('#wpGrid').addEventListener('click', () => {
  const l = selected();
  if(!l || !l.cage) return;
  if(!cageFlat(l.cage) && !confirm('あみの こまかさを 変えると、いまの ワープは 消えます。いいですか？')) return;
  gridI = (gridI + 1) % GRIDS.length;
  const a = isFolder(l) ? { w: S.proj.w, h: S.proj.h } : frameAsset(l, 0);
  edit('あみの こまかさ', () => { l.cage = newCage(a.w, a.h, GRIDS[gridI], GRIDS[gridI]); });
  warpUI();
  refresh();
});
/* いまの 形を、その 時こくの キーフレームに する。
   1回 うつと、あとは 引っぱるたび に その時間の キーフレームが
   書きかわるので、そのまま ワープの アニメに なる。 */
$('#wpKey').addEventListener('click', () => {
  const l = selected();
  if(!l || !l.cage) return;
  /* おすたび に、いまの 形を その 時こくの キーフレームに する。
     （とじる ボタンでは ない。けす ときは タイムラインで
       その キーフレームを えらんで 🗑 けす） */
  edit('ワープに キーフレームをうつ', () => { cageKeys(l, S.time); });
  toast(S.time.toFixed(2) + '秒に キーフレームを うちました' + String.fromCharCode(10)
    + '時間を うごかして 形を 変えると アニメに なります');
  warpUI();
  refresh();
});

$('#wpReset').addEventListener('click', () => {
  const l = selected();
  if(!l || !l.cage) return;
  if(S.warpMode === 'lock'){
    if(!hasLock(l.cage)) return toast('かためた ところは ありません');
    edit('かためたのを ぜんぶ とかす', () => { clearLock(l.cage); });
    toast('ぜんぶ とかしました');
    return refresh();
  }
  edit('ワープを もどす', () => { resetCage(l.cage); });
  toast('もとの 形に もどしました');
  refresh();
});

/* ---- 長さを 調節（ここから ここまで 出す）----
   ふだんは タイムラインに 出さない。ここを おした ときだけ 出す。
   スマホの せまい タイムラインでは、いつも 出ていると 見にくいので。 */
function spanLayer(){ return S.proj.layers.find(x => x.id === S.spanEdit) || null; }

function spanInfo(){
  const l = spanLayer();
  if(!l) return;
  $('#spanInfo').textContent = l.span
    ? (l.span.from || 0).toFixed(2) + '〜' + (l.span.to == null ? 'さいご' : l.span.to.toFixed(2) + '秒')
    : 'ずっと 出す';
}

function setSpanMode(id){
  S.spanEdit = id || null;
  $('#spanmode').hidden = !S.spanEdit;
  spanInfo();
  refresh();
}
setSpanner((l) => { setSpanMode(l.id); });
$('#spClose').addEventListener('click', () => setSpanMode(null));

/* 再生バーの ところを「ここから」「ここまで」に する。

   つまみを ひっぱるのは、画面の はしに 近いと スマホの
   「もどる」に とられて しまう ことが ある。
   こちらは 画面の まん中あたりの ボタンを おすだけなので、
   はしを さわらずに きめられる。
   （再生バーは タイムラインの どこを おしても 動かせる） */
function setSpanEnd(which){
  const l = spanLayer();
  if(!l) return;
  const t = +S.time.toFixed(2);
  edit('出す ところ', () => {
    const sp = l.span || (l.span = { from: 0, to: S.proj.duration });
    if(which === 'from') sp.from = Math.min(t, sp.to - 0.05);
    else                 sp.to   = Math.max(t, sp.from + 0.05);
    sp.from = Math.max(0, +sp.from.toFixed(3));
    sp.to   = Math.min(S.proj.duration, +sp.to.toFixed(3));
    // ぜんぶの 長さに もどったら「きめて いない」ことに する
    if(sp.from <= 1e-6 && sp.to >= S.proj.duration - 1e-6) l.span = null;
  });
  toast(l.span ? (l.span.from || 0).toFixed(2) + '秒 〜 ' + (l.span.to == null ? 'さいご まで' : l.span.to.toFixed(2) + '秒') + ' だけ 出します'
               : 'ずっと 出します');
  spanInfo();
  refresh();
}
$('#spFrom').addEventListener('click', () => setSpanEnd('from'));
$('#spTo').addEventListener('click', () => setSpanEnd('to'));
$('#spAll').addEventListener('click', () => {
  const l = spanLayer();
  if(!l) return;
  edit('ずっと 出す', () => { l.span = null; });
  toast('ずっと 出すように しました');
  spanInfo();
  refresh();
});
$('#pnPen').addEventListener('click', () => { S.penErase = false; paintUI(); toast('ペン'); });
$('#pnEraser').addEventListener('click', () => { S.penErase = true; paintUI(); toast('けしゴム'); });
$('#pnThin').addEventListener('click', () => {
  S.penWidth = Math.max(1, Math.round(S.penWidth * 0.75)); paintUI();
});
$('#pnThick').addEventListener('click', () => {
  S.penWidth = Math.min(80, Math.round(S.penWidth * 1.35) + 1); paintUI();
});
$('#pnColor').addEventListener('click', () => {
  sheet.open('ペンの色', (box) => {
    box.appendChild(colorPick('ペンの色', () => S.penColor, v => { S.penColor = v; paintUI(); }));
  });
});
$('#pnUndo').addEventListener('click', () => {
  const l = selected();
  if(!l || l.kind !== 'paint' || !(l.strokes || []).length) return toast('けす ものが ありません');
  edit('ひとふで もどす', () => { l.strokes.pop(); paintDirty(l); });
  refresh();
});
$('#trUndo').addEventListener('click', () => { S.tracePts = null; refresh(); });

/* ---- パペットピン ---- */
function setPinMode(on){
  if(on && S.paintMode) setPaintMode(false);
  S.pinMode = on;
  S.pinSel = -1;
  if(!on) S.boneGuide = null;
  $('#pinmode').hidden = !on;
  $('#pivot').classList.toggle('on', on);
  if(on) toast('絵の上をおして パペットピンを さそう');
  refresh();
}
$('#pivot').addEventListener('click', () => {
  if(!selected()) return toast('レイヤーをえらんでね');
  setPinMode(!S.pinMode);
});
$('#pmClose').addEventListener('click', () => {
  if(S.boneGuide){ finishKata(selected()); refresh(); return; }
  setPinMode(false);
});

/* 🦴 骨の 型。どこを どの 順に おすか を 出して、ピンの 種類も 合わせる */
function kataGuide(){
  const g = S.boneGuide, el = $('#pmGuide');
  el.hidden = !g;
  if(g) el.textContent = g.kata.icon + ' つぎ: ' + kataStep(g).name + (g.kata.open && g.i > 1 ? '（おわりは 完了）' : '');
}
setKataNotify((g, l) => {
  toast(g.kata.sway ? '骨を 打ちました。ゆれも つけました（モーション → ゆれ で 直せます）'
                    : '骨を 打ちました。ピンを つまむと そこから 先が ついて きます');
  kataGuide();
});
$('#pmKata').addEventListener('click', () => {
  const l = selected();
  if(!l) return toast('レイヤーをえらんでね');
  sheet.open('骨の型', (box) => {
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = 'えらぶと、絵の 上の どこを どの 順に おすか 出します。'
      + ((l.pins || []).length ? String.fromCharCode(10) + 'いまの ピンは 消して 打ちなおします（もどす で 戻せます）。' : '');
    box.appendChild(e);
    const wrap = document.createElement('div');
    wrap.className = 'presets';
    BONE_KATA.forEach(k => {
      const b = document.createElement('button');
      b.className = 'preset';
      const f = document.createElement('span'); f.className = 'pfig emo'; f.textContent = k.icon;
      const n = document.createElement('span'); n.className = 'pname'; n.textContent = k.name;
      b.append(f, n);
      b.title = k.steps.map(x => x[0]).join(' → ') + (k.open ? ' → …' : '');
      b.addEventListener('click', () => {
        S.boneGuide = { kata: k, i: 0, fresh: (l.pins || []).length > 0 };
        sheet.close();
        if(!S.pinMode) setPinMode(true);
        toast('「' + kataStep(S.boneGuide).name + '」を おしてね');
        kataGuide();
      });
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  });
});
const PIN_KINDS = [['pmMove','move'], ['pmFix','fix'], ['pmJoint','joint'], ['pmDel','del']];
PIN_KINDS.forEach(([id, kind]) => {
  $('#' + id).addEventListener('click', () => {
    S.pinKind = kind;
    PIN_KINDS.forEach(([x]) => $('#' + x).classList.toggle('on', x === id));
    toast(kind === 'move'  ? 'おした所に うごかすキーフレーム'
        : kind === 'fix'   ? 'おした所に とめるキーフレーム'
        : kind === 'joint' ? 'ひじ・ゆびの ように カクッと 折れるキーフレーム（キーフレームをおすと 切りかえ）'
        : 'キーフレームをおすと けせます');
  });
});

/* ---------- 作業中だけ 音を 切る ----------
   書き出しは 鳴らさずに 音の もとから つくる ので、
   ここを 切って いても 動画には ちゃんと 音が 入る。 */
function showMute(){
  const b = $('#mute');
  if(!b) return;
  const off = Audio.isMuted();
  b.textContent = off ? '🔇' : '🔊';
  b.classList.toggle('on', off);
  b.title = off ? '作業中の 音は 切って います（書き出しには 入ります）'
                : '作業中の 音を 切る（書き出しには ちゃんと 入ります）';
  b.setAttribute('aria-label', off ? '音を 出す' : '音を 切る');
}
$('#mute').addEventListener('click', () => {
  Audio.setMuted(!Audio.isMuted());
  showMute();
  if(Audio.isMuted()) toast('作業中の 音を 切りました（書き出しには 入ります）');
  else{
    toast('音を 出すように しました');
    if(S.playing) startSound();
  }
});
showMute();

/* ---------- 全画面 ----------
   アドレスバーや タブを かくして、絵を 大きく 見る。
   iPhone の Safari は 画面 ぜんたいの 全画面が できない ので、
   その ときは ホーム画面に 追加 を すすめる。 */
function fullOn(){
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function showFull(){
  const b = $('#full');
  if(!b) return;
  const on = fullOn();
  b.textContent = on ? '⊟' : '⛶';
  b.classList.toggle('on', on);
  b.title = on ? '全画面を やめる' : '全画面にする';
  b.setAttribute('aria-label', b.title);
}
$('#full').addEventListener('click', async () => {
  const el = document.documentElement;
  try{
    if(fullOn()){
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else if(el.requestFullscreen){
      await el.requestFullscreen({ navigationUI: 'hide' });
    } else if(el.webkitRequestFullscreen){
      el.webkitRequestFullscreen();
    } else {
      toast('この ブラウザは 全画面に できません（ホーム画面に 追加 すると 広く なります）');
    }
  }catch(e){
    toast('全画面に できませんでした');
  }
});
['fullscreenchange', 'webkitfullscreenchange'].forEach(ev =>
  document.addEventListener(ev, () => { showFull(); stage.resize(); stage.draw(); }));
showFull();

/* ---- タイムライン ---- */
/* 音は 再生ボタンと いっしょに 鳴らす。
   ブラウザは「人が おした」ときしか 音を出せないので、ここで はじめる。 */
function startSound(){
  if(!Audio.hasAudio()) return;
  const v = (S.proj.audio && S.proj.audio.volume != null) ? S.proj.audio.volume : 1;
  if(!Audio.audioEnabled(S.proj)) return;
  Audio.play(S.time, v, (S.proj.audio && S.proj.audio.offset) || 0);
}
function stopSound(){ Audio.stop(); }

$('#play').addEventListener('click', () => {
  S.playing = !S.playing;
  if(S.playing && S.time >= S.proj.duration - 0.01) S.time = 0;
  if(S.playing) startSound(); else stopSound();
  refresh();
});
$('#toStart').addEventListener('click', () => {
  S.time = 0; S.playing = false; stopSound(); refresh();
});
$('#ripple').addEventListener('click', () => {
  S.ripple = !S.ripple;
  toast(S.ripple ? 'キーフレームをずらすと 後ろも ついてきます' : '1つだけ ずらします');
  refresh();
});
$('#key').addEventListener('click', () => timeline.putPin());
$('#prevPin').addEventListener('click', () => timeline.toPin(-1));
$('#nextPin').addEventListener('click', () => timeline.toPin(1));
$('#pinDel').addEventListener('click', () => timeline.delPins());
$('#pinPickDel').addEventListener('click', () => timeline.delPickedKeys());
$('#pickKeyDel').addEventListener('click', () => timeline.delPickedKeys());
$('#pininfo').addEventListener('click', () => timeline.askPinTime());
$('#pinCopy').addEventListener('click', () => timeline.copyPins());
$('#paste').addEventListener('click', () => timeline.pastePins());
$('#tlIn').addEventListener('click', () => timeline.zoomTime(1.8));
$('#tlOut').addEventListener('click', () => timeline.zoomTime(1 / 1.8));
$('#tlFit').addEventListener('click', () => timeline.fitTime());
$('#tlSnap').addEventListener('click', () => {
  S.tlSnap = S.tlSnap === false;
  toast(S.tlSnap ? '🧲 すいつく' : '🧲 すいつかない');
  refresh();
});
/* ◂| |▸ 1コマずつ（動画工房と おなじ） */
const frStep = (d) => {
  const f = 1 / Math.max(1, S.proj.fps || 30);
  S.playing = false; stopSound();
  S.time = Math.max(0, Math.min(S.proj.duration, Math.round(S.time / f + d) * f));
  refresh();
};
$('#frPrev').addEventListener('click', () => frStep(-1));
$('#frNext').addEventListener('click', () => frStep(1));
$('#pinHold').addEventListener('click', () => timeline.toggleHold());
$('#pinEase').addEventListener('click', () => {
  if(!S.selPins.times.length) return toast('キーフレームを えらんでね');
  sheet.open('つなぎ方', (box) => buildEaseSheet(box, () => sheet.close(),
    timeline.currentEase(),
    (mode, ease) => timeline.setEase(mode, ease),
    timeline.currentShape()));
});
setEaseAsker((now, shape, onPick) => {
  sheet.open('つなぎ方', (box) => buildEaseSheet(box, () => sheet.close(), now, onPick, shape));
});

$('#pinLoop').addEventListener('click', () => timeline.setLoop('loop'));
$('#pinPing').addEventListener('click', () => timeline.setLoop('pingpong'));
/** 設定シートを、横にスライドできるページで開く */
/* うごきは 中身が 多いので、まず えらぶ画面を 出して、
   えらんだ ものだけを 別の画面で ひらく。 */
const MOVE_PAGES = {
  chara:  ['🧍 キャラのうごき', buildCharaSheet],
  shigusa: ['🙋 キャラの しぐさ', buildShigusaSheet],
  parts:  ['🦴 パーツの うごき', buildPartsSheet],
  sabun:  ['🔁 差分つなぎ',    buildSabunSheet],
  sway:   ['🌬 ゆれ',          buildSwaySheet],
  path:   ['👆 みちを なぞる', buildTraceSheet],
  beat:   ['🥁 リズム（BPM）', buildBeatSheet],
  flip:   ['🎞 パラパラ',      buildFlipSheet],
  finish: ['💨 仕上げ',        buildFinishSheet]
};

/* イン・ループ・アウトは 1つの画面の タブに する。
   べつべつの 画面に すると、えらぶ画面の 行が ふえる うえに、
   「出る」を つけてから「消える」を つけるのに いちいち もどる ことに なる。 */
const ANIM_TABS = [
  ['in',   'イン'],
  ['loop', 'ループ'],
  ['out',  'アウト']
];

function openAnim(startKey){
  const l = selected();
  if(!l) return toast('レイヤーをえらんでね');
  sheet.openPages('動き — ' + l.name,
    ANIM_TABS.map(([key, label]) => ({
      key, label,
      build: (box) => buildEnterSheet(box, () => openMove(), key)
    })),
    startKey || 'in');
}

function openMove(key){
  const l = selected();
  if(!l) return toast('レイヤーをえらんでね');

  if(!key){
    return sheet.open('動き — ' + l.name,
      (box) => buildMotionSheet(box, (k) => openMove(k)));
  }
  if(key === 'anim' || key === 'form') return openAnim('in');
  if(key === 'loop') return openAnim('loop');

  const page = MOVE_PAGES[key];
  if(!page) return openMove();
  /* キャラの うごきは その キャラ ぜんたいの もの。
     えらんで いる 1まいの 名前を 出すと まぎらわしい。 */
  const root = (key === 'chara' || key === 'shigusa') ? rigRootOf(S.proj, l) : null;
  sheet.open(page[0] + '（' + ((root && root.name) || l.name) + '）',
    (box) => page[1](box, () => openMove()));
}

/* かたち・うごき・かお は それぞれ 別の画面。
   1つの画面に まとめると、なにを いじっているのか 分からなくなる。 */
function openSheet(key){
  const l = selected();
  if(!l) return toast('レイヤーをえらんでね');

  if(key === 'move') return openMove();
  if(key === 'face'){
    if(l.kind === 'text')   return toast('文字には つかえません');
    if(l.kind === 'folder') return toast('フォルダには つかえません');
    return sheet.open('表情 — ' + l.name, (box) => buildFaceSheet(box));
  }
  sheet.open('レイヤー — ' + l.name, (box) => buildLayerSheet(box, () => sheet.close()));
}

/* ---- 🎥 カメラ ----
   カメラの ことは ぜんぶ ここに あつめる（左の 🎥 から）。
   レイヤーを えらんで いなくても ひらける ―― カメラは
   作品 ぜんたいの もので、どれか 1まいの もちものでは ない。 */
function openCamSheet(){
  sheet.open('🎥 カメラ', (box) => buildCamSheet(box, null));
}
$('#cam').addEventListener('click', openCamSheet);
setCamOpener(openCamSheet);
setLayerOpener(() => openSheet('form'));

/* 親子付け ＝ 親をえらぶ画面。ほかの設定は まざらない。
   ☑ をつけていれば まとめて、つけていなければ いま選んでいる1まいを つける。 */
function openParentSheet(){
  if(!S.pick.length && !selected()) return toast('レイヤーを えらんでね');
  sheet.open('親子付け', (box) => buildParentSheet(box, () => sheet.close()));
}
$('#parent').addEventListener('click', openParentSheet);
setParentOpener(openParentSheet);

/* 作品ぜんたいの 設定（なまえ・長さ・音）。
   上の「1080×1920／15秒」の札からも、下の ⚙設定 からも ひらける。 */
function openDocSheet(){
  sheet.open('作品の設定', (box) => buildDocSheet(box, () => sheet.close()));
}
$('#docSize').addEventListener('click', openDocSheet);

/* 版のばんごうを おすと、ブラウザに のこっている 古いものを 捨てて
   さいしんを 取りに行く（スマホは 古いままに なりやすい）。 */
/* 版の ばんごうは、いま 読みこんだ ファイルの アドレスから 出す。
   手で 書くと 直しわすれて、直って いるのに
   古い ばんごうが 出た ままに なる（じっさい なった）。 */
(() => {
  const m = /[?&]v=(\d+)/.exec(import.meta.url);
  $('#ver').textContent = 'v' + (m ? m[1] : '?');
})();

$('#ver').addEventListener('click', async () => {
  if(S.ready){
    busy(true, 'ほぞん しています…');
    try{ await saver.now(); }catch(_){}
    busy(false);
  }
  /* ホーム画面に おいた ときの しくみ（サービスワーカー）が
     古いのを つかんだ ままに なる ことが ある。
     ここを おしたら、しまってある ぶんも ぜんぶ 捨てて
     まっさらから 取り直す。
     ＝ この ボタンが いつでも きく 逃げ道。 */
  try{
    if('serviceWorker' in navigator){
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
    if(window.caches){
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
  }catch(_){}
  location.href = location.pathname + '?fresh=' + Date.now();
});

/* 新しい 版が 出たら 知らせる。
   ページを 開いた まま だと、直した あとも 古い 作りの まま 動き つづける
   （じっさい 直す 前の 作りで 動画を 入れて、画質が 荒い ままに なった）。
   1分ごと と、画面に もどって きた ときに index.html の main.js?v= を 見て、
   いまより 新しければ 版の ボタンを 黄色く して「新しい 版 ↻」に する。おすと 入れかわる。 */
(() => {
  const now = (() => { const m = /[?&]v=(\d+)/.exec(import.meta.url); return m ? +m[1] : 0; })();
  if(!now) return;
  let told = false;
  async function check(){
    if(told) return;
    try{
      const r = await fetch(location.pathname + '?chk=' + Date.now(), { cache: 'no-store' });
      const m = /js\/main\.js\?v=(\d+)/.exec(await r.text());   // index.html の 中の 版ばんごう
      if(m && +m[1] > now){
        told = true;
        const b = $('#ver');
        b.textContent = '新しい 版 ↻';
        b.classList.add('newver');
        b.title = 'v' + m[1] + ' が 出て います。おすと 保存して 入れかえます';
        toast('総合工房の 新しい 版が 出ました。上の「新しい 版 ↻」を おしてね');
      }
    }catch(_){}
  }
  setInterval(check, 60000);
  document.addEventListener('visibilitychange', () => { if(!document.hidden) check(); });
  setTimeout(check, 5000);
})();

/* 「アニメ工房」を おすと 作品 えらびへ もどる。
   じどう保存ずみなので、そのまま つづきから ひらける。 */
$('#home').addEventListener('click', async () => {
  if(exporting) return;
  S.playing = false;
  stopSound();
  if(S.ready){
    busy(true, 'ほぞん しています…');
    try{ await saver.now(); }catch(_){}
    busy(false);
  }
  sheet.close();
  S.ready = false;
  boot();
});
$('#setting').addEventListener('click', openDocSheet);

/* 音を えらんだとき */
/* 音を 読んだら「おとの 行」を そろえる。
   音は 1つしか 持たない ので 行も 1つ。いちばん 下に 置く
   （絵には 出ないので ならび順は 見た目に ひびかない）。 */
function syncAudioLayer(){
  bumpChange();                 // 音の 入れかえも「未保存（●）」に する
  const has = Audio.hasAudio();
  const rows = S.proj.layers.filter(l => l.kind === 'audio');
  if(has && !rows.length){
    const a = newAudioLayer(Audio.A.name || 'おと');
    S.proj.layers.push(a);
  } else if(!has && rows.length){
    S.proj.layers = S.proj.layers.filter(l => l.kind !== 'audio');
    if(rows.some(r => r.id === S.sel)) S.sel = null;
  } else if(has && rows.length){
    rows[0].name = Audio.A.name || 'おと';
    rows.slice(1).forEach(r => {
      S.proj.layers = S.proj.layers.filter(l => l !== r);
    });
  }
}
setAudioSync(syncAudioLayer);

setAudioPicker(async (files) => {
  const f = files && files[0];
  if(!f) return 0;
  try{
    busy(true, '音を よみこみ中…');
    await Audio.loadAudio(f, f.name);
    S.proj.audio = { name: f.name, volume: 1, duration: Audio.A.buf.duration };
    // 音より 動画が みじかいと 切れてしまうので、足りなければ のばす
    let msg = '音を よみこみました';
    if(Audio.A.buf.duration > S.proj.duration){
      S.proj.duration = Math.ceil(Audio.A.buf.duration);
      msg = '音に合わせて 長さを ' + S.proj.duration + '秒に しました';
    }
    /* 曲の はやさ（BPM）を その場で さがして おく。
       タイムラインに 拍の めもりが 出て、キーフレームが 拍に すいつく。
       リズムの 画面も この はやさから はじまる。 */
    const bpm = Audio.guessBpm();
    if(bpm){
      S.proj.beat = { bpm, offset: Audio.firstOnset(), snap: true };
      msg += '（だいたい ' + bpm + ' BPM）';
    }
    toast(msg);
    syncAudioLayer();
    return 1;
  }catch(err){
    toast(err.message || '音を よみこめませんでした');
    return 0;
  }finally{
    busy(false);
    refresh();
  }
});

/* 背景に 写真を えらんだとき */
setBgPicker(async (files, layer) => {
  const f = files && files[0];
  if(!f || !/^image\//.test(f.type || '')) { toast('PNG・JPEG を えらんでね'); return 0; }
  try{
    busy(true, '写真を よみこみ中…');
    const n = await addFramesToLayer([f], layer);
    if(n){
      edit('背景の写真', () => {
        layer.frames = [layer.frames[layer.frames.length - 1]];
        layer.bgColor = null;
        fitToCanvas(layer);
      });
      toast('背景を 写真に しました');
    }
    return n;
  }catch(err){
    toast(err.message || 'よみこめませんでした');
    return 0;
  }finally{
    busy(false);
    refresh();
  }
});

/* ---- 📤 フォルダから 出す ----
   ☑ の もの（なければ いま 選んで いる 1まい）を、入って いる
   フォルダの 1つ 外へ 出す。フォルダの すぐ 上に 置く。
   ドラッグだと、フォルダが いちばん 下の ときに 出す 先が なかった。 */
$('#unfold').addEventListener('click', () => {
  const cur = selected();
  const ids = S.pick.length ? [...S.pick] : (cur ? [cur.id] : []);
  if(!ids.length) return toast('出す ものを えらんでね（☑ か タップ）');
  const byId = {};
  S.proj.layers.forEach(x => byId[x.id] = x);
  const set = new Set(ids);
  /* 親も ☑ の ものは 親に ついて いく ので さわらない */
  const targets = S.proj.layers.filter(l => set.has(l.id)
    && l.parent && byId[l.parent] && isFolder(byId[l.parent]) && !set.has(l.parent));
  if(!targets.length) return toast('フォルダに 入って いる ものを えらんでね');
  let n = 0;
  edit('フォルダから 出す', () => {
    targets.forEach(l => {
      const f = byId[l.parent];
      if(setParent(S.proj, l, f.parent || null, S.time) === false) return;
      const L = S.proj.layers;
      L.splice(L.indexOf(l), 1);
      L.splice(L.indexOf(f), 0, l);
      n++;
    });
  });
  toast(n + 'まいを フォルダの 外に 出しました');
  refresh();
});

/* ---- まとめる（フォルダ） ----
   ☑ でえらんだものを ひとつのフォルダに入れる。
   えらんでいなければ、いま選んでいる1まいだけ入れる。
   フォルダを選んでいるときは ほどく。 */
$('#group').addEventListener('click', () => {
  const cur = selected();

  if(cur && isFolder(cur) && !S.pick.length){
    const n = membersOf(S.proj, cur).length;
    edit('フォルダをほどく', () => { ungroup(S.proj, cur, S.time); });
    S.sel = null;
    toast(n + 'まいを 外に出しました');
    return refresh();
  }

  const ids = S.pick.length ? [...S.pick] : (cur ? [cur.id] : []);
  if(!ids.length) return toast('レイヤーの ☐ を おして えらんでね');

  const made = { f: null };
  edit('フォルダにまとめる', () => {
    made.f = groupInto(S.proj, ids, S.time, 'フォルダ');
  });
  if(!made.f) return toast('まとめられませんでした');

  S.pick = [];
  S.sel = made.f.id;
  toast(ids.length + 'まいを フォルダに入れました');
  refresh();
});
/* 🦴 ミニSpine を この 画面の 中で 切りかえて つかう。
   まえは ページごと 行き来して いて（作品を ほぞん → 読みなおし）おそかった。
   ここでは 1回 ひらいたら 消さずに かくして おくので、2回目からは すぐ もどれる。
   動きは 端末の 置き場を とおさず、そのまま いまの 作品に 足す。 */
const spinePane = $('#spinePane'), spineFrame = $('#spineFrame');
/* #app は position:fixed で 重なりの 箱を つくる ので、その 中だと 右の 設定（#sheet）の 下に なる。body の 直下へ */
document.body.appendChild(spinePane);
function showSpine(on){
  if(on && !spineFrame.src) spineFrame.src = '../mini-spine/index.html?embed=sougou';
  spinePane.hidden = !on;
  $('#spineBtn').classList.toggle('on', on);
  if(!on){ dirty = true; refresh(); return; }
  /* 🔗 つながった レイヤーを えらんで いたら、その キャラ（ミニSpine の 作品）と 動きを ひらく */
  const l = S.proj.layers.find(x => x.id === S.sel);
  if(l && l.spine) openSpineChara(l.spine);
  else spineSave.then(sv => sv && sv.firstOpen());
}
/* 🦴 キャラの 保存（PC。コマ動画と おなじ 画面）。PC の サーバーが ない ときは null */
const spineSave = initSpineSave({ pane: spinePane, frame: spineFrame, toast, busy: (on, m) => busy(on, m), spineWin: () => spineWin() });
/* ミニSpine の 読みこみ（作品の 一覧の 用意）が おわるまで まつ */
async function spineWin(){
  for(let i = 0; i < 60; i++){
    const w = spineFrame.contentWindow;
    try{ if(w && typeof w.__spineOpenUid === 'function' && w.document.readyState === 'complete') return w; }catch(e){}
    await new Promise(r => setTimeout(r, 150));
  }
  return null;
}
async function openSpineChara(link){
  const w = await spineWin();
  if(!w) return;
  await new Promise(r => setTimeout(r, 300));   // ミニSpine の さいしょの 画面が 出おわるのを まつ
  try{
    const i0 = w.__spineInfo();
    if(i0.uid === link.uid && i0.anim === link.anim && !i0.start) return;
    /* PC に 保存した キャラから さがす。なければ 端末の 中の 作品から */
    const sv = await spineSave;
    if(sv && await sv.openByUid(link.uid, link.anim)){ toast('🦴 この レイヤーの キャラ「' + w.__spineInfo().name + '」を ひらきました'); return; }
    if(await w.__spineOpenUid(link.uid, link.anim)) toast('🦴 この レイヤーの キャラ「' + w.__spineInfo().name + '」を ひらきました');
    else toast('この レイヤーの キャラが ミニSpine に 見つかりません（けした かも）');
  }catch(e){}
}
/* 上の「キャラ ▾」… いま ひらいて いる キャラの 名前。おすと ミニSpine の 作品の 一覧（ほかの キャラ・新しい キャラ） */
$('#spChara').addEventListener('click', async () => {
  const w = await spineWin();
  if(w) w.__spineWorks();
});
setInterval(() => {
  if(spinePane.hidden) return;
  let n = 'キャラ';
  try{ const w = spineFrame.contentWindow; if(w && w.__spineInfo){ const i = w.__spineInfo(); if(i.ready) n = i.name; } }catch(e){}
  const el = spinePane.querySelector('.sp-cn');
  if(el && el.textContent !== n) el.textContent = n;     // PC 保存の バーに かわったら もう ない
}, 600);
async function takeSpine(box){
  if(!box || !(box.frames && box.frames.length || box.items && box.items.length)){ toast('足せる 動きが ありません'); return false; }
  const redo = !!window.__spineRedo;
  const at = redo ? 0 : +(S.time || 0).toFixed(3);
  let len = 0;
  edit(redo ? 'ミニSpine の 動きを 作り直す' : 'ミニSpine の 動きを 足す', () => {
    let old = null;
    if(redo){
      /* 前の 動き（キャラと つながった レイヤー）を はずし、その 絵も 片づける */
      const gone = S.proj.layers.filter(l => l.spine);
      old = gone[0] || null;
      /* 前の 絵の 画面での 大きさ（絵の こまかさが かわっても 見た目の 大きさは そのまま） */
      if(old){ const a = S.proj.assets[old.frames && old.frames[0]]; old.__shownW = a && a.w ? a.w * (old.scaleX || 1) : 0; old.__dens = old.spine && old.spine.dens || 0; }
      S.proj.layers = S.proj.layers.filter(l => !l.spine);
      const keep = JSON.stringify(S.proj.layers), was = JSON.stringify(gone);
      for(const id of Object.keys(S.proj.assets)) if(was.includes(id) && !keep.includes(id)) delete S.proj.assets[id];
    }
    len = appendHandoff(S.proj, box, at);
    /* 置いた 場所・大きさは 前の まま */
    const nl = S.proj.layers[0];
    if(old && nl) for(const k of ['x', 'y', 'sx', 'sy', 'scale', 'rot', 'opacity', 'blend', 'name', 'flipX', 'flipY']) if(old[k] !== undefined) nl[k] = old[k];
    if(old && nl && old.__shownW){
      const a = S.proj.assets[nl.frames && nl.frames[0]];
      const nd = nl.spine && nl.spine.dens;
      /* こまかさ（キャンバス 1 あたりの 絵の 大きさ）が わかれば それで そろえる（キャンバスを 切っても キャラの 大きさは そのまま） */
      const k = old.__dens && nd ? (old.scaleX || 1) * old.__dens / nd : (a && a.w ? old.__shownW / a.w : 0);
      if(k > 0){ const r = (old.scaleY || 1) / (old.scaleX || 1); nl.scaleX = +k.toFixed(5); nl.scaleY = +(k * r).toFixed(5); }
    }
    if(len) S.proj.duration = +Math.max(S.proj.duration || 0, at + len).toFixed(3);
  });
  if(!len){ toast('足せませんでした'); return false; }
  for(const a of Object.values(S.proj.assets)){
    if(!S.imgs[a.id] && a.src){ try{ S.imgs[a.id] = await loadImage(a.src); }catch(_){} }
  }
  S.sel = S.proj.layers[0] && S.proj.layers[0].id;
  showSpine(false);
  saver.now();
  toast(redo ? '🦴 ミニSpine の 動きを 作り直しました' : '🦴 ミニSpine の 動きを ' + at.toFixed(2) + '秒 から 足しました');
  /* 動画の 上の 🦴 から 来た ときは、足したら そのまま 動画の 画面に もどる */
  if(window.__embedSpineDone) window.__embedSpineDone();
  return true;
}
/* ミニSpine の「総合工房へ 送る」からも ここに 来る（ページを 移らない） */
window.__sougouTake = takeSpine;
/* 🔗 ミニSpine で なおすと、つながった レイヤーを その場で 描きなおす */
let liveToastAt = 0;
initSpineLive({
  pane: spinePane,
  onLive: (n) => {
    dirty = true; refresh();
    if(Date.now() - liveToastAt > 6000){ liveToastAt = Date.now(); toast('🔗 総合工房の ' + n + 'まいも かわりました'); }
  },
  save: () => saver.now()
});
$('#spineBtn').addEventListener('click', () => showSpine(spinePane.hidden));
$('#spBack').addEventListener('click', () => showSpine(false));
$('#spFit').addEventListener('click', async () => {
  const w = await spineWin();
  if(w && typeof w.__spineFitCanvas === 'function') w.__spineFitCanvas();
  else toast('ミニSpine を 読みこみ中です。すこし まってね');
});
$('#spTake').addEventListener('click', async () => {
  const w = spineFrame.contentWindow;
  if(!w || typeof w.__spineExport !== 'function'){ toast('ミニSpine を 読みこみ中です。すこし まってね'); return; }
  const b = $('#spTake'); b.disabled = true;
  try{ await takeSpine(await w.__spineExport()); }
  catch(err){ toast('足せませんでした: ' + (err && err.message || err)); }
  finally{ b.disabled = false; }
});

/* 📏 ならべる（☑ の 絵を 一列・格子・円に／時間を 順に） */
$('#narabe').addEventListener('click', () => sheet.open('📏 ならべる', (box) => buildNarabeSheet(box, toast)));

/* 📐 ガイド。おすと えらぶ 小窓。えらんだ ものは 次に ひらいても のこす */
try{ S.guide = localStorage.getItem('sougou.guide') || null; }catch(e){}
$('#guideBtn').classList.toggle('on', !!S.guide && S.guide !== 'none');
$('#guideBtn').addEventListener('click', (e) => {
  e.stopPropagation();
  const old = document.querySelector('.gdmenu');
  if(old){ old.remove(); return; }
  const btn = $('#guideBtn');
  const r = btn.getBoundingClientRect();
  const m = document.createElement('div');
  m.className = 'gdmenu';
  const h = document.createElement('div');
  h.className = 'gdmenu-h'; h.textContent = 'ガイド（書き出しには 出ません）';
  m.appendChild(h);
  GUIDES.forEach(([k, name]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'gdmenu-it' + ((S.guide || 'none') === k ? ' on' : '');
    b.textContent = name;
    b.addEventListener('click', () => {
      S.guide = k === 'none' ? null : k;
      try{ localStorage.setItem('sougou.guide', S.guide || ''); }catch(_){}
      btn.classList.toggle('on', !!S.guide);
      m.remove();
      onChange();
    });
    m.appendChild(b);
  });
  document.body.appendChild(m);
  const w = m.offsetWidth;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  m.style.top = (r.bottom + 6) + 'px';
  const off = (ev) => { if(!m.contains(ev.target) && ev.target !== btn){ m.remove(); document.removeEventListener('pointerdown', off, true); } };
  document.addEventListener('pointerdown', off, true);
});

/* かたち・うごき・かお は それぞれ 直に ひらく */
/* ⬛ 調整 … えらんだ ものの 大きさ・回転・すける・コマ と、出す 時間・フェード。
   どれも「えらんだ 1まい」の こと なので 1つに。
   ならびは タイムラインの「☰ ならび」、背景は「絵・動画」へ */
$('#form').addEventListener('click', () => {
  const l = selected();
  if(!l) return toast('調整する ものを えらんでね（下の 名前を タップ）');
  sheet.openPages('⬛ 調整 — ' + l.name, [
    { key: 'kata',  label: 'かたち',    build: (box) => buildLayerSheet(box, () => sheet.close()) },
    { key: 'jikan', label: '出す 時間', build: (box) => buildFudaSheet(box) }
  ], 'kata');
});
$('#move').addEventListener('click', () => openSheet('move'));
$('#face').addEventListener('click', () => openSheet('face'));

$('#undo').addEventListener('click', () => {
  const l = undo();
  if(l) toast('もどした: ' + l);
});
$('#redo').addEventListener('click', () => {
  const l = redo();
  if(l) toast('やりなおし: ' + l);
});
$('#fit').addEventListener('click', () => { stage.fit(); refresh(); });

/* レイヤーの欄を たたむ。絵を 大きく見たいとき用 */
$('#fold').addEventListener('click', () => {
  const on = $('#list').classList.toggle('folded');
  $('#fold').textContent = on ? '▴' : '▾';
  $('#fold').classList.toggle('on', on);
  $('#fold').title = on ? 'レイヤーの欄を ひろげる' : 'レイヤーの欄を たたむ';
  setTimeout(() => { stage.resize(); stage.fit(); refresh(); }, 40);
});

/* タイムラインの 高さ。上の ふちの つまみを 上下に なぞる。
   さわった だけでは 変わらない（数px 動いてから）。 */
(() => {
  const list = $('#list'), grip = $('#listGrip');
  if(!grip) return;
  const put = (h) => {
    h = Math.max(90, Math.min(window.innerHeight * 0.8, h));
    list.style.maxHeight = h + 'px';
    list.style.height = h + 'px';
    return h;
  };
  try{ const h = +localStorage.getItem('ak-list-h'); if(h) put(h); }catch(_){}
  let d = null;
  grip.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try{ grip.setPointerCapture(e.pointerId); }catch(_){}
    d = { y: e.clientY, h: list.getBoundingClientRect().height, on: false };
  });
  grip.addEventListener('pointermove', (e) => {
    if(!d) return;
    const dy = e.clientY - d.y;
    if(!d.on && Math.abs(dy) < 6) return;
    d.on = true;
    put(d.h - dy);
    stage.resize();
  });
  const end = () => {
    if(!d) return;
    if(d.on){
      try{ localStorage.setItem('ak-list-h', Math.round(list.getBoundingClientRect().height)); }catch(_){}
      setTimeout(() => { stage.resize(); refresh(); }, 20);
    }
    d = null;
  };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
})();

/* 背景。まだ無ければ すぐ足して、あれば その設定をひらく */
$('#bg').addEventListener('click', () => {
  sheet.open('背景', (box) => buildBgSheet(box, () => sheet.close()));
});

/* ================= 2本指タップで もどす =================
   設定 の 画面を ひらいた まま、数字を いじって
   「あ、しっぱいした」と なった ときに、その場で もどせる ように する。
   ボタン（↶）は 画面の 上に あって、設定 を とじないと 押せない。

   ・2本指で ちょんと たたく … もどす
   ・3本指で ちょんと たたく … やりなおし

   つまむ（ピンチ）と 見分ける ため、指が うごいたら やめる。
   Procreate と 同じ 手ざわり。

   聞く のは「捕まえる 段（capture）」。絵の 上の しくみが
   とちゅうで 止めて しまうと、うごいた ことに 気づけず、
   つまんだ だけ なのに もどって しまう。 */
(() => {
  const MOVE = 16;      // これいじょう うごいたら「たたいた」では ない
  const TIME = 400;     // これいじょう ながく さわって いたら ちがう
  let n = 0;            // いちどに 何本 のった か
  let t0 = 0;
  let moved = false;
  const start = new Map();

  const reset = () => { n = 0; moved = false; start.clear(); };

  document.addEventListener('touchstart', (e) => {
    if(e.touches.length === 1){ reset(); t0 = Date.now(); }
    n = Math.max(n, e.touches.length);
    for(const t of e.touches){
      if(!start.has(t.identifier)) start.set(t.identifier, { x: t.clientX, y: t.clientY });
    }
  }, { passive: true, capture: true });

  document.addEventListener('touchmove', (e) => {
    for(const t of e.touches){
      const s = start.get(t.identifier);
      if(!s) continue;
      if(Math.hypot(t.clientX - s.x, t.clientY - s.y) > MOVE) moved = true;
    }
  }, { passive: true, capture: true });

  document.addEventListener('touchend', (e) => {
    if(e.touches.length > 0) return;             // まだ 指が のこって いる
    const quick = Date.now() - t0 < TIME;
    const many = n;
    const slid = moved;          // reset() で 消える ので 先に とっておく
    reset();
    if(!quick || slid || many < 2 || many > 3) return;
    if(exporting) return;

    multiTap(many);            // 絵の 上の ぶんと 二重に ならない ように 通す
  }, { passive: true, capture: true });

  document.addEventListener('touchcancel', reset, { passive: true, capture: true });
})();

window.addEventListener('keydown', (e) => {
  if(/input|select|textarea/i.test(e.target.tagName)) return;
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){
    e.preventDefault();
    const l = e.shiftKey ? redo() : undo();
    if(l) toast(l);
  }
  if(e.key === 'Escape'){ sheet.close(); timeline.clearPins(); }
  if(e.key.toLowerCase() === 'f'){ stage.fit(); refresh(); }
  if(e.key === ' '){ e.preventDefault(); $('#play').click(); }
  if(e.key.toLowerCase() === 'k'){ timeline.putPin(); }
  if(e.key === 'Delete' || e.key === 'Backspace'){ timeline.delPins(); }
});

/* ================= ホーム画面から ひらけるように =================
   ホーム画面に おくと アドレスバーが 出ない ので、
   絵の 下が バーに かくれる ことも なくなる。
   電波が 無い ときも、前に 見た ぶんは ひらける。 */
if('serviceWorker' in navigator){
  window.addEventListener('load', async () => {
    try{
      const reg = await navigator.serviceWorker.register('sw.js');
      reg.update();                      // 新しいのが 出て ないか 見に行く
    }catch(_){}
  });

  /* 新しい しくみが 入れかわったら、1回だけ 読み直す。
     こうしないと、直した ばかりの ときに
     ふるい ページの まま つかい つづける ことに なる。 */
  /* はじめて 入れた ときは 読み直さない（べつに 古くない ので）。
     すでに しくみが 動いて いた ときだけ ＝ 入れかわった ときだけ。 */
  const had = !!navigator.serviceWorker.controller;
  let swapped = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if(!had || swapped) return;
    /* ミニSpine から 受けとって いる 最中は 読み直さない
       （読み直しと 受けとりが かさなると、受けとった ものが 消えて 最初の 画面に なる） */
    if(new URLSearchParams(location.search).has('from') || S.ready) return;
    swapped = true;
    location.reload();
  });
}

/* ================= 画面サイズの変化 ================= */
let resizeTimer = null;
function onResize(){
  stage.resize();
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { dirty = true; }, 30);
  dirty = true;
}
window.addEventListener('resize', onResize);

/* 絵の 欄の 大きさは、ウィンドウを 変えなくても 変わる
   （シートの 出し入れ、タイムラインの たたみ、道具の ならびなおし など）。
   そのとき「resize」は 来ない ので、紙の 大きさが 古いままに なり、
   下の ほうが 切れて 見える。
   欄そのものを 見はって、変わったら すぐ 作り直す。 */
if(window.ResizeObserver){
  new ResizeObserver(() => onResize()).observe(stageHost);
}

/* いま ほんとうに 見えて いる たかさを CSS に わたす。

   スマホの アドレスバーが 出入りすると 見える ぶんが 変わる。
   visualViewport は その「いま 見えて いる」大きさを 教えて くれる。
   これを たかさに つかうと、バーが 出て いる あいだも
   絵の 下が かくれない。 */
function syncViewport(){
  const vv = window.visualViewport;
  const h = Math.round(vv ? vv.height : window.innerHeight);
  /* おかしな 数（0 など）が 来る ことが ある。
     そのまま つかうと 画面が つぶれて しまうので、
     ちいさすぎる ときは CSS の 100dvh に まかせる。 */
  if(h >= 200) document.documentElement.style.setProperty('--appH', h + 'px');
  else document.documentElement.style.removeProperty('--appH');
  onResize();
}
if(window.visualViewport){
  window.visualViewport.addEventListener('resize', syncViewport);
  window.visualViewport.addEventListener('scroll', syncViewport);
}
syncViewport();
window.addEventListener('orientationchange', () => setTimeout(() => { onResize(); stage.fit(); }, 260));

/* ================= 書き出し ================= */
let exporting = false;
let cancelExport = false;

$('#exCancel').addEventListener('click', () => { cancelExport = true; });

/* 書き出しの 中身。kind は 'mp4' か 'gif' */
async function runExport(kind){
  if(exporting) return;
  if(!S.proj.layers.length) return toast('さきに 絵をよみこもう');

  const box = $('#exporting');
  const fill = $('#exFill'), pct = $('#exPct'), title = $('#exTitle');
  exporting = true; cancelExport = false;
  S.playing = false;
  /* 書き出す 動画は いつも きれい。
     作って いる あいだの「かるく」は ここには 持ちこまない。 */
  const quality0 = S.proj.quality;
  S.proj.quality = 'fine';
  S.dragging = false;
  box.classList.add('on');
  title.textContent = kind === 'douga'
    ? '動画工房へ 送る 動画を つくっています'
    : kind === 'douga-alpha'
    ? '動画工房へ 送る アニメPNGを つくっています'
    : kind === 'webm'
    ? 'すける WebMを 録っています（実時間）'
    : kind === 'gif'
    ? 'すける GIFを つくっています'
    : (kind === 'ae'
        ? 'AE用に 焼いています（レイヤーごと）'
        : (canUseWebCodecs() ? '動画を つくっています' : '動画を つくっています（実時間）'));
  fill.style.width = '0%'; pct.textContent = '0%';

  const onProgress = (p) => {
    const v = Math.round(p * 100);
    fill.style.width = v + '%';
    pct.textContent = v + '%';
  };

  try{
    const g = S.proj.gif || {};
    if(kind === 'douga' || kind === 'douga-alpha'){
      const r = kind === 'douga'
        ? await exportVideo(S.proj, { onProgress, shouldStop: () => cancelExport })
        : await exportApng(S.proj, { fps: 15, maxSide: 1080, onProgress, shouldStop: () => cancelExport });
      title.textContent = '動画工房を ひらいています…';
      try{ await saver.now(); }catch(_){}
      const base = (S.proj.name || 'anime');
      await sendToDouga({
        name: 'アニメ工房・' + base,
        w: r.w || S.proj.w, h: r.h || S.proj.h,
        blob: r.blob, fileName: base + '.' + r.ext
      });
      return;
    }
    const r = kind === 'ae'
      ? await exportAE(S.proj, { onProgress, shouldStop: () => cancelExport })
      : kind === 'webm'
      ? await exportAlphaWebm(S.proj, {
          fps: (S.proj.webm && S.proj.webm.fps) || 30,
          seconds: S.proj.duration,
          onProgress, shouldStop: () => cancelExport
        })
      : kind === 'gif'
      ? await exportGif(S.proj, {
          fps: g.fps || 12,
          maxSide: g.maxSide || 480,
          seconds: g.seconds || Math.min(6, S.proj.duration),
          onProgress, shouldStop: () => cancelExport
        })
      : await exportVideo(S.proj, { onProgress, shouldStop: () => cancelExport });

    const name = (S.proj.name || 'anime') + (kind === 'ae' ? '_AE' : '') + '.' + r.ext;
    const mb = (r.blob.size / 1048576).toFixed(1);
    box.classList.remove('on');

    /* ここで 自動で 共有すると、スマホでは
      「人が おした その場」ではないので ひらけない。
       ボタンに して、おした その場で 共有する。 */
    sheet.open('できあがり', (b) => buildDoneSheet(b, () => sheet.close(),
      { name, mb, canShare: canShareFile(r.blob, name) },
      (how) => saveVideo(r.blob, name, how)));
  }catch(err){
    toast(err.message === 'やめました' ? '書き出しを やめました'
                                       : (err.message || '書き出せませんでした'));
  }finally{
    S.proj.quality = quality0;
    exporting = false;
    box.classList.remove('on');
    refresh();
  }
}

/* 書き出す ＝ どの形で 出すか えらぶ */
$('#export').addEventListener('click', () => {
  if(exporting) return;
  if(!S.proj.layers.length) return toast('さきに 絵をよみこもう');
  S.proj.gif = S.proj.gif || { fps: 12, maxSide: 480, seconds: Math.min(6, S.proj.duration) };
  sheet.open('書き出す', (b) => buildExportSheet(b, () => sheet.close(), runExport));
});

setNotifier(toast);
setBusy(busy);
setPlayer((on) => {
  if(on === S.playing) return;
  S.playing = !!on;
  if(S.playing){ if(S.time >= S.proj.duration - 0.01) S.time = 0; startSound(); }
  else stopSound();
  refresh();
});

/* 設定シートの「🔁 絵を 入れかえる」から呼ばれる */
setImageReplacer(async (files, layer, opt) => {
  try{
    busy(true, '絵を 入れかえ中…');
    const n = await replaceLayerImages(files, layer, opt);
    if(n) toast(opt && opt.all ? (n > 1 ? n + 'まいに 入れかえました' : '絵を 入れかえました')
                               : 'この コマの 絵を 入れかえました');
    else toast('PNG・JPEG を えらんでね');
    return n;
  }catch(err){
    toast(err.message || '入れかえられませんでした');
    return 0;
  }finally{
    busy(false);
    refresh();
  }
});

/* 設定シートの「＋コマを足す」から呼ばれる */
setFrameAdder(async (files, layer) => {
  try{
    busy(true, 'コマをよみこみ中…');
    const n = await addFramesToLayer(files, layer);
    if(n) toast(n + 'コマ ふえました');
    return n;
  }catch(err){
    toast(err.message || 'よみこめませんでした');
    return 0;
  }finally{
    busy(false);
    refresh();
  }
});

/* 手元での動作確認用。localhost のときだけ中身をのぞけるようにする */
if(location.hostname === 'localhost' || location.hostname === '127.0.0.1'){
  window.__dbg = { S, stage, timeline, refresh, undoDepth, selected };
}

/* ================= まちがって「もどる」を おしたとき =================
   スワイプの もどる じたいは 止められないので、
   1回めは ここで受けとめて、2回めで ほんとうに出る。
   （出るときも じどう保存ずみ） */
let backAt = 0;
function guardBack(){
  if(!history.state || history.state.kobo !== 1){
    history.pushState({ kobo: 1 }, '');
  }
  window.addEventListener('popstate', () => {
    if(!S.ready){ history.back(); return; }

    /* なぞっている あいだは ぜったいに 出ない。
       スマホは 画面の はしから すべらせると「もどる」に なるので、
       みちを かいている 途中で 出ると せっかくの あとが 消える。 */
    if(S.traceMode || S.pinMode || S.paintMode || S.spanEdit){
      history.pushState({ kobo: 1 }, '');
      backAt = 0;
      toast(S.traceMode  ? 'なぞり中です（「おわり」で とじられます）'
          : S.paintMode  ? 'ペイント中です（「おわり」で とじられます）'
          : S.spanEdit   ? '長さを 調節中です（「おわり」で とじられます）'
                         : 'キーフレーム中です（「おわり」で とじられます）');
      return;
    }

    const now = Date.now();
    if(now - backAt < 2500){ history.back(); return; }   // 2回めは そのまま出る
    backAt = now;
    history.pushState({ kobo: 1 }, '');
    saver.now();
    toast('もう一度 もどると とじます（ほぞんずみ）');
  });
}

/* ================= 起動 ================= */
function startNew(resume){
  showNewDoc($('#newdoc'), (w, h, seconds) => {
    S.proj = newProject(w, h, seconds);
    S.docId = newId();                  // あたらしい 作品の ばんごう
    resetUndo(); resetTsunagi();                        // 前の 作品へ もどらない ように
    /* 音は 作品ごと。まえの こえを 持ちこさない。
       音は プロジェクトの 外（Audio.A）に 持って いる ので、
       ここで 消さないと まえの こえが そのまま 鳴り、
       🔊 の 行も 出て、ほぞんにも 入って しまう。 */
    Audio.stop();
    Audio.clearAudio();
    S.ready = true;
    stage.resize();
    stage.fit();
    refresh();
    guardBack();
    saver.now();                        // ばんごうを すぐ おさえておく
    skClean();                          // まっさらな 新しい 作品（まだ 何も ないので ● は 出さない）
    toast('左の「絵・動画」から 絵を 読みこもう');
  }, resume);
}

/** しまってあった 作品を ひらく。絵は src から 作りなおす */
async function openDoc(id){
  busy(true, '作品を ひらいています…');
  try{
    const rec = await loadDoc(id);
    if(!rec || !rec.proj) throw new Error('ひらけませんでした');
    S.proj = rec.proj;
    S.docId = rec.id;
    resetUndo(); resetTsunagi();                        // 前の 作品へ もどらない ように
    if(rec.audio && rec.audio.bytes){
      try{ await Audio.loadAudio(rec.audio.bytes, rec.audio.name); }catch(_){}
      syncAudioLayer();
    } else {
      Audio.clearAudio();
    }
    S.imgs = {};
    for(const a of Object.values(rec.proj.assets || {})){
      try{ S.imgs[a.id] = await loadImage(a.src); }catch(_){}
    }
    S.sel = null;
    S.time = 0;
    S.ready = true;
    $('#newdoc').style.display = 'none';
    stage.resize();
    stage.fit();
    refresh();
    guardBack();
    toast('「' + (S.proj.name || 'むだい') + '」を ひらきました');
    /* PC に 保存ずみの 作品なら ● なし。まだ 一度も 保存して いなければ ● */
    if(S.proj.saveId) skClean(); else skNew();
  }catch(err){
    toast(err.message || 'ひらけませんでした');
    boot();
  }finally{
    busy(false);
  }
}

/* PC に 保存した 作品を ひらく（作品一覧から）。
   端末の じどう保存は「s_ + PC の ばんごう」の 枠に しまう（同じ 作品を 何度 開いても 1つ） */
async function openFromServer(proj, audio, docId){
  busy(true, '作品を ひらいています…');
  try{
    S.proj = proj;
    S.docId = docId;
    resetUndo(); resetTsunagi();        // 前の 作品へ もどらない ように
    Audio.stop();
    if(audio && audio.bytes){
      try{ await Audio.loadAudio(audio.bytes, audio.name); }catch(_){ Audio.clearAudio(); }
    } else Audio.clearAudio();
    S.imgs = {};
    for(const a of Object.values(proj.assets || {})){
      try{ if(a.src) S.imgs[a.id] = await loadImage(a.src); }catch(_){}
    }
    syncAudioLayer();
    S.sel = null;
    S.time = 0;
    S.ready = true;
    $('#newdoc').style.display = 'none';
    sheet.close();
    stage.resize();
    stage.fit();
    refresh();
    guardBack();
    saver.now();
    toast('「' + (proj.name || 'むだい') + '」を ひらきました');
  }finally{
    busy(false);
  }
}
initSakuhin({
  toast, busy: (on, m) => busy(on, m),
  plain: plainProj,
  getAudio: () => (Audio.A.bytes ? { name: Audio.A.name, bytes: Audio.A.bytes } : null),
  thumb: () => makeThumb(),
  afterSave: () => saver.now(),
  openProject: openFromServer,
  startNew: () => { S.playing = false; stopSound(); sheet.close(); S.ready = false; startNew(); }
});

/* ファイルから 読みこんだ 作品を ひらく。
   もとの 作品は そのまま のこして、あたらしい 1つ として 入れる。 */
async function openFromFile(pj){
  busy(true, 'ファイルを ひらいています…');
  try{
    S.proj = pj;
    S.docId = newId();                  // べつの 作品 として 入れる
    resetUndo(); resetTsunagi();
    Audio.stop();
    Audio.clearAudio();
    S.imgs = {};
    for(const a of Object.values(pj.assets || {})){
      try{ if(a.src) S.imgs[a.id] = await loadImage(a.src); }catch(_){}
    }
    S.sel = null;
    S.time = 0;
    S.ready = true;
    $('#newdoc').style.display = 'none';
    sheet.close();
    stage.resize();
    stage.fit();
    refresh();
    guardBack();
    saver.now();
    toast('「' + (pj.name || 'むだい') + '」を ひらきました');
  }catch(err){
    toast(err.message || 'ひらけませんでした');
  }finally{
    busy(false);
  }
}
setFileOpener(openFromFile);

/* 動画工房の「動く絵」から ひらかれた とき（?embed=作品の ばんごう）。
   その 作品だけを ひらき、上の 名前の ボタンは「動画に もどる」に なる。
   もどる ときは 親が __embedFlush() で いまの すがたを しまわせてから 読みとる。 */
const EMBED = new URLSearchParams(location.search).get('embed');
if(EMBED){
  document.body.classList.add('embed');
  window.__embedFlush = async () => {
    if(S.ready && S.docId) await saveDoc(S.docId, S.proj, {});
    return true;
  };
  const hb = $('#home');
  hb.textContent = '✓ できた・もどる';
  hb.title = 'ここは 動く絵（ふだ 1まい）の 中。おすと もとの 画面に もどって、なおした ものが ふだに 入ります';
  const done = () => { try{ parent.postMessage({ ugoku: 'done' }, location.origin); }catch(_){} };
  /* 上の 🦴 から 来た ときは ミニSpine だけ 見せる。足す／もどる で そのまま もとの 画面へ */
  if(new URLSearchParams(location.search).get('tool') === 'spineBtn'){
    window.__embedSpineDone = () => setTimeout(done, 300);
    /* &redo=1 … 置いた 動きを 作り直す。足すと 前の 動きと 入れかわる */
    window.__spineRedo = new URLSearchParams(location.search).get('redo') === '1';
    $('#spTake').textContent = window.__spineRedo ? '✓ 作り直して もどる' : '＋ 動画に 足す';
    $('#spBack').textContent = '← もどる';
    $('#spBack').addEventListener('click', e => { e.stopImmediatePropagation(); done(); }, true);
  }
  hb.addEventListener('click', e => {
    e.stopImmediatePropagation(); e.preventDefault();
    try{ parent.postMessage({ ugoku: 'done' }, location.origin); }catch(_){}
  }, true);
  /* Ctrl+S は 動画の 方の 保存に まわす */
  document.addEventListener('keydown', e => {
    if(!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
    e.preventDefault(); e.stopImmediatePropagation();
    try{ parent.postMessage({ ugoku: 'save', as: e.shiftKey }, location.origin); }catch(_){}
  }, true);
}

async function boot(){
  if(EMBED){
    try{
      if(await loadDoc(EMBED)){
        await openDoc(EMBED);
        /* &tool=move など … 動画の 方で おした 道具を その まま ひらく。
           絵が 1まい なら それを えらんで おく（すぐ さわれる ように） */
        const q = new URLSearchParams(location.search);
        const tool = q.get('tool');
        const ls = S.proj.layers || [];
        /* 🦴 で 作り直す ときは キャラと つながった レイヤーを えらぶ（その キャラが ひらく） */
        const sp = tool === 'spineBtn' && ls.find(l => l.spine);
        if(sp) { S.sel = sp.id; refresh(); }
        else if(ls.length) { S.sel = ls[0].id; refresh(); }
        if(tool && /^[A-Za-z]+$/.test(tool)){
          const b = document.getElementById(tool);
          if(b) setTimeout(() => {
            b.click();
            /* &page=2 … ひらいた シートの 何まいめを 見せるか（0 から） */
            const pg = +q.get('page');
            if(pg > 0) setTimeout(() => {
              const tb = document.querySelectorAll('#sheet .sheettabs button')[pg];
              if(tb) tb.click();
            }, 40);
          }, 60);
        }
        return;
      }
    }catch(_){}
  }
  /* ミニSpine から 送られて きた ときは、それを ひらく */
  try{
    const box = await readHandoff();
    if(box){
      /* 「この 作品の うしろに 足す」で 送られた とき */
      if(box.appendTo && await loadDoc(box.appendTo)){
        await openDoc(box.appendTo);
        const at = 0;                     // 足す ときも 0秒から
        const len = appendHandoff(S.proj, box, at);
        S.proj.duration = +Math.max(S.proj.duration || 0, len).toFixed(3);
        for(const a of Object.values(S.proj.assets)){
          if(!S.imgs[a.id] && a.src){ try{ S.imgs[a.id] = await loadImage(a.src); }catch(_){} }
        }
        S.time = at;
        refresh(); saver.now(); doneHandoff();
        toast('足しました（0秒から）');
        return;
      }
      const pj = handoffProject(box);
      if(pj){ await openFromFile(pj); doneHandoff(); return; }
    }
  }catch(_){}

  let docs = [];
  try{
    await migrateOld();               // むかしの ひとつだけの ほぞんを 引っこす
    docs = await listDocs();
  }catch(_){}

  startNew({
    docs: docs.map(d => Object.assign({}, d, { when: whenText(d.at) })),
    max: MAX_DOCS,
    full: docs.length >= MAX_DOCS,
    onOpen: (id) => openDoc(id),
    onDelete: async (id) => {
      try{ await deleteDoc(id); }catch(_){}
      boot();
    },
    onCopy: async (id) => {
      if(docs.length >= MAX_DOCS){
        toast('作品は ' + MAX_DOCS + 'つまで です。どれか けしてから 複製してね');
        return;
      }
      try{ await copyDoc(id); toast('複製しました'); }
      catch(_){ toast('複製できませんでした'); }
      boot();
    }
  });
}
boot();

/* ---- タイムラインの ボタン列は アイコン＋みじかい 名前（動画工房と おなじ。アイコンだけだと 何か わからない） ----
   ボタンの 文字は あとから 書きかわる（ホールド中 など）ので、
   書きかわる たびに 見はって アイコンだけに もどす。 */
(() => {
  const bar = $('#pinbar');
  if(!bar) return;
  const tip = document.createElement('div');
  tip.id = 'btnTip';
  document.body.appendChild(tip);
  let tipT = 0;
  const show = (b) => {
    const t = b.dataset.tip;
    if(!t) return;
    tip.textContent = t;
    tip.classList.add('on');
    const r = b.getBoundingClientRect();
    const w = tip.offsetWidth;
    tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
    tip.style.top = (r.top - tip.offsetHeight - 6) + 'px';
    clearTimeout(tipT);
    tipT = setTimeout(() => tip.classList.remove('on'), 1400);
  };
  const iconize = (b) => {
    const texts = [...b.childNodes].filter(n => n.nodeType === 3);
    const lbl = texts.map(n => n.textContent).join('').trim();
    if(!lbl) return;
    let ico = b.querySelector('.ico');
    let name = lbl;
    if(!ico){
      const m = lbl.match(/^(\S+)\s+(.+)$/);
      ico = document.createElement('span');
      ico.className = 'ico';
      ico.textContent = m ? m[1] : lbl.slice(0, 1);
      name = m ? m[2] : lbl;
      b.prepend(ico);
    }
    texts.forEach(n => n.remove());
    if(b.dataset.name) name = b.dataset.name;
    let lab = b.querySelector('.lbl');
    if(!lab){ lab = document.createElement('span'); lab.className = 'lbl'; b.appendChild(lab); }
    if(lab.textContent !== name) lab.textContent = name;
    b.dataset.tip = name;
    b.setAttribute('aria-label', name);
  };
  const all = () => bar.querySelectorAll('button:not(#pininfo)').forEach(iconize);
  all();
  new MutationObserver(all).observe(bar, { childList:true, subtree:true, characterData:true });
  bar.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button');
    if(b) show(b);
  });
})();
