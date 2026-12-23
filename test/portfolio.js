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
  document.getElementById('omikuji').onclick = document.getElementById('neko').onclick = function(){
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

/* 動きを 減らす 設定の人には 止めておく */
if(matchMedia('(prefers-reduced-motion: reduce)').matches)
  document.querySelectorAll('video[autoplay]').forEach(function(v){ v.removeAttribute('autoplay'); v.pause(); });

/* Bluesky の 新しい絵。読めなければ 段ごと 出さない */
(function(){
  var box = document.getElementById('recent'), flow = document.getElementById('flow'), MAX = 18;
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
          if(!m.src || flow.children.length >= MAX) return;
          var a = document.createElement('a'), r = m.ar ? m.ar.width / m.ar.height : 1, el;
          a.href = 'https://bsky.app/profile/' + p.author.handle + '/post/' + p.uri.split('/').pop();
          a.target = '_blank'; a.rel = 'noopener';
          a.style.setProperty('--r', Math.min(2.2, Math.max(.5, r)).toFixed(3));
          if(m.playlist && !matchMedia('(prefers-reduced-motion: reduce)').matches){
            el = document.createElement('video'); el.muted = el.loop = el.playsInline = true; el.poster = m.src; el.dataset.pl = m.playlist;
            el.setAttribute('aria-label', m.alt || 'Bluesky の動画'); io.observe(el);
          }else{ el = new Image(); el.loading = 'lazy'; el.src = m.src; el.alt = m.alt || 'Bluesky に載せた絵'; }
          a.appendChild(el); flow.appendChild(a);
        });
      });
      box.hidden = !flow.children.length;
    }).catch(function(){});
})();

/* 画集の 下の 小さい絵 */
(function(){
  var row = document.querySelector('.pages'), ps = [].slice.call(row.children), ts = [].slice.call(document.querySelectorAll('.thumbs button'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mark(i){ ts.forEach(function(t, k){ t.setAttribute('aria-current', k === i); }); }
  function now(){
    if(row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) return ps.length - 1;
    var best = 0, d = 1e9;
    ps.forEach(function(p, i){ var v = Math.abs(p.offsetLeft - ps[0].offsetLeft - row.scrollLeft); if(v < d){ d = v; best = i; } });
    return best;
  }
  ts.forEach(function(t, i){ t.onclick = function(){ row.scrollTo({left:ps[i].offsetLeft - ps[0].offsetLeft, behavior:still ? 'auto' : 'smooth'}); }; });
  row.addEventListener('scroll', function(){ mark(now()); }, {passive:true});
  mark(0);
})();

/* 猫：さわると びっくりする */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var b = document.getElementById('neko'), im = b.querySelector('img');
  b.addEventListener('pointerenter', function(){ im.src = 'neko2.webp'; });
  b.addEventListener('pointerleave', function(){ im.src = 'neko.webp'; });
})();
