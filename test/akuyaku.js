/* キャラクター選択（ゲーム風） */
(function(){
  var root = document.getElementById('chara'); if(!root) return;
  var FULL = {silva:1, irina:1, lucian:1};
  var list = root.querySelector('.s-list'), img = root.querySelector('.s-full');
  function q(sel){ return root.querySelector(sel); }
  function show(i){
    var c = CHARS[i];
    root.style.setProperty('--c', c.col);
    q('.s-sub em').textContent = c.sub;
    q('.s-en').textContent = c.en1;
    q('.s-name').textContent = c.name;
    q('.s-quote').textContent = c.line;
    var ul = q('.s-tags'); ul.innerHTML = '';
    c.tags.forEach(function(t){ var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    q('.s-sei').textContent = c.seikaku;
    var dl = q('.s-prof'); dl.innerHTML = '';
    c.prof.forEach(function(r){ var dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = r.k; dd.textContent = r.v; dl.appendChild(dt); dl.appendChild(dd); });
    q('.s-epn').textContent = '第' + c.ep + '話';
    img.src = FULL[c.id] ? 'aku/full_' + c.id + '.png' : 'aku/' + c.id + '.jpg';
    img.classList.toggle('face', !FULL[c.id]); img.alt = c.name;
    img.classList.remove('pop'); void img.offsetWidth; img.classList.add('pop');
    list.querySelectorAll('button').forEach(function(b, k){ b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
  }
  CHARS.forEach(function(c, i){
    var b = document.createElement('button');
    b.setAttribute('role','tab'); b.setAttribute('aria-label', c.name);
    b.innerHTML = '<span><img alt="" loading="lazy"></span><small></small>';
    b.querySelector('img').src = 'aku/' + c.id + '.jpg';
    b.querySelector('small').textContent = c.en1;
    b.addEventListener('click', function(){ show(i); });
    list.appendChild(b);
  });
  addEventListener('keydown', function(e){
    var r = root.getBoundingClientRect(); if(r.top > innerHeight/2 || r.bottom < innerHeight/2) return;
    var cur = [].findIndex.call(list.children, function(b){ return b.getAttribute('aria-selected') === 'true'; });
    if(e.key === 'ArrowRight') show((cur + 1) % CHARS.length);
    if(e.key === 'ArrowLeft') show((cur - 1 + CHARS.length) % CHARS.length);
  });
  show(1);
})();
