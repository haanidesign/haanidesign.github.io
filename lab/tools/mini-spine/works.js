/* ミニSpine — 作品を いくつも しまう（アニメ工房と おなじ）
   端末の中（IndexedDB）に 作品ごとに 1件ずつ しまう。
     'w:作品id' … { id, at, name, thumb, json }
     'cur'      … いま ひらいて いる 作品の id
   まえの 1つだけの ほぞん（'last'）は、はじめて 開いた ときに 作品 1つに 引っこす。
   kobo.js の あとに 読む（saveNow・newDoc を 置きかえる）。 */
'use strict';

const WORKS_MAX = 30;
const EMBED = new URLSearchParams(location.search).get('embed') === 'sougou';
S.docId = null;
const newDocId = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const workName = () => (S.proj.name && S.proj.name !== 'untitled') ? S.proj.name : 'むだい';

/** 小さな 見本（動かす まえの 形） */
function makeThumb(){
  try{
    const c = S.proj.canvas, s = 160 / Math.max(c.w, c.h);
    const t = document.createElement('canvas'); t.width = Math.round(c.w * s); t.height = Math.round(c.h * s);
    const g = t.getContext('2d');
    g.fillStyle = c.bg || '#fff'; g.fillRect(0, 0, t.width, t.height);
    g.setTransform(s, 0, 0, s, 0, 0);
    const sp = setupPose();
    paintParts(g, sp, sp, 0, null, null);
    return t.toDataURL('image/jpeg', 0.7);
  }catch(_){ return null; }
}

saveNow = function(){
  clearTimeout(saveTimer);
  if(!S.proj.slots.length) return Promise.resolve();
  if(!S.docId) S.docId = newDocId();
  const rec = { id: S.docId, at: Date.now(), name: workName(), thumb: makeThumb(), uid: S.proj.uid || null, json: snapshotWithImages() };
  return saveDb('readwrite', st => { st.put(rec, 'w:' + rec.id); st.put(rec.id, 'cur'); }).catch(() => {});
};

function listWorks(){
  return new Promise((ok, ng) => {
    const r = indexedDB.open(SAVE_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('doc');
    r.onerror = () => ng(r.error);
    r.onsuccess = () => {
      const db = r.result, out = [];
      const q = db.transaction('doc', 'readonly').objectStore('doc').openCursor();
      q.onsuccess = () => {
        const c = q.result;
        if(!c){ db.close(); out.sort((a, b) => b.at - a.at); return ok(out); }
        if(typeof c.key === 'string' && c.key.startsWith('w:')){ const v = c.value; out.push({ id:v.id, at:v.at, name:v.name, thumb:v.thumb, uid:v.uid || null }); }
        c.continue();
      };
      q.onerror = () => { db.close(); ng(q.error); };
    };
  });
}
const getWork = id => saveDb('readonly', st => st.get('w:' + id));

async function openWork(id){
  if(id === S.docId){ sheet.hide(); return; }
  await saveNow();
  const rec = await getWork(id);
  if(!rec || !rec.json) return setStatus('ひらけませんでした');
  S.docId = rec.id;
  loadProject(rec.json);
  saveDb('readwrite', st => st.put(rec.id, 'cur')).catch(() => {});
  sheet.hide();
  setTimeout(() => setStatus('「' + rec.name + '」を ひらきました'), 400);
}

/* 新しく ＝ いまの 作品を しまって から、まっさらな 作品を 1つ 足す（消さない） */
newDoc = async function(){
  await saveNow();
  S.proj = newProject(); S.imgs = {};
  S.docId = newDocId();
  S.sel = { bone: 'root', slot: null, ik: null };
  S.time = 0; S.springState = {}; S.playing = false;
  UNDO.stack = []; UNDO.idx = -1; UNDO.pending = null;
  $('#animSel').dataset.n = '';
  fitView(); refreshUI(); sheet.hide();
  setStatus('新しい 作品を はじめました（まえの 作品は 🗂 作品 に しまって あります）');
};

function whenText(at){
  const d = new Date(at), now = new Date();
  const same = d.toDateString() === now.toDateString();
  return same ? '今日 ' + d.toTimeString().slice(0, 5) : (d.getMonth() + 1) + '/' + d.getDate() + ' ' + d.toTimeString().slice(0, 5);
}

/* ================= 最初の 画面（アニメ工房と おなじ） =================
   ・つづきから … しまって ある 作品（見本・名前・いつ）。おすと ひらく。🗑 で けす
   ・あたらしく つくる … PSD / 画像から ／ からっぽで
   上の バーの「🗂 作品」でも この 画面に もどる。 */
const startEl = (() => { const d = el('div'); d.id = 'msStart'; document.body.appendChild(d); return d; })();
function hideStart(){ startEl.style.display = 'none'; }

async function openWorks(){
  if(S.proj.slots.length) await saveNow();
  let list = [];
  try{ list = await listWorks(); }catch(_){}
  const card = el('div', 'card');
  if(list.length){
    card.appendChild(el('h1', null, 'つづきから'));
    card.appendChild(el('p', 'sub', 'じどうで ほぞんされています。おすと つづきから はじまります。'));
    const docs = el('div', 'docs');
    list.forEach(w => {
      const item = el('div', 'docitem' + (w.id === S.docId ? ' cur' : ''));
      const ob = el('button', 'docopen');
      const im = el('img'); im.alt = ''; if(w.thumb) im.src = w.thumb; ob.appendChild(im);
      const tx = el('span', 'doctext');
      tx.append(el('b', null, w.name || 'むだい'), el('i', null, whenText(w.at) + (w.id === S.docId ? '・いま ひらいて いる' : '')));
      ob.appendChild(tx);
      ob.onclick = async () => { hideStart(); if(w.id !== S.docId) await openWork(w.id); };
      const db = el('button', 'docdel', '🗑'); db.title = 'この 作品を けす';
      db.onclick = async () => {
        if(!confirm('「' + (w.name || 'むだい') + '」を けしますか？')) return;
        await saveDb('readwrite', st => st.delete('w:' + w.id));
        if(w.id === S.docId){ S.docId = null; S.proj = newProject(); S.imgs = {}; refreshUI(); }
        openWorks();
      };
      const cp = el('button', 'docdel', '📄'); cp.title = 'この 作品を 複製';
      cp.onclick = async () => {
        if(w.id === S.docId) await saveNow();
        const rec = await getWork(w.id); if(!rec) return;
        const id = newDocId(), name = (rec.name || 'むだい') + ' の コピー';
        let json = rec.json;
        /* しるし（uid）は うつさない。うつすと 総合工房で 2つの キャラが 同じ ものと まちがわれる */
        try{ const o = JSON.parse(json); o.name = name; delete o.uid; json = JSON.stringify(o); }catch(_){}
        await saveDb('readwrite', st => st.put(Object.assign({}, rec, { id, at: Date.now(), name, uid: null, json }), 'w:' + id));
        openWorks();
        setStatus('「' + name + '」を 作りました');
      };
      const rn = el('button', 'docdel', '✏'); rn.title = '名前を かえる';
      rn.onclick = async () => {
        const nm = prompt('キャラ（作品）の 名前', w.name || '');
        if(nm == null || !nm.trim()) return;
        const name = nm.trim().slice(0, 24);
        if(w.id === S.docId){ S.proj.name = name; await saveNow(); }
        else{
          const rec = await getWork(w.id); if(!rec) return;
          let json = rec.json;
          try{ const o = JSON.parse(json); o.name = name; json = JSON.stringify(o); }catch(_){}
          await saveDb('readwrite', st => st.put(Object.assign({}, rec, { name, json }), 'w:' + w.id));
        }
        openWorks();
      };
      item.append(ob, rn, cp, db);
      docs.appendChild(item);
    });
    card.appendChild(docs);
    if(list.length >= WORKS_MAX) card.appendChild(el('p', 'sub', '作品が たくさん あります。いらない ものは 🗑 で けしてね。'));
  }
  card.appendChild(el('h1', null, list.length ? 'あたらしく つくる' : 'ミニSpine'));
  card.appendChild(el('p', 'sub', 'パーツごとに レイヤーが 分かれた PSD か、PNG を 入れて はじめます。'));
  const go = mkBtn('🖼 PSD / 画像を えらんで はじめる', async () => { hideStart(); await newDoc(); $('#fileImg').click(); }, 'go btn-y');
  const empty = mkBtn('からっぽで はじめる', async () => { hideStart(); await newDoc(); }, 'btn');
  card.append(go, empty);
  if(S.proj.slots.length){
    const back = mkBtn('◀ いまの 作品に もどる', () => hideStart(), 'btn btn-sm');
    card.appendChild(back);
  }
  startEl.innerHTML = '';
  startEl.appendChild(card);
  startEl.style.display = 'flex';
}

/* ひらいた とき: まえの 1つだけ ほぞん（'last'）を 作品に 引っこしてから、最初の 画面 */
(async () => {
  try{
    const last = await saveDb('readonly', st => st.get('last'));
    if(last && last.json){
      // kobo.js が もう 'last' を ひらいて いる。作品 1つと して しまい直す
      S.docId = newDocId();
      await new Promise(r => setTimeout(r, 800));
      await saveNow();
      await saveDb('readwrite', st => st.delete('last'));
    }
    const list = await listWorks();
    /* 総合工房の 中では 出さない（総合工房の 上の バーの「作品一覧」で えらぶ） */
    if(list.length && !EMBED) openWorks();
  }catch(_){}
})();

/* ボタン: 上の バーの「🆕 新しく」を「🗂 作品」に */
(() => {
  const nb = $('#btnNew');
  const b = el('button', 'btn btn-sm', '🗂 作品'); b.id = 'btnWorks';
  b.title = '最初の 画面（作品の 一覧・新しく つくる）';
  b.onclick = openWorks;
  if(nb){ nb.replaceWith(b); } else $('.tb-actions').insertBefore(b, $('#btnAddImg'));
})();

/* ---------- 読みこみ中は 画面の まんなかに 大きく 出す ----------
   大きい PSD は 数秒 かかる。その あいだ 何も 出ないと「表示されない」と まちがえる */
/* 名前が まだ なければ、入れた ファイルの 名前を キャラの 名前に する
   （総合工房で キャラを 何人も 入れた ときに 見わけが つく） */
function nameFromFile(f){
  if(!f || !f.name || (S.proj.name && S.proj.name !== 'untitled')) return;
  const n = f.name.replace(/\.[a-z0-9]+$/i, '').trim().slice(0, 24);
  if(n) S.proj.name = n;
}
const _importPsdW = importPsd;
importPsd = async function(file){
  nameFromFile(file);
  const mb = file && file.size ? (file.size / 1048576).toFixed(1) + 'MB' : '';
  busy('PSD を 読みこみ中…' + (mb ? '（' + mb + '）' : '') + '\n大きい ファイルは すこし かかります');
  await nextPaint(); await nextPaint();
  try{ return await _importPsdW(file); }
  finally{ busy(''); }
};
const _addImageFilesW = addImageFiles;
addImageFiles = function(list){
  if(!list || !list.length) return;
  if(list.length === 1 && !S.proj.slots.length) nameFromFile(list[0]);
  busy('画像を 読みこみ中…');
  const r = _addImageFilesW(list);
  // 画像は 1まいずつ よみこまれる。おわったら（パーツが ふえたら）けす
  const before = S.proj.slots.length, t0 = performance.now();
  const wait = () => { if(S.proj.slots.length >= before + list.length || performance.now() - t0 > 15000) busy(''); else setTimeout(wait, 120); };
  setTimeout(wait, 120);
  return r;
};

/* ---------- 総合工房の 中から よぶ ----------
   ・__spineOpenUid(uid, anim) … 総合工房で えらんだ レイヤーの キャラ（作品）を ひらく
   ・__spineInfo()             … いま ひらいて いる キャラの 名前など */
window.__spineOpenUid = async function(uid, anim){
  if(!uid) return false;
  let id = S.proj.uid === uid ? S.docId : null;
  if(!id){
    let list = [];
    try{ list = await listWorks(); }catch(_){}
    let w = list.find(x => x.uid === uid);
    if(!w){
      /* まえの 版で しまった 作品は 一覧に uid が ない。中身を 見て さがす */
      for(const x of list){
        const rec = await getWork(x.id);
        try{ if(rec && rec.json && JSON.parse(rec.json).uid === uid){ w = x; break; } }catch(_){}
      }
    }
    if(!w) return false;
    id = w.id;
  }
  hideStart();
  if(id !== S.docId) await openWork(id);
  if(anim && S.proj.anims[anim] && S.proj.current !== anim){
    S.proj.current = anim; S.time = 0; S.selKeys = [];
    refreshUI();
  }
  return true;
};
window.__spineInfo = () => ({
  name: workName(), uid: S.proj.uid || null, anim: S.proj.current,
  ready: !!S.proj.slots.length, start: startEl.style.display === 'flex'
});
window.__spineWorks = () => openWorks();

/* ---------- 総合工房の 上の バーで 保存する とき（コマ動画と おなじ 方式。PC に 保存） ----------
   __spineDoc()   … いまの キャラを 保存用に（絵は data URL の まま。総合工房が PC に 預ける）
   __spineLoad()  … PC から 開いた キャラを 入れる（まえの ものは 端末の 中に しまって おく）
   __spineNew()   … まっさらな キャラ
   __spineSig()   … 変わったか 見る ための 指もん（名前も ふくむ） */
window.__spineDoc = () => {
  projUid();
  return { json: snapshotWithImages(), name: workName(), thumb: makeThumb(), uid: S.proj.uid,
           anims: Object.keys(S.proj.anims), ready: !!S.proj.slots.length };
};
window.__spineSig = () => liveSig() + '|' + workName();
window.__spineSetName = (name, saveId) => { S.proj.name = name; if(saveId) S.proj.saveId = saveId; saveSoon(); };
window.__spineLoad = async (json, name, saveId) => {
  if(S.proj.slots.length) await saveNow();
  S.docId = newDocId();
  loadProject(json);
  S.proj.name = name; S.proj.saveId = saveId;
  hideStart();
  /* 絵が 読みおわるまで まつ（そのあと 指もんを とる） */
  for(let i = 0; i < 100; i++){
    if(Object.values(S.imgs).every(im => im.complete)) break;
    await new Promise(r => setTimeout(r, 50));
  }
  await saveNow();
  return true;
};
window.__spineNew = async () => { hideStart(); await newDoc(); };
