/* キャラクター選択 */
(function(){
  var root = document.getElementById('chara'), list = root.querySelector('.c-list');
  var face = root.querySelector('.c-face');
  function show(i){
    var c = CHARS[i];
    root.style.setProperty('--c', c.col);
    root.querySelector('.c-sub').textContent = c.sub;
    root.querySelector('.c-en span').textContent = c.en1;
    root.querySelector('.c-en b').textContent = c.en2;
    root.querySelector('.c-name').textContent = c.name;
    root.querySelector('.c-line').textContent = c.line;
    root.querySelector('.c-tags').innerHTML = c.tags.map(function(t){ return '<li></li>'; }).join('');
    root.querySelectorAll('.c-tags li').forEach(function(li, k){ li.textContent = c.tags[k]; });
    var dl = root.querySelector('.c-prof dl'); dl.innerHTML = '';
    c.prof.forEach(function(r){
      var dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = r.k; dd.textContent = r.v; dl.appendChild(dt); dl.appendChild(dd);
    });
    root.querySelector('.c-sei').textContent = c.seikaku;
    root.querySelector('.c-ep').textContent = 'EP.' + String(c.ep).padStart(2,'0') + '〜';
    face.src = 'aku/' + c.id + '.jpg'; face.alt = c.name;
    face.classList.remove('pop'); void face.offsetWidth; face.classList.add('pop');
    list.querySelectorAll('button').forEach(function(b, k){ b.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
  }
  CHARS.forEach(function(c, i){
    var b = document.createElement('button');
    b.setAttribute('role','tab'); b.setAttribute('aria-label', c.name); b.style.setProperty('--c', c.col);
    b.innerHTML = '<img alt="" loading="lazy">'; b.querySelector('img').src = 'aku/' + c.id + '.jpg';
    b.addEventListener('click', function(){ show(i); });
    list.appendChild(b);
  });
  show(0);
})();
