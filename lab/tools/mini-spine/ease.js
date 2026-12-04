/* ミニSpine — イージング（キーと キーの あいだの 動き方）
   ドープシートで キーを えらんで「〰 イージング」。えらんで いない ときは、
   えらんだ 骨の いま いる 区間（再生ヘッドの すぐ 左の キー → 次の キー）に つける。
   ・形を えらぶ（ゆっくり 止まる・行きすぎて もどる・ぷるん・弾む・循環 など）
   ・グラフの 白い 玉を 引っぱって 形を かえる（ベジェ）
   ・「手で 描く」で グラフに 指で 線を 描く
   ・気に入った 形は ★ で 覚えて おける（この 端末）
   さわる たびに すぐ キーに つくので、上の 絵で 動きを 見ながら 直せる。 */
'use strict';

(() => {
  const DRAW_N = 40;                         // 手描きの こまかさ（41 点）
  const YMIN = -0.7, YMAX = 1.7;             // グラフの 上下の はば
  const MY_KEY = 'miniSpine.myEase';

  const P = [
    { k:'smooth',  name:'スムーズ',             c:'smooth' },
    { k:'linear',  name:'まっすぐ',             c:'linear' },
    { k:'stepped', name:'パッと 切りかえ',       c:'stepped' },
    { k:'in',      name:'ゆっくり 動き出す',      e:{ type:'bez', x1:.55, y1:0, x2:1, y2:1 } },
    { k:'out',     name:'ゆっくり 止まる',        e:{ type:'bez', x1:0, y1:0, x2:.45, y2:1 } },
    { k:'inout',   name:'ゆっくり 出て 止まる',    e:{ type:'bez', x1:.65, y1:0, x2:.35, y2:1 } },
    { k:'back',    name:'行きすぎて もどる',      e:{ type:'bez', x1:.3, y1:1.6, x2:.55, y2:1 } },
    { k:'antic',   name:'ためて から 出る',       e:{ type:'bez', x1:.45, y1:-.5, x2:.7, y2:1 } },
    { k:'ela',     name:'ぷるん',               e:{ type:'ela', n:3 } },
    { k:'bou',     name:'弾む',                 e:{ type:'bou' } },
    { k:'osc',     name:'循環（行ったり来たり）', e:{ type:'osc', n:4 } },
  ];
  const clone = o => JSON.parse(JSON.stringify(o));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /** 曲線の 値（0→1）。e が なければ c の つなぎ方を まねる */
  function curveFn(cur){
    if(cur.e) return t => easeVal(cur.e, t);
    if(cur.c === 'linear') return t => t;
    if(cur.c === 'stepped') return t => t < 1 ? 0 : 1;
    return t => t * t * (3 - 2 * t);
  }

  /* ---------- 覚えた 形 ---------- */
  const loadMy = () => { try { return JSON.parse(localStorage.getItem(MY_KEY)) || []; } catch(_){ return []; } };
  const saveMy = list => { try { localStorage.setItem(MY_KEY, JSON.stringify(list.slice(0, 12))); } catch(_){} };

  /* ---------- どの キーに つけるか ---------- */
  function pickTargets(){
    const a = anim(); if(!a) return [];
    const out = [];
    const push = (bone, ch, arr, i) => { if(i >= 0 && i < arr.length - 1) out.push({ bone, ch, t: arr[i].t }); };
    if(S.selKeys.length){
      S.selKeys.forEach(s => {
        const arr = a.tracks[s.bone] && a.tracks[s.bone][s.ch]; if(!arr) return;
        push(s.bone, s.ch, arr, arr.findIndex(k => Math.abs(k.t - s.t) < 1e-3));
      });
      return out;
    }
    const b = boneById(S.sel.bone);
    if(!b || !a.tracks[b.id]) return out;
    for(const ch in a.tracks[b.id]){
      const arr = a.tracks[b.id][ch]; let i = -1;
      arr.forEach((k, j) => { if(k.t <= S.time + 1e-3) i = j; });
      push(b.id, ch, arr, i);
    }
    return out;
  }
  function keyOf(tg){
    const a = anim(), arr = a && a.tracks[tg.bone] && a.tracks[tg.bone][tg.ch];
    return arr ? arr.find(k => Math.abs(k.t - tg.t) < 1e-3) : null;
  }
  function writeKeys(T, cur){
    T.forEach(tg => {
      const k = keyOf(tg); if(!k) return;
      if(cur.e){ k.e = clone(cur.e); k.c = 'smooth'; }
      else { delete k.e; k.c = cur.c || 'smooth'; }
    });
    S.springState = {};
  }

  /* ---------- 小さい 見本の 絵 ---------- */
  function thumb(cur, w, h){
    const c = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1);
    c.width = w * dpr; c.height = h * dpr; c.style.width = w + 'px'; c.style.height = h + 'px';
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const f = curveFn(cur), Y = v => h - 4 - (v - YMIN) / (YMAX - YMIN) * (h - 8);
    g.strokeStyle = 'rgba(30,28,20,.18)'; g.lineWidth = 1;
    [0, 1].forEach(v => { g.beginPath(); g.moveTo(2, Y(v)); g.lineTo(w - 2, Y(v)); g.stroke(); });
    g.strokeStyle = '#1E1C14'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
    for(let i = 0; i <= 60; i++){ const t = i / 60, x = 3 + t * (w - 6), y = Y(f(t)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    return c;
  }

  /* ================= 板 ================= */
  function open(){
    const a = anim();
    if(!a){ setStatus('アニメが ありません'); return; }
    let T = pickTargets();
    if(!T.length){
      setStatus('つける キーが ありません。ドープシートで キーを えらぶか、キーが 2つ 以上 ある 骨を えらんでね');
      return;
    }
    // いまの 形から はじめる
    const k0 = keyOf(T[0]);
    let cur = k0 && k0.e ? { e: clone(k0.e) } : { c: (k0 && k0.c) || 'smooth' };
    if(S.mode !== 'anim') S.mode = 'anim';
    S.playing = true;

    sheet.show('〰 イージング', body => {
      const names = [...new Set(T.map(t => (boneById(t.bone) || {}).name))].join('・');
      body.appendChild(el('div', 'sh-note',
        names + ' の キー ' + T.length + 'つ → 次の キーまで の 動き方。さわると すぐ つきます。右の 玉が 動きの 見本。'));

      const wrap = el('div', 'ez-wrap'); body.appendChild(wrap);
      const left = el('div', 'ez-left'); wrap.appendChild(left);
      const right = el('div', 'ez-right'); wrap.appendChild(right);

      /* --- グラフ --- */
      const gbox = el('div', 'ez-graph'); left.appendChild(gbox);
      const cv = document.createElement('canvas'); gbox.appendChild(cv);
      const ball = el('div', 'ez-ball'); const lane = el('div', 'ez-lane'); lane.appendChild(ball); gbox.appendChild(lane);
      const nRow = el('div', 'ez-row'); left.appendChild(nRow);
      const tip = el('div', 'ez-tip'); left.appendChild(tip);
      const tools = el('div', 'ez-row'); left.appendChild(tools);

      const GW = 300, GH = 210, PAD = 16;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = GW * dpr; cv.height = GH * dpr; cv.style.width = GW + 'px'; cv.style.height = GH + 'px';
      const g = cv.getContext('2d');
      const X = t => PAD + t * (GW - PAD * 2), Xi = x => (x - PAD) / (GW - PAD * 2);
      const Y = v => GH - PAD - (v - YMIN) / (YMAX - YMIN) * (GH - PAD * 2);
      const Yi = y => YMIN + (GH - PAD - y) / (GH - PAD * 2) * (YMAX - YMIN);

      function draw(){
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, GW, GH);
        g.fillStyle = '#FFFEF7'; g.fillRect(0, 0, GW, GH);
        g.strokeStyle = 'rgba(30,28,20,.1)'; g.lineWidth = 1;
        for(let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(X(i / 4), PAD / 2); g.lineTo(X(i / 4), GH - PAD / 2); g.stroke(); }
        g.strokeStyle = 'rgba(30,28,20,.35)'; g.setLineDash([4, 4]);
        [0, 1].forEach(v => { g.beginPath(); g.moveTo(PAD / 2, Y(v)); g.lineTo(GW - PAD / 2, Y(v)); g.stroke(); });
        g.setLineDash([]);
        g.fillStyle = '#6B6552'; g.font = '500 11px "Zen Maru Gothic","M PLUS Rounded 1c",sans-serif';
        g.fillText('次の キー', GW - PAD - 46, Y(1) - 6);
        g.fillText('この キー', PAD + 2, Y(0) + 16);
        const f = curveFn(cur);
        g.strokeStyle = '#1E1C14'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath();
        for(let i = 0; i <= 160; i++){ const t = i / 160, x = X(t), y = Y(f(t)); i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
        if(cur.e && cur.e.type === 'bez'){
          const e = cur.e;
          g.strokeStyle = 'rgba(30,28,20,.55)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(e.x1), Y(e.y1)); g.stroke();
          g.beginPath(); g.moveTo(X(1), Y(1)); g.lineTo(X(e.x2), Y(e.y2)); g.stroke();
          [[e.x1, e.y1], [e.x2, e.y2]].forEach(([x, y]) => {
            g.fillStyle = '#E1DD60'; g.strokeStyle = '#1E1C14'; g.lineWidth = 2;
            g.beginPath(); g.arc(X(x), Y(y), 9, 0, Math.PI * 2); g.fill(); g.stroke();
          });
        }
        [[0, 0], [1, 1]].forEach(([x, y]) => {
          g.fillStyle = '#FFFEF7'; g.strokeStyle = '#1E1C14'; g.lineWidth = 2;
          g.beginPath(); g.arc(X(x), Y(y), 6, 0, Math.PI * 2); g.fill(); g.stroke();
        });
      }

      /* --- さわって 直す --- */
      let drag = null;
      cv.addEventListener('pointerdown', ev => {
        const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
        if(cur.e && cur.e.type === 'bez'){
          const e = cur.e, hs = [[e.x1, e.y1], [e.x2, e.y2]];
          let best = -1, bd = 30;
          hs.forEach(([x, y], i) => { const d = Math.hypot(X(x) - px, Y(y) - py); if(d < bd){ bd = d; best = i; } });
          if(best < 0) return;
          drag = { kind:'bez', i:best, sx:px, sy:py, ox:hs[best][0], oy:hs[best][1] };
        } else if(cur.e && cur.e.type === 'draw'){
          drag = { kind:'draw', last:null };
          paint(px, py);
        } else return;
        cv.setPointerCapture(ev.pointerId);
        beginEdit('イージングを 直す');
        ev.preventDefault();
      });
      cv.addEventListener('pointermove', ev => {
        if(!drag) return;
        const r = cv.getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top;
        if(drag.kind === 'bez'){
          // 指を 置いた 所へ とばさず、動かした 分だけ 動かす
          const nx = Math.max(0, Math.min(1, drag.ox + Xi(px) - Xi(drag.sx)));
          const ny = Math.max(-1, Math.min(2, drag.oy + Yi(py) - Yi(drag.sy)));
          if(drag.i === 0){ cur.e.x1 = +nx.toFixed(3); cur.e.y1 = +ny.toFixed(3); }
          else { cur.e.x2 = +nx.toFixed(3); cur.e.y2 = +ny.toFixed(3); }
        } else paint(px, py);
        writeKeys(T, cur); draw(); mark();
      });
      const end = () => { if(!drag) return; drag = null; writeKeys(T, cur); commitEdit(); mark(); refreshUI(); };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', end);

      /** 手描き: 指が 通った ところの 点を 書きかえる（はしは 0 と 1 に 固定） */
      function paint(px, py){
        const pts = cur.e.pts, x = Math.max(0, Math.min(1, Xi(px))), y = Math.max(-1, Math.min(2, Yi(py)));
        const i1 = Math.round(x * DRAW_N);
        const l = drag.last || { i:i1, y };
        const a0 = Math.min(l.i, i1), a1 = Math.max(l.i, i1);
        for(let i = a0; i <= a1; i++){
          const u = a1 === a0 ? 1 : (i - l.i) / (i1 - l.i);
          pts[i] = +(l.y + (y - l.y) * u).toFixed(3);
        }
        pts[0] = 0; pts[DRAW_N] = 1;
        drag.last = { i:i1, y };
      }

      /* --- 回数（循環・ぷるん） --- */
      function buildN(){
        nRow.innerHTML = '';
        const has = cur.e && (cur.e.type === 'osc' || cur.e.type === 'ela');
        nRow.style.display = has ? '' : 'none';
        if(!has) return;
        const lab = el('span', 'ez-lab', cur.e.type === 'osc' ? '行き来する 回数' : 'ふるえる 回数');
        const val = el('b', 'ez-val', cur.e.n + '回');
        const step = d => {
          edit('イージングの 回数', () => { cur.e.n = Math.max(1, Math.min(16, cur.e.n + d)); writeKeys(T, cur); });
          val.textContent = cur.e.n + '回'; draw(); mark(); refreshUI();
        };
        nRow.append(lab, mkBtn('−', () => step(-1), 'btn btn-sm ez-step'), val, mkBtn('＋', () => step(1), 'btn btn-sm ez-step'));
      }
      function buildTip(){
        const t = cur.e && cur.e.type;
        tip.textContent = t === 'bez' ? '黄色い 玉を 引っぱると 形が かわります。上に 出すと 行きすぎ、下に 出すと ため。'
          : t === 'draw' ? 'グラフに 指で 線を 描いて ください。なぞった ところだけ 書きかわります。'
          : t === 'osc' ? '2つの キーの あいだを 行ったり 来たり します。揺れの はばは キーの 値の 差です。'
          : '形を えらぶと すぐ つきます。';
      }

      /* --- 道具 --- */
      const bDraw = mkBtn('✎ 手で 描く', () => {
        // いまの 形を 下書きに して 描きはじめる
        const f = curveFn(cur), pts = [];
        for(let i = 0; i <= DRAW_N; i++) pts.push(+f(i / DRAW_N).toFixed(3));
        set({ e:{ type:'draw', pts } }, 'イージング: 手で 描く');
      }, 'btn btn-sm');
      const bBez = mkBtn('◎ 玉で 直す', () => {
        if(cur.e && cur.e.type === 'bez') return;
        set({ e:{ type:'bez', x1:.33, y1:0, x2:.67, y2:1 } }, 'イージング: 玉で 直す');
      }, 'btn btn-sm');
      const bSave = mkBtn('★ 覚える', () => {
        if(!cur.e) return setStatus('スムーズ・まっすぐ・切りかえ は 覚えなくても いつでも えらべます');
        const list = loadMy();
        if(!list.some(x => same(x, cur.e))) list.unshift(clone(cur.e));
        saveMy(list); buildMy(); setStatus('この 形を 覚えました（この 端末）');
      }, 'btn btn-sm');
      tools.append(bBez, bDraw, bSave);

      /* --- 形の 一覧 --- */
      right.appendChild(el('div', 'sh-h', '形を えらぶ'));
      const grid = el('div', 'ez-grid'); right.appendChild(grid);
      const myH = el('div', 'sh-h', '覚えた 形'); right.appendChild(myH);
      const myGrid = el('div', 'ez-grid'); right.appendChild(myGrid);
      const btns = [];
      P.forEach(p => {
        const cu = p.e ? { e:p.e } : { c:p.c };
        const b = mkBtn('', () => set(clone(cu), 'イージング: ' + p.name), 'ez-pick');
        b.append(thumb(cu, 60, 28), el('span', null, p.name));
        b._cur = cu; btns.push(b); grid.appendChild(b);
      });
      function buildMy(){
        myGrid.innerHTML = '';
        const list = loadMy();
        myH.style.display = myGrid.style.display = list.length ? '' : 'none';
        list.forEach((e, i) => {
          const cu = { e };
          const b = mkBtn('', () => set(clone(cu), 'イージング: 覚えた 形'), 'ez-pick');
          b.append(thumb(cu, 60, 28));
          const x = el('span', 'ez-del', '✕');
          x.title = 'この 形を 忘れる';
          x.onclick = ev => { ev.stopPropagation(); const L = loadMy(); L.splice(i, 1); saveMy(L); buildMy(); };
          b.appendChild(x); b._cur = cu; myGrid.appendChild(b);
        });
        mark();
      }
      function mark(){
        [...grid.children, ...myGrid.children].forEach(b => b.classList.toggle('on', !!b._cur && same(b._cur, cur)));
        bDraw.classList.toggle('on', !!(cur.e && cur.e.type === 'draw'));
        bBez.classList.toggle('on', !!(cur.e && cur.e.type === 'bez'));
      }
      function set(nc, label){
        cur = nc;
        edit(label, () => writeKeys(T, cur));
        S.playing = true;
        draw(); buildN(); buildTip(); mark(); refreshUI();
      }

      /* --- 動きの 見本（玉が 上下する） --- */
      let t0 = performance.now();
      const tick = now => {
        if(!document.body.classList.contains('sheet-open') || !ball.isConnected) return;
        const L = 1300, P2 = 450, u = ((now - t0) % (L + P2)) / L;
        const v = curveFn(cur)(Math.min(1, u));
        ball.style.bottom = `calc(${((v - YMIN) / (YMAX - YMIN) * 100).toFixed(2)}% - 9px)`;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);

      draw(); buildN(); buildTip(); buildMy(); mark();
    });
    refreshUI();
  }

  /* ---------- ボタンを 置く（「スムーズ」の よこ） ---------- */
  const btn = mkBtn('〰 イージング', open, 'btn btn-sm');
  btn.id = 'btnEase';
  btn.title = 'キーと キーの あいだの 動き方（ゆっくり 止まる・行きすぎ・ぷるん・循環・手描き）';
  const sel = document.getElementById('curveSel');
  if(sel) sel.after(btn); else document.getElementById('tlbar').appendChild(btn);
})();
