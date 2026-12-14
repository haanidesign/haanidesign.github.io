/* 左の 道具の なかま（入れる／もじ／うごかす／おと／レイヤー／しあげ）を たたむ。

   道具が 25こ あって、たてに ならべると 画面の 2倍の 長さに なる。
   見出しを おすと その なかまだけ ひらいて、ほかは たたむ ―― これで
   ぜんぶの 見出しが いつも 見えて、スクロール しないで さがせる。
   下の「ぜんぶ ひらく」で、まえの ように ぜんぶ 出した ままにも できる。
   えらんだ ものは この 端末に おぼえて おく。
   たたむのは 左に たてに ならぶ とき だけ（CSS が そう して いる）。 */
/* なかまの 数が 変わったので しまい場所も 新しく。12こ なら ぜんぶ 出しても ほぼ 入るので、はじめは ぜんぶ ひらく */
const KEY = 'sougou-kobo.toolgroup2';
let st = { open: 0, all: true };
try{ st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); }catch(_){}
const save = () => { try{ localStorage.setItem(KEY, JSON.stringify(st)); }catch(_){} };

export function initToolGroups(){
  const T = document.getElementById('tools');
  if(!T) return;
  const heads = [...T.querySelectorAll('.toolhead')];
  if(!heads.length) return;
  /* 見出し → その 下の 道具（つぎの 見出しまで） */
  const members = heads.map(h => {
    const out = [];
    for(let n = h.nextElementSibling; n && !n.classList.contains('toolhead'); n = n.nextElementSibling){
      if(n.classList.contains('tool')) out.push(n);
    }
    return out;
  });
  if(!(st.open >= 0 && st.open < heads.length)) st.open = 0;

  const all = document.createElement('button');
  all.type = 'button';
  all.className = 'toolall';
  T.appendChild(all);

  function paint(){
    heads.forEach((h, i) => {
      const open = st.all || i === st.open;
      h.classList.toggle('open', open);
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
      members[i].forEach(b => b.classList.toggle('shut', !open));
      /* たたんだ 中に つかって いる 道具（黄色）が あれば、見出しに しるしを 出す */
      h.classList.toggle('has-on', !open && members[i].some(b => b.classList.contains('on')));
    });
    all.textContent = st.all ? 'ひとつずつ ひらく' : 'ぜんぶ ひらく';
    all.title = st.all ? 'おした なかま だけ ひらいて、ほかは たたむ' : 'ぜんぶの 道具を 出した ままに する';
  }

  heads.forEach((h, i) => {
    h.setAttribute('role', 'button');
    h.tabIndex = 0;
    const go = () => {
      if(st.all) return;            // ぜんぶ ひらいて いる ときは 見出しは 目じるし だけ
      st.open = i; save(); paint();
      h.scrollIntoView({ block: 'nearest' });
    };
    h.addEventListener('click', go);
    h.addEventListener('keydown', (e) => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });
  all.addEventListener('click', () => { st.all = !st.all; save(); paint(); });

  /* 道具の「つかって いる」しるし（.on）が 変わったら 見出しの しるしも 直す */
  new MutationObserver(() => {
    heads.forEach((h, i) => h.classList.toggle('has-on',
      !h.classList.contains('open') && members[i].some(b => b.classList.contains('on'))));
  }).observe(T, { attributes: true, attributeFilter: ['class'], subtree: true });

  paint();
}
