/* 絵の 上で 直に いじる ときの 手すけ（Lyrica を まねた ところ）。
   ・つまんで 動かす とき、まん中・はし・ほかの 絵の はしに すいつく。すいついた 線を 出す
   ・動かして いる あいだ、位置・大きさ・角度の 数字を 指の そばに 出す */
import { cornersOf, isFolder } from '../engine/layer.js?v=443';
import { frameAsset } from '../state.js?v=443';

export function quadOfLayer(l, pose){
  if(!l || !pose || isFolder(l)) return null;
  const a = frameAsset(l, pose.v.frame);
  if(!a) return null;
  return pose.quad || cornersOf(l, pose.m, a);
}
export function boxOf(q){
  if(!q) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for(const p of q){ x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
}

/** すいつく 先。作品の はし・まん中と、ほかの 見えて いる 絵の はし・まん中 */
export function snapTargets(project, poses, skipIds){
  const W = project.w, H = project.h;
  const xs = [0, W / 2, W], ys = [0, H / 2, H];
  for(const l of project.layers){
    if(skipIds.has(l.id) || !l.visible) continue;
    const p = poses[l.id]; if(!p || p.vis === false) continue;
    const b = boxOf(quadOfLayer(l, p)); if(!b) continue;
    /* 画面いっぱいの 背景は はしが 作品と おなじ なので 足さない */
    if(b.x1 - b.x0 >= W * 0.98 && b.y1 - b.y0 >= H * 0.98) continue;
    xs.push(b.x0, b.cx, b.x1); ys.push(b.y0, b.cy, b.y1);
  }
  return { xs, ys };
}

/** box を (dx,dy) ずらした とき、近くの 線に すいつく ぶんを 足して かえす */
export function snapMove(box, dx, dy, T, th){
  const best = (vals, cands) => {
    let b = null;
    for(const v of vals) for(const c of cands){
      const d = c - v;
      if(Math.abs(d) < th && (!b || Math.abs(d) < Math.abs(b.d))) b = { d, at: c };
    }
    return b;
  };
  const bx = best([box.x0 + dx, box.cx + dx, box.x1 + dx], T.xs);
  const by = best([box.y0 + dy, box.cy + dy, box.y1 + dy], T.ys);
  return {
    dx: dx + (bx ? bx.d : 0), dy: dy + (by ? by.d : 0),
    gx: bx ? bx.at : null, gy: by ? by.at : null
  };
}

/** すいついた 線 */
export function drawGuides(ctx, view, project, g){
  if(!g || (g.gx == null && g.gy == null)) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = ctx.canvas.width / Math.max(1, ctx.canvas.clientWidth || ctx.canvas.width);
  ctx.lineWidth = 1.5 * dpr;
  ctx.strokeStyle = '#E8508A';
  ctx.setLineDash([6 * dpr, 4 * dpr]);
  ctx.beginPath();
  if(g.gx != null){
    const x = g.gx * view.z + view.x;
    ctx.moveTo(x, view.y - 20 * dpr); ctx.lineTo(x, view.y + project.h * view.z + 20 * dpr);
  }
  if(g.gy != null){
    const y = g.gy * view.z + view.y;
    ctx.moveTo(view.x - 20 * dpr, y); ctx.lineTo(view.x + project.w * view.z + 20 * dpr, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** 指の そばに 出す 数字（p は キャンバスの ドット） */
export function drawReadout(ctx, text, p){
  if(!text || !p) return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = ctx.canvas.width / Math.max(1, ctx.canvas.clientWidth || ctx.canvas.width);
  ctx.font = `800 ${13 * dpr}px Unbounded, 'Zen Maru Gothic', sans-serif`;
  const w = ctx.measureText(text).width + 20 * dpr, h = 28 * dpr;
  /* 指の 右上。はみ出す ときは 内がわへ */
  let x = p.x + 26 * dpr, y = p.y - 26 * dpr - h;
  x = Math.min(Math.max(4 * dpr, x), ctx.canvas.width - w - 4 * dpr);
  y = Math.max(4 * dpr, y);
  ctx.fillStyle = '#1E1C14';
  ctx.beginPath();
  if(ctx.roundRect) ctx.roundRect(x, y, w, h, h / 2); else ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.fillStyle = '#E1DD60';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 10 * dpr, y + h / 2 + dpr);
  ctx.restore();
}

/* ---------- 📐 ガイド（書き出しには 出ない）----------
   ショート動画は 上と下と 右に アプリの ボタンや 字が かぶる。
   その あたりを うすく ぬって、字を 置いて よい ところを 見せる。
   数字は 各アプリの よく 言われる 目安（ぴったりでは ない）。 */
export const GUIDES = [
  ['none',   'なし'],
  ['thirds', '三分割'],
  ['tiktok', 'TikTok'],
  ['shorts', 'YouTube ショート'],
  ['reels',  'インスタ リール'],
  ['title',  'テレビ・YouTube（タイトルセーフ）']
];
/* 上・右・下・左 の かくれる わりあい */
const SAFE = {
  tiktok: [0.08, 0.13, 0.20, 0.05],
  shorts: [0.07, 0.12, 0.20, 0.04],
  reels:  [0.11, 0.11, 0.22, 0.06],
  title:  [0.10, 0.10, 0.10, 0.10]
};
export function drawSafe(ctx, view, project, mode){
  if(!mode || mode === 'none') return;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const dpr = ctx.canvas.width / Math.max(1, ctx.canvas.clientWidth || ctx.canvas.width);
  const X = v => view.x + v * view.z, Y = v => view.y + v * view.z;
  const W = project.w, H = project.h;
  ctx.lineWidth = 1 * dpr;
  if(mode === 'thirds'){
    ctx.strokeStyle = 'rgba(30,28,20,.55)';
    ctx.setLineDash([]);
    ctx.beginPath();
    for(const k of [1 / 3, 2 / 3]){
      ctx.moveTo(X(W * k), Y(0)); ctx.lineTo(X(W * k), Y(H));
      ctx.moveTo(X(0), Y(H * k)); ctx.lineTo(X(W), Y(H * k));
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(232,80,138,.8)';
    const c = 10 * dpr;
    ctx.beginPath();
    ctx.moveTo(X(W / 2) - c, Y(H / 2)); ctx.lineTo(X(W / 2) + c, Y(H / 2));
    ctx.moveTo(X(W / 2), Y(H / 2) - c); ctx.lineTo(X(W / 2), Y(H / 2) + c);
    ctx.stroke();
  } else if(SAFE[mode]){
    const [t, r, b, l] = SAFE[mode];
    const x0 = W * l, x1 = W * (1 - r), y0 = H * t, y1 = H * (1 - b);
    ctx.fillStyle = 'rgba(232,80,138,.16)';
    ctx.beginPath();
    ctx.rect(X(0), Y(0), W * view.z, H * view.z);
    ctx.rect(X(x0), Y(y1), (x1 - x0) * view.z, (y0 - y1) * view.z);   // 内がわを くりぬく
    ctx.fill('evenodd');
    ctx.strokeStyle = '#E8508A';
    ctx.setLineDash([6 * dpr, 4 * dpr]);
    ctx.lineWidth = 1.5 * dpr;
    ctx.strokeRect(X(x0), Y(y0), (x1 - x0) * view.z, (y1 - y0) * view.z);
    const name = (GUIDES.find(g => g[0] === mode) || [, ''])[1];
    ctx.setLineDash([]);
    ctx.font = `700 ${11 * dpr}px 'Zen Maru Gothic', sans-serif`;
    ctx.fillStyle = '#E8508A';
    ctx.textBaseline = 'top';
    ctx.fillText(name + ' の 目安', X(x0) + 6 * dpr, Y(y0) + 6 * dpr);
  }
  ctx.restore();
}
