/* 作品の 保存（コマ動画と おなじ 方式）。
   上の バーに「名前● 新規 保存 別名で保存 作品一覧」。
   保存先は PC（serve.py の /api/kobo/hen）。PC と タブレットで 同じ 作品が 開ける。
     ・初回の 保存で 名前を 聞き、あとは 上書き。未保存は 名前の 横に ●。
     ・作品一覧は サムネつき。おすと 開く、✕ で 消す（PC の ごみ箱へ）。
     ・Ctrl+S 保存／Ctrl+Shift+S 別名で 保存。
   動画・音・絵は 置き場（media）に かぎで 1回だけ 預ける。
   端末の 中の じどう保存（IndexedDB）は 落ちた とき用に そのまま 動く。
   PC の サーバーが 無い とき（公開版）は 出さない。 */
import { S, toast, allClips } from './state.js?v=115';
import { MEDIA } from './media.js?v=115';

const API = '/api/kobo/hen';
const MEDIA_API = '/api/kobo/media/';

let H = null;              // main から もらう 手つづき
let savedSig = null;       // 保存した ときの 指もん
let working = false;
const sent = new Set();    // もう 預けた かぎ

/* ---------- かぎ（中身から 作る しるし） ---------- */
function fnv(u8, h = 0x811c9dc5) {
  for (let i = 0; i < u8.length; i++) { h ^= u8[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
function strHash(s) {
  let a = 0x811c9dc5, b = 0x12345678;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a ^= c; a = Math.imul(a, 0x01000193) >>> 0;
    b ^= c; b = Math.imul(b, 0x5bd1e995) >>> 0; b ^= b >>> 13;
  }
  return a.toString(36) + b.toString(36) + s.length.toString(36);
}
/* 大きい 動画でも すぐ 出せる ように、頭・まん中・おしりを 少しずつ 読む */
async function fileKey(f) {
  const n = 1 << 16, parts = [];
  const take = async (from) => new Uint8Array(await f.slice(from, Math.min(f.size, from + n)).arrayBuffer());
  parts.push(await take(0));
  if (f.size > n * 2) parts.push(await take(Math.floor(f.size / 2)));
  if (f.size > n) parts.push(await take(Math.max(0, f.size - n)));
  let h = 0x811c9dc5, g = 0x9e3779b9;
  for (const p of parts) { h = fnv(p, h); g = fnv(p.reverse(), g); }
  return 'f' + f.size.toString(36) + '_' + h.toString(36) + g.toString(36);
}
async function putMedia(key, body, type) {
  if (sent.has(key)) return;
  try {
    const r = await fetch(MEDIA_API + key + '/exists', { cache: 'no-store' });
    if (r.ok && (await r.json()).ok) { sent.add(key); return; }
  } catch (_) { }
  const r = await fetch(MEDIA_API + key, { method: 'PUT', headers: { 'Content-Type': type || 'application/octet-stream' }, body });
  if (!r.ok) throw new Error(r.status === 413 ? '大きすぎて 預けられない 素材が あります' : '素材を 預けられませんでした（' + r.status + '）');
  sent.add(key);
}
function dataUrlParts(src) {
  const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(src || '');
  if (!m) return null;
  const type = m[1] || 'application/octet-stream';
  if (m[2]) {
    const bin = atob(m[3]); const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    return { type, bytes: u8 };
  }
  return { type, bytes: new TextEncoder().encode(decodeURIComponent(m[3])) };
}
const blobToDataUrl = b => new Promise((ok, ng) => {
  const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ng(r.error); r.readAsDataURL(b);
});

/* ---------- 指もん（保存して いない 変更が あるか） ---------- */
function sig() {
  try {
    const d = H.docNow();
    const u = d.ugp; d.ugp = Object.keys(u || {}).sort();   // 動く絵は なおす たびに かぎが かわる ので かぎだけ
    delete d.saveId;
    return strHash(JSON.stringify(d));
  } catch (_) { return null; }
}
const dirty = () => {
  if (!allClips().length && !S.saveId) return false;
  return sig() !== savedSig;
};
export function markClean() { savedSig = sig(); paint(); }
/** 新しい 作品・まるごと 読みこみの あと。中身が あれば ● */
export function markNew() { savedSig = allClips().length ? '-' : sig(); paint(); }
export const isDirty = () => !!H && dirty();

/* ---------- 画面 ---------- */
let dot = null, wrap = null;
function paint() {
  if (!dot) return;
  const d = dirty();
  dot.hidden = !d;
  const nm = document.getElementById('docName');
  if (nm) nm.title = S.saveId ? '「' + (S.name || 'むだい') + '」（PC に 保存ずみ）。おすと 名前を かえる' : 'まだ PC に 保存して いません。おすと 名前を かえる';
}

function modal(title) {
  const bg = document.createElement('div');
  bg.className = 'skmodal';
  bg.innerHTML = '<div class="skbox"><div class="skhead"><b></b><button type="button" class="btn-sm skx" aria-label="とじる">✕</button></div><div class="skbody"></div></div>';
  bg.querySelector('b').textContent = title;
  const close = () => bg.remove();
  bg.querySelector('.skx').onclick = close;
  bg.addEventListener('pointerdown', e => { if (e.target === bg) close(); });
  document.body.appendChild(bg);
  return { bg, body: bg.querySelector('.skbody'), close };
}
/** はい／いいえ。ok … 「はい」の 文字 */
function ask(title, text, opt = {}) {
  return new Promise(res => {
    const m = modal(title);
    const p = document.createElement('p'); p.className = 'sktext'; p.textContent = text; m.body.appendChild(p);
    const row = document.createElement('div'); row.className = 'skrow';
    const mk = (label, cls, v) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.onclick = () => { m.close(); res(v); }; row.appendChild(b); return b; };
    if (opt.third) mk(opt.third, 'btn-sm', 'third');
    mk(opt.no || 'やめる', 'btn-sm', false);
    mk(opt.ok || 'はい', 'btn-sm btn-y', true);
    m.body.appendChild(row);
    m.bg.querySelector('.skx').onclick = () => { m.close(); res(false); };
  });
}
function askName(title, def) {
  return new Promise(res => {
    const m = modal(title);
    const i = document.createElement('input'); i.type = 'text'; i.value = def || ''; i.className = 'skin';
    i.placeholder = '作品の 名前';
    m.body.appendChild(i);
    const row = document.createElement('div'); row.className = 'skrow';
    const no = document.createElement('button'); no.type = 'button'; no.className = 'btn-sm'; no.textContent = 'やめる';
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'btn-sm btn-y'; ok.textContent = '保存する';
    no.onclick = () => { m.close(); res(null); };
    ok.onclick = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } m.close(); res(v); };
    i.addEventListener('keydown', e => { if (e.key === 'Enter') ok.click(); if (e.key === 'Escape') no.click(); });
    row.append(no, ok); m.body.appendChild(row);
    m.bg.querySelector('.skx').onclick = () => { m.close(); res(null); };
    setTimeout(() => { i.focus(); i.select(); }, 30);
  });
}

/** 保存して いない 変更が ある とき、先に 聞く。true … つづけて よい */
async function okToLeave(what) {
  if (!dirty()) return true;
  const a = await ask('保存して いない 変更が あります', what + ' 前に 保存しますか？',
    { ok: '保存して ' + what, no: 'やめる', third: '保存せずに ' + what });
  if (a === 'third') return true;
  if (!a) return false;
  return await save(false);
}

/* ---------- 保存 ---------- */
export async function save(asNew) {
  if (working) return false;
  let name = S.name && S.name !== 'むだい' ? S.name : '';
  let id = asNew ? null : S.saveId;
  if (!id || asNew) {
    const v = await askName(asNew ? '別名で 保存' : '保存（はじめて）', asNew ? (name ? name + ' のコピー' : '') : name);
    if (!v) return false;
    name = v;
    id = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  working = true;
  H.busy(true, 'PC に 保存して います…');
  try {
    S.name = name;
    const d = H.docNow();
    d.name = name; d.saveId = id;
    /* 使って いる 素材だけ 預ける */
    const used = new Set();
    const walk = ts => (ts || []).forEach(t => t.clips.forEach(c => { if (c.mid) used.add(c.mid); }));
    walk(d.tracks); Object.values(d.scenes || {}).forEach(sc => walk(sc.tracks));
    const list = [];
    let i = 0;
    for (const m of MEDIA.values()) {
      if (!used.has(m.id)) continue;
      i++;
      H.busy(true, '素材を 預けて います… ' + i + ' / ' + used.size);
      const rec = { id: m.id, name: m.name, kind: m.kind, type: m.file ? m.file.type : '', dur: m.dur };
      if (m.file) {
        const key = m._key || (m._key = await fileKey(m.file));
        await putMedia(key, m.file, m.file.type);
        rec.media = key;
      }
      list.push(rec);
    }
    /* 動く絵の 中の 絵（dataURL）も 預けて、かぎで 指す */
    const ugp = JSON.parse(JSON.stringify(d.ugp || {}));
    for (const pj of Object.values(ugp)) {
      for (const a of Object.values(pj.assets || {})) {
        if (!a.src || !String(a.src).startsWith('data:')) continue;
        const key = 'u' + strHash(a.src);
        if (!sent.has(key)) { const pp = dataUrlParts(a.src); if (pp) await putMedia(key, pp.bytes, pp.type); }
        a.media = key; delete a.src;
      }
    }
    d.ugp = ugp;
    const body = { name, thumb: H.thumb ? H.thumb() : null, proj: d, media: list };
    const r = await fetch(API + '/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('保存できませんでした（' + r.status + '）');
    S.saveId = id;
    H.renamed(name);
    markClean();
    toast('「' + name + '」を PC に 保存しました');
    return true;
  } catch (err) {
    toast(err.message || '保存できませんでした', 3200);
    return false;
  } finally {
    working = false;
    H.busy(false);
  }
}

/* ---------- 開く ---------- */
async function openWork(id) {
  if (!(await okToLeave('開く'))) return;
  H.busy(true, '作品を 開いて います…');
  try {
    const r = await fetch(API + '/' + id, { cache: 'no-store' });
    if (!r.ok) throw new Error('開けませんでした（' + r.status + '）');
    const w = await r.json();
    const d = w.proj;
    const files = [];
    let i = 0;
    for (const m of w.media || []) {
      i++;
      H.busy(true, '素材を 読んで います… ' + i + ' / ' + (w.media || []).length);
      if (!m.media) continue;
      const res = await fetch(MEDIA_API + m.media);
      if (!res.ok) continue;
      const bl = await res.blob();
      files.push({ file: new File([bl], m.name, { type: m.type || bl.type || '' }), oldId: m.id });
      sent.add(m.media);
    }
    for (const pj of Object.values(d.ugp || {})) {
      for (const a of Object.values(pj.assets || {})) {
        if (!a.media || a.src) continue;
        const res = await fetch(MEDIA_API + a.media);
        if (res.ok) { a.src = await blobToDataUrl(await res.blob()); sent.add(a.media); }
        delete a.media;
      }
    }
    d.name = w.name || d.name; d.saveId = id;
    await H.apply(d, files, 's_' + id);
    markClean();
    toast('「' + (d.name || 'むだい') + '」を 開きました');
  } catch (err) {
    toast(err.message || '開けませんでした', 3200);
  } finally {
    H.busy(false);
  }
}

/* ---------- 作品一覧 ---------- */
function whenText(ms) {
  const d = new Date(ms);
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
async function showList() {
  const m = modal('作品一覧（PC）');
  m.body.innerHTML = '<p class="sktext">よみこみ中…</p>';
  let list = [];
  try { list = await (await fetch(API, { cache: 'no-store' })).json(); }
  catch (_) { m.body.innerHTML = '<p class="sktext">PC に つながりません</p>'; return; }
  m.body.innerHTML = '';
  if (!list.length) { m.body.innerHTML = '<p class="sktext">まだ 保存した 作品が ありません</p>'; return; }
  const g = document.createElement('div'); g.className = 'skgrid';
  list.forEach(it => {
    const card = document.createElement('div');
    card.className = 'skcard' + (it.id === S.saveId ? ' on' : '');
    const open = document.createElement('button'); open.type = 'button'; open.className = 'skopen';
    if (it.thumb) { const im = document.createElement('img'); im.src = it.thumb; im.alt = ''; open.appendChild(im); }
    else { const ph = document.createElement('span'); ph.className = 'skph'; ph.textContent = '絵なし'; open.appendChild(ph); }
    const nm = document.createElement('b'); nm.textContent = it.name || 'むだい'; open.appendChild(nm);
    const wh = document.createElement('small'); wh.textContent = it.updated ? whenText(it.updated) : ''; open.appendChild(wh);
    open.onclick = () => { m.close(); openWork(it.id); };
    const del = document.createElement('button'); del.type = 'button'; del.className = 'skdel btn-sm'; del.textContent = '✕';
    del.title = '消す（PC の ごみ箱へ）'; del.setAttribute('aria-label', '消す');
    del.onclick = async () => {
      if (!(await ask('作品を 消す', '「' + (it.name || 'むだい') + '」を 消しますか？（PC の ごみ箱 projects/trash に うつします）', { ok: '消す' }))) return;
      const r = await fetch(API + '/' + it.id, { method: 'DELETE' });
      if (!r.ok) { toast('消せませんでした'); return; }
      if (it.id === S.saveId) { S.saveId = null; markNew(); }
      card.remove();
      toast('消しました');
    };
    card.append(open, del);
    g.appendChild(card);
  });
  m.body.appendChild(g);
}

async function newWork() {
  if (!(await okToLeave('新しく する'))) return;
  H.fresh();
}

/* ---------- はじめる ---------- */
export async function initSakuhin(hooks) {
  try {
    /* 作品の 置き場（hen）まで ある サーバーの ときだけ。古い serve.py の ままなら 出さない */
    const r = await fetch(API, { cache: 'no-store' });
    if (!(r.ok && Array.isArray(await r.json()))) return false;
  } catch (_) { return false; }
  H = hooks;
  const nm = document.getElementById('docName');
  dot = document.createElement('span');
  dot.className = 'skdot'; dot.textContent = '●'; dot.hidden = true;
  dot.title = '保存して いない 変更が あります';
  nm.after(dot);
  wrap = document.createElement('span');
  wrap.className = 'skbar';
  wrap.innerHTML =
    '<button type="button" class="btn-sm" data-k="new" title="新しい 作品">新規</button>'
    + '<button type="button" class="btn-sm sksave" data-k="save" title="保存（Ctrl+S）">保存</button>'
    + '<button type="button" class="btn-sm" data-k="as" title="別名で 保存（Ctrl+Shift+S）">別名で保存</button>'
    + '<button type="button" class="btn-sm" data-k="list" title="PC に 保存した 作品の 一覧">作品一覧</button>';
  dot.after(wrap);
  wrap.querySelector('[data-k=new]').onclick = newWork;
  wrap.querySelector('[data-k=save]').onclick = () => save(false);
  wrap.querySelector('[data-k=as]').onclick = () => save(true);
  wrap.querySelector('[data-k=list]').onclick = showList;
  document.body.classList.add('has-sk');
  document.addEventListener('keydown', e => {
    if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
    if (document.querySelector('.ugbox')) return;        // 動く絵を なおして いる ときは 中の 方
    e.preventDefault();
    save(e.shiftKey);
  });
  setInterval(paint, 1000);
  markClean();
  return true;
}
