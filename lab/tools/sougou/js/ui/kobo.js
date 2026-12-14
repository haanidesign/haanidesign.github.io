/* 前の 総合工房と おなじ さわり心地の 部品。

   ① 左の 道具の なかま（足す／えらんだ ものを／動画 ぜんたい）を たためる。
      見出しを おすと その なかまだけ ひらく。下の ボタンで「ぜんぶ ひらく」にも できる。
      たたむのは 左に たてに ならぶ とき だけ（CSS が そう して いる）。
   ② タイムラインの 上の ふちの つまみ。上下に なぞって 高さを 変える（この 端末に おぼえる）。 */

const KEY = 'sougou-hen.toolgroup';
let st = { open: 0, all: true };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (_) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (_) { } };

export function initToolGroups() {
  const T = document.getElementById('tools');
  if (!T) return;
  const heads = [...T.querySelectorAll('.toolhead')];
  if (!heads.length) return;
  const members = heads.map(h => {
    const out = [];
    for (let n = h.nextElementSibling; n && !n.classList.contains('toolhead'); n = n.nextElementSibling) {
      if (n.classList.contains('tool')) out.push(n);
    }
    return out;
  });
  if (!(st.open >= 0 && st.open < heads.length)) st.open = 0;

  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'toolall';
  T.appendChild(all);

  function paint() {
    heads.forEach((h, i) => {
      const open = st.all || i === st.open;
      h.classList.toggle('open', open);
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
      members[i].forEach(b => b.classList.toggle('shut', !open));
      h.classList.toggle('has-on', !open && members[i].some(b => b.classList.contains('on')));
    });
    all.textContent = st.all ? 'ひとつずつ ひらく' : 'ぜんぶ ひらく';
    all.title = st.all ? 'おした なかま だけ ひらいて、ほかは たたむ' : 'ぜんぶの 道具を 出した ままに する';
  }
  heads.forEach((h, i) => {
    h.setAttribute('role', 'button');
    h.tabIndex = 0;
    const go = () => {
      if (st.all) return;
      st.open = i; save(); paint();
      h.scrollIntoView({ block: 'nearest' });
    };
    h.addEventListener('click', go);
    h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  all.addEventListener('click', () => { st.all = !st.all; save(); paint(); });
  /* 道具が「on」に なったら しるしを 出しなおす */
  new MutationObserver(paint).observe(T, { subtree: true, attributes: true, attributeFilter: ['class'] });
  paint();
}

const HKEY = 'sougou-hen.listH';
export function initListGrip(after) {
  const list = document.getElementById('list');
  const grip = document.getElementById('listGrip');
  if (!list || !grip) return;
  const lim = h => Math.round(Math.max(150, Math.min(window.innerHeight * .72, h)));
  try { const h = +localStorage.getItem(HKEY); if (h > 0) list.style.height = lim(h) + 'px'; } catch (_) { }
  let y0 = 0, h0 = 0, id = null;
  grip.addEventListener('pointerdown', e => {
    if (list.classList.contains('folded')) return;
    id = e.pointerId; y0 = e.clientY; h0 = list.getBoundingClientRect().height;
    grip.setPointerCapture(id);
    e.preventDefault();
  });
  grip.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    list.style.height = lim(h0 + (y0 - e.clientY)) + 'px';
  });
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    try { localStorage.setItem(HKEY, String(parseInt(list.style.height, 10) || 0)); } catch (_) { }
    after && after();
  };
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
  /* 2回 たたくと もとの 高さ */
  grip.addEventListener('dblclick', () => {
    list.style.height = ''; try { localStorage.removeItem(HKEY); } catch (_) { }
    after && after();
  });
}
