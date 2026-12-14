/* さいせいと 書き出し。 */
import { S, clamp, r2, toast, duration, $ } from './state.js?v=131';
import { MEDIA, audioCtx, recStream, recNode, hookAudio, hookAll, speaker } from './media.js?v=131';
import { allClips, findClip, trackOf } from './state.js?v=131';
import { activeClips, flatClips, fadeAlpha, renderStage, canvas, setQuality, quality } from './render.js?v=131';
import { bus } from './bus.js?v=131';

let raf = 0, t0 = 0, base = 0;

/* ---------- 音（音だけの ふだ）は Web Audio で 鳴らす ----------
   <audio> を そのまま 鳴らす やり方だと、端末に よっては
   鳴らない・音の 大きさが 変えられない ことが ある。
   読みこむ ときに もう 中身を 数字に して ある ので、それを 直に 鳴らす。 */
let voices = [];
export function stopVoices() {
  voices.forEach(v => { try { v.src.stop(); } catch (e) { } });
  voices = [];
}
export function startVoices(from) {
  stopVoices();
  const ac = audioCtx();
  if (!ac) return;
  const t0 = ac.currentTime + 0.06;       // 少し 先から ならべる
  for (const { c, t: tr } of allClips()) {
    if (c.kind !== 'audio' || !c.mid) continue;
    const m = MEDIA.get(c.mid);
    if (!m || !m.abuf) continue;
    const end = c.start + c.dur;
    if (end <= from) continue;
    const src = ac.createBufferSource();
    src.buffer = m.abuf;
    src.playbackRate.value = c.speed || 1;
    /* 2まいに 分ける。
         g  … 入り・出の ぼかし（時間で うごく）
         mg … 音けしと 大きさ（あとから 変えられる）
       1まいに すると、ぼかしの 予約に 上書きされて
       とちゅうで 音を けしても きかなく なる。 */
    const g = ac.createGain();
    const mg = ac.createGain();
    const v = clamp(c.vol === undefined ? 1 : c.vol, 0, 2);
    const startAt = Math.max(c.start, from);
    const when = t0 + (startAt - from);
    const offset = clamp(c.inp + (startAt - c.start) * (c.speed || 1), 0, Math.max(0, m.abuf.duration - .01));
    const len = Math.max(0, (end - startAt) * (c.speed || 1));
    // 入り・出の ぼかし
    const fin = c.fin > 0 ? Math.max(0, c.start + c.fin - startAt) : 0;
    const fout = c.fout > 0 ? c.fout : 0;
    g.gain.setValueAtTime(fin > 0 ? 0.0001 : 1, when);
    if (fin > 0) g.gain.linearRampToValueAtTime(1, when + fin);
    if (fout > 0) {
      const outAt = when + Math.max(0, (end - fout - startAt));
      g.gain.setValueAtTime(1, outAt);
      g.gain.linearRampToValueAtTime(0.0001, when + (end - startAt));
    }
    mg.gain.value = silent(tr) ? 0 : v;
    src.connect(g);
    g.connect(mg);
    mg.connect(speaker());
    const rd = recNode();                      // 通しで 録る ときにも 入る ように
    if (rd) { try { mg.connect(rd); } catch (e) { } }
    try { src.start(when, offset, len); } catch (e) { continue; }
    voices.push({ src, g, mg, cid: c.id, tid: tr.id });
  }
}
/** 鳴らして いる とちゅうでも、音けしと 大きさを すぐ きかせる */
/* 音を 止めるのは 2つ。どちらでも 止まる ように する。
     🔇 … 音けし
     🚫 … その段を つかわない（アニメ工房の「目」と 同じ 考え） */
const silent = tr => !!(tr.mute || tr.hidden);

export function refreshVoices() {
  if (!voices.length) return;
  voices.forEach(v => {
    const f = findClip(v.cid), tr = trackOf(v.tid);
    if (!f || !tr || !v.mg) return;
    v.mg.gain.value = silent(tr) ? 0 : clamp(f.c.vol === undefined ? 1 : f.c.vol, 0, 2);
  });
}

export function syncMedia(t) {
  const on = new Set();
  for (const { c, tr, tt } of flatClips(t)) {
    if (!c.mid) continue;
    const m = MEDIA.get(c.mid);
    if (!m || m.kind === 'image') continue;
    if (m.kind === 'audio' && m.abuf) continue;   // これは Web Audio で 鳴らす
    on.add(m.id);
    const want = clamp(c.inp + (tt - c.start) * (c.speed || 1), 0, Math.max(0, m.dur - 0.02));
    m.el.volume = silent(tr) ? 0 : clamp(c.vol * fadeAlpha(c, tt - c.start), 0, 1);
    m.el.playbackRate = c.speed || 1;
    if (S.playing) {
      if (Math.abs(m.el.currentTime - want) > 0.25) m.el.currentTime = want;
      if (m.el.paused) { hookAudio(m); m.el.play().catch(() => { }); }
    } else {
      if (!m.el.paused) m.el.pause();
      if (Math.abs(m.el.currentTime - want) > 0.03) m.el.currentTime = want;
    }
  }
  MEDIA.forEach(m => {
    if (m.kind !== 'image' && !on.has(m.id) && !m.el.paused) m.el.pause();
  });
}
const stopAll = () => MEDIA.forEach(m => { if (m.kind !== 'image' && !m.el.paused) m.el.pause(); });

export function seek(t) {
  stopVoices();
  S.time = clamp(t, 0, duration());
  syncMedia(S.time);
  renderStage(S.time);
  bus.tick();
}
function loop(ts) {
  if (!S.playing) return;
  if (!t0) t0 = ts;
  S.time = base + (ts - t0) / 1000;
  const L = S.loop;
  if (L && L.on && L.b > L.a && S.time >= L.b) {
    S.time = L.a; base = L.a; t0 = ts;          // くりかえし
    startVoices(S.time);
  }
  if (S.time >= duration()) { S.time = duration(); pause(); bus.tick(); return; }
  syncMedia(S.time);
  renderStage(S.time, false);
  bus.tick();
  raf = requestAnimationFrame(loop);
}
export function play() {
  if (S.playing) return;
  const L = S.loop;
  if (L && L.on && L.b > L.a && (S.time < L.a || S.time >= L.b)) S.time = L.a;
  else if (S.time >= duration() - 0.02) S.time = 0;
  audioCtx();
  S.playing = true; base = S.time; t0 = 0;
  startVoices(S.time);
  bus.play();
  raf = requestAnimationFrame(loop);
}
export function pause() {
  if (!S.playing) { stopAll(); return; }
  S.playing = false;
  cancelAnimationFrame(raf);
  stopVoices();
  stopAll();
  bus.play();
  renderStage(S.time);
}
export const toggle = () => S.playing ? pause() : play();

/* ---- 書き出し（通しで 録る） ---- */
let REC = null, cancelled = false;

export function canExport() {
  return typeof MediaRecorder !== 'undefined' && !!canvas().captureStream;
}
export function cancelExport() {
  cancelled = true;
  if (REC && REC.state !== 'inactive') REC.stop();
  pause();
}
export async function exportMovie({ name = 'douga', bps = 8000000, range = null } = {}) {
  if (!canExport()) { toast('この ブラウザでは 書き出せない'); return; }
  const A = range ? range.a : 0, B = range ? range.b : duration();
  const dur = B;
  pause(); cancelled = false;
  const keepQ = quality();
  setQuality(1);                       // 通しで 録る ときも 原寸
  audioCtx(); hookAll();

  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
    .filter(t => MediaRecorder.isTypeSupported(t));
  if (!types.length) { toast('この ブラウザでは 書き出せない'); return; }
  const type = types[0];

  const vs = canvas().captureStream(S.fps);
  const tracks = [...vs.getVideoTracks()];
  const as = recStream();
  if (as) tracks.push(...as.getAudioTracks());
  const chunks = [];
  REC = new MediaRecorder(new MediaStream(tracks), { mimeType: type, videoBitsPerSecond: bps });
  REC.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };

  const finished = new Promise(res => {
    REC.onstop = async () => {
      REC = null;
      if (cancelled || !chunks.length) { res(null); return; }
      let blob = new Blob(chunks, { type });
      /* 録った WebM には 長さが 書かれて いない（見る アプリで 0秒に なる）。書きこんで おく */
      if (!type.includes('mp4')) { try { blob = await fixWebmDuration(blob, Math.max(0, (endAt || performance.now()) - startAt)); } catch (e) { } }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name + (type.includes('mp4') ? '.mp4' : '.webm');
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      res(blob);
    };
  });

  /* 「くりかえし」が 入って いると、録って いる あいだ ずっと まわって おわらない。
     録る あいだ だけ 切って、おわったら もどす */
  const keepLoop = S.loop;
  if (keepLoop && keepLoop.on) S.loop = Object.assign({}, keepLoop, { on: false });
  seek(A);
  await new Promise(r => setTimeout(r, 400));
  let startAt = performance.now(), endAt = 0;
  REC.start(200);
  play();
  await new Promise(res => {
    const iv = setInterval(() => {
      bus.progress(clamp((S.time - A) / Math.max(.01, B - A), 0, 1));
      if (cancelled || !S.playing || S.time >= B - 0.01) {
        clearInterval(iv);
        setTimeout(() => { endAt = performance.now(); if (REC && REC.state !== 'inactive') REC.stop(); pause(); res(); }, 80);
      }
    }, 20);
  });
  const blob = await finished;
  S.loop = keepLoop;
  setQuality(keepQ);
  if (cancelled) toast('やめた');
  else if (blob) toast('書き出した（' + r2(blob.size / 1048576) + 'MB）', 3000);
  return blob;
}

/* ---- WebM に 長さを 書きこむ ----
   MediaRecorder の WebM は Info に Duration が ない。
   Info の 中に Duration（ミリ秒・float64）を 足して、Info の 大きさを 書きなおす。 */
async function fixWebmDuration(blob, ms) {
  const u = new Uint8Array(await blob.arrayBuffer());
  const lim = Math.min(u.length - 8, 1 << 16);
  let p = -1;
  for (let i = 0; i < lim; i++) if (u[i] === 0x15 && u[i + 1] === 0x49 && u[i + 2] === 0xA9 && u[i + 3] === 0x66) { p = i; break; }
  if (p < 0) return blob;
  const vlen = b => { for (let k = 0; k < 8; k++) if (b & (0x80 >> k)) return k + 1; return 0; };
  const sp = p + 4, sl = vlen(u[sp]);
  if (!sl) return blob;
  let size = u[sp] & (0xFF >> sl);
  for (let k = 1; k < sl; k++) size = size * 256 + u[sp + k];
  const cs = sp + sl, ce = cs + size;
  if (ce > u.length) return blob;
  /* もう ある なら そのまま */
  for (let q = cs; q < ce;) {
    const il = vlen(u[q]); if (!il) break;
    if (il === 2 && u[q] === 0x44 && u[q + 1] === 0x89) return blob;
    const zl = vlen(u[q + il]); if (!zl) break;
    let z = u[q + il] & (0xFF >> zl);
    for (let k = 1; k < zl; k++) z = z * 256 + u[q + il + k];
    q += il + zl + z;
  }
  const dur = new Uint8Array(11);
  dur.set([0x44, 0x89, 0x88]);
  new DataView(dur.buffer).setFloat64(3, ms);
  const ns = size + dur.length;
  const head = new Uint8Array(8);
  head[0] = 0x01;
  let x = ns;
  for (let k = 7; k >= 1; k--) { head[k] = x & 0xFF; x = Math.floor(x / 256); }
  return new Blob([u.subarray(0, sp), head, u.subarray(cs, ce), dur, u.subarray(ce)], { type: blob.type });
}
