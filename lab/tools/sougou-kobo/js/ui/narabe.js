/* 📐 ならべる。☑ で えらんだ 絵を まとめて ならべる・時間を ずらす。
   X で MV を 作って いる 人たちが 「べんり」と 言って いた もの を まねた：
   ・規則的に ならべる（一列・格子・円）… クレジットや リリックの 配置に
   ・出る 時こくを 順に ずらす（拍ごと）… 1つずつ ぽん ぽん と 出す
   ・長さを そろえる（AE の MatchLayerDuration の かわり） */
import { S, edit, onChange } from '../state.js?v=444';
import { computeAll, isDescendant, keepChildren } from '../engine/layer.js?v=444';
import { shiftTrack } from '../engine/anim.js?v=444';
import { M } from '../engine/math.js?v=444';
import { quadOfLayer, boxOf } from './stagehelp.js?v=444';
import { slider, button, btnRow, heading } from './sheet.js?v=444';

/** ☑ の うち、ほかの ☑ の 子は のぞく（親と いっしょに 動く ので） */
function pickedLayers(){
  const ids = S.pick.filter(id => S.proj.layers.some(l => l.id === id));
  const top = ids.filter(id => !ids.some(o => o !== id && isDescendant(S.proj, id, o)));
  return top.map(id => S.proj.layers.find(l => l.id === id));
}

/* ---------- 位置 ---------- */
function boxes(ls){
  const poses = computeAll(S.proj, S.time);
  return ls.map(l => ({ l, pose: poses[l.id], b: boxOf(quadOfLayer(l, poses[l.id])) })).filter(o => o.b);
}
/** 作品の 上で (dx,dy) ずらす。親が いれば 親の 向きに なおす。動き（キー）ごと ずらす */
function moveBy(o, dx, dy, poses){
  const l = o.l;
  if(Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
  let d = { x: dx, y: dy };
  const pm = l.parent && poses[l.parent] ? poses[l.parent].m : null;
  if(pm) d = M.dir(M.inv(pm), dx, dy);
  keepChildren(S.proj, l, S.time, () => {
    l.x += d.x; l.y += d.y;
    shiftTrack(l, 'x', d.x); shiftTrack(l, 'y', d.y);
  });
}
function place(label, fn){
  const ls = pickedLayers();
  const bs = boxes(ls);
  if(bs.length < 2) return false;
  const poses = computeAll(S.proj, S.time);
  const to = fn(bs, S.proj.w, S.proj.h);     // [{x,y}] まん中の いき先
  edit(label, () => bs.forEach((o, i) => { if(to[i]) moveBy(o, to[i].x - o.b.cx, to[i].y - o.b.cy, poses); }));
  onChange();
  return true;
}
const even = (a, b, n, i) => n <= 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1);

export const LAYOUTS = {
  row:  (bs, W, H) => { const y = bs.reduce((s, o) => s + o.b.cy, 0) / bs.length;
                        return bs.map((o, i) => ({ x: even(W * 0.15, W * 0.85, bs.length, i), y })); },
  col:  (bs, W, H) => { const x = bs.reduce((s, o) => s + o.b.cx, 0) / bs.length;
                        return bs.map((o, i) => ({ x, y: even(H * 0.15, H * 0.85, bs.length, i) })); },
  grid: (bs, W, H) => { const n = bs.length, c = Math.ceil(Math.sqrt(n * W / H)), r = Math.ceil(n / c);
                        return bs.map((o, i) => ({ x: W * (i % c + 0.5) / c, y: H * (Math.floor(i / c) + 0.5) / r })); },
  ring: (bs, W, H) => { const R = Math.min(W, H) * 0.32;
                        return bs.map((o, i) => { const a = -Math.PI / 2 + Math.PI * 2 * i / bs.length;
                          return { x: W / 2 + Math.cos(a) * R, y: H / 2 + Math.sin(a) * R }; }); },
  /* いまの はしと はしは そのまま、あいだを 同じ 間に */
  spreadX: (bs) => { const s = bs.slice().sort((a, b) => a.b.cx - b.b.cx);
                     const a = s[0].b.cx, z = s[s.length - 1].b.cx;
                     return bs.map(o => ({ x: even(a, z, s.length, s.indexOf(o)), y: o.b.cy })); },
  spreadY: (bs) => { const s = bs.slice().sort((a, b) => a.b.cy - b.b.cy);
                     const a = s[0].b.cy, z = s[s.length - 1].b.cy;
                     return bs.map(o => ({ x: o.b.cx, y: even(a, z, s.length, s.indexOf(o)) })); },
  midX: (bs, W) => bs.map(o => ({ x: W / 2, y: o.b.cy })),
  midY: (bs, W, H) => bs.map(o => ({ x: o.b.cx, y: H / 2 }))
};

/* ---------- 時間 ---------- */
function family(l){
  const a = [l];
  const w = (id) => S.proj.layers.forEach(q => { if(q.parent === id){ a.push(q); w(q.id); } });
  w(l.id);
  return a;
}
function startOf(l){
  let m = Infinity;
  family(l).forEach(x => {
    for(const ch of Object.keys(x.tracks || {})){ const ks = x.tracks[ch]; if(Array.isArray(ks) && ks.length) m = Math.min(m, ks[0].t); }
    m = Math.min(m, x.span ? (x.span.from || 0) : (x === l ? 0 : Infinity));
  });
  return isFinite(m) ? m : 0;
}
function shiftBy(l, dt){
  dt = Math.max(-startOf(l), dt);
  if(Math.abs(dt) < 1e-6) return;
  family(l).forEach(x => {
    for(const ch of Object.keys(x.tracks || {})){ const ks = x.tracks[ch]; if(Array.isArray(ks)) ks.forEach(k => { k.t = +(k.t + dt).toFixed(4); }); }
    if(x.span) x.span = { from: +((x.span.from || 0) + dt).toFixed(4), to: x.span.to == null ? null : +(x.span.to + dt).toFixed(4) };
    else if(x === l) x.span = { from: +Math.max(0, dt).toFixed(4), to: null };
    if(x.loop && x.loop.from != null) x.loop = { ...x.loop, from: +(x.loop.from + dt).toFixed(4), to: +(x.loop.to + dt).toFixed(4) };
    if(x._tkKey) x._tkKey = null;
  });
}
const beatSec = () => { const b = S.proj.beat && S.proj.beat.bpm; return b > 0 ? 60 / b : 0; };

let step = 0.25;      // 秒。拍が あれば 拍で
let stepBeat = 1;     // 拍の とき 何拍ずつ

function stagger(from){
  const ls = pickedLayers();
  if(ls.length < 2) return false;
  const d = beatSec() ? beatSec() * stepBeat : step;
  const base = from == null ? startOf(ls[0]) : from;
  edit('順に ずらす', () => ls.forEach((l, i) => shiftBy(l, base + d * i - startOf(l))));
  onChange();
  return true;
}
function sameStart(){
  const ls = pickedLayers();
  if(ls.length < 2) return false;
  const t0 = startOf(ls[0]);
  edit('出る 時こくを そろえる', () => ls.forEach(l => shiftBy(l, t0 - startOf(l))));
  onChange();
  return true;
}
function sameLength(){
  const ls = pickedLayers();
  if(ls.length < 2) return false;
  const f = ls[0].span;
  const len = f && f.to != null ? f.to - (f.from || 0) : null;
  edit('長さを そろえる', () => ls.slice(1).forEach(l => {
    const from = l.span ? (l.span.from || 0) : 0;
    l.span = { from, to: len == null ? null : +(from + len).toFixed(4) };
  }));
  onChange();
  return true;
}

/* ---------- 画面 ---------- */
export function buildNarabeSheet(box, toast){
  const ls = pickedLayers();
  const need = () => { toast('レイヤーの ☐ を 2まい以上 おしてね'); };
  const p = document.createElement('p');
  p.className = 'nrb-tip';
  p.textContent = ls.length >= 2
    ? '☑ の ' + ls.length + 'まいを ならべます。☑ を おした 順（上から）に ならびます'
    : 'レイヤーの ☐ を 2まい以上 おしてから つかいます';
  box.appendChild(p);

  box.appendChild(heading('ならべる'));
  const grid = document.createElement('div');
  grid.className = 'nrb-grid';
  const shape = (icon, name, key) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'nrb-b';
    const i = document.createElement('b'); i.textContent = icon;
    const s = document.createElement('span'); s.textContent = name;
    b.append(i, s);
    b.addEventListener('click', () => { if(!place(name, LAYOUTS[key])) need(); else toast('📐 ' + name); });
    grid.appendChild(b);
  };
  shape('⋯', 'よこ 一列', 'row');
  shape('⋮', 'たて 一列', 'col');
  shape('▦', '格子', 'grid');
  shape('◯', '円', 'ring');
  shape('↔', 'よこの 間を そろえる', 'spreadX');
  shape('↕', 'たての 間を そろえる', 'spreadY');
  shape('┃', 'よこの まん中', 'midX');
  shape('━', 'たての まん中', 'midY');
  box.appendChild(grid);

  box.appendChild(heading('時間'));
  if(beatSec()){
    box.appendChild(slider('ずらす 間（拍）', () => stepBeat, v => { stepBeat = v; }, 0.25, 4, 0.25, v => v + '拍'));
  } else {
    box.appendChild(slider('ずらす 間', () => step, v => { step = v; }, 0.05, 2, 0.05, v => v.toFixed(2) + '秒'));
    const n = document.createElement('p'); n.className = 'nrb-tip';
    n.textContent = '曲の はやさ（BPM）を 入れると 拍ごとに ずらせます';
    box.appendChild(n);
  }
  box.appendChild(btnRow(
    button('⏱ 順に ずらす', () => { if(!stagger()) need(); else toast('順に ずらしました'); }),
    button('▶ いまから 順に', () => { if(!stagger(S.time)) need(); else toast('いまの 時こくから 順に ならべました'); })
  ));
  box.appendChild(btnRow(
    button('⇤ 出る 時こくを そろえる', () => { if(!sameStart()) need(); else toast('はじめの 1まいに そろえました'); }),
    button('⟷ 長さを そろえる', () => { if(!sameLength()) need(); else toast('はじめの 1まいの 長さに そろえました'); })
  ));
}
