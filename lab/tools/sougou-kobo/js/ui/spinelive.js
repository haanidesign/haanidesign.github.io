/* 🔗 ミニSpine と つながったまま。
   🦴 で 足した 動きの レイヤーには l.spine = { uid, anim, sig } を つけて おく。
   ミニSpine（この 画面の 中の iframe）で 骨や 動きを なおすと、
   向こうが 描きなおした こまを わたして くるので、その レイヤーの こまを
   その場で 入れかえる（位置・大きさ・ほかの 動きは そのまま）。
   ・入れかえは「もどす」に 積まない（もとは ミニSpine の 方。あちらで もどせば こちらも もどる）
   ・こまは キャンバスの まま すぐ 使い、保存用の PNG は あとで ゆっくり 作る
   ・ミニSpine を ひらいて いる あいだも、右下の 小窓で 総合工房の 画面が 見える */
import { S } from '../state.js?v=479';
import { spreadFrames } from '../engine/anim.js?v=479';
import { uid as mkId } from '../engine/math.js?v=479';
import { createRenderer } from '../render/renderer.js?v=479';

const linked = (u, a) => S.proj.layers.filter(l => l.spine && l.spine.uid === u && l.spine.anim === a && Array.isArray(l.frames));

export function initSpineLive({ pane, onLive, save }){
  /* ミニSpine から「つながって いる？ 指もんは？」と 聞かれる */
  window.__spineLinked = (u, a) => linked(u, a).map(l => l.spine.sig || '');

  let gen = 0;
  window.__spineLive = async (box) => {
    const ls = linked(box.uid, box.anim);
    if(!ls.length || !box.canvases || !box.canvases.length) return 0;
    const my = ++gen;
    const n = box.canvases.length;
    const dur = Math.max(0.1, box.dur || n / (box.fps || 12));
    const fresh = [];
    /* 描く がわは 絵（<img>）の しるし complete / naturalWidth を 見る ので、キャンバスにも つける */
    box.canvases.forEach(cv => { cv.complete = true; cv.naturalWidth = cv.width; cv.naturalHeight = cv.height; });
    for(const l of ls){
      const old = l.frames.slice();
      /* 絵の こまかさが かわったら（キャンバスを 切った など）、画面での キャラの 大きさが かわらない ように 大きさを なおす */
      const a0 = S.proj.assets[old[0]];
      const k = l.spine.dens && box.dens ? l.spine.dens / box.dens : (a0 && a0.w && box.w ? a0.w / box.w : 1);
      if(Math.abs(k - 1) > 1e-4 && isFinite(k) && k > 0){ l.scaleX = +((l.scaleX || 1) * k).toFixed(5); l.scaleY = +((l.scaleY || 1) * k).toFixed(5); }
      const ids = box.canvases.map((cv, i) => {
        let id = old[i];
        /* ほかの レイヤーと 同じ 絵を 指して いたら、こちらだけ 新しく する */
        if(id && S.proj.layers.some(o => o !== l && !ls.includes(o) && o.frames && o.frames.includes(id))) id = null;
        if(!id) id = mkId('A');
        const a = S.proj.assets[id] || (S.proj.assets[id] = { id, name: l.name + (i + 1), src: '' });
        a.w = box.w; a.h = box.h;
        S.imgs[id] = cv;
        fresh.push([a, cv]);
        return id;
      });
      /* はみ出た こまの 絵は、ほかで 使って いなければ 消す */
      old.slice(n).forEach(id => {
        if(!S.proj.layers.some(o => o !== l && o.frames && o.frames.includes(id))){ delete S.proj.assets[id]; delete S.imgs[id]; }
      });
      l.frames = ids;
      const t0 = l.loop && l.loop.from != null ? l.loop.from
        : ((l.tracks && l.tracks.frame && l.tracks.frame[0]) ? l.tracks.frame[0].t : 0);
      if(!l.tracks) l.tracks = {};
      l.tracks.frame = [];
      spreadFrames(l, dur / n, t0);
      l.loop = Object.assign({ mode: 'loop' }, l.loop || {}, { from: +t0.toFixed(3), to: +(t0 + dur).toFixed(3) });
      l._tkKey = null;
      l.spine = Object.assign({}, l.spine, { sig: box.sig, dens: box.dens || l.spine.dens || 0 });
    }
    onLive(ls.length);
    /* 保存用の PNG。つぎの 入れかえが 来たら やめる（むだに 作らない） */
    await new Promise(r => setTimeout(r, 900));
    for(const [a, cv] of fresh){
      if(my !== gen) return ls.length;
      a.src = await pngOf(cv);
    }
    if(my === gen) save();
    return ls.length;
  };

  initPip(pane);
}

function pngOf(cv){
  return new Promise(ok => {
    if(!cv.toBlob) return ok(cv.toDataURL('image/png'));
    cv.toBlob(b => {
      if(!b) return ok(cv.toDataURL('image/png'));
      const fr = new FileReader();
      fr.onload = () => ok(fr.result);
      fr.onerror = () => ok(cv.toDataURL('image/png'));
      fr.readAsDataURL(b);
    }, 'image/png');
  });
}

/* ---------- 小窓（ミニSpine の 上に 総合工房の 画面） ---------- */
const POS_KEY = 'sougou.spinePip';
function initPip(pane){
  const box = document.createElement('div');
  box.id = 'spPip';
  box.innerHTML = '<div class="pip-bar"><b class="pip-ttl">総合工房</b><span class="pip-n"></span>'
    + '<button type="button" class="pip-b pip-play" aria-label="とめる">⏸</button>'
    + '<button type="button" class="pip-b pip-min" aria-label="小さく する">－</button></div>'
    + '<canvas class="pip-cv"></canvas><p class="pip-msg"></p>';
  pane.appendChild(box);
  const cv = box.querySelector('.pip-cv'), msg = box.querySelector('.pip-msg');
  const nEl = box.querySelector('.pip-n'), playB = box.querySelector('.pip-play'), minB = box.querySelector('.pip-min');
  const R = createRenderer(cv);
  let playing = true, mini = false, t = 0, last = 0, drawnAt = 0;
  try{ const p = JSON.parse(localStorage.getItem(POS_KEY) || 'null'); if(p){ mini = !!p.mini; box.style.left = p.x + 'px'; box.style.top = p.y + 'px'; box.dataset.placed = '1'; } }catch(e){}
  const keep = () => { try{ localStorage.setItem(POS_KEY, JSON.stringify({ x: box.offsetLeft, y: box.offsetTop, mini })); }catch(e){} };
  const setMini = () => { box.classList.toggle('mini', mini); minB.textContent = mini ? '＋' : '－'; minB.setAttribute('aria-label', mini ? '大きく する' : '小さく する'); };
  setMini();
  playB.addEventListener('click', () => { playing = !playing; playB.textContent = playing ? '⏸' : '▶'; playB.setAttribute('aria-label', playing ? 'とめる' : 'うごかす'); });
  minB.addEventListener('click', () => { mini = !mini; setMini(); clamp(); keep(); });

  /* 見出しを つまんで 動かす（ボタンの 上は のぞく） */
  const bar = box.querySelector('.pip-bar');
  let drag = null;
  bar.addEventListener('pointerdown', e => {
    if(e.target.closest('button')) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: box.offsetLeft, y: box.offsetTop };
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', e => {
    if(!drag || e.pointerId !== drag.id) return;
    box.style.left = (drag.x + e.clientX - drag.sx) + 'px';
    box.style.top = (drag.y + e.clientY - drag.sy) + 'px';
    box.dataset.placed = '1';
    clamp();
  });
  const up = e => { if(drag && e.pointerId === drag.id){ drag = null; keep(); } };
  bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
  function clamp(){
    const W = pane.clientWidth, H = pane.clientHeight;
    if(!W || !H) return;
    const x = Math.min(Math.max(4, box.offsetLeft), W - box.offsetWidth - 4);
    const y = Math.min(Math.max(4, box.offsetTop), H - box.offsetHeight - 4);
    box.style.left = x + 'px'; box.style.top = y + 'px';
  }
  addEventListener('resize', clamp);
  /* はじめは ミニSpine の 絵の 場所（#view）の 右上。まわりの 道具に かからない ように。
     まだ 読みこみ中なら 待つ */
  function spineStart(){
    try{
      const st = pane.querySelector('iframe').contentDocument.querySelector('#msStart');
      return !!(st && st.offsetWidth > 0);
    }catch(e){ return false; }
  }
  function placeFirst(){
    const fr = pane.querySelector('iframe');
    let v = null;
    try{ v = fr && fr.contentDocument && fr.contentDocument.querySelector('#view'); }catch(e){}
    const r = v && v.getBoundingClientRect();
    if(!r || r.width < 100) return false;
    const f = fr.getBoundingClientRect(), p = pane.getBoundingClientRect();
    box.style.left = (f.left - p.left + r.right - box.offsetWidth - 10) + 'px';
    box.style.top = (f.top - p.top + r.top + 56) + 'px';
    box.dataset.placed = '1';
    clamp();
    return true;
  }

  const frame = (now) => {
    requestAnimationFrame(frame);
    if(pane.hidden){ last = now; return; }
    /* ミニSpine が はじめの 画面（つづきから／あたらしく）の あいだは かくす */
    const start = spineStart();
    box.style.display = start ? 'none' : '';
    if(start || mini){ last = now; return; }
    if(!box.dataset.placed && !placeFirst()){ last = now; return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    const P = S.proj;
    const dur = Math.max(0.1, P.duration || 0);
    if(playing) t = (t + dt) % dur;
    if(now - drawnAt < 40) return;        // 25こま/秒 くらいで じゅうぶん
    drawnAt = now;
    const n = P.layers.filter(l => l.spine).length;
    nEl.textContent = n ? '🔗 ' + n : '';
    nEl.title = n ? 'ミニSpine と つながって いる レイヤー: ' + n + 'まい' : '';
    msg.textContent = !P.layers.length ? 'まだ 何も ありません'
      : (n ? '' : '「＋ 総合工房に 足す」で 足すと、ここに つながったまま 出ます');
    /* たて長でも よこ長でも 240×230 に おさめる（ミニSpine を かくしすぎない） */
    const k = Math.min(240 / Math.max(1, P.w), 230 / Math.max(1, P.h));
    const dpr = Math.min(2, devicePixelRatio || 1);
    const cw = Math.round(P.w * k * dpr), ch = Math.round(P.h * k * dpr);
    if(cv.width !== cw || cv.height !== ch){
      cv.width = cw; cv.height = ch;
      cv.style.width = Math.round(P.w * k) + 'px'; cv.style.height = Math.round(P.h * k) + 'px';
      clamp();
    }
    try{ R.draw(P, S.imgs, t, { x: 0, y: 0, z: 1 }, { forExport: true, scale: k * dpr }); }catch(e){}
  };
  requestAnimationFrame(frame);
}
