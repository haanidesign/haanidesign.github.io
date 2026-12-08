/* 🎙 声・録音 と 📥 もってくる（総合工房から もってきた もの）

   🎙 録音       … マイクで 声を とって、いまの 時こくに 音の ふだで 置く
   🗣 声を 作る   … セリフを 打つと PC の 読み上げサーバー（Irodori）が 声に する
   📥 もってくる … PC の ほかの 道具（文字APNG工房・うた工房・SE）が 作った ものを 入れる

   声を 作る・もってくる は PC の 総合工房サーバー（ランチャーから 起動）ごしに 動く。
   公開版には その 口が 無いので、説明だけ 出す。 */

import { S } from '../state.js?v=113';

const API = '/api/kobo';
let redraw = () => {};
let addFiles = () => {};
let toast = () => {};
let busy = () => {};
export function setKoeHooks(h) {
  if (h.redraw) redraw = h.redraw;
  if (h.addFiles) addFiles = h.addFiles;
  if (h.toast) toast = h.toast;
  if (h.busy) busy = h.busy;
}

function el(tag, cls, txt) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (txt !== undefined) d.textContent = txt;
  return d;
}
function btn(label, cls, fn) { const b = el('button', cls || 'btn-sm'); b.textContent = label; b.addEventListener('click', fn); return b; }
function group(title, nodes) {
  const g = el('div', 'pgroup');
  const t = el('span', 'title'); t.textContent = title; g.appendChild(t);
  nodes.filter(Boolean).forEach(n => g.appendChild(n));
  return g;
}
function hint(t) { const h = el('div', 'hint'); h.textContent = t; return h; }
function grid(items) { const g = el('div', 'grid'); items.filter(Boolean).forEach(i => g.appendChild(i)); return g; }

/* ---- PC と つながって いるか（20秒 おぼえる） ---- */
let pingAt = 0, pingVal = null, pinging = null;
function ping(force) {
  if (!force && pingVal && Date.now() - pingAt < 20000) return Promise.resolve(pingVal);
  if (pinging) return pinging;
  pinging = fetch(API + '/ping', { cache: 'no-store' })
    .then(r => r.ok ? r.json() : null).catch(() => null)
    .then(j => { pingVal = j && j.ok ? j : { ok: false }; pingAt = Date.now(); pinging = null; return pingVal; });
  return pinging;
}
function offline() {
  return hint('ここは PC と つないだ ときだけ 使えます。\n'
    + '① PC の はぁにランチャーで「総合工房」を 起動する\n'
    + '② タブレットは スマホ版ランチャーの「開く」から 入る');
}
const sec = () => S.time;

/* ================= 🎙 録音 ================= */
const rec = { mr: null, chunks: [], t0: 0, timer: 0, at: 0 };
async function recStart() {
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('この ブラウザでは 録音 できません', 2600); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch (_) { toast('マイクが 使えませんでした（ゆるす に して ね）', 3000); return; }
  const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
  const mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  rec.mr = mr; rec.chunks = []; rec.t0 = Date.now(); rec.at = sec();
  mr.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
  mr.onstop = () => {
    stream.getTracks().forEach(t => t.stop());
    clearInterval(rec.timer);
    const mt = (mr.mimeType || type || 'audio/webm').split(';')[0];
    const ext = mt.includes('mp4') ? 'm4a' : mt.includes('ogg') ? 'ogg' : 'webm';
    const blob = new Blob(rec.chunks, { type: mt });
    rec.mr = null;
    redraw();
    if (blob.size < 200) { toast('録音が 短すぎました'); return; }
    const n = new Date();
    const name = '録音 ' + n.getHours() + '時' + String(n.getMinutes()).padStart(2, '0') + '分.' + ext;
    addFiles([new File([blob], name, { type: mt })], rec.at);
    toast(rec.at.toFixed(1) + '秒から 録音を 入れました');
  };
  mr.start(250);
  rec.timer = setInterval(() => { const s = document.getElementById('recSec'); if (s) s.textContent = ((Date.now() - rec.t0) / 1000).toFixed(1) + '秒'; }, 200);
  redraw();
}
function recStop() { if (rec.mr && rec.mr.state !== 'inactive') rec.mr.stop(); }

function recGroup() {
  const on = !!rec.mr;
  const s = el('span', 'val'); s.id = 'recSec'; s.textContent = on ? ((Date.now() - rec.t0) / 1000).toFixed(1) + '秒' : '';
  return group('🎙 録音', [
    grid([on ? btn('■ とめて 入れる', 'btn-sm btn-y', recStop) : btn('● 録音 する', 'btn-sm btn-y', recStart), s]),
    hint(on ? '録音中… とめると ' + rec.at.toFixed(1) + '秒の ところに 音の ふだで 入ります。'
            : 'いまの 時こくから 声を とります。とめると 音の ふだに なります。')
  ]);
}

/* ================= 🗣 声を 作る ================= */
const KK = 'sougou-hen-koe';
const koe = Object.assign({ text: '', ref: -1, caption: '', speed: 1 }, (() => { try { return JSON.parse(localStorage.getItem(KK)) || {}; } catch (_) { return {}; } })());
koe.busy = false; koe.blob = null; koe.url = ''; koe.made = '';
const saveKoe = () => { try { localStorage.setItem(KK, JSON.stringify({ text: koe.text, ref: koe.ref, caption: koe.caption, speed: koe.speed })); } catch (_) {} };
let refs = null;

function koeGroup(p) {
  if (!p) return group('🗣 声を 作る', [hint('PC と つないで います…')]);
  if (!p.ok) return group('🗣 声を 作る', [offline()]);
  const t = p.tts || {};
  const nodes = [hint(!t.up ? '⚠ 読み上げサーバーが 起きて いません。ランチャーで「Irodori 読み上げサーバー」を 起動してね。'
    : '読み上げサーバー：' + (t.voice || '') + (t.loaded ? '' : '（じゅんび中…）'))];

  const ta = el('textarea'); ta.rows = 3; ta.placeholder = 'ここに セリフを 書く'; ta.value = koe.text;
  ta.addEventListener('input', () => { koe.text = ta.value; saveKoe(); });
  nodes.push(ta);

  const sel = el('select');
  const o0 = el('option', null, 'おまかせ（手本 なし）'); o0.value = '-1'; sel.appendChild(o0);
  const groups = {};
  (refs || []).forEach(r => (groups[r.group] = groups[r.group] || []).push(r));
  Object.keys(groups).forEach(g => {
    const og = el('optgroup'); og.label = g;
    groups[g].forEach(r => { const o = el('option', null, r.name); o.value = String(r.i); og.appendChild(o); });
    sel.appendChild(og);
  });
  sel.value = String(koe.ref);
  if (sel.value !== String(koe.ref)) { sel.value = '-1'; koe.ref = -1; }
  sel.addEventListener('change', () => { koe.ref = +sel.value; saveKoe(); });
  const r1 = el('div', 'row'); r1.append(el('label', null, '声の 手本'), sel); nodes.push(r1);

  const cap = el('input'); cap.type = 'text'; cap.placeholder = '例：明るく 元気な 女の子'; cap.value = koe.caption;
  cap.addEventListener('input', () => { koe.caption = cap.value; saveKoe(); });
  const r2 = el('div', 'row'); r2.append(el('label', null, '声の ようす'), cap); nodes.push(r2);

  const sp = el('span', 'val', koe.speed.toFixed(1) + '倍');
  const step = d => () => { koe.speed = Math.min(2, Math.max(0.5, +(koe.speed + d).toFixed(1))); sp.textContent = koe.speed.toFixed(1) + '倍'; saveKoe(); };
  nodes.push(grid([btn('− おそく', 'btn-sm', step(-0.1)), sp, btn('＋ はやく', 'btn-sm', step(0.1))]));

  const player = el('audio'); player.controls = true; player.hidden = !koe.url; player.style.width = '100%';
  if (koe.url) player.src = koe.url;

  const mk = btn(koe.busy ? '作って います…' : koe.url ? '🔁 もう1回 作る' : '🗣 声を 作る', 'btn-sm btn-y', async () => {
    if (koe.busy) return;
    const text = koe.text.trim();
    if (!text) { toast('セリフを 書いてね'); return; }
    koe.busy = true; redraw();
    try {
      const r = await fetch(API + '/tts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, ref: koe.ref >= 0 ? koe.ref : null, caption: koe.caption, speed: koe.speed })
      });
      if (!r.ok) {
        let m = '声を 作れませんでした（' + r.status + '）';
        try { m = (await r.json()).error || m; } catch (_) {}
        throw new Error(m);
      }
      koe.blob = await r.blob();
      if (koe.url) URL.revokeObjectURL(koe.url);
      koe.url = URL.createObjectURL(koe.blob);
      koe.made = text.length > 16 ? text.slice(0, 16) + '…' : text;
    } catch (err) { toast(err.message || '声を 作れませんでした', 3000); }
    finally { koe.busy = false; redraw(); }
  });
  mk.disabled = !t.up || koe.busy;
  const put = btn('⤵ いまの 時こくに 入れる', 'btn-sm', () => {
    if (!koe.blob) return;
    const mt = koe.blob.type || 'audio/wav';
    const ext = mt.includes('mpeg') ? 'mp3' : mt.includes('ogg') ? 'ogg' : 'wav';
    addFiles([new File([koe.blob], 'こえ「' + koe.made + '」.' + ext, { type: mt.startsWith('audio') ? mt : 'audio/wav' })], sec());
    toast(sec().toFixed(1) + '秒から 声を 入れました');
  });
  put.disabled = !koe.blob;
  nodes.push(grid([mk, put]));
  nodes.push(player);
  nodes.push(hint(koe.url ? '▶ で 聞いて、よければ「入れる」。もう1回 作ると 言い方が 変わります。'
    : '入れた 声は 音の ふだに なります（書き出す 動画にも 入る）。'));
  return group('🗣 声を 作る', nodes);
}

export function koeBody() {
  const w = el('div');
  w.appendChild(recGroup());
  const box = el('div');
  w.appendChild(box);
  const fill = p => { box.innerHTML = ''; box.appendChild(koeGroup(p)); };
  if (pingVal && Date.now() - pingAt < 20000 && (!pingVal.ok || refs)) fill(pingVal);
  else {
    fill(null);
    ping().then(async p => {
      if (p.ok && !refs) { try { refs = (await (await fetch(API + '/refs')).json()).refs || []; } catch (_) { refs = []; } }
      if (box.isConnected) fill(p);
    });
  }
  return w;
}

/* ================= 📥 もってくる ================= */
let okiba = null;
const size = n => n > 1048576 ? (n / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.round(n / 1024)) + 'KB';
function motteItem(src, it) {
  const url = API + '/okiba/' + src.id + '/' + it.key;
  const b = el('button', 'btn-sm ugpick');
  b.title = it.name;
  if (it.kind === 'image' && !/\.psd$/i.test(it.name)) {
    const im = el('img'); im.loading = 'lazy'; im.alt = ''; im.src = url + '?t=' + it.at; b.appendChild(im);
  } else {
    b.appendChild(el('i', 'mottei', it.kind === 'audio' ? '🎵' : it.kind === 'video' ? '🎬' : '🖼'));
  }
  b.appendChild(el('span', null, it.name + '（' + size(it.size) + '）'));
  b.addEventListener('click', async () => {
    busy(true, '「' + it.name + '」を 持って きて います…');
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('持って こられませんでした（' + r.status + '）');
      const blob = await r.blob();
      addFiles([new File([blob], it.name, { type: blob.type || '' })], sec());
      toast(sec().toFixed(1) + '秒の ところに 入れました');
    } catch (err) { toast(err.message || '持って こられませんでした', 3000); }
    finally { busy(false); }
  });
  return b;
}
export function motteBody() {
  const w = el('div');
  const box = el('div');
  w.appendChild(box);
  const fill = (p, data) => {
    box.innerHTML = '';
    if (!p) { box.appendChild(hint('PC と つないで います…')); return; }
    if (!p.ok) { box.appendChild(group('📥 ほかの 道具から', [offline()])); return; }
    box.appendChild(group('📥 ほかの 道具から', [
      hint('PC の 道具が 作った ものです。おすと いまの 時こくに 入ります。'),
      grid([
        btn('🔤 文字APNG工房を ひらく', 'btn-sm', () => window.open('/moji-apng/', '_blank')),
        btn('↻ 見なおす', 'btn-sm', () => { okiba = null; fill(p, null); load(p); })
      ])
    ]));
    if (!data) { box.appendChild(hint('一覧を よんで います…')); return; }
    if (!data.sources) { box.appendChild(hint('一覧を 取れませんでした')); return; }
    data.sources.forEach(src => {
      const items = src.items || [];
      box.appendChild(group(src.label, [
        items.length ? grid(items.map(it => motteItem(src, it)))
          : hint(src.id === 'okiba' ? 'まだ 空です。文字APNG工房で「総合工房へ 送る」を おすと ここに 出ます。' : 'まだ ありません')
      ]));
    });
  };
  const load = p => fetch(API + '/okiba', { cache: 'no-store' }).then(r => r.json()).catch(() => ({}))
    .then(d => { okiba = d; if (box.isConnected) fill(p, d); });
  fill(null);
  ping().then(p => { if (!box.isConnected) return; fill(p, p.ok ? okiba : null); if (p.ok && !okiba) load(p); });
  return w;
}
