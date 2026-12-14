/* せってい。ひろい よこ画面では 右に つけっぱなし、
   せまい ときは 下から 出る 幕に 入る。中身は 同じ もの。 */
import {
  S, $, $$, clamp, r2, tc, toast, duration, clipEnd, allClips, findClip, selected, selectedAll, setMany, newTrack, newClip,
  snap as pushUndo, syncLinked, uid, linkedOf, unlink
} from '../state.js?v=130';
import { MEDIA, paintPoster, paintPeaks, mediaLabel, importFiles, LOG } from '../media.js?v=130';
import { eyedrop, thumbnail } from './extra.js?v=130';
import { storeOk } from '../store.js?v=130';
import { bus } from '../bus.js?v=130';
import { calcNum } from '../calc.js?v=130';
import { haishokuPicker } from '../../../skin/haishoku.js?v=130';
import { autoCompose, autoApply, cutsOf, LAYOUTS, DECOR, BGS, PALETTES, MOODS, CAM_OPTS, UNIT_OPTS, PAT_LIST, DECO_LIST, STEPS, TRANS_OPTS } from '../auto.js?v=130';
import { beatOn, beatSec, stepSec, guessBpm, tapTempo, analyse } from '../beat.js?v=130';
import { ready as jzReady, styles as jzStyles, newJz, durOf as jzDur, clearCache as jzClear, linesOf as jzLines, cutsOf as jzCuts,
  EDIT_GROUPS as JZ_EDIT, partList as jzParts, cutNow as jzCutNow, partPool as jzPool,
  techOf as jzTech, setTech as jzSetTech, setCutCount as jzSetCuts, cutCountOf as jzCutCount, ovOf as jzOv,
  paintPreview as jzPaint, previewSize as jzPrevSize } from '../jz.js?v=130';
import { fontPick } from './fontpick.js?v=130';
import { PAPER_KINDS, PAPER_BLENDS } from '../paper.js?v=130';
import { PATS, DECOS } from '../pattern.js?v=130';
import { koeBody, motteBody } from './koe.js?v=130';
import { listKobo, addUgokuFrom, addUgokuBlank, editUgoku, projOf, runTool, ugCycle, ugPeriod } from '../ugoku.js?v=130';
import { hasKeys, keyAt, anyKeys, toggleKey, keyAll, delKeysHere, clearKeys, nearKey, setEase, keyTimes, EASES as KEASES, KPROPS } from '../keys.js?v=130';
import { FX_IN, FX_OUT, FX_LOOP, EASES, ORDERS, fontList, fontFamily, addFontFile,
  offOf, setOff, clearOff } from '../text.js?v=130';
import {
  addFromMedia, addText, addColor, addLyrics, delSel, dupSel, fitToMedia,
  addTrack, moveTrack, delTrack, renameTrack, saveProject, relink
} from '../edit.js?v=130';

import {
  groupScene, openScene, sceneClips, keysFor, addArg, REP_PROPS, REP_MODES, newRep,
  copyFx, pasteFx, copyReps, pasteReps, hasFx, hasReps, BLENDS
} from '../scene.js?v=130';

const DOCK_Q = '(min-width:980px) and (orientation:landscape)';
export const docked = () => window.matchMedia(DOCK_Q).matches;

let kind = 'auto';
let sheetOn = false;

export function open(k) {
  kind = k || 'auto';
  // 「ふだ」を ひらいた のに 何も えらんで いない ときは、いまの ところの ふだを えらぶ
  if (kind === 'form' && !selected()) {
    const hit = allClips()
      .filter(({ c }) => S.time >= c.start && S.time < c.start + c.dur)
      .pop();
    if (hit) { S.sel = hit.c.id; S.selTrack = hit.t.id; S.selChar = null; bus.tl(); }
  }
  if (docked()) { draw(); return; }
  sheetOn = true;
  $('#sheet').classList.add('on');
  $('#sheetBack').classList.add('on');
  draw();
}
/** 欄を ひらいて、見出しに word が 入って いる ところまで 送る */
export function openAt(k, word) {
  open(k);
  const box = docked() ? $('#propBody') : $('#sheet');
  const g = [...box.querySelectorAll('.pgroup')].find(x => {
    const t = x.querySelector(':scope > .title');
    return t && t.textContent.includes(word);
  });
  if (g) box.scrollTop += g.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
}
export function close() {
  sheetOn = false;
  $('#sheet').classList.remove('on');
  $('#sheetBack').classList.remove('on');
}
export const isOpen = () => docked() || sheetOn;
export function init() {
  $('#sheetBack').addEventListener('click', close);
  window.matchMedia(DOCK_Q).addEventListener('change', () => { close(); draw(); });
}

/* ---------- 書きだし ---------- */
export function draw() {
  const f = selected();
  if (kind === 'auto' && f) kind = 'form';
  if (!docked() && !sheetOn) return;          // 幕が 閉じて いる ときは なにも しない
  const box = docked() ? $('#propBody') : $('#sheet');
  /* 見て いた ところを 欄ごとに おぼえる。
     ちがう 欄を ひらいた ときに 前の 欄の 下の ほうから 出ると「飛んだ」ように 見える ので、
     その 欄の 前の ところ（はじめてなら いちばん 上）に する。同じ 欄の 書きなおしでは 動かさない */
  const was = box.dataset.kind || '';
  if (was) scrollMemo[was] = box.scrollTop;
  const want = was === kind ? box.scrollTop : (scrollMemo[kind] || 0);
  box.dataset.kind = kind;
  box.innerHTML = '';
  if (!docked()) {
    const h = el('div', 'sheet-ttl');
    h.append(chipTtl(titleOf()), el('span', 'spacer'), btn('とじる', 'btn-sm btn-g', close));
    box.appendChild(h);
  } else {
    $('#propTtl').textContent = titleOf();
  }
  box.appendChild(body());
  box.scrollTop = want;
}
const scrollMemo = {};
function titleOf() {
  return ({
    bin: '素材だな', form: 'ふだ', color: 'ふだ', sound: 'ふだ', text: 'もじ', pick: 'えらぶ',
    ugoku: '動く絵', koe: '声・録音', narabe: 'ならべる', haikei: '背景', motte: 'もってくる', lyric: 'うた', beat: 'はやさ', master: 'しあげ', track: 'だん', file: 'さくひん', setting: 'せってい', help: 'つかいかた', keys: 'キーの 一覧'
  })[kind] || 'せってい';
}

/* ---------- 小さい 部品 ---------- */
function el(tag, cls, txt) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (txt !== undefined) d.textContent = txt;
  return d;
}
function chipTtl(t) { const s = el('span', 'title'); s.textContent = t; return s; }
function btn(label, cls, fn) {
  const b = el('button', cls || 'btn-sm');
  b.textContent = label;
  b.addEventListener('click', fn);
  return b;
}
function group(title, nodes) {
  const g = el('div', 'pgroup');
  g.appendChild(chipTtl(title));
  nodes.filter(Boolean).forEach(n => g.appendChild(n));
  return g;
}
function row(label, node, valNode) {
  const r = el('div', 'row');
  if (label !== null) r.appendChild(el('label', null, label));
  r.appendChild(node);
  if (valNode) r.appendChild(valNode);
  return r;
}
/* つまみの まちがい防止（アニメ工房と 同じ 考えかた）

   ・指で さわった だけでは 動かない。よこに 8px 動かして はじめて 効く
   ・はし と 0 には 吸いつく
   ・400ms 長おしすると「きりの いい 数字」だけを 通る
   ・数字の ところを おすと 打ちこめる（もとに もどすのも ここから） */
const NICE = [.01, .02, .05, .1, .2, .25, .5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000];
function niceStep(span) {
  const want = span / 10;
  return NICE.find(v => v >= want) || span;
}
function stopsFor(min, max) {
  const span = max - min;
  if (!(span > 0)) return [];
  const st = niceStep(span);
  const out = [];
  for (let v = Math.ceil(min / st) * st; v <= max + 1e-9; v += st) out.push(+v.toFixed(6));
  [min, max].forEach(q => { if (!out.some(v => Math.abs(v - q) < 1e-9)) out.push(q); });
  if (min < 0 && max > 0 && !out.some(v => Math.abs(v) < 1e-9)) out.push(0);
  if (span >= 180) [-180, -90, 90, 180].forEach(q => {
    if (q >= min && q <= max && !out.some(v => Math.abs(v - q) < 1e-9)) out.push(q);
  });
  return out.sort((a, b) => a - b);
}
let coarseTold = false;
function guardSlide(i, apply) {
  let x0 = 0, y0 = 0, v0 = null, armed = false, coarse = false, holdT = null;
  const PULL_PX = 7;
  const snapNear = () => {
    const min = +i.min, max = +i.max, step = +i.step || .001;
    const stops = coarse ? stopsFor(min, max)
      : [min, max].concat(min < 0 && max > 0 ? [0] : []);
    if (!stops.length) return;
    const w = i.getBoundingClientRect().width || 200;
    const tol = coarse ? Infinity : PULL_PX * ((max - min) / Math.max(1, w));
    const val = +i.value;
    let best = null, bd = Infinity;
    stops.forEach(st => { const d = Math.abs(val - st); if (d < bd) { bd = d; best = st; } });
    if (best === null || bd > tol) return;
    const fixed = +(Math.round(best / step) * step).toFixed(6);
    if (+i.value !== fixed) i.value = fixed;
  };
  i.addEventListener('pointerdown', e => {
    x0 = e.clientX; y0 = e.clientY; v0 = i.value;
    coarse = false; clearTimeout(holdT);
    holdT = setTimeout(() => {
      coarse = true; i.classList.add('coarse');
      if (!coarseTold) { coarseTold = true; toast('きりの いい 数字だけに なります'); }
    }, 400);
    armed = e.pointerType === 'mouse';
    if (armed) apply();
  });
  i.addEventListener('pointermove', e => {
    const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
    if (!coarse && (dx > 10 || dy > 10)) clearTimeout(holdT);
    if (armed || v0 === null) return;
    if (dx >= 8 && dx > dy) { armed = true; apply(); }
  });
  i.addEventListener('input', () => {
    if (armed) { snapNear(); return apply(); }
    i.value = v0;                     // まだ その気が ないので もどす
  });
  const end = () => {
    armed = false; v0 = null; coarse = false;
    clearTimeout(holdT); i.classList.remove('coarse');
  };
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => i.addEventListener(ev, end));
}

function range(label, val, min, max, step, unit, fn) {
  const i = el('input'); i.type = 'range';
  i.min = min; i.max = max; i.step = step; i.value = val;
  const start = val;                   // さわる まえの 数（もどす とき に つかう）
  const v = el('button', 'val dot', r2(val) + (unit || ''));
  v.type = 'button';
  v.title = 'おすと 数を 打ちこめる';
  const show = () => { v.textContent = r2(+i.value) + (unit || ''); };
  guardSlide(i, () => { show(); fn(+i.value, false); });
  i.addEventListener('change', () => { show(); fn(+i.value, true); pushUndo(); });
  // 数字を おす → 打ちこむ。から のまま OK すると さわる まえに もどる
  v.addEventListener('click', () => {
    const a = prompt(`${label}（${min}〜${max}）\n計算も できます（100*2・+30 など）。からのまま OK で さわる まえの ${r2(start)} に もどります`, r2(+i.value));
    if (a === null) return;
    /* 「+30」「*2」の ように 記号から 書くと、いまの 数に たす・かける（「-10」は そのまま -10） */
    const t = a.trim();
    const n = t === '' ? start : (/^[+*/×÷＋＊]/.test(t) ? calcNum(r2(+i.value) + t, unit || '') : calcNum(t, unit || ''));
    if (n === null || !isFinite(n)) { toast('数字か 計算を 入れて（100*2 など）'); return; }
    i.value = clamp(n, +min, +max);
    show(); fn(+i.value, true); pushUndo();
  });
  return row(label, i, v);
}
/* 行の おしりに ↺（その 行だけ もとに もどす） */
function rz(node, reset) {
  const b = el('button', 'btn-sm rz', '↺');
  b.type = 'button'; b.title = 'この 行を もとに もどす';
  b.addEventListener('click', () => { reset(); pushUndo(); live(); draw(); });
  node.appendChild(b);
  return node;
}
/* 行の おしりに ◇（キーフレーム）。おすと いまの 時間に キーを 打つ／ある ときは けす。
   キーの ある 行は 時間を 動かして 値を かえると その 時間に キーが ふえる */
function kf(node, c, props) {
  const lt = S.time - c.start;
  const has = props.some(p => hasKeys(c, p));
  const here = props.some(p => keyAt(c, p, lt));
  const b = el('button', 'btn-sm kfb' + (has ? ' has' : '') + (here ? ' here' : ''), here ? '◆' : '◇');
  b.type = 'button';
  b.title = here ? 'この 時間の キーを けす' : has ? 'この 時間に キーを 打つ' : 'キーを 打つ（時間で 変えられる ように なる）';
  b.addEventListener('click', () => { toggleKey(c, props); pushUndo(); live(); draw(); });
  node.appendChild(b);
  if (has) node.classList.add('keyed');
  return node;
}
function pick(label, opts, val, fn) {
  const s = el('select');
  opts.forEach(([v, l]) => { const o = el('option', null, l); o.value = v; s.appendChild(o); });
  s.value = String(val);
  s.addEventListener('change', () => { fn(s.value); pushUndo(); });
  return row(label, s);
}
/* 色を えらぶ ところ。
   ・ふつうの 色えらび
   ・カラーコード（#ff8800 / ff8800 / #f80）を 打って 決める
   ・★ で お気に入りに 入れる（もう 入って いる 色なら はずす）
   お気に入りは この ブラウザに のこり、どの 色の 欄からも 使える */
const FAV_KEY = 'douga.favColors';
const favColors = () => { try { const a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const saveFav = a => { try { localStorage.setItem(FAV_KEY, JSON.stringify(a.slice(0, 16))); } catch (e) { } };
function hexOf(t) {
  let v = String(t || '').trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) v = v.split('').map(c => c + c).join('');
  return /^[0-9a-f]{6}$/.test(v) ? '#' + v : null;
}
function color(label, val, fn) {
  const box = el('div', 'colbox');
  const top = el('div', 'colrow');
  const i = el('input'); i.type = 'color'; i.value = hexOf(val) || '#000000';
  const code = el('input', 'colcode'); code.type = 'text'; code.value = i.value;
  code.maxLength = 7; code.spellcheck = false; code.autocapitalize = 'off';
  code.setAttribute('inputmode', 'text'); code.placeholder = '#ff8800';
  const star = el('button', 'btn-sm colstar'); star.type = 'button';
  const drop = el('button', 'btn-sm coldrop', '💧'); drop.type = 'button';
  drop.title = 'スポイト: 画面の 色を タップで ひろう';
  drop.addEventListener('click', () => eyedrop(hex => set(hex, true)));
  const favs = el('div', 'colfavs');
  const set = (v, done, typing) => {
    i.value = v; code.classList.remove('bad');
    if (!typing) code.value = v;          // 打って いる とちゅうは 文字を 書きかえない
    fn(v); if (done) pushUndo();
    paintFav();
  };
  function paintFav() {
    const list = favColors(), cur = (i.value || '').toLowerCase();
    star.textContent = list.includes(cur) ? '★' : '☆';
    star.title = list.includes(cur) ? 'お気に入りから はずす' : 'お気に入りに 入れる';
    favs.innerHTML = '';
    list.forEach(c => {
      const b = el('button', 'colfav' + (c === cur ? ' on' : '')); b.type = 'button';
      b.style.background = c; b.title = c;
      b.addEventListener('click', () => set(c, true));
      favs.appendChild(b);
    });
    favs.style.display = list.length ? '' : 'none';
  }
  i.addEventListener('input', () => { code.value = i.value; code.classList.remove('bad'); fn(i.value); paintFav(); });
  i.addEventListener('change', pushUndo);
  const fromCode = done => {
    const v = hexOf(code.value);
    if (!v) { code.classList.add('bad'); return; }
    set(v, done);
  };
  /* 打って いる あいだは 6けた そろった ときだけ 色を 変える。
     消して いる とちゅうの 3けた（#101 など）で 色が とんだり、
     文字が 書きかわったり しない ように。赤わくも 決めた ときだけ */
  code.addEventListener('input', () => {
    code.classList.remove('bad');
    const raw = code.value.trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{6}$/.test(raw)) set('#' + raw.toLowerCase(), false, true);
  });
  code.addEventListener('change', () => fromCode(true));
  code.addEventListener('keydown', e => { if (e.key === 'Enter') { code.blur(); } });
  star.addEventListener('click', () => {
    const cur = (i.value || '').toLowerCase();
    let list = favColors();
    if (list.includes(cur)) { list = list.filter(c => c !== cur); toast('お気に入りから はずした'); }
    else { list = [cur, ...list].slice(0, 16); toast('お気に入りに 入れた'); }
    saveFav(list);
    document.querySelectorAll('.colbox').forEach(b => b._paint && b._paint());
  });
  box._paint = paintFav;
  top.appendChild(i); top.appendChild(code); top.appendChild(drop); top.appendChild(star);
  box.appendChild(top); box.appendChild(favs);
  paintFav();
  return row(label, box);
}
function num(label, val, step, fn) {
  const i = el('input'); i.type = 'number'; i.step = step; i.value = r2(val);
  i.addEventListener('change', () => { fn(+i.value); pushUndo(); });
  return row(label, i);
}
function grid(label, items) {
  const r = el('div', 'row');
  if (label !== null) r.appendChild(el('label', null, label));
  const g = el('div', 'grid');
  items.forEach(n => g.appendChild(n));
  r.appendChild(g);
  return r;
}
const live = () => { bus.stage(); bus.tl(); };

/* ---------- 中身 ---------- */
function body() {
  const f = selected();
  switch (kind) {
    case 'bin': return binBody();
    case 'ugoku': return ugokuBody();
    case 'track': return trackBody();
    case 'file': return fileBody();
    case 'setting': return settingBody();
    case 'help': return helpBody();
    case 'keys': return keysBody();
    case 'pick': return pickBody();
    case 'lyric': return lyricBody();
    case 'beat': return beatBody();
    case 'master': return masterBody();
    case 'koe': return koeBody();
    case 'narabe': return narabeBody();
    case 'haikei': return haikeiBody();
    case 'motte': return motteBody();
    default: return f ? clipBody(f.c) : noSel();
  }
}
function noSel() {
  const w = el('div');
  w.appendChild(el('div', 'empty', 'タイムラインの ふだを さわると\nここに 設定が 出ます'));
  const list = clipPicker();
  if (list) w.appendChild(list);
  w.appendChild(settingBody());
  return w;
}

/** ふだが さわれない ときの ための 一覧。ここから えらんでも 設定が 出る */
function clipPicker() {
  const all = allClips();
  if (!all.length) return null;
  const items = [];
  S.tracks.forEach(t => {
    if (!t.clips.length) return;
    const cs = t.clips.slice().sort((a, b) => a.start - b.start);
    const ttl = el('div', 'hint');
    const tb = el('b'); tb.textContent = t.name;   // 名前は そのまま 出す（タグに しない）
    ttl.appendChild(tb);
    items.push(ttl);
    const g = el('div', 'grid');
    cs.slice(0, 60).forEach(c => {
      const label = c.kind === 'text' ? (String(c.text && c.text.str || '').split('\n')[0] || 'もじ')
        : c.kind === 'color' ? 'いろ' : (c.name || '素材');
      g.appendChild(btn(r2(c.start) + 's ' + label, 'btn-sm' + (S.sel === c.id ? ' on' : ''), () => {
        S.sel = c.id; S.selTrack = t.id; S.selChar = null;
        kind = 'form';
        bus.all();
      }));
    });
    if (cs.length > 60) items.push(el('div', 'hint', `…ほかに ${cs.length - 60}まい`));
    items.push(g);
  });
  return group('ふだを えらぶ', [
    hint('ここから えらんでも おなじ 設定が 出ます。<br>タイムラインで さわれない ときに どうぞ。'),
    ...items
  ]);
}

/* --- 素材だな --- */
let binTab = 'all';
/* 素材の棚（手元の サーバー）が 動いて いる ときだけ「棚から」を 出す */
let tanaOk = false;
if (window.HaaniTana) window.HaaniTana.ready().then(ok => { tanaOk = ok; if (ok && kind === 'bin' && isOpen()) draw(); });

/* 素材の 試し聞き（もう一度 おすと 止まる） */
let listening = null, listenEl = null;
function listen(m) {
  if (listenEl) { listenEl.pause(); URL.revokeObjectURL(listenEl.src); listenEl = null; }
  if (listening === m.id) { listening = null; draw(); return; }
  listening = m.id;
  listenEl = new Audio(URL.createObjectURL(m.file));
  listenEl.onended = () => { listening = null; draw(); };
  listenEl.play().catch(() => { listening = null; toast('鳴らせなかった'); draw(); });
  draw();
}
function binBody() {
  const w = el('div');
  w.appendChild(group('とりこむ', [
    grid(null, [
      btn('📥 ファイルを えらぶ', 'btn-y', () => $('#file').click()),
      btn('🎨 いろの ふだ', 'btn-sm', () => { addColor(S.time); if (!docked()) close(); else { kind = 'form'; draw(); } }),
      btn('🔗 つなぎ直す', 'btn-sm', relink)
    ].concat(tanaOk ? [btn('🗄 棚から', 'btn-sm', async () => {
      const files = await window.HaaniTana.pick({ multiple: true });
      if (files.length) bus.drop(null, S.time, null, files);
    })] : [])),
    grid('見るもの', [
      ['all', 'ぜんぶ'], ['visual', '絵'], ['audio', '音']
    ].map(([k, l]) => btn(l, 'btn-sm' + (binTab === k ? ' on' : ''), () => { binTab = k; draw(); }))),
    hint('動画・画像・音を そのまま この画面に おとしても 入る。')
  ]));

  const list = el('div', 'binlist');
  const items = [...MEDIA.values()].filter(m =>
    binTab === 'all' ? true : binTab === 'audio' ? m.kind === 'audio' : m.kind !== 'audio');
  if (!items.length) list.appendChild(el('div', 'empty', 'まだ なにも ない'));
  items.forEach(m => {
    const d = el('div', 'mitem');
    d.draggable = true;
    d.addEventListener('dragstart', e => e.dataTransfer.setData('text/mid', m.id));
    if (m.kind === 'audio' || !m.poster) {
      d.appendChild(el('div', 'ic', { video: '🎞', image: '🖼', audio: '🎵' }[m.kind]));
    } else {
      const cv = el('canvas'); cv.width = 168; cv.height = 96;
      d.appendChild(cv); paintPoster(cv, m, false);
    }
    const nm = el('div', 'nm', m.name); nm.title = m.name;
    d.appendChild(nm);
    let state = '';
    if (m.broken) state = ' ⚠ 鳴らせない';
    else if (m.kind !== 'image' && m.elOk === false) state = ' … 読みなおし中';
    if (m.kind === 'audio' && m.peaks) {
      const wv = el('canvas', 'mwave'); wv.width = 168; wv.height = 34;
      d.appendChild(wv); paintPeaks(wv, m, 0, 168 / Math.max(.01, m.dur));
    }
    const ext = (m.name.match(/\.([a-z0-9]+)$/i) || [, ''])[1].toUpperCase();
    const size = m.file && m.file.size ? (m.file.size >= 1048576 ? r2(m.file.size / 1048576) + 'MB' : Math.round(m.file.size / 1024) + 'KB') : '';
    const wh = m.kind === 'video' && m.w ? m.w + '×' + m.h : '';
    const info = [mediaLabel(m), wh, ext, size].filter(Boolean).join(' · ');
    const sub = el('div', 'sub dot', info + (m.bpm ? ' · ' + m.bpm + 'BPM' : '') + state);
    if (m.broken) sub.style.color = '#b0446a';
    d.appendChild(sub);
    d.appendChild(btn('＋ おく', 'btn-sm btn-y', () => { addFromMedia(m, S.time); if (!docked()) close(); }));
    const ops = el('div', 'grid');
    ops.style.marginTop = '.15rem';
    ops.appendChild(btn('✏', 'btn-sm', () => {
      const v = prompt('名前を かえる', m.name);
      if (v && v.trim()) { m.name = v.trim(); bus.all(); draw(); }
    }));
    ops.appendChild(btn('⇄', 'btn-sm', () => { bus.replaceMedia(m.id); }));
    if (m.kind === 'audio' && m.file) {
      const lb = btn(listening === m.id ? '■' : '▶', 'btn-sm' + (listening === m.id ? ' on' : ''), () => listen(m));
      lb.title = listening === m.id ? '試し聞きを 止める' : '試し聞き';
      ops.appendChild(lb);
    }
    if (m.kind === 'audio' && m.bpm) {
      ops.appendChild(Object.assign(btn('🥁', 'btn-sm', () => {
        S.beat.bpm = m.bpm; S.beat.offset = m.offset || 0; S.beat.on = true;
        pushUndo(); bus.all(); draw(); toast(m.name + ' の BPM ' + m.bpm + ' に した');
      }), { title: 'この 曲の BPM（' + m.bpm + '）を 作品の はやさに する' }));
    }
    ops.appendChild(btn('⤓', 'btn-sm', () => {
      if (!m.file) { toast('元の ファイルが ない'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(m.file); a.download = m.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }));
    ops.appendChild(btn('🗑', 'btn-sm btn-p', () => {
      const used = allClips().some(({ c }) => c.mid === m.id);
      if (used && !confirm('タイムラインでも つかって います。けしますか？')) return;
      MEDIA.delete(m.id); bus.all(); draw();
    }));
    d.appendChild(ops);
    list.appendChild(d);
  });
  w.appendChild(group('素材', [list]));
  return w;
}

function hint(t) { const h = el('div', 'hint'); h.innerHTML = t; return h; }
const nameOf = (list, key) => { const f = list.find(x => x[0] === key); return f ? f[1] : (key || 'なし'); };

/* --- ふだ --- */
/* つながり（前後に ばらした 文字PV など）の 行。つながって いない 文字PV には つなぎ直す ボタンを 出す */
function linkGroup(c) {
  const n = linkedOf(c).length;
  if (n) {
    return group('つながり', [
      hint(`この ふだは ほか <b>${n}まい</b>と つながって います。<br>` +
        'いち・ながさ・切る ところが いつも そろいます。'),
      grid(null, [
        btn('⛓ つながりを 切る', 'btn-sm btn-p', () => {
          const k = unlink(c);
          pushUndo(); bus.all();
          toast(`${k + 1}まいの つながりを 切った`);
        })
      ])
    ]);
  }
  if (c.kind !== 'jz' || !c.jz) return null;
  /* ほかの 段に「同じ たね・同じ 出どころ」の 文字PV が ある なら つなぎ直せる */
  const tr = S.tracks.find(t => t.clips.includes(c));
  const cand = allClips().map(x => x.c).filter(x =>
    x !== c && x.kind === 'jz' && x.jz && !x.link &&
    x.jz.seed === c.jz.seed && Math.abs((x.jz.off || 0) - (c.jz.off || 0)) < .01 &&
    !(tr && tr.clips.includes(x)));
  if (!cand.length) return null;
  return group('つながり', [
    hint(`ほかの 段に 同じ 文字PV が <b>${cand.length}まい</b> あります。<br>` +
      'つなぐと いち・ながさ・切る ところが そろいます。'),
    grid(null, [
      btn('⛓ 上下の 文字PV と つなぐ', 'btn-sm', () => {
        const link = 'lk' + uid();
        c.link = link; cand.forEach(x => { x.link = link; });
        pushUndo(); bus.all();
        toast(`${cand.length + 1}まいを つないだ`);
      }),
      btn('⛓ ぜんぶ つなぐ', 'btn-sm btn-y', () => {
        // 段ごと そろって いる ときの まとめ直し。たね＋出どころ が 同じ ものを 組に する
        const map = new Map();
        allClips().map(x => x.c).filter(x => x.kind === 'jz' && x.jz && !x.link)
          .forEach(x => {
            const k = x.jz.seed + '@' + r2(x.jz.off || 0);
            (map.get(k) || map.set(k, []).get(k)).push(x);
          });
        let g = 0;
        map.forEach(list => {
          if (list.length < 2) return;
          const link = 'lk' + uid();
          list.forEach(x => { x.link = link; });
          g++;
        });
        pushUndo(); bus.all();
        toast(g ? `${g}組 つないだ` : 'つなげる ものが なかった', 3000);
      })
    ])
  ]);
}

function clipBody(c) {
  const w = el('div');
  const m = c.mid ? MEDIA.get(c.mid) : null;

  w.appendChild(group('いつ', [
    num('はじまり', c.start, .05, v => { c.start = Math.max(0, v); syncLinked(c); bus.all(); }),
    num('ながさ', c.dur, .05, v => { c.dur = Math.max(1 / S.fps, v); syncLinked(c); bus.all(); }),
    range('入り', c.fin, 0, 3, .05, 's', v => { c.fin = v; live(); }),
    range('出', c.fout, 0, 3, .05, 's', v => { c.fout = v; live(); }),
    (c.kind === 'video' || c.kind === 'audio')
      ? range('はやさ', c.speed, .25, 4, .05, 'x', v => {
        c.speed = v;
        if (m) c.dur = Math.min(c.dur, (m.dur - c.inp) / v);
        live();
      }) : null,
    grid(null, [
      btn('✂ ここで 切る', 'btn-sm btn-y', () => bus.split()),
      btn('⧉ ふやす', 'btn-sm', dupSel),
      btn('⇤ 頭出し', 'btn-sm', () => { c.start = S.time; syncLinked(c); pushUndo(); bus.all(); }),
      btn('🗑 けす', 'btn-sm btn-p', () => { delSel(); if (!docked()) close(); }),
      c.kind !== 'audio' ? btn('▣ シーンに まとめる', 'btn-sm', groupScene) : null
    ].filter(Boolean))
  ]));

  if (c.kind === 'scene') w.appendChild(sceneGroup(c));
  if (c.kind === 'ugoku') w.appendChild(ugokuGroup(c));

  if (m && (m.kind === 'video' || m.kind === 'image') && m.w > 0) {
    w.appendChild(group('作品の 大きさ', [
      hint(`この 素材は <b>${m.w}×${m.h}</b>。いまの 作品は ${S.W}×${S.H}。`),
      grid(null, [btn('この 素材の 大きさに する', 'btn-sm', () => { fitToMedia(m); draw(); })])
    ]));
  }

  { const g = linkGroup(c); if (g) w.appendChild(g); }

  if (c.kind !== 'audio') {
    {
      const XF = (k, d) => (c[k] === undefined ? d : c[k]);
      const lk = c.sxLink !== false;
      const nb = c.kind !== 'text';      // 文字は 字くばりに ななめ・反転が ある
      w.appendChild(group('かたち', [
        kf(rz(range('よこ', c.x, -S.W, S.W, 1, '', v => { c.x = v; live(); }), () => { c.x = 0; }), c, ['x']),
        kf(rz(range('たて', c.y, -S.H, S.H, 1, '', v => { c.y = v; live(); }), () => { c.y = 0; }), c, ['y']),
        kf(rz(range('おく', XF('z', 0), -800, 600, 5, '', v => { c.z = v; live(); }), () => { c.z = 0; }), c, ['z']),
        kf(rz(range('大きさ', c.scale, .05, 4, .01, 'x', v => { c.scale = v; live(); }), () => { c.scale = 1; }), c, ['scale']),
        kf(rz(range('のび よこ', XF('sx', 1), .05, 4, .01, 'x', (v, done) => {
          if (lk) c.sy = clamp(XF('sy', 1) * v / XF('sx', 1), .05, 4);
          c.sx = v; live(); if (done && lk) draw();
        }), () => { c.sx = 1; if (lk) c.sy = 1; }), c, lk ? ['sx', 'sy'] : ['sx']),
        kf(rz(range('のび たて', XF('sy', 1), .05, 4, .01, 'x', (v, done) => {
          if (lk) c.sx = clamp(XF('sx', 1) * v / XF('sy', 1), .05, 4);
          c.sy = v; live(); if (done && lk) draw();
        }), () => { c.sy = 1; if (lk) c.sx = 1; }), c, lk ? ['sx', 'sy'] : ['sy']),
        grid('のびの つなぎ', [btn(lk ? '🔗 よこ たて いっしょ' : '✂ よこ たて べつべつ', 'btn-sm' + (lk ? ' on' : ''),
          () => { c.sxLink = !lk; draw(); })]),
        kf(rz(range('かたむき', c.rot, -180, 180, 1, '°', v => { c.rot = v; live(); }), () => { c.rot = 0; }), c, ['rot']),
        kf(rz(range('たて回転', XF('rx', 0), -180, 180, 1, '°', v => { c.rx = v; live(); }), () => { c.rx = 0; }), c, ['rx']),
        kf(rz(range('よこ回転', XF('ry', 0), -180, 180, 1, '°', v => { c.ry = v; live(); }), () => { c.ry = 0; }), c, ['ry']),
        nb ? kf(rz(range('ななめ よこ', XF('skx', 0), -60, 60, 1, '°', v => { c.skx = v; live(); }), () => { c.skx = 0; }), c, ['skx']) : null,
        nb ? kf(rz(range('ななめ たて', XF('sky', 0), -60, 60, 1, '°', v => { c.sky = v; live(); }), () => { c.sky = 0; }), c, ['sky']) : null,
        nb ? grid('反転', [
          btn('⇋ よこ', 'btn-sm' + (c.flipH ? ' on' : ''), () => { c.flipH = !c.flipH; pushUndo(); live(); draw(); }),
          btn('⇵ たて', 'btn-sm' + (c.flipV ? ' on' : ''), () => { c.flipV = !c.flipV; pushUndo(); live(); draw(); })
        ]) : null,
        kf(rz(range('すけ', c.opacity, 0, 1, .01, '', v => { c.opacity = v; live(); }), () => { c.opacity = 1; }), c, ['opacity']),
        c.kind !== 'text'
          ? pick('おさめ方', [['contain', 'ぜんぶ 入れる'], ['cover', '画面を うめる'], ['fill', 'ひきのばす']],
            c.fit, v => { c.fit = v; live(); }) : null,
        pick('出かた', [['none', 'そのまま'], ['fade', 'じわっ'], ['up', '下から'],
        ['zoom', 'ズーム'], ['kenburns', 'ゆっくり寄る']], c.anim, v => { c.anim = v; live(); }),
      c.kind !== 'text'
        ? range('うごきの あと', c.mblur || 0, 0, 1, .05, '', v => { c.mblur = v; live(); })
        : null,
        grid('まん中へ', [
          btn('↔ よこ', 'btn-sm', () => { c.x = 0; pushUndo(); live(); }),
          btn('↕ たて', 'btn-sm', () => { c.y = 0; pushUndo(); live(); }),
          btn('⤢ 画面いっぱい', 'btn-sm', () => { c.x = c.y = 0; c.scale = 1; c.fit = 'cover'; pushUndo(); live(); })
        ]),
        grid('ぜんぶ', [btn('↺ 形を ぜんぶ もどす', 'btn-sm btn-p', () => {
          c.x = c.y = 0; c.scale = 1; c.rot = 0; c.opacity = 1;
          clearKeys(c);
          ['sx', 'sy', 'rx', 'ry', 'z', 'skx', 'sky', 'flipH', 'flipV', 'sxLink'].forEach(k => { delete c[k]; });
          pushUndo(); live(); draw();
        })])
      ]));
      w.appendChild(keyGroup(c, nb));
    }
  }

  if (c.kind === 'text') {
    const T = c.text;
    const ta = el('textarea'); ta.rows = 3; ta.value = T.str;
    ta.addEventListener('input', () => { T.str = ta.value; live(); });
    ta.addEventListener('change', pushUndo);

    w.appendChild(group('もじ', [
      row(null, ta),
      range('大きさ', T.size, 12, 320, 1, 'px', v => { T.size = v; live(); }),
      row('書たい', fontPick({ list: fontList(), get: () => T.font || 'rounded', fam: fontFamily,
        set: v => { T.font = v; live(); pushUndo(); bus.all(); } })),
      grid('しくみ', [
        btn(T.vertical ? 'たて書き' : 'よこ書き', 'btn-sm' + (T.vertical ? ' on' : ''),
          () => { T.vertical = !T.vertical; pushUndo(); live(); draw(); }),
        btn('＋ 書たいを 入れる', 'btn-sm', () => $('#fileFont').click())
      ]),
      T.vertical ? null : pick('よせ', [['center', 'まんなか'], ['left', 'ひだり'], ['right', 'みぎ']], T.align, v => { T.align = v; live(); }),
      pick('ふとさ', [['400', 'ほそい'], ['700', 'ふつう'], ['800', 'ふとい']], T.weight, v => { T.weight = +v; live(); })
    ]));

    w.appendChild(group('字くばり', [
      rz(range('文字づめ', T.tsume || 0, 0, 1, .05, '', v => { T.tsume = v; live(); }), () => { T.tsume = 0; }),
      rz(range('字あき', T.tracking || 0, -.3, 1, .01, 'em', v => { T.tracking = v; live(); }), () => { T.tracking = 0; }),
      rz(range('行あき', T.lineGap || 1.32, .9, 2.4, .02, '', v => { T.lineGap = v; live(); }), () => { T.lineGap = 1.32; }),
      T.vertical ? null : rz(range('カーブ', T.curve || 0, -100, 100, 1, '', v => { T.curve = v; live(); }), () => { T.curve = 0; }),
      rz(range('かたむき よこ', T.skewH || 0, -45, 45, 1, '°', v => { T.skewH = v; live(); }), () => { T.skewH = 0; }),
      rz(range('かたむき たて', T.skewV || 0, -45, 45, 1, '°', v => { T.skewV = v; live(); }), () => { T.skewV = 0; }),
      grid('反転', [
        btn('よこ', 'btn-sm' + (T.flipH ? ' on' : ''), () => { T.flipH = !T.flipH; pushUndo(); live(); draw(); }),
        btn('たて', 'btn-sm' + (T.flipV ? ' on' : ''), () => { T.flipV = !T.flipV; pushUndo(); live(); draw(); })
      ])
    ]));

    w.appendChild(group('いろ と かざり', [
      grid('配色', [btn(hsOpen ? 'とじる' : '見本から えらぶ', 'btn-sm' + (hsOpen ? ' on' : ''), () => { hsOpen = !hsOpen; draw(); })]),
      hsOpen ? haishokuPicker(p => {
        T.color = p.text; T.stroke = p.stroke; T.color2 = p.acc[1];
        T.glowColor = p.acc[1]; T.shadowColor = p.bg[0]; T.bgColor = p.bg[1];
        if (!T.sw) T.sw = 8;
        pushUndo(); live(); draw();
      }) : null,
      color('いろ', T.color, v => { T.color = v; live(); }),
      grid('グラデ', [
        btn(T.grad ? 'あり' : 'なし', 'btn-sm' + (T.grad ? ' on' : ''),
          () => { T.grad = !T.grad; pushUndo(); live(); draw(); })
      ]),
      T.grad ? color('もう ひとつ', T.color2 || '#E1DD60', v => { T.color2 = v; live(); }) : null,
      T.grad ? range('むき', T.gradDir === undefined ? 90 : T.gradDir, -180, 180, 5, '°', v => { T.gradDir = v; live(); }) : null,
      color('ふち色', T.stroke, v => { T.stroke = v; live(); }),
      range('ふち', T.sw, 0, 36, 1, 'px', v => { T.sw = v; live(); }),
      grid('かげ', [
        btn(T.shadowOn ? 'あり' : 'なし', 'btn-sm' + (T.shadowOn ? ' on' : ''),
          () => { T.shadowOn = !T.shadowOn; pushUndo(); live(); draw(); })
      ]),
      T.shadowOn ? color('かげの 色', T.shadowColor || '#1E1C14', v => { T.shadowColor = v; live(); }) : null,
      T.shadowOn ? range('かげ よこ', T.shadowX === undefined ? 6 : T.shadowX, -60, 60, 1, 'px', v => { T.shadowX = v; live(); }) : null,
      T.shadowOn ? range('かげ たて', T.shadowY === undefined ? 8 : T.shadowY, -60, 60, 1, 'px', v => { T.shadowY = v; live(); }) : null,
      T.shadowOn ? range('かげ ぼかし', T.shadowBlur || 0, 0, 60, 1, 'px', v => { T.shadowBlur = v; live(); }) : null,
      grid('ひかり', [
        btn(T.glowOn ? 'あり' : 'なし', 'btn-sm' + (T.glowOn ? ' on' : ''),
          () => { T.glowOn = !T.glowOn; pushUndo(); live(); draw(); })
      ]),
      T.glowOn ? color('ひかりの 色', T.glowColor || '#E1DD60', v => { T.glowColor = v; live(); }) : null,
      T.glowOn ? range('ひかりの 強さ', T.glowSize || 18, 0, 80, 1, 'px', v => { T.glowSize = v; live(); }) : null,
      grid('ふだ地', [
        btn(T.bgOn ? 'あり' : 'なし', 'btn-sm' + (T.bgOn ? ' on' : ''), () => { T.bgOn = !T.bgOn; pushUndo(); live(); draw(); })
      ]),
      T.bgOn ? color('ふだ地の色', T.bgColor, v => { T.bgColor = v; live(); }) : null
    ]));

    w.appendChild(charGroup(T));

    const beatUnits = [['0', '秒で きめる'], ['0.25', '16ぶん'], ['0.5', '8ぶん'],
    ['1', '1拍'], ['2', '2拍'], ['4', '1小節']];
    w.appendChild(group('もじの うごき', [
      pick('出かた', FX_IN, T.fxIn || 'none', v => { T.fxIn = v; live(); }),
      pick('出る 尺', beatUnits, String(T.inBeat || 0), v => { T.inBeat = +v; live(); draw(); }),
      +(T.inBeat || 0) === 0
        ? range('出る ま', T.inDur === undefined ? .45 : T.inDur, .05, 2, .05, 's', v => { T.inDur = v; live(); })
        : null,
      pick('消えかた', FX_OUT, T.fxOut || 'none', v => { T.fxOut = v; live(); }),
      pick('消える 尺', beatUnits, String(T.outBeat || 0), v => { T.outBeat = +v; live(); draw(); }),
      +(T.outBeat || 0) === 0
        ? range('消える ま', T.outDur === undefined ? .3 : T.outDur, .05, 2, .05, 's', v => { T.outDur = v; live(); })
        : null,
      pick('ずっと', FX_LOOP, T.fxLoop || 'none', v => { T.fxLoop = v; live(); }),
      range('つよさ', T.loopAmt === undefined ? 1 : T.loopAmt, 0, 3, .05, 'x', v => { T.loopAmt = v; live(); })
    ]));

    w.appendChild(group('出る 順番', [
      pick('どの まとまりで', [['char', '1文字ずつ'], ['word', 'ことばごと'], ['line', '行ごと'], ['all', 'まとめて']],
        T.unit || 'char', v => { T.unit = v; live(); }),
      pick('じゅんばん', ORDERS, T.order || 'fwd', v => { T.order = v; live(); }),
      range('ずらし', T.stagger === undefined ? .04 : T.stagger, 0, .4, .01, 's', v => { T.stagger = v; live(); }),
      pick('うごきかた', EASES, T.ease || 'auto', v => { T.ease = v; live(); }),
      range('きょり', T.dist || 0, 0, 1200, 10, 'px', v => { T.dist = v; live(); }),
      (T.dist || 0) > 0 ? range('むき', T.angle === undefined ? 90 : T.angle, -180, 180, 5, '°', v => { T.angle = v; live(); }) : null,
      range('うごきの あと', T.mblur || 0, 0, 1, .05, '', v => { T.mblur = v; live(); }),
      beatOn()
        ? hint(`「ずっと」の うごきと 拍の 尺は BPM ${r2(S.beat.bpm)} に のって います。`)
        : hint('BPM を きめると、尺を 拍で きめられます。<br>ひだりの 🥁 はやさ から。'),
      grid('きまり', [
        ['うたの 字幕', { fxIn: 'up', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .03, inBeat: 0, inDur: .35, outDur: .25, ease: 'out', dist: 0 }],
        ['拍で はずむ', { fxIn: 'pop', fxOut: 'fade', fxLoop: 'bounce', unit: 'char', order: 'fwd', stagger: .04, loopAmt: 1, inBeat: .5, ease: 'auto' }],
        ['どんと 出す', { fxIn: 'zoomout', fxOut: 'zoomin', fxLoop: 'zoombeat', unit: 'all', stagger: 0, inBeat: .25, ease: 'back' }],
        ['タイプ', { fxIn: 'type', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .07 }],
        ['ちらばる', { fxIn: 'scatter', fxOut: 'scatter', fxLoop: 'none', unit: 'char', order: 'random', stagger: .02, inBeat: 1 }],
        ['ゆらゆら', { fxIn: 'fade', fxOut: 'fade', fxLoop: 'wave', unit: 'char', order: 'fwd', stagger: .03, loopAmt: 1 }],
        ['まん中から', { fxIn: 'slide', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'center', stagger: .03, dist: 300, angle: 90, ease: 'out' }],
        ['よこに ながれる', { fxIn: 'slide', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .025, dist: 500, angle: 0, ease: 'out' }]
      ].map(([n, pr]) => btn(n, 'btn-sm', () => { Object.assign(T, pr); pushUndo(); live(); draw(); })))
    ]));
  }

  if (c.kind === 'color') {
    w.appendChild(group('いろ', [
      color('いろ', c.color, v => { c.color = v; live(); }),
      grid('グラデ', [
        btn(c.grad ? 'あり' : 'なし', 'btn-sm' + (c.grad ? ' on' : ''),
          () => { c.grad = !c.grad; pushUndo(); live(); draw(); })
      ]),
      c.grad ? color('もう ひとつ', c.color2 || '#F2A0B8', v => { c.color2 = v; live(); }) : null,
      c.grad ? range('むき', c.gradDir || 0, -180, 180, 5, '°', v => { c.gradDir = v; live(); }) : null,
      grid(null, [btn('🎨 がら・かざりを えらぶ', 'btn-sm', () => open('haikei'))])
    ]));
  }

  if (c.kind === 'ugoku' || c.kind === 'image' || c.kind === 'video') {
    const E = () => c.edge || (c.edge = { color: '#FFFEF7', w: 0 });
    w.appendChild(group('ふち', [
      rz(range('ふちの 太さ', c.edge ? c.edge.w : 0, 0, 40, .5, 'px', v => { E().w = v; live(); }),
        () => { E().w = 0; }),
      color('ふちの 色', c.edge ? c.edge.color : '#FFFEF7', v => { E().color = v; live(); }),
      hint('絵の まわりに ふちを つけます。すきとおった 所の ある 絵（動く絵・切りぬいた PNG）で 使えます')
    ]));
  }

  if (c.kind !== 'audio') {
    w.appendChild(fxGroup(c));
    w.appendChild(repGroup(c));
  }

  if ((c.kind === 'video' || c.kind === 'image' || c.kind === 'scene') && !c.fxOff) {
    const F = c.fx;
    w.appendChild(group('いろ', [
      range('あかるさ', F.br, 0, 300, 1, '%', v => { F.br = v; live(); }),
      range('こさ', F.ct, 0, 300, 1, '%', v => { F.ct = v; live(); }),
      range('あざやか', F.sa, 0, 300, 1, '%', v => { F.sa = v; live(); }),
      range('ぼかし', F.bl, 0, 40, .5, 'px', v => { F.bl = v; live(); }),
      range('色まわし', F.hue, -180, 180, 1, '°', v => { F.hue = v; live(); }),
      range('セピア', F.sepia, 0, 100, 1, '%', v => { F.sepia = v; live(); }),
      grid('きまり', [
        ['もどす', { br: 100, ct: 100, sa: 100, bl: 0, hue: 0, sepia: 0 }],
        ['しろくろ', { br: 105, ct: 110, sa: 0, bl: 0, hue: 0, sepia: 0 }],
        ['ふるい', { br: 105, ct: 95, sa: 70, bl: 0, hue: 0, sepia: 55 }],
        ['つよい', { br: 105, ct: 130, sa: 130, bl: 0, hue: 0, sepia: 0 }],
        ['ゆめ', { br: 112, ct: 92, sa: 120, bl: 1.5, hue: 0, sepia: 0 }]
      ].map(([n, p]) => btn(n, 'btn-sm', () => { Object.assign(c.fx, p); pushUndo(); live(); draw(); })))
    ]));
  }

  if (c.kind === 'video' || c.kind === 'audio') {
    w.appendChild(group('おと', [
      range('おおきさ', c.vol, 0, 2, .01, 'x', v => { c.vol = v; bus.audio(); live(); })
    ]));
  }
  if (m && m.kind !== 'image') {
    w.appendChild(hint(`もとの 素材: ${m.name}<br>${r2(m.dur)}s の うち ${r2(c.inp)}s から つかって いる`));
  }
  return w;
}

/* --- かたちの キーフレーム --- */
function keyGroup(c, nb) {
  const on = anyKeys(c);
  const props = KPROPS.filter(p => nb || (p !== 'skx' && p !== 'sky'));
  const go = dir => {
    const t = nearKey(c, dir);
    if (t === null) { toast(dir < 0 ? '前の キーは ありません' : 'つぎの キーは ありません'); return; }
    bus.seek(t);
  };
  const n = on ? keyTimes(c).length : 0;
  return group('キーフレーム', [
    on ? hint(`この ふだには キーが <b>${n}か所</b> あります（ふだの 上の ◆）。`) :
      hint('かたちの 行の <b>◇</b> を おすと、その 値に キーを 打てます。時間を 動かして 値を かえると そこにも キーが できて、あいだが なめらかに 動きます。'),
    grid(null, [
      btn('◀ 前の キー', 'btn-sm', () => go(-1)),
      btn('つぎの キー ▶', 'btn-sm', () => go(1)),
      btn('◆ ぜんぶ 打つ', 'btn-sm btn-y', () => { keyAll(c, props); pushUndo(); live(); draw(); toast('いまの かたちを キーに した'); }),
      on ? btn('✕ ここの キーを けす', 'btn-sm', () => {
        const k = delKeysHere(c);
        if (!k) { toast('この 時間に キーは ありません'); return; }
        pushUndo(); live(); draw();
      }) : null
    ].filter(Boolean)),
    on ? pick('つなぎ方', KEASES, (() => {
      const lt = S.time - c.start;
      const k = KPROPS.map(p => keyAt(c, p, lt)).find(Boolean);
      return (k && k.e) || 'smooth';
    })(), v => { setEase(c, v); live(); }) : null,
    on ? hint('つなぎ方は いまの 時間の キーから つぎの キーまでに かかります（ここに キーが なければ ぜんぶ）。') : null,
    on ? grid(null, [btn('キーを ぜんぶ けす', 'btn-sm btn-p', () => {
      if (!confirm('この ふだの キーを ぜんぶ けします（いまの かたちは のこります）。いい？')) return;
      clearKeys(c); pushUndo(); live(); draw();
    })]) : null
  ]);
}

/* --- エフェクト（かさね方・ON/OFF・写し） --- */
function fxGroup(c) {
  const many = () => { const l = selectedAll().map(x => x.c).filter(x => x.kind !== 'audio'); return l.length ? l : [c]; };
  const hasColor = c.kind === 'video' || c.kind === 'image' || c.kind === 'scene';
  return group('エフェクト', [
    pick('かさね方', BLENDS, c.blend || 'source-over', v => { c.blend = v; live(); }),
    grid(null, [
      hasColor ? btn(c.fxOff ? '色: OFF' : '色: ON', 'btn-sm' + (c.fxOff ? '' : ' on'),
        () => { c.fxOff = !c.fxOff; pushUndo(); live(); draw(); }) : null,
      btn('写す', 'btn-sm', () => { copyFx(c); draw(); }),
      hasFx() ? btn('はりつける', 'btn-sm', () => pasteFx(many())) : null
    ].filter(Boolean)),
    hint('写すと 色・かさね方・うごきの あと を まとめて 写せます。いくつか えらんで いれば ぜんぶに はります')
  ]);
}

/* --- くりかえしの うごき --- */
const REP_MAX = { x: 400, y: 400, scale: 100, rot: 180, opacity: 100 };
const REP_UNIT = { x: 'px', y: 'px', scale: '%', rot: '°', opacity: '%' };
function repGroup(c) {
  const reps = c.reps || (c.reps = []);
  const many = () => { const l = selectedAll().map(x => x.c).filter(x => x.kind !== 'audio'); return l.length ? l : [c]; };
  const nodes = [];
  reps.forEach((r, i) => {
    const box = el('div', 'pgroup');
    box.style.margin = '.3rem 0';
    box.append(
      grid(null, [
        btn(r.on ? 'ON' : 'OFF', 'btn-sm' + (r.on ? ' on' : ''), () => { r.on = !r.on; pushUndo(); live(); draw(); }),
        btn('▲', 'btn-sm', () => { if (i > 0) { reps.splice(i - 1, 0, reps.splice(i, 1)[0]); pushUndo(); live(); draw(); } }),
        btn('▼', 'btn-sm', () => { if (i < reps.length - 1) { reps.splice(i + 1, 0, reps.splice(i, 1)[0]); pushUndo(); live(); draw(); } }),
        btn('ここから 下を 写す', 'btn-sm', () => { copyReps(c, i); draw(); }),
        btn('🗑', 'btn-sm btn-p', () => { reps.splice(i, 1); pushUndo(); live(); draw(); })
      ]),
      pick('うごかす', REP_PROPS, r.prop, v => { r.prop = v; r.amt = Math.min(r.amt, REP_MAX[v]); live(); draw(); }),
      pick('かたち', REP_MODES, r.mode, v => { r.mode = v; live(); }),
      range('はば', r.amt, 0, REP_MAX[r.prop] || 100, 1, REP_UNIT[r.prop] || '', v => { r.amt = v; live(); }),
      grid('周期の 単位', [
        btn('秒', 'btn-sm' + (r.unit !== 'beat' ? ' on' : ''), () => { r.unit = 's'; pushUndo(); live(); draw(); }),
        btn('拍', 'btn-sm' + (r.unit === 'beat' ? ' on' : ''), () => { r.unit = 'beat'; pushUndo(); live(); draw(); })
      ]),
      range('周期', r.per, r.unit === 'beat' ? .25 : .05, r.unit === 'beat' ? 16 : 10, r.unit === 'beat' ? .25 : .05,
        r.unit === 'beat' ? '拍' : 's', v => { r.per = v; live(); }),
      range('位相', r.ph || 0, 0, 1, .01, '', v => { r.ph = v; live(); })
    );
    nodes.push(box);
  });
  return group('くりかえし', [
    reps.length ? null : hint('ゆれ・点めつ・はねる など、同じ うごきを くりかえします。拍に すると 曲の はやさに 合います'),
    ...nodes,
    grid(null, [
      btn('＋ たす', 'btn-sm btn-y', () => { reps.push(newRep()); pushUndo(); live(); draw(); }),
      reps.length ? btn('ぜんぶ 写す', 'btn-sm', () => { copyReps(c, 0); draw(); }) : null,
      hasReps() ? btn('はりつける', 'btn-sm', () => { pasteReps(many()); draw(); }) : null
    ].filter(Boolean))
  ]);
}

/* --- 🏃 動く絵（総合工房の 作品） --- */
function ugokuGroup(c) {
  const pj = projOf(c);
  const u = c.ug || (c.ug = {});
  return group('🏃 動く絵', [
    grid(null, [
      btn('✏ 中を なおす（総合工房）', 'btn-sm btn-y', () => editUgoku(c)),
      pj ? btn('⇔ もとの ながさ', 'btn-sm', () => { c.dur = Math.max(.1, pj.duration || c.dur); c.inp = 0; pushUndo(); bus.all(); }) : null
    ].filter(Boolean)),
    hint(pj ? `中の 作品: ${pj.w}×${pj.h}・${r2(pj.duration || 0)}秒・レイヤー ${(pj.layers || []).length}まい` : '中身が 見つかりません'),
    pj ? range('1周の 長さ', ugPeriod(c), .5, 30, .1, 's', v => { c.speed = clamp(ugCycle(pj) / Math.max(.1, v), .02, 50); live(); }) : null,
    pj ? grid(null, [
      ...[2, 4, 8].map(sec => btn(sec + '秒で 1周', 'btn-sm' + (Math.abs(ugPeriod(c) - sec) < .05 ? ' on' : ''),
        () => { c.speed = ugCycle(pj) / sec; pushUndo(); live(); draw(); })),
      btn('ふだを ちょうど 周の 切れ目に', 'btn-sm', () => {
        const per = ugPeriod(c), n = Math.max(1, Math.round(c.dur / per));
        c.dur = n * per; c.inp = 0; syncLinked(c); pushUndo(); bus.all(); toast(n + '周 ぶんに しました（' + r2(c.dur) + '秒）');
      })
    ]) : null,
    pj ? hint(`いまは ${r2(ugPeriod(c))}秒で 1周。ふだの 長さ ${r2(c.dur)}秒 ＝ ${r2(c.dur / ugPeriod(c))}周。長く すると ゆっくりに なります`) : null,
    grid(null, [
      btn(u.loop !== false ? 'くりかえす: する' : 'くりかえす: しない', 'btn-sm' + (u.loop !== false ? ' on' : ''),
        () => { u.loop = u.loop === false; pushUndo(); live(); draw(); }),
      btn(u.noBg ? '下地: すかす' : '下地: ぬる', 'btn-sm' + (u.noBg ? ' on' : ''),
        () => { u.noBg = !u.noBg; pushUndo(); live(); draw(); })
    ]),
    hint('なおす と 総合工房が 上に ひらきます。おわったら 上の「◀ 動画に もどる」。')
  ]);
}
let koboList = null;
function ugokuBody() {
  const w = el('div');
  w.appendChild(group('🏃 動く絵を 置く', [
    hint('総合工房（レイヤー・パペット・ミニSpine・文字）で 作った 動く絵を、動画の ふだ 1まい として 置けます。'),
    grid(null, [btn('＋ まっさらから 作る', 'btn-y', () => {
      const c = addUgokuBlank(S.time);
      if (c) editUgoku(c);
    })])
  ]));
  const box = el('div');
  w.appendChild(group('総合工房の 作品から', [box]));
  const paint = list => {
    box.innerHTML = '';
    if (!list.length) { box.appendChild(el('div', 'empty', 'まだ 総合工房の 作品が ない')); return; }
    const g = el('div', 'grid');
    list.forEach(d => {
      const b = btn('', 'btn-sm ugpick', async () => { await addUgokuFrom(d.id, S.time); if (!docked()) close(); else { kind = 'form'; draw(); } });
      if (d.thumb) { const im = el('img'); im.src = d.thumb; im.alt = ''; b.appendChild(im); }
      b.appendChild(el('span', null, d.name || 'むだい'));
      g.appendChild(b);
    });
    box.appendChild(g);
  };
  if (koboList) paint(koboList); else box.appendChild(el('div', 'hint', 'よみこみ中…'));
  listKobo().then(a => { koboList = a.filter(d => !String(d.id).startsWith('ug_')); paint(koboList); })
    .catch(() => paint([]));
  return w;
}

/* --- シーン --- */
function sceneGroup(c) {
  const sc = S.scenes[c.sid];
  if (!sc) return hint('この シーンは 見つかりません');
  c.args = c.args || {};
  const nm = el('input'); nm.value = sc.name;
  nm.addEventListener('change', () => { sc.name = nm.value || 'シーン'; pushUndo(); bus.all(); });
  const nodes = [
    row('名前', nm),
    grid(null, [
      btn('▣ 中を ひらく', 'btn-sm btn-y', () => { openScene(c); bus.fit && bus.fit(); }),
      btn('⇔ もとの ながさ', 'btn-sm', () => { c.dur = sc.dur; pushUndo(); bus.all(); })
    ]),
    hint(`もとの ながさ ${r2(sc.dur)}s。いまは ${r2(c.dur)}s`),
    range('のびる ところ', sc.sp >= 0 ? sc.sp : 0, 0, Math.max(.05, sc.dur), .05, 's', v => { sc.sp = v; live(); }),
    grid(null, [
      btn(sc.sp >= 0 ? 'のびる ところ: あり' : 'のびる ところ: なし（ぜんぶ のびる）', 'btn-sm' + (sc.sp >= 0 ? ' on' : ''),
        () => { sc.sp = sc.sp >= 0 ? -1 : Math.min(sc.dur, sc.dur / 2); pushUndo(); live(); draw(); })
    ]),
    hint('のばすと、のびる ところで 止まって 長く なります。入りと 出の うごきは そのまま')
  ];

  // 引数：置いた ふだ ごとに 変えられる 値
  const cl = sceneClips(sc);
  const labelOf = x => x.kind === 'text' ? ('もじ「' + String(x.text.str || '').split('\n')[0].slice(0, 8) + '」')
    : x.kind === 'color' ? 'いろ' : x.kind === 'scene' ? 'シーン' : (x.name || '素材');
  (sc.args || []).forEach((a, i) => {
    const cur = c.args[a.id] !== undefined ? c.args[a.id] : a.def;
    const tgt = cl.find(x => x.id === a.cid);
    const set = v => { c.args[a.id] = v; live(); };
    const title = `${a.name}${tgt ? '（' + labelOf(tgt) + '）' : '（見つからない）'}`;
    let ed;
    if (a.type === 'color') ed = color(title, cur || '#ffffff', set);
    else if (a.type === 'text') {
      const ta = el('textarea'); ta.rows = 2; ta.value = cur == null ? '' : cur;
      ta.addEventListener('input', () => set(ta.value));
      ta.addEventListener('change', pushUndo);
      ed = row(title, ta);
    } else ed = num(title, +cur || 0, .1, v => set(v));
    nodes.push(ed, grid(null, [
      btn('きまりの 値に', 'btn-sm', () => { delete c.args[a.id]; pushUndo(); live(); draw(); }),
      btn('この 値を きまりに', 'btn-sm', () => { a.def = cur; pushUndo(); draw(); }),
      btn('引数を けす', 'btn-sm btn-p', () => {
        sc.args.splice(i, 1);
        allClips().forEach(({ c: x }) => { if (x.sid === sc.id && x.args) delete x.args[a.id]; });
        pushUndo(); live(); draw();
      })
    ]));
  });
  const cand = cl.filter(x => x.kind !== 'audio');
  if (cand.length) {
    const sTgt = el('select'), sKey = el('select');
    cand.forEach(x => { const o = el('option', null, labelOf(x)); o.value = x.id; sTgt.appendChild(o); });
    const fillKeys = () => {
      sKey.innerHTML = '';
      const x = cand.find(y => y.id === sTgt.value) || cand[0];
      keysFor(x).forEach(([k, l]) => { const o = el('option', null, l); o.value = k; sKey.appendChild(o); });
    };
    sTgt.addEventListener('change', fillKeys); fillKeys();
    nodes.push(row('中の ふだ', sTgt), row('変える 値', sKey),
      grid(null, [btn('＋ 引数を つくる', 'btn-sm', () => {
        if (addArg(sc, sTgt.value, sKey.value)) { pushUndo(); draw(); }
      })]),
      hint('引数を つくると、同じ シーンを いくつ 置いても、置いた ふだ ごとに もじ や 色を 変えられます'));
  }
  return group('シーン', nodes);
}

/* --- 1文字ずつ --- */
function charGroup(T) {
  const nodes = [];
  nodes.push(grid('つかう', [
    btn(T.charOn ? 'いじる' : 'いじらない', 'btn-sm' + (T.charOn ? ' on' : ''),
      () => { T.charOn = !T.charOn; if (!T.charOn) S.selChar = null; pushUndo(); bus.all(); draw(); })
  ]));

  if (T.charOn) {
    const chars = [...String(T.str)].filter(ch => ch !== '\n');
    const chipRow = el('div', 'row');
    chipRow.appendChild(el('label', null, 'どの字'));
    const box = el('div', 'grid chips');
    chars.forEach((ch, i) => {
      const o = offOf(T, i);
      const moved = o.x || o.y || o.r || o.s !== 1;
      const b = btn(ch === ' ' ? '␣' : ch, 'btn-sm chip1' + (S.selChar === i ? ' on' : '') + (moved ? ' moved' : ''),
        () => { S.selChar = i; bus.all(); draw(); });
      box.appendChild(b);
    });
    chipRow.appendChild(box);
    nodes.push(chipRow);

    const i = S.selChar;
    if (i === null || i === undefined || i >= chars.length) {
      nodes.push(hint('うごかしたい 字を えらぶか、<br>画面の 中で その字を じかに ドラッグ。'));
    } else {
      const o = offOf(T, i);
      const put = part => { setOff(T, i, part); bus.stage(); bus.tl(); };
      nodes.push(range('よこ', o.x, -3, 3, .01, 'em', v => put({ x: v })));
      nodes.push(range('たて', o.y, -3, 3, .01, 'em', v => put({ y: v })));
      nodes.push(range('大きさ', o.s, .1, 4, .01, 'x', v => put({ s: v })));
      nodes.push(range('かたむき', o.r, -180, 180, 1, '°', v => put({ r: v })));
      nodes.push(grid('もどす', [
        btn('この字', 'btn-sm', () => { clearOff(T, i); pushUndo(); bus.all(); draw(); }),
        btn('ぜんぶ', 'btn-sm btn-p', () => { clearOff(T); S.selChar = null; pushUndo(); bus.all(); draw(); })
      ]));
      nodes.push(hint('画面の 中の その字を じかに ドラッグしても うごきます。<br>ピンクの わくが いま えらんで いる 字。'));
    }
  } else {
    nodes.push(hint('「いじる」に すると、1文字ずつ 位置・大きさ・かたむきを<br>手で 直せます。'));
  }
  return group('1文字ずつ', nodes);
}

/* --- 部品の みほんカード ---
   見えて いる カードだけ 1びょうに 14回 ほど 焼き直す。
   パネルが 閉じたり 画面から 外れたら 止まる（おもく ならない ように）。 */
let partOpen = null;
const liveCards = new Set();
let cardObs = null, cardRaf = 0, cardLast = 0, cardGap = 70;
function watchCard(cv) {
  if (!cardObs) {
    cardObs = new IntersectionObserver(ents => {
      ents.forEach(e => { if (e.isIntersecting) liveCards.add(e.target); else liveCards.delete(e.target); });
      kickCards();
    }, { rootMargin: '30px 0px', threshold: [0, .1] });
  }
  cardObs.observe(cv);
}
function kickCards() {
  if (cardRaf) return;
  const tick = now => {
    cardRaf = 0;
    if (document.hidden || S.exporting) return;
    for (const cv of liveCards) if (!cv.isConnected) { liveCards.delete(cv); if (cardObs) cardObs.unobserve(cv); }
    if (!liveCards.size) return;
    /* 焼くのに かかった 時間の 3ばいは 休む。おそい タブレットでは 自然に コマが へる */
    if (now - cardLast >= cardGap) {
      cardLast = now;
      const t0 = performance.now();
      liveCards.forEach(cv => { if (cv._jz) jzPaint(cv, cv._jz, cv.dataset.g, cv.dataset.k, now); });
      cardGap = Math.min(400, Math.max(70, (performance.now() - t0) * 3));
    }
    cardRaf = requestAnimationFrame(tick);
  };
  cardRaf = requestAnimationFrame(tick);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) kickCards(); });

function partGrid(j, g, list, pool, cur, onPick) {
  const wrap = el('div', 'partgrid');
  const [tw, th] = jzPrevSize(j, 62);
  const card = (key, name, star) => {
    const c = el('button', 'pcard' + ((cur || '') === key ? ' on' : ''));
    c.type = 'button';
    if (key && key !== 'none') {
      const cv = el('canvas');
      cv.width = tw; cv.height = th;
      cv.dataset.g = g; cv.dataset.k = key; cv._jz = j;
      c.appendChild(cv);
      jzPaint(cv, j, g, key, performance.now());
      watchCard(cv);
    } else {
      const ph = el('div', 'pph', key === 'none' ? 'なし' : 'おまかせ');
      ph.style.height = th + 'px';
      c.appendChild(ph);
    }
    c.appendChild(el('span', 'pnm', (star ? '★ ' : '') + name));
    c.addEventListener('click', () => onPick(key));
    return c;
  };
  wrap.appendChild(card('', 'もとに もどす'));
  if (g === 'trans') wrap.appendChild(card('none', 'つながない'));
  list.filter(x => pool.includes(x[0])).forEach(x => wrap.appendChild(card(x[0], x[1], true)));
  const rest = list.filter(x => !pool.includes(x[0]));
  if (rest.length) {
    const sep = el('div', 'psep', `ほかの スタイルの もの（${rest.length}）`);
    wrap.appendChild(sep);
    rest.forEach(x => wrap.appendChild(card(x[0], x[1], false)));
  }
  kickCards();
  return wrap;
}

/* --- だん --- */
function trackBody() {
  const w = el('div');
  w.appendChild(group('だんを 足す', [
    grid(null, [
      btn('🎞 映像', 'btn-sm', () => { addTrack('video'); draw(); }),
      btn('🎵 音', 'btn-sm', () => { addTrack('audio'); draw(); }),
      btn('🅰 文字', 'btn-sm', () => { addTrack('text'); draw(); })
    ])
  ]));
  const rows = S.tracks.map((t, i) => {
    const r = el('div', 'row');
    const nm = el('input'); nm.type = 'text'; nm.value = t.name;
    nm.addEventListener('change', () => { renameTrack(t.id, nm.value.trim()); draw(); });
    r.appendChild(el('label', null, { video: '🎞', audio: '🎵', text: '🅰' }[t.kind]));
    r.appendChild(nm);
    const g = el('div', 'grid');
    g.appendChild(btn('▲', 'btn-sm', () => { moveTrack(t.id, -1); draw(); }));
    g.appendChild(btn('▼', 'btn-sm', () => { moveTrack(t.id, 1); draw(); }));
    g.appendChild(btn('🗑', 'btn-sm btn-p', () => { delTrack(t.id); draw(); }));
    r.appendChild(g);
    return r;
  });
  w.appendChild(group('ならび（上が 手前）', rows));
  return w;
}

/* --- うた --- */
let lyUnit = 'beat';
let lyMode = 'jz';
let lySeed = Math.floor(Math.random() * 9999) + 1;
let lyMood = 'all';
let lyFix = {};           // きめうち（指定）した ところ
let lyTarget = 'all';     // いま ある 文字に かける とき、どれに
let lyKeepPos = true;     // いちは そのまま
let lyKeepColor = false;
let hsOpen = false;     // 文字の 配色見本を ひらく  // 色は そのまま
let lyOpen = false;       // 「ここは きめる」を ひらいて いるか
let lyHist = [];          // ためした たねの ならび
let lyAt = -1;            // いま どこを 見て いるか
let lyText = '';
let lyBeats = 4;

function lyricBody() {
  const w = el('div');
  w.appendChild(grid('やりかた', [
    btn('文字PV（JIZURA）', 'btn-sm' + (lyMode === 'jz' ? ' on' : ''), () => { lyMode = 'jz'; draw(); }),
    btn('おまかせ 組み立て', 'btn-sm' + (lyMode === 'auto' ? ' on' : ''), () => { lyMode = 'auto'; draw(); }),
    btn('ならべるだけ', 'btn-sm' + (lyMode === 'plain' ? ' on' : ''), () => { lyMode = 'plain'; draw(); })
  ]));
  return lyMode === 'jz' ? jzBody(w) : lyMode === 'auto' ? autoBody(w) : plainBody(w);
}

/* 文字PV（JIZURA のエンジン）。スタイルを えらぶと その 中だけで くじを ひく */
let jzText = '', jzStyle = 'noir', jzSeed = Math.floor(Math.random() * 99999) + 1;
let jzFx = { motion: .7, glitch: .55, chroma: .7, decor: .5, density: .55, texture: .6, koma: 12, bgSwitch: .35 };
let jzOpen = false;

/** いま えらんで いる 文字PV の ふだ（なければ null） */
function jzSel() {
  const f = selected();
  return f && f.c.kind === 'jz' ? f.c : null;
}

/* 文字PV の ふだを あとから 直す ところ */
function jzEditBody(c) {
  const w = el('div');
  const j = c.jz;
  const re = () => {
    jzClear();
    const d = jzDur(j);
    if (d) c.dur = d;
    bus.all(); draw();
  };

  w.appendChild(group('曲に 合わせる', [
    hint('<b>いちばん 確実なのは 時こく指定です。</b> 歌詞の 行あたまに<br>' +
      '<b>[00:12.30]</b> の ように 書くと、その 秒に その行が 出ます。<br>' +
      'ぜんぶの 行に 書けば、文字数からの 推測を やめて その とおりに 並べます。'),
    range('はじまり', j.offset === undefined ? .4 : j.offset, 0, 8, .05, 's', (v, done) => {
      j.offset = v; if (done) re();
    }),
    range('行の ながさ', j.lineScale === undefined ? 1 : j.lineScale, .3, 3, .05, 'x', (v, done) => {
      j.lineScale = v; if (done) re();
    }),
    range('おわりの ま', j.tail === undefined ? .9 : j.tail, 0, 4, .1, 's', (v, done) => {
      j.tail = v; if (done) re();
    }),
    grid('拍に すいつく', [
      btn(j.snap === false ? 'しない' : 'する', 'btn-sm' + (j.snap === false ? '' : ' on'),
        () => { j.snap = j.snap === false; re(); })
    ]),
    j.bpm > 0
      ? hint(`いまは BPM ${r2(j.bpm)} で 組んで います。`)
      : hint('BPM が 入って いません。🥁はやさ で きめてから 組み直すと 拍に のります。'),
    grid(null, [btn('↻ いまの BPM で 組み直す', 'btn-sm', () => {
      j.bpm = beatOn() ? S.beat.bpm : 0; j.beatOffset = S.beat.offset || 0; re();
    })])
  ]));

  /* --- タップで 合わせる --- */
  const names = jzLines(j.lyrics);
  const times = j.lineTimes || (j.lineTimes = {});
  const done = Object.keys(times).length;
  w.appendChild(group('タップで 合わせる', [
    hint(`曲を ながしながら、行の あたまで ボタンを おして いくと<br>` +
      `その 秒を おぼえます（いま <b>${done} / ${names.length}</b> 行）。`),
    grid(null, [
      btn(jzTap ? '⏹ やめる' : '● はじめる', 'btn-sm' + (jzTap ? ' on' : ''), () => {
        if (jzTap) { jzTap = null; bus.stop && bus.stop(); draw(); return; }
        jzTap = { c, i: 0 };
        S.time = c.start; bus.seek(c.start); bus.start && bus.start();
        draw();
      }),
      btn('ここ！', 'btn-y', () => {
        if (!jzTap) { toast('さきに「はじめる」を おして'); return; }
        const t = Math.max(0, S.time - c.start);
        times[jzTap.i] = r2(t);
        jzTap.i++;
        if (jzTap.i >= names.length) { jzTap = null; bus.stop && bus.stop(); re(); toast('ぜんぶ おぼえた'); return; }
        draw();
      })
    ]),
    jzTap ? hint(`つぎは <b>${jzTap.i + 1}行目「${(names[jzTap.i] || '').slice(0, 14)}」</b>` +
      `<br>その 行が はじまる ところで「ここ！」を おす。`) : null,
    grid(null, [
      btn('おぼえた 秒を つかう', 'btn-sm', () => { re(); toast('入れた 秒で 組み直した'); }),
      btn('ぜんぶ 忘れる', 'btn-sm btn-p', () => { j.lineTimes = {}; jzTap = null; re(); })
    ]),
    done ? hint('入れた 秒: ' + Object.keys(times).sort((a, b) => a - b)
      .map(k => `${(+k) + 1}行目 ${times[k]}s`).join(' / ')) : null
  ]));

  /* --- 1行を いくつの カットに するか（まだ きざんで いない ふだ） --- */
  if (!(j.cutDur > 0)) {
    const lines = jzLines(j) || [];
    const ov = j.ov || (j.ov = {});
    const cur = (ov[0] && ov[0].cuts) || 0;
    const setAll = n => {
      lines.forEach((_, i) => {
        const L = Object.assign({}, ov[i] || {});
        if (n > 0) L.cuts = Math.min(12, n); else delete L.cuts;
        if (Object.keys(L).length) ov[i] = L; else delete ov[i];
      });
      jzClear(); pushUndo(); bus.all(); draw();
    };
    w.appendChild(group('1行を いくつに 切るか', [
      num('カットの 数', cur, 1, v => setAll(Math.max(0, Math.min(12, v | 0)))),
      grid(null, [
        btn('おまかせ', 'btn-sm' + (cur ? '' : ' on'), () => setAll(0)),
        btn('1行 = 1カット', 'btn-sm' + (cur === 1 ? ' on' : ''), () => setAll(1)),
        btn('こまかく（6）', 'btn-sm' + (cur === 6 ? ' on' : ''), () => setAll(6)),
        btn('1文字ずつ（12）', 'btn-sm' + (cur === 12 ? ' on' : ''), () => setAll(12))
      ]),
      hint('ぜんぶの 行を 同じ 数の カットに 分けます。<br>' +
        '文字数より 多く すると <b>1文字ずつ</b> に なります（上は 12）。<br>' +
        '<b>0 / おまかせ</b>で もとの 自動わりに もどります。')
    ]));
  }

  /* --- カットごとに 切る --- */
  {
    const cs = jzCuts(j);
    const tr = S.tracks.find(t => t.clips.includes(c));
    const sibs = tr ? tr.clips.filter(x => x.kind === 'jz' && x.jz && x.jz.seed === j.seed) : [c];
    const split = sibs.length > 1;
    w.appendChild(group('カットごとに 切る', [
      hint(split
        ? `いま <b>${sibs.length}まい</b>に 切れて います。<br>` +
          '1まいずつ 動かす・のばす・けす が できます。'
        : `この ふだは <b>${cs.length}カット</b> ぶん 入って います。<br>` +
          '切ると、おまかせ組み立てと 同じに 1カット＝1まい に なります。'),
      grid(null, split ? [
        btn('◧ 1まいに もどす', 'btn-sm', () => {
          // つながって いる 段（前後に ばらした ぶん）も いっしょに 1まいに もどす
          const trs = [...new Set([tr, ...sibs.flatMap(x => linkedOf(x))
            .map(x => S.tracks.find(t => t.clips.includes(x)))].filter(Boolean))];
          const nm = (jzStyles().find(x => x[0] === j.style) || [, 'うた'])[1];
          const nl = trs.length > 1 ? 'lk' + uid() : null;
          const made = [];
          trs.forEach(t2 => {
            const ss = t2.clips.filter(x => x.kind === 'jz' && x.jz && x.jz.seed === j.seed);
            if (!ss.length) return;
            const first = ss.slice().sort((a, b) => a.start - b.start)[0];
            const base = first.start - (first.jz.off || 0);
            const keep = Object.assign({}, first.jz, { off: 0, noTrans: false, fit: false, cutDur: 0 });
            t2.clips = t2.clips.filter(x => !ss.includes(x));
            const one = newClip('jz', { name: nm, start: base, dur: jzDur(keep) });
            one.jz = keep;
            if (nl) one.link = nl;
            t2.clips.push(one);
            made.push({ t: t2, one });
          });
          if (made.length) S.sel = ((made.find(x => x.t === tr) || made[0]).one).id;
          pushUndo(); bus.all(); draw();
          toast('1まいに もどした' + (made.length > 1 ? '（前後 いっしょに）' : ''));
        })
      ] : [
        btn('✂ カットごとに 切る', 'btn-y', () => {
          if (!cs.length) { toast('カットが ない'); return; }
          /* 前後に ばらして ある ときは つながって いる ふだも 同じ ところで 切って、
             カットごとに つなぎ直す。かたっぽだけ 切れると ずれる ため。 */
          const mates = [c, ...linkedOf(c)];
          const links = cs.map(() => 'lk' + uid());
          mates.forEach(mc => {
            const mj = mc.jz;
            const mtr = S.tracks.find(t => t.clips.includes(mc));
            if (!mtr) return;
            const mbase = mc.start - (mj.off || 0);
            mtr.clips = mtr.clips.filter(x => x !== mc);
            cs.forEach((cut, i) => {
              const d = Math.max(.08, r2(cut.end - cut.start));
              const n = newClip('jz', {
                name: (cut.text || 'カット').slice(0, 8),
                start: r2(mbase + cut.start), dur: d
              });
              n.jz = Object.assign({}, mj, {
                off: r2(cut.start), noTrans: true, cutDur: d, fit: true
              });
              if (mates.length > 1) n.link = links[i];
              mtr.clips.push(n);
              if (i === 0 && mc === c) S.sel = n.id;
            });
          });
          pushUndo(); bus.all(); draw();
          toast(`${cs.length}まいに 切った` + (mates.length > 1 ? '（前後 いっしょに）' : ''), 3000);
        })
      ]),
      split
        ? hint('<b>かさねると うしろが 二重に なります。</b> ふだを ずらす ときは<br>' +
          'すきま・かさなりに 気を つけて ください。<br>' +
          '「すける」に して おくと かさねても 平気です。')
        : hint('切ると <b>カット間の つなぎ</b>は 切れます（1まいずつ 独立する ため）。<br>' +
          'つなぎが ほしい ときは 切らずに つかって ください。')
    ]));
  }

  { const g = linkGroup(c); if (g) w.appendChild(g); }

  /* --- この カットだけ 中身を 変える（カットごとに 切った ふだだけ） --- */
  if (j.cutDur > 0) {
    const now = jzCutNow(j);
    if (now) {
      const tech = jzTech(j);
      /* さしかえは 組み立てに ひびく ので、同じ たねの ふだ ぜんぶで
         1つの ふくろを 分けあう。そうしないと ふだ ごとに 組み立てが ばらける。 */
      const share = () => {
        const ov = jzOv(j);
        allClips().map(x => x.c).forEach(x => {
          if (x.kind === 'jz' && x.jz && x.jz !== j && x.jz.seed === j.seed) x.jz.ov = ov;
        });
      };
      const hit = () => { share(); jzClear(); pushUndo(); bus.all(); draw(); };
      const rows = [];
      const pools = {};
      /* 1行 ＝ 1つの 部品。おすと その下に みほんの カードが ならぶ */
      JZ_EDIT.forEach(([g, label]) => {
        const list = jzParts(g);
        if (!list.length) return;
        const pool = jzPool(j, g);
        pools[g] = pool;
        const cur = tech[g] || '';
        const shown = cur === 'none' ? 'なし' : cur ? nameOf(list, cur) : 'おまかせ（' + nameOf(list, now[g]) + '）';
        const open = partOpen === g;
        const b = btn((open ? '▾ ' : '▸ ') + shown, 'btn-sm partbtn' + (cur ? ' on' : ''), () => {
          partOpen = open ? null : g; draw();
        });
        rows.push(row(label, b));
        if (open) rows.push(partGrid(j, g, list, pool, cur, v => { jzSetTech(j, g, v); hit(); }));
      });
      rows.push(grid(null, [
        btn('🎲 この カットだけ ひき直す', 'btn-sm', () => {
          // この スタイルが つかう ものの 中から だけ 引く（ちがう 雰囲気が 出て こない ように）
          JZ_EDIT.forEach(([g]) => {
            const pool = pools[g] || [];
            if (pool.length < 2 || g === 'trans') return;
            let v = tech[g];
            for (let k = 0; k < 8 && (!v || v === tech[g]); k++) v = pool[Math.floor(Math.random() * pool.length)];
            jzSetTech(j, g, v);
          });
          hit();
        }),
        btn('↺ おまかせに もどす', 'btn-sm btn-p', () => {
          JZ_EDIT.forEach(([g]) => jzSetTech(j, g, ''));
          hit();
        })
      ]));
      rows.push(hint('この <b>1カットだけ</b> 中身を えらび直せます。ほかの カットは 動きません。<br>' +
        '<b>★</b> は この スタイルが じっさいに つかって いる もの。<br>' +
        'ここから えらぶと 雰囲気が こわれません。'));
      w.appendChild(group('この カットだけ 変える', rows));
    }
  }

  /* --- のばした ときの ふるまい（カットごとに 切った ふだだけ） --- */
  if (j.cutDur > 0) {
    const rate = c.dur > 0 ? j.cutDur / c.dur : 1;
    w.appendChild(group('のばし縮め', [
      grid('のばすと', [
        btn('その 歌詞が のびる', 'btn-sm' + (j.fit ? ' on' : ''), () => {
          j.fit = true; pushUndo(); bus.all(); draw();
        }),
        btn('つぎの 歌詞が 出る', 'btn-sm' + (j.fit ? '' : ' on'), () => {
          j.fit = false; pushUndo(); bus.all(); draw();
        })
      ]),
      j.fit
        ? hint(`いまの はやさ <b>${(rate).toFixed(2)}倍</b>` +
          `（もとの ${j.cutDur}s → ${r2(c.dur)}s）<br>` +
          'ふだの はしを つまんで のばすと、<b>その 歌詞の うごきが ゆっくり</b>に なります。<br>' +
          '歌詞は 入れかわりません。')
        : hint('ふだを のばすと、<b>そこから 先の カット</b>が 出て きます。<br>' +
          '切る まえと 同じ ふるまいです。'),
      grid(null, [
        btn('↺ もとの ながさ に もどす', 'btn-sm', () => {
          c.dur = j.cutDur; syncLinked(c); pushUndo(); bus.all(); draw();
          toast(`${j.cutDur}s に もどした`);
        })
      ])
    ]));
  }

  {
    const mode = !j.transparent ? 'all' : j.layer === 'back' ? 'back' : j.layer === 'front' ? 'front' : 'see';
    const setMode = m => {
      j.transparent = m !== 'all';
      j.layer = m === 'back' ? 'back' : m === 'front' ? 'front' : null;
      jzClear(); bus.all(); draw();
    };
    const mb = (n, m) => btn(n, 'btn-sm' + (mode === m ? ' on' : ''), () => setMode(m));
    w.appendChild(group('歌詞と うしろを ばらす', [
      grid('えがく ぶん', [mb('ぜんぶ', 'all'), mb('すける', 'see')]),
      grid(null, [mb('うしろだけ', 'back'), mb('文字だけ（前）', 'front')]),
      hint('<b>すける</b>: うしろを ぬらない。下の 段の 絵が すけます。<br>' +
        '<b>うしろだけ</b>／<b>文字だけ</b>: 2まいに して あいだに 絵を はさめます。'),
      grid(null, [
        btn('＋ 下に 絵を 置く 段を つくる', 'btn-sm', () => {
          const t = newTrack('video', '絵');
          const i = S.tracks.findIndex(x => x.clips.includes(c));
          S.tracks.splice(i < 0 ? S.tracks.length : i + 1, 0, t);
          setMode('see');
          pushUndo();
          toast('「絵」の 段を つくった。🗂素材 から 置いて ください', 3400);
        })
      ]),
      grid(null, [
        btn('⧉ 前後に ばらして 絵の 段を はさむ', 'btn-sm btn-y', () => {
          const i = S.tracks.findIndex(x => x.clips.includes(c));
          if (i < 0) return;
          /* いまの ふだを「うしろだけ」に して、その 上に 絵の 段と「文字だけ」の ふだを つくる */
          j.transparent = true; j.layer = 'back';
          const mid = newTrack('video', '絵');
          const top = newTrack('video', '歌詞');
          const fc = newClip('jz', { name: c.name, start: c.start, dur: c.dur });
          fc.inp = c.inp || 0;
          fc.jz = Object.assign({}, j, { layer: 'front' });
          c.link = fc.link = 'lk' + uid();      // いち・ながさを そろえる
          top.clips.push(fc);
          S.tracks.splice(i, 0, top, mid);
          S.sel = fc.id;
          jzClear(); pushUndo(); bus.all(); draw();
          toast('前後に ばらした。まん中の「絵」の 段に 置いて ください', 3800);
        })
      ])
    ]));
  }

  const fx = (label, key, min, max, step) =>
    range(label, j[key], min, max, step, '', (v, dn) => { j[key] = v; if (dn) re(); });
  w.appendChild(group('つよさ', [
    fx('うごき', 'motion', 0, 1, .05),
    fx('グリッチ', 'glitch', 0, 1, .05),
    fx('色ずれ', 'chroma', 0, 1, .05),
    fx('かざりの 量', 'decor', 0, 1, .05),
    fx('こみぐあい', 'density', 0, 1, .05),
    fx('質かん', 'texture', 0, 1, .05),
    fx('背景の 切りかえ', 'bgSwitch', 0, 1, .05),
    grid('コマ打ち', [['12', '2コマ'], ['8', '3コマ'], ['0', 'フル']].map(([v, n]) =>
      btn(n, 'btn-sm' + (String(j.koma) === v ? ' on' : ''), () => { j.koma = +v; re(); })))
  ]));

  w.appendChild(group('スタイル・たね', [
    grid(null, jzStyles().map(([k, nm]) =>
      btn(nm, 'btn-sm' + (j.style === k ? ' on' : ''), () => {
        j.style = k; c.name = nm; re();
      }))),
    grid(null, [btn('🎲 たねを ひきなおす', 'btn-sm', () => {
      j.seed = Math.floor(Math.random() * 99999) + 1; re();
    })]),
    hint(`たね ${j.seed}`)
  ]));
  return w;
}
let jzTap = null;

function jzBody(w) {
  const sel = jzSel();
  if (sel) return jzEditBody(sel);
  if (!jzReady()) {
    w.appendChild(group('文字PV', [
      hint('しくみを まだ 読みこめて いません。<br>ページを ひらき直して みて ください。')
    ]));
    return w;
  }
  const list = jzStyles();

  const ta = el('textarea'); ta.rows = 7; ta.value = jzText;
  ta.placeholder = 'ゆめの つづきを\nうたって いた\n[間奏 8]\n*きみ* に とどけ';
  ta.addEventListener('input', () => { jzText = ta.value; });

  const from = el('input'); from.type = 'number'; from.step = .1; from.value = r2(S.time);
  const seed = el('input'); seed.type = 'number'; seed.step = 1; seed.value = jzSeed;
  seed.addEventListener('change', () => { jzSeed = (+seed.value | 0) || 1; });

  const build = (newSeed) => {
    jzText = ta.value.trim();
    if (!jzText) { toast('歌詞を 入れて'); return; }
    if (newSeed) { jzSeed = Math.floor(Math.random() * 99999) + 1; seed.value = jzSeed; }
    const at = Math.max(0, +from.value || 0);
    const j = newJz(Object.assign({
      lyrics: jzText, style: jzStyle, seed: jzSeed,
      bpm: beatOn() ? S.beat.bpm : 0, beatOffset: S.beat.offset || 0,
      W: S.W, H: S.H, fps: S.fps
    }, jzFx));
    const d = jzDur(j);
    if (!d) { toast('組み立てられなかった'); return; }
    // まえに 作った ぶんを どける
    S.tracks.forEach(t => { t.clips = t.clips.filter(c => c.kind !== 'jz'); });
    let tr = S.tracks.find(t => t.name === '文字PV');
    if (!tr) { tr = newTrack('video', '文字PV'); S.tracks.unshift(tr); }
    const c = newClip('jz', { name: (list.find(x => x[0] === jzStyle) || [, 'うた'])[1], start: at, dur: d });
    c.jz = j;
    tr.clips.push(c);
    S.sel = c.id; S.selTrack = tr.id;
    pushUndo(); bus.all(); bus.fit();
    toast(`${r2(d)}秒 の 文字PV を 作った（${c.name}・たね ${jzSeed}）`, 3200);
    if (!docked()) close(); else draw();
  };

  w.appendChild(group('歌詞', [
    hint('1行 ＝ 1フレーズ。<b>/</b> で カットを 割る。<b>*つよく*</b> で 強調。<br>' +
      '行おわりの <b>!</b> で フラッシュ。<b>歌詞|注釈</b>。<b>[01:23.45]</b> で 時こく指定。<br>' +
      '<b>[間奏 8]</b> だけの 行で 8秒の 間奏（歌詞なし）が 入ります。'),
    row(null, ta)
  ]));

  w.appendChild(group('スタイル（これを 決めると 雰囲気が そろう）', [
    hint('えらんだ スタイルの <b>中だけ</b>で くじを ひきます。<br>' +
      'ひきなおしても、まったく ちがう 雰囲気の ものは 出て きません。'),
    grid(null, list.map(([k, nm]) =>
      btn(nm, 'btn-sm' + (jzStyle === k ? ' on' : ''), () => { jzStyle = k; draw(); }))),
    hint((list.find(x => x[0] === jzStyle) || [, , ''])[2] || '')
  ]));

  w.appendChild(group('組み立てる', [
    row('はじめ', from),
    row('たね', seed),
    grid(null, [
      btn('🎲 ひきなおす', 'btn-sm', () => build(true)),
      btn('▶ 組み立てる', 'btn-y', () => build(false))
    ]),
    beatOn()
      ? hint(`BPM ${r2(S.beat.bpm)} の 拍に カットを 合わせます。`)
      : hint('BPM が きまって いないと 文字数から 割りだします。<br>ひだりの 🥁 はやさ で さきに きめると 合います。')
  ]));

  const fxRow = (label, key, min, max, step) =>
    range(label, jzFx[key], min, max, step, '', v => { jzFx[key] = v; });
  w.appendChild(grid(null, [
    btn((jzOpen ? '▼' : '▶') + ' こまかい ところ', 'btn-sm', () => { jzOpen = !jzOpen; draw(); })
  ]));
  if (jzOpen) {
    w.appendChild(group('つよさ', [
      fxRow('うごき', 'motion', 0, 1, .05),
      fxRow('グリッチ', 'glitch', 0, 1, .05),
      fxRow('色ずれ', 'chroma', 0, 1, .05),
      fxRow('かざりの 量', 'decor', 0, 1, .05),
      fxRow('こみぐあい', 'density', 0, 1, .05),
      fxRow('質かん', 'texture', 0, 1, .05),
      fxRow('背景の 切りかえ', 'bgSwitch', 0, 1, .05),
      grid('コマ打ち', [['12', '2コマ'], ['8', '3コマ'], ['0', 'フル']].map(([v, n]) =>
        btn(n, 'btn-sm' + (String(jzFx.koma) === v ? ' on' : ''), () => { jzFx.koma = +v; jzClear(); draw(); }))),
      hint('変えたら もういちど「組み立てる」を おして ください。')
    ]));
  }

  w.appendChild(group('できる もの', [
    hint('「文字PV」という 段に、ひとつの ふだ として 入ります。<br>' +
      'ふだは ほかと 同じに <b>動かせる・切れる・ほかの 段と かさねられる</b>。<br>' +
      '音は べつに 置いて ください。書き出しは いつもの MP4 で できます。'),
    hint('しくみは <b>JIZURA</b>（MIT / hakoniwa さん）の ものを そのまま つかって います。')
  ]));
  return w;
}

/* おまかせ：歌詞と 拍から カットを じどうで 組み立てる */
function autoBody(w) {
  const ta = el('textarea'); ta.rows = 7; ta.value = lyText;
  ta.placeholder = 'ゆめの つづきを\nうたって いた / いまも\n*きみ* に とどけ';
  ta.addEventListener('input', () => { lyText = ta.value; });

  const from = el('input'); from.type = 'number'; from.step = .1; from.value = r2(S.time);
  const beats = el('input'); beats.type = 'number'; beats.step = 1; beats.min = 1; beats.value = lyBeats;
  beats.addEventListener('change', () => { lyBeats = Math.max(1, +beats.value || 4); });
  const seed = el('input'); seed.type = 'number'; seed.step = 1; seed.value = lySeed;
  seed.addEventListener('change', () => { lySeed = (+seed.value | 0) || 1; });

  const run = () => {
    lyText = ta.value;
    const res = autoCompose({
      text: lyText, from: +from.value || 0,
      beats: Math.max(1, +beats.value || 4), seed: lySeed, mood: lyMood,
      fix: lyFix
    });
    if (res) {
      toast(`${res.cuts}カット つくった（たね ${lySeed}・${res.palette}）`, 3000);
      if (!docked()) close(); else draw();
    }
    return res;
  };
  const build = (newSeed) => {
    if (newSeed) {
      lySeed = Math.floor(Math.random() * 9999) + 1;
      seed.value = lySeed;
      lyHist = lyHist.slice(0, lyAt + 1);
      lyHist.push(lySeed); lyAt = lyHist.length - 1;
      if (lyHist.length > 30) { lyHist.shift(); lyAt--; }
    }
    return run();
  };
  const applyNow = (newSeed) => {
    if (newSeed) { lySeed = Math.floor(Math.random() * 9999) + 1; seed.value = lySeed; }
    const res = autoApply({
      target: lyTarget, seed: lySeed, mood: lyMood, fix: lyFix,
      keepPos: lyKeepPos, keepColor: lyKeepColor
    });
    if (res) {
      toast(`${res.cuts}まいに かけた（たね ${lySeed}・${res.palette}）`, 3000);
      if (!docked()) close(); else draw();
    }
  };
  const step2 = (d) => {
    const n = lyAt + d;
    if (n < 0 || n >= lyHist.length) { toast(d < 0 ? 'これ以上 もどれない' : 'これ以上 すすめない'); return; }
    lyAt = n; lySeed = lyHist[n]; seed.value = lySeed;
    run();
  };

  w.appendChild(group('歌詞', [
    hint('1行 ＝ 1カット。<b>/</b> で 1行を 2つに 割る。<br>' +
      '<b>*つよく*</b> と はさむと そこだけ 大きく なる。<br>' +
      '行の おわりに <b>!</b> で ぱっと ひかる。<b>|</b> の あとは 小さい そえ書き。<br>' +
      '<b>[01:23.45]</b> を 行あたまに 書くと その 時こくに 置く。'),
    row(null, ta)
  ]));
  w.appendChild(group('ならべ方', [
    row('はじめ', from),
    row('1行ぶん（拍）', beats),
    row('たね', seed),
    grid(null, [
      btn('🎲 ひきなおす', 'btn-sm', () => build(true)),
      btn('▶ 組み立てる', 'btn-y', () => build(false))
    ]),
    grid(null, [
      btn('← 前の 案', 'btn-sm', () => step2(-1)),
      btn('次の 案 →', 'btn-sm', () => step2(1))
    ]),
    beatOn()
      ? hint(`BPM ${r2(S.beat.bpm)} の 拍に のせます。`)
      : hint('BPM が きまって いないと 1拍＝0.5秒 で 組みます。<br>ひだりの 🥁 はやさ で さきに きめると きれいに 合います。')
  ]));
  /* --- ここは きめる（指定）--- */
  let fixBtn = null;
  const reCount = () => {
    const n = Object.keys(lyFix).length;
    if (!fixBtn) return;
    fixBtn.textContent = (lyOpen ? '▼' : '▶') + ' ここは きめる' + (n ? `（${n}）` : '');
    fixBtn.classList.toggle('on', !!n);
  };
  const fsel = (label, opts, key, autoLabel) => {
    const s2 = el('select');
    const o0 = el('option', null, autoLabel || '🎲 おまかせ'); o0.value = 'auto';
    s2.appendChild(o0);
    opts.forEach(([v, l]) => { const o = el('option', null, l); o.value = v; s2.appendChild(o); });
    s2.value = lyFix[key] === undefined ? 'auto' : String(lyFix[key]);
    s2.addEventListener('change', () => {
      if (s2.value === 'auto') delete lyFix[key]; else lyFix[key] = s2.value;
      reCount();
    });
    return row(label, s2);
  };
  const fnum = (label, key, ph) => {
    const i = el('input'); i.type = 'number'; i.placeholder = ph || 'おまかせ';
    i.value = lyFix[key] === undefined ? '' : lyFix[key];
    i.addEventListener('change', () => {
      if (i.value === '') delete lyFix[key]; else lyFix[key] = +i.value;
      reCount();
    });
    return row(label, i);
  };
  const names = list => list.map(x => [x[0], x[1]]);
  const fixed = Object.keys(lyFix).length;

  const fixWrap = el('div');
  fixBtn = btn((lyOpen ? '▼' : '▶') + ' ここは きめる' + (fixed ? `（${fixed}）` : ''),
    'btn-sm' + (fixed ? ' on' : ''), () => { lyOpen = !lyOpen; draw(); });
  fixWrap.appendChild(grid(null, [
    fixBtn,
    btn('ぜんぶ おまかせに もどす', 'btn-sm', () => { lyFix = {}; draw(); })
  ]));
  if (lyOpen) {
    fixWrap.appendChild(hint('えらんだ ところは ぜんぶの カットで その とおりに なります。<br>' +
      '「🎲 おまかせ」の ままの ところだけ くじを ひきます。'));
    fixWrap.appendChild(group('いろ・字', [
      fsel('配色', PALETTES.map(x => [x[0], x[0]]), 'palette'),
      row('フォント', fontPick({ list: [['auto', '🎲 おまかせ'], ...fontList()],
        get: () => lyFix.font === undefined ? 'auto' : String(lyFix.font),
        fam: k => k === 'auto' ? null : fontFamily(k),
        set: v => { if (v === 'auto') delete lyFix.font; else lyFix.font = v; reCount(); draw(); } })),
      fnum('字の 大きさ', 'size', 'おまかせ'),
      fsel('ふとさ', [['400', 'ほそい'], ['700', 'ふつう'], ['800', 'ふとい'], ['900', 'いちばん ふとい']], 'weight'),
      fsel('たて書き', [['no', 'よこ書き'], ['yes', 'たて書き']], 'vertical')
    ]));
    fixWrap.appendChild(group('ならべ方・かざり', [
      fsel('ならべ方', names(LAYOUTS), 'layout'),
      fsel('字の かざり', names(DECOR), 'decor'),
      fsel('うしろの 色', names(BGS), 'bg'),
      fsel('うしろの がら', PAT_LIST, 'pat'),
      fnum('がらの こさ', 'patAmt', 'おまかせ'),
      fsel('上に のせる かざり', DECO_LIST, 'deco'),
      fnum('かざりの こさ', 'decoAmt', 'おまかせ'),
      fsel('カメラ', CAM_OPTS, 'cam'),
      fnum('カメラが 入る わりあい', 'camAmt', 'おまかせ（0.72）')
    ]));
    fixWrap.appendChild(group('うごき', [
      fsel('出かた', FX_IN, 'fxIn'),
      fsel('ずっと', FX_LOOP, 'fxLoop'),
      fsel('消えかた', FX_OUT, 'fxOut'),
      fsel('まとまり', UNIT_OPTS, 'unit'),
      fsel('じゅんばん', ORDERS, 'order'),
      fsel('うごきかた', EASES, 'ease'),
      fnum('ずらし（秒）', 'stagger', 'おまかせ'),
      fsel('出る 尺（拍）', [['.25', '1/4'], ['.5', '1/2'], ['1', '1'], ['2', '2']], 'inBeat'),
      fsel('消える 尺（拍）', [['.25', '1/4'], ['.5', '1/2'], ['1', '1']], 'outBeat')
    ]));
    fixWrap.appendChild(group('カット間の つなぎ', [
      fsel('つなぎ', TRANS_OPTS, 'trans'),
      fnum('入る わりあい', 'transAmt', 'おまかせ（0.5）')
    ]));
    fixWrap.appendChild(group('しあげ', [
      fsel('画面ぜんたい', MOODS.filter(m => m[0] !== 'all'), 'look'),
      fsel('コマ打ち', STEPS, 'step')
    ]));
  }
  w.appendChild(group('きめうち', [fixWrap]));

  /* --- いま ある 文字に かける --- */
  const nText = S.tracks.filter(t => t.kind === 'text')
    .reduce((n, t) => n + t.clips.filter(c => c.kind === 'text').length, 0);
  const selT = S.tracks.find(t => t.id === S.selTrack);
  w.appendChild(group('いま ある 文字に かける', [
    hint('じぶんで 置いた 文字にも、おなじ うごきと かざりを かけられます。<br>' +
      '<b>字・いつ出る・ながさ は そのまま</b>。うごきと 見た目だけ かけ直します。'),
    grid('どれに', [
      btn('えらんだ ふだ', 'btn-sm' + (lyTarget === 'sel' ? ' on' : ''), () => { lyTarget = 'sel'; draw(); }),
      btn(selT ? `${selT.name} ぜんぶ` : 'この 段ぜんぶ', 'btn-sm' + (lyTarget === 'track' ? ' on' : ''), () => { lyTarget = 'track'; draw(); }),
      btn(`文字 ぜんぶ（${nText}まい）`, 'btn-sm' + (lyTarget === 'all' ? ' on' : ''), () => { lyTarget = 'all'; draw(); })
    ]),
    grid('のこす もの', [
      btn('いちは そのまま', 'btn-sm' + (lyKeepPos ? ' on' : ''), () => { lyKeepPos = !lyKeepPos; draw(); }),
      btn('色は そのまま', 'btn-sm' + (lyKeepColor ? ' on' : ''), () => { lyKeepColor = !lyKeepColor; draw(); })
    ]),
    grid(null, [
      btn('🎲 ひきなおして かける', 'btn-sm', () => applyNow(true)),
      btn('▶ かける', 'btn-y', () => applyNow(false))
    ]),
    hint('「いちは そのまま」を きると、ならべ方（まん中・たて書き・ななめ…）も かかります。<br>' +
      'かけた あとに <b>↩</b> で もとに もどせます。')
  ]));

  w.appendChild(group('ふんいき', [
    grid(null, MOODS.map(([k, label]) =>
      btn(label, 'btn-sm' + (lyMood === k ? ' on' : ''), () => { lyMood = k; draw(); }))),
    hint('えらんだ ふんいきに 合う 部品を 中心に ひきます。<br>「全部入り」は なんでも ひきます。')
  ]));
  w.appendChild(group('なかみ', [
    hint(`1カット ごとに、下の たなから 1つずつ くじを ひきます。<br>` +
      `ならべ方 ${LAYOUTS.length}・出かた ${FX_IN.length - 1}・ずっと ${FX_LOOP.length - 1}・` +
      `消えかた ${FX_OUT.length - 1}・字のかざり ${DECOR.length}・` +
      `うしろの色 ${BGS.length}・うしろのがら ${PAT_LIST.length - 1}・のせるかざり ${DECO_LIST.length - 1}・` +
      `つなぎ ${TRANS_OPTS.length - 1}・配色 ${PALETTES.length}。<br>` +
      `<b>たね</b>が 同じなら いつも 同じ ものが 出ます。気に入ったら ばんごうを ひかえて。`),
    hint('「おまかせ 文字」「おまかせ 背景」「おまかせ かざり」の 3段に 入ります。<br>' +
      'ひきなおすと その 2段だけ 作り直します（音や ほかの 段は そのまま）。')
  ]));
  return w;
}

/* ならべるだけ：前からの やり方 */
function plainBody(w) {
  const useBeat = beatOn() && lyUnit === 'beat';
  const ta = el('textarea'); ta.rows = 7;
  ta.placeholder = '0:00 さいしょの 行\nつぎの 行\nそのつぎの 行';
  const from = el('input'); from.type = 'number'; from.step = .1; from.value = r2(S.time);
  const each = el('input'); each.type = 'number'; each.step = useBeat ? 1 : .1; each.value = useBeat ? 4 : 2.5;
  const gap = el('input'); gap.type = 'number'; gap.step = useBeat ? 1 : .1; gap.value = 0;
  const size = el('input'); size.type = 'number'; size.step = 2; size.value = 64;

  w.appendChild(group('うたを 流しこむ', [
    hint('1行 ＝ 1まいの もじふだ。<br>行の あたまに <b>0:12</b> と 書くと そこに 置く。'),
    beatOn() ? grid('ものさし', [
      btn('拍で', 'btn-sm' + (lyUnit === 'beat' ? ' on' : ''), () => { lyUnit = 'beat'; draw(); }),
      btn('秒で', 'btn-sm' + (lyUnit === 'sec' ? ' on' : ''), () => { lyUnit = 'sec'; draw(); })
    ]) : null,
    row('はじめ', from),
    row(useBeat ? '1行ぶん（拍）' : '1行ぶん（秒）', each),
    row(useBeat ? 'すきま（拍）' : 'すきま（秒）', gap),
    row('大きさ', size),
    row(null, ta),
    grid(null, [btn('ならべる', 'btn-y', () => {
      const b = beatSec();
      const e0 = Math.max(useBeat ? .25 : .2, +each.value || (useBeat ? 4 : 2.5));
      const g0 = +gap.value || 0;
      let start = +from.value || 0;
      if (useBeat) {
        const st = b, o = S.beat.offset || 0;
        start = Math.max(0, o + Math.round((start - o) / st) * st);
      }
      const n = addLyrics(ta.value, {
        from: start,
        each: useBeat ? e0 * b : e0,
        gap: useBeat ? g0 * b : g0,
        size: +size.value || 64
      });
      if (n) {
        toast(n + '行 ならべた');
        if (!docked()) close(); else { kind = 'form'; draw(); }
      }
    })])
  ]));
  return w;
}

/* --- はやさ（BPM） --- */
const tapStore = {};
function beatBody() {
  const B = S.beat;
  const w = el('div');
  const found = [...MEDIA.values()].filter(m => m.bpm);

  const bpm = el('input'); bpm.type = 'number'; bpm.step = .1; bpm.value = B.bpm || '';
  bpm.addEventListener('change', () => { B.bpm = +bpm.value || 0; B.on = B.bpm > 0; pushUndo(); bus.all(); draw(); });
  const off = el('input'); off.type = 'number'; off.step = .01; off.value = r2(B.offset || 0);
  off.addEventListener('change', () => { B.offset = +off.value || 0; bus.all(); });

  w.appendChild(group('曲の はやさ', [
    row('BPM', bpm),
    row('あたま', off),
    grid(null, [
      btn('👆 たたいて きめる', 'btn-sm', e => {
        const v = tapTempo(tapStore);
        if (v) { B.bpm = v; B.on = true; bus.all(); draw(); toast('BPM ' + v); }
        else toast('もう一回 たたいて');
      }),
      btn('🎧 曲から さがす', 'btn-sm btn-y', () => {
        const m = found[0];
        if (!m) { toast('音の 素材を 先に とりこんで'); return; }
        B.bpm = m.bpm; B.offset = m.offset || 0; B.on = true;
        pushUndo(); bus.all(); draw();
        toast(m.name + ' から BPM ' + m.bpm);
      })
    ]),
    found.length ? hint('見つけた はやさ: ' + found.map(m => `${m.name} → ${m.bpm}`).join('<br>')) : null
  ]));

  w.appendChild(group('拍の きざみ', [
    pick('くぎり', [['0.5', '2拍ぶん'], ['1', '1拍'], ['2', '8ぶん'], ['4', '16ぶん'], ['3', '3れん']],
      B.div, v => { B.div = +v; bus.all(); }),
    pick('小節', [['2', '2拍子'], ['3', '3拍子'], ['4', '4拍子'], ['6', '6拍子'], ['8', '8拍子']],
      B.per, v => { B.per = +v; bus.all(); }),
    grid('つかう', [
      btn(B.on ? '拍に あわせる' : 'あわせない', 'btn-sm' + (B.on ? ' on' : ''),
        () => { B.on = !B.on; bus.all(); draw(); }),
      btn(B.grid ? 'すじを 出す' : 'すじは なし', 'btn-sm' + (B.grid ? ' on' : ''),
        () => { B.grid = !B.grid; bus.all(); draw(); })
    ]),
    B.bpm ? hint(`1拍 ＝ ${r2(60 / B.bpm)} 秒 ／ いまの きざみ ＝ ${r2(stepSec())} 秒`) : null
  ]));

  w.appendChild(group('拍に そろえる', [
    grid(null, [
      btn('▎いまの ふだを 拍へ', 'btn-sm', () => {
        const f = selected();
        if (!f) { toast('ふだを えらんでから'); return; }
        if (!beatOn()) { toast('さきに BPM を きめて'); return; }
        const st = stepSec(), o = S.beat.offset || 0;
        f.c.start = Math.max(0, o + Math.round((f.c.start - o) / st) * st);
        f.c.dur = Math.max(st, Math.round(f.c.dur / st) * st);
        pushUndo(); bus.all();
      }),
      btn('▤ ぜんぶ 拍へ', 'btn-sm', () => {
        if (!beatOn()) { toast('さきに BPM を きめて'); return; }
        const st = stepSec(), o = S.beat.offset || 0;
        allClips().forEach(({ c }) => {
          c.start = Math.max(0, o + Math.round((c.start - o) / st) * st);
          c.dur = Math.max(st, Math.round(c.dur / st) * st);
        });
        pushUndo(); bus.all(); toast('拍に そろえた');
      })
    ]),
    hint('そろえると、ふだの はじまりと ながさが<br>きざみの ちょうどに なる。')
  ]));
  return w;
}

/* --- しあげ（ぜんたいに かける） --- */
function masterBody() {
  const M = S.master;
  const w = el('div');
  const mr = (label, key, min, max, step, unit) =>
    range(label, M[key] === undefined ? 0 : M[key], min, max, step, unit, v => { M[key] = v; bus.stage(); });

  w.appendChild(group('下じき（うしろの 色）', [
    color('いろ', S.bg, v => { S.bg = v; bus.stage(); }),
    grid('えらぶ', [
      ['くろ', '#101010'], ['しろ', '#FFFEF7'], ['きなり', '#FBFAEC'],
      ['はいいろ', '#5c5843'], ['みどり', '#00B140'], ['あお', '#0047BB']
    ].map(([n, c]) => {
      const b = btn(n, 'btn-sm', () => { S.bg = c; pushUndo(); bus.stage(); draw(); });
      b.style.borderLeft = '10px solid ' + c;
      return b;
    })),
    hint('みどり・あおは、あとで 人を くりぬく ときの 色。<br>' +
      '時間で 色を かえたい ときは 🗂素材 の「いろの ふだ」を つかう。')
  ]));
  w.appendChild(group('画づくり', [
    mr('あかるさ', 'br', 0, 200, 1, '%'),
    mr('こさ', 'ct', 0, 200, 1, '%'),
    mr('あざやか', 'sa', 0, 200, 1, '%'),
    mr('まわり暗く', 'vignette', 0, 1, .02, ''),
    mr('ざらざら', 'grain', 0, 1, .02, ''),
    mr('色ずれ', 'rgb', 0, 1, .02, '')
  ]));
  w.appendChild(group('シネスコ（黒帯）', [
    hint('上下に 黒い 帯を かぶせて、映画の 横長（2.39：1 など）に 見せます。書き出しにも 入ります。'),
    grid('かぶせる', [
      btn((M.cine || 0) > 0 ? '✓ つけて いる' : 'つける', 'btn-sm' + ((M.cine || 0) > 0 ? ' on' : ''),
        () => { M.cine = (M.cine || 0) > 0 ? 0 : 1; pushUndo(); bus.stage(); draw(); }),
    ]),
    pick('横：縦', [['2.39', '2.39：1 シネスコ'], ['2', '2：1'], ['1.85', '1.85：1 ビスタ']],
      String(M.cineR || 2.39), v => { M.cineR = +v; pushUndo(); bus.stage(); }),
    mr('帯の 太さ', 'cine', 0, 1, .01, ''),
    hint('太さは 1 で その 比に ぴったり。まん中の 値で 帯を うすく できます。作品を はじめから 横長に したい ときは 上の 大きさで 2.39：1 を えらぶ。')
  ]));
  w.appendChild(group('こわす（グリッチ）', [
    mr('よこ ずれ', 'slice', 0, 1, .02, ''),
    mr('ブロック ずれ', 'block', 0, 1, .02, ''),
    mr('走査線', 'scan', 0, 1, .02, ''),
    mr('ひかり にじみ', 'bloom', 0, 1, .02, ''),
    mr('VHS ロール', 'vhs', 0, 1, .02, ''),
    mr('モザイク', 'mosaic', 0, 1, .02, ''),
    mr('ストロボ', 'strobe', 0, 1, .02, ''),
    mr('すなあらし', 'snow', 0, 1, .02, ''),
    mr('カラーバー', 'bars', 0, 1, .02, ''),
    hint('「よこ ずれ」「ブロック ずれ」は 拍ではなく 1/24秒 ごとに 出ます。<br>' +
      'コマ数を 上げても チラつきの はやさは 変わりません。')
  ]));
  w.appendChild(group('フィルム・ひかり', [
    mr('フィルム やけ', 'burn', 0, 1, .02, ''),
    mr('フィルム きず', 'scratch', 0, 1, .02, ''),
    mr('キラッ', 'sparkle', 0, 1, .02, ''),
    mr('レンズ フレア', 'flare', 0, 1, .02, ''),
    mr('まわり あたたかく', 'halo', 0, 1, .02, '')
  ]));
  w.appendChild(paperGroup());
  w.appendChild(transGroup());
  w.appendChild(group('コマ打ち', [
    grid('うごきの きざみ', STEPS.map(([v, n]) =>
      btn(n, 'btn-sm' + (String(S.step || 0) === v ? ' on' : ''), () => {
        S.step = +v; pushUndo(); bus.stage(); draw();
      }))),
    hint('<b>2コマ打ち</b>は 1秒に 12枚ぶんだけ 動かす。文字PV らしい カクッと した 動きに なります。<br>' +
      '<b>3コマ打ち</b>は 8枚ぶん。もっと 止め気味。<br>' +
      '書き出す コマ数（fps）とは 別ばらで、どの コマ数で 出しても 同じ 見た目に なります。<br>' +
      '音は きざまれません。')
  ]));
  w.appendChild(group('拍に のせる', [
    mr('ぴかっ', 'flash', 0, 1, .02, ''),
    mr('ゆれ', 'shake', 0, 1, .02, ''),
    mr('ズーム', 'zoom', 0, 1, .02, ''),
    mr('集中線', 'lines', 0, 1, .02, ''),
    mr('反転', 'invert', 0, 1, .02, ''),
    mr('シャッター', 'shutter', 0, 1, .02, ''),
    beatOn() ? hint(`BPM ${r2(S.beat.bpm)} の 拍ごとに 出ます。`)
      : hint('BPM を きめると 拍ごとに 出ます。<br>いまは 1秒に 2回。')
  ]));
  w.appendChild(group('きまり', [
    grid(null, [
      ['もどす', { br: 100, ct: 100, sa: 100, vignette: 0, grain: 0, rgb: 0, flash: 0, shake: 0, zoom: 0 }],
      ['フィルム', { br: 102, ct: 108, sa: 92, vignette: .45, grain: .45, rgb: 0, flash: 0, shake: 0, zoom: 0 }],
      ['ライブ', { br: 104, ct: 112, sa: 118, vignette: .3, grain: .1, rgb: .12, flash: .35, shake: .18, zoom: .25 }],
      ['ビデオ', { br: 100, ct: 104, sa: 88, vignette: .25, grain: .6, rgb: .3, flash: 0, shake: .06, zoom: 0 }],
      ['しずか', { br: 100, ct: 98, sa: 96, vignette: .2, grain: .06, rgb: 0, flash: 0, shake: 0, zoom: 0 }]
    ].map(([n, pr]) => btn(n, 'btn-sm', () => { Object.assign(S.master, pr); pushUndo(); bus.stage(); draw(); })))
  ]));
  return w;
}

/* 紙の 仕上げ（総合工房から） … 画用紙・和紙・水彩 の きめを ぜんたいに のせる */
function paperGroup() {
  const pf = S.master.paper || {};
  const cur = pf.kind || 'なし';
  const set = (o) => { S.master.paper = Object.assign({ amount: .7, blend: '乗算' }, S.master.paper || {}, o); pushUndo(); bus.stage(); draw(); };
  const kids = [
    grid('紙', PAPER_KINDS.map(k => btn(k, 'btn-sm' + (cur === k ? ' on' : ''), () => set({ kind: k }))))
  ];
  if (cur !== 'なし') {
    kids.push(grid('のせ方', PAPER_BLENDS.map(k => btn(k, 'btn-sm' + ((pf.blend || '乗算') === k ? ' on' : ''), () => set({ blend: k })))));
    kids.push(range('つよさ', pf.amount == null ? .7 : pf.amount, 0, 1, .05, '', v => { S.master.paper.amount = v; bus.stage(); }));
  }
  kids.push(hint('絵の 上に 紙の きめを のせます。水彩は 色の ふちが すこし にじみます。'));
  return group('紙の 仕上げ', kids);
}

/* --- さくひん --- */
function fileBody() {
  const w = el('div');
  const nm = el('input'); nm.type = 'text'; nm.value = (S.name && S.name !== 'むだい') ? S.name : 'douga';
  w.appendChild(group('この さくひん', [
    hint('さわる たびに じどうで ほぞんされます。<br>つぎに ひらいた とき「つづきから」で 出てきます。'),
    grid(null, [
      btn('🏠 さくひん えらびへ', 'btn-sm', () => { close(); bus.home(); }),
      btn('▶ デモを ひらく', 'btn-sm', () => { close(); bus.demo(); })
    ])
  ]));
  w.appendChild(group('ひとまとめ（素材ごと）', [
    row('名前', nm),
    grid(null, [
      btn('📦 ひとまとめに する', 'btn-y', () => bus.pack(nm.value.trim() || 'douga')),
      btn('📦 ひらく', 'btn-sm', () => $('#filePack').click())
    ]),
    hint('素材も いっしょに 1つの ファイルに 入る。<br>これ1つ 持って いけば、どの 端末でも 続きが できる。<br>そのぶん 大きい。')
  ]));
  w.appendChild(group('組み立てだけ', [
    grid(null, [
      btn('💾 保存', 'btn-sm', () => saveProject(nm.value.trim() || 'douga')),
      btn('📂 ひらく', 'btn-sm', () => $('#fileProj').click())
    ]),
    hint('かるいが、動画そのものは 入らない。<br>ひらいた あと、同じ名前の 素材を とりこめば つながる。')
  ]));
  const exq = el('select');
  [['12000000', 'きれい'], ['20000000', 'とても きれい'], ['7000000', 'ふつう'], ['3500000', 'かるい']]
    .forEach(([v, l]) => { const o = el('option', null, l); o.value = v; exq.appendChild(o); });
  const exk = el('select');
  [['mp4', 'MP4（ふつうは こっち）'], ['webm', 'WebM（通しで 録る）'],
   ['png', '連番PNG（ZIP）'], ['pngalpha', '透過PNG（ZIP・下じき なし）']]
    .forEach(([v, l]) => { const o = el('option', null, l); o.value = v; exk.appendChild(o); });
  w.appendChild(group('ようす（うまく いかない とき）', [
    stateBody(),
    grid(null, [btn('📋 うつす', 'btn-sm', () => {
      const t = stateText();
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(
        () => toast('うつしました'), () => prompt('これを おくって ください', t));
      else prompt('これを おくって ください', t);
    })])
  ]));
  w.appendChild(group('そのほか', [
    grid(null, [
      btn('📷 いまの 絵', 'btn-sm', () => { close(); $('#shot').click(); }),
      btn('🖼 サムネを 出す', 'btn-sm', () => { close(); thumbnail(bus.save); }),
      btn('🎥 WIP を 収録', 'btn-sm', () => bus.wip())
    ]),
    hint('サムネは いまの 絵を 1280×720（たてなら 720×1280）の JPG に します。<br>WIP は 作って いる 画面 そのものを 録る もの。<br>パソコンの ブラウザだけ。タブレットでは つかえない。')
  ]));
  const L = S.loop, hasLoop = !!(L && L.on && L.b > L.a);
  const exr = el('select');
  (hasLoop
    ? [['loop', 'くりかえし ' + r2(L.a) + '〜' + r2(L.b) + '秒'], ['all', 'ぜんぶ']]
    : [['all', 'ぜんぶ']])
    .forEach(([v, l]) => { const o = el('option', null, l); o.value = v; exr.appendChild(o); });
  w.appendChild(group('書き出す', [
    row('どこを', exr),
    row('きれいさ', exq),
    row('かたち', exk),
    grid(null, [btn('▶ 動画に する', 'btn-g', () => {
      if (!docked()) close();
      bus.export({ name: nm.value.trim() || 'douga', bps: +exq.value, kind: exk.value, range: exr.value });
    })]),
    hint(hasLoop ? 'くりかえしが 入って いるので、その ところ だけ 書き出せます。' : 'くりかえし（↻）で ところを えらぶと、そこ だけ 書き出せます。'),
    hint((bus.canMp4 && bus.canMp4()
      ? 'MP4 は 1コマずつ 焼く やり方。<br>長いと 時間は かかるが、コマ落ちしない。'
      : 'この ブラウザは MP4 に できないので、<br>通しで 録って WebM に します。') +
      '<br><b>連番PNG</b>は 1コマ＝1まいの 絵。<br>' +
      '<b>透過PNG</b>は 下じきを ぬらずに 焼く ので、AE などで かさねられます（音は 入りません）。')
  ]));
  return w;
}

/* --- ようす --- */
function stateText() {
  const sw = navigator.serviceWorker && navigator.serviceWorker.controller ? 'あり' : 'なし';
  const lines = [
    '版: v' + (bus.version ? bus.version() : '?'),
    'サービスワーカー: ' + sw,
    'ほぞん: ' + (storeOk() === false ? 'つかえない' : storeOk() === true ? 'つかえる' : 'まだ'),
    '素材: ' + MEDIA.size + ' こ',
    'ふだ: ' + allClips().length + ' まい',
    'MP4: ' + (bus.canMp4 && bus.canMp4() ? 'つくれる' : 'つくれない'),
    '画面: ' + window.innerWidth + '×' + window.innerHeight
  ];
  if (LOG.at) {
    lines.push('さいごの とりこみ: ' + LOG.at + ' / ' + LOG.count + ' こ');
    if (LOG.note) lines.push('　' + LOG.note);
    LOG.items.forEach(i => lines.push(
      `　${i.name} / ${Math.round(i.size / 1024)}KB / ${i.type} / ${i.kind} → ${i.state}`));
  } else {
    lines.push('さいごの とりこみ: まだ');
  }
  return lines.join('\n');
}
function stateBody() {
  const pre = el('div', 'hint');
  pre.style.whiteSpace = 'pre-wrap';
  pre.style.fontFamily = "'DotGothic16', monospace";
  pre.textContent = stateText();
  return pre;
}

/* --- せってい --- */
function settingBody() {
  const w = el('div');
  w.appendChild(group('作品の かたち', [
    pick('大きさ', [
      ['1280x720', '16:9  1280×720'], ['1920x1080', '16:9  1920×1080'],
      ['2560x1440', '16:9  2560×1440'], ['3840x2160', '16:9  3840×2160 (4K)'],
      ['1080x1920', '9:16  1080×1920 たて'], ['720x1280', '9:16  720×1280 たて'],
      ['1080x1080', '1:1  1080×1080 しかく'], ['1080x1350', '4:5  1080×1350'],
      ['1440x1080', '4:3  1440×1080'], ['1080x1440', '3:4  1080×1440'],
      ['2560x1080', '21:9  2560×1080'], ['1920x804', '2.39:1  1920×804 シネスコ'], ['1280x536', '2.39:1  1280×536 シネスコ'], ['854x480', '16:9  854×480 かるい']
    ], `${S.W}x${S.H}`, v => {
      const [w2, h2] = v.split('x').map(Number);
      S.W = w2; S.H = h2; bus.size(); bus.all();
    }),
    (() => {
      const vis = [...MEDIA.values()].filter(x => (x.kind === 'video' || x.kind === 'image') && x.w > 0);
      if (!vis.length) return hint('絵や 動画を 入れると、その 大きさに 合わせられます。');
      return grid('素材に 合わせる', vis.slice(0, 8).map(x =>
        btn(`${(x.name || '素材').slice(0, 10)} ${x.w}×${x.h}`, 'btn-sm', () => { fitToMedia(x); draw(); })));
    })(),
    pick('コマ数', [['12', '12 fps'], ['24', '24 fps'], ['30', '30 fps'], ['60', '60 fps']], S.fps, v => { S.fps = +v; bus.all(); }),
    color('下じき', S.bg, v => { S.bg = v; bus.stage(); })
  ]));
  w.appendChild(durGroup());
  w.appendChild(group('作業中の 画質', [
    grid('えらぶ', (bus.qualList ? bus.qualList() : [[1, 'きれい']]).map(([v, n]) =>
      btn(n, 'btn-sm' + (Math.abs((S.quality || 1) - v) < .02 ? ' on' : ''), () => { bus.qual(v); draw(); }))),
    hint('動画を のせると カクつく ときは かるく する。<br>' +
      '画面の 出かたが あらく なるだけで、<b>書き出す ときは いつも きれい</b>。<br>' +
      'かるく して いる あいだは、<b>さいせい中だけ</b> ざらざらと 色ずれを 休みます' +
      '（止めれば ちゃんと 見えます）。<br>' +
      '上の バーの「画質」を おしても かえられます。')
  ]));
  w.appendChild(group('タイムライン', [
    grid('くっつき', [
      btn(S.snap ? '🧲 あり' : '🧲 なし', 'btn-sm' + (S.snap ? ' on' : ''), () => { S.snap = !S.snap; bus.all(); draw(); })
    ]),
    grid('見わたす', [btn('⤢ 全体を 出す', 'btn-sm', () => bus.fit())])
  ]));
  return w;
}

/* --- まとめて えらぶ・まとめて 動かす --- */
/* ---------- 📏 ならべる（前の 総合工房と おなじ）----------
   えらんだ ふだを まとめて ならべる・時間を 順に ずらす。えらんだ 順に ならぶ */
let nrbStep = 0.25, nrbBeat = 1;
function nrbClips() {
  const ids = [...(S.selMany || [])];
  if (S.sel && !ids.includes(S.sel)) ids.push(S.sel);
  return ids.map(id => findClip(id)).filter(f => f && !f.t.lock && f.c.kind !== 'audio').map(f => f.c);
}
const nrbEven = (a, b, n, i) => n <= 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1);
const NRB = {
  row: (bs, W, H) => { const y = bs.reduce((s, o) => s + o.cy, 0) / bs.length; return bs.map((o, i) => ({ x: nrbEven(W * .15, W * .85, bs.length, i), y })); },
  col: (bs, W, H) => { const x = bs.reduce((s, o) => s + o.cx, 0) / bs.length; return bs.map((o, i) => ({ x, y: nrbEven(H * .15, H * .85, bs.length, i) })); },
  grid: (bs, W, H) => { const n = bs.length, c = Math.ceil(Math.sqrt(n * W / H)), r = Math.ceil(n / c);
    return bs.map((o, i) => ({ x: W * (i % c + .5) / c, y: H * (Math.floor(i / c) + .5) / r })); },
  ring: (bs, W, H) => { const R = Math.min(W, H) * .32;
    return bs.map((o, i) => { const a = -Math.PI / 2 + Math.PI * 2 * i / bs.length; return { x: W / 2 + Math.cos(a) * R, y: H / 2 + Math.sin(a) * R }; }); },
  spreadX: bs => { const s = bs.slice().sort((a, b) => a.cx - b.cx), a = s[0].cx, z = s[s.length - 1].cx;
    return bs.map(o => ({ x: nrbEven(a, z, s.length, s.indexOf(o)), y: o.cy })); },
  spreadY: bs => { const s = bs.slice().sort((a, b) => a.cy - b.cy), a = s[0].cy, z = s[s.length - 1].cy;
    return bs.map(o => ({ x: o.cx, y: nrbEven(a, z, s.length, s.indexOf(o)) })); },
  midX: (bs, W) => bs.map(o => ({ x: W / 2, y: o.cy })),
  midY: (bs, W, H) => bs.map(o => ({ x: o.cx, y: H / 2 }))
};
/* ---------- 🎨 背景 ----------
   前は 総合工房の 画面に 飛んで いたが、ここで えらべる ように した。
   色の ふだ（いちばん 下の 段）に がら・かざりを のせる。
   えらんで いる のが 色の ふだ なら、それを 変える */
const BG_COLORS = [['きなり', '#FBFAEC'], ['しろ', '#FFFEF7'], ['くろ', '#1E1C14'], ['きいろ', '#E1DD60'],
  ['ピンク', '#F2A0B8'], ['そら', '#BFE3F2'], ['くさ', '#B9DDB0'], ['みどり（くりぬき）', '#00B140']];
function bgClip() { const f = selected(); return f && f.c.kind === 'color' ? f.c : null; }
function addBg(set) {
  const at = S.time;
  const dur = Math.max(4, clipEnd() - at);
  const c = newClip('color', { dur });
  c.name = '背景';
  c.color = '#FBFAEC';
  Object.assign(c, set);
  const hit = t => t.clips.some(x => at < x.start + x.dur - 1e-6 && x.start < at + dur - 1e-6);
  let t = [...S.tracks].reverse().find(t => t.kind === 'video' && !t.lock && !hit(t));
  if (!t) { t = newTrack('video', '背景'); S.tracks.push(t); }
  c.start = at;
  t.clips.push(c);
  S.sel = c.id; S.selTrack = t.id;
  return c;
}
function haikeiBody() {
  const w = el('div');
  const cur = bgClip();
  const apply = (set, msg) => {
    const c = bgClip();
    if (c) Object.assign(c, set); else addBg(set);
    pushUndo(); bus.all(); toast(msg);
  };
  w.appendChild(group(cur ? 'いま えらんで いる 背景' : '背景', [hint(cur
    ? 'えらんで いる 色の ふだを 変えます。<b>新しく 足す</b> ときは ふだの えらびを 解いてから。'
    : '下から えらぶと、<b>いちばん 下の 段</b>に 背景の ふだを 足します（いまの 時こくから おわりまで）。')]));
  w.appendChild(group('いろ', [
    grid(null, BG_COLORS.map(([n, col]) => {
      const b = btn(n, 'btn-sm' + (cur && cur.color === col && !cur.grad ? ' on' : ''), () => apply({ color: col, grad: false }, '🎨 ' + n));
      b.style.borderLeft = '14px solid ' + col;
      return b;
    })),
    cur ? color('じぶんで えらぶ', cur.color, v => { cur.color = v; live(); }) : null
  ]));
  const pats = PATS.filter(p => p[0] !== 'none');
  w.appendChild(group('がら', [
    grid(null, [btn('なし', 'btn-sm' + (cur && (!cur.pat || cur.pat === 'none') ? ' on' : ''), () => apply({ pat: 'none' }, 'がら なし'))]
      .concat(pats.map(([k, n]) => btn(n, 'btn-sm' + (cur && cur.pat === k ? ' on' : ''), () => apply({ pat: k }, '🎨 ' + n))))),
    cur && cur.pat && cur.pat !== 'none' ? range('がらの こさ', cur.patAmt === undefined ? .5 : cur.patAmt, 0, 1, .05, '', v => { cur.patAmt = v; live(); }) : null,
    cur && cur.pat && cur.pat !== 'none' ? color('がらの 色', cur.patColor || '#FFFEF7', v => { cur.patColor = v; live(); }) : null,
    cur && cur.pat && cur.pat !== 'none' ? color('がらの 色 2', cur.patColor2 || '#E1DD60', v => { cur.patColor2 = v; live(); }) : null
  ]));
  const decos = DECOS.filter(p => p[0] !== 'none');
  const moving = cur && ((cur.pat && cur.pat !== 'none') || (cur.deco && cur.deco !== 'none'));
  if (moving) {
    const per = cur.patPer || 0;
    const setPer = (v, msg) => { cur.patPer = v; pushUndo(); bus.all(); draw(); if (msg) toast(msg); };
    w.appendChild(group('がらの うごき', [
      hint('<b>1周の 長さ</b> … この 秒数で もとに もどって くりかえします（つなぎ目は なめらかに）。<br><b>はやさ</b> … 動きの はやさ。'),
      grid(null, [btn('くりかえさない', 'btn-sm' + (!per ? ' on' : ''), () => setPer(0, 'くりかえさない'))]
        .concat([2, 4, 6, 8].map(sec => btn(sec + '秒で 1周', 'btn-sm' + (Math.abs(per - sec) < .05 ? ' on' : ''), () => setPer(sec, sec + '秒で 1周'))))),
      range('1周の 長さ', per || 4, .5, 30, .1, 's', v => { cur.patPer = v; live(); }),
      range('はやさ', cur.patSpd || 1, .1, 4, .05, 'x', v => { cur.patSpd = v; live(); }),
      per ? grid(null, [btn('ふだを ちょうど 周の 切れ目に', 'btn-sm', () => {
        const n = Math.max(1, Math.round(cur.dur / per));
        cur.dur = n * per; syncLinked(cur); pushUndo(); bus.all(); draw(); toast(n + '周 ぶんに しました（' + r2(cur.dur) + '秒）');
      })]) : null,
      per ? hint(`いまは ${r2(per)}秒で 1周。ふだ ${r2(cur.dur)}秒 ＝ ${r2(cur.dur / per)}周`) : null
    ]));
  }
  w.appendChild(group('上に のせる かざり', [
    grid(null, [btn('なし', 'btn-sm' + (cur && (!cur.deco || cur.deco === 'none') ? ' on' : ''), () => apply({ deco: 'none' }, 'かざり なし'))]
      .concat(decos.map(([k, n]) => btn(n, 'btn-sm' + (cur && cur.deco === k ? ' on' : ''), () => apply({ deco: k }, '✨ ' + n)))))
  ]));
  w.appendChild(group('もっと', [
    hint('動く背景（キラキラ・夜空・桜・ゆき…）・まるの 背景・部屋・360°パノラマ は、<b>総合工房の 画面</b>で 作ります（動く絵の ふだに なります）。'),
    grid(null, [btn('✨ 総合工房で 背景を 作る', 'btn-sm', () => runTool('bg', { fresh: true }))])
  ]));
  return w;
}

function narabeBody() {
  const w = el('div');
  const cs = nrbClips();
  const need = () => toast('ふだを 2まい いじょう えらんでね（☑ えらぶ）');
  const done = msg => { pushUndo(); bus.all(); toast(msg); };
  w.appendChild(group('えらんだ ふだ', [hint(cs.length >= 2
    ? `<b>${cs.length}まい</b>を ならべます。えらんだ 順に ならびます。`
    : 'タイムラインで ふだを 2まい いじょう えらんでから つかいます（☑ えらぶ）。')]));
  const g = el('div', 'nrb-grid');
  [['⋯', 'よこ 一列', 'row'], ['⋮', 'たて 一列', 'col'], ['▦', '格子', 'grid'], ['◯', '円', 'ring'],
   ['↔', 'よこの 間を そろえる', 'spreadX'], ['↕', 'たての 間を そろえる', 'spreadY'],
   ['┃', 'よこの まん中', 'midX'], ['━', 'たての まん中', 'midY']].forEach(([ic, name, key]) => {
    const b = el('button', 'nrb-b'); b.type = 'button';
    b.append(el('b', null, ic), el('span', null, name));
    b.onclick = () => {
      const list = nrbClips();
      if (list.length < 2) return need();
      const bs = list.map(c => ({ c, cx: S.W / 2 + c.x, cy: S.H / 2 + c.y }));
      const to = NRB[key](bs, S.W, S.H);
      bs.forEach((o, i) => { o.c.x = r2(to[i].x - S.W / 2); o.c.y = r2(to[i].y - S.H / 2); });
      done('📏 ' + name);
    };
    g.appendChild(b);
  });
  w.appendChild(group('ならべる', [g]));

  const bt = beatOn() ? beatSec() : 0;
  const gap = () => bt ? bt * nrbBeat : nrbStep;
  const stagger = from => {
    const list = nrbClips();
    if (list.length < 2) return false;
    const base = from == null ? list[0].start : from;
    list.forEach((c, i) => { c.start = Math.max(0, +(base + gap() * i).toFixed(4)); syncLinked(c); });
    return true;
  };
  w.appendChild(group('時間', [
    bt ? range('ずらす 間', nrbBeat, .25, 4, .25, '拍', v => { nrbBeat = v; })
       : range('ずらす 間', nrbStep, .05, 2, .05, '秒', v => { nrbStep = v; }),
    bt ? null : hint('曲の はやさ（BPM）を 入れると 拍ごとに ずらせます'),
    grid(null, [
      btn('⏱ 順に ずらす', 'btn-y', () => stagger() ? done('順に ずらしました') : need()),
      btn('▶ いまから 順に', 'btn-sm', () => stagger(S.time) ? done('いまの 時こくから 順に ならべました') : need())
    ]),
    grid(null, [
      btn('⇤ 出る 時こくを そろえる', 'btn-sm', () => {
        const list = nrbClips(); if (list.length < 2) return need();
        list.forEach(c => { c.start = list[0].start; syncLinked(c); }); done('はじめの 1まいに そろえました');
      }),
      btn('⟷ 長さを そろえる', 'btn-sm', () => {
        const list = nrbClips(); if (list.length < 2) return need();
        list.slice(1).forEach(c => {
          const m = c.mid ? MEDIA.get(c.mid) : null;
          let d = list[0].dur;
          if (m && m.kind !== 'image' && isFinite(m.dur)) d = Math.min(d, (m.dur - (c.inp || 0)) / (c.speed || 1));
          c.dur = d; syncLinked(c);
        });
        done('はじめの 1まいの 長さに そろえました');
      })
    ])
  ]));
  return w;
}

function pickBody() {
  const w = el('div');
  const got = selectedAll();
  const n = got.length;
  const ids = () => got.map(x => x.c.id);
  const after = (msg) => { pushUndo(); bus.all(); draw(); if (msg) toast(msg); };
  const mine = () => selectedAll().filter(x => !x.t.lock);

  w.appendChild(group('いま えらんで いる もの', [
    hint(n
      ? `<b>${n}まい</b>。` + (n > 1
        ? 'どれか 1まいを つかんで うごかすと、<b>ぜんぶ いっしょに</b> うごきます。'
        : 'もう すこし えらぶと まとめて うごかせます。')
      : 'タイムラインの ふだを さわると えらべます。<br>もう一度 さわると はずれます。'),
    n ? hint(got.slice(0, 12).map(x =>
      `${r2(x.c.start)}s ${(x.c.kind === 'text' ? (x.c.text.str || '').split('\n')[0] : x.c.name) || 'ふだ'}`
    ).join(' / ') + (n > 12 ? ` …ほか ${n - 12}まい` : '')) : null,
    n ? grid(null, [btn('▣ シーンに まとめる', 'btn-sm btn-y', groupScene)]) : null
  ]));

  w.appendChild(group('まとめて えらぶ', [
    grid(null, [
      btn('▶ いまの ところから 右 ぜんぶ', 'btn-y', () => {
        const t = S.time;
        setMany(allClips().filter(({ c, t: tr }) => !tr.lock && c.start >= t - 1e-6).map(x => x.c.id));
        after(`${(S.selMany || []).length}まい えらんだ`);
      }),
      btn('◀ いまの ところから 左 ぜんぶ', 'btn-sm', () => {
        const t = S.time;
        setMany(allClips().filter(({ c, t: tr }) => !tr.lock && c.start < t).map(x => x.c.id));
        after(`${(S.selMany || []).length}まい えらんだ`);
      })
    ]),
    grid(null, [
      btn('この 段 ぜんぶ', 'btn-sm', () => {
        const tr = S.tracks.find(x => x.id === S.selTrack) || (got[0] && got[0].t);
        if (!tr) { toast('段が きまって いない'); return; }
        setMany(tr.clips.map(c => c.id));
        after(`${tr.name} を ${tr.clips.length}まい えらんだ`);
      }),
      btn('この 段の 右 ぜんぶ', 'btn-sm', () => {
        const tr = S.tracks.find(x => x.id === S.selTrack) || (got[0] && got[0].t);
        if (!tr) { toast('段が きまって いない'); return; }
        const t = S.time;
        setMany(tr.clips.filter(c => c.start >= t - 1e-6).map(c => c.id));
        after(`${(S.selMany || []).length}まい えらんだ`);
      })
    ]),
    grid(null, [
      btn('ぜんぶ', 'btn-sm', () => {
        setMany(allClips().filter(({ t }) => !t.lock).map(x => x.c.id));
        after(`${(S.selMany || []).length}まい えらんだ`);
      }),
      btn('えらびを 解く', 'btn-sm btn-p', () => { S.selMany = []; after('解いた'); })
    ]),
    hint('「右 ぜんぶ」は <b>いまの 時こく（さいせい位置）より 後ろ</b>の ふだ。<br>' +
      '後半を まとめて ずらす ときに つかいます。')
  ]));

  if (n) {
    const shift = (d) => {
      const list = mine();
      if (!list.length) { toast('うごかせる ふだが ない'); return; }
      const minS = Math.min(...list.map(x => x.c.start));
      const dd = Math.max(d, -minS);
      list.forEach(x => { x.c.start = Math.max(0, r2(x.c.start + dd)); });
      after(`${r2(dd)}秒 ずらした`);
    };
    w.appendChild(group('まとめて ずらす', [
      grid('うしろへ', [
        btn('+0.1s', 'btn-sm', () => shift(.1)),
        btn('+0.5s', 'btn-sm', () => shift(.5)),
        btn('+1s', 'btn-sm', () => shift(1)),
        btn('+1拍', 'btn-sm', () => shift(beatOn() ? beatSec() : .5))
      ]),
      grid('まえへ', [
        btn('-0.1s', 'btn-sm', () => shift(-.1)),
        btn('-0.5s', 'btn-sm', () => shift(-.5)),
        btn('-1s', 'btn-sm', () => shift(-1)),
        btn('-1拍', 'btn-sm', () => shift(beatOn() ? -beatSec() : -.5))
      ]),
      grid(null, [
        btn('いまの ところへ そろえる', 'btn-sm', () => {
          const list = mine();
          if (!list.length) return;
          const minS = Math.min(...list.map(x => x.c.start));
          const d = S.time - minS;
          list.forEach(x => { x.c.start = Math.max(0, r2(x.c.start + d)); });
          after('そろえた');
        })
      ])
    ]));

    w.appendChild(group('まとめて そのほか', [
      grid(null, [
        btn('すきまを つめる', 'btn-sm', () => {
          const byTrack = new Map();
          mine().forEach(x => {
            if (!byTrack.has(x.t)) byTrack.set(x.t, []);
            byTrack.get(x.t).push(x.c);
          });
          byTrack.forEach((cs, tr) => {
            cs.sort((a, b) => a.start - b.start);
            let t = cs[0].start;
            cs.forEach(c => { c.start = r2(t); t += c.dur; });
          });
          after('つめた');
        }),
        btn('ながさを そろえる', 'btn-sm', () => {
          const list = mine();
          if (list.length < 2) { toast('2まい いじょう えらんで'); return; }
          const d = list[0].c.dur;
          list.forEach(x => { x.c.dur = d; });
          after(`${r2(d)}秒 に そろえた`);
        })
      ]),
      grid(null, [
        btn('🗑 まとめて けす', 'btn-sm btn-p', () => {
          const list = mine();
          if (!list.length) return;
          list.forEach(x => { x.t.clips = x.t.clips.filter(c => c !== x.c); });
          S.selMany = []; S.sel = null;
          after(`${list.length}まい けした`);
        })
      ]),
      hint('かぎの かかった 段の ふだは さわりません。')
    ]));
  }
  return w;
}

/* --- カット間の つなぎ --- */
function transGroup() {
  const list = Array.isArray(S.trans) ? S.trans : [];
  const items = [];
  if (!list.length) {
    items.push(hint('いまは つなぎが ありません。<br>' +
      '🎵うた の「おまかせ 組み立て」で カットを 組むと、切れ目に 入ります。'));
  } else {
    items.push(hint(`${list.length}か所 に 入って います。おすと その 切れ目に とびます。`));
    const g = el('div', 'grid');
    list.slice()
      .sort((a, b) => a.at - b.at)
      .forEach(x => {
        const nm = (TRANS_OPTS.find(o => o[0] === x.kind) || [x.kind, x.kind])[1];
        g.appendChild(btn(`${r2(x.at)}s ${nm}`, 'btn-sm', () => { bus.seek(x.at); }));
      });
    items.push(g);
    items.push(grid('まとめて', [
      btn('みじかく', 'btn-sm', () => {
        list.forEach(x => x.dur = Math.max(.06, (x.dur || .25) * .7));
        pushUndo(); bus.all(); draw();
      }),
      btn('ながく', 'btn-sm', () => {
        list.forEach(x => x.dur = Math.min(1.2, (x.dur || .25) * 1.4));
        pushUndo(); bus.all(); draw();
      }),
      btn('ぜんぶ けす', 'btn-sm btn-p', () => { S.trans = []; pushUndo(); bus.all(); draw(); })
    ]));
  }
  return group('カット間の つなぎ', items);
}

/* --- 作品の ながさ --- */
function durGroup() {
  const fixed = S.dur > 0;
  const end = r2(clipEnd());
  const items = [
    grid('きめかた', [
      btn('ふだに 合わせる', 'btn-sm' + (fixed ? '' : ' on'), () => {
        S.dur = 0; pushUndo(); bus.all(); draw();
      }),
      btn('秒数を きめる', 'btn-sm' + (fixed ? ' on' : ''), () => {
        S.dur = S.dur > 0 ? S.dur : end; pushUndo(); bus.all(); draw();
      })
    ])
  ];
  if (fixed) {
    items.push(num('ながさ（秒）', r2(S.dur), .1, v => {
      S.dur = Math.max(.1, +v || .1); bus.all(); draw();
    }));
    items.push(grid(null, [
      btn('ふだの おわりに 合わせる', 'btn-sm', () => { S.dur = end; pushUndo(); bus.all(); draw(); }),
      btn('いまの ところまで', 'btn-sm', () => {
        S.dur = Math.max(.1, r2(S.time)); pushUndo(); bus.all(); draw();
      })
    ]));
    items.push(hint(`いまの きまり： <b>${r2(S.dur)}秒</b>。` +
      (end > S.dur + .01
        ? `<br>ふだは ${end}秒まで あるので、<b>${r2(end - S.dur)}秒ぶんは 書き出されません</b>。`
        : '')));
  } else {
    items.push(hint(`ふだの おわり（いま <b>${end}秒</b>）が そのまま ながさに なります。`));
  }
  items.push(hint('ここで きめた ながさで <b>書き出し・さいせい</b>が おわります。<br>' +
    'みじかく きめても ふだは 消えません。もどせば また 出ます。'));
  return group('作品の ながさ', items);
}

/* --- つかいかた --- */
function keysBody() {
  const w = el('div');
  const K = [
    ['スペース', 'さいせい／とめる'],
    ['← →', '1コマ もどる／すすむ'],
    ['Shift + ← →', '1秒 もどる／すすむ'],
    ['Home ／ End', 'さいしょへ／おわりへ'],
    ['S', 'いまの ところで 切る'],
    ['Delete', 'えらんだ ふだを けす'],
    ['Ctrl + D', 'えらんだ ふだを ふやす'],
    ['Ctrl + Z', 'もどす'],
    ['Ctrl + Shift + Z ／ Ctrl + Y', 'やりなおし'],
    ['Ctrl + S', '保存'],
    ['Ctrl + Shift + S', '別名で 保存'],
    ['＋ ／ －', '時間じくを ひろげる／ちぢめる'],
    ['H（おして いる 間）', 'わくと つまみを かくす'],
    ['Esc', 'えらぶのを やめる']
  ];
  const tb = el('div', 'keylist');
  K.forEach(([k, d]) => {
    const r = el('div', 'keyrow');
    r.appendChild(el('kbd', null, k));
    r.appendChild(el('span', null, d));
    tb.appendChild(r);
  });
  w.appendChild(group('キー（PC で つかう とき）', [tb]));
  w.appendChild(group('指（タブレット）', [hint(
    '<b>2本指で トン</b> … もどす<br><b>3本指で トン</b> … やりなおし<br>' +
    '<b>2本指で つまむ</b> … 画面や 時間じくの 大きさ<br>' +
    '<b>全体図</b>（タイムラインの 下）を なぞる … 見る ところを とぶ')]));
  return w;
}
function helpBody() {
  const w = el('div', 'doc');
  w.innerHTML = `
  <p>動画工房の 編集に、総合工房の「動く絵」（レイヤー・パペット・ミニSpine・文字）を 足した 道具です。</p>
  <p><b>🏃 動く絵</b> … 左の「動く絵」から 置く。ふだを えらんで「✏ 中を なおす」で 総合工房が 上に ひらき、
  おわったら 上の「◀ 動画に もどる」。なおした ぶんは ↶ で もどせます。</p>
  <p><b>◆ キーフレーム</b> … ふだの かたちの 行の ◇ を おすと、その 時間に キーを 打てます。時間を 動かして 値を かえると
  そこにも キーが できて、あいだが 動きます。ふだの 上の ◆ を おすと その 時間へ とびます。</p>
  <p><b>数字の 欄</b> … 100*2・(1+2)*3・50%・30° の ように 計算や 単位も 打てます。数字の ボタンで「+30」と 打つと いまの 数に たします。</p>
  <p><b>↗ 総合工房へ</b> … 左の 列の いちばん下の なかま（↗ の しるしの ある 道具と 上の 🦴）は、
  総合工房の 画面に 切りかわります。ほかの 道具は この 画面の 中で おわります。</p>
  <p><b>保存</b> … PC で 動かして いる ときは 上の「新規／保存／別名で保存／作品一覧」で PC に 保存（Ctrl+S）。
  PC と タブレットで 同じ 作品が 開けます。ネットの 公開版では ブラウザの 中だけに 自動で しまいます。</p>
  <p><b>はじめての ときは デモから。</b> 上の「総合工房」を おして
  「▶ デモを ひらく」。曲も 歌詞も 入って いるので、▶ を おすだけで 見られます。</p>
  <h3>1. 入れる</h3>
  <ul><li>左の <b>＋ついか</b>、または 画面に そのまま おとす。
  えらんだ ものは <b>そのまま タイムラインに ならびます</b>
  （音は 音の段、絵と 動画は 映像の段）</li>
  <li>PSD も 入ります。入れる ときに「1まいに する／フォルダごと／レイヤーごと」を えらべます（わけると 1つずつ 段に 入り、位置も 重なり順も PSD の まま）</li>
  <li><b>すける もの</b>（アニメ工房の「すける GIF」、すける WebM、すける PNG）は
  すけた まま 重なります。うごく GIF は コマの まま うごきます</li>
  <li>もう一度 おなじ ものを 置きたい ときは <b>🗂素材</b> から <b>＋おく</b>。
  引っぱって 好きな ところに 置いても いい</li>
  <li>札の 下の ✏ ⇄ ⤓ 🗑 で 名前がえ・差し替え・取り出し・けす</li></ul>
  <h3>2. 曲の はやさに のせる</h3>
  <ul><li>音を 入れると <b>BPM を じどうで さがす</b>。🥁はやさ で 直せる</li>
  <li>きまると タイムラインに <b>小節の すじ</b>が 出て、ふだが 拍に くっつく</li>
  <li>時間の 数字を おすと <b>小節:拍</b> と コマ数に かわる</li>
  <li>🥁はやさ の「ぜんぶ 拍へ」で ならんだ ふだを そろえられる</li></ul>
  <h3>3. ならべる</h3>
  <ul><li>ふだの まん中を つかむと うごく。<b>左右の つまみ</b>で ながさ</li>
  <li>上下の 段へ 引っぱると 段を うつれる（音は 音の段だけ）</li>
  <li><b>✂きる</b>を えらぶと、さわった ところで 切れる</li>
  <li>🔁 で えらんだ ふだの ところだけ くりかえし 見られる</li>
  <li>段の 🔓 を おすと かぎが かかって うごかなく なる</li>
  <li>音を 止めたい ときは その段の <b>🔊</b>。映像の段は <b>👁</b> でも 音ごと 止まります</li></ul>
  <h3>4. もじ と うた</h3>
  <ul><li>🅰もじ で 1まい。<b>🎵うた</b> は 1行ずつ まとめて 流しこむ
  （拍で ならべられる。行の あたまに <b>0:12</b> と 書くと そこに 置く）</li>
  <li>出かた 23種・ずっと つづく うごき 12種・消えかた 9種。
  「ずっと」も 出る 尺も <b>拍に のる</b></li>
  <li>出る <b>じゅんばん</b>（あたまから・おしりから・まん中から・外から・ばらばら）と
  <b>うごきかた</b>（すっと止まる・いきすぎ・ばね など）を えらべる</li>
  <li><b>たて書き</b>・カーブ・文字づめ・字あき・行あき・かたむき・反転</li>
  <li><b>グラデーション</b>・ふち・<b>かげ</b>・<b>ひかり</b>（グロー）</li>
  <li><b>1文字ずつ</b> 位置・大きさ・かたむきを 手で 直せます。
  「いじる」に すると 字ごとに わくが 出るので、画面の 中で じかに ドラッグ</li>
  <li>歌詞に 合う 書たいが 20種。手もちの 書たい（ttf・otf）も 入れられる</li></ul>
  <h3>5. うごきの あと</h3>
  <ul><li>動画・画像・色の ふだにも <b>うごきの あと</b>（モーションブラー）が つけられます。
  ズームや 下から 出す ときに かけると、はやい うごきが なめらかに 見えます</li></ul>
  <h3>6. しあげ</h3>
  <ul><li>🎛しあげ は 画ぜんたいに かける。まわり暗く・ざらざら・色ずれ</li>
  <li>よこずれ・ブロックずれ・走査線・ひかりにじみ で こわせる</li>
  <li>ぴかっ・ゆれ・ズーム・集中線・反転は <b>拍ごと</b>に 出る</li>
  <li><b>コマ打ち</b>：2コマ打ちに すると 文字PV らしい カクッと した 動きに なる。
  書き出す コマ数とは 別ばら</li>
  <li><b>カット間の つなぎ</b>：ワイプ・アイリス・市松 など 18種。
  🎵うた で 組み立てると 切れ目に 入る</li>
  <li>🎨 いろの ふだ で 下じきの 色を 時間で かえられる</li></ul>
  <h3>まとめて えらぶ</h3>
  <ul><li>ひだりの <b>☑えらぶ</b> を おすと、ふだを さわる たびに 出し入れ できる</li>
  <li>「<b>いまの ところから 右 ぜんぶ</b>」で 後半を まとめて えらべる</li>
  <li>えらんだ うちの どれかを つかんで うごかすと <b>ぜんぶ いっしょに</b> うごく</li>
  <li>ボタンで <b>+1拍 ずつ ずらす</b>・すきまを つめる・ながさを そろえる も できる</li></ul>
  <h3>7. 指の わざ</h3>
  <ul><li>絵を じかに ドラッグ。四すみの <b>まる</b>で 大きさと かたむき</li>
  <li><b>2本指</b>で 画面を ずらす・つまんで 大きく／小さく。
  なにも 無い ところを 1本指で なぞっても ずらせます</li>
  <li>わくの <b>外</b>も うっすら 見えます。はみ出した ところも つかめます</li>
  <li>上の <b>⤢</b> で もとの 大きさに もどります</li>
  <li><b>2本指で トン</b> … もどす　<b>3本指で トン</b> … やりなおし</li>
  <li>タイムラインを <b>2本指で つまむ</b> … 時間じくの のびちぢみ</li></ul>
  <h3>8. カクカク する とき</h3>
  <ul><li>上の バーの <b>画質</b> を おして かるく する。
  きれい → ふつう → かるい → とても かるい の じゅんに 切りかわります</li>
  <li>画面が あらく なるだけで、<b>書き出す ものは いつも きれい</b></li>
  <li>かるく して いる あいだは、さいせい中だけ ざらざらと 色ずれを 休みます</li></ul>
  <h3>9. 出す</h3>
  <ul><li>右上の <b>▶書き出す</b> → <b>MP4</b>（1コマずつ 焼く。コマ落ちしない）</li>
  <li>できない ブラウザでは 通しで 録って WebM に なる</li>
  <li>📷 で いまの 絵を PNG に</li>
  <li><b>📦 ひとまとめ</b> は 素材ごと 1ファイル。これを 持って いけば 続きが できる</li>
  <li>組み立てだけの 保存（JSON）は かるいが 素材が 入らない</li></ul>
  <h3>10. こまかい 道具</h3>
  <ul><li>さいせいバーの <b>■</b> … 止めて、さいせいを はじめた ところへ もどる。となりは いまの <b>コマ番号</b>と <b>拍の 点</b>（小節:拍）</li>
  <li>タイムラインの 下 … <b>ズームの つまみ</b>（よこに なぞる）・<b>⇔</b> ぜんぶ 見る・<b>全体図</b>（なぞると その ところへ とぶ）・いまの ようす・<b>⌨</b> キーの 一覧</li>
  <li>ふだの <b>かたち</b> … おく・よこ たての のび（🔗で いっしょ）・たて回転／よこ回転・ななめ・反転。行の <b>↺</b> で その 行だけ もとに もどる</li>
  <li>色の 欄の <b>💧</b> … 画面の 色を タップで ひろう</li>
  <li>📦素材 … 音は 波形・<b>▶ 試し聞き</b>・<b>🥁</b> その 曲の BPM に する</li>
  <li>上の <b>くわしく／かんたん</b> … かんたん に すると よく つかう 道具だけに なる</li>
  <li>さくひん → そのほか の <b>🖼 サムネを 出す</b> … いまの 絵を 1280×720 の JPG に</li></ul>
  <h3>ホーム画面に 置く</h3>
  <p>ブラウザの めにゅうから「ホーム画面に 追加」すると、
  ふつうの アプリと 同じ 顔で ひらく。</p>`;
  return w;
}
