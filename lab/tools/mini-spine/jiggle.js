/* ミニSpine — やわらか（囲った ところが ぷるんと 揺れる）
   絵の 一部を 指で ぐるっと 囲うと、そこが やわらかく なる。
   体が 動くと、囲った ところの 点が 少し おくれて ついて きて、行きすぎて もどる（バネ）。
   骨は 足さない。絵の 点（メッシュ）を その場で ずらす だけ。

   覚える もの: slot.jiggles = [{ id, x, y, r, soft, amt, settle }]
     x,y,r … セットアップの 形での 円（中心と 半径）
     soft  … やわらかさ（0〜1。大きいほど ゆっくり 大きく 揺れる）
     amt   … 揺れの 大きさ（0.3〜3）
     settle… おさまり（0〜1。大きいほど すぐ 止まる）

   動かす タイミングは 骨の 揺れ（applySprings）と おなじ。だから アニメート・配信・
   書き出し（動画・GIF・アニメPNG）の どれでも 揺れる。セットアップでは「やわらか」を
   ひらいて いる ときだけ 揺れる（骨を 動かしたり、つついて ためせる）。 */
'use strict';

const JIG = {
  states: new WeakMap(),   // 骨の 揺れの 入れもの（ライブ用・書き出し用）ごとに、揺れの ようす
  cur: null,               // いま 描く ときに つかう 揺れの ようす（null なら 揺らさない）
  wc: {},                  // 円ごとの 重み（点ごとに 0〜1）
};

/** 円の 中の 点の 重み（まん中ほど 1、ふちで 0）。点の 数や 円が 変わったら 作り直す */
function jigWeights(slot, j){
  const key = slot.verts.length + ':' + j.x + ',' + j.y + ',' + j.r;
  const c = JIG.wc[j.id];
  if(c && c.key === key) return c.W;
  const W = new Float32Array(slot.verts.length);
  slot.verts.forEach((v, i) => {
    const d = Math.hypot(v.x - j.x, v.y - j.y) / j.r;
    if(d < 1){ const t = 1 - d; W[i] = t * t * (3 - 2 * t); }
  });
  JIG.wc[j.id] = { key, W };
  return W;
}
const jigSlots = () => S.proj.slots.filter(s => s.jiggles && s.jiggles.length);

/** 1こまぶん 揺れを 進める。pose は 骨の 形（揺れの 骨も のった あと） */
function jigStep(pose, dt, store){
  const map = store || {};
  const base = jigStep.buf || (jigStep.buf = {});
  for(const sl of jigSlots()){
    const n = sl.verts.length;
    let buf = base[sl.id];
    if(!buf || buf.length !== n * 2) buf = base[sl.id] = new Float32Array(n * 2);
    _deformJ0(sl, pose, buf);
    for(const j of sl.jiggles){
      const W = jigWeights(sl, j);
      let ax = 0, ay = 0, tw = 0;
      for(let i = 0; i < n; i++){ const w = W[i]; if(w > 0){ ax += buf[i*2] * w; ay += buf[i*2+1] * w; tw += w; } }
      if(tw < 1e-6) continue;
      ax /= tw; ay /= tw;
      let st = map[j.id];
      // はじめて・大きく とんだ（ループの つなぎ目・もどす など）ときは その場に おく
      if(!st || Math.hypot(ax - st.lax, ay - st.lay) > j.r * 2){
        st = map[j.id] = { px: ax, py: ay, vx: 0, vy: 0, lax: ax, lay: ay };
        continue;
      }
      if(dt > 0){
        const f = 7 - 5 * (j.soft ?? .6);                      // ゆれる 速さ（Hz）
        const w0 = 2 * Math.PI * f, k = w0 * w0;
        const c = 2 * (.05 + .55 * (j.settle ?? .3)) * w0;     // おさまり
        const vax = (ax - st.lax) / dt, vay = (ay - st.lay) / dt;
        const m = Math.max(1, Math.ceil(dt * 240)), h = dt / m;
        for(let s = 1; s <= m; s++){
          const u = s / m, tx = st.lax + (ax - st.lax) * u, ty = st.lay + (ay - st.lay) * u;
          st.vx += (k * (tx - st.px) - c * (st.vx - vax)) * h;
          st.vy += (k * (ty - st.py) - c * (st.vy - vay)) * h;
          st.px += st.vx * h; st.py += st.vy * h;
        }
      }
      st.lax = ax; st.lay = ay;
      // ずれ（大きく なりすぎない ように 円の 半分まで）
      let ox = (st.px - ax) * (j.amt ?? 1.5), oy = (st.py - ay) * (j.amt ?? 1.5);
      const L = Math.hypot(ox, oy), lim = j.r * .5;
      if(L > lim){ ox *= lim / L; oy *= lim / L; }
      st.ox = ox; st.oy = oy;
    }
  }
  return map;
}

/* 絵の 点を 動かす ところに、揺れの ずれを 足す */
const _deformJ0 = deformSlot;
deformSlot = function(slot, pose, out){
  _deformJ0(slot, pose, out);
  const js = slot.jiggles, map = JIG.cur;
  if(!js || !js.length || !map) return;
  for(const j of js){
    const st = map[j.id]; if(!st || !st.ox && !st.oy) continue;
    const W = jigWeights(slot, j);
    for(let i = 0; i < W.length; i++){
      const w = W[i]; if(w <= 0) continue;
      out[i*2] += st.ox * w; out[i*2+1] += st.oy * w;
    }
  }
};

/* 骨の 揺れと いっしょに 進める。
   ライブ（S.springState）では アニメート・配信・やわらかを ひらいて いる ときだけ。
   書き出し（べつの 入れもの）では いつも */
const _applySpringsJ = applySprings;
applySprings = function(proj, pose, dt, st, use){
  _applySpringsJ(proj, pose, dt, st, use);
  if(proj !== S.proj || !jigSlots().length){ JIG.cur = null; return; }
  const live = st === S.springState;
  const on = !live || S.mode === 'anim' || S.live || !!S.jiggleEdit;
  if(!on){ JIG.cur = null; return; }
  if(!st) return;
  let store = JIG.states.get(st);
  if(!store){ store = {}; JIG.states.set(st, store); }
  if(dt > 0 || !live) jigStep(pose, dt, store);
  JIG.cur = store;
};

/* やわらかい 所が ある 絵は 1まい絵の まま 描く 近道を 使わない（書き出しで 揺れが 消えない ように） */
if(typeof rigidBone === 'function'){
  const _rigidJ = rigidBone;
  rigidBone = function(slot){ return (slot.jiggles && slot.jiggles.length) ? null : _rigidJ(slot); };
}

/* ================= 円を つくる・えらぶ ================= */
function jigAll(){ const out = []; jigSlots().forEach(s => s.jiggles.forEach(j => out.push({ s, j }))); return out; }
function jigSel(){ const id = S.jiggleEdit && S.jiggleEdit.sel; return jigAll().find(o => o.j.id === id) || null; }

/** 囲んだ 線から 円を つくる（いちばん 点が 多く 入る 絵に つける） */
function jigMake(pts){
  let cx = 0, cy = 0; pts.forEach(p => { cx += p.x; cy += p.y; }); cx /= pts.length; cy /= pts.length;
  let r = 0; pts.forEach(p => { r += Math.hypot(p.x - cx, p.y - cy); }); r = Math.max(12, r / pts.length);
  // つける 絵: えらんで いる 絵が あれば それ、なければ 円の 中に 点が いちばん 多い（同じなら 手前の）絵
  let sl = slotById(S.sel.slot);
  const count = s => s.verts.filter(v => Math.hypot(v.x - cx, v.y - cy) < r).length;
  const coverCount = s => { const b = slotBox(s); return (cx > b.x0 - r && cx < b.x1 + r && cy > b.y0 - r && cy < b.y1 + r) ? 1 : 0; };
  if(!sl || !coverCount(sl)){
    let best = null, bn = -1;
    for(let i = S.proj.slots.length - 1; i >= 0; i--){
      const s = S.proj.slots[i]; if(!s.visible || !coverCount(s)) continue;
      const n = count(s); if(n > bn){ bn = n; best = s; }
    }
    sl = best;
  }
  if(!sl) return setStatus('絵の 上を 囲んでね');
  const j = { id: uid('jig'), x: +cx.toFixed(1), y: +cy.toFixed(1), r: +r.toFixed(1), soft: .6, amt: 1.5, settle: .3 };
  // 円の 中の 点が 少ないと やわらかく 見えない → その 絵の 点を ふやす
  const need = count(sl) < 16;
  const hadWarp = need && Object.values(S.proj.anims).some(a => a.warps && a.warps[sl.id]);
  if(hadWarp && !confirm('「' + sl.name + '」の 点を ふやします。この 絵の ゆがみ（🫠）は 消えます。いいですか？')) return;
  edit('やわらかく する', () => {
    if(need){
      const b = slotBox(sl), step = Math.max(5, r * .3);
      remesh(sl, clamp(Math.round(b.w / step), 8, 40), clamp(Math.round(b.h / step), 8, 48));
      for(const nm in S.proj.anims){ const a = S.proj.anims[nm]; if(a.warps) delete a.warps[sl.id]; }
    }
    (sl.jiggles = sl.jiggles || []).push(j);
  });
  S.jiggleEdit.sel = j.id;
  S.springState = {};
  setStatus('「' + sl.name + '」を やわらかく しました' + (need ? '（点を ふやしました）' : '') + '。「👆 つついて ためす」で 揺れを 見られます');
  refreshUI();
}

/* ---------- 画面の 上の バー ---------- */
const jigBar = (() => {
  const bar = el('div'); bar.id = 'jigBar';
  const msg = el('div', 'sb-msg');
  const row = el('div', 'sb-row jig-sl');
  const mk = (label, key, min, max, step) => {
    const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step;
    const w = el('label', 'sb-l'); w.append(el('span', null, label), i);
    i.oninput = () => { const o = jigSel(); if(!o) return; beginEdit('やわらかの 調整'); o.j[key] = +i.value; };
    i.onchange = () => commitEdit();
    row.appendChild(w);
    return i;
  };
  const sSoft = mk('やわらかさ', 'soft', 0, 1, .01);
  const sAmt = mk('揺れの 大きさ', 'amt', .3, 3, .05);
  const sSet = mk('おさまり', 'settle', 0, 1, .01);
  const row2 = el('div', 'sb-row');
  const poke = mkBtn('👆 つついて ためす', () => jigPoke(), 'btn btn-sm');
  const del = mkBtn('🗑 この 円を 消す', () => jigDelete(), 'btn btn-sm danger');
  const play = mkBtn('▶ アニメで 見る', () => { S.mode = 'anim'; S.playing = true; S.springState = {}; refreshUI(); }, 'btn btn-sm');
  row2.append(poke, del, play, mkBtn('おわり', () => jigEnd(), 'btn btn-sm btn-y'));
  bar.append(msg, row, row2);
  $('#view').appendChild(bar);
  return { bar, msg, row, sSoft, sAmt, sSet, poke, del };
})();

function jigShow(){
  if(!S.jiggleEdit) return;
  const o = jigSel(), n = jigAll().length;
  jigBar.msg.textContent = o
    ? '🍮 「' + o.s.name + '」の やわらかい ところ … つまみで 調整。べつの ところを 囲うと もう 1つ 足せます'
    : '🍮 やわらかく したい ところ（胸・おなか・ほっぺ など）を 指で ぐるっと 囲って ね' + (n ? '。円を たたくと えらべます' : '');
  jigBar.row.style.display = o ? '' : 'none';
  jigBar.del.style.display = o ? '' : 'none';
  if(o){ jigBar.sSoft.value = o.j.soft ?? .6; jigBar.sAmt.value = o.j.amt ?? 1.5; jigBar.sSet.value = o.j.settle ?? .3; }
}
function jigStart(){
  S.jiggleEdit = { sel: null, draw: null };
  if(S.warpEdit && typeof warpEnd === 'function') warpEnd();
  S.playing = false;
  document.body.classList.add('jiggling');
  jigShow(); refreshUI();
}
function jigEnd(){ S.jiggleEdit = null; document.body.classList.remove('jiggling'); refreshUI(); setStatus('やわらかを おわりました（アニメートで 揺れます）'); }
function jigPoke(){
  const list = jigSel() ? [jigSel()] : jigAll();
  const store = JIG.states.get(S.springState); if(!store) return;
  list.forEach(({ j }) => { const st = store[j.id]; if(st){ st.vy += j.r * 9; st.vx += j.r * 2; } });
}
function jigDelete(){
  const o = jigSel(); if(!o) return;
  edit('やわらかを 消す', () => { o.s.jiggles = o.s.jiggles.filter(x => x !== o.j); if(!o.s.jiggles.length) delete o.s.jiggles; });
  S.jiggleEdit.sel = null; refreshUI();
}

/* ---------- 指で 囲う・たたいて えらぶ ---------- */
cv.addEventListener('pointerdown', e => {
  const je = S.jiggleEdit;
  if(!je || e.button !== 0) return;
  if(e.pointerType === 'touch' && tap.ids.size >= 2){ je.draw = null; return; }   // 2本目の 指は 画面の 移動
  const { sx, sy } = evPos(e);
  je.draw = { id: e.pointerId, sx, sy, pts: [s2w(sx, sy)], moved: false };
});
addEventListener('pointermove', e => {
  const je = S.jiggleEdit, d = je && je.draw; if(!d || e.pointerId !== d.id) return;
  if(tap.ids.size >= 2){ je.draw = null; return; }
  const { sx, sy } = evPos(e);
  if(!d.moved && Math.hypot(sx - d.sx, sy - d.sy) > 12) d.moved = true;
  d.pts.push(s2w(sx, sy));
});
addEventListener('pointerup', e => {
  const je = S.jiggleEdit, d = je && je.draw; if(!d || e.pointerId !== d.id) return;
  je.draw = null;
  if(d.moved && d.pts.length > 6) return jigMake(d.pts);
  // たたいた: いちばん 近い 円を えらぶ
  const w = d.pts[0];
  let best = null, bd = Infinity;
  jigAll().forEach(o => { const c = jigCenter(o); const dd = Math.hypot(w.x - c.x, w.y - c.y); if(dd < c.r && dd < bd){ bd = dd; best = o; } });
  je.sel = best ? best.j.id : null;
  jigShow();
});

/** いまの 形での 円の 中心（点の 重みの まん中） */
function jigCenter(o){
  const pose = curPose || setupPose(), n = o.s.verts.length, buf = new Float32Array(n * 2);
  _deformJ0(o.s, pose, buf);
  const W = jigWeights(o.s, o.j); let x = 0, y = 0, t = 0;
  for(let i = 0; i < n; i++){ const w = W[i]; if(w > 0){ x += buf[i*2] * w; y += buf[i*2+1] * w; t += w; } }
  return t > 0 ? { x: x / t, y: y / t, r: o.j.r } : { x: o.j.x, y: o.j.y, r: o.j.r };
}

function drawJigHints(){
  const je = S.jiggleEdit; if(!je) return;
  const z = S.view.z;
  ctx.setTransform(z, 0, 0, z, S.view.x, S.view.y);
  jigAll().forEach(o => {
    const c = jigCenter(o), sel = o.j.id === je.sel;
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 7);
    if(sel){ ctx.fillStyle = 'rgba(225,221,96,.25)'; ctx.fill(); }
    ctx.lineWidth = (sel ? 3 : 2) / z; ctx.strokeStyle = sel ? INK : 'rgba(30,28,20,.6)';
    ctx.setLineDash(sel ? [] : [6 / z, 5 / z]); ctx.stroke(); ctx.setLineDash([]);
  });
  const d = je.draw;
  if(d && d.moved){
    ctx.beginPath(); d.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.lineWidth = 3 / z; ctx.strokeStyle = MAIN_DEEP; ctx.stroke();
  }
}
const _renderJ = render;
render = function(){ _renderJ(); if(S.jiggleEdit && !S.live && !S.rec) drawJigHints(); };
const _refreshUIJ = refreshUI;
refreshUI = function(){ _refreshUIJ(); if(S.jiggleEdit) jigShow(); };

/* ボタン: ツールの 枠と、パーツを えらんだ ときの 右パネル */
(() => {
  const b = el('button', 'opt', '🍮 やわらか'); b.id = 'btnJiggle';
  b.title = '絵の 一部を 囲って、ぷるんと 揺れる ように する（胸・おなか など）';
  b.onclick = () => S.jiggleEdit ? jigEnd() : jigStart();
  const after = $('#btnWarp') || $('#btnSpring');
  after.after(b);
  const _rf = refreshUI;
  refreshUI = function(){ _rf(); b.classList.toggle('on', !!S.jiggleEdit); };
})();
const _buildPropsJ = buildProps;
buildProps = function(){
  _buildPropsJ();
  const sl = slotById(S.sel.slot); if(!sl) return;
  const host = $('#props');
  const n = (sl.jiggles || []).length;
  const box = el('div', 'warp-box');
  box.appendChild(btnRow(mkBtn(S.jiggleEdit ? '🍮 やわらかを おわる' : '🍮 囲って やわらかく する' + (n ? '（' + n + 'か所）' : ''), () => S.jiggleEdit ? jigEnd() : jigStart(), 'btn')));
  host.insertBefore(box, host.firstChild);
};
