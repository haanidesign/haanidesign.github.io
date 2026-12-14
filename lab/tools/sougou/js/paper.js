/* 🖼 紙の 仕上げ（総合工房から もってきた もの）
   画面ぜんたいの 上に 紙の きめを のせる。きめは 1回だけ 作って とっておく
   （毎コマ 同じ ＝ ちらつかない）。S.master.paper = { kind, blend, amount } */

export const PAPER_KINDS = ['なし', '画用紙', '和紙', '水彩'];
export const PAPER_BLENDS = ['乗算', 'オーバーレイ', 'ソフトライト', 'スクリーン', 'ふつう'];
const PAPER_BLEND = { '乗算': 'multiply', 'オーバーレイ': 'overlay', 'ソフトライト': 'soft-light',
                      'スクリーン': 'screen', 'ふつう': 'source-over' };
const tex = {};

function tileNoise(size, cells, R) {
  const lat = new Float32Array(cells * cells);
  for (let i = 0; i < lat.length; i++) lat[i] = R();
  const out = new Float32Array(size * size);
  const sm = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = y / size * cells, j0 = Math.floor(fy), ty = sm(fy - j0);
    const ja = j0 % cells, jb = (j0 + 1) % cells;
    for (let x = 0; x < size; x++) {
      const fx = x / size * cells, i0 = Math.floor(fx), tx = sm(fx - i0);
      const ia = i0 % cells, ib = (i0 + 1) % cells;
      const a = lat[ia + ja * cells], b = lat[ib + ja * cells];
      const c = lat[ia + jb * cells], d = lat[ib + jb * cells];
      out[x + y * size] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
    }
  }
  return out;
}

function height(kind) {
  const size = 512;
  let s = (kind === '和紙' ? 77 : kind === '水彩' ? 31 : 13);
  const R = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
  const oct = kind === '和紙' ? [[4, 0.22], [16, 0.12], [64, 0.05]]
            : kind === '水彩' ? [[3, 0.14], [7, 0.09], [20, 0.05]]
            :                   [[32, 0.10], [96, 0.16], [256, 0.10]];
  const grainA = kind === '画用紙' ? 0.22 : kind === '水彩' ? 0.12 : 0.06;
  const h = new Float32Array(size * size).fill(0.5);
  for (const [cells, amp] of oct) {
    const n = tileNoise(size, cells, R);
    for (let i = 0; i < h.length; i++) h[i] += (n[i] - 0.5) * amp * 2;
  }
  for (let i = 0; i < h.length; i++) h[i] += (R() - 0.5) * grainA;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const id = g.createImageData(size, size);
  for (let i = 0; i < h.length; i++) {
    const v = Math.max(0, Math.min(255, Math.round(h[i] * 255)));
    id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255;
  }
  g.putImageData(id, 0, 0);
  if (kind === '和紙') {
    for (let i = 0; i < 500; i++) {
      const x = R() * size, y = R() * size, len = 10 + R() * 70, a = R() * Math.PI * 2;
      g.strokeStyle = R() < 0.7 ? 'rgba(255,255,255,.45)' : 'rgba(0,0,0,.18)';
      g.lineWidth = 0.4 + R() * 0.9;
      for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
        g.beginPath();
        g.moveTo(x + dx, y + dy);
        g.quadraticCurveTo(x + dx + Math.cos(a + 0.6) * len * 0.5, y + dy + Math.sin(a + 0.6) * len * 0.5,
                           x + dx + Math.cos(a) * len, y + dy + Math.sin(a) * len);
        g.stroke();
      }
    }
  }
  return c;
}

const TINT = { '和紙': [247, 241, 227] };
function texture(kind, blend) {
  const key = kind + '/' + blend;
  if (tex[key]) return tex[key];
  const hk = kind + '/h';
  const hc = tex[hk] || (tex[hk] = height(kind));
  const size = hc.width;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.drawImage(hc, 0, 0);
  const id = g.getImageData(0, 0, size, size), d = id.data;
  const t = TINT[kind] || [255, 255, 255];
  for (let i = 0; i < d.length; i += 4) {
    const h = d[i] / 255;
    let r, gg, b, a = 255;
    if (blend === 'overlay' || blend === 'soft-light') {
      r = gg = b = 128 + (h - 0.5) * 2 * 90;
    } else if (blend === 'screen') {
      r = gg = b = Math.max(0, h - 0.35) * 255 * 0.9;
    } else {
      const v = 255 - Math.max(0, 0.58 - h) * 150;
      r = v * t[0] / 255; gg = v * t[1] / 255; b = v * t[2] / 255;
      if (blend === 'source-over') a = Math.round(Math.abs(h - 0.5) * 2 * 255 * 0.8 + 30);
    }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a;
  }
  g.putImageData(id, 0, 0);
  return tex[key] = c;
}

let wcBuf = null;
/** g … 画面の 絵。W,H … 作品の 大きさ（g は いま 作品の ものさしで 描ける 向き） */
export function paperOver(g, pf, W, H) {
  if (!pf || !pf.kind || pf.kind === 'なし') return;
  const amt = Math.max(0, Math.min(1, pf.amount == null ? 0.7 : pf.amount));
  if (amt <= 0) return;
  const cv = g.canvas;
  const k = cv.width / W;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (pf.kind === '水彩') {
    if (!wcBuf) wcBuf = document.createElement('canvas');
    if (wcBuf.width !== cv.width || wcBuf.height !== cv.height) { wcBuf.width = cv.width; wcBuf.height = cv.height; }
    const b = wcBuf.getContext('2d');
    b.clearRect(0, 0, cv.width, cv.height);
    b.drawImage(cv, 0, 0);
    g.globalAlpha = 0.55 * amt;
    g.filter = 'blur(' + Math.max(0.5, 1.4 * k) + 'px) saturate(1.15) brightness(1.04)';
    g.drawImage(wcBuf, 0, 0);
    g.filter = 'none';
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = 0.28 * amt;
    g.filter = 'blur(' + (3 * k) + 'px)';
    g.drawImage(wcBuf, 2 * k, 2 * k);
    g.filter = 'none';
  }
  const blend = PAPER_BLEND[pf.blend] || 'multiply';
  const pat = g.createPattern(texture(pf.kind, blend), 'repeat');
  const ts = (pf.kind === '和紙' ? 1.4 : 1) * Math.max(W, H) / 1080;
  if (pat && pat.setTransform) pat.setTransform(new DOMMatrix([k * ts, 0, 0, k * ts, 0, 0]));
  g.globalCompositeOperation = blend;
  g.globalAlpha = amt;
  g.fillStyle = pat;
  g.fillRect(0, 0, cv.width, cv.height);
  g.restore();
}
