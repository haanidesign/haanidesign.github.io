/* 絵の 上で 直に いじる ときの 手すけ（Lyrica を まねた ところ）。
   ・つまんで 動かす とき、まん中・はし・ほかの 絵の はしに すいつく。すいついた 線を 出す
   ・動かして いる あいだ、位置・大きさ・角度の 数字を 指の そばに 出す */
import { cornersOf, isFolder } from '../engine/layer.js?v=441';
import { frameAsset } from '../state.js?v=441';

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
