/* 右とじの 雑誌。左の はしから めくる */
(function(){
  var m = document.getElementById('mag'), L = [].slice.call(m.children), at = 0, n = L.length, one = matchMedia('(max-width:760px),(orientation:portrait)');
  function show(){
    L.forEach(function(l, i){
      l.classList.toggle('on', i < at); l.style.zIndex = i < at ? i + 1 : n - i;
      l.children[0].inert = !one.matches && i !== at; l.children[1].inert = !one.matches && i !== at - 1;
    });
    m.classList.toggle('first', at === 0); m.classList.toggle('end', at === n);
    document.getElementById('mc').textContent = at === 0 ? '表紙' : at === n ? '裏表紙' : at * 2 + '・' + (at * 2 + 1) + 'ページ';
    document.getElementById('mn').disabled = at === n; document.getElementById('mp').disabled = at === 0;
  }
  function go(i){ at = Math.max(0, Math.min(n, i)); show(); }
  document.getElementById('mn').onclick = function(){ go(at + 1); }; document.getElementById('mp').onclick = function(){ go(at - 1); };
  document.querySelectorAll('[data-to]').forEach(function(a){ a.tabIndex = 0; a.setAttribute('role','button');
    function f(e){ e.stopPropagation(); if(one.matches) L[a.dataset.to].scrollIntoView({behavior:STILL ? 'auto' : 'smooth'}); else go(+a.dataset.to); }
    a.onclick = f; a.onkeydown = function(e){ if(e.key === 'Enter') f(e); }; });
  addEventListener('keydown', function(e){ if(document.querySelector('.sv[open]')) return; if(e.key === 'ArrowLeft') go(at + 1); if(e.key === 'ArrowRight') go(at - 1); });
  m.addEventListener('click', function(e){ if(one.matches || e.target.closest('a,button')) return; var r = m.getBoundingClientRect(); go(e.clientX < r.left + r.width / 2 ? at + 1 : at - 1); });
  var x = null; m.addEventListener('touchstart', function(e){ x = e.touches[0].clientX; }, {passive:true});
  m.addEventListener('touchend', function(e){ var d = e.changedTouches[0].clientX - x; if(!one.matches && Math.abs(d) > 50) go(at + (d > 0 ? 1 : -1)); }, {passive:true});
  one.addEventListener('change', show); show();
})();
