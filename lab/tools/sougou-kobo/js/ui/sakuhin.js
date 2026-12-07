/* 作品の 新規・保存・別名で 保存・作品一覧（コマ動画・AEタブレット版と 同じ 方式）。

   保存先は PC の サーバー（serve.py の /api/kobo/projects）。PC と タブレットで 同じ 作品が 開ける。
     ・初回の 保存で 名前を 聞き、あとは 上書き。
     ・未保存の ときは 名前の 横に ●。閉じる ときに 確認。
     ・作品一覧は サムネつき。おすと 開く、✕ で 消す（サーバーの ごみ箱へ）。
     ・Ctrl+S 保存／Ctrl+Shift+S 別名で 保存。
   絵（assets）と 音は 中身の かぎ（ハッシュ）で 1回だけ 預け、作品の JSON には かぎだけ 書く。
   端末の 中の じどう保存（IndexedDB）は 落ちた とき用に そのまま 動いて いる。

   サーバーが 無い（公開版）ときは ボタンを 出さない。 */

import { S, changeCount, onBump } from '../state.js?v=473';

const API = '/api/kobo';
let H = null;               // main.js から もらう 呼び出し口
let savedAt = -1;           // 保存した ときの 変更回数
let busy = false;
let enabled = false;

/* ---------- かぎ（ハッシュ）。http の タブレットでは crypto.subtle が 使えない ので 自前で ---------- */
export function hashStr(s){
  let h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
  for(let i = 0; i < s.length; i++){
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0') + '-' + s.length.toString(36);
}
function hashBytes(buf){
  const u = new Uint8Array(buf);
  let h1 = 0x9e3779b9 ^ u.length, h2 = 0x85ebca6b ^ u.length;
  for(let i = 0; i < u.length; i++){
    h1 = Math.imul(h1 ^ u[i], 2654435761);
    h2 = Math.imul(h2 ^ u[i], 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 'a' + (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0') + '-' + u.length.toString(36);
}
const sent = new Set();     // この ページで もう 預けた かぎ

export function dataUrlParts(src){
  const m = /^data:([^;,]+)(;base64)?,/.exec(src || '');
  if(!m) return null;
  const body = src.slice(m[0].length);
  let bytes;
  if(m[2]){
    const bin = atob(body);
    bytes = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else bytes = new TextEncoder().encode(decodeURIComponent(body));
  return { type: m[1], bytes };
}

export async function putMedia(key, bytes, type){
  if(sent.has(key)) return;
  try{
    const r = await fetch(API + '/media/' + key + '/exists', { cache: 'no-store' });
    if(r.ok && (await r.json()).exists){ sent.add(key); return; }
  }catch(_){}
  const r = await fetch(API + '/media/' + key, { method: 'PUT', headers: { 'Content-Type': type || 'application/octet-stream' }, body: bytes });
  if(!r.ok) throw new Error('絵を 預けられませんでした（' + r.status + '）');
  sent.add(key);
}

export function blobToDataUrl(b){
  return new Promise((ok, ng) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = ng; r.readAsDataURL(b); });
}

/* ---------- 名前と ● ---------- */
const dirty = () => changeCount() !== savedAt;
function paint(){
  const el = document.getElementById('skName');
  if(!el) return;
  const name = (S.proj && S.proj.name) || 'むだい';
  el.textContent = name;
  el.title = S.proj && S.proj.saveId ? '「' + name + '」（PC に 保存ずみ）' : 'まだ PC に 保存して いません';
  const dot = document.getElementById('skDot');
  if(dot) dot.hidden = !dirty();
}
/** 作品を 開いた・新しく した 直後に よぶ（いまの 状態を「保存ずみ」と みなす） */
export function markClean(){ savedAt = changeCount(); paint(); }
/** 新しい 作品（まだ 一度も 保存して いない）。中身が あれば 未保存あつかい */
export function markNew(){ savedAt = changeCount() - (S.proj && S.proj.layers && S.proj.layers.length ? 1 : 0); paint(); }

/* ---------- 小窓 ---------- */
export function modal(title){
  const back = document.createElement('div');
  back.className = 'sk-back';
  back.innerHTML = '<div class="sk-box" role="dialog" aria-modal="true"><div class="sk-head"><h2></h2><button class="sk-close" aria-label="とじる">✕</button></div><div class="sk-body"></div></div>';
  back.querySelector('h2').textContent = title;
  document.body.appendChild(back);
  const close = () => back.remove();
  back.querySelector('.sk-close').onclick = close;
  back.addEventListener('click', (e) => { if(e.target === back) close(); });
  back.addEventListener('keydown', (e) => { e.stopPropagation(); if(e.key === 'Escape') close(); });
  return { back, body: back.querySelector('.sk-body'), close };
}

export function ask(title, text, opt = {}){
  return new Promise((resolve) => {
    const m = modal(title);
    m.back.querySelector('.sk-box').classList.add('sk-small');
    const p = document.createElement('p'); p.className = 'sk-text'; p.textContent = text; m.body.appendChild(p);
    let inp = null;
    if(opt.input != null){
      inp = document.createElement('input'); inp.type = 'text'; inp.maxLength = 60; inp.value = opt.input; inp.className = 'sk-input';
      m.body.appendChild(inp);
      setTimeout(() => { inp.focus(); inp.select(); }, 30);
    }
    const row = document.createElement('div'); row.className = 'sk-row';
    const done = (v) => { m.close(); resolve(v); };
    (opt.buttons || [['no', opt.cancel || 'やめる'], ['ok', opt.ok || 'OK', 'y']]).forEach(([v, label, cls]) => {
      const b = document.createElement('button');
      b.className = 'sk-btn' + (cls ? ' sk-' + cls : '');
      b.textContent = label;
      b.onclick = () => done(v === 'ok' && inp ? (inp.value.trim() || null) : v);
      row.appendChild(b);
    });
    m.body.appendChild(row);
    m.back.querySelector('.sk-close').onclick = () => done(null);
    m.back.addEventListener('keydown', (e) => { if(e.key === 'Enter' && inp) done(inp.value.trim() || null); if(e.key === 'Escape') done(null); });
  });
}

/* 未保存なら 聞く。true … 先へ 進んで よい */
async function okToLeave(what){
  if(!dirty()) return true;
  const v = await ask('保存して いない 変更が あります', what + ' 前に 保存しますか？', {
    buttons: [['cancel', 'やめる'], ['discard', '保存しないで ' + what], ['save', '保存して ' + what, 'y']]
  });
  if(v === 'save') return await save(false);
  return v === 'discard';
}

/* ---------- 保存 ---------- */
async function save(asNew){
  if(busy || !S.ready) return false;
  let name = (S.proj.name || '').trim();
  let id = S.proj.saveId;
  if(asNew || !id){
    const v = await ask(asNew ? '別名で 保存' : '作品を 保存', 'この 作品の 名前を つけてね。PC に 保存して、タブレットからも 開けます。',
      { input: asNew ? (name || 'むだい') + ' のコピー' : (name && name !== 'むだい' ? name : ''), ok: '保存する' });
    if(!v) return false;
    name = v;
    id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  busy = true;
  H.busy(true, '保存して います…');
  try{
    const proj = JSON.parse(JSON.stringify(H.plain(S.proj)));
    proj.name = name; proj.saveId = id;
    const list = Object.values(proj.assets || {});
    let i = 0;
    for(const a of list){
      i++;
      if(i % 10 === 0) H.busy(true, '絵を 預けて います… ' + i + ' / ' + list.length);
      if(!a.src || !/^data:/.test(a.src)) continue;
      const key = 'i' + hashStr(a.src);
      const part = dataUrlParts(a.src);
      if(!part) continue;
      await putMedia(key, part.bytes, part.type);
      a.src = null; a.media = key;
    }
    let audio = null;
    const au = H.getAudio();
    if(au && au.bytes){
      const key = hashBytes(au.bytes);
      await putMedia(key, au.bytes, 'audio/wav');
      audio = { name: au.name, media: key };
    }
    const body = { name, thumb: H.thumb() || '', proj, audio, app: 'sougou-kobo' };
    const r = await fetch(API + '/projects/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if(!r.ok) throw new Error('保存できませんでした（' + r.status + '）');
    /* 保存できたら、いまの 作品にも 名前と ばんごうを のこす（元に戻すには 積まない） */
    S.proj.name = name; S.proj.saveId = id;
    H.afterSave(id);
    markClean();
    H.toast('「' + name + '」を 保存しました');
    return true;
  }catch(err){
    H.toast(err.message || '保存できませんでした');
    return false;
  }finally{
    busy = false;
    H.busy(false);
  }
}

/* ---------- 開く ---------- */
async function openWork(id){
  if(!(await okToLeave('開く'))) return;
  H.busy(true, '作品を 開いて います…');
  try{
    const r = await fetch(API + '/projects/' + id, { cache: 'no-store' });
    if(!r.ok) throw new Error('開けませんでした（' + r.status + '）');
    const d = await r.json();
    const proj = d.proj;
    const list = Object.values(proj.assets || {});
    let i = 0;
    for(const a of list){
      i++;
      if(i % 10 === 0) H.busy(true, '絵を 読んで います… ' + i + ' / ' + list.length);
      if(a.media && !a.src){
        const m = await fetch(API + '/media/' + a.media);
        if(!m.ok) continue;
        a.src = await blobToDataUrl(await m.blob());
        sent.add(a.media);
        delete a.media;
      }
    }
    let audio = null;
    if(d.audio && d.audio.media){
      const m = await fetch(API + '/media/' + d.audio.media);
      if(m.ok){ audio = { name: d.audio.name, bytes: await m.arrayBuffer() }; sent.add(d.audio.media); }
    }
    proj.name = d.name || proj.name; proj.saveId = id;
    H.busy(false);
    await H.openProject(proj, audio, 's_' + id);
    markClean();
  }catch(err){
    H.busy(false);
    H.toast(err.message || '開けませんでした');
  }
}

/* ---------- 作品一覧 ---------- */
function whenText(ms){
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
async function showList(){
  const m = modal('作品一覧');
  const note = document.createElement('p'); note.className = 'sk-text'; note.textContent = 'PC に 保存した 作品です。おすと 開きます。';
  m.body.appendChild(note);
  const grid = document.createElement('div'); grid.className = 'sk-grid';
  m.body.appendChild(grid);
  let list = [];
  try{ list = await (await fetch(API + '/projects', { cache: 'no-store' })).json(); }
  catch(_){ note.textContent = '一覧を 取れませんでした。PC の 総合工房サーバーが 動いて いるか 見てね。'; return; }
  if(!list.length){ note.textContent = 'まだ ありません。上の「保存」で PC に 保存すると、ここに 出ます。'; return; }
  list.forEach(it => {
    const card = document.createElement('div'); card.className = 'sk-card' + (S.proj && S.proj.saveId === it.id ? ' now' : '');
    const open = document.createElement('button'); open.className = 'sk-open';
    const pic = it.thumb ? Object.assign(document.createElement('img'), { src: it.thumb, alt: '' }) : Object.assign(document.createElement('span'), { className: 'sk-none', textContent: 'サムネ なし' });
    const b = document.createElement('b'); b.textContent = it.name || 'むだい';
    const s = document.createElement('small');
    s.textContent = whenText(it.updated) + (it.w ? '・' + it.w + '×' + it.h : '') + (it.seconds ? '・' + (+it.seconds).toFixed(0) + '秒' : '');
    open.append(pic, b, s);
    open.onclick = () => { m.close(); openWork(it.id); };
    const x = document.createElement('button'); x.className = 'sk-x'; x.textContent = '✕';
    x.setAttribute('aria-label', '「' + (it.name || 'むだい') + '」を 消す');
    x.onclick = async (e) => {
      e.stopPropagation();
      const v = await ask('作品を 消す', '「' + (it.name || 'むだい') + '」を 一覧から 消します。（PC の projects/trash に うつすので、まちがえた ときは 手で もどせます）',
        { ok: '消す', cancel: 'やめる' });
      if(v !== 'ok') return;
      const r = await fetch(API + '/projects/' + it.id, { method: 'DELETE' });
      if(!r.ok) return H.toast('消せませんでした');
      if(S.proj && S.proj.saveId === it.id){ delete S.proj.saveId; savedAt = -1; paint(); }
      card.remove();
      if(!grid.children.length) note.textContent = 'まだ ありません。上の「保存」で PC に 保存すると、ここに 出ます。';
      H.toast('「' + (it.name || 'むだい') + '」を 消しました');
    };
    card.append(open, x);
    grid.appendChild(card);
  });
}

/* ---------- 新規 ---------- */
async function newWork(){
  if(!(await okToLeave('新規に する'))) return;
  H.startNew();
}

/* ---------- はじめる ---------- */
export async function initSakuhin(hooks){
  H = hooks;
  try{
    const r = await fetch(API + '/ping', { cache: 'no-store' });
    enabled = r.ok && (await r.json()).ok;
  }catch(_){ enabled = false; }
  /* 動画工房の「動く絵」の 中では 出さない（保存は 動画の 方で する） */
  if(new URLSearchParams(location.search).has('embed')) enabled = false;
  if(!enabled) return;

  const top = document.getElementById('top');
  const home = document.getElementById('home');
  const wrap = document.createElement('div');
  wrap.id = 'skBar';
  wrap.innerHTML =
      '<span class="sk-name"><span id="skName">むだい</span><span id="skDot" class="sk-dot" hidden title="保存して いない 変更が あります">●</span></span>'
    + '<button id="skNew" class="btn-sm" title="新しい 作品">新規</button>'
    + '<button id="skSave" class="btn-sm sk-save" title="保存（Ctrl+S）">保存</button>'
    + '<button id="skSaveAs" class="btn-sm" title="別名で 保存（Ctrl+Shift+S）">別名で保存</button>'
    + '<button id="skList" class="btn-sm" title="PC に 保存した 作品の 一覧">作品一覧</button>';
  home.after(wrap);
  document.getElementById('skNew').onclick = newWork;
  document.getElementById('skSave').onclick = () => save(false);
  document.getElementById('skSaveAs').onclick = () => save(true);
  document.getElementById('skList').onclick = showList;
  document.body.classList.add('has-sk');

  window.addEventListener('keydown', (e) => {
    if(!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
    e.preventDefault();
    save(e.shiftKey);
  }, true);
  window.addEventListener('beforeunload', (e) => {
    if(S.ready && dirty()){ e.preventDefault(); e.returnValue = ''; }
  });
  onBump(paint);
  setInterval(paint, 2000);     // 名前の 変更（作品の 設定）にも ついて いく
  paint();
}
