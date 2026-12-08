/* 下の タイムライン。ふだを つかむ・はしを のばす・段を うつる。 */
import {
  S, $, $$, clamp, r2, tc, uid, toast, buzz, snap as pushUndo,
  allClips, findClip, trackOf, duration, clipEnd, newTrack, freeSlot, selectedAll, setMany, syncLinked, fitsTrack
} from '../state.js?v=114';
import { MEDIA, paintPoster, paintPeaks } from '../media.js?v=114';
import { bus } from '../bus.js?v=114';
import { beatOn, stepSec, beatSec, nearestStep, beatAt } from '../beat.js?v=114';
import { durOf as jzDur } from '../jz.js?v=114';
import { moveTrack, delTrack, renameTrack, delSel, dupSel } from '../edit.js?v=114';
import { keyTimes, shiftKeys, anyKeys } from '../keys.js?v=114';

const el = {};
export function init() {
  el.lanes = $('#lanes');
  el.heads = $('#headsBody');
  el.scroll = $('#scroll');
  el.ruler = $('#ruler');
  el.rcv = $('#rulerCv');
  el.play = $('#playhead');
  el.snapline = $('#snapline');
  el.beat = $('#beatCv');
  el.loop = $('#loopband');
  el.cbar = $('#clipbar');
  el.scroll.addEventListener('scroll', () => {
    el.heads.style.transform = `translateY(${-el.scroll.scrollTop}px)`;
  });
  el.ruler.addEventListener('pointerdown', scrub);
  el.lanes.addEventListener('pointerdown', grab);
  /* 段の あたまの 上で ホイール → 段の 一覧を 上下に */
  $('#heads').addEventListener('wheel', e => { el.scroll.scrollTop += e.deltaY; e.preventDefault(); }, { passive: false });
  el.lanes.addEventListener('dragover', e => e.preventDefault());
  el.lanes.addEventListener('drop', onDrop);
}

export const x2t = x => x / S.pps;
export const t2x = t => t * S.pps;
const MAXW = 30000;   // これより 大きい 絵は ブラウザが えがけない
const width = () => Math.min(MAXW, Math.max(el.scroll.clientWidth + 160, t2x(Math.max(duration(), clipEnd())) + 360));

/* ---------- えがく ---------- */
export function drawAll() { drawHeads(); drawLanes(); drawRuler(); movePlayhead(); drawLoopBand(); drawClipBar(); }

function drawHeads() {
  el.heads.innerHTML = '';
  S.tracks.forEach((tr, i) => {
    const d = document.createElement('div');
    const on = S.selTrack === tr.id;
    d.className = 'thead' + (on ? ' sel' : '');
    d.dataset.tid = tr.id;
    const ic = { video: '🎞', audio: '🎵', text: '🅰' }[tr.kind];
    /* 音の段に「目」は いらない。音けしと まぎらわしい ので 出さない */
    const eye = tr.kind === 'audio' ? '' :
      `<button class="tb ${tr.hidden ? 'off' : ''}" data-a="hide" title="出す／かくす">${tr.hidden ? '🚫' : '👁'}</button>`;
    /* えらんだ 段だけ 上げ下げと ごみ箱を 出す。いつも 出すと ボタンだらけに なる */
    const edit = on
      ? `<button class="tb" data-a="name" title="なまえを かえる">✏</button>` +
        `<button class="tb" data-a="up" title="ひとつ 上へ"${i === 0 ? ' disabled' : ''}>▲</button>` +
        `<button class="tb" data-a="down" title="ひとつ 下へ"${i === S.tracks.length - 1 ? ' disabled' : ''}>▼</button>` +
        `<button class="tb btn-p" data-a="del" title="この 段を けす">🗑</button>`
      : '';
    d.innerHTML =
      `<span class="grip" title="つまんで 上下に 動かすと ならびが かわります">⠿</span>` +
      `<span class="ic">${ic}</span><span class="nm"></span>` + eye +
      `<button class="tb ${tr.mute ? 'off' : ''}" data-a="mute" title="音を 出す／けす">${tr.mute ? '🔇' : '🔊'}</button>` +
      `<button class="tb ${tr.lock ? 'off' : ''}" data-a="lock" title="かぎを かける">${tr.lock ? '🔒' : '🔓'}</button>` +
      edit;
    d.querySelector('.nm').textContent = tr.name;
    d.addEventListener('click', e => {
      /* ボタンの 中身は アイコンに 置きかわる ので、
         e.target では なく いちばん 近い [data-a] を 見る */
      const hit = e.target.closest && e.target.closest('[data-a]');
      const a = hit && d.contains(hit) ? hit.dataset.a : null;
      S.selTrack = tr.id;
      /* 段を えらんだ ときは ふだの えらびを 外す（ごみ箱が 段に 効く ように） */
      S.sel = null; S.selMany = [];
      if (a === 'hide') tr.hidden = !tr.hidden;
      else if (a === 'mute') tr.mute = !tr.mute;
      else if (a === 'lock') tr.lock = !tr.lock;
      else if (a === 'up') { moveTrack(tr.id, -1); return; }
      else if (a === 'down') { moveTrack(tr.id, 1); return; }
      else if (a === 'del') { delTrack(tr.id); return; }
      else if (a === 'name') {
        const v = prompt('この 段の なまえ', tr.name);
        if (v && v.trim()) renameTrack(tr.id, v.trim());
        bus.all(); return;
      }
      if (a) { pushUndo(); bus.all(); } else bus.all();
    });
    headDrag(d, tr);
    el.heads.appendChild(d);
  });
}

/* えらんだ ふだの 上に 出る 小さな ボタン。
   ふだを えらんだ その場で、けす・となりへ ずらす・上下の 段へ 移す が できる。
   ふだが 小さい ときは 中に ボタンを 入れられない ので 上に うかせる。 */
function drawClipBar() {
  const bar = el.cbar;
  if (!bar) return;
  const many = (S.selMany || []).length > 1 ? selectedAll().filter(x => !x.t.lock) : null;
  const f = S.sel && findClip(S.sel);
  if (!many && !f) { bar.style.display = 'none'; bar.innerHTML = ''; return; }

  /* まとめて えらんで いる ときは、いちばん 上・いちばん 前の ふだの 上に 出す */
  const head = many
    ? many.slice().sort((x, y) => (S.tracks.indexOf(x.t) - S.tracks.indexOf(y.t)) || (x.c.start - y.c.start))[0]
    : f;
  if (!head) { bar.style.display = 'none'; bar.innerHTML = ''; return; }
  const c = head.c, t = head.t;
  const i = S.tracks.indexOf(t);
  const list = many || [head];
  /* ぜんぶの ふだが 動ける 行き先だけ 出す */
  /* ⬆⬇ は おなじ なかまの 段（絵・動画は 映像の 段、文字は 文字の 段）にだけ 移す。
     映像の ふだが 文字の 段に 入って しまうと わかりにくい */
  const laneKind = k => k === 'audio' ? 'audio' : k === 'text' ? 'text' : 'video';
  const kinds = [...new Set(list.map(x => laneKind(x.c.kind)))];
  const canAll = nt => nt && list.every(x => fitsTrack(x.c, nt) && laneKind(x.c.kind) === nt.kind);
  const up = S.tracks.slice(0, i).reverse().find(canAll);
  const dn = S.tracks.slice(i + 1).find(canAll);
  const nk = kinds.length === 1 ? kinds[0] : null;   // 新しい 段の なかま（まざって いれば 作らない）
  const lock = !many && t.lock;
  const b = (a2, label, title, off) =>
    `<button class="cb${off ? ' off' : ''}" data-c="${a2}" title="${title}"${off ? ' disabled' : ''}>${label}</button>`;
  bar.innerHTML =
    (many ? `<span class="cn">${many.length}まい</span>` : '') +
    b('up', '⬆', 'ひとつ 上の 段へ', !up || lock) +
    b('dn', '⬇', 'ひとつ 下の 段へ', !dn || lock) +
    b('nt', '＋段', 'この 上に 新しい 段を 作って そこへ 移す（かさねたい とき）', !nk || lock) +
    b('l', '◀', 'すこし 前へ', lock) +
    b('r', '▶', 'すこし うしろへ', lock) +
    (many ? '' : b('cut', '✂', 'いまの ところで 切る', lock) + b('dup', '⧉', 'ふやす', lock)) +
    b('del', '🗑', many ? 'えらんだ ぶん ぜんぶ けす' : 'けす', lock);
  bar.style.display = 'flex';
  /* ふだの 左上に 出す。上に はみ出す ときは 下に 出す */
  const laneH = (el.lanes.querySelector('.lane') || {}).offsetHeight || 64;
  const top = i * laneH;
  bar.style.left = Math.max(0, t2x(c.start)) + 'px';
  bar.style.top = (top > 30 ? top - 30 : top + laneH - 2) + 'px';
  bar.onclick = e => {
    const hit = e.target.closest && e.target.closest('[data-c]');
    if (!hit || !bar.contains(hit)) return;
    e.stopPropagation();
    const a2 = hit.dataset.c;
    if (lock) { toast('この 段は かぎが かかって います'); return; }
    if (a2 === 'del') {
      if (many) {
        list.forEach(x => { x.t.clips = x.t.clips.filter(y => y !== x.c); });
        S.selMany = []; S.sel = null;
        pushUndo(); bus.all(); buzz(18);
        toast(`${list.length}まい けした`);
      } else delSel();
      return;
    }
    if (a2 === 'dup') { dupSel(); return; }
    if (a2 === 'cut') { splitHere(); return; }
    if (a2 === 'nt') {
      if (!nk) return;
      const n = S.tracks.filter(x => x.kind === nk).length + 1;
      const nt = newTrack(nk, ({ video: '映像', audio: '音', text: '文字' })[nk] + ' ' + n);
      S.tracks.splice(Math.max(0, S.tracks.indexOf(t)), 0, nt);
      list.forEach(x => {
        x.t.clips = x.t.clips.filter(y => y !== x.c);
        nt.clips.push(x.c);
      });
      S.selTrack = nt.id;
      pushUndo(); bus.all(); buzz(14);
      toast(`新しい 段「${nt.name}」に 移した`);
      return;
    }
    if (a2 === 'up' || a2 === 'dn') {
      const nt = a2 === 'up' ? up : dn;
      if (!nt) return;
      list.forEach(x => {
        x.t.clips = x.t.clips.filter(y => y !== x.c);
        nt.clips.push(x.c);
      });
      S.selTrack = nt.id;
      pushUndo(); bus.all(); buzz(14);
      return;
    }
    if (a2 === 'l' || a2 === 'r') {
      const st = beatOn() ? stepSec() : 1 / S.fps * 6;
      let d = (a2 === 'l' ? -1 : 1) * st;
      const minS = Math.min(...list.map(x => x.c.start));
      if (minS + d < 0) d = -minS;
      list.forEach(x => { x.c.start = Math.max(0, r2(x.c.start + d)); syncLinked(x.c); });
      pushUndo(); bus.all(); buzz(10);
    }
  };
}

/* 段の あたまを つまんで 上下に 動かすと ならびが かわる。
   たてに 10px ほど 動かした ところで はじまる（よこは 見のがす）。
   ボタンの 上から は はじまらない。 */
let hdrag = null;
function headDrag(d, tr) {
  d.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('button')) return;
    /* ⠿ の ところ だけ ならべかえ。ほかは 上下に なぞると 段の 一覧が スクロール する */
    if (!(e.target.closest && e.target.closest('.grip'))) { headScroll(e); return; }
    let armed = { x: e.clientX, y: e.clientY, id: e.pointerId };
    const begin = () => {
      hdrag = { id: tr.id, y0: armed.y, el: d, moved: false };
      d.classList.add('dragging');
      buzz(12);
    };
    const move = ev => {
      if (ev.pointerId !== armed.id) return;
      if (!hdrag) {
        const dy = ev.clientY - armed.y, dx = ev.clientX - armed.x;
        if (Math.abs(dy) < 10 || Math.abs(dy) < Math.abs(dx)) return;
        begin();
      }
      if (hdrag.id !== tr.id) return;
      ev.preventDefault();
      const h = (hdrag.el && hdrag.el.getBoundingClientRect().height) || 1;
      const dy = ev.clientY - hdrag.y0;
      /* 1だん ぶん（の 6わり）動かしたら 1つ 入れかえる。
         半分で 入れかえると 指が ふるえた だけで ころころ 変わる */
      if (Math.abs(dy) < h * 0.6) return;
      const dir = dy > 0 ? 1 : -1;
      const i = S.tracks.findIndex(x => x.id === tr.id);
      const j = i + dir;
      if (j < 0 || j >= S.tracks.length) { hdrag.y0 = ev.clientY; return; }
      const [t2] = S.tracks.splice(i, 1);
      S.tracks.splice(j, 0, t2);
      hdrag.y0 += dir * h; hdrag.moved = true;
      S.selTrack = tr.id;
      drawHeads(); drawLanes();
      const nd = el.heads.querySelector('.thead[data-tid="' + tr.id + '"]');
      if (nd) { nd.classList.add('dragging'); hdrag.el = nd; }
      buzz(8);
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      if (!hdrag) return;
      const moved = hdrag.moved;
      if (hdrag.el) hdrag.el.classList.remove('dragging');
      hdrag = null;
      if (moved) { pushUndo(); bus.all(); }
    };
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });
}

function headScroll(e) {
  const y0 = e.clientY, st0 = el.scroll.scrollTop, id = e.pointerId;
  const move = ev => {
    if (ev.pointerId !== id) return;
    ev.preventDefault();
    el.scroll.scrollTop = st0 - (ev.clientY - y0);
  };
  const up = ev => {
    if (ev.pointerId !== id) return;
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', up);
  };
  document.addEventListener('pointermove', move, { passive: false });
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
}

function drawBeatGrid(w, h) {
  const cv = el.beat;
  if (!beatOn() || !S.beat.grid || S.pps * stepSec() < 6) { cv.width = 0; return; }
  cv.width = w; cv.height = Math.max(1, h);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  const g = cv.getContext('2d');
  const st = stepSec(), off = S.beat.offset || 0;
  const perBar = (S.beat.per || 4) * (S.beat.div || 1);
  /* 線が つまって くると 目が ちらつく。せまい ときは 小節の 線だけ 引く */
  const barsOnly = S.pps * st < 14;
  let n = Math.ceil((0 - off) / st);
  let guard = 4000;
  for (let t = off + n * st; t2x(t) < w && guard-- > 0; t += st, n++) {
    if (t < 0) continue;
    const x = Math.round(t2x(t)) + .5;
    const bar = perBar > 0 && ((n % perBar) + perBar) % perBar === 0;
    if (barsOnly && !bar) continue;
    g.strokeStyle = bar ? 'rgba(30,28,20,.16)' : 'rgba(30,28,20,.06)';
    g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, cv.height); g.stroke();
  }
}

function drawLanes() {
  const w = width();
  el.lanes.style.width = w + 'px';
  $$('.lane', el.lanes).forEach(n => n.remove());
  S.tracks.forEach(tr => {
    const L = document.createElement('div');
    L.className = 'lane ' + tr.kind + (tr.hidden ? ' off' : '');
    L.dataset.tid = tr.id;
    L.style.width = w + 'px';
    tr.clips.forEach(c => L.appendChild(clipEl(c)));
    if (!tr.clips.length) {
      const e = document.createElement('div');
      e.className = 'laneempty';
      e.textContent = tr.kind === 'audio' ? 'ここに 音を ならべます'
        : tr.kind === 'text' ? 'ここに もじを ならべます' : 'ここに 動画や 画像を ならべます';
      L.appendChild(e);
    }
    el.lanes.appendChild(L);
  });
  drawBeatGrid(w, S.tracks.length * 64);
}

function clipEl(c) {
  const d = document.createElement('div');
  const many = (S.selMany || []).includes(c.id);
  d.className = 'clip ' + c.kind + (S.sel === c.id ? ' sel' : '') + (many ? ' many' : '');
  d.style.left = t2x(c.start) + 'px';
  d.style.width = Math.max(26, t2x(c.dur)) + 'px';
  d.dataset.cid = c.id;
  const label = c.kind === 'text' ? (c.text.str.split('\n')[0] || 'もじ')
    : c.kind === 'jz' ? (c.name || 'うた')
    : c.kind === 'ugoku' ? (c.name || '動く絵')
    : c.kind === 'scene' ? ((S.scenes[c.sid] || {}).name || 'シーン')
      : c.kind === 'color' ? (c.name === '背景' ? '背景' : c.grad ? 'グラデ' : 'いろ') + ' ' + String(c.color || '').toUpperCase() : (c.name || '素材');
  d.innerHTML = `<div class="nm"></div><div class="body"></div>
    <div class="grip l"></div><div class="grip r"></div>`;
  d.querySelector('.nm').textContent =
    (c.kind === 'audio' ? '🎵 ' : c.kind === 'text' ? '🅰 ' : c.kind === 'jz' ? '✦ ' : c.kind === 'ugoku' ? '🏃 ' : c.kind === 'scene' ? '▣ '
      : c.kind === 'color' ? '🎨 ' : '🎞 ') + label;
  const body = d.querySelector('.body');
  const pw = Math.max(26, Math.round(t2x(c.dur)));
  if (c.kind === 'color') {
    const sw = document.createElement('div');
    sw.style.cssText = `position:absolute;inset:0;background:${c.grad
      ? `linear-gradient(${(c.gradDir || 0) + 90}deg, ${c.color}, ${c.color2 || c.color})` : c.color};`;
    body.appendChild(sw);
  }
  const m = c.mid ? MEDIA.get(c.mid) : null;
  if (m && m.kind === 'audio') {
    const cv = document.createElement('canvas');
    cv.width = Math.min(900, pw); cv.height = 30; body.appendChild(cv);
    paintPeaks(cv, m, c.inp, S.pps);
  } else if (m) {
    const cv = document.createElement('canvas');
    cv.width = Math.min(900, pw); cv.height = 30; body.appendChild(cv);
    paintPoster(cv, m, true);
  }
  if (c.kind === 'scene') {
    const sc = S.scenes[c.sid];
    if (sc && sc.sp >= 0 && c.dur > sc.dur) {
      // のびる ところ：ここで 止まって いる あいだ
      const f = document.createElement('div');
      f.className = 'spmark';
      f.style.left = t2x(sc.sp) + 'px'; f.style.width = Math.max(2, t2x(c.dur - sc.dur)) + 'px';
      f.title = 'のびる ところ';
      body.appendChild(f);
    }
  }
  /* キーフレームの しるし。おすと その 時間へ とぶ */
  if (c.kf && anyKeys(c)) {
    keyTimes(c).forEach(kt => {
      if (kt > c.dur + 1e-6) return;
      const k = document.createElement('i');
      k.className = 'kfdot'; k.style.left = t2x(kt) + 'px';
      k.title = 'キー ' + r2(c.start + kt) + 's（おすと ここへ）';
      k.addEventListener('pointerdown', e => {
        e.stopPropagation(); e.preventDefault();
        S.sel = c.id;
        bus.seek(c.start + kt); bus.all();
      });
      d.appendChild(k);
    });
  }
  if (c.fin > 0) body.appendChild(fadeMark('left', t2x(c.fin)));
  if (c.fout > 0) body.appendChild(fadeMark('right', t2x(c.fout)));
  return d;
}
function fadeMark(side, w) {
  const f = document.createElement('div');
  f.className = 'fade'; f.style[side] = '0'; f.style.width = w + 'px'; f.style.opacity = .5;
  return f;
}

function drawRuler() {
  const w = width();
  el.rcv.width = w; el.rcv.style.width = w + 'px';
  const g = el.rcv.getContext('2d');
  g.fillStyle = '#FFFEF7'; g.fillRect(0, 0, w, 30);
  g.strokeStyle = '#1E1C14'; g.fillStyle = '#5c5843';
  g.font = "11px 'DotGothic16', monospace"; g.textBaseline = 'top';
  if (beatOn() && S.beat.grid) { drawBarRuler(g, w); return; }
  const steps = [1 / S.fps, .1, .5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600];
  const step = steps.find(s => s * S.pps > 74) || 900;
  for (let t = 0; t2x(t) < w; t += step) {
    const x = Math.round(t2x(t)) + .5;
    g.globalAlpha = .45; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, 18); g.lineTo(x, 30); g.stroke();
    const lab = t >= 60 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : r2(t) + 's';
    g.fillText(lab, x + 4, 2);
    const sub = step / (step * S.pps > 160 ? 4 : 2);
    for (let k = 1; k * sub < step - 1e-9; k++) {
      const sx = Math.round(t2x(t + k * sub)) + .5;
      g.globalAlpha = .2; g.lineWidth = 1;
      g.beginPath(); g.moveTo(sx, 23); g.lineTo(sx, 30); g.stroke();
    }
  }
  g.globalAlpha = 1;
  drawBeatTicks(g, w);
}

/* 拍が きまって いる ときは 秒ではなく 小節で かぞえる */
function drawBarRuler(g, w) {
  const b = beatSec(), per = S.beat.per || 4, barSec = b * per, off = S.beat.offset || 0;
  const every = Math.max(1, Math.ceil(74 / (barSec * S.pps)));
  let n = Math.ceil((0 - off) / b);
  let guard = 4000;                       // こまかすぎる ときに 止まらなく ならない ように
  for (let t = off + n * b; t2x(t) < w && guard-- > 0; t += b, n++) {
    if (t < 0) continue;
    const x = Math.round(t2x(t)) + .5;
    const inBar = ((n % per) + per) % per;
    const bar = inBar === 0;
    g.globalAlpha = bar ? .5 : .22;
    g.lineWidth = bar ? 1.5 : 1;
    g.beginPath(); g.moveTo(x, bar ? 14 : 22); g.lineTo(x, 30); g.stroke();
    if (bar && (n / per) % every === 0) {
      /* 小節の 番号だけ だと 上の 秒の 表示と ちがって 見える ので、
         となりに その 小節が はじまる 秒も うすく 書く */
      const lab = String(Math.round(n / per) + 1);
      g.globalAlpha = 1;
      g.fillText(lab, x + 4, 1);
      const sec = t >= 60 ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : r2(t) + 's';
      const room = barSec * every * S.pps;
      if (room > g.measureText(lab).width + g.measureText(sec).width + 18) {
        g.globalAlpha = .45;
        g.fillText(sec, x + 4 + g.measureText(lab).width + 6, 1);
        g.globalAlpha = 1;
      }
    }
  }
  g.globalAlpha = 1;
}

/* 定規の 上に 拍の つぶを ならべる。小節の あたまは 大きい つぶ */
function drawBeatTicks(g, w) {
  if (!beatOn() || S.pps * beatSec() < 10) return;
  const b = beatSec(), off = S.beat.offset || 0;
  const per = S.beat.per || 4;
  let n = Math.max(0, Math.ceil((0 - off) / b));
  let guard = 4000;
  for (let t = off + n * b; t2x(t) < w && guard-- > 0; t += b, n++) {
    if (t < 0) continue;
    const x = Math.round(t2x(t)) + .5;
    const bar = ((n % per) + per) % per === 0;
    g.fillStyle = bar ? '#A8A33C' : 'rgba(168,163,60,.55)';
    if (bar) { g.fillRect(x - 1.5, 16, 3, 6); g.beginPath(); g.arc(x, 13, 3.4, 0, 7); g.fill(); }
    else { g.beginPath(); g.arc(x, 14, 2.2, 0, 7); g.fill(); }
  }
}

function drawLoopBand() {
  const L = S.loop;
  const n = el.loop;
  if (!n) return;
  if (!L || !L.on || L.b <= L.a) { n.style.display = 'none'; return; }
  n.style.display = 'block';
  n.style.left = t2x(L.a) + 'px';
  n.style.width = Math.max(2, t2x(L.b - L.a)) + 'px';
  n.style.height = el.lanes.scrollHeight + 'px';
}

/** 置いた ふだの ところまで 画面を 動かす。
    たてに かくれて いると「消えた」ように 見える ので、
    その段を かならず 出す。 */
export function reveal(cid) {
  const f = cid && findClip(cid);
  if (!f) return;
  const i = S.tracks.indexOf(f.t);
  if (i < 0) return;
  const laneH = 64;
  const top = i * laneH, bottom = top + laneH;
  const vh = el.scroll.clientHeight - 30;                 // 定規の ぶん
  if (top < el.scroll.scrollTop) el.scroll.scrollTop = Math.max(0, top - 4);
  else if (bottom > el.scroll.scrollTop + vh) el.scroll.scrollTop = bottom - vh + 4;

  // よこも。ふだが 小さすぎる／はみ出る ときは 全体に あわせる
  const w = t2x(f.c.dur), view = el.scroll.clientWidth;
  if (w < 30 || w > view * 3) { fit(); return; }
  const x = t2x(f.c.start);
  if (x < el.scroll.scrollLeft || x > el.scroll.scrollLeft + view - 60) {
    el.scroll.scrollLeft = Math.max(0, x - 40);
  }
}

export function movePlayhead() {
  el.play.style.left = t2x(S.time) + 'px';
  el.play.style.height = el.lanes.scrollHeight + 'px';
}
export function follow() {
  const x = t2x(S.time), left = el.scroll.scrollLeft, w = el.scroll.clientWidth;
  if (x < left + 40 || x > left + w - 70) el.scroll.scrollLeft = x - w * 0.35;
}
export function setZoom(pps, keepT) {
  const at = keepT !== undefined ? keepT : x2t(el.scroll.scrollLeft + el.scroll.clientWidth / 2);
  S.pps = clamp(pps, 3, 1200);
  drawLanes(); drawRuler(); movePlayhead();
  el.scroll.scrollLeft = t2x(at) - el.scroll.clientWidth / 2;
}
export function fit() {
  S.pps = clamp((el.scroll.clientWidth - 30) / duration(), 3, 1200);
  drawLanes(); drawRuler(); movePlayhead();
  el.scroll.scrollLeft = 0;
}
export const zoomIn = () => setZoom(S.pps * 1.6, S.time);
export const zoomOut = () => setZoom(S.pps / 1.6, S.time);

/* ---------- 時間じくを なぞる ---------- */
function scrub(e) {
  if (e.pointerType === 'touch' && e.isPrimary === false) return;
  const at = ev => {
    const r = el.scroll.getBoundingClientRect();
    bus.seek(x2t(Math.max(0, ev.clientX - r.left + el.scroll.scrollLeft)));
  };
  at(e);
  const mv = ev => at(ev);
  const up = () => {
    document.removeEventListener('pointermove', mv);
    document.removeEventListener('pointerup', up);
    document.removeEventListener('pointercancel', up);
  };
  document.addEventListener('pointermove', mv);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', up);
}

/* ---------- ふだを つかむ ---------- */
let drag = null;
export const dragging = () => !!drag;
export function cancelDrag() {
  if (!drag) return;
  const d = drag; drag = null;
  Object.assign(d.f.c, d.before);            // つかむ 前に もどす
  if (d.group && d.groupBefore) d.group.forEach((g, i) => { g.c.start = d.groupBefore[i]; });
  hideSnap(); bus.all();
}

/** さわった ところの ふだを さがす。
    上に なにかが かぶさって いて つかめない ことが あるので、
    見つからない ときは 同じ ところに ある ものを 下まで 見に いく。 */
function clipUnder(e) {
  let node = e.target.closest ? e.target.closest('.clip') : null;
  if (node) return node;
  const list = document.elementsFromPoint ? document.elementsFromPoint(e.clientX, e.clientY) : [];
  for (const n of list) {
    const hit = n.closest && n.closest('.clip');
    if (hit) return hit;
  }
  // それでも だめなら 場しょで さがす（ふだの わく と くらべる）
  for (const lane of $$('.lane', el.lanes)) {
    const lr = lane.getBoundingClientRect();
    if (e.clientY < lr.top || e.clientY > lr.bottom) continue;
    for (const n of $$('.clip', lane)) {
      const r = n.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right) return n;
    }
  }
  return null;
}

function grab(e) {
  const node = clipUnder(e);
  if (!node) {
    const lane = e.target.closest && e.target.closest('.lane');
    if (lane) {
      S.selTrack = lane.dataset.tid; S.sel = null; S.selChar = null;
      if (S.tool !== 'pick') S.selMany = [];
      bus.all();
    } else if (S.sel || (S.selMany || []).length) {
      /* 段の 下の 何も ない ところ でも はずす */
      S.sel = null; S.selChar = null;
      if (S.tool !== 'pick') S.selMany = [];
      bus.all();
    }
    return;
  }
  const f = findClip(node.dataset.cid);
  if (!f) return;

  /* えらぶ 道具：さわる たびに 出し入れ する（まとめて うごかす ため） */
  if (S.tool === 'pick') {
    const list = [...(S.selMany || [])];
    const i = list.indexOf(f.c.id);
    if (i >= 0) list.splice(i, 1); else list.push(f.c.id);
    setMany(list);
    S.selTrack = f.t.id; S.selChar = null;
    buzz(12); bus.all();
    return;
  }

  if (S.sel !== f.c.id) S.selChar = null;
  // えらんで いない ふだを さわったら、まとめえらびは いったん 解く
  if (!(S.selMany || []).includes(f.c.id)) S.selMany = [];
  S.sel = f.c.id; S.selTrack = f.t.id;
  if (f.t.lock) { bus.all(); toast('この段は かぎが かかって いる'); return; }

  if (S.tool === 'cut') {
    const r = el.scroll.getBoundingClientRect();
    splitAt(f, x2t(e.clientX - r.left + el.scroll.scrollLeft));
    return;
  }
  const g = e.target.closest && e.target.closest('.grip');
  const mode = g ? (g.classList.contains('l') ? 'l' : 'r') : 'move';
  const group = (S.selMany || []).includes(f.c.id)
    ? selectedAll().filter(x => !x.t.lock).map(x => ({ c: x.c, s0: x.c.start }))
    : null;
  drag = {
    f, mode, x0: e.clientX, y0: e.clientY,
    start0: f.c.start, dur0: f.c.dur, inp0: f.c.inp,
    before: JSON.parse(JSON.stringify(f.c)),
    group, groupBefore: group ? group.map(g => g.c.start) : null,
    moved: false, id: e.pointerId
  };
  try { node.setPointerCapture(e.pointerId); } catch (_) { }
  bus.all();
}

document.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const c = drag.f.c, dt = x2t(e.clientX - drag.x0);
  if (!drag.moved && (Math.abs(e.clientX - drag.x0) > 4 || Math.abs(e.clientY - drag.y0) > 4)) {
    drag.moved = true; buzz();
    if (el.cbar) el.cbar.style.display = 'none';   // 動かして いる あいだは じゃまなので 引っこめる
  }
  if (!drag.moved) return;
  const m = c.mid ? MEDIA.get(c.mid) : null;
  let srcDur = m && m.kind !== 'image' ? m.dur : Infinity;
  // 組み立てた ながさより 先は ない。ただし fit（カットを のばす）の ふだは 何秒でも のばせる
  if (c.kind === 'jz') srcDur = (c.jz && c.jz.fit) ? Infinity : jzDur(c.jz);

  if (drag.mode === 'move' && drag.group && drag.group.length > 1) {
    // まとめて えらんで いる ときは、ならびを くずさず ぜんぶ 動かす
    let d2 = snapMove(drag.start0 + dt, c.dur, c.id) - drag.start0;
    const minS = Math.min(...drag.group.map(g => g.s0));
    if (minS + d2 < 0) d2 = -minS;
    drag.group.forEach(g => { g.c.start = Math.max(0, g.s0 + d2); syncLinked(g.c); });
    drawLanes(); drawRuler(); movePlayhead();
    bus.stage(); bus.panel();
    return;
  }
  if (drag.mode === 'move') {
    c.start = Math.max(0, snapMove(drag.start0 + dt, c.dur, c.id));
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const lane = under && under.closest && under.closest('.lane');
    if (lane && lane.dataset.tid !== drag.f.t.id) {
      const nt = trackOf(lane.dataset.tid);
      if (nt && fitsTrack(c, nt)) {
        drag.f.t.clips = drag.f.t.clips.filter(x => x !== c);
        nt.clips.push(c); drag.f.t = nt; S.selTrack = nt.id;
        drawLanes(); drawHeads(); buzz(8);
      }
    }
  } else if (drag.mode === 'l' && c.kind === 'jz' && c.jz && c.jz.fit) {
    // カットを のばす ふだ: 頭を つまんでも 中身の 出どころ（inp）は 動かさない
    let ns = snapTo(drag.start0 + dt, c.id);
    const d = drag.dur0 - (ns - drag.start0);
    if (d < 1 / S.fps) return;
    c.start = Math.max(0, ns); c.dur = d;
  } else if (drag.mode === 'l') {
    let ns = snapTo(drag.start0 + dt, c.id);
    let d = drag.dur0 - (ns - drag.start0);
    let ni = drag.inp0 + (ns - drag.start0) * (c.speed || 1);
    if (ni < 0) { ns -= ni / (c.speed || 1); d += ni / (c.speed || 1); ni = 0; }
    if (d < 1 / S.fps) return;
    c.start = Math.max(0, ns); c.dur = d; c.inp = ni;
    /* 頭を 切ると キーフレームも 中身に あわせて ずらす */
    if (drag.before.kf) { const k = shiftKeys(drag.before.kf, -(c.start - drag.start0)); if (k) c.kf = k; else delete c.kf; }
  } else {
    let d = snapTo(drag.start0 + drag.dur0 + dt, c.id) - c.start;
    d = Math.max(1 / S.fps, d);
    if (isFinite(srcDur)) d = Math.min(d, (srcDur - c.inp) / (c.speed || 1));
    c.dur = d;
  }
  syncLinked(c);                       // つないだ ふだ（前後に ばらした 文字PV）も そろえる
  drawLanes(); drawRuler(); movePlayhead();
  bus.stage(); bus.panel();
});
const endDrag = e => {
  if (!drag || (e && e.pointerId !== drag.id)) return;
  const moved = drag.moved;
  drag = null; hideSnap();
  if (moved) pushUndo();
  bus.all();
};
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);

/* 前の 総合工房と おなじ「かちっ」と した 動き。
   ・すいつかない ときも 目もりの きざみ（寄りぐあいで 0.01〜0.1秒）ずつ 動く
   ・ほかの ふだの はし／いまの 時こく／拍 の 近く（12ドット）に 来たら すいつき、
     線と「はし・いま・拍」の しるしを 出して、すこし ふるえる */
function tick() {
  if (S.pps > 400) return 0.01;
  if (S.pps > 160) return 0.02;
  if (S.pps > 60) return 0.05;
  return 0.1;
}
const roundTick = t => Math.round(t / tick()) * tick();
function snapInfo(t, self) {
  if (!S.snap) return { v: roundTick(t), why: null, d: Infinity };
  const tol = 12 / S.pps;
  let best = null;
  const see = (v, why) => { const d = Math.abs(v - t); if (d < tol && (!best || d <= best.d)) best = { v, why, d }; };
  if (beatOn()) see(nearestStep(t), 'beat');
  allClips().forEach(({ c }) => { if (c.id !== self) { see(c.start, 'edge'); see(c.start + c.dur, 'edge'); } });
  see(0, 'edge');
  see(S.time, 'now');               // いまの 時こくが いちばん（同じ 近さなら こちら）
  return best || { v: roundTick(t), why: null, d: Infinity };
}
let lastSnap = null;
function showSnap(info) {
  if (!info || !info.why) { hideSnap(); return; }
  const ln = el.snapline;
  ln.style.display = 'block';
  ln.style.left = t2x(info.v) + 'px';
  ln.style.height = el.lanes.scrollHeight + 'px';
  ln.dataset.why = info.why;
  const key = info.why + ':' + info.v.toFixed(3);
  if (key !== lastSnap) { lastSnap = key; buzz(6); }
}
function snapTo(t, self) {
  const i = snapInfo(t, self);
  showSnap(i);
  return i.v;
}
/* 動かす ときは あたまと おしりの 近い ほうを すいつかせる。かえすのは あたらしい あたま */
function snapMove(s, dur, self) {
  const a = snapInfo(s, self), z = snapInfo(s + dur, self);
  if (z.why && z.d < a.d) { showSnap(z); return z.v - dur; }
  showSnap(a);
  return a.v;
}
const hideSnap = () => { el.snapline.style.display = 'none'; lastSnap = null; };

/* ---------- 外から おとす ---------- */
function onDrop(e) {
  e.preventDefault();
  const mid = e.dataTransfer.getData('text/mid');
  const r = el.scroll.getBoundingClientRect();
  const t = Math.max(0, x2t(e.clientX - r.left + el.scroll.scrollLeft));
  const lane = e.target.closest && e.target.closest('.lane');
  bus.drop(mid, t, lane ? lane.dataset.tid : null, e.dataTransfer.files);
}

/* ---------- 切る ---------- */
export function splitAt(f, t, quiet) {
  const c = f.c;
  if (t <= c.start + 1 / S.fps || t >= c.start + c.dur - 1 / S.fps) {
    if (!quiet) toast('ふだの 中で 切って');
    return null;
  }
  const b = JSON.parse(JSON.stringify(c));
  b.id = uid();
  const off = t - c.start;
  b.start = t; b.dur = c.dur - off; b.inp = c.inp + off * (c.speed || 1); b.fin = 0;
  c.dur = off; c.fout = 0;
  /* 切り口の がわの 出る・消える うごきも はずす（まん中で もう一度 出て くると へん） */
  if (b.anim && b.anim !== 'kenburns') b.anim = 'none';
  if (c.kind === 'text' && c.text) { c.text.fxOut = 'none'; if (b.text) b.text.fxIn = 'none'; }
  /* キーフレームは うしろ半分の 頭に あわせて ずらす */
  if (c.kf) { const k = shiftKeys(c.kf, -off); if (k) b.kf = k; else delete b.kf; }
  f.t.clips.push(b);
  if (!quiet) {
    /* つないだ ふだ（前後に ばらした 文字PV）も 同じ ところで 切って、
       うしろ半分どうしを つなぎ直す。かたっぽだけ 切れると ずれる ため。 */
    if (c.link) {
      const nl = 'lk' + uid();
      allClips().filter(x => x.c !== c && x.c !== b && x.c.link === c.link)
        .forEach(mf => { const nb = splitAt(mf, t, true); if (nb) nb.link = nl; });
      b.link = nl;
    }
    S.sel = b.id;
    pushUndo(); bus.all(); buzz(18);
  }
  return b;
}
export function splitHere() {
  const hits = S.tracks.flatMap(t =>
    t.clips.filter(c => S.time > c.start && S.time < c.start + c.dur).map(c => ({ c, t })));
  const target = S.sel && hits.some(h => h.c.id === S.sel) ? hits.filter(h => h.c.id === S.sel) : hits;
  if (!target.length) { toast('ここに 切れる ふだが ない'); return; }
  const done = new Set();
  let n = 0;
  target.forEach(f => {
    if (f.c.link) { if (done.has(f.c.link)) return; done.add(f.c.link); }
    if (splitAt(f, S.time)) n++;
  });
  toast(n + 'まい 切った');
}
