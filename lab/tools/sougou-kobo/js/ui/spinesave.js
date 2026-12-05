/* 🦴 ミニSpine の キャラの 保存（コマ動画・総合工房と おなじ 方式）。
   ミニSpine の 画面の 上の バーに「名前● 新規 保存 別名で保存 作品一覧」。
   保存先は PC（serve.py の /api/kobo/spine）。PC と タブレットで 同じ キャラが 開ける。
     ・初回の 保存で 名前を 聞き、あとは 上書き。未保存は 名前の 横に ●。
     ・作品一覧は サムネつき。おすと 開く、✕ で 消す（PC の ごみ箱へ）。
     ・Ctrl+S 保存／Ctrl+Shift+S 別名で 保存（ミニSpine を ひらいて いる とき）。
   絵は 総合工房と 同じ 置き場（media）に かぎで 1回だけ 預ける。
   端末の 中の じどう保存（IndexedDB）は 落ちた とき用に そのまま 動く。
   PC の サーバーが 無い ときは 出さない（もとの「キャラ ▾」だけ）。 */
import { hashStr, dataUrlParts, putMedia, blobToDataUrl, modal, ask } from './sakuhin.js?v=462';

const API = '/api/kobo/spine';
const MEDIA = '/api/kobo/media/';

export async function initSpineSave({ pane, frame, toast, busy, spineWin }){
  try{
    const r = await fetch('/api/kobo/ping', { cache: 'no-store' });
    if(!(r.ok && (await r.json()).ok)) return null;
  }catch(_){ return null; }

  let savedSig = null;        // 保存した ときの 指もん（null … まだ 一度も）
  let saveId = null;          // PC の キャラの ばんごう
  let working = false;
  const win = () => { try{ const w = frame.contentWindow; return w && w.__spineDoc ? w : null; }catch(e){ return null; } };
  const ready = () => { const w = win(); try{ return !!(w && w.__spineDoc().ready); }catch(e){ return false; } };
  const dirty = () => { const w = win(); if(!w || !ready()) return false; try{ return w.__spineSig() !== savedSig; }catch(e){ return false; } };

  /* ---------- バー ---------- */
  const bar = pane.querySelector('.sp-bar');
  const chara = bar.querySelector('#spChara');
  const wrap = document.createElement('div');
  wrap.className = 'sp-sk';
  wrap.innerHTML =
      '<span class="sk-name"><span class="sp-nm">キャラ</span><span class="sk-dot" hidden title="保存して いない 変更が あります">●</span></span>'
    + '<button type="button" class="btn-sm" data-k="new" title="新しい キャラ">新規</button>'
    + '<button type="button" class="btn-sm sk-save" data-k="save" title="保存（Ctrl+S）">保存</button>'
    + '<button type="button" class="btn-sm" data-k="as" title="別名で 保存（Ctrl+Shift+S）">別名で保存</button>'
    + '<button type="button" class="btn-sm" data-k="list" title="PC に 保存した キャラの 一覧">作品一覧</button>';
  chara.replaceWith(wrap);
  const tip = bar.querySelector('.sp-tip'); if(tip) tip.remove();
  const nm = wrap.querySelector('.sp-nm'), dot = wrap.querySelector('.sk-dot');
  wrap.querySelector('[data-k=new]').onclick = () => newChara();
  wrap.querySelector('[data-k=save]').onclick = () => save(false);
  wrap.querySelector('[data-k=as]').onclick = () => save(true);
  wrap.querySelector('[data-k=list]').onclick = () => showList();

  function paint(){
    if(pane.hidden) return;
    const w = win();
    let name = 'キャラ';
    try{ if(w && ready()) name = w.__spineInfo().name; }catch(e){}
    if(nm.textContent !== name) nm.textContent = name;
    nm.title = saveId ? '「' + name + '」（PC に 保存ずみ）' : 'まだ PC に 保存して いません';
    dot.hidden = !dirty();
    /* ミニSpine の 中の「🗂 作品」（端末の 中の 一覧）は かくす。こちらの「作品一覧」を つかう */
    try{
      const d = frame.contentDocument;
      const b = d.getElementById('btnWorks'); if(b && b.style.display !== 'none') b.style.display = 'none';
      /* 中の「💾 保存」「📂 開く」は ファイルに 書き出す／ファイルから 読む もの。名前を かえて まちがえない ように */
      const sv = d.getElementById('btnSave'); if(sv && !sv.dataset.re){ sv.dataset.re = '1'; sv.textContent = '📄 ファイルへ'; sv.title = 'キャラを .json ファイルに して ダウンロード（PC への 保存は 上の「保存」）'; }
      const ld = d.getElementById('btnLoad'); if(ld && !ld.dataset.re){ ld.dataset.re = '1'; ld.textContent = '📂 ファイルから'; }
    }catch(e){}
  }
  setInterval(paint, 700);

  /* Ctrl+S（ミニSpine の 中で おしても 効く ように、中の ページにも つける） */
  const key = (e) => {
    if(pane.hidden || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 's') return;
    e.preventDefault(); e.stopImmediatePropagation();
    save(e.shiftKey);
  };
  window.addEventListener('keydown', key, true);
  frame.addEventListener('load', () => { try{ frame.contentWindow.addEventListener('keydown', key, true); }catch(e){} });
  window.addEventListener('beforeunload', (e) => { if(dirty()){ e.preventDefault(); e.returnValue = ''; } });

  async function okToLeave(what){
    if(!dirty()) return true;
    const v = await ask('保存して いない 変更が あります', 'キャラを ' + what + ' 前に 保存しますか？', {
      buttons: [['cancel', 'やめる'], ['discard', '保存しないで ' + what], ['save', '保存して ' + what, 'y']]
    });
    if(v === 'save') return await save(false);
    return v === 'discard';
  }

  /* ---------- 保存 ---------- */
  async function save(asNew){
    if(working) return false;
    const w = await spineWin();
    if(!w || !ready()){ toast('まだ キャラが ありません（絵を 入れてから 保存してね）'); return false; }
    let doc = w.__spineDoc();
    let name = doc.name && doc.name !== 'むだい' ? doc.name : '';
    let id = saveId;
    if(asNew || !id){
      const v = await ask(asNew ? '別名で 保存' : 'キャラを 保存', 'この キャラの 名前を つけてね。PC に 保存して、タブレットからも 開けます。',
        { input: asNew ? (name || 'キャラ') + ' のコピー' : name, ok: '保存する' });
      if(!v) return false;
      name = v.slice(0, 40);
      id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      w.__spineSetName(name, id);
      doc = w.__spineDoc();
    }
    working = true;
    busy(true, 'キャラを 保存して います…');
    try{
      const proj = JSON.parse(doc.json);
      proj.name = name; proj.saveId = id;
      /* 別名で 保存 ＝ べつの キャラ。しるし（uid）は 新しく（総合工房の つながりは もとの キャラの まま） */
      if(asNew && saveId){ proj.uid = 'ms_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
      for(const im of Object.values(proj.images || {})){
        if(!im.src || !/^data:/.test(im.src)) continue;
        const k = 'i' + hashStr(im.src);
        const part = dataUrlParts(im.src);
        if(!part) continue;
        await putMedia(k, part.bytes, part.type);
        im.src = null; im.media = k;
      }
      const body = { name, thumb: doc.thumb || '', uid: proj.uid, anims: doc.anims, proj, app: 'mini-spine' };
      const r = await fetch(API + '/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if(!r.ok) throw new Error('保存できませんでした（' + r.status + '）');
      if(asNew && saveId){
        /* 別名は その キャラを 開きなおす（いまの 画面も 新しい 名前・しるしに なる） */
        await w.__spineLoad(JSON.stringify(Object.assign({}, JSON.parse(doc.json), { name, saveId: id, uid: proj.uid })), name, id);
      } else w.__spineSetName(name, id);
      saveId = id;
      savedSig = w.__spineSig();
      paint();
      toast('🦴「' + name + '」を 保存しました');
      return true;
    }catch(err){
      toast(err.message || '保存できませんでした');
      return false;
    }finally{
      working = false;
      busy(false);
    }
  }

  /* ---------- 開く ---------- */
  async function openChara(id, anim){
    if(!(await okToLeave('かえる'))) return false;
    const w = await spineWin();
    if(!w) return false;
    busy(true, 'キャラを 開いて います…');
    try{
      const r = await fetch(API + '/' + id, { cache: 'no-store' });
      if(!r.ok) throw new Error('開けませんでした（' + r.status + '）');
      const d = await r.json();
      const proj = d.proj;
      for(const im of Object.values(proj.images || {})){
        if(im.media && !im.src){
          const m = await fetch(MEDIA + im.media);
          if(!m.ok) continue;
          im.src = await blobToDataUrl(await m.blob());
          delete im.media;
        }
      }
      if(anim && proj.anims && proj.anims[anim]) proj.current = anim;
      await w.__spineLoad(JSON.stringify(proj), d.name || proj.name || 'キャラ', id);
      saveId = id;
      savedSig = w.__spineSig();
      paint();
      return true;
    }catch(err){
      toast(err.message || '開けませんでした');
      return false;
    }finally{ busy(false); }
  }

  /* 総合工房で えらんだ レイヤーの キャラを さがして 開く。PC に なければ false */
  async function openByUid(uid, anim){
    let list = [];
    try{ list = await (await fetch(API, { cache: 'no-store' })).json(); }catch(_){ return false; }
    const it = list.find(x => x.uid === uid);
    if(!it) return false;
    const w = win();
    if(w && saveId === it.id){
      try{ if(w.__spineInfo().anim !== anim) await w.__spineOpenUid(uid, anim); }catch(e){}
      return true;
    }
    return await openChara(it.id, anim);
  }

  /* ---------- 新規 ---------- */
  async function newChara(){
    if(!(await okToLeave('新しく する'))) return;
    const w = await spineWin();
    if(!w) return;
    await w.__spineNew();
    saveId = null; savedSig = null;
    paint();
    toast('新しい キャラです。絵（PSD / PNG）を 入れて はじめてね');
  }

  /* ---------- 作品一覧 ---------- */
  function whenText(ms){
    const d = new Date(ms), p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  async function showList(){
    const m = modal('キャラの 作品一覧');
    const note = document.createElement('p'); note.className = 'sk-text';
    note.textContent = 'PC に 保存した ミニSpine の キャラです。おすと 開きます。';
    m.body.appendChild(note);
    const nb = document.createElement('button'); nb.className = 'sk-btn sk-y sp-newchara'; nb.textContent = '＋ 新しい キャラを 作る';
    nb.onclick = () => { m.close(); newChara(); };
    m.body.appendChild(nb);
    const grid = document.createElement('div'); grid.className = 'sk-grid';
    m.body.appendChild(grid);
    let list = [];
    try{ list = await (await fetch(API, { cache: 'no-store' })).json(); }
    catch(_){ note.textContent = '一覧を 取れませんでした。PC の 総合工房サーバーが 動いて いるか 見てね。'; return; }
    if(!list.length){ note.textContent = 'まだ ありません。上の「保存」で PC に 保存すると、ここに 出ます。'; return; }
    list.forEach(it => {
      const card = document.createElement('div'); card.className = 'sk-card' + (saveId === it.id ? ' now' : '');
      const open = document.createElement('button'); open.className = 'sk-open';
      const pic = it.thumb ? Object.assign(document.createElement('img'), { src: it.thumb, alt: '' })
        : Object.assign(document.createElement('span'), { className: 'sk-none', textContent: 'サムネ なし' });
      const b = document.createElement('b'); b.textContent = it.name || 'キャラ';
      const s = document.createElement('small');
      s.textContent = whenText(it.updated) + (it.anims && it.anims.length ? '・動き ' + it.anims.length : '');
      open.append(pic, b, s);
      open.onclick = () => { m.close(); openChara(it.id); };
      const x = document.createElement('button'); x.className = 'sk-x'; x.textContent = '✕';
      x.setAttribute('aria-label', '「' + (it.name || 'キャラ') + '」を 消す');
      x.onclick = async (e) => {
        e.stopPropagation();
        const v = await ask('キャラを 消す', '「' + (it.name || 'キャラ') + '」を 一覧から 消します。（PC の projects/trash に うつすので、まちがえた ときは 手で もどせます）',
          { ok: '消す', cancel: 'やめる' });
        if(v !== 'ok') return;
        const r = await fetch(API + '/' + it.id, { method: 'DELETE' });
        if(!r.ok) return toast('消せませんでした');
        if(saveId === it.id){ saveId = null; savedSig = null; paint(); }
        card.remove();
        if(!grid.children.length) note.textContent = 'まだ ありません。';
        toast('「' + (it.name || 'キャラ') + '」を 消しました');
      };
      card.append(open, x);
      grid.appendChild(card);
    });
  }

  /* はじめて ひらいた とき、キャラが まだ なければ 一覧を 出す */
  async function firstOpen(){
    const w = await spineWin();
    if(!w) return;
    await new Promise(r => setTimeout(r, 400));
    if(!ready() && !document.querySelector('.sk-back')) showList();
  }

  return { openByUid, firstOpen, dirty };
}
