/* たての スクロールを 横の 歩きに かえる */
(function(){
  var hall = document.getElementById('hall'), tr = document.getElementById('track'), nk = document.getElementById('nk'), max = 0, last = 0, t;
  function size(){ max = tr.scrollWidth - innerWidth; hall.style.height = max + innerHeight + 'px'; move(); }
  function move(){
    var x = Math.max(0, Math.min(max, scrollY)); tr.style.transform = 'translate3d(' + -x + 'px,0,0)';
    if(!STILL && Math.abs(x - last) > 1){ nk.style.transform = 'scaleX(' + (x > last ? -1 : 1) + ') translateY(' + -Math.abs(Math.sin(x / 38)) * 12 + 'px)'; clearTimeout(t); t = setTimeout(function(){ nk.style.transform = nk.style.transform.replace(/ translateY.*/, ''); }, 160); }
    last = x;
  }
  addEventListener('scroll', move, {passive:true}); addEventListener('resize', size); addEventListener('load', size);
  if(window.ResizeObserver) new ResizeObserver(size).observe(tr);
  /* 横の ホイール・矢印キー・Tab でも 歩ける */
  addEventListener('wheel', function(e){ if(Math.abs(e.deltaX) > Math.abs(e.deltaY) && !document.querySelector('.sv[open]')){ e.preventDefault(); scrollBy(0, e.deltaX); } }, {passive:false});
  addEventListener('keydown', function(e){ if(document.querySelector('.sv[open]')) return; var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if(d) scrollBy({top:d * innerWidth * .6, behavior:STILL ? 'auto' : 'smooth'}); });
  tr.addEventListener('focusin', function(e){ if(!e.target.matches(':focus-visible')) return; tr.parentNode.scrollLeft = 0; var r = e.target.getBoundingClientRect(); scrollBy({top:r.left + r.width / 2 - innerWidth / 2}); });
  var sx = null, sy; tr.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive:true});
  tr.addEventListener('touchmove', function(e){ var x = e.touches[0].clientX, dx = sx - x; if(Math.abs(dx) > Math.abs(e.touches[0].clientY - sy)){ scrollBy(0, dx * 1.6); sx = x; } }, {passive:true});
  size();
})();
