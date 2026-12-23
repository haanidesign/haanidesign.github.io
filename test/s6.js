/* 線路を 駅に あわせて ひき、電車を 走らせる */
(function(){
  var line = document.getElementById('line'), svg = document.getElementById('rail'), bed = svg.children[0], run = svg.children[1], train = document.getElementById('train');
  var st = [].slice.call(document.querySelectorAll('.st')), len = 0, tab = [], one = matchMedia('(max-width:760px),(orientation:portrait)');
  var SKY = [['#CDEAF5','#1d2430'],['#BFE3F2','#1d2430'],['#D6EFD8','#1d2430'],['#FFF0C2','#1d2430'],['#FFD3B8','#1d2430'],['#C79BC4','#1d2430'],['#232A54','#ffffff']], cur = -1;
  function draw(){
    var W = line.clientWidth, H = line.clientHeight, y0 = st[1].offsetTop - 40, d, m = one.matches;
    if(m) d = 'M' + W * .5 + ' ' + y0 + ' C' + W * .5 + ' ' + (y0 + 60) + ' 38 ' + (y0 - 10) + ' 38 ' + (y0 + 90) + ' L38 ' + (H - 40);
    else{
      d = 'M' + -400 + ' ' + (y0 + 10) + ' L' + W * .55 + ' ' + (y0 + 10); var px = W * .55, py = y0 + 10;
      st.slice(1).forEach(function(s, i){ var x = i % 2 ? W * .18 : W * .82, y = s.offsetTop + s.offsetHeight / 2; var h = (y - py) / 2; d += ' C' + (i ? px : x) + ' ' + (i ? py + h : py) + ' ' + x + ' ' + (i ? y - h : y - h * .8) + ' ' + x + ' ' + y; px = x; py = y; });
      d += ' L' + px + ' ' + (H - 20);
    }
    bed.setAttribute('d', d); run.setAttribute('d', d); len = run.getTotalLength(); run.style.strokeDasharray = len;
    tab = []; for(var i = 0; i <= 400; i++){ var p = run.getPointAtLength(len * i / 400); tab.push([p.y, p.x]); }
    tick();
  }
  function tick(){
    var goal = scrollY - line.offsetTop + innerHeight * .55, i = 0, m = one.matches;
    var end = document.documentElement.scrollHeight - innerHeight; if(scrollY > end - 4) goal = 1e9;
    if(!m && goal < tab[0][0] + 2){ i = Math.max(0, Math.min(1, scrollY / Math.max(1, tab[0][0] - innerHeight * .55))) * 60; i = Math.min(i, 60); while(i > 1 && tab[Math.floor(i)][1] > line.clientWidth * .5) i--; i = Math.floor(i); }
    else while(i < 400 && tab[i][0] < goal) i++;
    var p = run.getPointAtLength(len * i / 400), q = run.getPointAtLength(Math.min(len, len * i / 400 + 4)), a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    if(a > 90) a -= 180;
    train.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px) rotate(' + (m ? 0 : a * .35) + 'deg)';
    run.style.strokeDashoffset = len - len * i / 400;
    var k = 0; st.forEach(function(s, n){ if(s.getBoundingClientRect().top < innerHeight * .5) k = n; }); if(goal === 1e9) k = 6;
    if(k !== cur){ cur = k; document.body.style.backgroundColor = SKY[k][0]; document.body.style.color = SKY[k][1]; }
  }
  addEventListener('scroll', tick, {passive:true}); addEventListener('load', draw);
  if(window.ResizeObserver) new ResizeObserver(draw).observe(line); draw();
})();
