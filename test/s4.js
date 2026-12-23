/* つかんで 動かす・片づける */
(function(){
  var mat = document.getElementById('mat'), it = [].slice.call(mat.querySelectorAll('.it')), top = 20, neat = false, btn = document.getElementById('tidy');
  var one = matchMedia('(max-width:760px),(orientation:portrait)');
  it.forEach(function(e, i){
    e.style.zIndex = i + 1; var s = null;
    e.addEventListener('pointerdown', function(p){
      if(p.button || (one.matches && p.pointerType === 'touch') || p.target.closest('.memo a')) return;
      s = {x:p.clientX, y:p.clientY, l:e.offsetLeft, t:e.offsetTop}; e._moved = false; e.style.zIndex = ++top; e.setPointerCapture(p.pointerId);
    });
    e.addEventListener('pointermove', function(p){
      if(!s) return; var dx = p.clientX - s.x, dy = p.clientY - s.y;
      if(!e._moved && Math.hypot(dx, dy) < 6) return;
      e._moved = true; e.classList.add('hold');
      e.style.left = Math.max(-e.offsetWidth * .5, Math.min(mat.clientWidth - e.offsetWidth * .5, s.l + dx)) + 'px';
      e.style.top = Math.max(-e.offsetHeight * .4, Math.min(mat.clientHeight - 60, s.t + dy)) + 'px';
    });
    function up(){ s = null; e.classList.remove('hold'); setTimeout(function(){ e._moved = false; }, 0); }
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    e.addEventListener('click', function(c){ if(e._moved){ c.preventDefault(); } }, true);
    e.addEventListener('dragstart', function(d){ d.preventDefault(); });
  });
  btn.onclick = function(){
    neat = !neat; btn.textContent = neat ? 'ちらかす' : '片づける';
    if(!neat){ it.forEach(function(e){ e.setAttribute('style', e._s); }); return; }
    /* 高さを そろえて 3段に ならべる */
    var W = mat.clientWidth, H = mat.clientHeight - 90, g = 14, rows = [[], [], []], sum = [0, 0, 0];
    it.map(function(e){ return {e:e, w:e.offsetWidth, a:e.offsetWidth / e.offsetHeight}; }).sort(function(a, b){ return b.a - a.a; }).forEach(function(o){
      var k = sum.indexOf(Math.min.apply(0, sum)); rows[k].push(o); sum[k] += o.a; });
    var hh = rows.map(function(r, k){ return (W - 40 - g * (r.length - 1)) / sum[k]; }), tot = hh[0] + hh[1] + hh[2] + g * 2, f = Math.min(1, H / tot), y = 24;
    rows.forEach(function(r, k){ var h = hh[k] * f, w = sum[k] * h + g * (r.length - 1), x = (W - w) / 2;
      r.forEach(function(o){ o.e.style.setProperty('--r', '0deg'); o.e.style.left = x + 'px'; o.e.style.top = y + 'px'; if(o.e.classList.contains('memo')) o.e.style.fontSize = parseFloat(getComputedStyle(o.e).fontSize) * o.a * h / o.w + 'px';
        o.e.style.width = o.a * h + 'px'; x += o.a * h + g; }); y += h + g; });
  };
  it.forEach(function(e){ e._s = e.getAttribute('style'); });
})();
