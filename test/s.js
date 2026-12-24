var STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* 見本の 行き来 */
(function(){
  var L = ['portfolio','index','s3','s4','s5','s6'], me = L.indexOf(location.pathname.split('/').pop().replace('.html',''));
  if(me < 0 || L[me] === 'index') return;
  function to(i){ i = L[i % 6]; return i === 'index' ? './' : i + '.html'; }
  var b = document.createElement('div'); b.className = 'sbar';
  b.innerHTML = '<a href="' + to(me + 5) + '" aria-label="前の見本">‹</a><b>見本 ' + (me + 1) + ' / 6</b><a href="' + to(me + 1) + '" aria-label="次の見本">›</a><a href="list.html">一覧</a>';
  document.body.appendChild(b);
})();
/* 大きく見る */
var show = (function(){
  if(document.getElementById('view')) return;
  var d = document.createElement('dialog'); d.className = 'sv'; d.setAttribute('aria-label','作品を大きく見る');
  d.innerHTML = '<div class="sv-bar"><p></p><button>閉じる</button></div><div class="sv-body"></div><button class="sv-n p" aria-label="前の作品">‹</button><button class="sv-n n" aria-label="次の作品">›</button>';
  document.body.appendChild(d);
  var body = d.children[1], it = [].slice.call(document.querySelectorAll('[data-src],[data-pages],[data-video]')), at = 0;
  /* 大きさが わかってから、ぽんっと 出す */
  function pop(e, ev){ e.classList.add('wait'); e.addEventListener(ev, function(){ e.classList.remove('wait'); }, {once:true}); e.addEventListener('error', function(){ e.classList.remove('wait'); }, {once:true}); return e; }
  function pic(s, a){ var i = pop(new Image(), 'load'); i.src = s; i.alt = a; return i; }
  function go(i){
    at = (i + it.length) % it.length; var x = it[at].dataset; body.textContent = ''; body.scrollTop = 0;
    body.classList.toggle('pages', !!x.pages); d.querySelector('p').textContent = x.title;
    if(x.pages) x.pages.split(',').forEach(function(s, k){ body.appendChild(pic(s, (k + 1) + 'ページ目')); });
    else if(x.video){ var v = pop(document.createElement('video'), 'loadedmetadata'); v.src = x.video; v.controls = v.playsInline = v.muted = true; body.appendChild(v); v.play().catch(function(){}); }
    else body.appendChild(pic(x.src, x.title));
    if(!d.open){ d.showModal(); document.documentElement.style.overflow = 'hidden'; }
  }
  it.forEach(function(e, i){ e.addEventListener('click', function(){ if(e._moved) return; var b = e.getBoundingClientRect(); d.style.setProperty('--px', b.left + b.width / 2 - innerWidth / 2 + 'px'); d.style.setProperty('--py', b.top + b.height / 2 - innerHeight / 2 + 'px'); go(i); }); });
  d.addEventListener('close', function(){ if(d.open) return; body.textContent = ''; document.documentElement.style.overflow = ''; });
  d.querySelector('.sv-bar button').onclick = function(){ d.close(); };
  function step(n){ d.style.setProperty('--px', n * 40 + 'vw'); d.style.setProperty('--py', '0px'); var k = 1, L = it.length, src = it[at].dataset.src;
    while(src && k < L && it[(at + n * k + L * 2) % L].dataset.src === src) k++;   // 同じ 絵が 続く ときは とばす
    go(at + n * k); }
  d.querySelector('.p').onclick = function(){ step(-1); }; d.querySelector('.n').onclick = function(){ step(1); };
  body.onclick = function(e){ if(e.target === body) d.close(); };
  d.addEventListener('keydown', function(e){ e.stopPropagation(); if(e.target.tagName === 'VIDEO') return; if(e.key === 'ArrowLeft') step(-1); if(e.key === 'ArrowRight') step(1); });
  return go;
})();
if(STILL) document.querySelectorAll('video[autoplay]').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); });

/* 動画は ふだん 止め絵。マウスを のせた ものだけ 動かす。押すと 大きく 見られる */
(function(){
  var small = matchMedia('(max-width:760px),(orientation:portrait),(max-height:520px)'), tate = matchMedia('(max-width:760px),(orientation:portrait)');
  var all = [].slice.call(document.querySelectorAll('video[data-lz]'));
  function stop(v){ v.pause(); if(v.hasAttribute('src')){ v.removeAttribute('src'); v.load(); } }
  function play(v){ if(STILL || small.matches) return; all.forEach(function(o){ if(o !== v) stop(o); }); if(!v.hasAttribute('src')) v.src = v.dataset.lz; v.play().catch(function(){}); }
  function set(){ all.forEach(function(v){ var po = tate.matches && v.dataset.ps || v.dataset.po; if(v.getAttribute('poster') !== po) v.poster = po; stop(v); }); }
  all.forEach(function(v){
    var k = v.closest('.k') || v; v.dataset.po = v.getAttribute('poster') || '';
    k.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') play(v); });
    k.addEventListener('pointerleave', function(){ stop(v); });
    k.addEventListener('click', function(){ stop(v); });
  });
  set(); [small, tate].forEach(function(m){ m.addEventListener && m.addEventListener('change', set); });
})();

/* 魔王の コマ: 開くたびに 3枚の どれか。続けて 同じのは 出さない */
(function(){
  var m = document.querySelector('.mao'), old = 0, n; if(!m) return;
  try{ old = +sessionStorage.getItem('mao') || 0; }catch(e){}
  do{ n = 1 + Math.floor(Math.random() * 3); }while(n === old);
  m.dataset.n = n; try{ sessionStorage.setItem('mao', n); }catch(e){}
})();

/* メール: 押すと ふきだしで 開く。アドレスは その時に 組み立てる */
(function(){
  var b = document.querySelectorAll('.ml'); if(!b.length) return;
  var d, t, ad;
  function make(){
    ad = ['haanidesign', 'gmail.com'].join(String.fromCharCode(64));
    d = document.createElement('dialog'); d.className = 'mlb'; d.setAttribute('aria-label', 'メールアドレス');
    d.innerHTML = '<div class="mlf"><p></p><div><button class="mc">コピー</button><a>メールを書く</a></div><button class="mx" aria-label="閉じる"></button></div>';
    d.querySelector('p').textContent = ad; d.querySelector('a').href = 'mailto:' + ad;
    document.body.appendChild(d);
    var c = d.querySelector('.mc');
    function say(s){ c.textContent = s; clearTimeout(t); t = setTimeout(function(){ c.textContent = 'コピー'; }, 1800); }
    function pick(){ var r = document.createRange(), g = getSelection(); r.selectNodeContents(d.querySelector('p')); g.removeAllRanges(); g.addRange(r); var ok = false; try{ ok = document.execCommand('copy'); }catch(e){} say(ok ? 'コピーした' : '長押しで'); }
    c.onclick = function(){ if(navigator.clipboard) navigator.clipboard.writeText(ad).then(function(){ say('コピーした'); }, pick); else pick(); };
    d.querySelector('.mx').onclick = function(){ d.close(); };
    d.onclick = function(e){ if(e.target === d) d.close(); };
  }
  b.forEach(function(x){ x.onclick = function(){ if(!d) make(); d.showModal(); }; });
})();
