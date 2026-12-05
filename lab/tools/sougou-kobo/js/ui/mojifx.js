/* 🔤 動く文字の 設定の うち、Lyrica を まねた ところ。
   ① 出かた／ずっと／消えかた を 3つの タブに わける。オンの タブには しるし。
      さがす・★お気に入り・小さな ためし見 つき。
   ② 1文字ずつ（文字オフセット）。字の まるボタンを おして、その 字だけ
      大きさ・位置・回転・色を かえる。画面で 字を タップ／つまんでも おなじ。 */
import { S, edit, onChange, beginEdit, commitEdit } from '../state.js?v=441';
import { FX_IN, FX_LOOP, FX_OUT, drawText, offOf, setOff, clearOff, layout } from '../moji/text.js?v=441';

const TABS = [
  { k: 'in',   label: '出かた',   key: 'fxIn',   list: FX_IN },
  { k: 'loop', label: 'ずっと',   key: 'fxLoop', list: FX_LOOP },
  { k: 'out',  label: '消えかた', key: 'fxOut',  list: FX_OUT }
];
let tab = 'in';
let query = '';
let onlyFav = false;
const FAV_KEY = 'sougou.mojiFxFav';
const favs = () => { try{ const a = JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); return Array.isArray(a) ? a : []; }catch(e){ return []; } };
const saveFavs = a => { try{ localStorage.setItem(FAV_KEY, JSON.stringify(a)); }catch(e){} };
const favId = (t, k) => t + ':' + k;

const el = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text != null) e.textContent = text; return e; };

/* ---------- ① 出かた／ずっと／消えかた ---------- */
export function mojiFxCard(T, H){
  const box = el('div', 'mfx');
  const tabs = el('div', 'mfx-tabs');
  TABS.forEach(t => {
    const b = el('button', 'mfx-tab' + (tab === t.k ? ' on' : ''));
    b.type = 'button';
    b.append(t.label);
    if(T[t.key] && T[t.key] !== 'none'){
      const d = el('span', 'mfx-dot'); d.title = 'つかって います'; b.appendChild(d);
    }
    b.addEventListener('click', () => { tab = t.k; onChange(); });
    tabs.appendChild(b);
  });
  box.appendChild(tabs);

  const cur = TABS.find(t => t.k === tab);

  /* ためし見。いまの 設定で 出て→ずっと→消える を くりかえす */
  const pv = el('canvas', 'mfx-pv');
  box.appendChild(pv);
  let hover = null;
  runPreview(pv, () => hover ? Object.assign({}, T, { [cur.key]: hover }) : T);

  /* さがす ＋ ★だけ */
  const bar = el('div', 'mfx-bar');
  const q = el('input', 'mfx-q');
  q.type = 'search'; q.placeholder = 'さがす（例: ぽん・ゆれ）'; q.value = query;
  const chips = el('div', 'mfx-chips');
  const fb = el('button', 'mfx-fav' + (onlyFav ? ' on' : ''), '★ だけ');
  fb.type = 'button';
  fb.addEventListener('click', () => { onlyFav = !onlyFav; fb.classList.toggle('on', onlyFav); fill(); });
  q.addEventListener('input', () => { query = q.value; fill(); });
  bar.append(q, fb);
  box.appendChild(bar);
  box.appendChild(chips);

  function fill(){
    chips.textContent = '';
    const fv = favs();
    const qq = query.trim();
    let items = cur.list.filter(([k, name]) => !qq || name.includes(qq) || k.includes(qq.toLowerCase()));
    if(onlyFav) items = items.filter(([k]) => fv.includes(favId(tab, k)) || k === 'none');
    /* ★ を 先に */
    items = items.slice().sort((a, b) => (fv.includes(favId(tab, b[0])) ? 1 : 0) - (fv.includes(favId(tab, a[0])) ? 1 : 0));
    if(!items.length){ chips.appendChild(el('p', 'mfx-none', '見つかりません')); return; }
    items.forEach(([k, name]) => {
      const isF = fv.includes(favId(tab, k));
      const b = el('button', 'mfx-chip' + (T[cur.key] === k ? ' on' : ''), (isF ? '★ ' : '') + name);
      b.type = 'button';
      /* 長おし ＝ ★ に 入れる／外す */
      let lp = 0, longed = false;
      b.addEventListener('pointerdown', () => {
        longed = false;
        lp = setTimeout(() => {
          longed = true;
          const a = favs(), id = favId(tab, k);
          const i = a.indexOf(id);
          if(i >= 0) a.splice(i, 1); else a.push(id);
          saveFavs(a);
          H.notify(i >= 0 ? '★ から 外しました' : '★ に 入れました（「★ だけ」で しぼれます）');
          if(navigator.vibrate) navigator.vibrate(12);
          fill();
        }, 520);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => clearTimeout(lp)));
      b.addEventListener('contextmenu', e => e.preventDefault());
      /* マウスで のせた ときは ためし見だけ かわる */
      b.addEventListener('pointerenter', e => { if(e.pointerType === 'mouse') hover = k; });
      b.addEventListener('pointerleave', e => { if(e.pointerType === 'mouse') hover = null; });
      b.addEventListener('click', () => {
        if(longed) return;
        hover = null;
        edit(cur.label + 'を かえる', () => { T[cur.key] = k; });
        onChange();
      });
      chips.appendChild(b);
    });
  }
  fill();
  box.appendChild(el('p', 'mfx-tip', '長おしで ★ お気に入り'));

  /* タブごとの こまかい ところ */
  if(tab === 'in'){
    box.appendChild(H.slider('出る 長さ', () => T.inDur, v => { T.inDur = v; }, 0.05, 2, 0.05, v => v.toFixed(2) + '秒'));
    box.appendChild(H.slider('ずらし', () => T.stagger, v => { T.stagger = v; }, 0, 0.3, 0.01, v => v.toFixed(2) + '秒'));
    box.appendChild(H.select('まとまり', [['char', '1文字ずつ'], ['word', 'ことばごと'], ['line', '1行ずつ'], ['all', 'まとめて']],
      () => T.unit, v => { T.unit = v; }));
    box.appendChild(H.select('じゅんばん', H.orders, () => T.order, v => { T.order = v; }));
  } else if(tab === 'loop'){
    box.appendChild(H.slider('ずっとの 強さ', () => T.loopAmt, v => { T.loopAmt = v; }, 0, 3, 0.05, v => Math.round(v * 100) + '%'));
  } else {
    box.appendChild(H.slider('消える 長さ', () => T.outDur, v => { T.outDur = v; }, 0.05, 2, 0.05, v => v.toFixed(2) + '秒'));
  }
  return box;
}

/* ためし見の 小さな 画面。sheet が 作りなおされて 外れたら 止まる */
function runPreview(cv, getT){
  const W = 300, Hh = 96;
  const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = Hh * dpr;
  const g = cv.getContext('2d');
  const CYCLE = 2.4, REST = 0.5;
  const t0 = performance.now();
  const frame = () => {
    if(!cv.isConnected && performance.now() - t0 > 1500) return;
    const T0 = getT();
    const str = (String(T0.str || 'もじ').split('\n')[0] || 'もじ').slice(0, 6);
    const T = Object.assign({}, T0, { str, vertical: false, curve: 0, off: {}, bgOn: false });
    /* 画面に おさまる 大きさに */
    g.setTransform(1, 0, 0, 1, 0, 0);
    T.size = 100;
    let lw = 100;
    try{ lw = Math.max(1, layout(g, T).w); }catch(e){}
    const k = Math.min((W - 40) / lw, 0.56);
    T.size = Math.max(14, Math.round(100 * k));
    T.sw = Math.min(T.sw || 0, Math.max(2, T.size * 0.12));
    T.glowSize = Math.min(T.glowSize || 18, T.size * 0.4);
    const t = ((performance.now() - t0) / 1000) % (CYCLE + REST);
    g.clearRect(0, 0, cv.width, cv.height);
    g.setTransform(dpr, 0, 0, dpr, W * dpr / 2, Hh * dpr / 2);
    try{ drawText(g, { text: T, dur: CYCLE }, Math.min(t, CYCLE), t); }catch(e){}
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ---------- ② 1文字ずつ ---------- */
export function mojiCharCard(l, H){
  const T = l.moji;
  const box = el('div', 'mch');
  const chars = [...String(T.str || '')].map((ch, i) => ({ ch, i })).filter(o => o.ch !== ' ' && o.ch !== '　' && o.ch !== '\n');
  /* layout の idx は 改行を かぞえない ことが ある ので、glyph の 順で つける */
  let idxs = [];
  try{
    const g = (l._mjC || document.createElement('canvas')).getContext('2d');
    idxs = layout(g, T).glyphs.filter(x => x.ch !== ' ' && x.ch !== '　').map(x => ({ ch: x.ch, i: x.idx }));
  }catch(e){ idxs = chars; }
  const sel = S.mjCharLayer === l.id ? (S.mjChars || []) : [];
  const setSel = (a) => { S.mjCharLayer = l.id; S.mjChars = a; onChange(); };

  box.appendChild(el('p', 'mch-tip', '字を おすと その 字だけ かえられます。画面で 字を タップ → つまんで 動かす でも OK'));
  const row = el('div', 'mch-row');
  idxs.forEach(({ ch, i }) => {
    const o = T.off && T.off[i];
    const b = el('button', 'mch-c' + (sel.includes(i) ? ' on' : '') + (o ? ' ed' : ''), ch);
    b.type = 'button';
    b.addEventListener('click', () => {
      setSel(sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]);
    });
    row.appendChild(b);
  });
  box.appendChild(row);
  box.appendChild(H.btnRow(
    H.button('ぜんぶ えらぶ', () => setSel(idxs.map(x => x.i))),
    H.button('えらぶのを やめる', () => setSel([]))
  ));
  if(sel.length){
    const first = offOf(T, sel[0]);
    const each = (fn) => sel.forEach(i => setOff(T, i, fn(offOf(T, i))));
    /* いくつか えらんで いる ときは、はじめの 字からの ちがいを みんなに 足す */
    const rel = (key) => (v) => { const d = v - offOf(T, sel[0])[key]; each(o => ({ [key]: +(o[key] + d).toFixed(3) })); };
    box.appendChild(H.slider('よこ', () => first.x, rel('x'), -3, 3, 0.01, v => v.toFixed(2) + 'em'));
    box.appendChild(H.slider('たて', () => first.y, rel('y'), -3, 3, 0.01, v => v.toFixed(2) + 'em'));
    box.appendChild(H.slider('大きさ', () => first.s, rel('s'), 0.2, 3, 0.01, v => Math.round(v * 100) + '%'));
    box.appendChild(H.slider('回転', () => first.r, rel('r'), -180, 180, 1, v => Math.round(v) + '°'));
    box.appendChild(H.colorPick('この 字の 色', () => first.c || T.color, v => { each(() => ({ c: v })); }));
    box.appendChild(H.btnRow(
      H.button('色を もどす', () => { edit('字の 色を もどす', () => each(() => ({ c: null }))); onChange(); }),
      H.button('この 字を もとに もどす', () => { edit('字を もとに もどす', () => sel.forEach(i => clearOff(T, i))); onChange(); })
    ));
  }
  if(T.off && Object.keys(T.off).length){
    box.appendChild(H.btnRow(H.button('ぜんぶ もとに もどす', () => {
      edit('1文字ずつを ぜんぶ もどす', () => clearOff(T)); onChange();
    })));
  }
  return box;
}
