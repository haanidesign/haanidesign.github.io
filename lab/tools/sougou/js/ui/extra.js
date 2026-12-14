/* Lyrica に ある 道具を 足す ところ（色は まねしない）。
   ・さいせいバー: ■ 止める（さいせいを はじめた ところへ もどる）・拍の 点・コマ番号
   ・タイムラインの 下: ズームの つまみ（−／＋）・全体図（見て いる ところの わく）・いまの ようす・⌨ キー一覧
   ・かんたん／くわしく の 切りかえ
   ・スポイト（画面の 色を タップで ひろう）
   ・サムネを 出す（1280×720 の JPG） */
import { S, $, clamp, r2, toast, duration, clipEnd, allClips, findClip } from '../state.js?v=131';
import { bus } from '../bus.js?v=131';
import { beatOn, beatAt } from '../beat.js?v=131';
import { renderFull, renderStage, view } from '../render.js?v=131';
import { pause } from '../play.js?v=131';
import * as TL from './timeline.js?v=131';

let from = null;          // さいせいを はじめた ところ
const PMIN = 3, PMAX = 1200;
const toV = pps => Math.log(pps / PMIN) / Math.log(PMAX / PMIN) * 100;
const toP = v => PMIN * Math.pow(PMAX / PMIN, v / 100);

export function initExtra({ save, open }) {
  /* ---- ■ 止める ---- */
  const remember = () => { if (!S.playing) from = S.time; };
  $('#play').addEventListener('pointerdown', remember, true);
  document.addEventListener('keydown', e => {
    const t = (e.target.tagName || '').toLowerCase();
    if (e.key === ' ' && t !== 'input' && t !== 'textarea' && t !== 'select') remember();
  }, true);
  $('#stop').onclick = () => {
    pause();
    bus.seek(from !== null ? from : 0);
    TL.follow();
  };

  /* ---- ズームの つまみ ---- */
  const z = $('#tlZoom');
  z.min = 0; z.max = 100; z.step = .5; z.value = toV(S.pps);
  slideGuard(z, () => TL.setZoom(toP(+z.value), S.time));
  $('#zmOut').onclick = () => TL.zoomOut();
  $('#zmIn').onclick = () => TL.zoomIn();
  $('#zmFit').onclick = () => TL.fit();

  /* ---- 全体図 ---- */
  const mini = $('#miniCv');
  let dragMini = false;
  const miniGo = e => {
    const r = mini.getBoundingClientRect();
    const T = span();
    const t = clamp((e.clientX - r.left) / r.width, 0, 1) * T;
    const sc = $('#scroll');
    sc.scrollLeft = t * S.pps - sc.clientWidth / 2;
    paintMini(true);
  };
  mini.addEventListener('pointerdown', e => { dragMini = true; mini.setPointerCapture(e.pointerId); miniGo(e); });
  mini.addEventListener('pointermove', e => { if (dragMini) miniGo(e); });
  ['pointerup', 'pointercancel'].forEach(ev => mini.addEventListener(ev, () => { dragMini = false; }));
  $('#scroll').addEventListener('scroll', () => paintMini(true), { passive: true });

  /* ---- ⌨ キー一覧 ---- */
  $('#keysBtn').onclick = () => open('keys');

  /* ---- かんたん／くわしく ---- */
  const bb = $('#basicBtn');
  const setBasic = on => {
    document.body.classList.toggle('basic', on);
    bb.textContent = on ? 'かんたん' : 'くわしく';
    bb.classList.toggle('on', on);
    bb.title = on ? 'いまは かんたん。おすと ぜんぶの 道具を 出す' : 'いまは くわしく。おすと よく つかう 道具だけに する';
    try { localStorage.setItem('sougou-hen.basic', on ? '1' : '0'); } catch (e) { }
  };
  let basic = false;
  try { basic = localStorage.getItem('sougou-hen.basic') === '1'; } catch (e) { }
  setBasic(basic);
  bb.onclick = () => { basic = !basic; setBasic(basic); toast(basic ? 'かんたん：よく つかう 道具だけ' : 'くわしく：ぜんぶの 道具'); };

  /* ---- 毎コマ ---- */
  let last = '';
  const loop = () => {
    transport();
    const sig = sigOf();
    if (sig !== last) { last = sig; paintMini(); status(); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  addEventListener('resize', () => { last = ''; });
}

/* さわった だけでは 動かない つまみ（よこに 8px 動かして はじめて 効く） */
function slideGuard(i, apply) {
  let x0 = 0, y0 = 0, v0 = null, armed = false;
  i.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; v0 = i.value; armed = e.pointerType === 'mouse'; if (armed) apply(); });
  i.addEventListener('pointermove', e => {
    if (armed || v0 === null) return;
    const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
    if (dx >= 8 && dx > dy) { armed = true; apply(); }
  });
  i.addEventListener('input', () => { if (armed) apply(); else i.value = v0; });
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => i.addEventListener(ev, () => { armed = false; v0 = null; }));
}

const span = () => Math.max(duration(), clipEnd(), 1) * 1.04;

function sigOf() {
  const sc = $('#scroll');
  let s = S.pps.toFixed(2) + '|' + (sc ? sc.scrollLeft + '|' + sc.clientWidth : '') + '|' + S.sel + '|' + S.W + 'x' + S.H + '|' + S.fps + '|' + duration();
  for (const t of S.tracks) { s += '/' + t.id + (t.hidden ? 'h' : ''); for (const c of t.clips) s += ',' + c.id + ':' + c.start + ':' + c.dur; }
  return s;
}

/* ---- さいせいバー ---- */
let lastF = -1, lastB = '';
function transport() {
  const f = Math.round(S.time * S.fps);
  if (f !== lastF) {
    lastF = f;
    const n = $('#fno'); if (n) n.textContent = f + 'f';
    const z = $('#tlZoom'); if (z && document.activeElement !== z) z.value = toV(S.pps);
    paintMini(true);
  }
  const box = $('#beatDots');
  if (!box) return;
  if (!beatOn()) { if (lastB !== 'off') { lastB = 'off'; box.hidden = true; } return; }
  const per = S.beat.per || 4;
  const bt = Math.max(0, beatAt(S.time));
  const bar = Math.floor(bt / per) + 1, be = Math.floor(bt % per);
  const key = per + ':' + bar + ':' + be;
  if (key === lastB) return;
  lastB = key;
  box.hidden = false;
  if (box.children.length !== per + 1) {
    box.innerHTML = '';
    for (let k = 0; k < per; k++) box.appendChild(document.createElement('i'));
    box.appendChild(document.createElement('b'));
  }
  [...box.querySelectorAll('i')].forEach((d, k) => { d.className = k === be ? (k === 0 ? 'on one' : 'on') : ''; });
  box.querySelector('b').textContent = bar + ':' + (be + 1);
}

/* ---- 全体図 ---- */
const KCOL = { video: '#8FB8DE', image: '#9CCB9A', audio: '#C9B7E6', text: '#F2A0B8', color: '#E1DD60', jz: '#F2C48A', ugoku: '#A7D7C5', scene: '#D9C9A3' };
let miniQueued = false;
function paintMini(soon) {
  if (soon) { if (miniQueued) return; miniQueued = true; requestAnimationFrame(() => { miniQueued = false; paintMini(); }); return; }
  const cv = $('#miniCv');
  if (!cv || !cv.isConnected) return;
  const r = cv.getBoundingClientRect();
  if (!r.width) return;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (cv.width !== W) cv.width = W;
  if (cv.height !== H) cv.height = H;
  const g = cv.getContext('2d');
  g.clearRect(0, 0, W, H);
  g.fillStyle = '#F1EFE2'; g.fillRect(0, 0, W, H);
  const T = span();
  const tr = S.tracks.filter(t => t.clips.length);
  const rows = Math.max(1, tr.length);
  const rh = (H - 4 * dpr) / rows;
  tr.forEach((t, i) => {
    for (const c of t.clips) {
      const x = c.start / T * W, w = Math.max(2 * dpr, c.dur / T * W);
      g.fillStyle = c.kind === 'color' ? (c.color || KCOL.color) : (KCOL[c.kind] || '#cfcab4');
      g.globalAlpha = t.hidden ? .35 : 1;
      g.fillRect(x, 2 * dpr + i * rh + 1 * dpr, w, Math.max(2 * dpr, rh - 2 * dpr));
      if (c.id === S.sel) { g.globalAlpha = 1; g.strokeStyle = '#1E1C14'; g.lineWidth = 1.5 * dpr; g.strokeRect(x, 2 * dpr + i * rh + 1 * dpr, w, Math.max(2 * dpr, rh - 2 * dpr)); }
    }
  });
  g.globalAlpha = 1;
  // 見て いる ところ
  const sc = $('#scroll');
  if (sc && S.pps > 0) {
    const a = sc.scrollLeft / S.pps / T * W, b = (sc.scrollLeft + sc.clientWidth) / S.pps / T * W;
    g.fillStyle = 'rgba(30,28,20,.08)'; g.fillRect(a, 0, Math.max(3, b - a), H);
    g.strokeStyle = '#1E1C14'; g.lineWidth = 1.5 * dpr;
    g.strokeRect(a + .75 * dpr, .75 * dpr, Math.max(3, b - a - 1.5 * dpr), H - 1.5 * dpr);
  }
  // いま
  const px = S.time / T * W;
  g.fillStyle = '#E8508A'; g.fillRect(px - dpr, 0, 2 * dpr, H);
}

/* ---- いまの ようす ---- */
function status() {
  const s = $('#status');
  if (!s) return;
  const n = allClips().length;
  let t = `${S.W}×${S.H} · ${S.fps}fps · ${r2(duration())}s · ふだ ${n}まい`;
  if (beatOn()) t += ` · ${r2(S.beat.bpm)} BPM`;
  const f = S.sel && findClip(S.sel);
  if (f) {
    const c = f.c;
    const nm = c.kind === 'text' ? (String(c.text && c.text.str || '').split('\n')[0] || 'もじ')
      : c.kind === 'color' ? (c.name === '背景' ? '背景' : 'いろ') + ' ' + String(c.color || '').toUpperCase()
        : (c.name || c.kind);
    t += ` ｜ えらんだ: ${nm}  ${r2(c.start)}s〜${r2(c.start + c.dur)}s`;
  }
  s.textContent = t;
  s.title = t;
}

/* ---- スポイト: つぎに 画面を さわった ところの 色を ひろう ---- */
let dropCb = null;
export function eyedrop(cb) {
  const cv = $('#stageCv');
  if (!cv) return;
  if (dropCb) { cancelDrop(); return; }
  dropCb = cb;
  document.body.classList.add('dropping');
  toast('💧 ひろいたい 色の ところを 画面で タップ（もう一度 💧 で やめる）', 3000);
  cv.addEventListener('pointerdown', pickAt, { capture: true, once: true });
}
function cancelDrop() {
  const cv = $('#stageCv');
  dropCb = null;
  document.body.classList.remove('dropping');
  if (cv) cv.removeEventListener('pointerdown', pickAt, { capture: true });
}
function pickAt(e) {
  e.preventDefault(); e.stopPropagation();
  const cv = e.currentTarget;
  const r = cv.getBoundingClientRect();
  // わくや つまみの 色を ひろわない ように、きれいな 1コマから ひろう
  const px = (e.clientX - r.left - r.width / 2 - view.x) / view.z + S.W / 2;
  const py = (e.clientY - r.top - r.height / 2 - view.y) / view.z + S.H / 2;
  let hex = null;
  try {
    const src = renderFull(S.time);
    const d = src.getContext('2d').getImageData(clamp(Math.round(px), 0, src.width - 1), clamp(Math.round(py), 0, src.height - 1), 1, 1).data;
    hex = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
  } catch (err) { }
  renderStage(S.time);
  const cb = dropCb;
  cancelDrop();
  if (!hex) { toast('色を ひろえなかった'); return; }
  if (cb) cb(hex);
  toast('ひろった ' + hex.toUpperCase());
}

/* ---- サムネ: いまの 絵を 1280×720（たて なら 720×1280）の JPG に ---- */
export function thumbnail(save) {
  const src = renderFull(S.time);
  const tall = S.H > S.W;
  const W = tall ? 720 : 1280, H = tall ? 1280 : 720;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const k = Math.max(W / src.width, H / src.height);      // うめる（はみ出しは 切る）
  const w = src.width * k, h = src.height * k;
  g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
  c.toBlob(bl => {
    if (!bl) { toast('出せなかった'); return; }
    save(bl, (S.name || 'douga') + '_thumb.jpg');
    toast('サムネを 出した（' + W + '×' + H + '）');
    renderStage(S.time);
  }, 'image/jpeg', .92);
}
