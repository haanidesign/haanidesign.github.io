/* PSD を 入れた ときに「1まいに する／フォルダごと／レイヤーごと」を きく 小さな まど。
   こたえ: 'one' | 'top' | 'each'（やめた ときも 'one'） */
export function askPsd(name, nTop, nLeaf) {
  return new Promise(ok => {
    const wrap = document.createElement('div');
    wrap.className = 'psdask';
    const box = document.createElement('div');
    box.className = 'qmenu psdask-box';
    const h = document.createElement('div');
    h.className = 'qm-h';
    h.textContent = 'PSD の 入れ方（' + name + '）';
    box.appendChild(h);
    const row = document.createElement('div');
    row.className = 'qm-row';
    box.appendChild(row);
    const fin = v => { wrap.remove(); document.removeEventListener('keydown', esc, true); ok(v); };
    const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); fin('one'); } };
    const b = (label, sub, v) => {
      const x = document.createElement('button');
      x.type = 'button'; x.className = 'qm-b';
      x.innerHTML = '<b></b><small></small>';
      x.querySelector('b').textContent = label;
      x.querySelector('small').textContent = sub;
      x.addEventListener('click', () => fin(v));
      row.appendChild(x);
    };
    b('1まいに する', 'かさねて 1つの 絵', 'one');
    if (nTop > 1) b('フォルダごと', nTop + 'つの 段に わける', 'top');
    if (nLeaf > 1) b('レイヤーごと', nLeaf + 'つの 段に わける', 'each');
    const note = document.createElement('div');
    note.className = 'psdask-note';
    note.textContent = 'わけると、PSD と おなじ 重なり順で 1つずつ 段に 入ります（位置も そのまま）。';
    box.appendChild(note);
    wrap.appendChild(box);
    wrap.addEventListener('pointerdown', e => { if (e.target === wrap) fin('one'); });
    document.addEventListener('keydown', esc, true);
    document.body.appendChild(wrap);
  });
}
