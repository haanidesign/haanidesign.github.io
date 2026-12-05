/* 書たいを えらぶ ところ。
   ふつうの <select> だと、タブレットでは 一覧が 端末の 字で 出て しまい
   どんな 字か わからない。ここでは 名前を その 書たいで 書いて 見せる。

   list : [[key, 名前], ...]
   get  : いまの key を かえす
   set  : えらんだ key を わたす（await できる）
   fam  : key → CSS の font-family（null なら 端末の 字）
   img  : key → 見本の 絵の パス（大きい 書たいは 読みこまずに 絵で 見せる） */
export function fontPick({ list, get, set, fam, img, weight }){
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'fpick';
  const show = (el, key, label) => {
    el.textContent = '';
    const src = img && img(key);
    if(src){
      const i = document.createElement('img');
      i.src = src; i.alt = label; i.draggable = false;
      el.appendChild(i);
    } else {
      const s = document.createElement('span');
      s.textContent = label;
      const f = fam && fam(key);
      if(f) s.style.fontFamily = f;
      if(weight) s.style.fontWeight = weight(key);
      el.appendChild(s);
    }
  };
  const paint = () => {
    const k = get();
    const it = list.find(x => x[0] === k) || list[0];
    if(it) show(btn, it[0], it[1]);
    const v = document.createElement('b'); v.className = 'fpick-v'; v.textContent = '▾';
    btn.appendChild(v);
  };
  paint();
  btn.addEventListener('click', () => open());

  function open(){
    const back = document.createElement('div');
    back.className = 'fpick-back';
    const box = document.createElement('div');
    box.className = 'fpick-box';
    const head = document.createElement('div');
    head.className = 'fpick-head';
    head.textContent = '書たいを えらぶ';
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'fpick-x'; x.textContent = '✕';
    x.setAttribute('aria-label', 'とじる');
    x.addEventListener('click', close);
    head.appendChild(x);
    box.appendChild(head);
    const ul = document.createElement('div');
    ul.className = 'fpick-list';
    const cur = get();
    let curEl = null;
    list.forEach(([k, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'fpick-it' + (k === cur ? ' on' : '');
      show(b, k, label);
      b.addEventListener('click', async () => {
        close();
        await set(k);
        paint();
      });
      if(k === cur) curEl = b;
      ul.appendChild(b);
    });
    box.appendChild(ul);
    back.appendChild(box);
    back.addEventListener('pointerdown', e => { if(e.target === back) close(); });
    const esc = e => { if(e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    document.body.appendChild(back);
    if(curEl) curEl.scrollIntoView({ block: 'center' });
    function close(){
      document.removeEventListener('keydown', esc);
      back.remove();
    }
  }
  return btn;
}
