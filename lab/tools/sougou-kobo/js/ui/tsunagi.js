/* PC と つなぐ 画面。

   🗣 こえ      … 文字を 打つと、PC の 読み上げサーバー（Irodori）が 声に する。
                  できた 声は いまの 時こくから 音に まぜて 入れる。
   📥 もってくる … PC の ほかの 道具（文字APNG工房・うた工房・SE メーカー）が
                  作った ものを 一覧から えらんで 入れる。

   どちらも PC の「総合工房」サーバー（はぁにランチャーから 起動）ごしに 動く。
   公開版（GitHub Pages）には その 口が 無いので、開き方の 説明だけ 出す。 */

import { S, onChange } from '../state.js?v=473';
import { heading, button, btnRow, field, holdSheet } from './sheet.js?v=473';
import { A as AUD, hasAudio, mixIn, snapAudio, restoreAudio, guessBpm, firstOnset } from '../io/audio.js?v=473';

const NL = String.fromCharCode(10);
const API = '/api/kobo';

let hooks = { toast: () => {}, busy: () => {}, syncAudio: () => {}, addFiles: async () => {}, refresh: () => {} };
export function setTsunagiHooks(h){ hooks = Object.assign(hooks, h); }

/* ---- PC と つながって いるか（1回 たしかめたら 20秒 おぼえる） ---- */
let pingAt = 0, pingVal = null;
async function ping(force){
  if(!force && pingVal && Date.now() - pingAt < 20000) return pingVal;
  try{
    const r = await fetch(API + '/ping', { cache: 'no-store' });
    const j = r.ok ? await r.json() : null;
    pingVal = j && j.ok ? j : { ok: false };
  }catch(_){ pingVal = { ok: false }; }
  pingAt = Date.now();
  return pingVal;
}

function note(text){
  const e = document.createElement('div');
  e.className = 'empty';
  e.style.textAlign = 'left';
  e.textContent = text;
  return e;
}

function offline(box){
  box.appendChild(note('ここは PC と つないだ ときだけ 使えます。' + NL
    + '① PC の はぁにランチャーで「総合工房」を 起動する' + NL
    + '② タブレットは スマホ版ランチャーの「開く」から 入る' + NL
    + '（いま 開いて いるのが 公開版だと、PC の 道具には 手が とどきません）'));
}

/* まぜる 前の 音。「入れる 前に もどす」で 1つ ずつ もどる */
const undoStack = [];
function pushUndo(){
  undoStack.push({ snap: snapAudio(), audio: S.proj.audio ? Object.assign({}, S.proj.audio) : null,
                   duration: S.proj.duration });
  if(undoStack.length > 12) undoStack.shift();
}
function popUndo(){
  const u = undoStack.pop();
  if(!u) return false;
  restoreAudio(u.snap);
  S.proj.audio = u.audio;
  S.proj.duration = u.duration;
  hooks.syncAudio();
  onChange();
  return true;
}
/* べつの 作品を ひらいたら、前の 作品の 音へは もどさない */
export function resetTsunagi(){ undoStack.length = 0; koe.blob = null; koe.url = ''; }

/** bytes を いまの 時こくから 音に 入れる */
async function putSound(bytes, name){
  pushUndo();
  try{
    const off = (S.proj.audio && S.proj.audio.offset) || 0;
    const had = hasAudio();
    const r = await mixIn(bytes, Math.max(0, S.time - off), name);
    S.proj.audio = S.proj.audio || { volume: 1, offset: 0 };
    S.proj.audio.name = AUD.name;
    S.proj.audio.duration = AUD.buf.duration;
    /* はじめて 入れた 曲なら、はやさ（BPM）と 1拍目を さがす。
       タイムラインに 小節の 番号と 拍の めもりが 出る（ふつうに 音を 読んだ ときと 同じ） */
    if(!had && !(S.proj.beat && S.proj.beat.bpm)){
      try{
        const bpm = guessBpm();
        if(bpm) S.proj.beat = { bpm, offset: +(off + firstOnset()).toFixed(3), snap: true };
      }catch(_){}
    }
    const end = off + AUD.buf.duration;
    if(end > S.proj.duration) S.proj.duration = Math.ceil(end);
    hooks.syncAudio();
    onChange();
    return { had, at: r.from + off, dur: r.dur };
  }catch(err){
    undoStack.pop();
    throw err;
  }
}

function undoButton(){
  const b = button('↶ 入れる 前の 音に もどす', () => {
    if(!popUndo()) return hooks.toast('もどせる ものが ありません');
    hooks.toast('音を 入れる 前に もどしました');
    hooks.refresh();
  });
  b.disabled = !undoStack.length;
  return b;
}

/* ================= 🗣 こえ ================= */
const KOE_KEY = 'sougou-kobo.koe';
const koe = { text: '', ref: -1, caption: '', speed: 1, blob: null, url: '', busy: false, made: '' };
try{
  const sv = JSON.parse(localStorage.getItem(KOE_KEY) || 'null');
  if(sv){ koe.text = sv.text || ''; koe.ref = sv.ref == null ? -1 : sv.ref; koe.caption = sv.caption || ''; koe.speed = sv.speed || 1; }
}catch(_){}
const saveKoe = () => { try{ localStorage.setItem(KOE_KEY, JSON.stringify({ text: koe.text, ref: koe.ref, caption: koe.caption, speed: koe.speed })); }catch(_){} };
let refsCache = null;

export function buildKoeSheet(box){
  box.appendChild(heading('🗣 文字から 声を 作る'));
  const stat = note('PC と つないで います…');
  box.appendChild(stat);
  const body = document.createElement('div');
  box.appendChild(body);

  ping().then(async (p) => {
    if(!body.isConnected) return;
    if(!p.ok){ stat.remove(); return offline(body); }
    const t = p.tts || {};
    stat.textContent = !t.up
      ? '⚠ 読み上げサーバーが 起きて いません。' + NL + 'ランチャーで「Irodori 読み上げサーバー」を 起動してね。'
      : '読み上げサーバー：' + t.voice + (t.loaded ? '' : '（じゅんび中…）') + NL
        + '声の 種類（ふつう／アニメ声）は ランチャーで 切りかえます。';
    if(!refsCache){
      try{ refsCache = (await (await fetch(API + '/refs')).json()).refs || []; }catch(_){ refsCache = []; }
    }
    if(body.isConnected) koeBody(body, !!t.up);
  });
}

function koeBody(body, up){
  const ta = document.createElement('textarea');
  ta.rows = 3;
  ta.className = 'koetext';
  ta.placeholder = 'ここに セリフを 書く';
  ta.value = koe.text;
  ta.addEventListener('focus', () => holdSheet(true));
  ta.addEventListener('blur', () => holdSheet(false));
  ta.addEventListener('input', () => { koe.text = ta.value; saveKoe(); });
  body.appendChild(ta);

  const sel = document.createElement('select');
  const o0 = document.createElement('option');
  o0.value = '-1'; o0.textContent = 'おまかせ（手本 なし）';
  sel.appendChild(o0);
  const groups = {};
  (refsCache || []).forEach(r => (groups[r.group] = groups[r.group] || []).push(r));
  Object.keys(groups).forEach(g => {
    const og = document.createElement('optgroup');
    og.label = g;
    groups[g].forEach(r => {
      const o = document.createElement('option');
      o.value = String(r.i); o.textContent = r.name;
      og.appendChild(o);
    });
    sel.appendChild(og);
  });
  sel.value = String(koe.ref);
  if(sel.value !== String(koe.ref)){ sel.value = '-1'; koe.ref = -1; }
  sel.addEventListener('change', () => { koe.ref = +sel.value; saveKoe(); });
  body.appendChild(field('声の 手本', sel));

  const cap = document.createElement('input');
  cap.type = 'text';
  cap.placeholder = '例：明るく 元気な 女の子';
  cap.value = koe.caption;
  cap.addEventListener('focus', () => holdSheet(true));
  cap.addEventListener('blur', () => holdSheet(false));
  cap.addEventListener('input', () => { koe.caption = cap.value; saveKoe(); });
  body.appendChild(field('声の ようす', cap));

  /* はやさ。− ＋ で 0.1 ずつ（つまみだと 指で 0.1 が ねらいにくい） */
  const sp = document.createElement('span');
  sp.className = 'val';
  const showSp = () => sp.textContent = koe.speed.toFixed(1) + '倍';
  showSp();
  const step = (d) => () => { koe.speed = Math.min(2, Math.max(0.5, +(koe.speed + d).toFixed(1))); showSp(); saveKoe(); };
  const spRow = btnRow(button('− おそく', step(-0.1)), sp, button('＋ はやく', step(0.1)));
  spRow.classList.add('koespeed');
  body.appendChild(field('話す はやさ', spRow));

  const player = document.createElement('audio');
  player.controls = true;
  player.className = 'koeplay';
  player.hidden = !koe.url;
  if(koe.url) player.src = koe.url;

  const info = note('');
  const showInfo = () => {
    info.textContent = koe.busy ? '声を 作って います…（文の 長さで 5〜30秒）'
      : koe.url ? '「' + koe.made + '」' + NL + '下の ▶ で 聞いて、よければ「入れる」。気に入らなければ もう1回 作ると 言い方が 変わります。'
      : '「声を 作る」を おすと、PC が 声に します。';
  };
  showInfo();

  const mk = button(koe.url ? '🔁 もう1回 作る' : '🗣 声を 作る', async () => {
    if(koe.busy) return;
    const text = koe.text.trim();
    if(!text) return hooks.toast('セリフを 書いてね');
    koe.busy = true; mk.disabled = true; put.disabled = true; showInfo();
    try{
      const r = await fetch(API + '/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ref: koe.ref >= 0 ? koe.ref : null, caption: koe.caption, speed: koe.speed })
      });
      if(!r.ok){
        let m = '声を 作れませんでした（' + r.status + '）';
        try{ m = (await r.json()).error || m; }catch(_){}
        throw new Error(m);
      }
      koe.blob = await r.blob();
      if(koe.url) URL.revokeObjectURL(koe.url);
      koe.url = URL.createObjectURL(koe.blob);
      koe.made = text.length > 24 ? text.slice(0, 24) + '…' : text;
      player.src = koe.url; player.hidden = false;
      mk.textContent = '🔁 もう1回 作る';
      player.play().catch(() => {});
    }catch(err){
      hooks.toast(err.message || '声を 作れませんでした');
    }finally{
      koe.busy = false; mk.disabled = !up; put.disabled = !koe.blob; showInfo();
    }
  }, 'btn-y');
  mk.disabled = !up || koe.busy;

  const put = button('⤵ いまの 時こくに 入れる', async () => {
    if(!koe.blob) return;
    player.pause();
    hooks.busy(true, '声を 入れて います…');
    try{
      const r = await putSound(await koe.blob.arrayBuffer(), 'こえ');
      hooks.toast(r.at.toFixed(1) + '秒から 声を 入れました（' + r.dur.toFixed(1) + '秒）'
        + (r.had ? '・いまの 音に まぜました' : ''));
    }catch(err){
      hooks.toast(err.message || '入れられませんでした');
    }finally{
      hooks.busy(false);
      hooks.refresh();
    }
  }, 'btn-g');
  put.disabled = !koe.blob;

  body.appendChild(btnRow(mk, put));
  body.appendChild(info);
  body.appendChild(player);
  body.appendChild(btnRow(undoButton()));
  body.appendChild(note('入れた 声は 🔊 の 行に 入ります（書き出す MP4 にも 入る）。' + NL
    + '😊 表情 の 口パクを 作ると、声に あわせて 口が 動きます。'));
}

/* ================= 📥 もってくる ================= */
function sizeText(n){
  return n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
}

export function buildMotteSheet(box){
  box.appendChild(heading('📥 ほかの 道具から 持ってくる'));
  const stat = note('PC と つないで います…');
  box.appendChild(stat);
  const body = document.createElement('div');
  box.appendChild(body);

  const load = async () => {
    const p = await ping();
    if(!body.isConnected) return;
    body.innerHTML = '';
    if(!p.ok){ stat.remove(); return offline(body); }
    stat.textContent = 'PC の 道具が 作った ものです。おすと 入ります。' + NL
      + '絵・動く PNG は いまの 時こくに レイヤーで、音は いまの 時こくから 音に まぜます。';
    body.appendChild(btnRow(
      button('🔤 文字APNG工房を ひらく', () => { window.open('/moji-apng/', '_blank'); }),
      button('↻ 見なおす', () => load())
    ));
    body.appendChild(btnRow(undoButton()));
    let data = null;
    try{ data = await (await fetch(API + '/okiba', { cache: 'no-store' })).json(); }catch(_){}
    if(!body.isConnected) return;
    if(!data || !data.sources){ body.appendChild(note('一覧を 取れませんでした')); return; }
    data.sources.forEach(src => {
      body.appendChild(heading(src.label));
      if(!src.items.length){
        body.appendChild(note(src.id === 'okiba'
          ? 'まだ 空です。文字APNG工房で「総合工房へ 送る」を おすと ここに 出ます。'
          : 'まだ ありません'));
        return;
      }
      const wrap = document.createElement('div');
      wrap.className = 'sozai';
      src.items.forEach(it => wrap.appendChild(motteItem(src, it, load)));
      body.appendChild(wrap);
    });
  };
  load();
}

function motteItem(src, it, reload){
  const url = API + '/okiba/' + src.id + '/' + it.key;
  const cell = document.createElement('div');
  cell.className = 'mottecell';
  const b = document.createElement('button');
  b.className = 'sozaiitem';
  b.title = it.name;
  let pic;
  if(it.kind === 'image' && !/\.psd$/i.test(it.name)){
    pic = document.createElement('img');
    pic.loading = 'lazy';
    pic.alt = '';
    pic.src = url + '?t=' + it.at;
  } else {
    pic = document.createElement('i');
    pic.textContent = it.kind === 'audio' ? '🎵' : it.kind === 'video' ? '🎬' : '🖼';
  }
  pic.className = 'mottepic';
  const t = document.createElement('span');
  t.textContent = it.name;
  const s = document.createElement('span');
  s.className = 'mottesize';
  s.textContent = sizeText(it.size);
  b.append(pic, t, s);
  b.addEventListener('click', async () => {
    hooks.busy(true, '「' + it.name + '」を 持って きて います…');
    try{
      const r = await fetch(url);
      if(!r.ok) throw new Error('持って こられませんでした（' + r.status + '）');
      const blob = await r.blob();
      if(it.kind === 'audio'){
        const bytes = await blob.arrayBuffer();
        const res = await putSound(bytes, it.name.replace(/\.[^.]+$/, ''));
        hooks.busy(false);
        hooks.toast(res.had ? res.at.toFixed(1) + '秒から いまの 音に まぜました'
                            : (res.at > 0.05 ? res.at.toFixed(1) + '秒から ' : '') + '音を 入れました');
        hooks.refresh();
      } else {
        hooks.busy(false);
        await hooks.addFiles([new File([blob], it.name, { type: blob.type || 'image/png' })]);
      }
    }catch(err){
      hooks.busy(false);
      hooks.toast(err.message || '持って こられませんでした');
    }
  });
  cell.appendChild(b);
  if(src.id === 'okiba'){
    const x = document.createElement('button');
    x.className = 'mottedel';
    x.textContent = '✕';
    x.title = '置き場から 消す';
    x.setAttribute('aria-label', it.name + ' を 置き場から 消す');
    x.addEventListener('click', async () => {
      if(!confirm('「' + it.name + '」を 置き場から 消しますか？' + NL + '（作品に 入れた ぶんは 消えません）')) return;
      try{ await fetch(url, { method: 'DELETE' }); }catch(_){}
      reload();
    });
    cell.appendChild(x);
  }
  return cell;
}
