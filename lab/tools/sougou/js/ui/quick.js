/* 上の「1280×720 / 30fps」を おすと、その 場で 大きさと コマ数を 変えられる 小さな メニュー。
   くわしい ことは いままでの 設定の 欄で。 */
import { S, toast } from '../state.js?v=129';
import { bus } from '../bus.js?v=129';

const SIZES = [
  ['1280x720', '16:9', '1280×720'], ['1920x1080', '16:9', '1920×1080'],
  ['1080x1920', '9:16', '1080×1920'], ['1080x1080', '1:1', '1080×1080'],
  ['1080x1350', '4:5', '1080×1350'], ['1440x1080', '4:3', '1440×1080'],
  ['2560x1080', '21:9', '2560×1080'], ['1920x804', '2.39:1', 'シネスコ'], ['3840x2160', '4K', '3840×2160']
];
const FPS = [12, 24, 30, 60];

let box = null, anchor = null;
function close() {
  if (!box) return;
  box.remove(); box = null;
  if (anchor) anchor.classList.remove('on');
  anchor = null;
  document.removeEventListener('pointerdown', outside, true);
  document.removeEventListener('keydown', esc, true);
}
const outside = e => { if (box && !box.contains(e.target) && e.target !== anchor && !anchor.contains(e.target)) close(); };
const esc = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };

function paint() {
  const cur = `${S.W}x${S.H}`;
  box.innerHTML = '';
  const h = (t) => { const d = document.createElement('div'); d.className = 'qm-h'; d.textContent = t; box.appendChild(d); };
  const row = () => { const d = document.createElement('div'); d.className = 'qm-row'; box.appendChild(d); return d; };
  const b = (r, label, sub, on, fn, title) => {
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'qm-b' + (on ? ' on' : '');
    x.innerHTML = `<b></b>${sub ? '<small></small>' : ''}`;
    x.querySelector('b').textContent = label;
    if (sub) x.querySelector('small').textContent = sub;
    if (title) x.title = title;
    x.addEventListener('click', fn);
    r.appendChild(x);
  };
  h('大きさ');
  const r1 = row();
  SIZES.forEach(([v, a, n]) => b(r1, a, n, v === cur, () => {
    const [w, hh] = v.split('x').map(Number);
    S.W = w; S.H = hh; bus.size(); bus.all();
    toast(`大きさを ${n} に した`);
    paint();
  }));
  h('コマ数');
  const r2 = row();
  FPS.forEach(f => b(r2, f + 'fps', '', S.fps === f, () => {
    S.fps = f; bus.all();
    toast(`${f}fps に した`);
    paint();
  }));
  const r3 = row();
  r3.classList.add('qm-foot');
  b(r3, 'くわしい 設定…', '', false, () => { close(); bus.openPanel && bus.openPanel('setting'); },
    'ながさ・下じき・そのほかの 大きさ');
}

/** a … 押した ボタン。もう ひらいて いれば とじる */
export function quickSize(a) {
  if (box) { const same = anchor === a; close(); if (same) return; }
  anchor = a;
  a.classList.add('on');
  box = document.createElement('div');
  box.className = 'qmenu';
  document.body.appendChild(box);
  paint();
  const r = a.getBoundingClientRect();
  const bw = box.offsetWidth, bh = box.offsetHeight;
  let x = Math.min(window.innerWidth - bw - 8, Math.max(8, r.left));
  let y = r.bottom + 6;
  if (y + bh > window.innerHeight - 8) y = Math.max(8, r.top - bh - 6);   // 下に 入らなければ 上に
  box.style.left = x + 'px'; box.style.top = y + 'px';
  setTimeout(() => {
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', esc, true);
  }, 0);
}
