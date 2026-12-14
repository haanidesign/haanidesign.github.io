/* ✦ 動く絵 ―― 総合工房の 作品（レイヤー・パペット・ミニSpine・文字…）を
   動画の ふだ 1まいと して 置く。

   ふだの 中身は c.ug = { key, doc, loop, noBg }。
     key  … S.ugp[key] に 総合工房の 作品 そのもの（絵も dataURL で 中に 入って いる）。
            もどす 記録に 大きな 絵を 何度も 入れない ように、作品は わきに おき、
            なおす たびに 新しい key に する（前の key は そのまま 残す）
     doc  … 総合工房の 端末の 中の ほぞん先（なおす ときに つかう ばんごう）
     loop … ふだの ほうが 長い とき、くりかえすか

   えがくのは 総合工房の えがき方を そのまま つかう。
   なおす ときは 総合工房を この 画面の 上に ひらき、もどる ときに 読みとる。 */
import { S, clamp, toast, snap as pushUndo, newClip, freeLane, freeSlot, findClip, undo } from './state.js?v=126';
import { bus } from './bus.js?v=126';
import { MEDIA } from './media.js?v=126';
import { createRenderer } from '../../sougou-kobo/js/render/renderer.js?v=477';
import { S as KS, plain } from '../../sougou-kobo/js/state.js?v=477';

const KDB = 'sougou-kobo';

export const projOf = c => (c && c.ug && S.ugp && S.ugp[c.ug.key]) || null;
/** 🦴 ミニSpine で 作った 動きが 入って いる 動く絵か（キャラと つながった レイヤーが ある） */
export const hasSpine = c => { const pj = c && c.kind === 'ugoku' && projOf(c); return !!(pj && (pj.layers || []).some(l => l.spine)); };
let kn = 0;
function putProj(proj) {
  if (!S.ugp) S.ugp = {};
  const key = 'p' + Date.now().toString(36) + (kn++).toString(36) + Math.random().toString(36).slice(2, 5);
  S.ugp[key] = proj;
  return key;
}
/** 保存する ときに 入れる 分だけ（いま 使って いる 作品） */
export function usedUgp() {
  const out = {};
  const walk = tracks => (tracks || []).forEach(t => t.clips.forEach(c => {
    if (c.kind === 'ugoku' && c.ug && S.ugp && S.ugp[c.ug.key] && !out[c.ug.key]) out[c.ug.key] = plain(S.ugp[c.ug.key]);
  }));
  walk(S.edit && S.edit.length ? S.edit[0].tracks : S.tracks);
  Object.values(S.scenes || {}).forEach(sc => walk(sc.tracks));
  walk(S.tracks);
  return out;
}

/* ---------- 総合工房の 端末の 中の ほぞん（読み書き） ---------- */
function kopen() {
  return new Promise((ok, ng) => {
    const r = indexedDB.open(KDB, 2);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('doc')) db.createObjectStore('doc');
      if (!db.objectStoreNames.contains('docs')) db.createObjectStore('docs', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ng(r.error);
  });
}
function krun(mode, fn) {
  return kopen().then(db => new Promise((ok, ng) => {
    const tx = db.transaction('docs', mode);
    const req = fn(tx.objectStore('docs'));
    tx.oncomplete = () => { db.close(); ok(req ? req.result : undefined); };
    tx.onerror = () => { db.close(); ng(tx.error); };
  }));
}
export const listKobo = () => krun('readonly', st => st.getAll())
  .then(a => (a || []).sort((x, y) => (y.at || 0) - (x.at || 0)));
const loadKobo = id => krun('readonly', st => st.get(id));
const saveKobo = (id, proj) => krun('readwrite', st => st.put({ id, at: Date.now(), name: proj.name || 'むだい', proj }));

/** 総合工房の まっさらな 作品（動画と おなじ 大きさ） */
function blankProj(name) {
  return {
    ver: 1, name: name || '動く絵', w: S.W, h: S.H, fps: S.fps || 30, duration: 4,
    bg: '#FFFEF7', beat: { bpm: 0, offset: 0, snap: true }, layers: [], assets: {}
  };
}

/* ---------- えがく ---------- */
const pads = new Map();     // clip id -> { cv, R }
function padOf(c, w, h) {
  let p = pads.get(c.id);
  if (!p) { const cv = document.createElement('canvas'); p = { cv, R: createRenderer(cv) }; pads.set(c.id, p); }
  if (p.cv.width !== w || p.cv.height !== h) { p.cv.width = w; p.cv.height = h; }
  return p;
}
/** 中の 作品が 1周で もとに もどる 長さ（秒）。
   動く背景（キラキラ・桜…）は その「1周の 長さ」、流れる もようは ひとマス ずれる 長さ、
   ほかは 作品の 長さ。ここで くりかえすと つなぎ目が 出ない */
export function ugCycle(pj) {
  if (!pj) return 1;
  const ls = pj.layers || [];
  const ug = ls.find(l => l.kind === 'ugoku' && l.ugoku && l.visible !== false);
  if (ug) return Math.max(.5, ug.ugoku.loop || 6);
  const pt = ls.find(l => l.bgPattern && l.loop && l.loop.to > 0);
  if (pt && !ls.some(l => l !== pt && l.tracks && Object.keys(l.tracks).length)) return pt.loop.to;
  return Math.max(.05, pj.duration || 1);
}
/** 🦴 ミニSpine の 動き 1周の 秒数（なければ 0） */
export function spineCycle(pj) {
  const l = pj && (pj.layers || []).find(x => x.spine && x.loop && x.loop.to > x.loop.from);
  return l ? l.loop.to - l.loop.from : 0;
}
/* 動画に はじめて ミニSpine を 入れた ときだけ、ふだと 動画の 長さを その 1周に する。
   2本目 から は さわらない */
function eachClip(fn) {
  const walk = ts => (ts || []).forEach(t => t.clips.forEach(fn));
  walk(S.tracks);
  Object.values(S.scenes || {}).forEach(sc => walk(sc.tracks));
}
export function fitFirstSpine(c) {
  let other = false;
  eachClip(x => { if (x !== c && hasSpine(x)) other = true; });
  if (other) return 0;
  const per = spineCycle(projOf(c)) / (c.speed || 1);
  if (!(per > .05)) return 0;
  const end = c.start + per;
  c.dur = per; c.inp = 0;
  // 下に しいて ある 背景の 色ふだ も いっしょに そろえる
  eachClip(x => {
    if (x !== c && x.kind === 'color' && x.start <= c.start + .01 && x.start + x.dur > end) x.dur = Math.max(.1, end - x.start);
  });
  // 長さを きめて いる ときだけ きめなおす（ふだんは ふだの おわりが 動画の おわり。あとから 足せば のびる）
  if (S.dur > 0) S.dur = end;
  return per;
}
/** 動画の 上で 1周に かかる 秒数（はやさ こみ） */
export const ugPeriod = c => ugCycle(projOf(c)) / (c.speed || 1);
/** 動く絵の 中の 時間 */
export function ugTime(c, lt) {
  const pj = projOf(c);
  const d = ugCycle(pj);
  let t = lt * (c.speed || 1) + (c.inp || 0);
  if (c.ug.loop !== false) t = ((t % d) + d) % d;
  else t = clamp(t, 0, d - 1e-3);
  return t;
}
/* 動く絵の 中の 絵（assets）は、総合工房の 中では S.imgs に 読みこんで ある。
   動画の 画面は 別の ページ なので、ここでも 読みこむ（読みおわったら 描きなおす） */
const loading = new Map();   // asset id -> Promise
function ensureImgs(pj) {
  const as = pj && pj.assets;
  if (!as) return;
  const imgs = KS.imgs || (KS.imgs = {});
  for (const a of Object.values(as)) {
    if (!a || !a.src || imgs[a.id] || loading.has(a.id)) continue;
    const pr = new Promise(ok => {
      const im = new Image();
      im.onload = () => { imgs[a.id] = im; loading.delete(a.id); pads.clear(); bus.stage(); ok(); };
      im.onerror = () => { loading.delete(a.id); ok(); };
      im.src = a.src;
    });
    loading.set(a.id, pr);
  }
}
/** 書き出す 前に、動く絵の 中の 絵を ぜんぶ 読みおえる */
export async function ugokuReady() {
  for (const k in (S.ugp || {})) ensureImgs(S.ugp[k]);
  await Promise.all([...loading.values()]);
}
/** G の 原点が ふだの まんなか。総合工房の 絵を おさめて えがく */
export function drawUgoku(G, c, lt, q) {
  const pj = projOf(c);
  if (!pj || !pj.w || !pj.h) return;
  ensureImgs(pj);
  const { w, h } = ugSize(c);
  const k = clamp((q || 1) * Math.max(w / pj.w, h / pj.h), .05, 2);
  const pw = Math.max(1, Math.round(pj.w * k)), ph = Math.max(1, Math.round(pj.h * k));
  const p = padOf(c, pw, ph);
  const keep = KS.proj, keepT = KS.time, keepP = KS.playing;
  try {
    KS.proj = pj; KS.time = ugTime(c, lt); KS.playing = S.playing;
    p.R.draw(pj, null, KS.time, { x: 0, y: 0, z: 1 }, { forExport: true, scale: k, noBg: !!c.ug.noBg });
  } catch (e) { /* 1コマ だけ えがけなくても 止めない */ }
  finally { KS.proj = keep; KS.time = keepT; KS.playing = keepP; }
  try { G.drawImage(p.cv, -w / 2, -h / 2, w, h); } catch (e) { }
}
/** 画面の 上での 大きさ（おさめ方に したがう） */
export function ugSize(c) {
  const pj = projOf(c);
  const sw = (pj && pj.w) || S.W, sh = (pj && pj.h) || S.H;
  if (c.fit === 'fill') return { w: S.W, h: S.H };
  const s = c.fit === 'cover' ? Math.max(S.W / sw, S.H / sh) : Math.min(S.W / sw, S.H / sh);
  return { w: sw * s, h: sh * s };
}

/* ---------- 足す ---------- */
export function addUgoku(proj, at = S.time, noBg = true) {
  // 動く背景などは 1周の 切れ目で おわる 長さに する（おわりで ぷつっと とばない）
  const cyc = ugCycle(proj), d0 = Math.max(.3, proj.duration || 4);
  const dur = Math.abs(cyc - d0) > .01 && cyc >= .5 ? Math.max(1, Math.round(d0 / cyc)) * cyc : d0;
  const c = newClip('ugoku', { name: proj.name && proj.name !== 'むだい' ? proj.name : '動く絵', dur });
  c.ug = { key: putProj(proj), doc: null, loop: true, noBg };
  const t = freeLane('video', [{ start: at, dur: c.dur }]);
  c.start = freeSlot(t, at, c.dur);
  t.clips.push(c);
  S.sel = c.id; S.selTrack = t.id;
  pushUndo(); bus.all(); bus.reveal(c.id);
  return c;
}
export async function addUgokuFrom(id, at) {
  const rec = await loadKobo(id);
  if (!rec || !rec.proj) { toast('ひらけませんでした'); return null; }
  return addUgoku(JSON.parse(JSON.stringify(rec.proj)), at, false);
}
/* まっさらで 足して、なにも 入れずに もどった ときは ふだごと なかった ことに する */
const blankIds = new Set();
export function addUgokuBlank(at) { const c = addUgoku(blankProj(), at, true); if (c) blankIds.add(c.id); return c; }

/* ---------- なおす（総合工房を 上に ひらく） ---------- */
let open = null;
export async function editUgoku(c, tool, page, redo) {
  if (!c || c.kind !== 'ugoku' || open) return;
  const id = c.ug.doc || ('ug_' + c.id);
  c.ug.doc = id;
  const pj = projOf(c);
  if (!pj) { toast('中身が 見つからない'); return; }
  await saveKobo(id, plain(pj));
  const box = document.createElement('div');
  box.className = 'ugbox';
  const fr = document.createElement('iframe');
  fr.src = '../sougou-kobo/index.html?embed=' + encodeURIComponent(id) + (tool ? '&tool=' + encodeURIComponent(tool) : '') + (page != null && page !== '' ? '&page=' + encodeURIComponent(page) : '') + (redo ? '&redo=1' : '');
  fr.allow = 'autoplay; fullscreen';
  box.appendChild(fr);
  document.body.appendChild(box);
  const was = S.playing;
  if (was) bus.stop();
  const cid = c.id;
  open = { box, fr, cid };
  const onMsg = async e => {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.ugoku === 'save') { await pullUgoku(); if (saveHook) saveHook(!!e.data.as); return; }
    if (e.data.ugoku !== 'done') return;
    window.removeEventListener('message', onMsg);
    await closeUgoku();
  };
  window.addEventListener('message', onMsg);
}
let saveHook = null;
/** 中を なおして いる ときの Ctrl+S（動画の 方の 保存）。main から つなぐ */
export function setUgokuSave(fn) { saveHook = fn; }
async function closeUgoku() {
  if (!open) return;
  const { box } = open;
  const cid = open.cid;
  const got = await pullUgoku();
  box.remove();
  open = null;
  if (blankIds.has(cid)) {
    blankIds.delete(cid);
    /* 中が ちゃんと 読めて、本当に からっぽの ときだけ、その ふだ 1まいを 消す。
       （まえは「もどす」で 消して いたので、読みこみが おそい 端末では
         ちがう ものが 消えたり、作った 動く絵が 消えたり する ことが あった） */
    const f = findClip(cid), pj = f && projOf(f.c);
    if (got && f && pj && !(pj.layers || []).length && !pj.ugoku) {
      f.t.clips = f.t.clips.filter(x => x.id !== cid);
      if (S.sel === cid) S.sel = null;
      pushUndo();
      toast('なにも 入れなかったので ふだは 消しました', 2400);
    }
  }
  bus.all();
}
/** 中の 総合工房の いまの すがたを ふだに 読みとる（ちがう ときだけ、もどす 記録に 入れる） */
async function pullUgoku() {
  if (!open) return false;
  const { fr, cid } = open;
  let flushed = false;
  try { const w = fr.contentWindow; if (w && w.__embedFlush) flushed = !!(await w.__embedFlush()); } catch (e) { }
  const f = findClip(cid);
  if (f) {
    const rec = await loadKobo(f.c.ug.doc).catch(() => null);
    if (rec && rec.proj) {
      if (!flushed && !(rec.proj.layers || []).length) return false;   // しまえなかった ときは 古い 中身 かも
      const before = JSON.stringify(plain(projOf(f.c)));
      const now = JSON.stringify(rec.proj);
      if (before !== now) {
        const hadSp = hasSpine(f.c);
        f.c.ug.key = putProj(JSON.parse(now));
        const per = !hadSp && hasSpine(f.c) ? fitFirstSpine(f.c) : 0;
        if (per) setTimeout(() => toast('動画の 長さを ミニSpine の 1周（' + (Math.round(per * 100) / 100) + '秒）に しました', 3000), 1200);
        f.c.name = rec.proj.name && rec.proj.name !== 'むだい' ? rec.proj.name : f.c.name;
        pads.delete(cid);
        pushUndo();
        toast('動く絵を なおしました');
      }
      return true;
    }
  }
  return false;
}
export const ugokuOpen = () => !!open;

/* ---------- 総合工房の 道具を 動画の ふだに つかう ----------
   左の 列の「動き・表情・パペット・骨・手描き・エフェクト …」を おすと、
     ・動く絵の ふだ … そのまま その 道具で ひらく
     ・絵の ふだ     … 見た目は そのまま 動く絵の ふだに かえて（↶ で もどせる）、その 道具で ひらく
     ・なにも えらんで いない … 「足す」道具なら あたらしい 動く絵を 置いて ひらく */
const readUrl = f => new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ng(r.error); r.readAsDataURL(f); });
let an = 0;
/** 絵の ふだを 動く絵の ふだに する（見た目は かえない） */
export async function toUgoku(f) {
  const c = f.c;
  const m = c.mid ? MEDIA.get(c.mid) : null;
  if (!m || m.kind !== 'image' || m.anim || !m.file || !(m.w > 0)) return null;
  const src = await readUrl(m.file);
  const aid = 'A' + Date.now().toString(36) + (an++).toString(36);
  const sw = m.w, sh = m.h;
  const k = c.fit === 'cover' ? Math.max(S.W / sw, S.H / sh) : Math.min(S.W / sw, S.H / sh);
  const layer = {
    id: 'L' + Date.now().toString(36) + (an++).toString(36), kind: 'image', name: (m.name || '絵').replace(/\.[^.]+$/, ''),
    frames: [aid], visible: true, locked: false, parent: null, clip: false, clipTo: null,
    x: S.W / 2, y: S.H / 2, rot: 0,
    scaleX: c.fit === 'fill' ? S.W / sw : k, scaleY: c.fit === 'fill' ? S.H / sh : k, lockAspect: c.fit !== 'fill',
    opacity: 1, pivot: { x: .5, y: .5 }, tracks: {}, loop: null, pins: [], stiff: 1.4, mesh: null,
    tint: { color: '#F2A0B8', amount: 0 }, stroke: { color: '#FFFEF7', width: 0 }, blur: 0, mblur: 0,
    hand: null, span: null, cage: null, flipX: false, flipY: false
  };
  const proj = blankProj(layer.name);
  proj.duration = Math.max(.3, c.dur);
  proj.assets[aid] = { id: aid, name: layer.name, src, w: sw, h: sh };
  proj.layers = [layer];
  c.kind = 'ugoku';
  c.mid = null;
  c.fit = 'contain';
  c.inp = 0;
  c.ug = { key: putProj(proj), doc: null, loop: true, noBg: true };
  pads.delete(c.id);
  pushUndo(); bus.all();
  return c;
}
/** 左の 列の 総合工房の 道具。tool … 総合工房の ボタンの id */
export async function runTool(tool, { adds = false, fresh = false, page } = {}) {
  const f = S.sel ? findClip(S.sel) : null;
  /* 🦴 で 作った 動く絵を えらんで 骨の ボタン → その キャラを ひらいて 作り直す */
  if ((tool === 'spineBtn' || tool === 'hone') && f && hasSpine(f.c)) return editUgoku(f.c, 'spineBtn', null, true);
  if (fresh) return editUgoku(addUgokuBlank(S.time), tool, page);
  if (f && f.c.kind === 'ugoku') return editUgoku(f.c, tool);
  if (f && f.c.kind === 'image') {
    const c = await toUgoku(f);
    if (c) return editUgoku(c, tool);
    toast('この 絵は 動く絵に できません（動く GIF など）', 2600);
    return;
  }
  if (adds) {
    const c = addUgokuBlank(S.time);
    return editUgoku(c, tool);
  }
  /* なにも えらんで いない のに からの 動く絵を 作って 飛ぶと、どこに 来たのか わからない */
  if (!f) { toast('うごかしたい 絵の ふだを えらんでから おしてね', 2600); return; }
  toast('絵の ふだ か 動く絵の ふだを えらんでから おしてね', 2600);
}
