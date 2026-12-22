/* リグ工房 — 画面と 操作。
   作品の 状態は S.proj ひとつ。絵の 中身は IMG（素材の 名前 → canvas）に 別に 持つ。
   もどすは oboeru.js（S.proj の 写しを とる）。新規・作品を 開く・PSD 読みこみで 履歴を 区切る。 */
import { PARAMS, PDEF, PIDS, defaults, ROLES, CATS, SWAYS, guessRole, meshSize, alphaMap, autoRig, rootOf, followOf, swayOf, zOf, keyFactor, evalTrack, boxObj } from './engine.js?v=12';
import { Scene, autoValues } from './scene.js?v=12';
import { Renderer } from './render.js?v=12';
import { Store, hashBlob } from './store.js?v=12';
import { medianCut, gifBuild } from './gif.js?v=12';

const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* ---------------- 状態 ---------------- */
const S = {
  proj: null, id: null, dirty: false,
  sel: null, focus: 'headX', mode: 'select', guide: false,
  auto: { blink: true, phys: true, idle: false },
  t: 0, playing: false, loop: true, speed: 1,
  pending: {}, selKey: null,
  view: { s: 1, ox: 0, oy: 0 }, folds: {}, brush: 48,
};
const IMG = new Map();     // asset → { canvas, thumb }
const scene = new Scene();
let rd = null;
const glc = $('gl'), ov = $('ov'), og = ov.getContext('2d'), tlc = $('tlc'), tg = tlc.getContext('2d');
const stage = $('stage');

/* ---------------- 小物 ---------------- */
let toastT = 0;
function toast(t, ms = 1800) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, ms); }
function closeModal() { $('modal').hidden = true; $('mbox').innerHTML = ''; }
function modal(html) { $('mbox').innerHTML = html; $('modal').hidden = false; const x = $('mbox').querySelector('.x'); if (x) x.onclick = closeModal; return $('mbox'); }
$('modal').addEventListener('pointerdown', e => { if (e.target === $('modal') && !$('modal').dataset.lock) closeModal(); });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function head(no, en, ja) { return `<div class="mh"><span class="no">${no}</span><span class="en">${en}</span><span class="ja">${ja}</span><button class="x" aria-label="とじる">✕</button></div>`; }
function ask(title, msg, okLabel = 'はい', danger = false) {
  return new Promise(res => {
    const b = modal(`${head('!', title, '')}<p class="note" style="font-size:1rem">${msg}</p><div class="mfoot"><button class="btn btn-o" id="mNo">やめる</button><button class="btn ${danger ? 'btn-o' : 'btn-y'}" id="mOk">${esc(okLabel)}</button></div>`);
    b.querySelector('.x').onclick = () => { closeModal(); res(false); };
    $('mNo').onclick = () => { closeModal(); res(false); };
    $('mOk').onclick = () => { closeModal(); res(true); };
  });
}
function askText(title, label, val) {
  return new Promise(res => {
    modal(`${head('01', title, '')}<div class="mfield"><label for="mIn">${esc(label)}</label><input type="text" id="mIn" maxlength="60"></div><div class="mfoot"><button class="btn btn-o" id="mNo">やめる</button><button class="btn btn-y" id="mOk">きめる <span class="arr">→</span></button></div>`);
    const i = $('mIn'); i.value = val || ''; setTimeout(() => { i.focus(); i.select(); }, 30);
    const ok = () => { const v = i.value.trim(); closeModal(); res(v || null); };
    $('mOk').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); };
    $('mNo').onclick = () => { closeModal(); res(null); };
    $('mbox').querySelector('.x').onclick = () => { closeModal(); res(null); };
  });
}
const part = id => S.proj && S.proj.parts.find(p => p.id === id);
const selPart = () => part(S.sel);

/* ---------------- 変えた ときの 合図 ---------------- */
let autoT = 0;
function markDirty() {
  if (!S.proj) return;
  S.dirty = true; syncTitle();
  clearTimeout(autoT); autoT = setTimeout(saveWork, 1200);
}
function syncTitle() {
  $('pnameT').textContent = S.proj ? (S.proj.name || '名前なし') : '名前なし';
  $('dirty').hidden = !(S.proj && S.dirty);
  $('pstate').textContent = !S.proj ? '' : S.dirty ? (S.id ? '未保存の 変更' : 'まだ 保存して いません') : (Store.server ? '保存済み（PC・タブレット共通）' : '保存済み（この ブラウザ）');
  document.title = (S.proj ? (S.dirty ? '● ' : '') + (S.proj.name || '名前なし') + ' — ' : '') + 'リグ工房';
}

/* ---------------- 作品の 写し（もどす・保存・自動保存） ---------------- */
const r1 = x => Math.round(x * 10) / 10;
function snapshot() {
  if (!S.proj) return null;
  const p = S.proj;
  return {
    v: 1, name: p.name, w: p.w, h: p.h, rig: p.rig, timeline: p.timeline, values: p.values,
    parts: p.parts.map(q => {
      const o = Object.assign({}, q);
      if (q.kf) { o.kf = {}; for (const k in q.kf) { if (k === 'base') o.kf.base = q.kf.base && q.kf.base.map(r1); else o.kf[k] = { min: q.kf[k].min && q.kf[k].min.map(r1), max: q.kf[k].max && q.kf[k].max.map(r1) }; } }
      return o;
    }),
  };
}
function restore(d) {
  if (!d) { S.proj = null; showEmpty(); return; }
  const keepId = S.sel;
  S.proj = JSON.parse(JSON.stringify(d));
  if (!part(keepId)) S.sel = null;
  scene.sync(S.proj);
  buildTree(); buildParams(); buildPartPane(); buildKeyPane(); tlDirty = true;
  S.dirty = true; syncTitle(); clearTimeout(autoT); autoT = setTimeout(saveWork, 1200);
}
async function saveWork() {
  try { await Store.saveWork({ proj: snapshot(), id: S.id, dirty: S.dirty, t: S.t }); } catch (e) { console.warn(e); }
}
addEventListener('pagehide', () => { saveWork(); });
addEventListener('beforeunload', e => { if (S.proj && S.dirty) { saveWork(); e.preventDefault(); e.returnValue = ''; } });

/* ---------------- 読みこみ ---------------- */
function trimCanvas(c) {
  const g = c.getContext('2d', { willReadFrequently: true });
  const W = c.width, H = c.height; if (!W || !H) return null;
  const d = g.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 4) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const o = document.createElement('canvas'); o.width = w; o.height = h;
  o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
  return { canvas: o, dx: x0, dy: y0 };
}
function thumbOf(c) {
  const s = 64 / Math.max(c.width, c.height), t = document.createElement('canvas');
  t.width = Math.max(1, Math.round(c.width * s)); t.height = Math.max(1, Math.round(c.height * s));
  t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL('image/png');
}
const toBlob = c => new Promise(r => c.toBlob(r, 'image/png'));
async function addImage(canvas) {
  const blob = await toBlob(canvas);
  const hash = await hashBlob(blob);
  if (!IMG.has(hash)) IMG.set(hash, { canvas, thumb: thumbOf(canvas) });
  await Store.putAssetLocal(hash, blob);
  return hash;
}
async function canvasFromBlob(blob) {
  const url = URL.createObjectURL(blob);
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0);
    return c;
  } finally { URL.revokeObjectURL(url); }
}
function newPart(name, group, hash, x, y, w, h, extra) {
  const role = guessRole(name);
  return Object.assign({ id: uid(), name, group: group || '', asset: hash, x, y, w, h, role, visible: true, opacity: 1, clip: false, mesh: ROLES[role] && ROLES[role].cat === 'eye' ? { cols: 14, rows: 12 } : meshSize(w, h), kf: {} }, extra || {});
}
async function loadFiles(files) {
  files = [...files]; if (!files.length) return;
  if (S.proj && S.dirty && !(await ask('Replace', 'いまの 作品は まだ 保存して いません。PSD を 読みこむと 入れかわります。', '読みこむ'))) return;
  const psd = files.find(f => /\.psd$/i.test(f.name));
  const pngs = files.filter(f => /\.png$/i.test(f.name));
  if (!psd && !pngs.length) { toast('PSD か PNG を 入れてね'); return; }
  const busy = modal(`${head('02', 'Loading', 'よみこみ中…')}<p class="note" id="ldInfo">しらべています</p><div class="prog"><i id="ldBar"></i></div>`);
  $('modal').dataset.lock = '1';
  busy.querySelector('.x').hidden = true;
  const bar = $('ldBar'), info = $('ldInfo');
  await sleep(30);
  try {
    let parts = [], W = 0, H = 0, name = '';
    if (psd) {
      name = psd.name.replace(/\.psd$/i, '');
      const doc = agPsd.readPsd(await psd.arrayBuffer(), { skipCompositeImageData: true, skipThumbnail: true });
      W = doc.width; H = doc.height;
      const flat = [];
      const walk = (ch, grp) => { for (const l of ch || []) { if (l.children) walk(l.children, l.name || grp); else if (l.canvas) flat.push([l, grp]); } };
      walk(doc.children, '');
      for (let i = 0; i < flat.length; i++) {
        const [l, grp] = flat[i];
        info.textContent = `${i + 1} / ${flat.length}　${l.name || ''}`; bar.style.width = ((i + 1) / flat.length * 100) + '%';
        const t = trimCanvas(l.canvas); if (!t) continue;
        const hash = await addImage(t.canvas);
        parts.push(newPart(l.name || 'レイヤー', grp, hash, (l.left || 0) + t.dx, (l.top || 0) + t.dy, t.canvas.width, t.canvas.height,
          { visible: !l.hidden, opacity: l.opacity != null ? clamp(l.opacity, 0, 1) : 1, clip: !!l.clipping }));
        if (i % 4 === 0) await sleep(0);
      }
    } else {
      name = 'PNG ' + pngs.length + '枚';
      const sorted = pngs.sort((a, b) => a.name.localeCompare(b.name, 'ja', { numeric: true }));
      for (let i = 0; i < sorted.length; i++) {
        const f = sorted[i];
        info.textContent = `${i + 1} / ${sorted.length}　${f.name}`; bar.style.width = ((i + 1) / sorted.length * 100) + '%';
        const c = await canvasFromBlob(f); W = Math.max(W, c.width); H = Math.max(H, c.height);
        const t = trimCanvas(c); if (!t) continue;
        const hash = await addImage(t.canvas);
        parts.push(newPart(f.name.replace(/\.png$/i, ''), '', hash, t.dx, t.dy, t.canvas.width, t.canvas.height));
      }
    }
    if (!parts.length) throw new Error('絵の ある レイヤーが 見つかりませんでした');
    /* 前髪が 後ろ髪より 下に あったら、上 → 下の 順と みなして ひっくり返す */
    const fi = parts.findIndex(p => p.role === 'frontHair'), bi = parts.findIndex(p => p.role === 'backHair');
    if (fi >= 0 && bi >= 0 && fi < bi) parts.reverse();
    const proj = { v: 1, name, w: W, h: H, parts, rig: {}, timeline: { dur: 8, ease: 'smooth', tracks: {} }, values: defaults() };
    openProj(proj, null);
    proj.rig = autoRig(proj, p => IMG.get(p.asset) && IMG.get(p.asset).canvas);
    S.dirty = true; syncTitle(); saveWork();
    Oboeru.cut();
    toast(`${parts.length} パーツを 読みこみました`);
  } catch (e) {
    console.error(e); toast('読みこめませんでした: ' + e.message, 4000);
  } finally { delete $('modal').dataset.lock; closeModal(); }
}
/* 作品を 画面に 出す（絵は IMG に そろって いる こと） */
function openProj(proj, id) {
  S.proj = proj; S.id = id; S.sel = null; S.pending = {}; S.selKey = null; S.t = 0; S.playing = false; syncPlay();
  for (const p of proj.parts) {
    const im = IMG.get(p.asset);
    if (im) scene.alpha.set(p.id, alphaMap(im.canvas));
  }
  scene.sync(proj); scene.phys.reset();
  if (rd) rd.forget(new Set(proj.parts.map(p => p.asset)));
  $('empty').hidden = true;
  fit(); buildTree(); buildParams(); buildPartPane(); buildKeyPane(); tlDirty = true;
  $('tEase').value = proj.timeline.ease || 'smooth';
  S.dirty = false; syncTitle();
}
async function loadAssetsFor(data, info) {
  const need = [...new Set(data.parts.map(p => p.asset))].filter(a => !IMG.has(a));
  let i = 0;
  for (const a of need) {
    if (info) info(++i, need.length);
    const b = await Store.getAsset(a);
    if (!b) throw new Error('絵が 見つかりません（' + a.slice(0, 8) + '）');
    const c = await canvasFromBlob(b);
    IMG.set(a, { canvas: c, thumb: thumbOf(c) });
  }
}
function showEmpty() {
  S.proj = null; S.id = null; S.sel = null; S.dirty = false;
  $('empty').hidden = false;
  buildTree(); buildParams(); buildPartPane(); buildKeyPane(); syncTitle(); tlDirty = true;
}

/* ---------------- 保存（コマ動画と 同じ やり方） ---------------- */
function renderStill(maxSide, bg) {
  const p = S.proj, s = Math.min(1, maxSide / Math.max(p.w, p.h));
  const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(p.w * s)); c.height = Math.max(2, Math.round(p.h * s));
  const r = new Renderer(c, { keep: true });
  for (const q of p.parts) { const im = IMG.get(q.asset); if (im) r.texture(q.asset, im.canvas); }
  const V = curValues();
  r.cv && scene.render(r, p, { s, ox: 0, oy: 0 }, 1, bg || null, V, 0);
  return c;
}
async function doSave(id, name) {
  const data = snapshot(); data.name = name;
  try {
    const th = renderStill(300, [0.984, 0.98, 0.925]);
    data.thumb = th.toDataURL('image/jpeg', 0.82);
  } catch (e) { data.thumb = ''; }
  try {
    await Store.save(id, data);
    S.id = id; S.proj.name = name; S.dirty = false; syncTitle(); saveWork();
    toast('保存しました');
  } catch (e) { toast('保存できませんでした: ' + e.message, 4000); }
}
async function save() {
  if (!S.proj) { toast('まだ 何も ありません'); return; }
  if (!S.id) return saveAs();
  await doSave(S.id, S.proj.name);
}
async function saveAs() {
  if (!S.proj) { toast('まだ 何も ありません'); return; }
  const n = await askText('Save', '作品の 名前', S.proj.name);
  if (!n) return;
  await doSave('r' + uid(), n);
}
async function newProj() {
  if (S.proj && S.dirty && !(await ask('New', 'いまの 作品は まだ 保存して いません。新しく しますか？', '新しく する'))) return;
  showEmpty(); Oboeru.cut(); saveWork();
}
async function openList() {
  let list = [];
  try { list = await Store.list(); } catch (e) { toast('一覧が 読めませんでした'); }
  const fmtD = t => { const d = new Date(t); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const b = modal(`${head('03', 'Works', Store.server ? '作品一覧（PC と タブレットで 共通）' : '作品一覧（この ブラウザの 中）')}
    <div class="grid" id="wgrid">${list.length ? '' : '<p class="note">まだ 保存した 作品は ありません。</p>'}</div>
    <div class="mfoot"><button class="btn btn-o" id="wNew">新規</button><button class="btn btn-y" id="wPsd">PSD を 読みこむ <span class="arr">→</span></button></div>`);
  const g = $('wgrid');
  for (const w of list) {
    const c = el('div', 'card' + (w.id === S.id ? ' cur' : ''));
    c.innerHTML = `<div class="im">${w.thumb ? `<img src="${w.thumb}" alt="">` : ''}</div><b>${esc(w.name || '名前なし')}</b><small>${fmtD(w.updated)}</small><button class="del" title="消す" aria-label="消す">✕</button>`;
    c.onclick = async e => {
      if (e.target.closest('.del')) {
        e.stopPropagation();
        if (!(await ask('Delete', `「${esc(w.name || '名前なし')}」を 消します。もとに もどせません。`, '消す', true))) { openList(); return; }
        await Store.remove(w.id); if (w.id === S.id) { S.id = null; S.dirty = true; syncTitle(); }
        openList(); return;
      }
      openWork(w.id);
    };
    g.appendChild(c);
  }
  $('wNew').onclick = () => { closeModal(); newProj(); };
  $('wPsd').onclick = () => { closeModal(); $('psdIn').click(); };
}
async function openWork(id) {
  if (S.proj && S.dirty && id !== S.id && !(await ask('Open', 'いまの 作品は まだ 保存して いません。開くと 入れかわります。', '開く'))) return;
  const b = modal(`${head('02', 'Opening', 'ひらいて います…')}<p class="note" id="ldInfo"></p><div class="prog"><i id="ldBar"></i></div>`);
  b.querySelector('.x').hidden = true;
  try {
    const data = await Store.load(id);
    await loadAssetsFor(data, (i, n) => { $('ldInfo').textContent = `絵 ${i} / ${n}`; $('ldBar').style.width = (i / n * 100) + '%'; });
    delete data.thumb;
    openProj(normalize(data), id);
    Oboeru.cut(); saveWork();
    closeModal(); toast(`「${data.name}」を 開きました`);
  } catch (e) { closeModal(); toast('開けませんでした: ' + e.message, 4000); }
}
function normalize(d) {
  d.values = Object.assign(defaults(), d.values || {});
  d.timeline = Object.assign({ dur: 8, ease: 'smooth', tracks: {} }, d.timeline || {});
  for (const p of d.parts) { p.kf = p.kf || {}; if (!p.mesh) p.mesh = meshSize(p.w, p.h); }
  return d;
}

/* ---------------- 表示（拡大・位置） ---------------- */
let dpr = 1;
function resize() {
  const r = stage.getBoundingClientRect();
  dpr = Math.min(2, window.devicePixelRatio || 1);
  for (const c of [glc, ov]) { c.width = Math.max(2, Math.round(r.width * dpr)); c.height = Math.max(2, Math.round(r.height * dpr)); }
  const tr = tlc.getBoundingClientRect();
  tlc.width = Math.max(2, Math.round(tr.width * dpr)); tlc.height = Math.max(2, Math.round(tr.height * dpr));
  tlDirty = true;
}
function fit() {
  if (!S.proj) return;
  const r = stage.getBoundingClientRect();
  const s = Math.min((r.width - 60) / S.proj.w, (r.height - 70) / S.proj.h);
  S.view = { s, ox: (r.width - S.proj.w * s) / 2, oy: (r.height - S.proj.h * s) / 2 + 10 };
  syncZoom();
}
function zoomAt(f, cx, cy) {
  const v = S.view, ns = clamp(v.s * f, 0.05, 12);
  v.ox = cx - (cx - v.ox) * ns / v.s; v.oy = cy - (cy - v.oy) * ns / v.s; v.s = ns; syncZoom();
}
function syncZoom() { $('zPct').textContent = Math.round(S.view.s * 100) + '%'; }
const toModel = (x, y) => [(x - S.view.ox) / S.view.s, (y - S.view.oy) / S.view.s];
const toScreen = (x, y) => [x * S.view.s + S.view.ox, y * S.view.s + S.view.oy];
$('zIn').onclick = () => { const r = stage.getBoundingClientRect(); zoomAt(1.25, r.width / 2, r.height / 2); };
$('zOut').onclick = () => { const r = stage.getBoundingClientRect(); zoomAt(0.8, r.width / 2, r.height / 2); };
$('zPct').onclick = () => { const r = stage.getBoundingClientRect(); zoomAt(1 / S.view.s, r.width / 2, r.height / 2); };
$('zFit').onclick = fit;

/* ---------------- いまの 値 ---------------- */
function curValues() {
  const V = Object.assign({}, S.proj ? S.proj.values : defaults());
  if (S.proj) {
    const tl = S.proj.timeline;
    for (const id in tl.tracks) { const v = evalTrack(tl.tracks[id], S.t, tl.ease, tl.dur, S.loop); if (v != null) V[id] = v; }
  }
  for (const id in S.pending) V[id] = S.pending[id];
  return V;
}
const hasTrack = id => !!(S.proj && S.proj.timeline.tracks[id] && S.proj.timeline.tracks[id].length);
function setValue(id, v, fromUser) {
  v = clamp(v, PDEF[id].min, PDEF[id].max);
  if (hasTrack(id)) S.pending[id] = v;
  else { S.proj.values[id] = v; if (fromUser) markDirty(); }
  syncParamRow(id, v);
}

/* ---------------- 右: パラメータ ---------------- */
const rows = {};
function buildParams() {
  const box = $('params'); box.innerHTML = '';
  for (const k in rows) delete rows[k];
  if (!S.proj) { box.innerHTML = '<p class="note">PSD を 読みこむと、ここに つまみが ならびます。</p>'; return; }
  let sec = null, wrap = null;
  for (const d of PARAMS) {
    if (d.sec) {
      sec = el('button', 'sec' + (S.folds['p_' + d.sec] ? ' closed' : ''));
      sec.innerHTML = `${esc(d.label)}<span class="tri">⌄</span>`;
      wrap = el('div'); wrap.hidden = !!S.folds['p_' + d.sec];
      const w = wrap, s = sec, key = 'p_' + d.sec;
      sec.onclick = () => { S.folds[key] = !S.folds[key]; s.classList.toggle('closed', !!S.folds[key]); w.hidden = !!S.folds[key]; };
      box.append(sec, wrap); continue;
    }
    const row = el('div', 'prm' + (S.focus === d.id ? ' focus' : ''));
    const lab = el('label'); lab.innerHTML = `<i class="kd"></i><span>${esc(d.label)}</span>`;
    lab.title = d.label + '（ここを 押すと この つまみを えらぶ）';
    const inp = el('input'); inp.type = 'range'; inp.min = d.min; inp.max = d.max; inp.step = 0.01;
    const num = el('input'); num.type = 'text'; num.inputMode = 'decimal'; num.dataset.oboeru = 'off';
    const id = d.id;
    inp.addEventListener('input', () => { setFocus(id); setValue(id, +inp.value, true); });
    inp.addEventListener('pointerdown', () => setFocus(id));
    num.addEventListener('change', () => { const v = parseFloat(num.value); if (!isNaN(v)) { setFocus(id); setValue(id, v, true); Oboeru.check(); } else syncParamRow(id, curValues()[id]); });
    num.addEventListener('focus', () => num.select());
    lab.onclick = () => setFocus(id);
    row.append(lab, inp, num);
    wrap.appendChild(row);
    rows[id] = { row, inp, num, kd: lab.querySelector('.kd'), last: null };
  }
  const V = curValues();
  for (const id of PIDS) syncParamRow(id, V[id], true);
}
function syncParamRow(id, v, force) {
  const r = rows[id]; if (!r) return;
  if (!force && r.last != null && Math.abs(r.last - v) < 0.0005) return;
  r.last = v;
  if (document.activeElement !== r.num) r.num.value = v.toFixed(2);
  const box = r.inp.nextElementSibling;
  if (!(box && box.classList.contains('drag'))) r.inp.value = v;   // 指で 動かして いる 最中は さわらない
}
function syncKeyDots() {
  if (!S.proj) return;
  const tr = S.proj.timeline.tracks;
  for (const id in rows) {
    const k = tr[id], on = k && k.some(q => Math.abs(q.t - S.t) < 1 / 60);
    rows[id].kd.className = 'kd' + (on ? ' on' : k && k.length ? ' has' : '');
    rows[id].row.classList.toggle('pend', id in S.pending);
  }
}
function setFocus(id) {
  if (S.focus === id) return;
  S.focus = id;
  for (const k in rows) rows[k].row.classList.toggle('focus', k === id);
  S.selKey = null; tlDirty = true; buildKeyPane(); syncHint();
}
$('resetPose').onclick = () => {
  if (!S.proj) return;
  for (const id of PIDS) { if (hasTrack(id)) S.pending[id] = PDEF[id].def; else S.proj.values[id] = PDEF[id].def; }
  const V = curValues(); for (const id of PIDS) syncParamRow(id, V[id], true);
  markDirty(); Oboeru.check(); toast('つまみを 初めに もどしました');
};

/* ---------------- 左: パーツ一覧 ---------------- */
function groupsOf() {
  const P = S.proj.parts, usePsd = P.some(p => p.group);
  const g = new Map();
  for (const p of [...P].reverse()) {
    const name = usePsd ? (p.group || 'そのほか') : CATS[(ROLES[p.role] || ROLES.body).cat];
    if (!g.has(name)) g.set(name, []);
    g.get(name).push(p);
  }
  return g;
}
function buildTree() {
  const t = $('tree'); t.innerHTML = '';
  if (!S.proj) { $('partCount').textContent = '0'; $('visCount').textContent = '0 / 0 表示'; return; }
  const q = $('partSearch').value.trim().toLowerCase();
  const P = S.proj.parts;
  $('partCount').textContent = P.length;
  $('visCount').textContent = `${P.filter(p => p.visible !== false).length} / ${P.length} 表示`;
  for (const [name, list] of groupsOf()) {
    const items = q ? list.filter(p => (p.name + (ROLES[p.role] || {}).label).toLowerCase().includes(q)) : list;
    if (!items.length) continue;
    const key = 'g_' + name, closed = !q && !!S.folds[key];
    const f = el('button', 'fold' + (closed ? ' closed' : ''));
    f.innerHTML = `<span class="tri">⌄</span>${esc(name)}<span class="n">${items.length}</span>`;
    const box = el('div'); box.hidden = closed;
    f.onclick = () => { S.folds[key] = !S.folds[key]; f.classList.toggle('closed', !!S.folds[key]); box.hidden = !!S.folds[key]; };
    for (const p of items) {
      const r = el('div', 'prow' + (p.id === S.sel ? ' sel' : '') + (p.visible === false ? ' off' : ''));
      r.dataset.id = p.id;
      const im = IMG.get(p.asset);
      const th = el('img', 'th'); th.alt = ''; if (im) th.src = im.thumb;
      const nm = el('span', 'nm', p.name);
      const role = el('span', 'role', (ROLES[p.role] || ROLES.body).label);
      const hasKf = p.kf && Object.keys(p.kf).some(k => k === 'base' ? p.kf.base : (p.kf[k].min || p.kf[k].max));
      const eye = el('button', 'eye', p.visible === false ? '◌' : '👁'); eye.title = '表示／かくす'; eye.setAttribute('aria-label', '表示');
      eye.onclick = e => { e.stopPropagation(); p.visible = p.visible === false; markDirty(); buildTree(); };
      r.append(th, nm);
      if (hasKf) { const d = el('i', 'kfd'); d.title = '手直し あり'; r.append(d); }
      r.append(role, eye);
      r.onclick = () => selectPart(p.id, true);
      box.appendChild(r);
    }
    t.append(f, box);
  }
}
$('partSearch').addEventListener('input', buildTree);
$('foldAll').onclick = () => {
  if (!S.proj) return;
  const names = [...groupsOf().keys()], anyOpen = names.some(n => !S.folds['g_' + n]);
  names.forEach(n => { S.folds['g_' + n] = anyOpen; }); buildTree();
};
$('showAll').onclick = () => { if (!S.proj) return; S.proj.parts.forEach(p => { p.visible = true; }); markDirty(); buildTree(); Oboeru.check(); };
function selectPart(id, fromList) {
  S.sel = id;
  document.querySelectorAll('.prow').forEach(r => r.classList.toggle('sel', r.dataset.id === id));
  if (!fromList && id) { const r = document.querySelector(`.prow[data-id="${id}"]`); if (r) r.scrollIntoView({ block: 'nearest' }); }
  buildPartPane(); syncHint();
  if (fromList) document.body.classList.remove('left-open');
}

/* ---------------- 右: パーツ編集 ---------------- */
function buildPartPane() {
  const b = $('pane-part'); b.innerHTML = '';
  const p = selPart();
  if (!p) { b.innerHTML = '<p class="note" style="padding-top:16px">絵の 上か 左の 一覧で パーツを えらぶと、ここで 役わりや ゆれ方を かえられます。</p>'; return; }
  const im = IMG.get(p.asset);
  b.insertAdjacentHTML('beforeend', `<div class="ptitle">${im ? `<img src="${im.thumb}" alt="">` : ''}<b>${esc(p.name)}</b></div>`);
  const fm = (label, node, help) => { const f = el('div', 'fm'); if (label) f.appendChild(el('span', 'lb', label)); f.appendChild(node); if (help) f.appendChild(el('span', 'note', help)); b.appendChild(f); return f; };
  const sel = (opts, val, on) => { const s = el('select'); for (const [k, v] of opts) { const o = el('option', null, v); o.value = k; s.appendChild(o); } s.value = val; s.onchange = () => on(s.value); return s; };
  const slider = (min, max, step, val, fmt, on) => {
    const row = el('div', 'row'), i = el('input'), v = el('span', 'v');
    i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = val; v.textContent = fmt(val);
    i.addEventListener('input', () => { v.textContent = fmt(+i.value); on(+i.value); });
    row.append(i, v); return row;
  };
  const nameIn = el('input'); nameIn.type = 'text'; nameIn.value = p.name; nameIn.dataset.oboeru = 'off';
  nameIn.onchange = () => { p.name = nameIn.value.trim() || p.name; markDirty(); buildTree(); Oboeru.check(); };
  fm('名前', nameIn);
  fm('役わり', sel(Object.entries(ROLES).map(([k, r]) => [k, r.label]), p.role, v => {
    p.role = v; delete p.sway; delete p.follow; delete p.z; delete p.swayAmt; delete p.hold;
    S.proj.rig = autoRig(S.proj, q => IMG.get(q.asset) && IMG.get(q.asset).canvas, S.proj.rig);
    markDirty(); buildTree(); buildPartPane(); Oboeru.check();
  }), '役わりで 動き方が きまります（目を とじる・口を あける・髪が ゆれる など）。');
  fm('ついていく 先', sel([['head', '頭'], ['neck', '首'], ['body', '体'], ['none', '動かない']], followOf(p), v => { p.follow = v; markDirty(); }));
  fm('奥行き（手前 ＋ ／ 奥 −）', slider(-1, 1, 0.01, zOf(p), v => (v > 0 ? '+' : '') + v.toFixed(2), v => { p.z = v; markDirty(); }), '顔の 向きを かえた ときの ずれ方。手前ほど 大きく 動きます。');
  fm('ゆれ方', sel(Object.entries(SWAYS), swayOf(p), v => { p.sway = v; markDirty(); buildPartPane(); }), swayOf(p) !== 'none' ? '「リグ」で 根元（ゆれの 中心）を 動かせます。' : '');
  if (swayOf(p) !== 'none') {
    fm('ゆれの 強さ', slider(0, 2, 0.01, p.swayAmt != null ? p.swayAmt : 1, v => Math.round(v * 100) + '%', v => { p.swayAmt = v; markDirty(); }));
    fm('先を とめる', slider(0, 1, 0.01, p.hold || 0, v => Math.round(v * 100) + '%', v => { p.hold = v; markDirty(); }), '床や ひざに ついて いる 毛先が 動かなく なります。');
  }
  fm('不透明度', slider(0, 1, 0.01, p.opacity != null ? p.opacity : 1, v => Math.round(v * 100) + '%', v => { p.opacity = v; markDirty(); }));
  const flags = el('div', 'pills');
  const tog = (label, on, fn) => { const x = el('button', 'pill' + (on ? ' on' : ''), label); x.onclick = () => { fn(); markDirty(); buildTree(); buildPartPane(); Oboeru.check(); }; flags.appendChild(x); };
  tog(p.visible === false ? 'かくれて いる' : '見えて いる', p.visible !== false, () => { p.visible = p.visible === false; });
  tog('下の パーツで 切りぬく', !!p.clip, () => { p.clip = !p.clip; });
  if (p.role === 'iris' || p.role === 'eyeLight' || p.role === 'lidSkin') tog('白目で 切りぬく', p.autoClip !== false, () => { p.autoClip = p.autoClip === false; });
  fm('見え方', flags);
  const order = el('div', 'pills');
  const mv = d => { const P = S.proj.parts, i = P.indexOf(p), j = clamp(i + d, 0, P.length - 1); if (i === j) return; P.splice(i, 1); P.splice(j, 0, p); markDirty(); buildTree(); Oboeru.check(); };
  const up = el('button', 'pill', '▲ 手前へ'); up.onclick = () => mv(1);
  const dn = el('button', 'pill', '▼ 奥へ'); dn.onclick = () => mv(-1);
  order.append(up, dn); fm('かさなり', order);
  /* メッシュの 細かさ */
  const mrow = el('div', 'row');
  const ci = el('input'), ri = el('input'); ci.type = ri.type = 'number'; ci.min = ri.min = 2; ci.max = 40; ri.max = 48; ci.value = p.mesh.cols; ri.value = p.mesh.rows;
  ci.dataset.oboeru = ri.dataset.oboeru = 'off';
  const apply = async () => {
    const c = clamp(+ci.value | 0, 2, 40), r = clamp(+ri.value | 0, 2, 48);
    if (c === p.mesh.cols && r === p.mesh.rows) return;
    if (hasKf(p) && !(await ask('Mesh', 'メッシュの 細かさを かえると、この パーツの 手直しは 消えます。', 'かえる'))) { ci.value = p.mesh.cols; ri.value = p.mesh.rows; return; }
    p.mesh = { cols: c, rows: r }; p.kf = {}; scene.sync(S.proj); markDirty(); buildTree(); Oboeru.check();
  };
  ci.onchange = ri.onchange = apply;
  mrow.append(el('span', 'lb', 'よこ'), ci, el('span', 'lb', 'たて'), ri);
  fm('メッシュの 細かさ', mrow);
  /* 手直し */
  const kfs = el('div', 'pills');
  if (p.kf && p.kf.base) { const x = el('button', 'pill warn', 'もとの 形 ✕'); x.onclick = () => { delete p.kf.base; markDirty(); buildPartPane(); buildTree(); Oboeru.check(); }; kfs.appendChild(x); }
  for (const id in (p.kf || {})) {
    if (id === 'base' || !PDEF[id]) continue;
    const x = el('button', 'pill warn', PDEF[id].label + ' ✕');
    x.onclick = () => { delete p.kf[id]; markDirty(); buildPartPane(); buildTree(); Oboeru.check(); };
    kfs.appendChild(x);
  }
  if (!kfs.children.length) kfs.appendChild(el('span', 'note', 'まだ ありません。「メッシュ」で 形を 直すと ここに 出ます。'));
  fm('手直し（押すと 消える）', kfs);
  if (p.root) { const x = el('button', 'pill', '根元を 自動に もどす'); x.onclick = () => { delete p.root; markDirty(); buildPartPane(); Oboeru.check(); }; fm('', x); }
}
const hasKf = p => p.kf && Object.keys(p.kf).length > 0;

/* ---------------- 右: キー ---------------- */
const TEMPLATES = {
  /* 予備動作 → 大きく → 行きすぎて → おちつく。目 → 顔 → 体 の 順に 少しずつ おくらせる */
  'のび': d => ({
    stretch: [[0, 0], [d * .1, -.35], [d * .3, .95], [d * .52, 1], [d * .64, -.25], [d * .74, .06], [d * .84, 0]],
    bodyTilt: [[0, 0], [d * .1, -.15], [d * .32, .5], [d * .52, .55], [d * .66, -.12], [d * .8, 0]],
    bodyTurn: [[0, 0], [d * .3, .35], [d * .5, .45], [d * .7, -.05], [d * .82, 0]],
    headY: [[0, 0], [d * .1, -.3], [d * .33, .75], [d * .53, .8], [d * .67, -.3], [d * .8, 0]],
    neckTilt: [[0, 0], [d * .33, .3], [d * .45, .5], [d * .53, .25], [d * .68, -.12], [d * .82, 0]],
    eyeL: [[0, 1], [d * .14, 1], [d * .24, 0], [d * .55, 0], [d * .63, .55], [d * .72, 1]], eyeR: [[0, 1], [d * .14, 1], [d * .24, 0], [d * .55, 0], [d * .64, .5], [d * .73, 1]],
    mouthOpen: [[0, 0], [d * .22, 0], [d * .34, .8], [d * .46, .7], [d * .56, 0]], brow: [[0, 0], [d * .28, .5], [d * .52, .5], [d * .66, 0]] }),
  'ふりむき': d => ({
    gazeX: [[0, 0], [d * .06, -1], [d * .3, -.9], [d * .36, .9], [d * .62, .8], [d * .74, 0]],
    headX: [[0, 0], [d * .05, .08], [d * .16, -.9], [d * .32, -.85], [d * .37, -.92], [d * .5, .85], [d * .66, .8], [d * .84, 0]],
    neckTilt: [[0, 0], [d * .18, -.3], [d * .34, -.2], [d * .5, .35], [d * .66, .3], [d * .86, 0]],
    headY: [[0, 0], [d * .1, -.25], [d * .18, .1], [d * .42, -.35], [d * .52, .08], [d * .86, 0]],
    bodyTurn: [[0, 0], [d * .22, -.7], [d * .37, -.7], [d * .56, .8], [d * .7, .7], [d * .9, 0]],
    bodyTilt: [[0, 0], [d * .22, -.25], [d * .56, .25], [d * .9, 0]],
    mouthForm: [[0, 0], [d * .5, 0], [d * .58, .7], [d * .72, .6], [d * .86, 0]], eyeSmile: [[0, 0], [d * .54, 0], [d * .6, .35], [d * .7, .3], [d * .8, 0]] }),
  'てれる': d => ({
    gazeX: [[0, 0], [d * .08, -.8], [d * .3, -.9], [d * .36, .1], [d * .5, 0], [d * .56, -.7], [d * .7, -.6], [d * .82, 0]], gazeY: [[0, 0], [d * .1, .6], [d * .3, .6], [d * .37, -.2], [d * .5, 0]],
    headX: [[0, 0], [d * .14, -.5], [d * .3, -.55], [d * .42, .05], [d * .6, -.35], [d * .85, 0]], headY: [[0, 0], [d * .14, -.55], [d * .3, -.6], [d * .43, -.1], [d * .62, -.3], [d * .85, 0]],
    neckTilt: [[0, 0], [d * .16, .4], [d * .32, .5], [d * .46, .15], [d * .62, .4], [d * .86, 0]], bodyTurn: [[0, 0], [d * .18, -.5], [d * .25, -.3], [d * .33, -.55], [d * .5, 0], [d * .66, -.35], [d * .88, 0]],
    eyeSmile: [[0, 0], [d * .5, 0], [d * .58, 1], [d * .72, 1], [d * .8, 0]], mouthForm: [[0, 0], [d * .14, -.25], [d * .34, -.1], [d * .56, .9], [d * .74, .8], [d * .88, 0]],
    stretch: [[0, 0], [d * .16, -.4], [d * .32, -.4], [d * .48, 0]], brow: [[0, 0], [d * .14, .5], [d * .34, .4], [d * .5, 0]] }),
  'ゆらゆら': d => ({ headX: [[0, 0], [d * .25, .22], [d * .5, 0], [d * .75, -.22]], neckTilt: [[0, .12], [d * .5, -.12]], bodyTilt: [[0, -.08], [d * .5, .08]] }),
  'うなずき': d => ({ headY: [[0, 0], [d * .12, -.5], [d * .22, .05], [d * .34, -.5], [d * .48, 0]], eyeSmile: [[0, 0], [d * .1, .5], [d * .5, .5], [d * .62, 0]] }),
  'きょろきょろ': d => ({ headX: [[0, 0], [d * .1, -.6], [d * .35, -.6], [d * .45, .6], [d * .7, .6], [d * .8, 0]], gazeX: [[0, 0], [d * .08, -.9], [d * .35, -.9], [d * .43, .9], [d * .7, .9], [d * .78, 0]] }),
  'にこにこ': d => ({ eyeSmile: [[0, 0], [d * .15, 1], [d * .7, 1], [d * .85, 0]], mouthForm: [[0, 0], [d * .15, .8], [d * .7, .8], [d * .85, 0]], neckTilt: [[0, 0], [d * .18, .3], [d * .7, .3], [d * .85, 0]], mouthOpen: [[0, 0], [d * .15, .3], [d * .7, .3], [d * .85, 0]] }),
  'おしゃべり': d => { /* ことばの まとまり ごとに 息つぎで 口を とじる */
    const k = [[0, 0]]; let t = .25, i = 0;
    while (t < d - 1.2) { const n = 4 + (i * 3) % 4; for (let j = 0; j < n && t < d - .8; j++, i++) { k.push([t + .09, .4 + .55 * Math.abs(Math.sin(i * 1.7 + 1))]); t += .19 + .05 * (i % 3); k.push([t, j === n - 1 ? 0 : .16]); } t += .5; k.push([t, 0]); }
    return { mouthOpen: k, headY: [[0, 0], [d * .2, -.14], [d * .38, .04], [d * .62, -.12], [d * .82, .03]], neckTilt: [[0, 0], [d * .3, .12], [d * .7, -.08]] }; },
};
function buildKeyPane() {
  const b = $('pane-key'); b.innerHTML = '';
  if (!S.proj) { b.innerHTML = '<p class="note" style="padding-top:16px">PSD を 読みこむと、ここで キーを あつかえます。</p>'; return; }
  const tl = S.proj.timeline;
  const f1 = el('div', 'fm'); f1.appendChild(el('span', 'lb', '長さ（秒）'));
  const dur = el('input'); dur.type = 'number'; dur.min = 1; dur.max = 120; dur.step = 0.5; dur.value = tl.dur; dur.dataset.oboeru = 'off';
  dur.onchange = () => setDur(+dur.value);
  f1.appendChild(dur); b.appendChild(f1);
  const d = PDEF[S.focus];
  const keys = tl.tracks[S.focus] || [];
  const f2 = el('div', 'fm');
  f2.appendChild(el('span', 'lb', `いま えらんで いる つまみ：${d.label}`));
  const kl = el('div', 'klist');
  if (!keys.length) kl.appendChild(el('span', 'note', 'キーは まだ ありません。つまみを 動かして「キーを 追加」を 押すと 打てます。'));
  keys.forEach((k, i) => {
    const r = el('div', 'krow' + (S.selKey && S.selKey.id === S.focus && S.selKey.i === i ? ' sel' : ''));
    r.innerHTML = `<span>${k.t.toFixed(2)} 秒</span><span>${k.v.toFixed(2)}</span>`;
    const x = el('button', null, '✕'); x.title = 'この キーを 消す'; x.setAttribute('aria-label', '消す');
    x.onclick = e => { e.stopPropagation(); keys.splice(i, 1); if (!keys.length) delete tl.tracks[S.focus]; S.selKey = null; afterKeys(); };
    r.onclick = () => { S.t = k.t; S.pending = {}; S.selKey = { id: S.focus, i }; afterTime(); buildKeyPane(); };
    r.appendChild(x); kl.appendChild(r);
  });
  f2.appendChild(kl);
  const pl = el('div', 'pills');
  const c1 = el('button', 'pill warn', 'この つまみの キーを ぜんぶ 消す');
  c1.onclick = () => { delete tl.tracks[S.focus]; afterKeys(); };
  const c2 = el('button', 'pill warn', 'ぜんぶの キーを 消す');
  c2.onclick = async () => { if (await ask('Clear', 'すべての つまみの キーを 消します。', '消す', true)) { tl.tracks = {}; afterKeys(); } };
  pl.append(c1, c2); f2.appendChild(pl);
  b.appendChild(f2);
  const f3 = el('div', 'fm'); f3.appendChild(el('span', 'lb', '動きの ひな形（いまの 長さに 合わせて キーを 打つ）'));
  const tp = el('div', 'pills');
  for (const name in TEMPLATES) {
    const x = el('button', 'pill', name);
    x.onclick = () => {
      const tr = TEMPLATES[name](tl.dur);
      for (const id in tr) tl.tracks[id] = tr[id].map(([t, v]) => ({ t: clamp(t, 0, tl.dur), v: clamp(v, PDEF[id].min, PDEF[id].max) })).sort((a, b) => a.t - b.t);
      afterKeys(); toast(`「${name}」の キーを 打ちました`);
    };
    tp.appendChild(x);
  }
  f3.appendChild(tp); b.appendChild(f3);
  b.appendChild(el('p', 'note', 'キーの ある つまみは、時間に 合わせて 動きます。止めて いる ときに つまみを 動かすと、キーを 打つまで その形で 見られます。時間軸の ◆ は つまんで ずらせます（2回 押すと 消える）。'));
}
function afterKeys() {
  S.pending = {}; markDirty(); tlDirty = true; buildKeyPane(); syncKeyDots();
  const V = curValues(); for (const id of PIDS) syncParamRow(id, V[id], true);
  Oboeru.check();
}
function setDur(v) {
  const tl = S.proj.timeline; v = clamp(v || tl.dur, 1, 120);
  if (v === tl.dur) return;
  tl.dur = v; for (const id in tl.tracks) tl.tracks[id] = tl.tracks[id].filter(k => k.t <= v);
  S.t = Math.min(S.t, v); afterKeys(); afterTime();
}
function addKey() {
  if (!S.proj) return;
  const tl = S.proj.timeline, V = curValues();
  let ids = Object.keys(S.pending);
  if (!ids.length) ids = [S.focus];
  for (const id of ids) {
    const keys = tl.tracks[id] || (tl.tracks[id] = []);
    const v = V[id], at = keys.findIndex(k => Math.abs(k.t - S.t) < 1 / 60);
    if (at >= 0) keys[at].v = v; else keys.push({ t: +S.t.toFixed(3), v });
    keys.sort((a, b) => a.t - b.t);
  }
  afterKeys();
  toast(ids.map(id => PDEF[id].label).join('・') + ` に キー（${S.t.toFixed(2)} 秒）`);
}
$('addKey').onclick = addKey;

/* ---------------- タブ ---------------- */
$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  for (const t of ['rig', 'part', 'key']) $('pane-' + t).hidden = b.dataset.tab !== t;
});

/* ---------------- 時間軸 ---------------- */
let tlDirty = true;
const fmtT = t => t.toFixed(2).padStart(5, '0');
function syncPlay() { $('tPlay').textContent = S.playing ? '❚❚' : '▶'; $('tPlay').title = S.playing ? '止める (Space)' : '再生 (Space)'; }
function afterTime() {
  $('tNow').textContent = fmtT(S.t);
  const V = curValues(); for (const id of PIDS) syncParamRow(id, V[id]);
  syncKeyDots(); tlDirty = true;
}
$('tPlay').onclick = () => { if (!S.proj) return; S.playing = !S.playing; if (S.playing) { S.pending = {}; if (S.t >= S.proj.timeline.dur - 1e-3) S.t = 0; } syncPlay(); };
$('tLoop').onclick = () => { S.loop = !S.loop; $('tLoop').classList.toggle('on', S.loop); tlDirty = true; };
$('tSpeed').onchange = () => { S.speed = +$('tSpeed').value; };
$('tEase').onchange = () => { if (!S.proj) return; S.proj.timeline.ease = $('tEase').value; markDirty(); tlDirty = true; afterTime(); };
const allKeyTimes = () => { const s = new Set(); if (S.proj) for (const id in S.proj.timeline.tracks) for (const k of S.proj.timeline.tracks[id]) s.add(+k.t.toFixed(3)); return [...s].sort((a, b) => a - b); };
$('tPrev').onclick = () => { const ts = allKeyTimes().filter(t => t < S.t - 1e-3); S.t = ts.length ? ts[ts.length - 1] : 0; S.pending = {}; afterTime(); };
$('tNext').onclick = () => { if (!S.proj) return; const ts = allKeyTimes().filter(t => t > S.t + 1e-3); S.t = ts.length ? ts[0] : S.proj.timeline.dur; S.pending = {}; afterTime(); };
$('tDur').onclick = async () => { if (!S.proj) return; const v = await askText('Length', '長さ（秒）', String(S.proj.timeline.dur)); if (v) setDur(parseFloat(v)); };
const TLP = { l: 16, r: 16, top: 10, bot: 34 };
const tX = t => TLP.l + (t / S.proj.timeline.dur) * (tlc.width / dpr - TLP.l - TLP.r);
const xT = x => clamp((x - TLP.l) / (tlc.width / dpr - TLP.l - TLP.r), 0, 1) * S.proj.timeline.dur;
function drawTL() {
  tlDirty = false;
  const W = tlc.width / dpr, H = tlc.height / dpr;
  tg.setTransform(dpr, 0, 0, dpr, 0, 0); tg.clearRect(0, 0, W, H);
  $('tDur').textContent = S.proj ? fmtT(S.proj.timeline.dur) : '08.00';
  $('tNow').textContent = fmtT(S.t);
  if (!S.proj) return;
  const tl = S.proj.timeline, dur = tl.dur, y0 = TLP.top, y1 = H - TLP.bot, rowY = H - 24;
  /* 目もり */
  tg.font = "500 10px Unbounded, sans-serif"; tg.textAlign = 'center'; tg.textBaseline = 'alphabetic';
  const step = dur <= 10 ? 1 : dur <= 30 ? 5 : 10;
  for (let s = 0; s <= dur + 1e-6; s += step) {
    const x = tX(s);
    tg.strokeStyle = 'rgba(30,28,20,.10)'; tg.lineWidth = 1; tg.beginPath(); tg.moveTo(x + .5, y0); tg.lineTo(x + .5, rowY + 6); tg.stroke();
    tg.fillStyle = '#6E6857'; tg.fillText(s + 's', clamp(x, 12, W - 12), H - 4);
  }
  tg.strokeStyle = 'rgba(30,28,20,.16)'; tg.beginPath(); tg.moveTo(TLP.l, rowY + .5); tg.lineTo(W - TLP.r, rowY + .5); tg.stroke();
  /* 線 */
  const curveY = (id, v) => { const d = PDEF[id]; return y1 - (v - d.min) / (d.max - d.min) * (y1 - y0); };
  const ids = Object.keys(tl.tracks).filter(id => tl.tracks[id].length);
  const drawCurve = (id, focus) => {
    const keys = tl.tracks[id]; tg.beginPath();
    for (let i = 0; i <= 160; i++) { const t = dur * i / 160, v = evalTrack(keys, t, tl.ease, dur, S.loop), x = tX(t), y = curveY(id, v); i ? tg.lineTo(x, y) : tg.moveTo(x, y); }
    tg.strokeStyle = focus ? '#1E1C14' : 'rgba(242,160,184,.95)'; tg.lineWidth = focus ? 2 : 1.4; tg.stroke();
  };
  for (const id of ids) if (id !== S.focus) drawCurve(id, false);
  if (tl.tracks[S.focus] && tl.tracks[S.focus].length) drawCurve(S.focus, true);
  /* ◇（すべての キーの 時間） */
  const dia = (x, y, r, fill, stroke) => { tg.beginPath(); tg.moveTo(x, y - r); tg.lineTo(x + r, y); tg.lineTo(x, y + r); tg.lineTo(x - r, y); tg.closePath(); tg.fillStyle = fill; tg.fill(); tg.strokeStyle = stroke; tg.lineWidth = 1.5; tg.stroke(); };
  for (const t of allKeyTimes()) dia(tX(t), rowY, 4.5, '#FFFEF7', '#1E1C14');
  /* えらんだ つまみの キー（線の 上） */
  (tl.tracks[S.focus] || []).forEach((k, i) => {
    const sel = S.selKey && S.selKey.id === S.focus && S.selKey.i === i;
    dia(tX(k.t), curveY(S.focus, k.v), 6, sel ? '#E1DD60' : '#1E1C14', '#1E1C14');
  });
  if (!ids.length) { tg.fillStyle = '#6E6857'; tg.font = "500 13px 'Zen Maru Gothic', sans-serif"; tg.textAlign = 'left'; tg.fillText('つまみを 動かして「キーを 追加」。右の キーの タブに 動きの ひな形も あります。', TLP.l + 4, y0 + 18); }
  /* 再生位置 */
  const px = tX(S.t);
  tg.strokeStyle = '#1E1C14'; tg.lineWidth = 2; tg.beginPath(); tg.moveTo(px, y0 - 4); tg.lineTo(px, rowY + 8); tg.stroke();
  tg.beginPath(); tg.arc(px, y0, 5.5, 0, Math.PI * 2); tg.fillStyle = '#E1DD60'; tg.fill(); tg.strokeStyle = '#1E1C14'; tg.lineWidth = 1.8; tg.stroke();
}
{
  let drag = null, lastTap = { t: 0, i: -1 };
  tlc.addEventListener('pointerdown', e => {
    if (!S.proj) return;
    tlc.setPointerCapture(e.pointerId);
    const r = tlc.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const tl = S.proj.timeline, keys = tl.tracks[S.focus] || [], H = r.height, y0 = TLP.top, y1 = H - TLP.bot;
    const d = PDEF[S.focus];
    let hit = -1;
    keys.forEach((k, i) => { const ky = y1 - (k.v - d.min) / (d.max - d.min) * (y1 - y0); if (Math.hypot(tX(k.t) - x, ky - y) < 14) hit = i; });
    if (hit >= 0) {
      const now = performance.now();
      if (lastTap.i === hit && now - lastTap.t < 380) { keys.splice(hit, 1); if (!keys.length) delete tl.tracks[S.focus]; S.selKey = null; afterKeys(); lastTap = { t: 0, i: -1 }; return; }
      lastTap = { t: now, i: hit };
      S.selKey = { id: S.focus, i: hit };
      drag = { kind: 'key', i: hit, x0: x, moved: false, k: keys[hit] };
      S.playing = false; syncPlay(); S.t = keys[hit].t; S.pending = {}; afterTime(); buildKeyPane();
      return;
    }
    drag = { kind: 'scrub' }; S.playing = false; syncPlay();
    S.t = xT(x); S.pending = {}; S.selKey = null; afterTime();
  });
  tlc.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = tlc.getBoundingClientRect(), x = e.clientX - r.left;
    if (drag.kind === 'scrub') { S.t = xT(x); afterTime(); return; }
    if (!drag.moved && Math.abs(x - drag.x0) < 4) return;
    drag.moved = true;
    const keys = S.proj.timeline.tracks[S.focus];
    drag.k.t = +xT(x).toFixed(3); keys.sort((a, b) => a.t - b.t);
    S.selKey = { id: S.focus, i: keys.indexOf(drag.k) }; S.t = drag.k.t; afterTime();
  });
  const up = () => { if (drag && drag.kind === 'key' && drag.moved) { markDirty(); buildKeyPane(); Oboeru.check(); } drag = null; };
  tlc.addEventListener('pointerup', up); tlc.addEventListener('pointercancel', up);
}
/* 時間軸の 高さ */
{
  const g = $('tlGrip'); let d = null;
  const sv = +localStorage.getItem('rig-tlh'); if (sv) document.documentElement.style.setProperty('--tlh', sv + 'px');
  g.addEventListener('pointerdown', e => { g.setPointerCapture(e.pointerId); d = { y: e.clientY, h: $('tl').getBoundingClientRect().height }; });
  g.addEventListener('pointermove', e => { if (!d) return; const h = clamp(d.h - (e.clientY - d.y), 110, 420); document.documentElement.style.setProperty('--tlh', h + 'px'); resize(); });
  const up = () => { if (d) localStorage.setItem('rig-tlh', Math.round($('tl').getBoundingClientRect().height)); d = null; };
  g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
}

/* ---------------- 道具（選択・リグ・メッシュ・手） ---------------- */
$('modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });
function setMode(m) {
  S.mode = m;
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  ov.className = m === 'pan' ? 'grab' : m === 'mesh' ? 'mesh' : '';
  syncHint();
}
$('autoBtns').addEventListener('click', e => {
  const b = e.target.closest('[data-auto]'); if (!b) return;
  S.auto[b.dataset.auto] = !S.auto[b.dataset.auto]; b.classList.toggle('on', S.auto[b.dataset.auto]);
  if (b.dataset.auto === 'phys') scene.phys.reset();
  localStorage.setItem('rig-auto', JSON.stringify(S.auto));
});
$('btnGuide').onclick = () => { S.guide = !S.guide; $('btnGuide').classList.toggle('on', S.guide); };
const editing = () => S.mode === 'mesh' || S.mode === 'rig';
function meshTarget() {
  const V = curValues(), kv = keyFactor(S.focus, V[S.focus]);
  return kv ? { id: S.focus, k: kv.k, f: kv.f, label: `「${PDEF[S.focus].label} ＝ ${V[S.focus].toFixed(2)}」の 形` } : { id: 'base', f: 1, label: 'もとの 形' };
}
function syncHint() {
  const h = $('hintbar');
  if (!S.proj || (S.mode !== 'mesh' && S.mode !== 'rig')) { h.hidden = true; return; }
  h.hidden = false;
  if (S.mode === 'rig') {
    const p = selPart();
    h.innerHTML = `<span class="tag">RIG</span><span>●を つまんで 位置を 合わせる</span><button id="hReRig">自動に もどす</button>`;
    $('hReRig').onclick = () => { const r = S.proj.rig; delete r.userFace; delete r.userNeck; delete r.userHip; delete r.userEyes; delete r.userMouth; S.proj.rig = autoRig(S.proj, q => IMG.get(q.asset) && IMG.get(q.asset).canvas, r); markDirty(); Oboeru.check(); toast('リグを 自動に もどしました'); };
    return;
  }
  const p = selPart();
  if (!p) { h.innerHTML = '<span class="tag">MESH</span><span>直したい パーツを 押して えらんでね</span>'; return; }
  const tg2 = meshTarget();
  h.innerHTML = `<span class="tag">MESH</span><span>${esc(p.name)}：${tg2.label}を 直して います</span><input type="range" id="hBrush" min="12" max="160" step="1" title="筆の 大きさ"><button id="hClear">この 形を 消す</button>`;
  const br = $('hBrush'); br.value = S.brush; br.addEventListener('input', () => { S.brush = +br.value; });
  $('hClear').onclick = () => {
    if (tg2.id === 'base') delete p.kf.base; else if (p.kf[tg2.id]) { p.kf[tg2.id][tg2.k] = null; if (!p.kf[tg2.id].min && !p.kf[tg2.id].max) delete p.kf[tg2.id]; }
    markDirty(); buildPartPane(); buildTree(); Oboeru.check(); toast('消しました');
  };
}

/* ---------------- 絵の 上の 操作 ---------------- */
const pts = new Map();
let gest = null;
function handles() {
  const r = S.proj.rig, out = [
    { k: 'face', x: r.face.x, y: r.face.y, label: '顔' },
    { k: 'faceR', x: r.face.x + r.face.r, y: r.face.y, label: '大きさ', small: true },
    { k: 'neck', x: r.neck.x, y: r.neck.y, label: '首' },
    { k: 'hip', x: r.hip.x, y: r.hip.y, label: '腰' },
  ];
  for (const s of ['L', 'R']) { const E = r.eyes[s]; out.push({ k: 'eye' + s, x: E.cx, y: E.cy, label: s === 'L' ? '左目' : '右目', small: true }, { k: 'eyeS' + s, x: E.x1, y: E.y1, label: '', small: true, corner: true }); }
  const M = r.mouth; out.push({ k: 'mouth', x: M.cx, y: M.cy, label: '口', small: true }, { k: 'mouthS', x: M.x1, y: M.y1, label: '', small: true, corner: true });
  const p = selPart();
  if (p && swayOf(p) !== 'none') { const rt = rootOf(p); out.push({ k: 'root', x: rt.x, y: rt.y, label: '根元' }); }
  return out;
}
ov.addEventListener('pointerdown', e => {
  if (!S.proj) return;
  ov.setPointerCapture(e.pointerId);
  const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  pts.set(e.pointerId, { x, y });
  if (pts.size === 2) {   // 2本指: 拡大・移動
    const [a, b] = [...pts.values()];
    gest = { kind: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, s: S.view.s, ox: S.view.ox, oy: S.view.oy };
    return;
  }
  if (pts.size > 2) { gest = null; return; }
  const [mx, my] = toModel(x, y);
  if (e.button === 1 || S.mode === 'pan' || spaceDown) { gest = { kind: 'pan', x, y, ox: S.view.ox, oy: S.view.oy, moved: true }; return; }
  if (S.mode === 'rig') {
    let best = null, bd = 22;
    for (const h of handles()) { const [sx, sy] = toScreen(h.x, h.y), d = Math.hypot(sx - x, sy - y); if (d < bd) { bd = d; best = h; } }
    if (best) { gest = { kind: 'handle', h: best, mx, my }; return; }
  }
  if (S.mode === 'mesh' && selPart()) {
    const p = selPart(), v = scene.verts.get(p.id), m = scene.meshes.get(p.id);
    const R = S.brush, w = new Float32Array(m.n); let any = false;
    for (let i = 0; i < m.n; i++) { const [sx, sy] = toScreen(v[i * 2], v[i * 2 + 1]), d = Math.hypot(sx - x, sy - y); if (d < R) { const q = 1 - d / R; w[i] = q * q * (3 - 2 * q); any = true; } }
    if (any) { gest = { kind: 'mesh', p, w, mx, my, tgt: meshTarget() }; return; }
  }
  gest = { kind: 'tap', x, y, ox: S.view.ox, oy: S.view.oy, mx, my, moved: false };
});
ov.addEventListener('pointermove', e => {
  const r = ov.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (pts.has(e.pointerId)) pts.set(e.pointerId, { x, y });
  hover = { x, y };
  if (!gest) return;
  if (gest.kind === 'pinch' && pts.size >= 2) {
    const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const ns = clamp(gest.s * d / Math.max(1, gest.d), 0.05, 12);
    S.view.s = ns; S.view.ox = cx - (gest.cx - gest.ox) * ns / gest.s; S.view.oy = cy - (gest.cy - gest.oy) * ns / gest.s; syncZoom();
    return;
  }
  if (gest.kind === 'tap' || gest.kind === 'pan') {
    if (!gest.moved && Math.hypot(x - gest.x, y - gest.y) < 6) return;
    gest.moved = true; S.view.ox = gest.ox + x - gest.x; S.view.oy = gest.oy + y - gest.y; return;
  }
  const [mx, my] = toModel(x, y), dx = mx - gest.mx, dy = my - gest.my;
  gest.mx = mx; gest.my = my;
  if (gest.kind === 'handle') { moveHandle(gest.h, dx, dy, mx, my); return; }
  if (gest.kind === 'mesh') {
    const p = gest.p, t = gest.tgt, n = scene.meshes.get(p.id).n;
    let arr;
    if (t.id === 'base') arr = p.kf.base || (p.kf.base = new Array(n * 2).fill(0));
    else { const o = p.kf[t.id] || (p.kf[t.id] = { min: null, max: null }); arr = o[t.k] || (o[t.k] = new Array(n * 2).fill(0)); }
    const inv = 1 / Math.max(0.05, t.f);
    for (let i = 0; i < n; i++) if (gest.w[i]) { arr[i * 2] += dx * gest.w[i] * inv; arr[i * 2 + 1] += dy * gest.w[i] * inv; }
    gest.edited = true;
  }
});
function moveHandle(h, dx, dy, mx, my) {
  const r = S.proj.rig;
  if (h.k === 'face') { r.face.x += dx; r.face.y += dy; r.userFace = true; }
  else if (h.k === 'faceR') { r.face.r = Math.max(10, Math.hypot(mx - r.face.x, my - r.face.y)); r.userFace = true; }
  else if (h.k === 'neck') { r.neck.x += dx; r.neck.y += dy; r.userNeck = true; }
  else if (h.k === 'hip') { r.hip.x += dx; r.hip.y += dy; r.userHip = true; }
  else if (h.k === 'eyeL' || h.k === 'eyeR') { const E = r.eyes[h.k.slice(3)]; r.eyes[h.k.slice(3)] = boxObj([E.x0 + dx, E.y0 + dy, E.x1 + dx, E.y1 + dy]); r.userEyes = true; }
  else if (h.k === 'eyeSL' || h.k === 'eyeSR') { const s = h.k.slice(4), E = r.eyes[s]; r.eyes[s] = boxObj([E.x0, E.y0, Math.max(E.x0 + 6, mx), Math.max(E.y0 + 4, my)]); r.userEyes = true; }
  else if (h.k === 'mouth') { const M = r.mouth; r.mouth = boxObj([M.x0 + dx, M.y0 + dy, M.x1 + dx, M.y1 + dy]); r.userMouth = true; }
  else if (h.k === 'mouthS') { const M = r.mouth; r.mouth = boxObj([M.x0, M.y0, Math.max(M.x0 + 6, mx), Math.max(M.y0 + 3, my)]); r.userMouth = true; }
  else if (h.k === 'root') { const p = selPart(), rt = rootOf(p); p.root = { x: rt.x + dx, y: rt.y + dy }; }
  h.x = mx; h.y = my;
  markDirty();
}
function endPointer(e) {
  pts.delete(e.pointerId);
  if (!gest) return;
  if (gest.kind === 'pinch') { if (pts.size < 2) gest = null; return; }
  if (gest.kind === 'tap' && !gest.moved) {
    const V = curValues(), p = scene.hit(S.proj, gest.mx, gest.my, V, lastBlink);
    selectPart(p ? p.id : null);
  }
  if (gest.kind === 'mesh' && gest.edited) { markDirty(); buildPartPane(); buildTree(); }
  gest = null;
}
ov.addEventListener('pointerup', endPointer); ov.addEventListener('pointercancel', endPointer);
ov.addEventListener('pointerleave', () => { hover = null; });
ov.addEventListener('wheel', e => { e.preventDefault(); const r = ov.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
let hover = null, spaceDown = false;

/* ---------------- 重ねて 描く もの ---------------- */
function drawOverlay() {
  const W = ov.width / dpr, H = ov.height / dpr;
  og.setTransform(dpr, 0, 0, dpr, 0, 0); og.clearRect(0, 0, W, H);
  if (!S.proj) return;
  const rig = S.proj.rig, sc = (x, y) => toScreen(x, y);
  const p = selPart();
  /* ガイド */
  if (S.guide || S.mode === 'rig') {
    og.save(); og.setLineDash([4, 4]); og.lineWidth = 1.2; og.strokeStyle = 'rgba(30,28,20,.55)';
    const [fx, fy] = sc(rig.face.x, rig.face.y); og.beginPath(); og.arc(fx, fy, rig.face.r * S.view.s, 0, Math.PI * 2); og.stroke();
    for (const s of ['L', 'R']) { const E = rig.eyes[s], [a, b] = sc(E.x0, E.y0), [c, d] = sc(E.x1, E.y1); og.strokeRect(a, b, c - a, d - b); }
    const M = rig.mouth, [ma, mb] = sc(M.x0, M.y0), [mc, md] = sc(M.x1, M.y1); og.strokeRect(ma, mb, mc - ma, md - mb);
    const [nx, ny] = sc(rig.neck.x, rig.neck.y), [hx, hy] = sc(rig.hip.x, rig.hip.y);
    og.beginPath(); og.moveTo(fx, fy); og.lineTo(nx, ny); og.lineTo(hx, hy); og.stroke();
    og.restore();
  }
  /* えらんだ パーツの わく と 名札 */
  if (p) {
    const b = scene.bounds(p.id);
    if (b) {
      const [a, c] = sc(b[0], b[1]), [d, e] = sc(b[2], b[3]);
      og.save(); og.setLineDash([5, 4]); og.strokeStyle = '#1E1C14'; og.lineWidth = 1.2; og.strokeRect(a, c, d - a, e - c); og.setLineDash([]);
      for (const [qx, qy] of [[a, c], [d, c], [a, e], [d, e]]) { og.fillStyle = '#FFFEF7'; og.fillRect(qx - 3.5, qy - 3.5, 7, 7); og.strokeRect(qx - 3.5, qy - 3.5, 7, 7); }
      og.font = "700 12px 'Zen Maru Gothic', sans-serif";
      const tw = og.measureText(p.name).width + 18, ty = Math.max(14, c - 14);
      og.fillStyle = '#1E1C14'; rr(og, (a + d) / 2 - tw / 2, ty - 10, tw, 20, 10); og.fill();
      og.fillStyle = '#E1DD60'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillText(p.name, (a + d) / 2, ty);
      og.restore();
    }
  }
  /* メッシュ */
  if (S.mode === 'mesh' && p) {
    const m = scene.meshes.get(p.id), v = scene.verts.get(p.id);
    if (m && v) {
      og.save(); og.strokeStyle = 'rgba(30,28,20,.5)'; og.lineWidth = 1; og.beginPath();
      const C = m.cols + 1;
      for (let r = 0; r <= m.rows; r++) for (let c = 0; c <= m.cols; c++) {
        const i = r * C + c, [x, y] = sc(v[i * 2], v[i * 2 + 1]);
        if (c < m.cols) { const [x2, y2] = sc(v[(i + 1) * 2], v[(i + 1) * 2 + 1]); og.moveTo(x, y); og.lineTo(x2, y2); }
        if (r < m.rows) { const [x3, y3] = sc(v[(i + C) * 2], v[(i + C) * 2 + 1]); og.moveTo(x, y); og.lineTo(x3, y3); }
      }
      og.stroke();
      for (let i = 0; i < m.n; i++) { const [x, y] = sc(v[i * 2], v[i * 2 + 1]); og.fillStyle = '#FFFEF7'; og.strokeStyle = '#1E1C14'; og.beginPath(); og.arc(x, y, 2.6, 0, Math.PI * 2); og.fill(); og.stroke(); }
      og.restore();
    }
    if (hover) { og.save(); og.strokeStyle = 'rgba(30,28,20,.6)'; og.setLineDash([3, 4]); og.beginPath(); og.arc(hover.x, hover.y, S.brush, 0, Math.PI * 2); og.stroke(); og.restore(); }
  }
  /* リグの つまみ */
  if (S.mode === 'rig') {
    og.save(); og.font = "700 11px 'Zen Maru Gothic', sans-serif"; og.textBaseline = 'middle';
    for (const h of handles()) {
      const [x, y] = sc(h.x, h.y), r = h.small ? 6 : 9;
      og.beginPath(); if (h.corner) og.rect(x - 5, y - 5, 10, 10); else og.arc(x, y, r, 0, Math.PI * 2);
      og.fillStyle = h.k === 'root' ? '#F2A0B8' : '#E1DD60'; og.fill(); og.strokeStyle = '#1E1C14'; og.lineWidth = 2; og.stroke();
      if (h.label) { og.fillStyle = '#1E1C14'; og.textAlign = 'left'; og.fillText(h.label, x + r + 5, y); }
    }
    og.restore();
  }
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/* ---------------- 毎フレーム ---------------- */
let last = performance.now(), clock = 0, lastBlink = 0, slT = 0;
function frame(now) {
  const raw = Math.max(0, (now - last) / 1000), dt = Math.min(0.1, raw); last = now;
  if (S.proj) {
    if (S.playing) {
      const dur = S.proj.timeline.dur;
      S.t += Math.min(1, raw) * S.speed;   // 再生は 本当の 時計で（コマが 落ちても ずれない）
      if (S.t >= dur) { if (S.loop) S.t %= dur; else { S.t = dur; S.playing = false; syncPlay(); } }
      tlDirty = true; $('tNow').textContent = fmtT(S.t);
      slT += dt; if (slT > 0.05) { slT = 0; const V = curValues(); for (const id in S.proj.timeline.tracks) syncParamRow(id, V[id]); syncKeyDots(); }
    }
    const live = !editing();
    if (live) clock += dt;
    const V0 = curValues();
    const a = autoValues(V0, clock, { blink: live && S.auto.blink, idle: live && S.auto.idle });
    lastBlink = a.blink;
    for (const p of S.proj.parts) if (!rd.tex.has(p.asset) && IMG.has(p.asset)) rd.texture(p.asset, IMG.get(p.asset).canvas);
    scene.pose(S.proj, a.V, a.blink, live ? a.breathPh : 0, dt, live && S.auto.phys, a.wavePh);
    const t0 = performance.now();
    scene.render(rd, S.proj, S.view, dpr, null, a.V, a.blink, S.mode === 'mesh' ? S.sel : null);
    S.drawMs = performance.now() - t0;
  } else if (rd) { rd.begin(S.view, dpr, null); }
  drawOverlay();
  if (tlDirty) drawTL();
  requestAnimationFrame(frame);
}

/* ---------------- 書き出し ---------------- */
function exportDialog() {
  if (!S.proj) { toast('先に PSD を 読みこんでね'); return; }
  const dur = S.proj.timeline.dur;
  const b = modal(`${head('04', 'Export', '書き出し')}
    <div class="fm"><span class="lb">形式</span><div class="pills" id="exFmt"><button class="pill on" data-v="webm">WebM</button><button class="pill" data-v="mp4">MP4</button><button class="pill" data-v="gif">GIF</button><button class="pill" data-v="png">いまの 絵（PNG）</button></div></div>
    <div class="fm"><span class="lb">うしろ</span><div class="pills" id="exBg"><button class="pill on" data-v="none">すける</button><button class="pill" data-v="white">白</button><button class="pill" data-v="cream">生成り</button><button class="pill" data-v="gb">GB（緑）</button></div></div>
    <div class="fm"><span class="lb">大きさ</span><div class="pills" id="exSize"><button class="pill on" data-v="1">原寸（${S.proj.w}×${S.proj.h}）</button><button class="pill" data-v="0.5">半分</button><button class="pill" data-v="w720">横 720</button><button class="pill" data-v="w480">横 480</button></div></div>
    <div class="fm"><span class="lb">こま数（1秒あたり）</span><div class="pills" id="exFps"><button class="pill" data-v="15">15</button><button class="pill" data-v="24">24</button><button class="pill on" data-v="30">30</button><button class="pill" data-v="60">60</button></div></div>
    <p class="note">長さは 時間軸の ${dur} 秒。ゆれものは 1周 先に 回して おくので、最初と 最後が つながります。まばたき・ゆらぎの 自動は、上の ボタンの 状態の まま 入ります。</p>
    <p class="note" id="exNote"></p>
    <div class="prog" id="exProg" hidden><i id="exBar"></i></div>
    <div class="mfoot"><button class="btn btn-o" id="exNo">やめる</button><button class="btn btn-y" id="exGo">書き出す <span class="arr">→</span></button></div>`);
  const pick = id => b.querySelector(`#${id} .on`).dataset.v;
  for (const id of ['exFmt', 'exBg', 'exSize', 'exFps']) $(id).addEventListener('click', e => { const x = e.target.closest('.pill'); if (!x) return; $(id).querySelectorAll('.pill').forEach(y => y.classList.toggle('on', y === x)); note(); });
  const note = () => {
    const f = pick('exFmt'), bg = pick('exBg');
    $('exNote').textContent = f === 'mp4' && bg === 'none' ? 'MP4 は すけません（黒に なります）。うしろを えらんでね。' : f === 'gif' && bg === 'none' ? 'GIF の すけは ふちが ギザギザに なりやすいです。' : f === 'webm' && bg === 'none' ? 'WebM の すけは ブラウザに よります。' : '';
  };
  note();
  $('exNo').onclick = closeModal;
  $('exGo').onclick = async () => {
    const opt = { fmt: pick('exFmt'), bg: pick('exBg'), size: pick('exSize'), fps: +pick('exFps') };
    $('exGo').disabled = true; $('exProg').hidden = false; $('modal').dataset.lock = '1';
    try { await runExport(opt, (i, n, t) => { $('exBar').style.width = (i / n * 100) + '%'; $('exNote').textContent = t || `${i} / ${n}`; }); closeModal(); }
    catch (e) { console.error(e); $('exNote').textContent = '書き出せませんでした: ' + e.message; $('exGo').disabled = false; }
    finally { delete $('modal').dataset.lock; }
  };
}
const BGS = { none: null, white: [1, 1, 1], cream: [0.984, 0.98, 0.925], gb: [0, 0.694, 0.251] };
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
async function runExport(opt, prog) {
  const P = S.proj, base = (P.name || 'rig').replace(/[\\/:*?"<>|]/g, '_');
  let sc = opt.size === '0.5' ? 0.5 : opt.size === 'w720' ? 720 / P.w : opt.size === 'w480' ? 480 / P.w : 1;
  let W = Math.round(P.w * sc), H = Math.round(P.h * sc);
  if (opt.fmt === 'mp4' || opt.fmt === 'webm') { W -= W % 2; H -= H % 2; }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const r = new Renderer(c, { keep: true });
  for (const q of P.parts) { const im = IMG.get(q.asset); if (im) r.texture(q.asset, im.canvas); }
  const view = { s: W / P.w, ox: 0, oy: 0 }, bg = BGS[opt.bg];
  if (opt.fmt === 'png') {
    const V0 = curValues(), a = autoValues(V0, clock, { blink: false, idle: false });
    const sc2 = new Scene(); sc2.meshes = scene.meshes; sc2.alpha = scene.alpha; for (const q of P.parts) sc2.verts.set(q.id, new Float32Array(scene.meshes.get(q.id).n * 2));
    sc2.pose(P, a.V, 0, 0, 0, false); sc2.render(r, P, view, 1, bg, a.V, 0);
    download(await new Promise(res => c.toBlob(res, 'image/png')), base + '.png'); toast('PNG を 書き出しました'); return;
  }
  const dur = P.timeline.dur, fps = opt.fps, N = Math.max(1, Math.round(dur * fps)), dt = 1 / fps;
  const per = dur / Math.max(1, Math.round(dur / 3.4)), bper = dur / Math.max(1, Math.round(dur / 3.6));
  const sc2 = new Scene(); sc2.meshes = scene.meshes; sc2.alpha = scene.alpha;
  for (const q of P.parts) sc2.verts.set(q.id, new Float32Array(scene.meshes.get(q.id).n * 2));
  const tl = P.timeline;
  const valuesAt = t => { const V = Object.assign({}, P.values); for (const id in tl.tracks) { const v = evalTrack(tl.tracks[id], t, tl.ease, dur, true); if (v != null) V[id] = v; } return autoValues(V, t, { blink: S.auto.blink, idle: S.auto.idle, blinkPeriod: per, breathPeriod: bper, loopDur: dur }); };
  const stepAt = (i, draw) => { const t = (i % N) * dt, a = valuesAt(t); sc2.pose(P, a.V, a.blink, a.breathPh, dt, S.auto.phys, a.wavePh); if (draw) sc2.render(r, P, view, 1, bg, a.V, a.blink); };
  prog(0, N, 'ゆれを ならして います…'); await sleep(0);
  for (let i = 0; i < N * 2; i++) stepAt(i, false);
  if (opt.fmt === 'gif') {
    const g2 = document.createElement('canvas'); g2.width = W; g2.height = H; const gg = g2.getContext('2d', { willReadFrequently: true });
    const raw = [], sample = [], gstep = Math.max(1, Math.round(N / 6)) * 3;
    for (let i = 0; i < N; i++) {
      stepAt(i, true); gg.clearRect(0, 0, W, H); gg.drawImage(c, 0, 0);
      const d = gg.getImageData(0, 0, W, H).data; raw.push(d);
      for (let p = 0; p < d.length; p += 4 * gstep) if (d[p + 3] >= 128) sample.push([d[p], d[p + 1], d[p + 2]]);
      if (i % 4 === 0) { prog(i + 1, N, `描いて います ${i + 1} / ${N}`); await sleep(0); }
    }
    prog(N, N, '色を きめて います…'); await sleep(0);
    const useA = !bg, pal = sample.length ? medianCut(sample, useA ? 255 : 256) : [[0, 0, 0], [255, 255, 255]];
    const tr = useA ? pal.length : -1; if (useA) pal.push([0, 0, 0]);
    const cache = new Int16Array(32768).fill(-1);
    const near = (rr2, g3, b3) => { const k = ((rr2 >> 3) << 10) | ((g3 >> 3) << 5) | (b3 >> 3); let v = cache[k]; if (v >= 0) return v; let bi = 0, bd = 1e9; for (let i = 0; i < pal.length; i++) { if (i === tr) continue; const q = pal[i], a1 = rr2 - q[0], a2 = g3 - q[1], a3 = b3 - q[2], dd = a1 * a1 * 0.9 + a2 * a2 * 1.2 + a3 * a3 * 0.7; if (dd < bd) { bd = dd; bi = i; } } cache[k] = bi; return bi; };
    const frames = [];
    for (let i = 0; i < N; i++) {
      const d = raw[i], idx = new Uint8Array(W * H);
      for (let p = 0, q = 0; q < idx.length; p += 4, q++) idx[q] = (useA && d[p + 3] < 128) ? tr : near(d[p], d[p + 1], d[p + 2]);
      frames.push(idx); raw[i] = null;
      if (i % 4 === 0) { prog(i + 1, N, `色を 合わせて います ${i + 1} / ${N}`); await sleep(0); }
    }
    const bytes = gifBuild(frames, W, H, Math.max(2, Math.round(100 / fps)), pal, tr);
    download(new Blob([bytes], { type: 'image/gif' }), base + '.gif'); toast('GIF を 書き出しました'); return;
  }
  const types = opt.fmt === 'mp4' ? ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4'] : ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mime = types.find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error(opt.fmt.toUpperCase() + ' の 録画に この ブラウザは 対応して いません');
  const stream = c.captureStream(0), track = stream.getVideoTracks()[0];
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 10e6 });
  const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const stopped = new Promise(res => { rec.onstop = res; });
  rec.start();
  const t0 = performance.now();
  for (let i = 0; i < N; i++) {
    stepAt(i, true); if (track.requestFrame) track.requestFrame();
    prog(i + 1, N, `録画して います ${i + 1} / ${N}`);
    const wait = t0 + (i + 1) * 1000 / fps - performance.now(); await sleep(Math.max(0, wait));
  }
  rec.stop(); await stopped;
  download(new Blob(chunks, { type: mime }), base + '.' + (opt.fmt === 'mp4' ? 'mp4' : 'webm'));
  toast(opt.fmt.toUpperCase() + ' を 書き出しました');
}

/* ---------------- ボタン・キー ---------------- */
$('btnNew').onclick = newProj;
$('btnList').onclick = openList;
$('emList').onclick = openList;
$('btnSave').onclick = save;
$('btnSaveAs').onclick = saveAs;
$('btnOpenPsd').onclick = () => $('psdIn').click();
$('emOpen').onclick = () => $('psdIn').click();
$('btnExport').onclick = exportDialog;
$('btnUndo').onclick = () => Oboeru.undo();
$('btnRedo').onclick = () => Oboeru.redo();
$('pname').onclick = async () => { if (!S.proj) return; const n = await askText('Name', '作品の 名前', S.proj.name); if (n) { S.proj.name = n; markDirty(); Oboeru.check(); } };
$('btnParts').onclick = () => document.body.classList.toggle('left-open');
$('btnPanel').onclick = () => document.body.classList.toggle('right-open');
$('psdIn').addEventListener('change', e => { const f = [...e.target.files]; e.target.value = ''; loadFiles(f); });
stage.addEventListener('dragover', e => { e.preventDefault(); $('drop').classList.add('on'); });
stage.addEventListener('dragleave', () => $('drop').classList.remove('on'));
stage.addEventListener('drop', e => { e.preventDefault(); $('drop').classList.remove('on'); loadFiles(e.dataTransfer.files); });
addEventListener('keydown', e => {
  const t = e.target, typing = t && (t.tagName === 'INPUT' && /^(text|search|number)$/.test(t.type) || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); e.shiftKey ? saveAs() : save(); return; }
  if (e.key === 'Escape' && !$('modal').hidden && !$('modal').dataset.lock) { closeModal(); return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey || !$('modal').hidden) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (!e.repeat) { spaceDown = true; $('tPlay').click(); } }
  else if (k === 'v') setMode('select'); else if (k === 'r') setMode('rig'); else if (k === 'm') setMode('mesh'); else if (k === 'h') setMode('pan');
  else if (k === 'g') $('btnGuide').click();
  else if (k === 'k') addKey();
  else if ((k === 'delete' || k === 'backspace') && S.selKey && S.proj) {
    const keys = S.proj.timeline.tracks[S.selKey.id]; if (keys) { keys.splice(S.selKey.i, 1); if (!keys.length) delete S.proj.timeline.tracks[S.selKey.id]; S.selKey = null; afterKeys(); }
  }
});
addEventListener('keyup', e => { if (e.key === ' ') spaceDown = false; });
addEventListener('resize', () => { resize(); });
new ResizeObserver(() => resize()).observe(stage);
new ResizeObserver(() => resize()).observe(tlc);

/* ---------------- はじめ ---------------- */
async function boot() {
  try { rd = new Renderer(glc); } catch (e) { $('emNote').textContent = e.message; }
  try { const a = JSON.parse(localStorage.getItem('rig-auto')); if (a) Object.assign(S.auto, a); } catch (_) {}
  document.querySelectorAll('#autoBtns [data-auto]').forEach(b => b.classList.toggle('on', !!S.auto[b.dataset.auto]));
  resize();
  await Store.init();
  $('emNote').textContent = Store.server ? '作品は 手元の サーバーに しまいます（PC と タブレットで 同じ 作品が 開けます）。' : '作品は この ブラウザの 中に しまいます。絵は 外へ 送りません。';
  Oboeru.start({ key: 'psd-rig', save: false, forms: false, get: snapshot, set: restore });
  /* もどすの 押せる／押せないを 上の バーに うつす */
  setInterval(() => { const b = document.querySelectorAll('.obo button'); if (b.length === 2) { $('btnUndo').disabled = b[0].disabled; $('btnRedo').disabled = b[1].disabled; } }, 250);
  try {
    const w = await Store.loadWork();
    if (w && w.proj) {
      await loadAssetsFor(w.proj);
      openProj(normalize(w.proj), w.id || null);
      S.dirty = !!w.dirty; S.t = w.t || 0; syncTitle(); afterTime();
      Oboeru.cut();
    } else showEmpty();
  } catch (e) { console.warn(e); showEmpty(); }
  syncHint();
  requestAnimationFrame(frame);
  setTimeout(() => { if (S.proj) Store.gc(S.proj.parts.map(p => p.asset)).catch(() => {}); }, 4000);
}
window.__rig = { S, scene, IMG };   // しらべる 用
boot();
