/* ミニSpine — 骨を かんたんに 消す
   骨を えらぶと、画面の その 骨の 先に「🗑 消す」が 出る（ツリーの 行にも 🗑）。
   消すと、その 骨に ついて いた 絵と 子の 骨は 1つ 上の 親に つけかわる（↶ で もどせる）。 */
'use strict';

(() => {
  const btn = el('button', 'bone-del', '🗑 この骨を消す');
  btn.title = 'えらんだ 骨を 消す（絵と 子の 骨は 親に つけかわる）';
  btn.addEventListener('pointerdown', ev => ev.stopPropagation());
  btn.onclick = ev => { ev.stopPropagation(); const b = boneById(S.sel.bone); if(b) deleteBone(b.id); };
  $('#view').appendChild(btn);

  function place(){
    const b = boneById(S.sel.bone);
    const show = b && b.parent && !S.sel.slot && !S.live && !S.rec && !S.tapRig && !S.shapeEdit
      && !S.playing && !S.drag && curPose && curPose[b.id] && $('#view').offsetWidth > 0;
    btn.style.display = show ? '' : 'none';
    if(!show) return;
    const p = curPose[b.id], tip = M.apply(p.world, b.len, 0);
    const vr = $('#view').getBoundingClientRect(), cr = cv.getBoundingClientRect();
    const k = cr.width / cv.width;                         // キャンバスの 点 → 画面の 点
    const sx = cr.left - vr.left + (tip.x * S.view.z + S.view.x) * k;
    const sy = cr.top - vr.top + (tip.y * S.view.z + S.view.y) * k;
    const w = btn.offsetWidth, h = btn.offsetHeight;
    // 骨の 先の 右上に。はみ出す ときは 内がわへ
    const x = Math.max(8, Math.min(vr.width - w - 8, sx + 14));
    const y = Math.max(56, Math.min(vr.height - h - 90, sy - h - 10));
    btn.style.left = x.toFixed(1) + "px"; btn.style.top = y.toFixed(1) + "px";
  }
  const _renderDel = render;
  render = function(){ _renderDel(); place(); };
})();
