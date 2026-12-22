/* リグ工房の 中身: パラメータ・役わり・メッシュの 曲げ方・ゆれもの。
   絵は 描かない（描くのは render.js）。ここは「いまの つまみの 値で、各パーツの 頂点が どこに 来るか」だけ。

   曲げる 順番（頂点ごと）
     1. 手で 直した 形（もとの形 ＋ つまみごとの 形）を 足す
     2. 役わりごとの 動き（目を とじる・口を あける・髪が ゆれる …）
     3. 頭の 動き（顔を 球と みなして 回す。前に ある ものほど 大きく 動く）
     4. 体の 動き（腰を 中心に かたむける・伸びる・呼吸）
   重みは もとの 位置で 決める（曲げた あとの 位置で 決めると 動きが ぶれる）。 */

export const PARAMS = [
  { sec: 'pose', label: '姿勢' },
  { id: 'bodyTilt', label: '上体の傾き', min: -1, max: 1, def: 0 },
  { id: 'bodyTurn', label: '体のひねり', min: -1, max: 1, def: 0 },
  { id: 'neckTilt', label: '首の傾き', min: -1, max: 1, def: 0 },
  { id: 'headX', label: '顔の向き', min: -1, max: 1, def: 0 },
  { id: 'headY', label: '顔の上下', min: -1, max: 1, def: 0 },
  { id: 'stretch', label: '体の伸び', min: -1, max: 1, def: 0 },
  { id: 'breath', label: '呼吸', min: 0, max: 1, def: 0.5 },
  { sec: 'face', label: '表情' },
  { id: 'eyeL', label: '左目の開き', min: 0, max: 1, def: 1 },
  { id: 'eyeR', label: '右目の開き', min: 0, max: 1, def: 1 },
  { id: 'eyeSmile', label: '目の笑み', min: 0, max: 1, def: 0 },
  { id: 'gazeX', label: '視線（左右）', min: -1, max: 1, def: 0 },
  { id: 'gazeY', label: '視線（上下）', min: -1, max: 1, def: 0 },
  { id: 'brow', label: '眉の高さ', min: -1, max: 1, def: 0 },
  { id: 'mouthOpen', label: '口の開き', min: 0, max: 1, def: 0 },
  { id: 'mouthForm', label: '口角', min: -1, max: 1, def: 0 },
  { sec: 'sway', label: '髪・衣装' },
  { id: 'hairSway', label: '髪の揺れ', min: 0, max: 1, def: 0.6 },
  { id: 'tipLag', label: '毛先の遅れ', min: 0, max: 1, def: 0.5 },
  { id: 'bangSway', label: '前髪の揺れ', min: 0, max: 1, def: 0.5 },
  { id: 'hemSway', label: 'すその揺れ', min: 0, max: 1, def: 0.5 },
  { id: 'accSway', label: '飾りの揺れ', min: 0, max: 1, def: 0.7 },
  { id: 'wind', label: '風', min: 0, max: 1, def: 0 },
];
export const PDEF = Object.fromEntries(PARAMS.filter(p => p.id).map(p => [p.id, p]));
export const PIDS = PARAMS.filter(p => p.id).map(p => p.id);
export const defaults = () => Object.fromEntries(PIDS.map(id => [id, PDEF[id].def]));

/* 役わり。z は 顔の 球の 表面からの 前後（＋が 手前）。head は 頭と いっしょに 動くか */
export const ROLES = {
  face:      { label: '顔・肌',     cat: 'face', head: true, z: 0 },
  ear:       { label: '耳',         cat: 'face', head: true, z: -0.15 },
  nose:      { label: '鼻',         cat: 'face', head: true, z: 0.18 },
  eyeWhite:  { label: '白目',       cat: 'eye',  head: true, z: 0.1 },
  iris:      { label: '瞳',         cat: 'eye',  head: true, z: 0.12 },
  eyeLight:  { label: '瞳の光',     cat: 'eye',  head: true, z: 0.12 },
  lash:      { label: 'まつ毛',     cat: 'eye',  head: true, z: 0.14 },
  lashLow:   { label: '下まつ毛',   cat: 'eye',  head: true, z: 0.13 },
  lidFold:   { label: 'ふたえ',     cat: 'eye',  head: true, z: 0.14 },
  lidSkin:   { label: 'まぶた(肌)', cat: 'eye',  head: true, z: 0.13 },
  eyeClose:  { label: '閉じ目(差分)', cat: 'eye', head: true, z: 0.14 },
  eyeSmileClose: { label: '笑い目(差分)', cat: 'eye', head: true, z: 0.14 },
  brow:      { label: '眉',         cat: 'eye',  head: true, z: 0.2 },
  mouth:     { label: '口',         cat: 'face', head: true, z: 0.12 },
  mouthOpen: { label: '開き口(差分)', cat: 'face', head: true, z: 0.12 },
  frontHair: { label: '前髪',       cat: 'hair', head: true, z: 0.04, sway: 'bang' },
  sideHair:  { label: '横髪',       cat: 'hair', head: true, z: 0.08, sway: 'hair' },
  backHair:  { label: '後ろ髪',     cat: 'back', head: true, z: 0.1, sway: 'hair', flat: true },
  pin:       { label: '髪どめ(ゆがまない)', cat: 'hair', head: true, z: 0.12, rigid: true },
  acc:       { label: '飾り(ゆれる)', cat: 'face', head: true, z: 0.05, sway: 'acc' },
  neck:      { label: '首',         cat: 'body', head: false, neck: true, z: 0 },
  body:      { label: '体',         cat: 'body', head: false, z: 0 },
  hem:       { label: 'すそ',       cat: 'body', head: false, z: 0, sway: 'hem' },
  hide:      { label: 'かくす',     cat: 'body', head: false, z: 0 },
};
export const CATS = { hair: '前髪・横髪', back: '後ろ髪', eye: '目・眉', face: '顔・口', body: '体・服' };
export const SWAYS = { none: 'ゆれない', hair: '髪', bang: '前髪', hem: 'すそ', acc: '飾り' };

export function guessRole(name) {
  const n = (name || '').toLowerCase();
  if (/(笑い目|にこ目|eye.*smile|smile.*eye)/.test(n)) return 'eyeSmileClose';
  if (/(hair.?pin|barrette|headwear|ヘアピン|髪どめ|髪留め)/.test(n)) return 'pin';
  if (/(eye.*close|close.*eye|目.*閉|閉じ目)/.test(n)) return 'eyeClose';
  if (/(mouth.*open|open.*mouth|口.*開|開き口)/.test(n)) return 'mouthOpen';
  if (/(まぶた|瞼|eyelid|lid)/.test(n)) return 'lidSkin';
  if (/(eyewhite|sclera|白目)/.test(n)) return 'eyeWhite';
  if (/(high.?light|catch.?light|ハイライト|瞳の光)/.test(n)) return 'eyeLight';
  if (/(iris|irides|pupil|瞳)/.test(n)) return 'iris';
  if (/(下まつ|lower.*lash|lash.*lower)/.test(n)) return 'lashLow';
  if (/(ふたえ|二重|eyelid.?fold|crease)/.test(n)) return 'lidFold';
  if (/(eyelash|lash|まつ|睫)/.test(n)) return 'lash';
  if (/(brow|眉)/.test(n)) return 'brow';
  if (/(mouth|口)/.test(n)) return 'mouth';
  if (/(earring|pierce|accessor|イヤリング|ピアス|飾り|リボン|ribbon)/.test(n)) return 'acc';
  if (/(front.*hair|前髪|bang)/.test(n)) return 'frontHair';
  if (/(side.*hair|横髪|もみあげ|サイド)/.test(n)) return 'sideHair';
  if (/(back.*hair|後ろ?髪|ロング)/.test(n)) return 'backHair';
  if (/(neck|首|デコルテ)/.test(n)) return 'neck';
  if (/(nose|鼻)/.test(n)) return 'nose';
  if (/(\bears?\b|耳)/.test(n)) return 'ear';
  if (/(face|skin|head|顔|肌)/.test(n)) return 'face';
  if (/(hem|skirt|裾|すそ|スカート|リブ)/.test(n)) return 'hem';
  if (/(hair|髪)/.test(n)) return 'sideHair';
  return 'body';
}

/* ---------- メッシュ ---------- */
export function meshSize(w, h) {
  return { cols: Math.max(4, Math.min(20, Math.round(w / 32))), rows: Math.max(4, Math.min(28, Math.round(h / 32))) };
}
/* 格子を 作る。透明な マスは 三角形を 作らない（描く 量を へらす） */
export function buildMesh(part, alpha) {
  const { cols, rows } = part.mesh;
  const n = (cols + 1) * (rows + 1);
  const rx = new Float32Array(n), ry = new Float32Array(n), uv = new Float32Array(n * 2);
  for (let r = 0, i = 0; r <= rows; r++) for (let c = 0; c <= cols; c++, i++) {
    rx[i] = part.x + part.w * c / cols; ry[i] = part.y + part.h * r / rows;
    uv[i * 2] = c / cols; uv[i * 2 + 1] = r / rows;
  }
  const idx = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (alpha && !cellHas(alpha, c / cols, r / rows, (c + 1) / cols, (r + 1) / rows)) continue;
    const a = r * (cols + 1) + c, b = a + 1, d = a + cols + 1, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  return { cols, rows, n, rx, ry, uv, idx: new Uint16Array(idx) };
}
function cellHas(al, u0, v0, u1, v1) {
  const { w, h, d } = al;
  const x0 = Math.max(0, Math.floor(u0 * w) - 1), x1 = Math.min(w - 1, Math.ceil(u1 * w) + 1);
  const y0 = Math.max(0, Math.floor(v0 * h) - 1), y1 = Math.min(h - 1, Math.ceil(v1 * h) + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (d[y * w + x] > 6) return true;
  return false;
}
/* 当たり判定と マス判定に 使う、小さく した 不透明度 */
export function alphaMap(canvas, maxSide = 96) {
  const s = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  const w = Math.max(1, Math.round(canvas.width * s)), h = Math.max(1, Math.round(canvas.height * s));
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(canvas, 0, 0, w, h);
  const px = g.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3];
  return { w, h, d };
}
/* 不透明な 所の 外わく（[x0,y0,x1,y1] 画像の 座標）。xr で 横の 範囲を しぼれる */
export function opaqueBox(canvas, xr) {
  const g = canvas.getContext('2d', { willReadFrequently: true });
  const W = canvas.width, H = canvas.height, d = g.getImageData(0, 0, W, H).data;
  const a = xr ? Math.max(0, Math.floor(xr[0])) : 0, b = xr ? Math.min(W, Math.ceil(xr[1])) : W;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = a; x < b; x++) if (d[(y * W + x) * 4 + 3] > 40) {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < 0 ? null : [x0, y0, x1, y1];
}

/* ---------- リグ（顔の中心・首・腰・目・口の 位置）を 絵から 見つける ---------- */
export function autoRig(proj, imgOf, keep) {
  const P = proj.parts, W = proj.w, H = proj.h;
  const box = ps => ps.length ? ps.reduce((b, p) => [Math.min(b[0], p.x), Math.min(b[1], p.y), Math.max(b[2], p.x + p.w), Math.max(b[3], p.y + p.h)], [1e9, 1e9, -1e9, -1e9]) : null;
  const by = r => P.filter(p => p.role === r);
  const fb = box(by('face')) || box(P.filter(p => ROLES[p.role] && ROLES[p.role].cat === 'eye')) || [W * 0.35, H * 0.08, W * 0.65, H * 0.3];
  const fw = fb[2] - fb[0], fh = fb[3] - fb[1];
  const rig = Object.assign({}, keep || {});
  const old = keep || {};
  if (!old.userFace) rig.face = { x: (fb[0] + fb[2]) / 2, y: fb[1] + fh * 0.5, r: Math.max(20, fw * 0.5) };
  if (!old.userNeck) rig.neck = { x: (fb[0] + fb[2]) / 2, y: fb[3] - fh * 0.04 };
  const bb = box(by('body')) || [0, 0, W, H];
  const top = Math.min(...P.map(p => p.y), fb[1]);
  if (!old.userHip) {
    const by0 = Math.max(bb[1], rig.neck.y);
    rig.hip = { x: (bb[0] + bb[2]) / 2, y: by0 + (bb[3] - by0) * 0.5 };
  }
  rig.top = top;
  /* 目: 白目（なければ まつ毛・瞳）の 不透明な 所を、顔の 中心で 左右に 分けて はかる */
  const fx = rig.face.x;
  if (old.userEyes && old.eyes) { rig.eyes = old.eyes; return mouthRig(rig, by, box, fx, fb, fw, fh, old); }
  const eyeSrc = by('eyeWhite').length ? by('eyeWhite') : by('lash').length ? by('lash') : by('iris');
  const eyes = {};
  for (const side of ['L', 'R']) {
    let b = null;
    for (const p of eyeSrc) {
      const im = imgOf(p); if (!im) continue;
      const xr = side === 'L' ? [0, fx - p.x] : [fx - p.x, p.w];
      if (xr[1] <= xr[0]) continue;
      const o = opaqueBox(im, xr); if (!o) continue;
      const q = [p.x + o[0], p.y + o[1], p.x + o[2], p.y + o[3]];
      b = b ? [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])] : q;
    }
    if (!b) {   // 目の パーツが ない: 顔の 大きさから おおよそ
      const cx = fx + (side === 'L' ? -1 : 1) * fw * 0.22, cy = fb[1] + fh * 0.55;
      b = [cx - fw * 0.13, cy - fh * 0.06, cx + fw * 0.13, cy + fh * 0.06];
    }
    eyes[side] = { x0: b[0], y0: b[1], x1: b[2], y1: b[3], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: b[2] - b[0], h: Math.max(4, b[3] - b[1]) };
  }
  /* まぶたの 線: まつ毛の 絵の まん中を 横に 13点 はかる（とじる ときは 白目も まつ毛も この線ごと 折りたたむ） */
  for (const side of ['L', 'R']) {
    const E = eyes[side], ps = by('lash').filter(p => side === 'L' ? p.x + p.w <= fx + 2 : p.x >= fx - 2);
    const im = ps.length === 1 && imgOf(ps[0]); if (!im) continue;
    const p = ps[0], d = im.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, im.width, im.height).data, lid = [];
    for (let k = 0; k <= 12; k++) {
      const X = Math.round(E.x0 + E.w * k / 12 - p.x); let m = 0, sum = 0;
      for (let x = Math.max(0, X - 1); x <= Math.min(im.width - 1, X + 1); x++) for (let y = 0; y < im.height; y++) {
        const o = (y * im.width + x) * 4, wy = p.y + y; if (wy < E.y0 - E.h * 0.14 || wy > E.cy + E.h * 0.1) continue;   // ふたえ・下まつ毛は のぞく
        const a = d[o + 3] * (d[o] + d[o + 1] + d[o + 2] < 240 ? 1 : 0); m += a; sum += a * wy;
      }
      lid.push(m > 200 ? sum / m : null);
    }
    if (lid.filter(v => v != null).length < 7) continue;
    for (let k = 0; k <= 12; k++) if (lid[k] == null) { let q = 1; while (lid[k - q] == null && lid[k + q] == null) q++; lid[k] = lid[k - q] != null ? lid[k - q] : lid[k + q]; }
    E.lid = lid;
  }
  rig.eyes = eyes;
  return mouthRig(rig, by, box, fx, fb, fw, fh, old);
}
function mouthRig(rig, by, box, fx, fb, fw, fh, old) {
  if (old.userMouth && old.mouth) { rig.mouth = old.mouth; return rig; }
  const mb = box(by('mouth').concat(by('mouthOpen')));
  rig.mouth = mb ? boxObj(mb) : boxObj([fx - fw * 0.075, fb[1] + fh * 0.78, fx + fw * 0.075, fb[1] + fh * 0.82]);
  return rig;
}
export function boxObj(b) {
  return { x0: b[0], y0: b[1], x1: b[2], y1: b[3], cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: Math.max(4, b[2] - b[0]), h: Math.max(3, b[3] - b[1]) };
}
export function rootOf(p) { return p.root || { x: p.x + p.w / 2, y: p.y }; }
export function followOf(p) { return p.follow || (ROLES[p.role] && ROLES[p.role].head ? 'head' : (ROLES[p.role] && ROLES[p.role].neck ? 'neck' : 'body')); }
export function swayOf(p) { return p.sway || (ROLES[p.role] && ROLES[p.role].sway) || 'none'; }
export function zOf(p) { return p.z != null ? p.z : (ROLES[p.role] ? ROLES[p.role].z : 0); }

/* ---------- つまみの 値 → 手直しの きき目 ---------- */
export function keyFactor(id, v) {
  const d = PDEF[id];
  if (v > d.def + 1e-6) return { k: 'max', f: (v - d.def) / (d.max - d.def) };
  if (v < d.def - 1e-6) return { k: 'min', f: (d.def - v) / (d.def - d.min) };
  return null;
}

/* ---------- ゆれもの（バネ） ---------- */
/* 束ごとの ふりこ。根元の ゆれた 分だけ おくれて、上 → まん中 → 毛先 へ つたわる。
   長い 束は ゆっくり、短い 束は 速く ゆれるので、となりと そろわない。 */
const SWK = {   // f: 長さ1 の ときの 速さ(Hz)  damp: 止まりやすさ  gain: おされやすさ  max: いちばん 曲がる 角度
  hair: { f: 0.95, damp: 0.27, gain: 0.62, max: 0.5, id: 'hairSway' },
  bang: { f: 1.35, damp: 0.34, gain: 0.55, max: 0.22, id: 'bangSway' },
  hem:  { f: 0.95, damp: 0.34, gain: 0.7, max: 0.24, id: 'hemSway' },
  acc:  { f: 1.5, damp: 0.09, gain: 1.5, max: 0.9, id: 'accSway' },
};
const _pt = { rx: new Float32Array(1), ry: new Float32Array(1), n: 1 }, _po = new Float32Array(2);
export class Physics {
  constructor() { this.reset(); }
  reset() { this.m = new Map(); this.t = 0; }
  /* いまの 姿勢で 根元が どこに 来たかを 見て、束ごとに 進める。S は deformPart と 同じ もの */
  step(dt, proj, S) {
    const V = S.V, R = proj.rig.face.r; this.t += dt;
    const S0 = Object.assign({}, S, { bend: null, wavePh: null }), keep = new Set();
    for (const p of proj.parts) {
      const sw = swayOf(p), K = SWK[sw]; if (!K) continue;
      keep.add(p.id);
      const root = rootOf(p), L = Math.max(10, p.y + p.h - root.y), len = Math.max(0.3, L / R);
      _pt.rx[0] = root.x; _pt.ry[0] = root.y;
      deformPart({ role: p.role, x: p.x, y: p.y, w: p.w, h: p.h, root: p.root, follow: p.follow, z: p.z, flat: p.flat, sway: 'none' }, _pt, proj, S0, _po);
      let q = this.m.get(p.id);
      if (!q) { q = { x: _po[0], y: _po[1], vx: 0, vy: 0, a: [0, 0, 0], v: [0, 0, 0], ph: (Math.sin((p.x + p.w / 2) * 0.031 + L * 0.017) * 43758.5) % 1 * 3 }; this.m.set(p.id, q); }
      const w0 = 2 * Math.PI * K.f / Math.sqrt(Math.max(0.35, len) / 1.6), vx = (_po[0] - q.x) / dt, vy = (_po[1] - q.y) / dt;
      const push = -(vx - q.vx) / (R * 1.1) * K.gain, lift = (vy - q.vy) / (R * 6) * K.gain;
      q.x = _po[0]; q.y = _po[1]; q.vx = vx; q.vy = vy;
      const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
      /* 体が かたむいても 毛先は 下を むこうとする */
      const g = (sw === 'hair' ? 0.09 : sw === 'acc' ? 0.16 : 0) * (V.bodyTilt * 0.7 + (sw === 'acc' ? V.neckTilt : 0));
      const wd = V.wind ? V.wind * (sw === 'bang' ? 0.035 : 0.085) * (1 + 0.9 * Math.sin((S.wavePh || 0) + q.ph)) : 0;
      const wT = w0 * 1.75;
      for (let i = 0; i < n; i++) {
        const A = q.a, B = q.v, tw = [w0, wT, wT], to = [g + wd, A[0], A[1]];
        for (let j = 0; j < 3; j++) {
          const ac = tw[j] * tw[j] * (to[j] - A[j]) - 2 * (j ? 0.3 : K.damp) * tw[j] * B[j] + (j ? 0 : push / n / h * 1 - lift * A[j] / n / h);
          B[j] += ac * h; A[j] += B[j] * h;
        }
      }
    }
    for (const k of [...this.m.keys()]) if (!keep.has(k)) this.m.delete(k);
  }
  /* 描くときの 曲がり: 根元からの 距離 0〜1 を 16に 分けた 背骨 */
  bends(proj, V) {
    const out = new Map();
    for (const p of proj.parts) {
      const q = this.m.get(p.id), sw = swayOf(p), K = SWK[sw]; if (!q || !K) continue;
      const amt = V[K.id] / PDEF[K.id].def * (p.swayAmt != null ? p.swayAmt : 1) * (sw === 'hair' ? Math.max(0.55, Math.min(1, (p.y + p.h - rootOf(p).y) / Math.max(1, p.w) * 0.68)) : 1), lag = 0.4 + 1.2 * V.tipLag, soft = a => K.max * Math.tanh(a / K.max);
      const a1 = soft(q.a[0] * amt), a2 = soft((q.a[0] + (q.a[1] - q.a[0]) * lag) * amt), a3 = soft((q.a[0] + (q.a[2] - q.a[0]) * lag) * amt);
      if (Math.abs(a1) + Math.abs(a2) + Math.abs(a3) < 1e-5) continue;
      const th = new Float32Array(17), X = new Float32Array(17), Y = new Float32Array(17);
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        if (sw === 'acc') th[i] = a1;
        else {                                     // 0 → a1 → a2 → a3 を なめらかに
          const f = t * 3, k = Math.min(2, Math.floor(f)), u = f - k, s = u * u * (3 - 2 * u), pts = [0, a1, a2, a3];
          th[i] = pts[k] + (pts[k + 1] - pts[k]) * s;
        }
        if (i) { const m = (th[i] + th[i - 1]) / 2; X[i] = X[i - 1] - Math.sin(m) / 16; Y[i] = Y[i - 1] + Math.cos(m) / 16; }
      }
      out.set(p.id, { th, X, Y });
    }
    return out;
  }
}

/* ---------- 頂点を 曲げる ---------- */
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
/* S = { V:つまみの値, blink:0〜1, breathPh:0〜1, ang:ゆれの角度 } */
export function deformPart(part, mesh, proj, S, out) {
  const { rx, ry, n } = mesh, rig = proj.rig, V = S.V;
  const F = rig.face, N = rig.neck, Hp = rig.hip, R = F.r;
  const role = part.role, follow = followOf(part), sway = swayOf(part), z0 = zOf(part);
  const flat = part.flat != null ? part.flat : !!(ROLES[role] && ROLES[role].flat);
  /* 髪どめは 形を かえず、まん中の 奥ゆきで まるごと 動かす */
  const rigid = !!(ROLES[role] && ROLES[role].rigid);
  const domeAt = (u, v) => 0.92 * Math.exp(-0.62 * (u * u + v * v * 0.7));   // 顔の まるみ（ふちで 急に おれない）
  const sMid = domeAt((part.x + part.w / 2 - F.x) / R, (part.y + part.h / 2 - F.y) / R);
  const kf = part.kf || {};
  const base = kf.base;
  /* 手直しの 形（つまみごと） */
  const acts = [];
  for (const id in kf) {
    if (id === 'base') continue;
    const kv = keyFactor(id, V[id]); if (!kv) continue;
    const arr = kf[id][kv.k]; if (arr) acts.push([arr, kv.f]);
  }
  /* 目 */
  const open = { L: clamp01(V.eyeL) * (1 - S.blink), R: clamp01(V.eyeR) * (1 - S.blink) };
  const smile = clamp01(V.eyeSmile);
  const M = rig.mouth;
  /* 頭 */
  const yaw = V.headX * 0.5, pitch = V.headY * 0.32, roll = -V.neckTilt * 0.2;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  /* 体 */
  const tilt = -V.bodyTilt * 0.13;
  const top = Math.min(rig.top != null ? rig.top : F.y - R, F.y - R);
  const span = Math.max(10, Hp.y - top);
  const bre = V.breath * (0.5 - 0.5 * Math.cos(2 * Math.PI * S.breathPh));
  const root = rootOf(part), L = Math.max(10, part.y + part.h - root.y);
  const bend = S.bend && S.bend.get(part.id), turn = V.bodyTurn || 0, hold = part.hold || 0;

  for (let i = 0; i < n; i++) {
    const x0 = rx[i], y0 = ry[i];
    let x = x0, y = y0;
    if (base) { x += base[i * 2]; y += base[i * 2 + 1]; }
    for (const [arr, f] of acts) { x += arr[i * 2] * f; y += arr[i * 2 + 1] * f; }
    const side = x0 < F.x ? 'L' : 'R';

    /* --- 役わりの 動き --- */
    if (S.hasIris && S.eyeDiff && rig.eyes[side].lid && (role === 'eyeWhite' || role === 'iris' || role === 'eyeLight' || role === 'lash' || role === 'lashLow' || role === 'lidFold')) {
      /* まぶたの 線 U が、とじた 線 C まで おりる。瞳は 形を かえず 白目で 切りぬく */
      const E = rig.eyes[side], lid = E.lid, k = open[side] * (1 - smile), sh = 1 - k;
      const nx = Math.max(-1, Math.min(1, (x0 - E.cx) / (E.w * 0.5))), bell = 1 - nx * nx;
      const f = (nx + 1) * 6, i0 = Math.min(11, Math.floor(f)), U = lid[i0] + (lid[i0 + 1] - lid[i0]) * (f - i0);
      const C = E.y0 + E.h * (0.66 + (0.1 * (1 - smile) - 0.2 * smile) * bell), dU = (C - U) * sh;
      if (role === 'iris' || role === 'eyeLight') {
        const g = role === 'iris' ? 0.085 : 0.05;               // 光は うつりこみ なので 小さく 動く
        x += V.gazeX * E.w * g; y += V.gazeY * E.h * g * (V.gazeY > 0 ? 0.45 : 1);
      } else if (role === 'eyeWhite') {
        const t = Math.max(0, (y0 - U) / Math.max(1, E.y1 - U)); y += dU * Math.max(0, 1 - t);
      } else if (role === 'lash') {                              // 急な ところは 太さを ととのえながら ねかせる
        const sl = (lid[i0 + 1] - lid[i0]) / (E.w / 12), inn = Math.abs(x0 - E.cx) <= E.w * 0.5 ? 1 : 0;
        const th = 1 - sh * inn * (1 - 1 / Math.sqrt(1 + sl * sl));
        y = U + dU + (y - U) * th;
      }
      else if (role === 'lidFold') y += sh * E.h * 0.17;             // ふたえの 線は すこしだけ おりる
    } else if (role === 'eyeLight') {
      const E = rig.eyes[side]; x += V.gazeX * E.w * 0.05; y += V.gazeY * E.h * 0.05;
    } else if (role === 'eyeWhite' || role === 'iris' || role === 'lash' || role === 'lidSkin') {
      const E = rig.eyes[side], o = open[side];
      const k = Math.max(0.03, o * (1 - (S.eyeDiff ? 0.62 : 0.72) * smile));
      const line = E.y0 + E.h * (0.66 - 0.2 * smile);          // とじる 線
      const nx = (x0 - E.cx) / (E.w * 0.5), bell = Math.max(0, 1 - nx * nx);
      if (role === 'iris') { const g = S.hasIris ? 0.085 : 0.16; x += V.gazeX * E.w * g; y += V.gazeY * E.h * g; }
      if (S.hasIris && role === 'iris') {
        y += (1 - k) * E.h * 0.06;                              // 瞳は つぶさず、白目の 形で 切りぬく
      } else if (S.hasIris && role === 'eyeWhite') {
        y = y < line ? line + (y - line) * k : line + (y - line) * (0.7 + 0.3 * k);   // 上まぶたが おりる
      } else if (role === 'eyeWhite' || role === 'iris') {
        y = line + (y - line) * k + (1 - k) * E.h * 0.1 * bell * (1 - smile) - smile * (1 - k) * E.h * 0.12 * bell;
      } else if (role === 'lash') {
        if (y0 < E.cy + E.h * 0.15) {   // 上まつ毛: 線まで おりる
          const dy = (line - E.y0) * (1 - k);
          y += dy * (0.75 + 0.25 * bell) - smile * (1 - k) * E.h * 0.15 * bell;
          y = line + (y - line) * (0.55 + 0.45 * k) ;
        } else {                         // 下まつ毛: 笑うと 少し 上がる
          y -= smile * E.h * 0.22 * bell;
        }
      } else {                           // まぶたの 肌: 板ごと すべり おりる
        y += (line - E.y0 + E.h * 0.08) * (1 - k);
      }
    } else if (role === 'eyeClose' || role === 'eyeSmileClose') {
      /* 差分の 閉じ目は 描く／描かないの 切りかえだけ（render 側） */
    } else if (role === 'brow') {
      const E = rig.eyes[side];
      y -= V.brow * E.h * 0.45 - smile * E.h * 0.08;
    } else if (role === 'mouth' || role === 'mouthOpen') {
      const amp = R * 0.06, nx = (x0 - M.cx) / Math.max(4, M.w * 0.5);
      const o = clamp01(V.mouthOpen);
      if (role === 'mouth' && y0 > M.y0) y = M.y0 + (y - M.y0) * (1 + o * 2.2);
      if (role === 'mouthOpen') y = M.y0 + (y - M.y0) * (0.3 + 0.75 * o);
      y -= V.mouthForm * amp * Math.min(1, nx * nx) - V.mouthForm * amp * 0.25;
      x = M.cx + (x - M.cx) * (1 + V.mouthForm * 0.1 - o * 0.06);
    }
    /* --- ゆれもの: 背骨の 曲がりに そって、根元から 先へ --- */
    if (bend) {
      const t = clamp01((y0 - root.y) / L), f = t * 16, k = Math.min(15, Math.floor(f)), u = f - k;
      const a = bend.th[k] + (bend.th[k + 1] - bend.th[k]) * u, c = Math.cos(a), sn = Math.sin(a);
      const dx = x - root.x, dy = y - root.y - t * L;                 // 背骨からの ずれ
      const wide = Math.min(1, L / Math.max(1, part.w) * 0.6);        // 横に ひろい 絵は ねじらない
      const q = clamp01((t - 0.12) / 0.68), w = 1 - hold * q * q * (3 - 2 * q);   // 先を とめる: 床に ついた 髪など
      x += (root.x + (bend.X[k] + (bend.X[k + 1] - bend.X[k]) * u) * L + dx * (1 + (c - 1) * wide) - dy * sn - x) * w;
      y += (root.y + (bend.Y[k] + (bend.Y[k + 1] - bend.Y[k]) * u) * L + dx * sn * wide + dy * c - y) * w;
    }

    /* 風: 根元から 先へ 波が つたわる */
    if (V.wind > 0 && (sway === 'hair' || sway === 'bang') && S.wavePh != null) {
      const t = clamp01((y0 - root.y) / L);
      x += V.wind * (sway === 'hair' ? 26 : 9) * (R / 135) * (part.swayAmt != null ? part.swayAmt : 1) * Math.pow(t, 1.6) * (1 - hold * t) * Math.sin(S.wavePh - t * 3.2 + (x0 - F.x) / R * 0.55);
    }

    /* --- 頭 --- */
    if (follow === 'head') {
      const wH = y0 <= N.y ? 1 : clamp01(1 - (y0 - N.y) / (R * 1.7));
      if (wH > 0) {
        const u = (x - F.x) / R, v = (y - F.y) / R;
        /* 後ろ髪は 球の 表面に のらない（頭の うしろの 板） */
        const s = flat ? 0 : rigid ? sMid : domeAt(u, v);
        const z = s * 0.85 + z0;
        /* 横に 回す → たてに 回す */
        const u1 = u * cy + z * sy, z1 = -u * sy + z * cy;
        const v1 = v * cp - z1 * sp;
        let hx = F.x + R * u1, hy = F.y + R * v1;
        /* 首の かたむき（首の つけ根を 中心に） */
        const dx = hx - N.x, dy = hy - N.y;
        hx = N.x + dx * cr - dy * sr; hy = N.y + dx * sr + dy * cr;
        x += (hx - x) * wH; y += (hy - y) * wH;
      }
    } else if (follow === 'neck') {
      const wN = clamp01((N.y + R * 0.5 - y0) / (R * 0.9));
      if (wN > 0) {
        x += V.headX * R * 0.07 * wN;
        const dx = x - N.x, dy = y - N.y, a = roll * 0.5 * wN, c = Math.cos(a), s = Math.sin(a);
        x = N.x + dx * c - dy * s; y = N.y + dx * s + dy * c;
      }
    }
    /* 体の ひねり: 胸の あたりを 筒と みなして、まん中ほど 横へ すべらせる */
    if (turn && follow !== 'none' && y0 < Hp.y) {
      const wB = clamp01((Hp.y - y0) / span), hw = R * 1.5, u = Math.max(-1, Math.min(1, (x0 - N.x) / hw));
      x += turn * R * 0.16 * Math.sin(Math.min(1, wB * 1.7) * Math.PI / 2) * (follow === 'body' ? 1 - 0.75 * u * u : 0.6);
      y += turn * R * 0.05 * u * Math.min(1, wB * 1.7) * (follow === 'body' ? 1 : 0.3);
    }
    /* --- 体: 腰より 上を 曲げる --- */
    if (follow !== 'none' && y0 < Hp.y) {
      const wB = clamp01((Hp.y - y0) / span);
      y = Hp.y - (Hp.y - y) * (1 + V.stretch * 0.05 * Math.min(1, wB * 2) + bre * 0.012 * wB);
      x = Hp.x + (x - Hp.x) * (1 + bre * 0.004 * wB);
      const a = tilt * Math.pow(wB, 0.85);
      if (a) { const dx = x - Hp.x, dy = y - Hp.y, c = Math.cos(a), s = Math.sin(a); x = Hp.x + dx * c - dy * s; y = Hp.y + dx * s + dy * c; }
    }
    out[i * 2] = x; out[i * 2 + 1] = y;
  }
  return out;
}

/* ---------- まばたき（時間で 決まる。書き出しでも 同じに なる） ---------- */
export function blinkAt(t, period) {
  /* period 秒ごとに ずらしながら まばたく。たまに 2回 */
  const L = period || 3.2;
  const k = Math.floor(t / L), local = t - k * L;
  const r = (Math.sin(k * 91.7 + 3.1) * 43758.5) % 1, jit = Math.abs(r) * L * 0.35;
  /* とじる 0.1秒・とじた まま 0.05秒・ひらく 0.15秒 */
  const s3 = u => u * u * (3 - 2 * u);
  const shape = q => q < 0 || q > 0.3 ? 0 : q < 0.1 ? s3(q / 0.1) : q < 0.15 ? 1 : 1 - s3((q - 0.15) / 0.15);
  let b = shape(local - jit);
  if (Math.abs(r) > 0.72) b = Math.max(b, shape(local - jit - 0.38));
  return b;
}

/* ---------- 時間軸 ---------- */
export function evalTrack(keys, t, ease, dur, loop) {
  if (!keys || !keys.length) return null;
  if (keys.length === 1) return keys[0].v;
  if (t <= keys[0].t && !loop) return keys[0].v;
  const last = keys[keys.length - 1];
  if (t >= last.t && !loop) return last.v;
  let a, b, span, u;
  if (t < keys[0].t || t >= last.t) {          // ループ: 最後 → 最初へ つなぐ
    a = last; b = keys[0];
    span = (dur - last.t) + keys[0].t;
    u = span > 0 ? ((t >= last.t ? t - last.t : t + dur - last.t) / span) : 0;
  } else {
    let i = 0; while (i < keys.length - 2 && keys[i + 1].t <= t) i++;
    a = keys[i]; b = keys[i + 1]; span = b.t - a.t; u = span > 0 ? (t - a.t) / span : 0;
  }
  if (ease === 'step') return a.v;
  if (ease === 'linear') return a.v + (b.v - a.v) * u;
  /* なめらか: 途中の キーで 止まらずに 通りぬける（山・谷と、同じ 値が つづく 所は 止まる） */
  const n = keys.length, ia = keys.indexOf(a), ib = keys.indexOf(b);
  const slope = i => {
    const p = i > 0 ? keys[i - 1] : loop ? keys[n - 1] : null, q = i < n - 1 ? keys[i + 1] : loop ? keys[0] : null, c = keys[i];
    if (!p || !q) return 0;
    const h0 = i > 0 ? c.t - p.t : c.t + dur - p.t, h1 = i < n - 1 ? q.t - c.t : q.t + dur - c.t;
    if (h0 <= 1e-6 || h1 <= 1e-6) return 0;
    const d0 = (c.v - p.v) / h0, d1 = (q.v - c.v) / h1;
    if (d0 * d1 <= 0) return 0;
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / d0 + w2 / d1);
  };
  const u2 = u * u, u3 = u2 * u;
  return a.v * (2 * u3 - 3 * u2 + 1) + slope(ia) * span * (u3 - 2 * u2 + u) + b.v * (3 * u2 - 2 * u3) + slope(ib) * span * (u3 - u2);
}
