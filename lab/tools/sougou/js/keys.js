/* かたちの キーフレーム。
   ふだの かたち（位置・大きさ・回転・ななめ・すけ …）を 時間で 変える。

   しくみ
   ・キーは c.kf = { x:[{t,v}], … }。t は ふだの 頭から 何秒か（ふだを 動かすと キーも いっしょに 動く）
   ・キーの ある 値は、いまの 時間（S.time）の 値を c.x などに 入れて おく（syncKeys）。
     だから 欄や 画面で つまむ ところは いままで どおり c.x を 読み書き すれば よい
   ・c.x が 入れた 値から 変わって いたら「さわった」ので、その 時間に キーを 打つ（commitKeys）。
     もどす の 記録（snap）の 前と、時間が 変わる 前に 見る
   ・ほかの 時間を えがく とき（書き出し・うごきの あと）は、その 時間の 値を 一時的に 入れて えがく（applyKeys） */
import { S } from './state.js?v=121';
import { bus } from './bus.js?v=121';

export const KPROPS = ['x', 'y', 'z', 'scale', 'sx', 'sy', 'rot', 'rx', 'ry', 'skx', 'sky', 'opacity'];
export const KDEF = { x: 0, y: 0, z: 0, scale: 1, sx: 1, sy: 1, rot: 0, rx: 0, ry: 0, skx: 0, sky: 0, opacity: 1 };
export const KNAME = {
  x: 'よこ', y: 'たて', z: 'おく', scale: '大きさ', sx: 'のび よこ', sy: 'のび たて', rot: 'かたむき',
  rx: 'たて回転', ry: 'よこ回転', skx: 'ななめ よこ', sky: 'ななめ たて', opacity: 'すけ'
};
export const EASES = [['smooth', 'なめらか'], ['linear', 'まっすぐ'], ['in', 'だんだん はやく'], ['out', 'だんだん ゆっくり'], ['hold', 'パッと']];

const cur = (c, p) => (c[p] === undefined ? KDEF[p] : c[p]);
const fq = t => Math.round(t * S.fps) / S.fps;            // コマに そろえる
export const hasKeys = (c, p) => !!(c && c.kf && c.kf[p] && c.kf[p].length);
export const anyKeys = c => !!(c && c.kf) && KPROPS.some(p => hasKeys(c, p));
export const keyedProps = c => KPROPS.filter(p => hasKeys(c, p));

function ease(e, u) {
  switch (e) {
    case 'linear': return u;
    case 'in': return u * u * u;
    case 'out': return 1 - Math.pow(1 - u, 3);
    case 'hold': return 0;
    default: return u * u * (3 - 2 * u);
  }
}
/** p の lt 秒（ふだの 頭から）での 値 */
export function keyVal(c, p, lt) {
  const a = c.kf[p];
  if (lt <= a[0].t) return a[0].v;
  const n = a.length - 1;
  if (lt >= a[n].t) return a[n].v;
  let i = 0;
  while (i < n - 1 && a[i + 1].t <= lt) i++;
  const k0 = a[i], k1 = a[i + 1];
  const u = (lt - k0.t) / Math.max(1e-9, k1.t - k0.t);
  return k0.v + (k1.v - k0.v) * ease(k0.e || 'smooth', u);
}

/* いまの 時間の 値を 入れた ふだ と、入れた 値 */
const LIVE = new WeakMap();   // c → { t, start, vals }

function each(fn, tracks = S.tracks) {
  for (const tr of tracks) for (const c of tr.clips) if (c.kf) fn(c);
}

/** 入れた 値から 変わって いる ものを キーに する */
function commitOne(c) {
  const st = LIVE.get(c);
  if (!st || st.start !== c.start) return false;
  let did = false;
  for (const p of keyedProps(c)) {
    const v = cur(c, p);
    if (Math.abs(v - st.vals[p]) > 1e-9) { setKey(c, p, st.t - c.start, v); st.vals[p] = v; did = true; }
  }
  return did;
}
let redrawT = 0;
export function commitKeys() {
  let d = false;
  each(c => { if (commitOne(c)) d = true; });
  /* 画面で つまんで キーが ふえた ときは、ふだの 上の ◆ と 欄も 書きなおす */
  if (d) { clearTimeout(redrawT); redrawT = setTimeout(() => { bus.tl(); bus.panel(); }, 0); }
  return d;
}

/** いまの 時間の 値を c.x などに 入れる。変わった ものが あれば true */
export function syncKeys(t = S.time) {
  let changed = false;
  each(c => {
    const st = LIVE.get(c);
    if (st && st.t === t && st.start === c.start) return;
    if (st) commitOne(c);
    const ks = keyedProps(c);
    if (!ks.length) { LIVE.delete(c); return; }
    const vals = {};
    for (const p of ks) {
      const v = keyVal(c, p, t - c.start);
      if (c[p] !== v) changed = true;
      c[p] = vals[p] = v;
    }
    LIVE.set(c, { t, start: c.start, vals });
  });
  return changed;
}
/** 入れて ある 値を いまの キーから 入れなおす（キーを 打ちかえた あと） */
export function resync(c) {
  LIVE.delete(c);
  const ks = keyedProps(c);
  if (!ks.length) return;
  const vals = {};
  for (const p of ks) c[p] = vals[p] = keyVal(c, p, S.time - c.start);
  LIVE.set(c, { t: S.time, start: c.start, vals });
}

/** ほかの 時間を えがく とき：その 時間の 値を 一時的に 入れる。もどす 関数を かえす */
export function applyKeys(c, lt, t, top) {
  if (!c.kf) return null;
  const ks = keyedProps(c);
  if (!ks.length) return null;
  const st = LIVE.get(c);
  if (top && st && st.t === t && st.start === c.start && Math.abs(lt - (t - c.start)) < 1e-9) return null;
  const old = {};
  for (const p of ks) { old[p] = c[p]; c[p] = keyVal(c, p, lt); }
  return () => { for (const p of ks) c[p] = old[p]; };
}

/* ---- キーを 打つ・けす ---- */
export function setKey(c, p, lt, v, e) {
  c.kf = c.kf || {};
  const a = c.kf[p] || (c.kf[p] = []);
  const t = Math.max(0, fq(lt));
  const k = a.find(k => Math.abs(k.t - t) < .5 / S.fps);
  if (k) { k.v = v; if (e) k.e = e; }
  else {
    const prev = a.filter(k => k.t < t).pop();
    a.push({ t, v, e: e || (prev && prev.e) || 'smooth' });
    a.sort((x, y) => x.t - y.t);
  }
}
export const keyAt = (c, p, lt) => hasKeys(c, p) ? c.kf[p].find(k => Math.abs(k.t - fq(lt)) < .5 / S.fps) || null : null;
/** ◆ を おした：キーが なければ いまの 値で 打つ、いまの 時間に あれば けす */
export function toggleKey(c, props) {
  const lt = S.time - c.start;
  const on = props.some(p => keyAt(c, p, lt));
  for (const p of props) {
    if (on) {
      const k = keyAt(c, p, lt);
      if (k) {
        c.kf[p] = c.kf[p].filter(x => x !== k);
        if (!c.kf[p].length) delete c.kf[p];
      }
    } else setKey(c, p, lt, cur(c, p));
  }
  if (c.kf && !Object.keys(c.kf).length) delete c.kf;
  resync(c);
  return !on;
}
/** ぜんぶの 値に いまの 時間で キーを 打つ */
export function keyAll(c, props) {
  const lt = S.time - c.start;
  for (const p of props) setKey(c, p, lt, cur(c, p));
  resync(c);
}
/** いまの 時間の キーを ぜんぶ けす */
export function delKeysHere(c) {
  const lt = S.time - c.start;
  let n = 0;
  for (const p of keyedProps(c)) {
    const k = keyAt(c, p, lt);
    if (k) { c.kf[p] = c.kf[p].filter(x => x !== k); n++; if (!c.kf[p].length) delete c.kf[p]; }
  }
  if (c.kf && !Object.keys(c.kf).length) delete c.kf;
  resync(c);
  return n;
}
export function clearKeys(c) { delete c.kf; LIVE.delete(c); }
/** いまの 時間から 前／つぎの キーの 時間（作品の 時間で）。なければ null */
export function nearKey(c, dir) {
  const lt = S.time - c.start, eps = .5 / S.fps;
  const ts = [...new Set(keyedProps(c).flatMap(p => c.kf[p].map(k => k.t)))].sort((a, b) => a - b);
  const t = dir < 0 ? ts.filter(x => x < lt - eps).pop() : ts.find(x => x > lt + eps);
  return t === undefined ? null : c.start + t;
}
/** キーの ある 時間（ふだの 頭から）の 一覧 */
export const keyTimes = c => [...new Set(keyedProps(c).flatMap(p => c.kf[p].map(k => k.t)))].sort((a, b) => a - b);
/** いまの 時間の キーの つなぎ方を まとめて かえる（キーが なければ ぜんぶ） */
export function setEase(c, e) {
  const lt = S.time - c.start;
  const here = keyedProps(c).map(p => keyAt(c, p, lt)).filter(Boolean);
  (here.length ? here : keyedProps(c).flatMap(p => c.kf[p])).forEach(k => { k.e = e; });
  resync(c);
}
/** キーを まとめて ずらす（ふだの 頭を 切った とき など）。0 より 前に 出た キーは すてて 0 に 値を のこす */
export function shiftKeys(kf, d) {
  if (!kf) return kf;
  const out = {};
  for (const p of Object.keys(kf)) {
    const a = kf[p].map(k => ({ ...k, t: fq(k.t + d) }));
    const before = a.filter(k => k.t < 0), after = a.filter(k => k.t >= 0);
    if (before.length && (!after.length || after[0].t > 0)) {
      const src = { kf: { [p]: kf[p] } };
      after.unshift({ t: 0, v: keyVal(src, p, -d), e: before[before.length - 1].e });
    }
    if (after.length) out[p] = after;
  }
  return Object.keys(out).length ? out : undefined;
}
