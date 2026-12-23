var STILL;
/* 押した作品を 大きく見る */
(function(){
  var view = document.getElementById('view'), body = document.getElementById('vBody'), title = document.getElementById('vTitle');
  var items = [].slice.call(document.querySelectorAll('[data-src],[data-pages],[data-video]'));
  var at = 0;
  function img(src, alt){ var e = new Image(); e.src = src; e.alt = alt; return e; }
  function show(i){
    at = (i + items.length) % items.length;
    var d = items[at].dataset;
    body.textContent = ''; body.scrollTop = 0;
    body.classList.toggle('pages', !!d.pages);
    title.textContent = d.title;
    if(d.pages) d.pages.split(',').forEach(function(s, k){ body.appendChild(img(s, (k + 1) + 'ページ目')); });
    else if(d.video){
      var v = document.createElement('video');
      v.src = d.video; v.controls = true; v.playsInline = true; body.appendChild(v);
      v.play().catch(function(){});
    }
    else body.appendChild(img(d.src, d.title));
  }
  items.forEach(function(el, i){ el.addEventListener('click', function(){ show(i); view.showModal(); document.documentElement.style.overflow = 'hidden'; }); });
  view.addEventListener('close', function(){ body.textContent = ''; document.documentElement.style.overflow = ''; });
  document.getElementById('vClose').onclick = function(){ view.close(); };
  document.getElementById('vPrev').onclick = function(){ show(at - 1); };
  document.getElementById('vNext').onclick = function(){ show(at + 1); };
  body.addEventListener('click', function(e){ if(e.target === body) view.close(); });
  view.addEventListener('keydown', function(e){
    if(e.target.tagName === 'VIDEO') return;
    if(e.key === 'ArrowLeft') show(at - 1);
    if(e.key === 'ArrowRight') show(at + 1);
  });
  /* おまかせ：絵と アニメと 漫画から 1つ */
  document.getElementById('neko').onclick = function(){
    var n; do{ n = Math.floor(Math.random() * items.length); }while(n === at);
    show(n); view.showModal(); document.documentElement.style.overflow = 'hidden';
  };
  var x = null, y = 0;
  body.addEventListener('touchstart', function(e){ x = e.touches.length > 1 ? null : e.touches[0].clientX; y = e.touches[0].clientY; }, {passive:true});
  body.addEventListener('touchend', function(e){
    if(x === null) return;
    var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; x = null;
    if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2 && e.target.tagName !== 'VIDEO') show(at + (dx < 0 ? 1 : -1));
  }, {passive:true});
})();

STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
if(STILL) document.querySelectorAll('video[autoplay]').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); });

/* 最初の画面：絵と 色を きりかえる */
(function(){
  var stage = document.querySelector('.stage'), sc = [].slice.call(stage.querySelectorAll('.scene')), pk = [].slice.call(stage.querySelectorAll('.picks button:not(.stop)'));
  var now = stage.querySelector('.now'), stop = stage.querySelector('.stop'), at = 0, seen = true, run = !STILL, timer, end;
  function ink(el){ return getComputedStyle(el).getPropertyValue('--fg').trim(); }
  function go(i){
    i = (i + sc.length) % sc.length; if(i === at) return;
    clearTimeout(end);
    sc.forEach(function(s, k){ s.classList.remove('in'); s.classList.toggle('on', k === at); s.setAttribute('aria-hidden', k !== i); });
    var next = sc[i]; at = i;
    void next.offsetWidth; next.classList.add('in');
    var c = i === 2 ? '#1E1C14' : ink(next);
    stage.style.setProperty('--st', c); stage.dataset.ink = c; dispatchEvent(new Event('ink'));
    now.textContent = next.dataset.title; now.href = next.dataset.href;
    pk.forEach(function(b, k){ b.setAttribute('aria-current', k === i); });
    end = setTimeout(function(){ sc.forEach(function(s, k){ s.classList.remove('in'); s.classList.toggle('on', k === at); }); }, STILL ? 0 : 1050);
  }
  function plan(){ clearInterval(timer); if(run && seen && !document.hidden) timer = setInterval(function(){ if(!document.getElementById('view').open) go(at + 1); }, 5000); }
  function label(){ stop.textContent = run ? 'とめる' : 'うごかす'; }
  pk.forEach(function(b, k){ b.onclick = function(){ go(k); plan(); }; });
  stop.onclick = function(){ run = !run; label(); plan(); };
  new IntersectionObserver(function(e){ seen = e[0].isIntersecting; plan(); }).observe(stage);
  document.addEventListener('visibilitychange', plan);
  var x = null; stage.addEventListener('touchstart', function(e){ x = e.touches[0].clientX; }, {passive:true});
  stage.addEventListener('touchend', function(e){ if(x === null) return; var d = e.changedTouches[0].clientX - x; x = null; if(Math.abs(d) > 50){ go(at + (d < 0 ? 1 : -1)); plan(); } }, {passive:true});
  label();
})();

/* 上の文字の色と、猫の ひとこと */
(function(){
  var head = document.querySelector('.head'), neko = document.getElementById('neko'), im = neko.querySelector('img'), fuki = neko.querySelector('.fuki');
  var secs = [].slice.call(document.querySelectorAll('main > section'));
  var say = {manga:'1話から、どうぞ', shorts:'4ページで読めるよ', illust:'横にながれるよ', anime:'音も出るよ', about:'押すと、おまかせで1つ見られるよ'};
  var links = [].slice.call(document.querySelectorAll('.head nav a')), old = '', small = matchMedia('(max-width:760px),(max-width:1200px) and (orientation:portrait)');
  function tick(){
    var cur = secs[0], low = secs[0];
    secs.forEach(function(s){ var t = s.getBoundingClientRect().top; if(t <= 60) cur = s; if(t <= innerHeight * .6) low = s; });
    head.style.setProperty('--hd', cur.dataset.ink || '#1E1C14');
    document.body.classList.toggle('past', scrollY > 40);
    links.forEach(function(a){ a.setAttribute('aria-current', a.hash === '#' + (cur.id === 'shorts' ? 'manga' : cur.id)); });
    neko.classList.toggle('up', low !== secs[0]);
    if(low.id !== old){ old = low.id; if(!small.matches && say[old]) fuki.textContent = say[old]; }
  }
  addEventListener('scroll', tick, {passive:true}); addEventListener('resize', tick); addEventListener('ink', tick); tick();
  if(!STILL){
    addEventListener('load', function(){ im.src = 'neko.webp'; });
    neko.addEventListener('pointerenter', function(){ im.src = 'neko2.webp'; });
    neko.addEventListener('pointerleave', function(){ im.src = 'neko.webp'; });
  }
})();

/* 悪役令嬢：表紙の いれかえと 人物 */
(function(){
  var cs = document.querySelectorAll('.covers img');
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) cs[1].classList.toggle('on', e.target.dataset.cover === '1'); }); }, {rootMargin:'-49% 0px -49%'});
  document.querySelectorAll('.part').forEach(function(p){ io.observe(p); });
  var fs = [].slice.call(document.querySelectorAll('.faces button')), who = document.querySelector('.who');
  function pick(b){ fs.forEach(function(f){ f.setAttribute('aria-pressed', f === b); }); who.children[0].textContent = b.dataset.name; who.children[1].textContent = b.dataset.line; }
  fs.forEach(function(b){ b.onclick = function(){ pick(b); }; }); pick(fs[0]);
})();

/* イラストの 川：まん中の絵の色に なる */
var river = (function(){
  var row = document.getElementById('river'), box = document.getElementById('illust'), tk = document.getElementById('ticks'), cur = -1;
  function near(){
    var mid = row.scrollLeft + row.clientWidth * .5, best = 0, d = 1e9;
    if(row.scrollLeft < 8) return 0;
    [].forEach.call(row.children, function(c, i){ var v = Math.abs(c.offsetLeft - row.offsetLeft + c.offsetWidth / 2 - mid); if(v < d){ d = v; best = i; } });
    return best;
  }
  function mark(){
    var i = near(); if(i === cur) return; cur = i;
    box.style.backgroundColor = row.children[i].dataset.c || '#F4F1E4';
    [].forEach.call(tk.children, function(t, k){ t.classList.toggle('on', k === i); });
  }
  function build(){ tk.textContent = ''; for(var i = 0; i < row.children.length; i++) tk.appendChild(document.createElement('i')); cur = -1; mark(); }
  row.addEventListener('scroll', mark, {passive:true});
  document.querySelectorAll('.arrows button').forEach(function(b){ b.onclick = function(){ row.scrollBy({left:b.dataset.d * row.clientWidth * .55, behavior:STILL ? 'auto' : 'smooth'}); }; });
  /* マウスは つかんで 流せる。動かした ときは 開かない */
  var sx = null, sl = 0, moved = false;
  row.addEventListener('pointerdown', function(e){ if(e.pointerType !== 'mouse' || e.button) return; sx = e.clientX; sl = row.scrollLeft; moved = false; });
  addEventListener('pointermove', function(e){ if(sx === null) return; var d = e.clientX - sx; if(Math.abs(d) > 5){ moved = true; row.classList.add('drag'); row.scrollLeft = sl - d; } });
  addEventListener('pointerup', function(){ sx = null; row.classList.remove('drag'); });
  row.addEventListener('click', function(e){ if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  row.addEventListener('dragstart', function(e){ e.preventDefault(); });
  build();
  return {row:row, build:build};
})();

/* Bluesky の 新しい絵を 川の つづきに 流す。読めなければ 足さない */
(function(){
  var n = 0, MAX = 18, HS = [.7, .56, .82, .62, .74];
  function media(e){
    if(!e) return [];
    if(e.$type === 'app.bsky.embed.images#view') return (e.images || []).map(function(i){ return {src:i.thumb || i.fullsize, alt:i.alt, ar:i.aspectRatio}; });
    if(e.$type === 'app.bsky.embed.video#view') return [{src:e.thumbnail, alt:e.alt, ar:e.aspectRatio, playlist:e.playlist}];
    if(e.$type === 'app.bsky.embed.recordWithMedia#view') return media(e.media);
    return [];
  }
  var hls = null;
  function loadHls(){
    return hls || (hls = new Promise(function(ok, ng){
      var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';
      s.onload = ok; s.onerror = ng; document.head.appendChild(s);
    }));
  }
  var io = new IntersectionObserver(function(es){ es.forEach(function(en){
    var v = en.target; if(!en.isIntersecting){ v.pause(); return; }
    if(v._on){ v.play().catch(function(){}); return; }
    v._on = true;
    function native(){ if(v.canPlayType('application/vnd.apple.mpegurl')){ v.src = v.dataset.pl; v.play().catch(function(){}); } }
    loadHls().then(function(){
      if(window.Hls && Hls.isSupported()){ var h = new Hls({maxBufferLength:10}); h.loadSource(v.dataset.pl); h.attachMedia(v); v.play().catch(function(){}); }
      else native();
    }).catch(native);
  }); }, {rootMargin:'100px'});

  fetch('https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=haanidesign.bsky.social&limit=40&filter=posts_with_media')
    .then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(d){
      (d.feed || []).forEach(function(it){
        var p = it.post;
        if(it.reason || !p || it.reply) return;
        media(p.embed).forEach(function(m){
          if(!m.src || n >= MAX) return;
          var a = document.createElement('a'), r = m.ar ? m.ar.width / m.ar.height : 1, el;
          a.href = 'https://bsky.app/profile/' + p.author.handle + '/post/' + p.uri.split('/').pop();
          a.target = '_blank'; a.rel = 'noopener';
          a.style.setProperty('--r', Math.min(2.2, Math.max(.5, r)).toFixed(3));
          if(m.playlist && !STILL){
            el = document.createElement('video'); el.muted = el.loop = el.playsInline = true; el.poster = m.src; el.dataset.pl = m.playlist;
            el.setAttribute('aria-label', m.alt || 'Bluesky の動画'); io.observe(el);
          }else{ el = new Image(); el.loading = 'lazy'; el.src = m.src; el.alt = m.alt || 'Bluesky に載せた絵'; }
          a.style.setProperty('--h', r < .9 ? HS[n % 5] + .16 : HS[n % 5]); n++;
          a.appendChild(el); river.row.appendChild(a);
        });
      });
      if(n) river.build();
    }).catch(function(){});
})();

