/* 数字の 欄で 計算（100*2 など）と 単位つき（50% ・ 30° ・ 120px ・ 2s）を 読む。
   eval は つかわず、＋ − × ÷ と かっこ だけを 自分で 読む。

   calcNum(文字, 欄の 単位) … 読めなければ null
   ・全角の 数字や 記号も 読む（ＮＦＫＣ）
   ・欄の 単位が 「x」か なし（0〜1 の 欄）の ときに 50% と 打つと 0.5 に する
   ・ほかの 単位（%・°・px・s）は つけても つけなくても 同じ

   wireCalc() … 画面の 数字の 欄（input type=number）を ぜんぶ 計算できる 欄に かえる */
export function calcNum(str, unit = '') {
  let s = String(str == null ? '' : str).normalize('NFKC').trim();
  if (!s) return null;
  let pct = false;
  // 単位を はずす（数の すぐ あとの もの）。x に かえる より 前に（px の x を かけ算に しない）
  s = s.replace(/(\d|\))\s*(%|°|度|px|秒|コマ|s|f)/g, (m, a, u) => { if (u === '%') pct = true; return a; })
    .replace(/(\d|\))\s*[xX倍]\s*$/, '$1')        // おしりの 「x」「倍」も 単位
    .replace(/[×xX＊]/g, '*').replace(/[÷／]/g, '/').replace(/[−ー–—]/g, '-').replace(/,/g, '');
  if (/[^0-9.+\-*/()\s]/.test(s)) return null;
  let i = 0;
  const peek = () => { while (s[i] === ' ') i++; return s[i]; };
  function num() {
    const c = peek();
    if (c === '(') { i++; const v = add(); if (peek() !== ')') throw 0; i++; return v; }
    if (c === '-') { i++; return -num(); }
    if (c === '+') { i++; return num(); }
    const m = /^\d*\.?\d+(?:e[+-]?\d+)?|^\d+\./.exec(s.slice(i));
    if (!m) throw 0;
    i += m[0].length;
    return parseFloat(m[0]);
  }
  function mul() {
    let v = num();
    for (;;) {
      const c = peek();
      if (c === '*') { i++; v *= num(); }
      else if (c === '/') { i++; const d = num(); if (d === 0) throw 0; v /= d; }
      else return v;
    }
  }
  function add() {
    let v = mul();
    for (;;) {
      const c = peek();
      if (c === '+') { i++; v += mul(); }
      else if (c === '-') { i++; v -= mul(); }
      else return v;
    }
  }
  let v;
  try { v = add(); if (peek() !== undefined) return null; } catch (e) { return null; }
  if (!isFinite(v)) return null;
  if (pct && (unit === 'x' || unit === '')) v /= 100;
  return v;
}

/* 画面の 数字の 欄を 計算できる 欄に する。
   type=number の ままだと「100*2」が 打てない ので、文字の 欄に して、
   決めた とき（Enter・はなれた とき）に 計算して 数に もどす。
   ↑↓ キーで step ずつ ふやす・へらすのも のこす */
export function wireCalc(root = document) {
  const fix = i => {
    if (i.dataset.calc) return;
    i.dataset.calc = '1';
    const step = parseFloat(i.step) || 1;
    i.dataset.step = step;
    if (i.min !== '') i.dataset.min = i.min;
    if (i.max !== '') i.dataset.max = i.max;
    i.type = 'text';
    i.setAttribute('inputmode', 'decimal');
    i.autocomplete = 'off'; i.spellcheck = false;
    i.classList.add('calcin');
    i.title = (i.title ? i.title + '\n' : '') + '計算も できます（100*2・50+30 など）';
  };
  const scan = r => { if (r.querySelectorAll) r.querySelectorAll('input[type=number]').forEach(fix); };
  scan(root);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
    if (n.nodeType !== 1) return;
    if (n.matches && n.matches('input[type=number]')) fix(n); else scan(n);
  }))).observe(root.body || root, { childList: true, subtree: true });

  const clampIt = (i, v) => {
    if (i.dataset.min !== undefined) v = Math.max(+i.dataset.min, v);
    if (i.dataset.max !== undefined) v = Math.min(+i.dataset.max, v);
    return Math.round(v * 1e6) / 1e6;
  };
  /* さきに（capture で）計算して おけば、その 欄の もとの change は 数を 読むだけで すむ */
  root.addEventListener('change', e => {
    const i = e.target;
    if (!i || !i.dataset || !i.dataset.calc) return;
    if (i.value.trim() === '') return;
    const v = calcNum(i.value);
    if (v === null) { i.classList.add('bad'); e.stopImmediatePropagation(); i.value = i.dataset.last || ''; return; }
    i.classList.remove('bad');
    i.value = String(clampIt(i, v));
    i.dataset.last = i.value;
  }, true);
  root.addEventListener('focusin', e => {
    const i = e.target;
    if (i && i.dataset && i.dataset.calc) i.dataset.last = i.value;
  }, true);
  root.addEventListener('keydown', e => {
    const i = e.target;
    if (!i || !i.dataset || !i.dataset.calc) return;
    if (e.key === 'Enter') { i.blur(); return; }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    const v = calcNum(i.value);
    if (v === null) return;
    const st = +i.dataset.step * (e.shiftKey ? 10 : 1);
    i.value = String(clampIt(i, v + (e.key === 'ArrowUp' ? st : -st)));
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new Event('change', { bubbles: true }));
  }, true);
}
