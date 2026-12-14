/* 全部を つなぐ ところ。 */
import {
  S, $, $$, clamp, r2, tc, toast, duration, outRange, allClips, findClip, selected, freeLane, newTrack,
  bootProject, resetHist, snap as pushUndo, undo, redo, canUndo, canRedo, tidyTracks
} from './state.js?v=129';
import { wire, bus } from './bus.js?v=129';
import { MEDIA, importFiles, hookAll } from './media.js?v=129';
import { takeHandoff, doneHandoff } from './handoff.js?v=129';
import { useCanvas, renderStage, renderOut, renderFull, outCanvas, fitView, view, setQuality, clearTrans, GUIDES } from './render.js?v=129';
import { seek, play, pause, toggle, exportMovie, cancelExport, canExport, refreshVoices } from './play.js?v=129';
import { exportMp4, hasCodecs, clearAudioCache } from './mp4.js?v=129';
import { beatOn, beatSec, beatAt } from './beat.js?v=129';
import * as TL from './ui/timeline.js?v=129';
import * as P from './ui/panel.js?v=129';
import { attachTaps, attachStage, attachPinchZoom } from './ui/gesture.js?v=129';
import {
  addFromMedia, addText, addColor, delSel, dupSel, openProject, relink
} from './edit.js?v=129';
import { addFontFile, fontsReady } from './text.js?v=129';
import { makePack, openPack, zip } from './pack.js?v=129';
import { showStart } from './ui/start.js?v=129';
import { openDemo } from './demo.js?v=129';
import { autoSaver, loadDoc, getBlob, newId, listDocs } from './store.js?v=129';
import { trackOf, rootTracks } from './state.js?v=129';
import { usedUgp, setUgokuSave, runTool, ugokuReady } from './ugoku.js?v=129';
import { initSakuhin, markClean, markNew, save as skSave } from './sakuhin.js?v=129';
import { setKoeHooks } from './ui/koe.js?v=129';
import { initToolGroups, initListGrip } from './ui/kobo.js?v=129';
import { setMute, isMuted } from './media.js?v=129';
import { groupScene } from './scene.js?v=129';
import { closeScene, editing } from './scene.js?v=129';
import { initExtra } from './ui/extra.js?v=129';
import { wireCalc } from './calc.js?v=129';
import { quickSize } from './ui/quick.js?v=129';
import { hooks as stHooks } from './state.js?v=129';
import { commitKeys } from './keys.js?v=129';
stHooks.beforeSnap = commitKeys;
import { watchColors } from '../../../haani-color.js?v=129';

const cv = $('#stageCv');
useCanvas(cv);

/* ---------- 画面の たかさ（アドレスバーの 出入りに あわせる） ---------- */
function appH() {
  const h = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
  document.documentElement.style.setProperty('--appH', h + 'px');
  fitStage();
}
function fitStage() {
  fitView();
  renderStage(S.time);
}
function applySize() {
  outCanvas();
  sizeLabel();
  fitStage();
}
/* 上の「大きさ / コマ数 / ながさ」。ふだを 足したり のばしたり するたびに 書きなおす */
function sizeLabel() {
  const dn = $('#docName'); if (dn) dn.textContent = S.name || 'むだい';
  const t = `${S.W}×${S.H} / ${S.fps}fps / ${r2(duration())}s${S.dur > 0 ? ' きめた' : ''}`;
  if ($('#docSize').textContent !== t) $('#docSize').textContent = t;
}

/* ---------- 画面の 描き直し ---------- */
function drawAll() {
  tidyTracks();
  refreshVoices();          // 音けし・大きさを すぐ きかせる
  TL.drawAll();
  renderStage(S.time);
  P.draw();
  tick();
  $('#undo').disabled = !canUndo();
  $('#redo').disabled = !canRedo();
  sceneBar(); hints(); sizeLabel();
}
/* シーンの 中を ひらいて いる ときの 帯 */
function sceneBar() {
  const sc = editing();
  $('#scenebar').hidden = !sc;
  if (sc) $('#sceneInfo').textContent = 'シーンの 中: ' + S.edit.map(e => (S.scenes[e.sid] || {}).name || 'シーン').join(' › ');
}
/* 操作の ヒント。いま さわれる ことを 画面の すみに 出す */
let hintZone = 'stage';
function hints() {
  const h = $('#hints');
  if (!h) return;
  let t;
  if (hintZone === 'tl') t = '<b>ドラッグ</b> ならべかえ · <b>はし</b> のばす · <b>ピンチ / ＋−</b> ズーム · <b>S</b> 切る';
  else if (S.tool === 'cut') t = '<b>タップ</b> その ところで 切る · <b>S</b> いまの ところで 切る';
  else if (S.tool === 'pick') t = '<b>タップ</b> えらぶ・はずす · えらんで ふだ → <b>シーンに まとめる</b>';
  else if (S.sel) t = '<b>ドラッグ</b> うごかす · <b>つまみ</b> 大きさ・回転 · <b>H</b> おして いる 間 わくを かくす';
  else t = '<b>タップ</b> ふだを えらぶ · <b>ドラッグ</b> 見る ところを うごかす · <b>スペース</b> さいせい';
  h.innerHTML = t;
}
$('#stage').addEventListener('pointerenter', () => { hintZone = 'stage'; hints(); });
$('#list').addEventListener('pointerenter', () => { hintZone = 'tl'; hints(); });
$('#sceneClose').onclick = () => { closeScene(); TL.fit(); };
function tick() {
  if (S.timeMode === 'bar' && beatOn()) {
    const per = S.beat.per || 4;
    const bt = Math.max(0, beatAt(S.time));
    const bar = Math.floor(bt / per) + 1, be = Math.floor(bt % per) + 1;
    $('#tnow').textContent = bar + ':' + be;
    $('#tdur').textContent = Math.round(S.time * S.fps) + 'f';
  } else {
    $('#tnow').textContent = tc(S.time);
    $('#tdur').textContent = r2(duration()) + 's';
  }
  TL.movePlayhead();
  if (S.playing) TL.follow();
}
function playUI() {
  const b = $('#play');
  b.textContent = S.playing ? '⏸' : '▶';
  b.classList.toggle('btn-p', S.playing);
  b.classList.toggle('btn-y', !S.playing);
}

wire({
  all: () => { clearTrans(); drawAll(); auto.touch(); },
  tl: () => TL.drawAll(),
  stage: () => renderStage(S.time),
  panel: () => P.draw(),
  tick,
  play: playUI,
  start: () => play(),
  stop: () => pause(),
  seek,
  size: applySize,
  fit: () => TL.fit(),
  split: () => TL.splitHere(),
  export: doExport,
  canMp4: () => hasCodecs(),
  version: () => VERSION,
  qual: setQual,
  qualList: () => QUAL,
  home: backToStart,
  demo: runDemo,
  rename: v => { S.name = v; auto.touch(); },
  replaceMedia: id => { swapId = id; $('#fileSwap').click(); },
  wip: startWip,
  save: (b, n) => save(b, n),
  pack: async name => {
    if (!allClips().length) { toast('まだ なにも 置いていない'); return; }
    busy(true, 'ひとまとめに しています'); prog(.1);
    try {
      const blob = await makePack(name);
      prog(1);
      save(blob, (name || 'douga') + '.zip');
      toast('ひとまとめに した（' + r2(blob.size / 1048576) + 'MB）', 3000);
    } catch (e) { toast('まとめられなかった'); }
    finally { busy(false); }
  },
  cancelDrag: () => TL.cancelDrag(),
  progress: p => {
    $('#busyFill').style.width = Math.round(p * 100) + '%';
    $('#busyPct').textContent = Math.round(p * 100) + '%';
  },
  reveal: id => TL.reveal(id),
  audio: refreshVoices,
  beat: m => {
    // はじめての 音から、曲の はやさを もらって おく
    if (m && m.bpm && !S.beat.bpm) {
      S.beat.bpm = m.bpm; S.beat.offset = m.offset || 0; S.beat.on = true;
      toast('はやさ BPM ' + m.bpm + ' が 見つかった', 2600);
    }
  },
  drop: (mid, t, tid, files) => {
    if (mid && MEDIA.get(mid)) addFromMedia(MEDIA.get(mid), t, tid ? trackOf(tid) : null);
    else if (files && files.length) importFiles(files, made => { relink(); placeAll(made, t); });
  }
});

/* ---------- 上バー ---------- */
$('#home').onclick = backToStart;
/* 大きさ・コマ数は その 場の 小さな メニューで 変える（くわしくは 設定の 欄） */
bus.openPanel = k => P.open(k);
$('#docSize').onclick = () => quickSize($('#docSize'));
$('#docSize').title = 'おすと 大きさ・コマ数を その 場で 変えられる';
if ($('#status')) { $('#status').onclick = () => quickSize($('#status')); $('#status').title = 'おすと 大きさ・コマ数を 変えられる'; }

/* ---------- 作業中の 画質 ----------
   動画を のせると 毎コマ 原寸で 描き直すのが おもい。
   ここを おすと 小さく 描いて 画面で ひきのばす ＝ なめらかに なる。
   書き出す ときは かならず 原寸に もどる。 */
export const QUAL = [
  [1, 'きれい'], [0.66, 'ふつう'], [0.5, 'かるい'], [0.33, 'とても かるい']
];
export function showQual() {
  const cur = S.quality || 1;
  const hit = QUAL.find(x => Math.abs(x[0] - cur) < .02) || QUAL[0];
  const b = $('#qBtn');
  b.textContent = '画質 ' + hit[1];
  b.classList.toggle('low', hit[0] < 1);
}
export function setQual(v) {
  setQuality(v);
  showQual();
  drawAll();
  const hit = QUAL.find(x => Math.abs(x[0] - v) < .02);
  toast('画質を「' + (hit ? hit[1] : v) + '」に した（書き出しは いつも きれい）', 2600);
}
$('#qBtn').onclick = () => {
  const cur = S.quality || 1;
  const i = QUAL.findIndex(x => Math.abs(x[0] - cur) < .02);
  setQual(QUAL[(i + 1 + QUAL.length) % QUAL.length][0]);
};
$('#docName').onclick = () => {
  const v = prompt('さくひんの 名前', S.name || 'むだい');
  if (v === null) return;
  S.name = v.trim() || 'むだい';
  $('#docName').textContent = S.name;
  auto.touch();
};
$('#undo').onclick = undo;
$('#redo').onclick = redo;
$('#fit').onclick = () => { fitStage(); TL.fit(); };
$('#export').onclick = () => P.open('file');

/* ---------- さいせいバー ---------- */
$('#play').onclick = toggle;
$('#toStart').onclick = () => { pause(); seek(0); TL.follow(); };
$('#toEnd').onclick = () => { pause(); seek(duration()); TL.follow(); };
$('#prevF').onclick = () => { pause(); seek(S.time - 1 / S.fps); TL.follow(); };
$('#nextF').onclick = () => { pause(); seek(S.time + 1 / S.fps); TL.follow(); };
$('#cut').onclick = () => TL.splitHere();
$('#dup').onclick = dupSel;
$('#del').onclick = delSel;

/* 全画面。iPad の Safari は webkit の ほうしか ない。iPhone は できない */
{
  const d = document, root = d.documentElement;
  const isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const show = () => {
    const b = $('#full');
    if (!b) return;
    b.classList.toggle('on', isFull());
    b.title = isFull() ? '全画面を やめる' : '全画面に する';
  };
  $('#full').onclick = () => {
    try {
      if (isFull()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else if (root.requestFullscreen) root.requestFullscreen().catch(() => toast('この ブラウザでは 全画面に できません'));
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      else toast('この ブラウザでは 全画面に できません（ホーム画面に 追加すると 広く 使えます）', 3400);
    } catch (e) { toast('全画面に できませんでした'); }
  };
  d.addEventListener('fullscreenchange', show);
  d.addEventListener('webkitfullscreenchange', show);
}
$('#snap').onclick = e => { S.snap = !S.snap; e.currentTarget.classList.toggle('on', S.snap); };
$('#fold').onclick = e => {
  const f = $('#list').classList.toggle('folded');
  e.currentTarget.textContent = f ? '▴' : '▾';
  setTimeout(() => { fitStage(); TL.drawAll(); }, 60);
};
$('#tnum').onclick = () => {
  S.timeMode = S.timeMode === 'bar' ? 'sec' : 'bar';
  if (S.timeMode === 'bar' && !beatOn()) { toast('さきに BPM を きめて'); S.timeMode = 'sec'; }
  tick();
};
$('#loop').onclick = e => {
  const L = S.loop;
  const f = selected();
  if (!L.on) {
    if (f) { L.a = f.c.start; L.b = f.c.start + f.c.dur; }
    else if (L.b <= L.a) { L.a = 0; L.b = duration(); }
    L.on = true;
    toast(`${r2(L.a)}s 〜 ${r2(L.b)}s を くりかえす`);
  } else L.on = false;
  e.currentTarget.classList.toggle('on', L.on);
  drawAll();
};
$('#shot').onclick = () => {
  const cvs = renderFull(S.time);
  cvs.toBlob(bl => {
    if (!bl) { toast('出せなかった'); return; }
    save(bl, 'koma_' + Math.round(S.time * S.fps) + 'f.png');
    toast('いまの 絵を 出した');
    renderStage(S.time);
  }, 'image/png');
};
$('#tlIn').onclick = () => TL.zoomIn();
$('#tlOut').onclick = () => TL.zoomOut();

/* ---------- 道具 ---------- */
const setTool = (t) => {
  S.tool = t;
  $('#tCut').classList.toggle('on', t === 'cut');
  $('#tPick').classList.toggle('on', t === 'pick');
  $('#modebar').hidden = t === 'select';
  hints();
  $('#modeInfo').textContent =
    t === 'cut' ? 'ふだを さわると そこで 切れます'
      : t === 'pick' ? 'ふだを さわると えらべます（もう一度で はずれる）'
        : '';
};
$('#tAdd').onclick = () => $('#file').click();
$('#tBin').onclick = () => P.open('bin');
$('#tCut').onclick = () => setTool(S.tool === 'cut' ? 'select' : 'cut');
$('#tPick').onclick = () => {
  const on = S.tool !== 'pick';
  setTool(on ? 'pick' : 'select');
  if (on) P.open('pick'); else { S.selMany = []; drawAll(); }
};
$('#modeClose').onclick = () => setTool('select');
$('#tText').onclick = () => { addText(S.time); P.open('text'); };
$('#tLyric').onclick = () => P.open('lyric');
$('#tUgoku').onclick = () => P.open('ugoku');
$('#tKoe').onclick = () => P.open('koe');
/* 前の 総合工房と おなじ 画面の 部品 */
$('#setting').onclick = () => P.open('setting');
$('#mute').onclick = e => {
  setMute(!isMuted());
  e.currentTarget.classList.toggle('on', isMuted());
  toast(isMuted() ? '作業中の 音を 切りました（書き出しには 入ります）' : '音を 出します');
};
$('#dan').onclick = () => P.open('track');
$('#opPick').onclick = () => $('#tPick').click();
$('#opGroup').onclick = () => groupScene();
$('#opForm').onclick = () => P.open('form');
$('#opLoop').onclick = () => { $('#loop').click(); $('#opLoop').classList.toggle('on', !!S.loop.on); };
$('#opMove').onclick = () => $('#tMove').click();
$('#opBin').onclick = () => P.open('bin');
$('#opNarabe').onclick = () => P.open('narabe');
$('#tBg').onclick = () => { pause(); P.open('haikei'); };
/* 📐 ガイド。おすと えらぶ 小窓。えらんだ ものは 次に ひらいても のこす */
try { S.guide = localStorage.getItem('sougou-hen.guide') || null; } catch (_) { }
$('#guideBtn').classList.toggle('on', !!S.guide);
$('#guideBtn').onclick = e => {
  e.stopPropagation();
  const old = document.querySelector('.gdmenu');
  if (old) { old.remove(); return; }
  const gb = $('#guideBtn'), r = gb.getBoundingClientRect();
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
    b.onclick = () => {
      S.guide = k === 'none' ? null : k;
      try { localStorage.setItem('sougou-hen.guide', S.guide || ''); } catch (_) { }
      gb.classList.toggle('on', !!S.guide);
      m.remove();
      bus.stage();
    };
    m.appendChild(b);
  });
  document.body.appendChild(m);
  const w = m.offsetWidth;
  m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px';
  m.style.top = (r.bottom + 6) + 'px';
  const off = ev => { if (!m.contains(ev.target) && ev.target !== gb) { m.remove(); document.removeEventListener('pointerdown', off, true); } };
  document.addEventListener('pointerdown', off, true);
};
initToolGroups();
initListGrip(() => { fitStage(); TL.drawAll(); });
/* 🦴 ミニSpine … 前の 総合工房と おなじく 上の バーに */
/* 🦴 で 作った 動く絵を えらんで いれば、その キャラを ひらいて 作り直す（runTool の 中で 見分ける） */
$('#spineBtn').onclick = () => { pause(); runTool('spineBtn', { fresh: true }); };
$('#tMotte').onclick = () => P.open('motte');
setKoeHooks({
  redraw: () => P.draw(),
  /* 声・録音は その 時こくに 置く（音の 段が うまって いれば 新しい 段に） */
  addFiles: (files, at) => importFiles(files, made => {
    relink();
    let last = null;
    (made || []).forEach(m => {
      const tr = m.kind === 'audio' ? freeLane('audio', [{ start: at, dur: Math.min(m.dur || 1, 900) }]) : null;
      const c = addFromMedia(m, at, tr); if (c) last = c.id;
    });
    if (last) { drawAll(); TL.reveal(last); }
  }),
  toast: (m, ms) => toast(m, ms),
  busy: (on, m) => busy(on, m)
});
/* 「↗ 総合工房へ」の 道具。総合工房の 画面に 切りかわる（えらんだ 絵を 動く絵に して ひらく）
   data-new … いつも まっさらの 動く絵を 足して ひらく。data-page … 総合工房の シートの 何まいめを ひらくか */
$$('#tools [data-sk]').forEach(b => {
  b.onclick = () => {
    pause();
    runTool(b.dataset.sk, { adds: !!b.dataset.adds, fresh: !!b.dataset.new, page: b.dataset.page });
  };
});
$('#tBeat').onclick = () => P.open('beat');
$('#tForm').onclick = () => P.open('form');
/* 🏃 動き は この 画面の 欄だけ（総合工房に とばない）。キャラの しぐさは「↗ 総合工房へ」の 💃 */
$('#tMove').onclick = () => {
  pause();
  const f = selected();
  if (!f) { toast('動かしたい ふだを えらんでから おしてね', 2600); return; }
  if (f.c.kind === 'audio') { toast('音の ふだは 動かせません'); return; }
  P.openAt('form', f.c.kind === 'text' ? 'もじの うごき' : 'くりかえし');
};
$('#tMaster').onclick = () => P.open('master');
$('#tTrack').onclick = () => P.open('track');
$('#tFile').onclick = () => P.open('file');
$('#help').onclick = () => P.open('help');

/* ---------- ファイル ---------- */
/* とりこんだら そのまま タイムラインに ならべる。
   だなに 入るだけだと、どこへ 行ったのか 分からない。 */
function placeAll(made, at) {
  if (!made || !made.length) return;
  const where = at === undefined ? S.time : at;
  let last = null;
  made.forEach(m => {
    let c;
    if (m.stack) {
      /* PSD を わけた 絵: 1つずつ 新しい 段に。あとの ほど 上の 段（手前） */
      const t = newTrack('video', String(m.name).slice(0, 12) || '映像');
      S.tracks.unshift(t);
      c = addFromMedia(m, where, t);
    } else c = addFromMedia(m, where);
    if (c) last = c.id;
  });
  if (made.some(m => m.stack)) toast('PSD を ' + made.filter(m => m.stack).length + 'つの 段に わけて 入れました', 2800);
  if (last) { drawAll(); TL.reveal(last); }
}
$('#file').onchange = e => {
  importFiles(e.target.files, made => { relink(); placeAll(made); });
  e.target.value = '';
};
$('#fileProj').onchange = e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/\.json$/i.test(f.name)) { toast('組み立ての ファイル（.json）を えらんで'); return; }
  openProject(f);
};
/* 素材の 差し替え。ふだは そのままで 中身だけ 入れかえる */
let swapId = null;
$('#fileSwap').onchange = e => {
  const f = e.target.files[0]; e.target.value = '';
  const old = swapId && MEDIA.get(swapId); swapId = null;
  if (!f || !old) return;
  importFiles([f], () => {
    const fresh = [...MEDIA.values()].find(m => m.file === f);
    if (!fresh) return;
    let n = 0;
    allClips().forEach(({ c }) => {
      if (c.mid === old.id) {
        c.mid = fresh.id; c.name = fresh.name;
        if (fresh.kind !== 'image') c.dur = Math.min(c.dur, Math.max(.1, fresh.dur - c.inp));
        n++;
      }
    });
    MEDIA.delete(old.id);
    pushUndo(); drawAll();
    toast(n + 'まいの ふだを 差し替えた');
  });
};

/* WIP の 収録（パソコンの ブラウザだけ） */
let wipRec = null;
async function startWip() {
  if (wipRec) { wipRec.stop(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
    toast('この 端末では 画面を 録れない'); return;
  }
  try {
    const st = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false });
    const type = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm']
      .find(t => MediaRecorder.isTypeSupported(t));
    const ch = [];
    wipRec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 6000000 });
    wipRec.ondataavailable = ev => { if (ev.data.size) ch.push(ev.data); };
    wipRec.onstop = () => {
      st.getTracks().forEach(t => t.stop());
      wipRec = null;
      $('#tFile').classList.remove('on');
      if (ch.length) save(new Blob(ch, { type }), 'wip.' + (type.includes('mp4') ? 'mp4' : 'webm'));
      toast('WIP を 出した');
    };
    st.getVideoTracks()[0].addEventListener('ended', () => { if (wipRec) wipRec.stop(); });
    wipRec.start(500);
    $('#tFile').classList.add('on');
    toast('収録を はじめた（もう一度 おすと おわり）', 2600);
  } catch (e) { toast('収録を はじめられなかった'); }
}

$('#filePack').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/\.(zip|dkobo)$/i.test(f.name)) { toast('ひとまとめの ファイル（.zip）を えらんで'); return; }
  busy(true, 'ひとまとめを ひらいて います'); prog(.2);
  try { await openPack(f); } catch (err) { toast('ひらけなかった'); }
  finally { busy(false); drawAll(); }
};
$('#fileFont').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/\.(ttf|otf|woff2?|ttc)$/i.test(f.name)) { toast('書たいの ファイル（ttf・otf）を えらんで'); return; }
  try {
    const key = await addFontFile(f);
    const sel = selected();
    if (sel && sel.c.kind === 'text') { sel.c.text.font = key; pushUndo(); }
    drawAll();
    toast('書たいを 入れた');
  } catch (err) { toast('この 書たいは 読めなかった'); }
};

/* 画面ぜんたいに おとせる */
let dragDepth = 0;
['dragenter', 'dragover'].forEach(k => document.addEventListener(k, e => {
  e.preventDefault();
  if (k === 'dragenter') dragDepth++;
  $('#drop').classList.add('on');
}));
['dragleave'].forEach(k => document.addEventListener(k, e => {
  e.preventDefault();
  if (--dragDepth <= 0) { dragDepth = 0; $('#drop').classList.remove('on'); }
}));
document.addEventListener('drop', e => {
  dragDepth = 0; $('#drop').classList.remove('on');
  if (e.target.closest && e.target.closest('#lanes')) return;   // タイムラインは 自分で うけとる
  e.preventDefault();
  if (e.dataTransfer.files.length) importFiles(e.dataTransfer.files, made => { relink(); placeAll(made); });
});

/* ---------- 書き出し ---------- */
let exStop = false;

function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6000);
}
function busy(on, msg) {
  $('#busy').classList.toggle('on', !!on);
  if (msg) $('#busyMsg').textContent = msg;
}
function prog(p, msg) {
  $('#busyFill').style.width = Math.round(p * 100) + '%';
  $('#busyPct').textContent = Math.round(p * 100) + '%';
  if (msg) $('#busyMsg').textContent = msg;
}

/* ---------- 連番PNG ／ 透過PNG ----------
   1コマずつ 焼いて ZIP に まとめる。透過は 下じきを ぬらずに 焼く。 */
async function exportPng(opt = {}) {
  const name = (opt.name || 'douga').replace(/[\\/:*?"<>|]/g, '_');
  const alpha = !!opt.alpha;
  await ugokuReady(); await fontsReady();
  const fps = S.fps;
  const R = outRange(opt.range);
  const total = Math.max(1, Math.round((R.b - R.a) * fps));
  if (total > 3600) {
    if (!confirm(`${total}枚に なります。だいぶ 時間が かかりますが いいですか？`)) return;
  }
  exStop = false;
  pause();
  busy(true, alpha ? '透過PNG を 焼いて います' : '連番PNG を 焼いて います');
  const files = [];
  try {
    if (alpha) S.noBg = true;
    for (let i = 0; i < total; i++) {
      if (exStop) { toast('やめた'); return; }
      const cv = renderFull(R.a + i / fps);
      const blob = await new Promise(res => cv.toBlob(res, 'image/png'));
      if (!blob) continue;
      files.push({
        name: `${name}_${String(i + 1).padStart(5, '0')}.png`,
        data: new Uint8Array(await blob.arrayBuffer())
      });
      if (i % 4 === 0) {
        prog(i / total, `${i + 1} / ${total} まい`);
        await new Promise(r => setTimeout(r, 0));
      }
    }
    prog(.98, 'ひとまとめに して います');
    const blob = zip(files);
    save(blob, name + (alpha ? '_alpha' : '') + '_png.zip');
    toast(`${files.length}まい 書き出した（${r2(blob.size / 1048576)}MB）`, 3200);
  } catch (e) {
    toast('PNG に できなかった');
  } finally {
    S.noBg = false;
    busy(false); drawAll();
  }
}

/* 書き出しの あとは 再生の 位置を もとに もどす（やめた ときも） */
async function doExport(opt = {}) {
  const keepT = S.time;
  try { return await doExport1(opt); }
  finally { pause(); seek(keepT); TL.follow && TL.follow(); drawAll(); }
}
async function doExport1(opt = {}) {
  if (S.edit.length) { while (S.edit.length) closeScene(); toast('シーンを とじて 書き出します'); }
  if (!allClips().length) { toast('まだ なにも 置いていない'); return; }
  if (opt.kind === 'png' || opt.kind === 'pngalpha') {
    return exportPng({ name: opt.name, alpha: opt.kind === 'pngalpha', range: opt.range });
  }
  const name = (opt.name || 'douga').replace(/[\\/:*?"<>|]/g, '_');
  const bps = opt.bps || 12000000;
  const wantMp4 = opt.kind !== 'webm';
  exStop = false;
  pause();
  busy(true, 'したくを して います');
  await ugokuReady(); await fontsReady();
  prog(0);

  if (wantMp4 && hasCodecs()) {
    try {
      const r = await exportMp4({
        fps: S.fps, bitrate: bps, range: outRange(opt.range),
        onProgress: (p, m) => prog(p, m),
        shouldStop: () => exStop
      });
      if (r) {
        save(r.blob, name + '.' + r.ext);
        busy(false);
        clearAudioCache();
        drawAll();
        toast(r.noAudio
          ? 'MP4 に した（音は 入らなかった）'
          : 'MP4 に した（' + r2(r.blob.size / 1048576) + 'MB）', 3200);
        return;
      }
    } catch (e) {
      clearAudioCache();
      busy(false); drawAll();
      if (exStop || /やめました/.test(e && e.message)) { toast('やめた'); return; }
      toast('MP4 に できなかったので 通しで 録ります', 2600);
      await new Promise(r => setTimeout(r, 900));
    }
  }

  // 保険：画面を 通しで 録る
  if (!canExport()) { busy(false); toast('この ブラウザでは 書き出せない'); return; }
  busy(true, '通しで 録って います');
  try {
    const blob = await exportMovie({ name, bps: Math.min(bps, 16000000), range: outRange(opt.range) });
    if (!blob) busy(false);
  } finally { busy(false); drawAll(); }
}
$('#busyCancel').onclick = () => { exStop = true; cancelExport(); };
/* 書き出し中は Esc で やめる */
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !$('#busy').classList.contains('on')) return;
  e.preventDefault(); e.stopImmediatePropagation();
  exStop = true; cancelExport();
  $('#busyMsg').textContent = 'やめて います…';
}, true);

/* ---------- キー（PCで つかう とき） ---------- */
document.addEventListener('keydown', e => {
  const t = (e.target.tagName || '').toLowerCase();
  if (t === 'input' || t === 'textarea' || t === 'select' || e.target.isContentEditable) return;
  const ctrl = e.ctrlKey || e.metaKey;
  if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (ctrl && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
  if (ctrl && e.key.toLowerCase() === 'd') { e.preventDefault(); dupSel(); return; }
  if (ctrl) return;
  const step = e.shiftKey ? 1 : 1 / S.fps;
  switch (e.key) {
    case ' ': e.preventDefault(); toggle(); break;
    case 'ArrowLeft': e.preventDefault(); pause(); seek(S.time - step); TL.follow(); break;
    case 'ArrowRight': e.preventDefault(); pause(); seek(S.time + step); TL.follow(); break;
    case 'Home': seek(0); break;
    case 'End': seek(duration()); break;
    case 'Delete': case 'Backspace': e.preventDefault(); delSel(); break;
    case 's': case 'S': TL.splitHere(); break;
    case 'Escape': S.sel = null; S.selMany = []; setTool('select'); drawAll(); break;
    case '+': case ';': TL.zoomIn(); break;
    case 'h': case 'H': if (!S.hideOv) { S.hideOv = true; renderStage(S.time); } break;
    case '-': TL.zoomOut(); break;
  }
});

document.addEventListener('keyup', e => {
  if ((e.key === 'h' || e.key === 'H') && S.hideOv) { S.hideOv = false; renderStage(S.time); }
});
window.addEventListener('blur', () => { if (S.hideOv) { S.hideOv = false; renderStage(S.time); } });

/* ---------- 指の わざ ---------- */
attachTaps(undo, redo);
attachStage(cv);
attachPinchZoom($('#scroll'), (pps, at) => TL.setZoom(pps, at), TL.x2t);

/* ---------- 画面の 大きさ ---------- */
window.addEventListener('resize', () => { appH(); fitStage(); TL.drawAll(); });
window.addEventListener('orientationchange', () => setTimeout(() => { appH(); TL.drawAll(); }, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', appH);
window.addEventListener('beforeunload', e => {
  if (allClips().length) { e.preventDefault(); e.returnValue = ''; }
});

/* ---------- 版の ばんごう ----------
   手で 書くと 直しわすれる ので、読みこんだ アドレスから 出す。 */
export const VERSION = (() => {
  const m = /[?&]v=([^&]+)/.exec(import.meta.url);
  return m ? m[1] : '?';
})();
$('#ver').textContent = 'v' + VERSION;
window.__v = VERSION;        // 版を 外からも 見られる ように（ようす・たしかめ 用）
$('#ver').onclick = async () => {
  /* ホーム画面や ブラウザが 古いものを つかんだ ままに なる ことが ある。
     ここを おしたら ためこんだ ものを ぜんぶ 捨てて 取り直す。
     ＝ いつでも きく 逃げ道。 */
  $('#ver').textContent = 'かたづけ中…';
  try { await auto.now(); } catch (e) { }
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
  } catch (e) { }
  location.href = location.pathname + '?fresh=' + Date.now();
};

/* ---------- じどう ほぞん ---------- */
function thumb() {
  try {
    const c = document.createElement('canvas');
    const r = S.W / S.H;
    c.width = 120; c.height = Math.max(1, Math.round(120 / r));
    c.getContext('2d').drawImage(renderOut(S.time), 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .6);
  } catch (e) { return null; }
}
const auto = autoSaver(() => ({
  id: S.docId,
  doc: docNow(),
  media: [...MEDIA.values()],
  thumb: thumb()
}), {
  onDone: (ok, err) => {
    if (ok) return;
    if (!auto._said) { auto._said = true; toast('ほぞんが いっぱいです。いらない さくひんを けして', 4000); }
  }
});

/* ---------- はじめの 画面 ---------- */
async function backToStart() {
  pause();
  await auto.now();
  showStart($('#start'), { onOpen: openDoc, onNew: startNew, onDemo: runDemo });
}
function startNew(size, fps) {
  S.W = size.w; S.H = size.h; S.fps = fps || 30;
  S.bg = '#101010';
  S.dur = 0; S.step = 0; S.trans = []; S.cams = [];
  S.beat = { bpm: 0, offset: 0, div: 1, per: 4, on: false, grid: true };
  S.master = { vignette: 0, grain: 0, rgb: 0, flash: 0, shake: 0, zoom: 0,
    slice: 0, block: 0, scan: 0, invert: 0, bloom: 0, lines: 0,
    vhs: 0, strobe: 0, burn: 0, scratch: 0, snow: 0, bars: 0,
    sparkle: 0, flare: 0, mosaic: 0, shutter: 0, halo: 0, br: 100, ct: 100, sa: 100 };
  S.loop = { on: false, a: 0, b: 0 };
  S.name = 'むだい'; S.saveId = null;
  S.docId = newId();
  MEDIA.clear();
  bootProject();
  applySize(); resetHist(); appH(); drawAll(); TL.fit();
  markNew();
}
async function runDemo() {
  $('#start').classList.remove('on');
  busy(true, 'デモを つくって います'); prog(.3);
  try { await openDemo(); } catch (e) { toast('デモを ひらけなかった'); }
  finally { busy(false); drawAll(); }
}
async function openDoc(id) {
  $('#start').classList.remove('on');
  busy(true, 'さくひんを ひらいて います'); prog(.15);
  try {
    const rec = await loadDoc(id);
    if (!rec) { toast('見つからなかった'); busy(false); return; }
    const files = [];
    for (const m of rec.media || []) {
      if (!m.blob) continue;
      try {
        const bl = await getBlob(m.blob);
        if (bl) files.push({ file: new File([bl], m.name, { type: m.type || '' }), oldId: m.id });
      } catch (e) { }
    }
    await applyDoc(rec.doc, files, id);
    if (S.saveId) markClean(); else markNew();
    const miss = allClips().filter(({ c }) => c.mid && !MEDIA.has(c.mid)).length;
    toast(miss ? `ひらいた（素材 ${miss}こ たりない）` : 'つづきから はじめます', 2600);
  } catch (e) {
    toast('ひらけなかった');
  } finally { busy(false); }
}
/** 作品の 中身（doc）と 素材の ファイルを いれる。端末の ほぞんからも PC からも つかう */
async function applyDoc(o, files, id) {
  pause();
  S.W = o.W; S.H = o.H; S.fps = o.fps; S.bg = o.bg || '#101010';
  S.dur = +o.dur > 0 ? +o.dur : 0;
  S.step = +o.step > 0 ? +o.step : 0;
  S.trans = Array.isArray(o.trans) ? o.trans : [];
  S.cams = Array.isArray(o.cams) ? o.cams : [];
  S.beat = Object.assign({ bpm: 0, offset: 0, div: 1, per: 4, on: false, grid: true }, o.beat || {});
  if (o.master) S.master = Object.assign({}, S.master, o.master);
  S.name = o.name || 'むだい';
  S.saveId = o.saveId || null;
  S.docId = id;
  MEDIA.clear();
  prog(.5, '素材を もどして います');
  await new Promise(res => {
    if (!files.length) { res(); return; }
    importFiles(files.map(x => x.file), res);
  });
  const byName = new Map([...MEDIA.values()].map(m => [m.name, m]));
  const remap = new Map();
  files.forEach(({ file, oldId }) => {
    const hit = byName.get(file.name);
    if (hit) remap.set(oldId, hit.id);
  });
  S.tracks = o.tracks; S.scenes = o.scenes || {}; S.ugp = o.ugp || {}; S.edit = [];
  S.sel = null; S.selTrack = null; S.selMany = []; S.time = 0;
  allClips().forEach(({ c }) => { if (c.mid && remap.has(c.mid)) c.mid = remap.get(c.mid); });
  Object.values(S.scenes).forEach(sc => (sc.tracks || []).forEach(t => t.clips.forEach(c => {
    if (c.mid && remap.has(c.mid)) c.mid = remap.get(c.mid);
  })));
  applySize(); resetHist(); appH(); drawAll(); TL.fit();
}
/** いまの 作品の 中身（ほぞん する 形） */
function docNow() {
  return {
    name: S.name, saveId: S.saveId || null,
    W: S.W, H: S.H, fps: S.fps, bg: S.bg, dur: S.dur, step: S.step, trans: S.trans, cams: S.cams,
    beat: S.beat, master: S.master, tracks: rootTracks(), scenes: S.scenes, ugp: usedUgp()
  };
}

/* ---------- はじまり ---------- */
TL.init();
P.init();
bootProject();
applySize();
showQual();
resetHist();
appH();
drawAll();
TL.setZoom(60, 0);
playUI();
setTool('select');
initExtra({ save: (b, n) => save(b, n), open: k => P.open(k) });
wireCalc();
watchColors();

/* さくひんが あれば はじめの 画面、なければ そのまま はじめる */
(async () => {
  if (!S.docId) S.docId = newId();
  /* ミニSpine から 送られて きた ときは、その 動画で はじめる */
  try {
    const h = await takeHandoff();
    if (h) {
      $('#start').classList.remove('on');
      let t0 = 0;
      if (h.appendTo && await loadDoc(h.appendTo)) {
        // 「この 作品の うしろに 足す」
        await openDoc(h.appendTo);
        t0 = 1;
      } else {
        startNew({ w: h.w & ~1, h: h.h & ~1 }, 30);
        S.name = h.name;
      }
      if (h.files) {
        // いくつも: タイムラインに 順番に ならべる（それぞれの 長さで くり返す）
        importFiles(h.files, made => {
          relink();
          // どれも 0秒から はじまる ように、べつべつの 段に かさねて 置く
          let last = null;
          h.files.forEach((f, i) => {
            const m = made.find(x => x.name === f.name) || made[i];
            const len = h.lens[i] > 0 ? h.lens[i] : (m && m.dur) || 4;
            const c = m && addFromMedia(m, 0, freeLane('video', [{ start: 0, dur: len }]));
            if (c) { c.dur = len; c.start = 0; last = c.id; }
            // 新しい 動画の 1本目 だけ、その 動きの 1周の 長さに する（2本目 から は そのまま）
            if (c && i === 0 && !t0 && m && m.anim && m.anim.total > .05) c.dur = m.anim.total;
          });
          drawAll(); TL.fit(); if (last) TL.reveal(last);
          doneHandoff(); toast((t0 ? '足しました' : 'ミニSpine の 動きを 入れました') + '（' + h.files.length + 'つ・どれも 0秒から）', 2600);
        });
      } else {
        importFiles([h.file], made => {
          relink(); placeAll(made, 0);
          // 1本目: その 動きの 1周の 長さに する
          const m = made && made[0], f = S.sel && findClip(S.sel);
          if (f && m && m.anim && m.anim.total > .05) { f.c.dur = m.anim.total; drawAll(); }
          TL.fit(); doneHandoff(); toast('ミニSpine の 動画を 入れました', 2600);
        });
      }
      return;
    }
  } catch (e) { }
  try {
    /* はじめの 画面は いつも 出す。
       はじめて の 人が デモに たどりつけない と 意味が ない。 */
    await Promise.race([
      listDocs(),
      new Promise(r => setTimeout(() => r([]), 6000))   // 待ちすぎない
    ]);
    await showStart($('#start'), { onOpen: openDoc, onNew: startNew, onDemo: runDemo });
  } catch (e) {
    $('#start').classList.remove('on');                  // 出しかけで 止めない
  }
})();

if (window.__ready) window.__ready();      // 立ち上がった しるし

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => { });
}

/* PC に 保存（新規／保存／別名で保存／作品一覧）。PC の サーバーが ある ときだけ 出る */
initSakuhin({
  docNow, apply: applyDoc, busy, thumb,
  renamed: n => { S.name = n; sizeLabel(); auto.touch(); },
  fresh: () => { S.saveId = null; backToStart(); }
}).then(ok => { if (ok) setUgokuSave(as => skSave(as)); });
