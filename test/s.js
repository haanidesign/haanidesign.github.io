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
  function pic(s, a){ var i = new Image(); i.src = s; i.alt = a; return i; }
  function go(i){
    at = (i + it.length) % it.length; var x = it[at].dataset; body.textContent = ''; body.scrollTop = 0;
    body.classList.toggle('pages', !!x.pages); d.querySelector('p').textContent = x.title;
    if(x.pages) x.pages.split(',').forEach(function(s, k){ body.appendChild(pic(s, (k + 1) + 'ページ目')); });
    else if(x.video){ var v = document.createElement('video'); v.src = x.video; v.controls = v.playsInline = true; body.appendChild(v); v.play().catch(function(){}); }
    else body.appendChild(pic(x.src, x.title));
    if(!d.open){ d.showModal(); document.documentElement.style.overflow = 'hidden'; }
  }
  it.forEach(function(e, i){ e.addEventListener('click', function(){ if(!e._moved) go(i); }); });
  d.addEventListener('close', function(){ body.textContent = ''; document.documentElement.style.overflow = ''; });
  d.querySelector('.sv-bar button').onclick = function(){ d.close(); };
  d.querySelector('.p').onclick = function(){ go(at - 1); }; d.querySelector('.n').onclick = function(){ go(at + 1); };
  body.onclick = function(e){ if(e.target === body) d.close(); };
  d.addEventListener('keydown', function(e){ e.stopPropagation(); if(e.target.tagName === 'VIDEO') return; if(e.key === 'ArrowLeft') go(at - 1); if(e.key === 'ArrowRight') go(at + 1); });
  return go;
})();
if(STILL) document.querySelectorAll('video[autoplay]').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); });

/* 重い動画は、見えた ときだけ 読んで 流す */
/* スマホでは 流さず、押したときだけ 見せる */
if(!STILL && !matchMedia("(max-width:760px),(orientation:portrait),(max-height:520px)").matches) (function(){
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ var v = e.target;
    if(e.isIntersecting){ if(!v.src) v.src = v.dataset.lz; v.play().catch(function(){}); } else v.pause(); }); }, {rootMargin:'120px'});
  document.querySelectorAll('video[data-lz]').forEach(function(v){ io.observe(v); });
})();

/* たて画面では 動画の 止め絵を 顔が 見える ものに */
if(matchMedia("(max-width:760px),(orientation:portrait)").matches) document.querySelectorAll("video[data-ps]").forEach(function(v){v.poster=v.dataset.ps;});
