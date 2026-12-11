/* 下から出てくる設定シート。細かい数字はここに隠す。 */

import { fontReady, KANA_STEPS } from '../moji/text.js?v=477';
import { allTools as favAll, isFav, toggleFav } from './favtools.js?v=477';
import { UI_PARTS, uiScale, setUI, resetUI } from './uiscale.js?v=477';
import { omakase } from '../moji/omakase.js?v=477';
import { newTelopLayer, tplState, telopDur, MODES as TL_MODES, FONTS as TL_FONTS, INFX as TL_IN, IDLEFX as TL_IDLE, OUTFX as TL_OUT, KZ as TL_KZ } from '../moji/telop.js?v=477';
import { newMichiLayer, MICHI_KINDS, MICHI_FONTS, michiCanvas } from '../moji/michi.js?v=477';
import { telopCanvas } from '../moji/telop.js?v=477';
import { MATOME } from '../moji/matome.js?v=477';
import { newLens, LIGHT_PRE, readDepth, depthAt, autoFocus } from '../depth/lens.js?v=477';
import { ugokuCanvas } from '../engine/ugoku.js?v=477';
import { jzCanvas } from '../moji/jizura.js?v=477';
import { previewBox } from './preview.js?v=477';
import { newJzLayer, loadEngine as loadJz, ready as jzReady, styles as jzStyles, durOf as jzDur } from '../moji/jizura.js?v=477';
import { newLayer } from '../engine/layer.js?v=477';
import { WHOLE as HN_WHOLE, ONE as HN_ONE, applyWholeHone, applyOneHone, bonesFound, HONE_OPT } from '../rig/honemotion.js?v=477';
import { PRESETS as UG_PRESETS, BASES as UG_BASES, SHAPE_NAMES as UG_SHAPES, MOTIONS as UG_MOTIONS, newUgokuLayer, newUgoku, newParticles, newDots } from '../engine/ugoku.js?v=477';
import { newPhys, PHYS_LOOKS } from '../engine/phys.js?v=477';
import { newMojiLayer, newMojiText } from '../moji/moji.js?v=477';
import { EASES as MJ_EASES } from '../moji/text.js?v=477';
import { haishokuPicker } from '../../../skin/haishoku.js?v=477';
import { FX_IN as MJ_IN, FX_LOOP as MJ_LOOP, FX_OUT as MJ_OUT, ORDERS as MJ_ORDERS, fontList as mjFonts, fontFamily as mjFamily, BUNDLED as MJ_BUNDLED, addFontFile as mjAddFont, userFonts as mjUserFonts, removeFont as mjRemoveFont } from '../moji/text.js?v=477';
import { TRANS_LIST } from '../render/trans.js?v=477';
import { FX_KEYS, FX_GROUPS, FX_LOOKS, isPct, anyFx, newCine } from '../render/fx.js?v=477';
import { SHIGUSA, PARTS, findParts, charRoot, applyShigusa, applyPart, SHIGUSA_OPT } from '../engine/shigusa.js?v=477';
import { S, onChange, beginEdit, commitEdit, edit, selected, addAsset, plain, frameAsset } from '../state.js?v=477';
import { isDescendant, setParent, isFolder, membersOf, ungroup, mergeAsFrames,
         attachMany, copyLayers, pasteLayers, removeLayers, willRemove,
         duplicateLayers, newPaintLayer, newSolidLayer, newAdjustLayer,
         newFlip, isFlip, flipIndex, groupInto,
         splitFrames, newCamLayer, nearestFolder } from '../engine/layer.js?v=477';
import { masksOf, toMasks, maskAnimated, clearMaskKeys, setMaskKeys } from '../engine/mask.js?v=477';
import { hasPins, setPin, channelValue, valuesAt, spreadFrames,
         framePinTimes, removePin, pinChX, pinChY, EASES, EASE_LIST,
         curveAt, MY_EASE_MAX } from '../engine/anim.js?v=477';
import { swayKeys, swayPose, newSway, RIGID,
         afterKeys, afterAngle, afterLen, stopTimes } from '../engine/puppet.js?v=477';
import { pathKeys, pathLength, resample } from '../engine/path.js?v=477';
import { blinkKeys, talkKeys, sample as sampleKeys } from '../engine/anim.js?v=477';
import { PRESET_GROUPS, CATS } from '../engine/presets.js?v=477';
import { applyRig, rigRootOf, newRigSet, MOTION_NAMES, autoRig, rigReport, rigParts, autoPins } from '../io/rig.js?v=477';
import { addLinesLayer, newLines, isLines } from '../io/lines.js?v=477';
import { addDiscLayer, newDisc, isDisc } from '../io/disc.js?v=477';
import { applySabun, sabunRootOf, sabunFolder, unSabun, sabunPick, GLITCH_KINDS } from '../io/sabun.js?v=477';
import { fontPick } from './fontpick.js?v=477';
import { mojiFxCard, mojiCharCard } from './mojifx.js?v=477';
import { FONTS, allFonts, renderTextLayer, shortName, newTextStyle, textToCanvas,
         addTextLayer } from '../io/text.js?v=477';
import { addBgLayer, paintBg, fitToCanvas, isBg,
         paintPattern, addPatternBg, DIR_PRESETS } from '../io/bg.js?v=477';
import { PATTERN_NAMES } from '../io/pattern.js?v=477';
import { isPano, addPanoLayer, spinKeys, sweepKeys, panoDefaults,
         PITCH_MAX } from '../engine/pano.js?v=477';
import { ballOn, ballDefaults, ballSpinKeys } from '../engine/ball.js?v=477';
import { isRoom, addRoomLayer, FACES as ROOM_FACES } from '../engine/room.js?v=477';
import { isTalk, addTalkLayer, addNextTalk, talkDefaults, talkMouthKeys,
         talkEnd, talkStart, talkOut, niceHold,
         overlapping, fixOverlaps } from '../engine/talk.js?v=477';
import { readAsDataURL, loadImage } from '../io/image.js?v=477';
import { isCam, camOf, resetCam, depthScale, is3D, ORBIT_MAX,
         DOLLY_MIN, DOLLY_MAX, depthOf, CAM_CHANNELS,
         DEPTH_MIN, DEPTH_MAX, DEPTH_PRESETS } from '../engine/camera.js?v=477';
import { bakeLayers, applyBake } from '../io/flatten.js?v=477';
import { newHand } from '../engine/hand.js?v=477';
import { newReveal, totalLen, paintDirty } from '../engine/paint.js?v=477';
import { createWheel, favs, addFav, delFav, hasFav, parseHex, hex as toHex }
  from './colorwheel.js?v=477';
import { A as AUD, hasAudio, clearAudio, voiceMouthKeys, speechSpans, levels,
         startRec, stopRec, cancelRec, isRecording, setPitch,
         guessBpm, firstOnset, playBlip } from '../io/audio.js?v=477';
import { rhythmKeys, rhythmChannels, beatTimes, beatSec, markKeys,
         RHYTHM_KINDS, putHit } from '../engine/rhythm.js?v=477';

/* スライダーを つまんでいる間は 中身を作り直さない。
   作り直すと つまんでいた部品が 消えてしまい、
   指を離すまで 動かなくなる（＝タップした所に飛ぶだけになる）。 */
let holding = false;
export const holdSheet = (on) => { holding = !!on; };

/* しるしが 立ちっぱなしに ならない ように、自分で もどす。
   指を はなした ときに、色えらびが ひらいて いなければ 外す。
   つまみを なぞって いる あいだは pointerup が 来ない ので
   じゃまに ならない。 */
document.addEventListener('pointerup', () => {
  if(!holding) return;
  if(document.querySelector('.wheelbox:not([hidden])')) return;
  /* 字を 打って いる あいだも そのまま。
     作り直すと 打って いる わくが 消えて、字が 入らなく なる。 */
  const a = document.activeElement;
  if(a && /^(input|textarea)$/i.test(a.tagName) && a.closest('#sheet')) return;
  holding = false;
}, true);

/* よこ画面の タブレットでは、設定 を 右に つけっぱなしに する。
   絵・タイムライン・設定 を 同時に さわれる ように する ため。
   （下から せり上がる 幕だと、時間を ずらす たびに 出し入れに なる） */
const DOCK_Q = '(min-width:900px) and (orientation:landscape)';
export const canDock = () => window.matchMedia(DOCK_Q).matches;
let dockHook = null;
/** 横づけに なった／やめた ときに 絵の 大きさを 直す ための 呼び出し口 */
export function setDockHook(fn){ dockHook = fn; }

function setDock(on){
  const want = !!on && canDock();
  const now = document.body.classList.contains('docked');
  if(want === now) return;
  document.body.classList.toggle('docked', want);
  if(dockHook) dockHook(want);
}

export function createSheet(sheetEl, backEl){
  let builder = null;
  /* いまの 見出し。
     まえは 画面から 読み直して いたが、見出しには
     せつめいの「?」ボタンが くっつく ことが ある ので、
     読み直す たびに「?」が 1つずつ 増えて いた
     （さわる たびに 見出しが ????? に なって いた）。 */
  let titleNow = '';

  let pages = null;      // [{key,label,build}]
  let page = 0;
  let lastPage = -1;

  /* シートは 画面の 下から 出るので、絵の 下のほうが かくれる。
     いじりながら 変わりぐあいを 見たいので、
     かくれた ぶんの 半分だけ 絵を 上へ よける。
     とじたら もとに もどす（ズームや 位置は そのまま）。 */
  let lifted = 0;
  function liftStage(on){
    const stage = document.querySelector('#stage');
    if(!stage) return;

    let want = 0;
    if(on){
      /* 出しきる のを 待って はからない。
         シートは 画面の 下に くっついて いるので、
         「画面の たかさ − シートの たかさ」が 上ばしに なる。
         これなら 出てくる とちゅうでも 正しく 出せる。 */
      const full = sheetEl.offsetWidth >= window.innerWidth - 2;   // 下から 出る ときだけ
      if(full){
        const top = window.innerHeight - sheetEl.offsetHeight;
        const sr = stage.getBoundingClientRect();
        want = Math.round(Math.max(0, sr.bottom - top) / 2);
      }
    }
    if(want === lifted) return;
    S.view.y += lifted - want;
    lifted = want;
    onChange();
  }

  /* シートを 出し入れする ときは「つまんでいる」を かならず 外す。
     色えらびを ひらいた まま シートを とじると、この しるしが
     立った ままに なって、その あと 何を しても シートの 中身が
     作り直されなく なる（＝もどす を おしても 見た目が 変わらない）。 */
  function open(title, build){
    holdSheet(false);
    builder = build; pages = null; page = 0;
    render(title);
    sheetEl.classList.add('on');
    backEl.classList.add('on');
    setDock(true);
    liftStage(true);
  }

  /** 横にスライドして切り替えるページで開く */
  function openPages(title, list, startKey){
    holdSheet(false);
    builder = null;
    pages = list;
    page = Math.max(0, list.findIndex(x => x.key === startKey));
    render(title);
    sheetEl.classList.add('on');
    backEl.classList.add('on');
    setDock(true);
    liftStage(true);
  }
  function close(){
    holdSheet(false);
    setDock(false);
    liftStage(false);
    sheetEl.classList.remove('on');
    backEl.classList.remove('on');
    builder = null;
  }
  const isOpen = () => sheetEl.classList.contains('on');

  function render(title){
    if(!builder && !pages) return;
    /* 中身を 作り直すと 上まで もどってしまうので、
       見ていた場所を おぼえておく（ページを かえたときは 上から） */
    const keep = sheetEl.scrollTop;
    const body0 = sheetEl.querySelector('.sheetbody');
    const keepBody = body0 ? body0.scrollTop : 0;
    const samePage = lastPage === page;
    lastPage = page;

    sheetEl.innerHTML = '';
    const h = document.createElement('div');
    h.className = 'handle';
    sheetEl.appendChild(h);

    /* 横づけの ときは うしろの 幕が 無い ので、とじる ボタンを 出す */
    if(canDock()){
      const bar = document.createElement('div');
      bar.className = 'dockclose';
      const x = document.createElement('button');
      x.className = 'btn-sm';
      x.textContent = '✕ とじる';
      x.title = '設定を とじる';
      x.addEventListener('click', () => close());
      bar.appendChild(x);
      sheetEl.appendChild(bar);
    }

    if(pages){
      const tabs = document.createElement('div');
      tabs.className = 'sheettabs';
      pages.forEach((pg, i) => {
        const b = document.createElement('button');
        b.textContent = pg.label;
        b.className = i === page ? 'on' : '';
        b.addEventListener('click', () => { page = i; render(title); });
        tabs.appendChild(b);
      });
      sheetEl.appendChild(tabs);

      const body = document.createElement('div');
      body.className = 'sheetbody';
      sheetEl.appendChild(body);
      pages[page].build(body);
      foldNotes(body);
      if(samePage) restoreScroll(sheetEl, body, keep, keepBody);
      return;
    }

    titleNow = title || '';
    if(title){
      const t = document.createElement('h2');
      t.textContent = title;
      t.dataset.title = '1';               // ここには「?」を つけない
      sheetEl.appendChild(t);
    }
    builder(sheetEl);
    foldNotes(sheetEl);
    restoreScroll(sheetEl, null, keep, 0);
  }

  /* 中身を入れ直した直後は 高さが まだ決まっていないことがあるので、
     いちど描いてもらってから 位置をもどす。 */
  function restoreScroll(host, body, keep, keepBody){
    const put = () => {
      if(body && body.scrollHeight > body.clientHeight) body.scrollTop = keepBody;
      if(keep) host.scrollTop = keep;
    };
    put();
    requestAnimationFrame(put);
  }

  /** 横に振ったらページを送る */
  function swipe(dx){
    if(!pages) return false;
    const n = page + (dx < 0 ? 1 : -1);
    if(n < 0 || n >= pages.length) return false;
    page = n; render(currentTitle());
    return true;
  }
  const currentTitle = () => sheetEl.querySelector('.sheettabs') ? '' : titleNow;

  backEl.addEventListener('click', close);

  /* ---------- めくって いる とちゅうの ごタッチを ふせぐ ----------
     ボタンの 上に 指を おいた まま 上下に めくると、
     指を はなした ときに その ボタンが おされて しまう。

     さわった ところから 10ドット より 多く 動いて いたら、
     それは「めくった」ので あって「おした」のでは ない。
     おす のを なかった ことに する。
     （つかまえるのは 中に とどく 前。だから どの ボタンにも 効く） */
  let tapX = 0, tapY = 0, tapMoved = false;
  sheetEl.addEventListener('pointerdown', (e) => {
    tapX = e.clientX; tapY = e.clientY; tapMoved = false;
  }, true);
  sheetEl.addEventListener('pointermove', (e) => {
    if(tapMoved) return;
    if(Math.hypot(e.clientX - tapX, e.clientY - tapY) > 10) tapMoved = true;
  }, true);
  sheetEl.addEventListener('click', (e) => {
    if(!tapMoved) return;
    tapMoved = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);

  // 下に振り切ったら閉じる。横に振ったらページ送り
  let sy = null, sx = null;
  sheetEl.addEventListener('pointerdown', (e) => {
    if(e.target.closest('input,select,button')) return;
    sy = e.clientY; sx = e.clientX;
  });
  /* よこ画面では 右から 出るので、閉じ方も 右へ ふり切る */
  const sideMode = () => window.matchMedia
    && window.matchMedia('(orientation:landscape) and (max-height:560px)').matches;

  sheetEl.addEventListener('pointerup', (e) => {
    if(sy !== null){
      const dy = e.clientY - sy, dx = e.clientX - sx;
      if(sideMode()){
        if(dx > 70 && Math.abs(dx) > Math.abs(dy)) close();
      } else if(Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5){
        swipe(dx);
      } else if(dy > 70){
        close();
      }
    }
    sy = null; sx = null;
  });

  return { open, openPages, close, isOpen,
           refresh: () => { if(isOpen() && !holding) render(currentTitle()); } };
}

/* ---------- 部品 ---------- */


/* ---------- ながい せつめいを ぜんぶ たたむ ----------
   せつめいを あちこちに 直に 書いて きた ので、
   画面が 文字だらけに なって ボタンが うもれて いた。
   1つ1つ 書きなおすと 見のがす ので、
   組み立てた あとに まとめて たたむ。

   1行目 だけ 出して、のこりは ❓ を おした ときに 出す。
   みじかい もの（1行・44字みまん）は そのまま。 */


function foldNotes(host){
  const NL = String.fromCharCode(10);
  host.querySelectorAll('.empty').forEach(el => {
    if(el.dataset.fold) return;
    if(el.querySelector('button')) return;
    const full = (el.textContent || '').trim();
    if(!full) return;
    const lines = full.split(NL).map(x => x.trim()).filter(x => x !== '');
    if(lines.length < 2 && full.length < 44) return;
    el.dataset.fold = '1';

    /* 1行目 では なく「1つめの 文」を 出す。
       せつめいは 見た目で 折り返して 書いて あるので、
       1行目 だけ 取ると
       「おく・ひだり・みぎ・天じょう・ゆか・うしろ の 6まいを」
       の ように 文の とちゅうで 切れて しまう。 */
    /* 行を つなぐ ときは あいだに ひとつ すきまを 入れる。
       この せつめいは ことばの くぎりに すきまを 使って いる ので、
       つめて つなぐと「6まいをはこの」の ように くっついて しまう。 */
    const flat = lines.join(' ').replace(/\s+/g, ' ').trim();
    let head = flat;
    const dot = flat.indexOf('。');
    if(dot >= 0 && dot < flat.length - 1){
      head = flat.slice(0, dot + 1);                 // 1つめの 文まで
    } else if(flat.length > 44){
      /* 「。」が さいごに しか 無い ながい 文。
         ことばの とちゅうで 切ると 読めない ので、
         はじめの ほうの 「、」で 切る。 */
      const k = flat.slice(0, 46).lastIndexOf('、');
      head = k > 12 ? flat.slice(0, k + 1) + '…' : flat.slice(0, 42) + '…';
    }

    el.textContent = '';
    const t = document.createElement('span');
    t.style.cssText = 'text-align:left';
    t.textContent = head;
    el.appendChild(t);

    if(head.length >= flat.length) return;

    const d = document.createElement('div');
    d.style.cssText = 'text-align:left;margin-top:6px;white-space:pre-wrap';
    d.hidden = true;
    d.textContent = lines.join(NL);
    el.appendChild(d);

    /* ？は 小さく。見出しの おしりに ちょこんと つける。
       まえは 大きな まるい ボタンを せつめいの よこに 置いて いて、
       文より 目立って じゃま だった。 */
    const q = document.createElement('button');
    q.textContent = '?';
    q.title = 'くわしく';
    q.setAttribute('aria-label', 'くわしく');
    /* おす たびに 出す・しまう を 入れかえる。
       （さわって いる あいだ だけ 出す やり方も ためしたが、
         読んで いる とちゅうで 指を うごかすと 消えて しまう ので
         こちらに もどした） */
    q.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      d.hidden = !d.hidden;
      q.classList.toggle('on', !d.hidden);
      q.title = d.hidden ? 'くわしく' : 'とじる';
    });

    /* すぐ 上の 見出しに つける。見出しが 無い（または もう
       ？が ついて いる）ときだけ、文の うしろに 小さく 置く。 */
    /* 見出しは すぐ 上 とは かぎらない（あいだに ボタンが 1つ 入る
       ことが ある）ので、3つ 手前まで さかのぼって さがす。
       ただし べつの せつめいを またいだら やめる
       ＝ よその 見出しに ？が つかない ように する。 */
    let h = el.previousElementSibling;
    for(let i = 0; i < 3 && h && h.tagName !== 'H2'; i++){
      if(h.dataset && h.dataset.fold) { h = null; break; }
      h = h.previousElementSibling;
    }
    if(h && h.tagName === 'H2' && !h.dataset.title && !h.querySelector('button')){
      q.style.cssText = 'background:none;border:0;color:inherit;font:inherit;'
        + 'font-size:.8em;opacity:.75;padding:0 2px;margin-left:2px;'
        + 'cursor:pointer;vertical-align:baseline;line-height:1';
      h.appendChild(q);
    } else {
      q.style.cssText = 'background:none;border:0;color:inherit;font:inherit;'
        + 'font-size:.9em;opacity:.7;padding:0 4px;cursor:pointer;'
        + 'text-decoration:underline';
      el.insertBefore(q, d);
    }
  });
}


export function field(label, node, valueNode){
  const r = document.createElement('div');
  r.className = 'field';
  const l = document.createElement('label');
  l.textContent = label;
  r.appendChild(l);
  r.appendChild(node);
  if(valueNode) r.appendChild(valueNode);
  return r;
}

/* ---------- すべりを「よこに 動かした ときだけ」効かせる ----------
   シートを 上下に めくって いる とちゅう、指が すべりの 上を
   通る だけで 数字が 変わって しまって いた。

   ・さわった しゅんかんの 数字を おぼえておく
   ・たてに 動いた ぶんが よこより 大きい あいだは、
     数字を もどして なかった ことに する
   ・よこに 8ドット 動いたら「これは いじる 気だ」と きめて 効かせる

   さらに touch-action:pan-y で、たての めくりは ブラウザに まかせる。 */
/* ---------- つまみの「きりの いい 数字」----------

   0 に ぴたりと 合わせるのが むずかしい、という ところから。

     ふだん … 0・いちばん 小さい・いちばん 大きい の 3つ だけ
              吸いつく（7ドット ぶん）。ここが 手で 合わせにくい ところ。
              とちゅうの 数字は じゃま しない（47 が 50 に ならない）。
     長おし … 0.4秒 おしたままに してから 動かすと、
              きりの いい 数字だけを 通る（間の 数字に ならない）。

   きりの いい 数字は はばから 出す。
   0〜1 なら 0.1 きざみ、0〜100 なら 10 きざみ、
   -180〜180 なら 45 きざみ、という ぐあい。 */
function niceStep(span){
  const raw = span / 8;
  const base = Math.pow(10, Math.floor(Math.log10(raw)));
  /* いちばん 近い ものを えらぶ。「はじめに こえた もの」に すると
     0〜100 が 20きざみ に なって しまう（10 の ほうが しっくり くる）。 */
  let best = base, bd = Infinity;
  for(const m of [1, 2, 2.5, 5, 10]){
    const v = base * m, d = Math.abs(v - raw);
    if(d < bd){ bd = d; best = v; }
  }
  return best;
}

function stopsFor(min, max){
  const span = max - min;
  if(!(span > 0)) return [];
  const st = niceStep(span);
  const out = [];
  const first = Math.ceil(min / st) * st;
  for(let v = first; v <= max + 1e-9; v += st) out.push(+v.toFixed(6));
  if(min < 0 && max > 0 && !out.some(v => Math.abs(v) < 1e-9)) out.push(0);
  if(!out.some(v => Math.abs(v - min) < 1e-9)) out.push(min);
  if(!out.some(v => Math.abs(v - max) < 1e-9)) out.push(max);
  /* 90°/180° は よく つかう ので、角度の はばの ときは 足しておく */
  if(span >= 180){
    for(const q of [-180, -90, 90, 180])
      if(q >= min && q <= max && !out.some(v => Math.abs(v - q) < 1e-9)) out.push(q);
  }
  return out.sort((a, b) => a - b);
}

/* 長おしの 知らせは はじめの 1回だけ（毎回 出ると うるさい） */
let coarseTold = false;

export function guardSlide(i, apply){
  let x0 = 0, y0 = 0, v0 = null, armed = false;
  let coarse = false, holdT = null;

  const PULL_PX = 7;          // ふだんの 吸いつき（ドット）

  const snap = () => {
    const min = +i.min, max = +i.max, step = +i.step || 0.001;
    /* ふだんは はしと 0 だけ。長おし中は きりの いい 数字ぜんぶ。 */
    const stops = coarse ? stopsFor(min, max)
      : [min, max].concat(min < 0 && max > 0 ? [0] : []);
    if(!stops.length) return;
    const w = i.getBoundingClientRect().width || 200;
    const per = (max - min) / Math.max(1, w);         // 1ドット ぶんの 数
    const tol = coarse ? Infinity : PULL_PX * per;
    const val = +i.value;
    let best = null, bd = Infinity;
    for(const st of stops){
      const d = Math.abs(val - st);
      if(d < bd){ bd = d; best = st; }
    }
    if(best === null || bd > tol) return;
    const q = Math.round(best / step) * step;
    const fixed = +q.toFixed(6);
    if(+i.value !== fixed) i.value = fixed;
  };

  i.addEventListener('pointerdown', (e) => {
    x0 = e.clientX; y0 = e.clientY; v0 = i.value;
    S.dragging = true;            // 画質を「あらく」に する あいだ
    coarse = false;
    clearTimeout(holdT);
    /* 長おし＝ きりの いい 数字だけ を 通る モード */
    holdT = setTimeout(() => {
      coarse = true;
      i.classList.add('coarse');
      if(!coarseTold){ coarseTold = true; notify('きりの いい 数字だけに なります'); }
    }, 400);
    // マウスは まちがえようが ないので すぐ 効かせる
    armed = e.pointerType === 'mouse';
    if(armed) apply();
  });

  i.addEventListener('pointermove', (e) => {
    const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0);
    if(!coarse && (dx > 10 || dy > 10)) clearTimeout(holdT);   // 動いたら 長おしでは ない
    if(armed || v0 === null) return;
    if(dx >= 8 && dx > dy){ armed = true; apply(); }
  });

  i.addEventListener('input', () => {
    if(armed){ snap(); return apply(); }
    i.value = v0;                 // まだ その気が ないので もどす
  });

  const end = () => {
    armed = false; v0 = null; coarse = false;
    clearTimeout(holdT);
    i.classList.remove('coarse');
    if(S.dragging){ S.dragging = false; onChange(); }   // きれいに 描き直す
  };
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => i.addEventListener(ev, end));
}

export function slider(label, get, set, min, max, step, fmt){
  const i = document.createElement('input');
  i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = get();
  const v = document.createElement('span');
  v.className = 'val';
  const show = () => v.textContent = (fmt ? fmt(+i.value) : (+i.value).toFixed(2));
  show();
  i.addEventListener('pointerdown', () => { holdSheet(true); beginEdit(label + 'をかえる'); });
  guardSlide(i, () => { set(+i.value); show(); onChange(); });
  i.addEventListener('change', () => { holdSheet(false); commitEdit(); });
  ['pointerup','pointercancel','blur'].forEach(ev => i.addEventListener(ev, () => holdSheet(false)));
  return field(label, i, v);
}

/** キーフレームが打たれているレイヤーなら、値を変えたときに いまの時間のキーフレームも更新する。
    キーフレームが無いうちは素の値を変えるだけ（勝手にキーフレームが増えない）。 */
export function animSlider(label, layer, ch, min, max, step, fmt){
  const get = () => channelValue(layer, ch, S.time);
  const set = (v) => {
    if(ch === 'tint'){
      layer.tint = layer.tint || { color:'#F2A0B8', amount:0 };
      layer.tint.amount = v;
    } else if(ch === 'stroke'){
      layer.stroke = layer.stroke || { color:'#FFFEF7', width:0 };
      layer.stroke.width = v;
    } else if(ch === 'glowAmt'){
      layer.glow = layer.glow || { color:'#FFF2A8', amount:0, size:24 };
      layer.glow.amount = v;
    } else if(ch === 'shadowAmt'){
      layer.shadow = layer.shadow || { color:'#1E1C14', amount:0, x:14, y:18, blur:12 };
      layer.shadow.amount = v;
    } else layer[ch] = v;
    if(hasPins(layer)) setPin(layer, ch, S.time, v, 'smooth');
  };
  const i = document.createElement('input');
  i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = get();
  const val = document.createElement('span');
  val.className = 'val';
  const show = () => val.textContent = (fmt ? fmt(+i.value) : (+i.value).toFixed(2));
  show();
  i.addEventListener('pointerdown', () => { holdSheet(true); beginEdit(label + 'をかえる'); });
  guardSlide(i, () => { set(+i.value); show(); onChange(); });
  i.addEventListener('change', () => { holdSheet(false); commitEdit(); });
  ['pointerup','pointercancel','blur'].forEach(ev => i.addEventListener(ev, () => holdSheet(false)));
  return field(label, i, val);
}

export function btnRow(...buttons){
  const r = document.createElement('div');
  r.className = 'rowbtns';
  buttons.forEach(b => r.appendChild(b));
  return r;
}

export function button(text, fn, cls){
  const b = document.createElement('button');
  b.textContent = text;
  if(cls) b.className = cls;
  b.addEventListener('click', fn);
  return b;
}

/**
 * 色えらび。おすと カラーサークルが 下に ひらく。
 * まわりの わっか＝色あい、まん中の 四角＝こさ と 明るさ。
 */
export function colorPick(label, get, set){
  const NL = String.fromCharCode(10);
  const wrap = document.createElement('div');
  wrap.className = 'colorpick';

  const row = document.createElement('div');
  row.className = 'field';
  const lb = document.createElement('label');
  lb.textContent = label;
  row.appendChild(lb);

  // 色だけの まる。番号は となりに 出す（色の上に のせると 読みにくい）
  const btn = document.createElement('button');
  btn.className = 'swatch';
  btn.setAttribute('aria-label', label + 'をえらぶ');
  const code = document.createElement('span');
  code.className = 'val dot';

  const paint = (c) => { btn.style.background = c; code.textContent = c; };
  paint(get());
  row.appendChild(btn);
  row.appendChild(code);
  wrap.appendChild(row);

  const box = document.createElement('div');
  box.className = 'wheelbox';
  box.hidden = true;
  wrap.appendChild(box);

  let wheel = null, hexIn = null, favRow = null, favBtn = null;

  const use = (c, done) => {
    beginEdit(label + 'をかえる');
    set(c);
    paint(c);
    if(hexIn && document.activeElement !== hexIn) hexIn.value = c;
    if(wheel) wheel.set(c);
    if(favBtn) favBtn.textContent = hasFav(c) ? '★ おきにいり ずみ' : '☆ おきにいりに 入れる';
    onChange();
    if(done) commitEdit();
  };

  const buildFavs = () => {
    favRow.innerHTML = '';
    const list = favs();
    if(!list.length){
      const e = document.createElement('span');
      e.className = 'val';
      e.textContent = 'まだ ありません';
      favRow.appendChild(e);
      return;
    }
    list.forEach(c => {
      const b = document.createElement('button');
      b.className = 'favchip';
      b.style.background = c;
      b.title = c;
      b.setAttribute('aria-label', c);
      b.addEventListener('click', () => use(c, true));
      favRow.appendChild(b);
    });
  };

  /* ひらいたら、色えらびの 画面が ぜんぶ 見える ところまで 自動で すべらせる
     （下が 切れて いちいち 下げなくて いい ように）。高すぎる ときは 色の 行を 上に そろえる */
  const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => {
    let sc = wrap.parentElement;
    while(sc && sc !== document.body){
      const oy = getComputedStyle(sc).overflowY;
      if((oy === 'auto' || oy === 'scroll') && sc.scrollHeight > sc.clientHeight + 1) break;
      sc = sc.parentElement;
    }
    if(!sc || sc === document.body){ wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    const s = sc.getBoundingClientRect(), r = wrap.getBoundingClientRect();
    let d = 0;
    if(r.bottom > s.bottom - 8) d = r.bottom - s.bottom + 8;
    if(r.top - d < s.top + 8) d = r.top - s.top - 8;
    if(Math.abs(d) > 1) sc.scrollBy({ top: d, behavior: 'smooth' });
  }));

  btn.addEventListener('click', () => {
    const open = box.hidden;
    box.hidden = !open;
    holdSheet(open);                   // ひらいている間は 中身を 作り直さない
    if(!open) return;
    if(wheel){ reveal(); return; }

    wheel = createWheel(get(), (c, done) => use(c, done));
    box.appendChild(wheel.el);

    /* 色の ばんごうを 直に 打てるように */
    hexIn = document.createElement('input');
    hexIn.type = 'text';
    hexIn.value = get();
    hexIn.maxLength = 7;
    hexIn.spellcheck = false;
    hexIn.className = 'hexin dot';
    hexIn.setAttribute('aria-label', 'カラーコード');
    const applyHex = () => {
      let v = String(hexIn.value || '').trim();
      if(v[0] !== '#') v = '#' + v;
      if(!/^#[0-9a-f]{6}$/i.test(v)){
        hexIn.value = get();
        return notify('#ff88cc のように 6けたで 入れてね');
      }
      const rgb = parseHex(v);
      use(toHex(rgb[0], rgb[1], rgb[2]), true);
    };
    hexIn.addEventListener('change', applyHex);
    hexIn.addEventListener('keydown', (e) => { if(e.key === 'Enter'){ e.preventDefault(); applyHex(); } });
    box.appendChild(field('カラーコード', hexIn));

    /* おきにいり */
    favRow = document.createElement('div');
    favRow.className = 'favs';
    buildFavs();
    box.appendChild(field('おきにいり', favRow));

    favBtn = button(hasFav(get()) ? '★ おきにいり ずみ' : '☆ おきにいりに 入れる', () => {
      const c = get();
      if(hasFav(c)){ delFav(c); notify('おきにいりから 外しました'); }
      else { addFav(c); notify('おきにいりに 入れました'); }
      favBtn.textContent = hasFav(c) ? '★ おきにいり ずみ' : '☆ おきにいりに 入れる';
      buildFavs();
    });
    box.appendChild(btnRow(favBtn));

    const ok = button('とじる', () => {
      box.hidden = true;
      holdSheet(false);
      onChange();
    });
    ok.className = 'btn-y';
    box.appendChild(ok);
    reveal();
  });
  return wrap;
}

export function heading(text){
  const h = document.createElement('h2');
  h.textContent = text;
  return h;
}

const SWAY_HINT = 'いまの時間から さいごまで、ゆれるキーフレームを ならべます。'
  + String.fromCharCode(10)
  + '「おくれ」を大きくすると、毛先ほど おくれて しなります。';

/* ---------- レイヤーの設定 ---------- */
let onAddFrames = async () => 0;
export function setFrameAdder(fn){ onAddFrames = fn; }

/* 絵だけ 入れかえる（AEの「フッテージを 置き換え」と 同じ かんがえ方） */
let onReplaceImg = async () => 0;
export function setImageReplacer(fn){ onReplaceImg = fn; }
/* 入れかえた あとも 見た目の 大きさを そのままに するか（おぼえて おく） */
let keepSizeOnSwap = true;

let notify = () => {};
export function setNotifier(fn){ notify = fn; }

/* 🗣 こえ（読み上げ）と 📥 もってくる（ほかの 道具から）の 画面を ひらく 口。
   中身は ui/tsunagi.js。ここからは 入口の ボタンだけ 出す。 */
let onKoe = null, onMotte = null;
export function setTsunagiOpeners(koe, motte){ onKoe = koe; onMotte = motte; }

export function buildLayerSheet(box, closeFn){
  const NL = String.fromCharCode(10);
  const l = selected();
  /* 🔊 の 行は 絵では ない ので、おとの 設定を そのまま 出す */
  if(l && l.kind === 'audio'){
    const h = document.createElement('div');
    h.className = 'empty';
    h.style.textAlign = 'left';
    h.textContent = 'この 行は おとです。絵には 出ません。' + NL
      + 'タイムラインの この 行に 波形が 出て いる ので、' + NL
      + 'どこで しゃべって いるかが 見えます。';
    box.appendChild(h);
    audioRows(box, closeFn);
    return;
  }
  if(!l){
    const p = document.createElement('div');
    p.className = 'empty';
    p.textContent = 'レイヤーをえらんでね';
    box.appendChild(p);
    return;
  }

  /* 💬 セリフ枠は「文を 書く」のが 目あて なので いちばん 上に 出す。
     なまえや 不透明度の 下に あると 見つからない。 */
  talkRow(box, l, closeFn);
  /* 🔤 動く文字も おなじ。えらんだら まず 文字・うごき・1文字ずつ（Lyrica の Clip Editor の Text が 先） */
  if(l.kind === 'moji'){
    mojiSection(box, false);
    box.appendChild(heading('レイヤーの 設定'));
  }

  const nameIn = document.createElement('input');
  nameIn.value = l.name;
  nameIn.addEventListener('change', () => {
    edit('なまえをかえる', () => { l.name = nameIn.value || l.name; });
    onChange();
  });
  box.appendChild(field('名前', nameIn));

  /* カギ。かけると 絵の上では さわれない。
     行に ボタンを 置くと ごちゃつくので ここに 入れた。
     かかっている ときは 名前の 先頭に 🔒 が つく。 */
  box.appendChild(field('ロック', (() => {
    const b = document.createElement('button');
    const show = () => {
      b.textContent = l.locked ? '🔒 かかっている' : '🔓 かかっていない';
      b.classList.toggle('on', !!l.locked);
    };
    show();
    b.style.flex = '1';
    b.addEventListener('click', () => {
      edit(l.locked ? 'カギをあける' : 'カギをかける', () => { l.locked = !l.locked; });
      show();
      notify(l.locked ? '絵の上では さわれなくなりました' : 'さわれるように しました');
      onChange();
    });
    return b;
  })()));

  /* ---- カメラに 合わせない（画面に 固定）----
     まえは「奥行き（カメラ用）」の 中に しまって いて、
     しかも カメラが 無い ときは まるごと 出て いなかった ので
     見つけられない と 言われた。
     なまえ・カギ の すぐ 下、いつも 出す ところに 移した。
     フォルダでも 同じ ように 出る。 */
  box.appendChild(field('カメラの影響', (() => {
    const b = document.createElement('button');
    const show = () => {
      b.textContent = l.noCam ? '📌 画面に 固定（カメラに 合わせない）'
                              : '🎥 カメラに 合わせる';
      b.classList.toggle('on', !!l.noCam);
    };
    show();
    b.style.flex = '1';
    b.addEventListener('click', () => {
      edit('カメラとの つながり', () => { l.noCam = !l.noCam; });
      show();
      notify(l.noCam ? 'カメラが ゆれても そのままに なります'
                     : 'カメラに 合わせて 動きます');
      onChange();
    });
    return b;
  })()));
  {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '画面に 固定 すると、カメラの ふれ・よせ・まわりこみを'
      + String.fromCharCode(10)
      + 'ぜんぶ うけません。セリフ枠・ロゴ・字まく むけ。';
    box.appendChild(n);
  }

  const pct = v => Math.round(v * 100) + '%';
  box.appendChild(animSlider('不透明度', l, 'opacity', 0, 1, 0.01, pct));

  /* ---- トラックマット（AEと 同じ）----
     すぐ 上の レイヤーの 形（か 明るさ）で、この レイヤーを ぬく。
     トラックマットに なった レイヤーは 出なくなる。 */
  if(l.kind !== 'adjust'){
    box.appendChild(field('トラックマット', (() => {
      const sel = document.createElement('select');
      [['', 'つかわない'],
       ['alpha',    '上の 形で ぬく'],
       ['alphaInv', '上の 形を 消す（ぎゃく）'],
       ['luma',     '上の 明るい ところを のこす'],
       ['lumaInv',  '上の 暗い ところを のこす']
      ].forEach(([v2, label]) => {
        const o = document.createElement('option');
        o.value = v2; o.textContent = label;
        if((l.matte || '') === v2) o.selected = true;
        sel.appendChild(o);
      });
      sel.addEventListener('change', () => {
        edit('トラックマット', () => { l.matte = sel.value || null; });
        notify(sel.value ? 'すぐ上の レイヤーで ぬきます（上は 出なくなります）'
                         : 'トラックマットを やめました');
        onChange();
      });
      return sel;
    })()));
  }

  /* ---- 描画モード（フォトショップの 乗算 など）----
     下に ある 絵と どう まぜるか。「乗算」は かけ算 ＝ かげ用。
     PSD の レイヤーモードと 同じ 名前なので、
     読みこみ・書き出しで そのまま 行き来できる。 */
  box.appendChild(field('描画モード', (() => {
    const sel = document.createElement('select');
    const opts = [
      ['normal', 'ふつう'],
      ['multiply', '乗算（かげ）'],
      ['screen', 'スクリーン（ひかり）'],
      ['overlay', 'オーバーレイ'],
      ['add', '加算（あかるく）'],
      ['darken', '比較（暗）'],
      ['lighten', '比較（明）'],
      ['softlight', 'ソフトライト'],
      ['hardlight', 'ハードライト'],
      ['colordodge', '覆い焼き'],
      ['colorburn', '焼きこみ'],
      ['difference', '差の絶対値']
    ];
    for(const [v, t] of opts){
      const o = document.createElement('option');
      o.value = v; o.textContent = t;
      sel.appendChild(o);
    }
    sel.value = l.blend || 'normal';
    sel.style.flex = '1';
    sel.addEventListener('change', () => {
      edit('描画モードをかえる', () => { l.blend = sel.value; });
      onChange();
    });
    return sel;
  })()));

  /* フォルダは 絵を持たないので、まとめて動かすところだけ出す */
  if(isFolder(l)){
    const n = membersOf(S.proj, l).length;
    box.appendChild(animSlider('横スケール', l, 'scaleX', 0.05, 4, 0.01, pct));
    box.appendChild(animSlider('縦スケール', l, 'scaleY', 0.05, 4, 0.01, pct));
    box.appendChild(aspectRow(l));
    box.appendChild(animSlider('回転', l, 'rot', -180, 180, 1, v => Math.round(v) + '°'));

    const note = document.createElement('div');
    note.className = 'empty';
    note.style.textAlign = 'left';
    note.textContent = '中身は ' + n + 'まい。'
      + String.fromCharCode(10)
      + 'ここを動かすと 中身ぜんぶが いっしょに動きます。'
      + String.fromCharCode(10)
      + '塗り・ぼかし・境界線は、中身を1まいにまとめてから'
      + String.fromCharCode(10)
      + 'かかります。だから ふちは 外がわにだけ 出ます。';
    box.appendChild(note);

    spanRow(box, l, closeFn);
    remapRow(box, l);
    warpRow(box, l, closeFn);
    ballRow(box, l);
    buildLook(box, l, { flip: false, close: closeFn });

    /* ---- バラで 動かす（AEの コラップス）----
       ふだん フォルダは 中身を 1まいの 紙に まとめて 出す。
       それを やめて、中身 1まい 1まいを カメラに 直に 見せる。 */
    /* 立体・奥行きは フォルダにも きく。
       まとめた 1まいの 紙を、奥行きの ところに 立てて うつす
       （camera.js の sheetQuad3D）ので、
       ふつうの レイヤーと 同じ 手ざわりで たおせる。 */
    tiltRow(box, l);
    depthRow(box, l);

    box.appendChild(heading('🎥 カメラと 奥行き'));
    const col = !!l.collapse;
    box.appendChild(btnRow(
      button(col ? '✅ 中身を バラで 動かす' : '⬜ 中身を バラで 動かす', () => {
        edit('バラで 動かす', () => { l.collapse = !col; });
        notify(col ? 'フォルダを 1まいの 紙に もどしました'
                   : '中身が それぞれの 奥行きで 動くように なりました');
        onChange();
      })
    ));
    const cnote = document.createElement('div');
    cnote.className = 'empty';
    cnote.style.textAlign = 'left';
    cnote.textContent = col
      ? ('中身の 1まい 1まいが、自分の 奥行きで 動きます。' + NL
         + 'フォルダの 中でも 手前と おくの ずれが 出ます。' + NL
         + 'そのかわり、フォルダに かける 不透明度・境界線・' + NL
         + 'ワープ は 中身 それぞれに かかる かたちに なります。')
      : ('いまは 中身ぜんぶで 1まいの 紙 です。' + NL
         + 'まとめて うすく したり ゆがめたり できる かわりに、' + NL
         + '中の 奥行きの ちがいは 出ません。' + NL
         + 'PSDの グループを 立体に したい ときは オンに。');
    box.appendChild(cnote);

    box.appendChild(btnRow(
      button('📂 フォルダを ほどく', () => {
        edit('フォルダをほどく', () => { ungroup(S.proj, l, S.time); });
        S.sel = null;
        notify(n + 'まいを 外に出しました');
        onChange();
        if(closeFn) closeFn();
      })
    ));
    return;
  }

  box.appendChild(animSlider('横スケール', l, 'scaleX', 0.05, 4, 0.01, pct));
  box.appendChild(animSlider('縦スケール', l, 'scaleY', 0.05, 4, 0.01, pct));
  box.appendChild(aspectRow(l));
  box.appendChild(animSlider('回転', l, 'rot',   -180, 180, 1, v => Math.round(v) + '°'));

  /* ---------- コマ ---------- */
  /* 文字レイヤーは 絵が1まいしか無いので、コマの欄は 出さない。
     テキストのページに 用があるものだけ 残す。 */
  if(l.kind === 'text'){
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '文字そのものを かえるときは 下の「🅰もじ」から。';
    box.appendChild(n);
    box.appendChild(clipRow(l));
    spanRow(box, l, closeFn);
  warpRow(box, l, closeFn);
    buildLook(box, l, { flip: true, close: closeFn });
    parentLink(box, l, closeFn);
    otherRow(box, l, closeFn);
    return;
  }

  if(l.kind === 'adjust'){
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = 'この かみ じたいは 見えません。' + NL
      + '下に ある ものへ まとめて 色の 調整・ぼかしを かけます。' + NL
      + '四角を 小さく すると、その ところ だけに かかります。' + NL
      + '（✂ マスクを かこめば その 形の 中だけ）';
    box.appendChild(n);
    box.appendChild(clipRow(l));
    spanRow(box, l, closeFn);
    remapRow(box, l);
    buildLook(box, l, { flip: false, close: closeFn });
    parentLink(box, l, closeFn);
    otherRow(box, l, closeFn);
    return;
  }

  box.appendChild(heading('コマ（' + l.frames.length + 'まい）'));
  if(l.frames.length <= 1){
    const h = document.createElement('div');
    h.className = 'empty';
    h.textContent = '画像を追加すると、コマ送りのアニメになります';
    box.appendChild(h);
  }

  const strip = document.createElement('div');
  strip.className = 'framestrip';
  const now = valuesAt(l, S.time).frame;
  l.frames.forEach((aid, i) => {
    const a = S.proj.assets[aid];
    const b = document.createElement('button');
    b.className = 'frameitem' + (i === now ? ' on' : '');
    b.title = (i + 1) + 'コマめ';
    const im = document.createElement('img');
    if(a) im.src = a.src;
    im.alt = '';
    b.appendChild(im);
    const n = document.createElement('span');
    n.textContent = i + 1;
    b.appendChild(n);
    b.addEventListener('click', () => {
      // いまの時間から このコマ にする
      edit((i + 1) + 'コマめにする', () => setPin(l, 'frame', S.time, i, 'hold'));
      onChange();
    });
    strip.appendChild(b);
  });
  box.appendChild(strip);

  const addFrames = document.createElement('input');
  addFrames.type = 'file';
  addFrames.accept = 'image/png,image/jpeg';
  addFrames.multiple = true;
  addFrames.hidden = true;
  addFrames.addEventListener('change', async (e) => {
    const n = await onAddFrames(e.target.files, l);
    e.target.value = '';
    onChange();
  });
  box.appendChild(addFrames);

  box.appendChild(btnRow(
    button('＋ コマを追加', () => addFrames.click()),
    button('コマのキーフレームを削除', () => {
      edit('コマのキーフレームを消す', () => {
        framePinTimes(l).forEach(t => removePin(l, t, 'frame'));
      });
      onChange();
    })
  ));

  /* ---------- 絵だけ 入れかえる ----------
     動き（キーフレーム・親子・タイミング・エフェクト）は そのままで、
     はって ある 絵 だけを すげかえる。
     絵の 大きさが ちがっても、パペットピンは 同じ ところを さす ように
     こちらで なおす。 */
  const swapOne = document.createElement('input');
  swapOne.type = 'file';
  swapOne.accept = 'image/png,image/jpeg';
  swapOne.hidden = true;
  swapOne.addEventListener('change', async (e) => {
    await onReplaceImg(e.target.files, l, { all: false, keepSize: keepSizeOnSwap });
    e.target.value = '';
    onChange();
  });
  box.appendChild(swapOne);

  const swapAll = document.createElement('input');
  swapAll.type = 'file';
  swapAll.accept = 'image/png,image/jpeg';
  swapAll.multiple = true;
  swapAll.hidden = true;
  swapAll.addEventListener('change', async (e) => {
    await onReplaceImg(e.target.files, l, { all: true, keepSize: keepSizeOnSwap });
    e.target.value = '';
    onChange();
  });
  box.appendChild(swapAll);

  const swapRow = btnRow(
    button('このコマの画像を差し替え', () => swapOne.click()),
    button(l.frames.length > 1 ? '🔁 コマ ぜんぶ' : '🔁 べつの画像に 差し替え', () => swapAll.click())
  );
  box.appendChild(swapRow);

  const keepBtn = button('', () => {
    keepSizeOnSwap = !keepSizeOnSwap;
    paintKeep();
  });
  const paintKeep = () => {
    keepBtn.textContent = (keepSizeOnSwap ? '✓ ' : '　') + '元のサイズを保つ';
    keepBtn.classList.toggle('on', keepSizeOnSwap);
  };
  paintKeep();
  box.appendChild(btnRow(keepBtn));

  /* ✂ AI で 背景を 消す（透明に する） */
  if(l.kind === 'image' && l.frames.length){
    box.appendChild(btnRow(button('✂ AIで 背景を 消す', () => {
      import('../io/haikei.js?v=477').then(m => m.openHaikei(l, { toast: notify, done: () => onChange() }))
        .catch(e => { console.error(e); notify('読みこめませんでした'); });
    })));
  }

  const swapNote = document.createElement('div');
  swapNote.className = 'empty';
  swapNote.style.textAlign = 'left';
  swapNote.textContent = '絵だけ かえて、うごきは そのまま のこします。'
    + NL + 'キーフレーム・ワープ・マスクは 絵の 大きさに 合わせて なおします。'
    + NL + '「コマ ぜんぶ」は、えらんだ まい数が そのまま コマに なります。';
  box.appendChild(swapNote);

  if(l.frames.length > 1){
    const sp = document.createElement('div');
    sp.className = 'rowbtns';
    [['0.1秒', 0.1], ['0.2秒', 0.2], ['0.5秒', 0.5]].forEach(([label, sec]) => {
      const b = button('1コマ ' + label, () => {
        edit('コマを等間隔にならべる', () => spreadFrames(l, sec, S.time));
        onChange();
      });
      b.style.flex = '1';
      sp.appendChild(b);
    });
    box.appendChild(field('ならべる', sp));
    const note = document.createElement('div');
    note.className = 'empty';
    note.style.textAlign = 'left';
    note.textContent = 'ならべたあと、タイムラインの◆を\n横にずらすと ためが作れます';
    box.appendChild(note);
  }

  /* ---------- パペットピン ---------- */
  if(l.pins && l.pins.length){
    box.appendChild(heading('パペットピンのかたさ（' + l.pins.length + '本）'));
    const setStiff = (v) => { l.stiff = v; if(l.mesh) l.mesh.dirty = true; };
    box.appendChild(slider('かたさ',
      () => l.stiff == null ? 1.4 : l.stiff,
      setStiff,
      0.4, 10, 0.1,
      v => v >= RIGID ? '関節' : v < 0.8 ? 'ふにゃ' : v < 2.2 ? 'ふつう' : 'しっかり'));

    const preset = document.createElement('div');
    preset.className = 'rowbtns';
    [['かみ・しっぽ', 0.8], ['ふく・耳', 2.0], ['うで・ゆび', 9]].forEach(([label, v]) => {
      const b = button(label, () => {
        edit('かたさをかえる', () => setStiff(v));
        notify(v >= RIGID ? '関節で カクッと 曲がります' : 'なめらかに 曲がります');
        onChange();
      });
      b.style.flex = '1';
      b.classList.toggle('on', Math.abs((l.stiff == null ? 1.4 : l.stiff) - v) < 0.3);
      preset.appendChild(b);
    });
    box.appendChild(field('プリセット', preset));

    const h = document.createElement('div');
    h.className = 'empty';
    h.style.textAlign = 'left';
    h.textContent = 'かたさは ぜんたいの しなり具合です。'
      + String.fromCharCode(10)
      + 'ひじ・ゆびのように 1か所だけ カクッと 折りたいときは、'
      + String.fromCharCode(10)
      + '「パペットピン」→ 🦴かんせつ で そのパペットピンを おしてください。'
      + String.fromCharCode(10)
      + '（うでは つけね→ひじ→手首→指先 の順に パペットピンをさす）';

    const jn = (l.pins || []).filter(p => p.joint).length;
    if(jn){
      const jd = document.createElement('div');
      jd.className = 'empty';
      jd.style.textAlign = 'left';
      jd.textContent = 'いま かんせつは ' + jn + 'か所（四角いパペットピン）';
      box.appendChild(jd);
    }
    box.appendChild(h);
  }

  panoRow(box, l);
  ballRow(box, l);
  tiltRow(box, l);
  depthRow(box, l);
  box.appendChild(clipRow(l));
  spanRow(box, l, closeFn);
  remapRow(box, l);
  warpRow(box, l, closeFn);
  buildLook(box, l, { flip: true, close: closeFn });

  parentLink(box, l, closeFn);
  otherRow(box, l, closeFn);

}

/* ================= うごき ================= */
/* ================= うごき =================
   ぜんぶ 1まいに ならべると 長すぎて さがせないので、
   「何を したいか」で 5つに 分けた。
   えらぶと それぞれ 別の画面に なる（タブでは ない）。 */

/** どのレイヤーにも つかう 小さな 道具 */
function motionHelp(box, l){
  const isPuppet = (ch) => /^P.+:(x|y)$/.test(ch);
  const chans = () => Object.keys(l.tracks || {}).filter(ch => !isPuppet(ch));
  const count = () => chans().reduce((n, ch) => n + ((l.tracks[ch] || []).length), 0);
  return { chans, count };
}

/** 上に「◀ もどる」を 出す */
function backRow(box, back){
  if(!back) return;
  const b = button('◀ うごき に もどる', back);
  b.style.flex = '1';
  box.appendChild(btnRow(b));
}

export function buildMotionSheet(box, open){
  const l = selected();
  if(!l){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'レイヤーをえらんでね';
    box.appendChild(e);
    return;
  }
  const NL = String.fromCharCode(10);
  const { count } = motionHelp(box, l);

  const now = count();
  const head = document.createElement('div');
  head.className = 'empty';
  head.style.textAlign = 'left';
  head.textContent = now
    ? '「' + l.name + '」に うごきのキーフレームが ' + now + 'コ あります。'
    : '「' + l.name + '」に まだ うごきのキーフレームは ありません。';
  box.appendChild(head);

  const MENU = [
    ['anim',   '✨ うごきを つける', 'イン・ループ・アウト。出る／ゆれる／消える'],
    ['chara',  '🧍 キャラのうごき',  'キャラの PSD で 入れた キャラを まとめて 直す'],
    ['shigusa', '🙋 キャラの しぐさ', 'うなずく・手を ふる・歩く・おじぎ など 20しゅ'],
    ['parts',  '🦴 パーツの うごき', 'しっぽふり・手まねき・先まで ぶらぶら など'],
    ['sabun',  '🔁 差分つなぎ',      '差分の 長さ・はずみ'],
    ['sway',   '🌬 ゆれ（ずっと）',  'かたむきの 大きさ・ひとゆれの 長さ・おくれ'],
    ['path',   '👆 パスを なぞる', 'なぞった みちを 何秒で 通るか'],
    ['beat',   '🥁 リズム（BPM）', '拍に あわせて キーフレームを うつ'],
    ['flip',   '🎞 パラパラ',      '☑ でえらんだ 絵を コマにして 順ぐりに 出す'],
    ['finish', '💨 仕上げ',        'モーションブラー／キーフレームの整理']
  ];

  MENU.forEach(([key, label, note]) => {
    const b = document.createElement('button');
    b.className = 'menuitem';
    const t = document.createElement('span');
    t.className = 'menutext';
    const bb = document.createElement('b');
    bb.textContent = label;
    const ii = document.createElement('i');
    ii.textContent = note;
    t.appendChild(bb); t.appendChild(ii);
    b.appendChild(t);
    const ar = document.createElement('span');
    ar.className = 'menuarrow';
    ar.textContent = '▸';
    b.appendChild(ar);
    b.addEventListener('click', () => open(key));
    box.appendChild(b);
  });
}


/* うごきの ボタンを 図つきで ならべる。

   字だけの ならびだと、どれが どんな 動きか さわるまで わからない。
   小さな 図（presets.js が 持っている SVG）を 上に のせて、
   「表示 / 移動 / 拡大・縮小」で 分けて 出す。 */
function presetGrid(box, list, run){
  CATS.forEach(cat => {
    const items = list.filter(p => p.cat === cat.key);
    if(!items.length) return;

    const sub = document.createElement('div');
    sub.className = 'subhead';
    sub.textContent = cat.label;
    box.appendChild(sub);

    const wrap = document.createElement('div');
    wrap.className = 'presets';
    items.forEach(p => {
      const b = document.createElement('button');
      b.className = 'preset';
      b.title = p.name;

      const fig = document.createElement('span');
      fig.className = 'pfig';
      fig.innerHTML = p.icon;          // 自分で 書いた 図だけ
      b.appendChild(fig);

      const t = document.createElement('span');
      t.className = 'pname';
      t.textContent = p.name;
      b.appendChild(t);

      b.addEventListener('click', () => run(p));
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  });
}


/* ================= 奥行き =================
   カメラが ある ときだけ 出す。
   カメラを ふった とき、手前の ものほど 大きく ずれる。 */
function depthRow(box, l){
  if(isCam(l)) return;
  if(!camOf(S.proj, S.time)) return;   /* カメラが 無ければ 奥行きの 話は 出さない */
  const NL = String.fromCharCode(10);

  box.appendChild(heading('奥行き（カメラ用）'));


  box.appendChild(btnRow(
    button('🎥 カメラの 画面へ', () => { onCam(); })
  ));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'カメラを 動かした とき、' + NL
    + '手前の ものは 大きく、おくの ものは すこしだけ ずれます。';
  box.appendChild(note);

  /* ---- フォルダの 中の 1まいは、そのままでは 奥行きが きかない ----
     フォルダは 中身を 1まいの 紙に まとめて から カメラに 見せる ので、
     中身 1つ1つの 奥行きは 出番が ない（フォルダの 奥行きに なる）。
     「バラで 動かす」に すると 中身が 1まいずつ カメラに 出るので きく。
     ここで すぐ 切りかえられる ように して おく。 */
  const host = nearestFolder(S.proj, l);
  if(host && !host.collapse){
    const w = document.createElement('div');
    w.className = 'empty';
    w.style.textAlign = 'left';
    w.textContent = 'いまは フォルダ「' + (host.name || 'フォルダ') + '」の'
      + ' 奥行きに なります。' + NL
      + '中身を 1まいずつ 置きたい ときは、下を おしてね。';
    box.appendChild(w);
    box.appendChild(btnRow(
      button('📂 「' + (host.name || 'フォルダ') + '」の 中身を バラで 動かす', () => {
        edit('バラで 動かす', () => { host.collapse = true; });
        notify('中身が それぞれの 奥行きで 動くように なりました');
        onChange();
      })
    ));
  }

  const show = () => (depthScale(l) * 100).toFixed(0) + '%の 大きさ';
  const sizeNote = document.createElement('div');
  sizeNote.className = 'empty';
  sizeNote.style.textAlign = 'left';
  const refresh = () => sizeNote.textContent = 'いまの 奥行きだと ' + show();
  refresh();

  box.appendChild(animSlider('奥行き', l, 'depth', DEPTH_MIN, DEPTH_MAX, 0.5,
    v => v === 0 ? 'ふつう' : (v < 0 ? 'てまえ ' + (-v) : 'おく ' + v)));
  box.appendChild(sizeNote);

  const dpin = document.createElement('div');
  dpin.className = 'empty';
  dpin.style.textAlign = 'left';
  dpin.textContent = '奥行きにも キーフレームが うてます。' + NL
    + '「おくへ とんで いく」「手前に せまって くる」が 作れます。';
  box.appendChild(dpin);

  const row = document.createElement('div');
  row.className = 'rowbtns';
  row.style.flexWrap = 'wrap';
  DEPTH_PRESETS.forEach(([label, v]) => {
    const b = button(label, () => {
      edit('奥行きを かえる', () => {
        l.depth = v;
        if(hasPins(l)) setPin(l, 'depth', S.time, v, 'smooth');
      });
      refresh();
      onChange();
    });
    b.style.flex = '0 0 30%';
    b.classList.toggle('on', (l.depth || 0) === v);
    row.appendChild(b);
  });
  box.appendChild(field('プリセット', row));
}


/* ================= 立体（3D） =================
   絵を おくへ たおす・よこに まわす。
   カメラが なくても きくが、カメラと いっしょに つかうと いちばん 生きる。 */
function tiltRow(box, l){
  if(isCam(l)) return;
  const NL = String.fromCharCode(10);
  box.appendChild(heading('立体（3D）'));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = '絵を 板だと 思って、おくへ たおしたり' + NL
    + 'よこに まわしたり できます。' + NL
    + 'おくに 行く ほうが せまく なる ので、ゆかや かべに 見えます。';
  box.appendChild(note);

  const deg = v => v === 0 ? 'まっすぐ' : (Math.round(v) + '°');
  /* キーフレームが うって あれば、その 時こくの キーフレームも いっしょに 直す
     ＝ 立体の 回転にも うごきが つけられる。 */
  box.appendChild(animSlider('おくへ たおす', l, 'rx', -80, 80, 1, deg));
  box.appendChild(animSlider('よこに まわす', l, 'ry', -80, 80, 1, deg));

  const hnote = document.createElement('div');
  hnote.className = 'empty';
  hnote.style.textAlign = 'left';
  hnote.textContent = '絵の 下に 出る 青い つまみを なぞっても、' + NL
    + '同じ ことが できます（よこ＝まわす／たて＝たおす）。';
  box.appendChild(hnote);

  const row = document.createElement('div');
  row.className = 'rowbtns';
  row.style.flexWrap = 'wrap';
  [['ゆか', 70, 0], ['てんじょう', -70, 0], ['ひだりの かべ', 0, 55],
   ['みぎの かべ', 0, -55], ['まっすぐ', 0, 0]].forEach(([label, rx, ry]) => {
    const b = button(label, () => {
      edit('立体に する', () => {
        l.rx = rx; l.ry = ry;
        if(hasPins(l)) ['rx', 'ry'].forEach(
          c => setPin(l, c, S.time, l[c], 'smooth'));
      });
      onChange();
    });
    b.style.flex = '0 0 30%';
    b.classList.toggle('on', (l.rx || 0) === rx && (l.ry || 0) === ry);
    row.appendChild(b);
  });
  box.appendChild(field('プリセット', row));

  /* いつも 正面（ビルボード）。
     カメラが 回りこんでも、この 絵だけは こっちを 向いた まま。
     キャラや ふきだしを 立体の 中に 置く ときに つかう。 */
  if(camOf(S.proj, S.time)){
    const bb = !!l.billboard;
    box.appendChild(btnRow(
      button(bb ? '✅ いつも 正面を むく' : '⬜ いつも 正面を むく', () => {
        edit('いつも 正面', () => { l.billboard = !bb; });
        notify(bb ? 'まわりこみに ついて まわるように しました'
                  : 'カメラが まわっても こっちを 向いた ままに しました');
        onChange();
      })
    ));
    const bn = document.createElement('div');
    bn.className = 'empty';
    bn.style.textAlign = 'left';
    bn.textContent = 'カメラが まわりこんでも、この 絵だけ' + NL
      + 'いつも こっちを 向いた ままに なります。' + NL
      + '立体の せかいに キャラや ふきだしを 置く ときに。' + NL
      + '奥行きの ずれは そのまま 出る ので、' + NL
      + '「その 場所に 立って いる」感じは のこります。';
    box.appendChild(bn);
  }

  if(is3D(l)){
    const w = document.createElement('div');
    w.className = 'empty';
    w.style.textAlign = 'left';
    w.textContent = 'たおして いる あいだは、この レイヤーの' + NL
      + '「親子付け」の 子は ついてきません。' + NL
      + 'いっしょに たおしたい ときは フォルダに 入れて、' + NL
      + 'フォルダごと たおして ください。';
    box.appendChild(w);
  }
}

/* ================= カメラ =================
   絵を 動かすのでは なく、見ている ほうを 動かす。
   カメラは ふつうの レイヤーなので、
   よこ・たて・ズーム・回転 に そのまま キーフレームが うてる。 */
export function buildCamSheet(box, back){
  backRow(box, back);
  const NL = String.fromCharCode(10);
  const cam = camOf(S.proj, S.time) || S.proj.layers.find(isCam);

  /* まえの ばんの カメラは いちばん 下の 行に できて いた。
     さがしにくい ので 上へ 上げる。
     カメラは 絵に 出ない ので、ならび順を かえても 見た目は 1ドットも 変わらない。 */
  if(cam && S.proj.layers[0] !== cam){
    const i = S.proj.layers.indexOf(cam);
    if(i > 0){
      S.proj.layers.splice(i, 1);
      S.proj.layers.unshift(cam);
      /* いま この シートを 組み立てて いる さいちゅう なので、
         ここで すぐ 知らせると シートが 二重に 出る
         （知らせる → 組み立て直し → もどってきて つづきを 足す）。
         組み立てが 終わってから 知らせる。 */
      setTimeout(onChange, 0);
    }
  }

  if(!cam){
    box.appendChild(heading('🎥 カメラ'));
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = 'カメラを 足すと、絵を 動かさずに' + NL
      + '「見ている ほう」を 動かせます。' + NL + NL
      + 'レイヤーごとに「奥行き」を きめて おくと、' + NL
      + 'カメラを ふった とき 手前の ものほど 大きく ずれて、' + NL
      + '絵が 立体に 見えます（アフターエフェクトと おなじ かんじ）。';
    box.appendChild(e);
    box.appendChild(btnRow(
      button('＋ カメラを つくる', () => {
        edit('カメラを つくる', () => {
          const c = newCamLayer(S.proj);
          /* いちばん 上の 行に 出す。絵には なにも 出ない ので
             ならび順は 見た目に ひびかない。さがしやすさが だいじ。 */
          S.proj.layers.unshift(c);
          S.sel = c.id;
        });
        notify('カメラを つくりました。タイムラインの 🎥 の 行です');
        onChange();
      })
    ));
    return;
  }

  box.appendChild(heading('🎥 カメラ'));

  const on = cam.visible !== false;
  box.appendChild(btnRow(
    button(on ? '✅ カメラ … オン' : '⬜ カメラ … オフ', () => {
      edit('カメラの 入り切り', () => { cam.visible = !on; });
      notify(on ? 'カメラを 切りました' : 'カメラを つけました');
      onChange();
    })
  ));

  if(!on){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '切って いる あいだは、奥行きも きかず、' + NL
      + 'ふつうに ならんだ 絵に なります。';
    box.appendChild(e);
    return;
  }

  const cx = S.proj.w / 2, cy = S.proj.h / 2;
  const px = v => Math.round(v) + 'px';
  box.appendChild(animSlider('よこに ふる', cam, 'x', cx - S.proj.w, cx + S.proj.w, 1,
    v => v === cx ? 'まん中' : px(v - cx)));
  box.appendChild(animSlider('たてに ふる', cam, 'y', cy - S.proj.h, cy + S.proj.h, 1,
    v => v === cy ? 'まん中' : px(v - cy)));
  box.appendChild(animSlider('ズーム（画角）', cam, 'scaleX', 0.2, 4, 0.01,
    v => (v * 100).toFixed(0) + '%'));
  box.appendChild(animSlider('回転', cam, 'rot', -180, 180, 1,
    v => Math.round(v) + '°'));

  /* ---- まわりこみ ----
     ここを 動かすと、まっすぐな 板でも「おくが せまい」形に なる。
     絵の すみの のぞき窓を なぞっても おなじ ことが できる。 */
  const orb = v => v === 0 ? 'まっすぐ' : (Math.round(v) + '°');
  box.appendChild(animSlider('よこに まわりこむ', cam, 'ry', -ORBIT_MAX, ORBIT_MAX, 1, orb));
  box.appendChild(animSlider('たてに まわりこむ', cam, 'rx', -ORBIT_MAX, ORBIT_MAX, 1, orb));

  const peek = document.createElement('div');
  peek.className = 'empty';
  peek.style.textAlign = 'left';
  peek.textContent = 'カメラが ある あいだ、絵の 右上に' + NL
    + '「そとから 見た 図」が 出ます。' + NL
    + 'そこを 指で なぞると、どの 行を えらんで いても' + NL
    + 'カメラが ぐるっと まわりこみます。' + NL
    + '2本指で つまんで ひろげると アップ（寄る）、' + NL
    + 'すぼめると 引き（下がる）。マウスの ホイールでも 同じ。' + NL
    + NL
    + 'まわりこむと、レイヤーは 奥行きの ところに 立てた' + NL
    + '「紙」に なります。奥行きを ちがえた ものほど 大きく ずれます。' + NL
    + 'フォルダは 中身ぜんぶで 1まいの 紙 です。' + NL
    + 'べつべつに 動かしたい ものは フォルダから 出して ください。';
  box.appendChild(peek);

  /* ---- ドリー（前後に 動く）----
     ズーム（画角）との ちがいが 大事な ところ。
     ズームは 絵ぜんたいが 同じだけ 大きく なるだけ だが、
     前後に 動くと 手前と おくで ずれ方が 変わる＝立体に なる。 */
  box.appendChild(heading('前後に 動く（ドリー）'));
  box.appendChild(animSlider('前後に 動く', cam, 'z', DOLLY_MIN, DOLLY_MAX, 0.1,
    v => v === 0 ? 'もとの ところ' : (v > 0 ? '前へ ' : 'うしろへ ') + Math.abs(v).toFixed(1)));
  const dn = document.createElement('div');
  dn.className = 'empty';
  dn.style.textAlign = 'left';
  dn.textContent = 'ズームは レンズだけ 望遠に する ので、' + NL
    + '手前も おくも 同じだけ 大きく なります。' + NL
    + 'ドリーは カメラごと 近づく ので、手前の ものほど' + NL
    + 'はやく 大きく なります（これが 立体に 見える もと）。' + NL
    + NL
    + 'ズームを しぼりながら 前へ 出すと、まわりだけ' + NL
    + 'ぐにゃっと 動く「めまい」の 画に なります。';
  box.appendChild(dn);

  /* ---- 魚眼 ---- */
  box.appendChild(heading('魚眼（ひろがる レンズ）'));
  box.appendChild(animSlider('レンズの ワープ', cam, 'fish', -1, 1, 0.05,
    v => Math.abs(v) < 0.03 ? 'ふつうの レンズ'
       : v > 0 ? 'ひろがる ' + Math.round(v * 100) + '%'
               : 'すぼまる ' + Math.round(-v * 100) + '%'));
  const fn3 = document.createElement('div');
  fn3.className = 'empty';
  fn3.style.textAlign = 'left';
  fn3.textContent = 'まん中が ふくらんで、はしが すぼまります。' + NL
    + 'ドアの のぞき穴から 見た かんじ。' + NL
    + 'マイナスに すると 逆に そります。' + NL
    + 'できあがった 絵ぜんたいに かかる ので、' + NL
    + '手前の ものも おくの ものも いっしょに ワープます。' + NL
    + 'キーフレームが うてる ので、寄る ときだけ ぐいっと ひろげる、も できます。';
  box.appendChild(fn3);

  /* ---- 注視点 ---- */
  box.appendChild(heading('注視点（回転の中心）'));
  const aim = !!cam.aim;
  box.appendChild(btnRow(
    button(aim ? '✅ 注視点を つかう' : '⬜ 注視点を つかう', () => {
      edit('注視点', () => {
        cam.aim = !aim;
        if(cam.aim && cam.tx == null){ cam.tx = cx; cam.ty = cy; cam.td = 0; }
      });
      notify(aim ? 'カメラの まん前を じくに もどしました'
                 : '注視点の まわりを まわるように しました');
      onChange();
    })
  ));
  const an = document.createElement('div');
  an.className = 'empty';
  an.style.textAlign = 'left';
  an.textContent = aim
    ? ('この 点の まわりを まわりこみます。' + NL
       + '画面の はしに いる キャラの まわりを ぐるっと 回れます。')
    : ('いまは カメラの まん前が じくです。' + NL
       + '画面の はしの ものを じくに したい ときは オンに。');
  box.appendChild(an);

  if(aim){
    box.appendChild(animSlider('よこ', cam, 'tx', 0, S.proj.w, 1, px));
    box.appendChild(animSlider('たて', cam, 'ty', 0, S.proj.h, 1, px));
    box.appendChild(animSlider('奥行き', cam, 'td', DEPTH_MIN, DEPTH_MAX, 0.5,
      v => v === 0 ? 'ふつう' : v.toFixed(1)));
    box.appendChild(btnRow(
      button('えらんだ レイヤーに 合わせる', () => {
        const t = selected();
        if(!t || isCam(t)) return notify('先に レイヤーを えらんでね');
        const tv = valuesAt(t, S.time);
        edit('注視点を 合わせる', () => {
          cam.tx = tv.x; cam.ty = tv.y; cam.td = depthOf(t);
          if(hasPins(cam)) ['tx','ty','td'].forEach(
            c => setPin(cam, c, S.time, cam[c], 'smooth'));
        });
        notify('「' + t.name + '」を じくに しました');
        onChange();
      })
    ));
  }

  /* ---- ピンぼけ ---- */
  box.appendChild(heading('ピンぼけ（ピントの ぼかし）'));
  box.appendChild(slider('ぼかしの つよさ', () => cam.dof || 0,
    v => cam.dof = v, 0, 12, 0.5,
    v => v < 0.01 ? 'なし' : v.toFixed(1)));
  box.appendChild(animSlider('ピントの 奥行き', cam, 'fd', DEPTH_MIN, DEPTH_MAX, 0.5,
    v => v === 0 ? 'ふつう' : v.toFixed(1)));
  const fn2 = document.createElement('div');
  fn2.className = 'empty';
  fn2.style.textAlign = 'left';
  fn2.textContent = 'ピントの 奥行きから 離れた 紙ほど ぼけます。' + NL
    + '手前を ぼかして おくを 見せる、の 切りかえも' + NL
    + 'ピントに キーフレームを うてば できます。' + NL
    + 'のぞき窓に 青い 点線で ピントの めんが 出ます。';
  box.appendChild(fn2);

  /* ---- 手ブレ ---- */
  box.appendChild(heading('手ブレ'));
  box.appendChild(slider('ゆれの 大きさ', () => cam.shake || 0,
    v => cam.shake = v, 0, 1, 0.05, v => v < 0.01 ? 'なし' : Math.round(v * 100) + '%'));
  box.appendChild(slider('ゆれの はやさ', () => cam.shakeSpd == null ? 1 : cam.shakeSpd,
    v => cam.shakeSpd = v, 0.2, 4, 0.1, v => v.toFixed(1) + 'ばい'));
  const sn = document.createElement('div');
  sn.className = 'empty';
  sn.style.textAlign = 'left';
  sn.textContent = '手持ちカメラの ゆれです。キーフレームは いりません。' + NL
    + '時こくから きまる 波なので、何回 書き出しても 同じ ゆれです。';
  box.appendChild(sn);

  /* ---- 残像 ---- */
  box.appendChild(heading('残像（モーションブラー）'));
  box.appendChild(slider('カメラの 残像', () => cam.mblur || 0,
    v => cam.mblur = v, 0, 1, 0.05,
    v => v < 0.01 ? 'なし'
       : (Math.round(v * 100) + '%（' + (0.5 + 2.5 * v).toFixed(1) + 'コマ）')));
  const mn = document.createElement('div');
  mn.className = 'empty';
  mn.style.textAlign = 'left';
  mn.textContent = 'カメラが 動くと 画面ぜんぶが 動く ので、' + NL
    + 'ここを 入れると 絵ぜんぶが まとめて ぶれます。' + NL
    + 'レイヤー 1つずつ 入れて まわらなくて すみます。';
  box.appendChild(mn);


  /* ---- うごかす ----
     スライダーは「キーフレームが 1つでも あれば」自動で キーフレームに なる しくみ。
     さいしょの 1本だけは 自分で うつ ひつようが ある ので、
     ここに ボタンを 出す（タイムラインを さがさなくて すむ）。
     ここが 無かった ので、スライダーを 動かしても
     うごきに ならなかった。 */
  const camPins = () => Object.values(cam.tracks || {}).reduce((n, k) => n + k.length, 0);

  const status = document.createElement('div');
  status.className = 'empty';
  status.style.textAlign = 'left';
  const showStatus = () => {
    const n = camPins();
    status.textContent = n
      ? ('いま キーフレームが ' + n + 'コ。' + NL
         + 'この あとは 時こくを うつして スライダーを 動かすだけで、' + NL
         + 'その 時こくに キーフレームが つきます。')
      : ('まだ キーフレームが ありません。' + NL
         + 'まず「◆ ここに キーフレームを うつ」を おしてください。' + NL
         + 'そのあとは 時こくを うつして スライダーを 動かすだけです。');
  };
  showStatus();

  box.appendChild(field('うごかす', btnRow(
    button('◆ ここに キーフレームを うつ', () => {
      edit('カメラの キーフレーム', () => {
        ['x', 'y', 'scaleX', 'rot', 'rx', 'ry', ...CAM_CHANNELS].forEach(ch => {
          setPin(cam, ch, S.time, channelValue(cam, ch, S.time), 'smooth');
        });
      });
      showStatus();
      notify('いまの ところに カメラの キーフレームを うちました');
      onChange();
    }),
    button('🎥 の 行を えらぶ', () => {
      S.sel = cam.id;
      notify('タイムラインの 🎥 の 行を えらびました');
      onChange();
    })
  )));
  box.appendChild(status);

  box.appendChild(btnRow(
    button('まん中に もどす', () => {
      edit('カメラを もどす', () => resetCam(cam, S.proj));
      showStatus();
      notify('カメラを まん中に もどしました');
      onChange();
    })
  ));

  /* ---- みんなの 奥行き ----
     奥行きは レイヤー 1まいずつの もの だけれど、
     「どれを 手前に、どれを おくに」は ぜんぶ ならべて
     見ないと きめられない。ここに あつめる。 */
  box.appendChild(heading('レイヤーの 奥行き一覧'));
  const dpn = document.createElement('div');
  dpn.className = 'empty';
  dpn.style.textAlign = 'left';
  dpn.textContent = 'マイナスが 手前、プラスが おく。' + NL
    + 'おくに 置くほど 小さく なって、カメラを ふっても' + NL
    + 'あまり 動かなく なります（これが 立体に 見える もと）。' + NL
    + NL
    + '⚠ 奥行きでは 前後の かさなりは 変わりません。' + NL
    + 'かさなりは タイムラインの ならび順で きまります。' + NL
    + 'キャラを 背景の うしろに したい ときは、' + NL
    + 'ならびも 下に うつして ください。';
  box.appendChild(dpn);

  /* 出す のは「カメラを 自分で 受けとる」レイヤー。
     ふつうの フォルダは フォルダごと 1つ、
     「バラで 動かす」フォルダは 中身を 1まいずつ。 */
  const depthTargets = [];
  const walk = (parent) => {
    S.proj.layers.forEach(x => {
      if((x.parent || null) !== parent) return;
      if(isCam(x)) return;
      if(isFolder(x) && x.collapse) walk(x.id);
      else depthTargets.push(x);
    });
  };
  walk(null);

  if(!depthTargets.length){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'まだ 絵が ありません';
    box.appendChild(e);
  } else {
    depthTargets.forEach(x => {
      const name = (isFolder(x) ? '📁 ' : '') + (x.name || 'レイヤー');
      box.appendChild(animSlider(name, x, 'depth', DEPTH_MIN, DEPTH_MAX, 0.5,
        v => (v === 0 ? 'ふつう' : (v < 0 ? 'てまえ ' + (-v) : 'おく ' + v))
             + '（' + Math.round(depthScale({ depth: v }) * 100) + '%）'));

      /* ---- カメラに 合わせない（画面に 固定）----
         「カメラの 設定」に 無いと 見つけられない と 言われた。
         レイヤーの「かたち」にも あるが、カメラの 話を して いる
         ここにも 出す。どちらを さわっても 同じ もの。 */
      {
        const pb = document.createElement('button');
        const show = () => {
          pb.textContent = x.noCam ? '　📌 画面に 固定（カメラに 合わせない）'
                                   : '　🎥 カメラに 合わせる';
          pb.classList.toggle('on', !!x.noCam);
        };
        show();
        pb.style.fontSize = '.7rem';
        pb.style.flex = '1';
        pb.addEventListener('click', () => {
          edit('カメラとの つながり', () => { x.noCam = !x.noCam; });
          show();
          notify(x.noCam ? (x.name || 'これ') + ' は カメラで 動かなく なりました'
                         : (x.name || 'これ') + ' は カメラに 合わせて 動きます');
          onChange();
        });
        box.appendChild(btnRow(pb));
      }

      /* まとめた ままの フォルダは 1つ ぶんしか 出せない。
         中身も 1まいずつ 置きたい 人が 多い ので、ここで 切りかえられる。 */
      if(isFolder(x) && !x.collapse && membersOf(S.proj, x).length){
        const b = button('　└ 中身を バラで 置く（' + membersOf(S.proj, x).length + 'まい）', () => {
          edit('バラで 動かす', () => { x.collapse = true; });
          notify('中身が それぞれの 奥行きで 動くように なりました');
          onChange();
        });
        b.style.fontSize = '.7rem';
        box.appendChild(btnRow(b));
      }
    });
  }

  /* ---- カット割り（カメラを 何台か） ---- */
  const cams = S.proj.layers.filter(isCam);
  box.appendChild(heading('カット割り（カメラ ' + cams.length + '台）'));
  const cn = document.createElement('div');
  cn.className = 'empty';
  cn.style.textAlign = 'left';
  cn.textContent = 'カメラを 何台か おいて、それぞれに' + NL
    + '「出す ところ」を きめると、その 時こくで' + NL
    + 'カメラが 切りかわります ＝ カット割り。' + NL
    + '「出す ところ」を きめて いない カメラは、' + NL
    + 'どこも 当たらない ときの ひかえです。';
  box.appendChild(cn);

  box.appendChild(btnRow(
    button('＋ カメラを もう1台', () => {
      edit('カメラを ふやす', () => {
        const c = newCamLayer(S.proj);
        c.name = 'カメラ' + (cams.length + 1);
        S.proj.layers.unshift(c);
        S.sel = c.id;
      });
      notify(cams.length + 1 + '台めの カメラを つくりました');
      onChange();
      if(back) back();
    })
  ));
  if(cams.length > 1){
    cams.forEach((c, i) => {
      const nowOn = c === cam;
      box.appendChild(btnRow(
        button((nowOn ? '▶ ' : '　') + (c.name || ('カメラ' + (i + 1)))
               + (c.span ? '（' + (c.span.from || 0).toFixed(1) + '〜' + (c.span.to == null ? 'さいご' : c.span.to.toFixed(1) + '秒') + '）'
                         : '（ずっと）'), () => {
          S.sel = c.id;
          notify(c.name + ' を えらびました');
          onChange();
          if(back) back();
        })
      ));
    });
  }
  spanRow(box, cam, back);

  const hint = document.createElement('div');
  hint.className = 'empty';
  hint.style.textAlign = 'left';
  hint.textContent = 'カメラも レイヤーの ひとつです。' + NL
    + 'タイムラインの 🎥 の 行に キーフレームが ならびます。' + NL
    + 'そこで キーフレームを 左右に ずらせば、はやさを かえられます。' + NL
    + '奥行きは、それぞれの レイヤーの「かたち」で きめます。';
  box.appendChild(hint);
}

/* ---------- ① 出る・消える ---------- */
const enterDur = { in: 0.6, out: 0.6, loop: 2 };
export function buildEnterSheet(box, back, which){
  const l = selected();
  if(!l) return;
  backRow(box, back);

  const gr = PRESET_GROUPS.find(g => g.key === (which || 'in'));
  if(!gr) return;
  const isLoop = gr.key === 'loop';

  /* 時間の めやすは タブごとに ちがう。
     出る・消える は ぱっと（0.6秒）、ループは ゆっくり（2秒）が ふつう。 */
  /* 時間は 画面が 作り直されても のこす（つまみを はなした とたん 2秒に もどっていた） */
  const dur = { get v(){ return enterDur[gr.key]; }, set v(x){ enterDur[gr.key] = x; } };
  box.appendChild(slider(isLoop ? 'ひとまわりの 時間' : 'かかる時間',
    () => dur.v, v => dur.v = v,
    isLoop ? 0.2 : 0.1, isLoop ? 6 : 3, 0.05,
    v => v.toFixed(1) + '秒'));

  presetGrid(box, gr.list, (p) => {
    edit(p.name, () => {
      const t0 = +S.time.toFixed(3), d = dur.v;
      p.fn(l, t0, d);
      /* ループの タブは そのまま くり返しに する */
      if(isLoop) l.loop = { from: t0, to: +(t0 + d).toFixed(3), mode: 'loop' };
    });
    notify(p.name + ' を いれました');
    onChange();
  });

  const hint = document.createElement('div');
  hint.className = 'empty';
  hint.style.textAlign = 'left';
  hint.textContent = isLoop
    ? ('いまの時間から ひとまわり ぶん 入れて、そのまま くり返します。')
    : ('いまの時間から はじまります。' + String.fromCharCode(10) + 'いまの見た目が「おわりの姿」になります。');
  box.appendChild(hint);

  /* かみのゆれ は「ずっと つづく うごき」なので ループの タブに 置く */
  if(isLoop) buildSway(box, l);
}

/* ---------- 💥 集中線・流線 ---------- */
/* まだ 入れて いない ときの 下書き。
   画面は つまみを 動かす たびに 作り直される ので、
   ここに 置かないと 数字が すぐ もどって しまう。 */
let linesDraft = null;

/* ---------- 🖼 紙の 仕上げ ----------
   できあがった 絵ぜんたいに 紙の きめを かける。書き出しにも 入る。 */
function paperRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🖼 紙の 仕上げ'));
  const cur = (S.proj.paper && S.proj.paper.kind) || 'なし';
  const row = document.createElement('div');
  row.className = 'rowbtns';
  ['なし', '画用紙', '和紙', '水彩'].forEach(k => {
    const b = button((cur === k ? '✅ ' : '') + k, () => {
      edit('紙の 仕上げ', () => {
        S.proj.paper = Object.assign({ amount: 0.7 }, S.proj.paper || {}, { kind: k });
      });
      onChange();
    });
    row.appendChild(b);
  });
  box.appendChild(row);
  if(cur !== 'なし'){
    const bsel = document.createElement('select');
    ['乗算', 'オーバーレイ', 'ソフトライト', 'スクリーン', 'ふつう'].forEach(k => {
      const op = document.createElement('option');
      op.value = k; op.textContent = k;
      if((S.proj.paper.blend || '乗算') === k) op.selected = true;
      bsel.appendChild(op);
    });
    bsel.addEventListener('change', () => {
      edit('紙の のせ方', () => { S.proj.paper.blend = bsel.value; });
      onChange();
    });
    box.appendChild(field('のせ方', bsel));
    box.appendChild(slider('つよさ', () => S.proj.paper.amount == null ? 0.7 : S.proj.paper.amount,
      v => { S.proj.paper.amount = v; }, 0, 1, 0.05, v => Math.round(v * 100) + '%'));
  }
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '絵ぜんたいに 紙の きめを かけます。書き出しにも 入ります。' + NL
    + '水彩は 色が すこし にじんで、ふちに 色が たまります。' + NL
    + '乗算 … 暗く しずむ ／ オーバーレイ・ソフトライト … でこぼこが はっきり ／ スクリーン … 白っぽく';
  box.appendChild(n);
}

/* ---------- ✨ 動く背景（うごく背景から） ----------
   1周で もとに もどる 背景。いちばん うしろに 1まい 足す。
   えらんで いる のが 動く背景 なら、その 中身を 直す。 */
function ugSelect(label, map, get, set){
  const sel = document.createElement('select');
  Object.entries(map).forEach(([k, t]) => {
    const o = document.createElement('option');
    o.value = k; o.textContent = t;
    if(get() === k) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => { edit(label, () => set(sel.value)); onChange(); });
  return field(label, sel);
}
const pct = v => Math.round(v) + '%';
function ugokuRow(box){
  const NL = String.fromCharCode(10);
  const cur = selected();
  /* ためし見 中は ためしの レイヤーを 直す（作品には まだ 入って いない） */
  const L = (pv && pv.kind === 'ugoku') ? pv.layer : (cur && cur.kind === 'ugoku' ? cur : null);
  box.appendChild(heading('✨ 動く背景'));
  pvShow(box, 'ugoku');
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = L
    ? '「' + L.name + '」を 直しています。下の 組み合わせを おすと 入れかわります。'
    : 'キラキラ・桜・ゆき などが ずっと 動く 背景です。いちばん うしろに 足します。' + NL
      + '1周で もとに もどる ので、くり返しても つなぎ目が 出ません。';
  box.appendChild(n);
  const row = document.createElement('div');
  row.className = 'rowbtns wrap';
  Object.keys(UG_PRESETS).forEach(name => row.appendChild(button(name, () => {
    if(L){
      edit('動く背景: ' + name, () => { const loop = L.ugoku.loop; L.ugoku = newUgoku(name); L.ugoku.loop = loop; });
    } else {
      const ul = newUgokuLayer(S.proj, name);
      pvOpen({ kind: 'ugoku', title: '動く背景 ' + name, layer: ul, draw: ugokuCanvas, durFn: () => ul.ugoku.loop || 6,
        insert: () => {
          edit('動く背景を 足す', () => {
            const l = ul;
            l.name = '動く背景 ' + name;
            S.proj.layers.push(l);            // いちばん うしろ
            S.sel = l.id;
          });
          notify('動く背景「' + name + '」を 足しました');
        } });
      return;
    }
    notify('動く背景「' + name + '」');
    onChange();
  })));
  box.appendChild(row);
  if(!L) return;
  const U = L.ugoku;
  box.appendChild(slider('1周の 長さ', () => U.loop, v => { U.loop = v; }, 1, 20, 0.5, v => v.toFixed(1) + '秒'));

  box.appendChild(ugSelect('下じき', { grad: 'グラデ', solid: '1色', none: 'なし（すける）' }, () => U.bg.mode, v => { U.bg.mode = v; }));
  if(U.bg.mode !== 'none') box.appendChild(colorPick('色1', () => U.bg.c1, v => { U.bg.c1 = v; }));
  if(U.bg.mode === 'grad'){
    box.appendChild(colorPick('色2', () => U.bg.c2, v => { U.bg.c2 = v; }));
    box.appendChild(colorPick('まん中', () => U.bg.c3, v => { U.bg.c3 = v; }));
  }

  /* 下じきの ドット */
  const D = U.dots;
  box.appendChild(btnRow(button((D && D.on ? '✓ ' : '') + 'ドットを 重ねる', () => {
    edit('下じきの ドット', () => { if(!U.dots) U.dots = newDots(); else U.dots.on = !U.dots.on; });
    onChange();
  })));
  if(D && D.on){
    box.appendChild(colorPick('ドットの 色', () => D.color, v => { D.color = v; }));
    box.appendChild(slider('ドットの 大きさ', () => D.size, v => { D.size = v; }, 0.5, 8, 0.1, v => v.toFixed(1)));
    box.appendChild(slider('ドットの 間', () => D.gap, v => { D.gap = v; }, 6, 60, 1, v => Math.round(v)));
    box.appendChild(slider('ドットの こさ', () => D.alpha, v => { D.alpha = v; }, 3, 100, 1, v => Math.round(v) + '%'));
    box.appendChild(ugSelect('ドットの 動き', { none: 'とまる', right: '右へ 流れる', down: '下へ 流れる', diag: 'ななめに 流れる' }, () => D.move, v => { D.move = v; }));
  }

  box.appendChild(ugSelect('下地の 動き', UG_BASES, () => U.base.type, v => { U.base.type = v; }));
  if(U.base.type !== 'none'){
    box.appendChild(colorPick('下地の 色1', () => U.base.c1, v => { U.base.c1 = v; }));
    box.appendChild(colorPick('下地の 色2', () => U.base.c2, v => { U.base.c2 = v; }));
    box.appendChild(slider('下地の 強さ', () => U.base.power, v => { U.base.power = v; }, 0, 100, 1, pct));
    box.appendChild(slider('下地の 量', () => U.base.amount, v => { U.base.amount = v; }, 0, 100, 1, pct));
  }

  U.layers.forEach((P, i) => {
    box.appendChild(heading('粒 ' + (i + 1) + '：' + (UG_SHAPES[P.shape] || P.shape)));
    box.appendChild(ugSelect('形', UG_SHAPES, () => P.shape, v => { P.shape = v; }));
    if(P.shape === 'text'){
      const ti = document.createElement('input');
      ti.type = 'text'; ti.value = P.text || '★';
      ti.addEventListener('change', () => { edit('粒の 文字', () => { P.text = ti.value || '★'; }); onChange(); });
      box.appendChild(field('文字', ti));
    }
    box.appendChild(ugSelect('動き', UG_MOTIONS, () => P.motion, v => { P.motion = v; }));
    box.appendChild(slider('数', () => P.count, v => { P.count = Math.round(v); }, 0, 300, 1, v => Math.round(v) + 'こ'));
    box.appendChild(slider('大きさ', () => P.size, v => { P.size = v; }, 0.5, 15, 0.1, v => v.toFixed(1)));
    box.appendChild(slider('はやさ', () => P.speed, v => { P.speed = v; }, 0, 5, 1, v => v + '周'));
    box.appendChild(slider('きらめき', () => P.twinkle, v => { P.twinkle = v; }, 0, 100, 1, pct));
    box.appendChild(slider('ひかり', () => P.glow, v => { P.glow = v; }, 0, 100, 1, pct));
    box.appendChild(colorPick('色', () => P.colors[0], v => { P.colors[0] = v; }));
    box.appendChild(btnRow(
      button(P.on ? 'かくす' : '出す', () => { edit('粒の 出し入れ', () => { P.on = !P.on; }); onChange(); }),
      button('この 粒を けす', () => { edit('粒を けす', () => { U.layers.splice(i, 1); }); onChange(); })));
  });
  box.appendChild(btnRow(button('＋ 粒を 足す', () => {
    edit('粒を 足す', () => { U.layers.unshift(newParticles('sparkle', { count: 20, motion: 'float', twinkle: 70, glow: 50 })); });
    onChange();
  })));

  box.appendChild(heading('動く背景の 仕上げ'));
  box.appendChild(slider('光もれ', () => U.fx.leak, v => { U.fx.leak = v; }, 0, 100, 1, pct));
  box.appendChild(slider('光の すじ', () => U.fx.sweep, v => { U.fx.sweep = v; }, 0, 100, 1, pct));
  box.appendChild(slider('まわり暗く', () => U.fx.vig, v => { U.fx.vig = v; }, 0, 100, 1, pct));
  box.appendChild(slider('ざらざら', () => U.fx.grain, v => { U.fx.grain = v; }, 0, 100, 1, pct));
  box.appendChild(slider('色ずれ', () => U.fx.rgb, v => { U.fx.rgb = v; }, 0, 100, 1, pct));
  box.appendChild(slider('ふち', () => U.fx.frame, v => { U.fx.frame = v; }, 0, 100, 1, pct));
}

/* ---------- 🎞 画面の 仕上げ（動画工房から） ----------
   できあがった 絵ぜんたいに かける。書き出しにも 入る。 */
let fxGroup = 'color';
function fxRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🎞 画面の 仕上げ'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '絵ぜんたいに かけます。書き出しにも 入ります。' + NL
    + '「拍で」の ものは BPM に 合わせて 動きます（曲が なければ 1秒に 2拍）。';
  box.appendChild(n);
  const looks = document.createElement('div');
  looks.className = 'rowbtns';
  FX_LOOKS.forEach(([name, v]) => looks.appendChild(button(name, () => {
    edit('仕上げ: ' + name, () => { S.proj.fx = Object.assign({}, v); });
    notify(name === 'なし' ? '仕上げを はずしました' : '仕上げ「' + name + '」');
    onChange();
  })));
  box.appendChild(looks);
  cineRow(box);
  const tabs = document.createElement('div');
  tabs.className = 'rowbtns';
  FX_GROUPS.forEach(([k, label]) => {
    const b = button(label, () => { fxGroup = k; onChange(); });
    b.classList.toggle('on', fxGroup === k);
    tabs.appendChild(b);
  });
  box.appendChild(tabs);
  FX_KEYS.filter(x => x[2] === fxGroup).forEach(([k, label]) => {
    const pct = isPct(k);
    box.appendChild(slider(label,
      () => { const f = S.proj.fx || {}; return f[k] == null ? (pct ? 100 : 0) : f[k]; },
      v => { S.proj.fx = S.proj.fx || {}; S.proj.fx[k] = v; },
      pct ? 0 : 0, pct ? 200 : 1, pct ? 1 : 0.05,
      v => pct ? Math.round(v) + '%' : Math.round(v * 100) + '%'));
  });
}

/* ---------- ✂ つなぎ（場面の きりかえ。動画工房から） ----------
   その 時こくで、1コマ前の 絵が つなぎの かたちで けずれて いまの 絵に なる。 */
let transLen = 0.4, transWob = 0.5;
let transEach = 2;
function transRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('✂ つなぎ（場面の きりかえ）'));
  const list = S.proj.trans || [];
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = 'いまの 時こく（' + S.time.toFixed(2) + '秒）に 入れます。' + NL
    + 'その 1コマ前の 絵が、えらんだ かたちで 消えて いきます。'
    + (list.length ? NL + 'いま ' + list.length + 'こ あります。' : '');
  box.appendChild(n);
  /* ☑ で 2つ えらんで いれば、その 2つを つなぐ（A が 消えて B が 出る） */
  const byId = {}; S.proj.layers.forEach(x => byId[x.id] = x);
  const cur0 = selected();
  const picks = [...new Set([...(S.pick || []), ...(cur0 ? [cur0.id] : [])])].map(id => byId[id]).filter(Boolean);
  /* ☑ が 2つ 以上 … レイヤーの 一覧の 上から 順に、いまの 時こくから ならべて つなぐ。
     今の「出す ところ」は 見ないで 毎回 ならべなおす（2回めでも くずれない） */
  let chain = null;
  if(picks.length >= 2){
    chain = [...picks].sort((a, b) => S.proj.layers.indexOf(a) - S.proj.layers.indexOf(b));
    const pn = document.createElement('div');
    pn.className = 'empty';
    pn.style.textAlign = 'left';
    pn.textContent = chain.length === 2
      ? '「' + chain[0].name + '」 → 「' + chain[1].name + '」' + NL
        + 'いまの 時こく（' + S.time.toFixed(2) + '秒）で 切りかえます。それ より 前・後の 出かたは そのまま。'
      : '上から 順に つなぎます：' + NL + chain.map(x => '「' + x.name + '」').join(' → ') + NL
        + S.time.toFixed(2) + '秒から 1まい ' + transEach.toFixed(1) + '秒ずつ。さいごの 1まいは おわりまで 出ます。';
    box.appendChild(pn);
    if(chain.length > 2) box.appendChild(slider('1まいの 長さ', () => transEach, v => { transEach = v; }, 0.3, 10, 0.1, v => v.toFixed(1) + '秒'));
  } else {
    const pn = document.createElement('div');
    pn.className = 'empty';
    pn.style.textAlign = 'left';
    pn.textContent = '☑ で レイヤーを 2つ 以上 えらぶと、上から 順に つなげます（いま ' + picks.length + 'こ）。';
    box.appendChild(pn);
  }
  box.appendChild(slider('つなぎの 長さ', () => transLen, v => { transLen = v; }, 0.1, 2, 0.05, v => v.toFixed(2) + '秒'));
  box.appendChild(slider('慣性スライドの ゆれ', () => transWob, v => { transWob = v; }, 0, 1, 0.05, v => Math.round(v * 100) + '%'));
  const wrap = document.createElement('div');
  wrap.className = 'rowbtns wrap';
  TRANS_LIST.filter(([k]) => k !== 'none').forEach(([k, name]) => wrap.appendChild(button(name, () => {
    const at = +S.time.toFixed(3);
    edit('つなぎ: ' + name, () => {
      if(chain && chain.length === 2){
        /* 2まい … いまの 時こくで 上が 終わって 下が 出る。
           上の 出はじめと、下の 出おわりは さわらない（つづけて つないでも 前の ぶんが くずれない） */
        const [A, Bl] = chain;
        const tag = chain.map(x => x.id).slice().sort().join(',');
        S.proj.trans = (S.proj.trans || []).filter(x => x.grp !== tag && Math.abs(x.at - at) > 1e-3);
        const af = A.span && A.span.from != null && A.span.from < at ? A.span.from : (A.span && A.span.from != null ? Math.max(0, at - transEach) : 0);
        A.span = { from: +af.toFixed(3), to: at };
        const bt = Bl.span && Bl.span.to != null && Bl.span.to > at + 0.05 ? Bl.span.to : null;
        Bl.span = { from: at, to: bt };
        const x = { at, kind: k, dur: transLen, seed: 1 + Math.floor(Math.random() * 9999), grp: tag };
        if(/^swing/.test(k)){ x.dur = Math.max(transLen, 0.9); x.wob = transWob; }
        S.proj.trans.push(x);
        S.proj.trans.sort((a, b) => a.at - b.at);
        return;
      }
      if(chain){
        const tag = chain.map(x => x.id).slice().sort().join(',');
        /* 前に 同じ くみで 入れた つなぎは 消して 入れなおす */
        S.proj.trans = (S.proj.trans || []).filter(x => x.grp !== tag);
        chain.forEach((L, i) => {
          const f = +(at + i * transEach).toFixed(3);
          L.span = { from: f, to: i < chain.length - 1 ? +(f + transEach).toFixed(3) : null };
          if(i > 0){
            S.proj.trans = S.proj.trans.filter(x => Math.abs(x.at - f) > 1e-3);
            const x = { at: f, kind: k, dur: transLen, seed: 1 + Math.floor(Math.random() * 9999), grp: tag };
            if(/^swing/.test(k)){ x.dur = Math.max(transLen, 0.9); x.wob = transWob; }
            S.proj.trans.push(x);
          }
        });
        const end = at + transEach * chain.length;
        if(end > S.proj.duration) S.proj.duration = +end.toFixed(2);
        S.proj.trans.sort((a, b) => a.at - b.at);
        return;
      }
      S.proj.trans = (S.proj.trans || []).filter(x => Math.abs(x.at - at) > 1e-3);
      const x = { at, kind: k, dur: transLen, seed: 1 + Math.floor(Math.random() * 9999) };
      /* 慣性スライドは ゆれる ぶん 長めが きれい */
      if(/^swing/.test(k)){ x.dur = Math.max(transLen, 0.9); x.wob = transWob; }
      S.proj.trans.push(x);
      S.proj.trans.sort((a, b) => a.at - b.at);
    });
    notify(chain ? chain.length + 'まいを 「' + name + '」で つなぎました'
      : at.toFixed(2) + '秒に 「' + name + '」');
    onChange();
  })));
  box.appendChild(wrap);
  list.forEach((x) => {
    const nm = (TRANS_LIST.find(t => t[0] === x.kind) || [0, x.kind])[1];
    box.appendChild(btnRow(
      button(x.at.toFixed(2) + '秒 ' + nm + '（' + (x.dur || .4).toFixed(2) + '秒）', () => { S.time = x.at; onChange(); }),
      button('🗑', () => {
        edit('つなぎを けす', () => { S.proj.trans = S.proj.trans.filter(y => y !== x); });
        onChange();
      })
    ));
  });
}

/* ---------- ⭕ まるの 背景 ---------- */
let discDraft = null;
function discRow(box){
  const cur = selected();
  const editing = isDisc(cur) ? cur : null;
  const o = editing
    ? (editing.disc = Object.assign(newDisc(), editing.disc))
    : (discDraft = Object.assign(newDisc(), discDraft || {}));
  box.appendChild(heading('⭕ まるの 背景'));
  box.appendChild(colorPick('地の 色', () => o.bg, (v) => { o.bg = v; }));
  box.appendChild(colorPick('まるの 色', () => o.color, (v) => { o.color = v; }));
  box.appendChild(slider('まるの 大きさ', () => o.size, v => o.size = v, 0.1, 2, 0.02, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('まん中 よこ', () => o.cx, v => o.cx = v, 0, 1, 0.01, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('まん中 たて', () => o.cy, v => o.cy = v, 0, 1, 0.01, v => Math.round(v * 100) + '%'));
  box.appendChild(btnRow(
    button(editing ? '⭕ 作り直す' : '⭕ 入れる', async () => {
      beginEdit(editing ? 'まる背景を 作り直す' : 'まる背景を 入れる');
      await addDiscLayer(o, editing);
      commitEdit();
      discDraft = null;
      notify(editing ? '作り直しました' : '入れました');
      onChange();
    })
  ));
}

/* ---------- 🔁 差分つなぎ ---------- */
let sabunAt = { root: null, i: -1 };   // どの 切りかわりを 直して いるか
export function buildSabunSheet(box){
  const l = selected();
  const root = l && sabunRootOf(S.proj, l);
  if(!root){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    const isF = l && l.kind === 'folder';
    const picks = [...new Set([...(S.pick || []), ...(l ? [l.id] : [])])];
    if(picks.length >= 2){
      box.appendChild(btnRow(button('🔁 ☑ の ' + picks.length + 'こを つなぐ', () => {
        let ok = null;
        edit('差分つなぎ', () => { ok = sabunPick(S.proj, picks); });
        S.pick = [];
        notify(ok ? 'つなぎました' : 'つなげませんでした');
        onChange();
      })));
    }
    e.textContent = isF
      ? ('「' + l.name + '」の 中の フォルダ（レイヤー）を 1つずつ 差分に して、上から 順に 切りかえます。')
      : 'タイムラインで ☑ を つけた 絵・フォルダを 上から 順に つなぎます。' + String.fromCharCode(10)
        + 'フォルダを えらぶと、中の フォルダが 1つずつ 差分に なります。';
    box.appendChild(e);
    if(isF) box.appendChild(btnRow(button('🔁 この フォルダを つなぐ', () => {
      let ok = null;
      edit('差分つなぎ', () => { ok = sabunFolder(S.proj, l); });
      notify(ok ? 'つなぎました' : '中身が 2つ 以上 いります');
      onChange();
    })));
    return;
  }
  const g0 = root.sabun;
  g0.per = g0.per || {};
  const apply = () => { applySabun(S.proj, root); onChange(); };
  const units = S.proj.layers.filter(x => x.parent === root.id);
  box.appendChild(heading('🔁 ' + root.name));

  /* どこを 直すか。「ぜんぶ」か、1つの 切りかわり だけ か */
  if(sabunAt.root !== root.id || sabunAt.i >= units.length) sabunAt = { root: root.id, i: -1 };
  const at = sabunAt.i;
  const tsel = document.createElement('select');
  const op0 = document.createElement('option');
  op0.value = -1; op0.textContent = 'ぜんぶ';
  tsel.appendChild(op0);
  units.forEach((u, i) => {
    const op = document.createElement('option');
    op.value = i;
    const from = i === 0 ? units.length : i;
    op.textContent = from + '→' + (i + 1) + '（' + u.name + '）' + (g0.per[i] ? ' ✎' : '');
    if(i === at) op.selected = true;
    tsel.appendChild(op);
  });
  tsel.addEventListener('change', () => { sabunAt = { root: root.id, i: +tsel.value }; onChange(); });
  box.appendChild(field('直す ところ', tsel));
  const tn = document.createElement('div');
  tn.className = 'empty';
  tn.style.textAlign = 'left';
  tn.textContent = at < 0
    ? '「ぜんぶ」の 数字は どの 切りかわりにも かかります。'
    : (at + 1) + 'まいめ が 出る ところ だけ 変えます。ここで 変えた ものは ✎ が つきます。';
  box.appendChild(tn);

  /* 読む・書く。1つだけ の ときは per に 書いて、なければ ぜんぶの 数字を 見せる */
  const get = (k) => (at >= 0 && g0.per[at] && g0.per[at][k] != null) ? g0.per[at][k] : g0[k];
  const put = (k, v) => {
    if(at >= 0){ (g0.per[at] = g0.per[at] || {})[k] = v; } else g0[k] = v;
    apply();
  };
  const o = { };
  ['step','pop','tilt','jump','drift','glitch','gkind','bg','restart','slide','sdir','sbounce'].forEach(k => {
    Object.defineProperty(o, k, { get: () => get(k), set: (v) => put(k, v) });
  });
  {
    const on = o.restart !== false;
    box.appendChild(btnRow(button((on ? '✅' : '⬜') + ' 差分ごとに 動きを 頭から', () => {
      edit('頭から 動かす', () => { o.restart = !on; });
      onChange();
    })));
  }
  box.appendChild(slider('1まいの 長さ', () => o.step, v => { o.step = v; },
    0.1, 5, 0.05, v => v.toFixed(2) + '秒'));
  box.appendChild(slider('はずみ', () => o.pop, v => { o.pop = v; },
    0, 0.3, 0.01, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('かたむき', () => o.tilt, v => { o.tilt = v; },
    0, 20, 1, v => Math.round(v) + '°'));
  box.appendChild(slider('はね', () => o.jump, v => { o.jump = v; },
    0, 0.1, 0.005, v => Math.round(v * 1000) / 10 + '%'));
  box.appendChild(slider('寄り', () => o.drift, v => { o.drift = v; },
    0, 0.1, 0.005, v => Math.round(v * 1000) / 10 + '%'));
  box.appendChild(slider('📺 グリッチ', () => o.glitch || 0, v => { o.glitch = v; },
    0, 1, 0.05, v => v < 0.03 ? 'なし' : Math.round(v * 100) + '%'));
  const gsel = document.createElement('select');
  GLITCH_KINDS.forEach(k => {
    const op = document.createElement('option');
    op.value = k; op.textContent = k;
    if((o.gkind || 'すじ') === k) op.selected = true;
    gsel.appendChild(op);
  });
  gsel.addEventListener('change', () => { edit('グリッチの 種類', () => { o.gkind = gsel.value; }); });
  box.appendChild(field('グリッチの 種類', gsel));
  box.appendChild(slider('➡ スライド', () => o.slide || 0, v => { o.slide = v; },
    0, 1.2, 0.05, v => v < 0.03 ? 'なし' : Math.round(v * 100) + '%'));
  {
    const ds = document.createElement('select');
    ['おまかせ','←','→','↑','↓'].forEach(k => {
      const op = document.createElement('option');
      op.value = k; op.textContent = k === 'おまかせ' ? 'おまかせ（左右 こうご）' : k + ' から 入る'.replace('← から','右から ←').replace('→ から','左から →').replace('↑ から','下から ↑').replace('↓ から','上から ↓');
      if((o.sdir || 'おまかせ') === k) op.selected = true;
      ds.appendChild(op);
    });
    ds.addEventListener('change', () => { edit('スライドの 向き', () => { o.sdir = ds.value; }); });
    box.appendChild(field('スライドの 向き', ds));
  }
  box.appendChild(slider('慣性（ゆれ戻り）', () => o.sbounce == null ? 0.5 : o.sbounce, v => { o.sbounce = v; },
    0, 1, 0.05, v => Math.round(v * 100) + '%'));
  /* 🌀 中の パーツ（ばねを つけた 髪・リボン など）の ゆるさ。差分つなぎ ぜんぶに かかる */
  box.appendChild(slider('🌀 パーツの ゆれ', () => g0.yure == null ? 1 : g0.yure, v => { g0.yure = v; },
    0, 2, 0.05, v => v < 0.03 ? 'ゆれない' : v < 0.6 ? 'おだやか ' + Math.round(v * 100) + '%' : v > 1.3 ? 'つよい ' + Math.round(v * 100) + '%' : Math.round(v * 100) + '%'));
  {
    const kids = [];
    const walk = (id) => S.proj.layers.forEach(x => { if(x.parent === id){ if(x.kind !== 'folder') kids.push(x); walk(x.id); } });
    walk(root.id);
    const nophys = kids.filter(x => !(x.phys && x.phys.on));
    const tn = document.createElement('div');
    tn.className = 'empty'; tn.style.textAlign = 'left';
    tn.textContent = 'ゆれるのは ばね（🌀）を つけた パーツ だけ。いま ばね あり ' + (kids.length - nophys.length) + ' / ' + kids.length + 'まい。';
    box.appendChild(tn);
    if(nophys.length) box.appendChild(btnRow(button('🌀 中の パーツ ぜんぶに ばねを つける', () => {
      edit('パーツに ばね', () => { nophys.forEach(x => { x.phys = Object.assign(newPhys(), { on: true }); }); });
      notify(nophys.length + 'まいに ばねを つけました');
      onChange();
    })));
  }
  box.appendChild(slider('まるも ふくらむ', () => o.bg, v => { o.bg = v; },
    0, 0.2, 0.01, v => Math.round(v * 100) + '%'));
  if(at >= 0 && g0.per[at]){
    box.appendChild(btnRow(button('この 切りかわりを「ぜんぶ」と 同じに もどす', () => {
      edit('切りかわりを もどす', () => { delete g0.per[at]; applySabun(S.proj, root); });
      onChange();
    })));
  }
  box.appendChild(btnRow(button('つなぎを はずす', () => {
    edit('つなぎを はずす', () => unSabun(S.proj, root));
    notify('はずしました');
    onChange();
  })));
}

function linesRow(box, closeFn){
  const NL = String.fromCharCode(10);
  const cur = selected();
  const editing = isLines(cur) ? cur : null;

  /* 数字の いれものは 1つだけ。
     直して いる ときは レイヤーの もの を そのまま つかう。
     写しを 持つと、画面が 作り直された とたん もとに もどる。 */
  const o = editing
    ? (editing.lines = Object.assign(newLines(), editing.lines))
    : (linesDraft = Object.assign(newLines(), linesDraft || {}));

  box.appendChild(heading('💥 集中線・流線'));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = editing
    ? ('いま「' + editing.name + '」を 直して います。' + NL
       + 'つまみを 変えて「作り直す」を おしてね。')
    : ('1コマごとに 線を 引き直すので、手がきの ちらつきが 出ます。' + NL
       + 'ふつうの レイヤーに なる ので、キャラの うしろにも 前にも 置けます。');
  box.appendChild(note);

  /* かたち */
  const kindSel = document.createElement('select');
  [['しゅうちゅう', '集中線（まん中へ あつまる）'],
   ['ながれ', '流線（よこに ながれる）']].forEach(([v, t]) => {
    const op = document.createElement('option');
    op.value = v; op.textContent = t;
    if(o.kind === v) op.selected = true;
    kindSel.appendChild(op);
  });
  kindSel.addEventListener('change', () => { o.kind = kindSel.value; onChange(); });
  box.appendChild(field('かたち', kindSel));

  box.appendChild(colorPick('線の 色', () => o.color, (v) => { o.color = v; }));
  box.appendChild(slider('本数',       () => o.count,  v => o.count = v,  20, 400, 5, v => Math.round(v) + '本'));
  box.appendChild(slider('太さ',       () => o.thick,  v => o.thick = v,  0.2, 4, 0.1, v => v.toFixed(1) + '倍'));
  box.appendChild(slider('まん中の あき', () => o.hole, v => o.hole = v,  0, 0.9, 0.02, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('ちらつき',   () => o.jitter, v => o.jitter = v, 0, 1, 0.05, v => Math.round(v * 100) + '%'));

  if(o.kind === 'ながれ'){
    box.appendChild(slider('ながれる むき', () => o.angle, v => o.angle = v,
      0, 350, 10, v => Math.round(v) + '°'));
  } else {
    /* まん中。キャラの 顔の ところに 持って いくと それらしい。 */
    box.appendChild(slider('まん中 よこ', () => o.cx, v => o.cx = v, -0.3, 1.3, 0.01,
      v => Math.round(v * 100) + '%'));
    box.appendChild(slider('まん中 たて', () => o.cy, v => o.cy = v, -0.3, 1.3, 0.01,
      v => Math.round(v * 100) + '%'));
    const cn = document.createElement('div');
    cn.className = 'empty';
    cn.style.textAlign = 'left';
    cn.textContent = 'まん中は わくの 中の わりあい。50% / 50% が まんなか。'
      + NL + '顔の ところに 合わせると それらしく なります。'
      + NL + '入れた あとは レイヤーごと 動かしても かまいません。';
    box.appendChild(cn);
  }
  box.appendChild(slider('コマ数',     () => o.frames, v => o.frames = v, 2, 16, 1, v => Math.round(v) + 'まい'));
  box.appendChild(slider('はやさ',     () => o.fps,    v => o.fps = v,    2, 24, 1, v => Math.round(v) + 'コマ/秒'));

  const busyNote = document.createElement('div');
  busyNote.className = 'empty';
  busyNote.style.textAlign = 'left';
  busyNote.textContent = 'コマ数を ふやすほど ちらつきは 自然に なりますが、'
    + NL + 'そのぶん 重くなります。6〜8まい が めやすです。';
  box.appendChild(busyNote);

  box.appendChild(btnRow(
    button(editing ? '💥 作り直す' : '💥 入れる', async () => {
      beginEdit(editing ? '集中線を 作り直す' : '集中線を 入れる');
      await addLinesLayer(o, editing);
      commitEdit();
      linesDraft = null;
      notify(editing
        ? '作り直しました'
        : '入れました。数字を 変えたら「作り直す」を おしてね');
      onChange();
    })
  ));
}

/* ---------- 🧍 キャラのうごき ----------

   「うごき追加」で 入れた キャラを、まとめて 直す ところ。
   1まいずつ「ゆれ」を ひらかなくても、
   ここの つまみを 動かせば 中身ぜんぶに かかる。 */
export function buildCharaSheet(box, back){
  const NL = String.fromCharCode(10);
  const l = selected();
  if(!l){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'レイヤーをえらんでね';
    box.appendChild(e);
    return;
  }
  const root = rigRootOf(S.proj, l);
  if(!root && l.kind === 'hone'){
    /* 🦴 骨キャラ … 骨の 名前（頭・髪・うで・体 …）で キャラの うごきに 連動させる */
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '骨キャラを キャラの うごきで 動かします。' + NL
      + '骨の 名前（頭・前髪・後ろ髪・うで・体 など）を 見て ゆらします。名前は セットアップの「✏ 名前」で。';
    box.appendChild(e);
    box.appendChild(btnRow(button('🦴 キャラの うごきで 動かす', () => {
      edit('骨キャラに うごき', () => { l.rig = newRigSet(); applyRig(S.proj, l); });
      onChange();
    })));
    return;
  }
  if(!root){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    /* あとから つける。えらんだ ものの いちばん 外がわ（フォルダ）ごと */
    const byId = {};
    S.proj.layers.forEach(x => byId[x.id] = x);
    let top = l, g = 0;
    while(top.parent && byId[top.parent] && g++ < 200) top = byId[top.parent];
    const under = [];
    const walk = (id) => S.proj.layers.forEach(x => { if(x.parent === id){ under.push(x); walk(x.id); } });
    let fname = top.name;
    if(S.pick && S.pick.length){
      /* ☑ が あれば それ（フォルダなら 中身ごと） */
      S.proj.layers.filter(x => S.pick.includes(x.id)).forEach(x => {
        if(x.kind === 'folder') walk(x.id); else under.push(x);
      });
      fname = 'キャラ';
    } else if(top.kind === 'folder') walk(top.id);
    else {
      /* フォルダに 入って いない 絵 ぜんぶ（背景・集中線 は のぞく） */
      S.proj.layers.forEach(x => {
        if(!x.parent && x.kind !== 'bg' && !x.disc && !x.lines) under.push(x);
      });
      fname = 'キャラ';
    }
    const pics = under.filter(x => x.kind !== 'folder' && x.kind !== 'text' && !x.rigRole);
    e.textContent = 'まだ うごきが ついて いません。' + NL
      + '下の ボタンで ' + pics.length + 'まいに つけます（☑ が あれば ☑ の ものに）。' + NL
      + 'レイヤー名（前髪・目・口・体 など）を 見て、ゆれ・おやこ・じくを つけます。';
    box.appendChild(e);
    box.appendChild(btnRow(button('🏃 うごきを つける', () => {
      let rep = null;
      edit('うごきを つける', () => {
        rep = autoRig(S.proj, pics, (x) => frameAsset(x, 0), {
          loop: 5, motion: 'しぜん', folder: true, folderName: fname
        });
      });
      onChange();
      if(rep) setTimeout(() => alert(rigReport(rep)), 200);
    })));
    return;
  }

  /* 数字の いれものは フォルダの もの を そのまま つかう。
     写しを 持つと、かけ直した とたん 別ものに なって
     つまみが 効かなく なる。 */
  if(!root.rig) root.rig = newRigSet();
  const set = root.rig;
  const apply = () => { applyRig(S.proj, root); onChange(); };

  box.appendChild(heading('🧍 ' + root.name));
  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'つまみを 動かすと、この キャラの 中身 ぜんぶに かかります。'
    + NL + '1まいだけ 直したい ときは、その レイヤーの「🌬 ゆれ」で。';
  box.appendChild(note);

  /* どんな うごきに するか。
     えらびで 強さの もとが 変わり、首ふり・うなずき・はね が つく。 */
  const msel = document.createElement('select');
  MOTION_NAMES.forEach(n => {
    const o2 = document.createElement('option');
    o2.value = n; o2.textContent = n;
    if((set.motion || 'しぜん') === n) o2.selected = true;
    msel.appendChild(o2);
  });
  msel.addEventListener('change', () => {
    edit('うごきを かえる', () => { set.motion = msel.value; applyRig(S.proj, root); });
    onChange();
  });
  box.appendChild(field('うごき', msel));

  const mnote = document.createElement('div');
  mnote.className = 'empty';
  mnote.style.textAlign = 'left';
  mnote.textContent = 'にこにこ … 首を すこし かたむける' + NL
    + 'きょろきょろ … 左右に 首を ふる' + NL
    + 'うなずき … こくこく うなずく' + NL
    + '元気 … 体が はずむ。ゆれも 強め' + NL
    + 'ノリノリ … 曲に のって はねる（いちばん 大きい）';
  box.appendChild(mnote);

  box.appendChild(slider('ひとまわり', () => set.loop, v => { set.loop = v; apply(); },
    1, 12, 0.5, v => v.toFixed(1) + '秒'));
  const loopNote = document.createElement('div');
  loopNote.className = 'empty';
  loopNote.style.textAlign = 'left';
  loopNote.textContent = 'ゆれも いきも この 長さに きれいに 入る しゅうきに そろえます。'
    + NL + 'つなぎ目で 絵が とばない ので、ループ動画に そのまま つかえます。';
  box.appendChild(loopNote);

  box.appendChild(slider('ぜんたいの 強さ', () => set.gain, v => { set.gain = v; apply(); },
    0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('髪・イヤリングの ゆれ', () => set.hair, v => { set.hair = v; apply(); },
    0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('頭・うでの ゆれ', () => set.face, v => { set.face = v; apply(); },
    0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('いきの 深さ', () => set.breath, v => { set.breath = v; apply(); },
    0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('髪の やわらかさ', () => set.soft || 0, v => { set.soft = v; apply(); },
    0, 1, 0.05, v => v < 0.03 ? 'そのまま' : v < 0.4 ? 'すこし やわらか' : v < 0.75 ? 'やわらか' : 'とても やわらか'));
  box.appendChild(slider('パーツの おくれ', () => set.lag || 0, v => { set.lag = v; apply(); },
    0, 1, 0.05, v => v < 0.03 ? 'なし' : Math.round(v * 100) + '%'));
  {
    const fb = button((set.flip ? '✓ ' : '') + '↔ 動きを 左右 反対に', () => {
      edit('左右 反対', () => { set.flip = !set.flip; applyRig(S.proj, root); });
      onChange();
    });
    fb.classList.toggle('on', !!set.flip);
    box.appendChild(btnRow(fb));
  }
  charPartRow(box, root, set, apply);

  box.appendChild(btnRow(
    button('🔄 はじめの 数字に もどす', () => {
      edit('キャラのうごきを もどす', () => {
        root.rig = newRigSet();
        root.rig.loop = set.loop;
        applyRig(S.proj, root);
      });
      notify('もどしました');
      back && back();
      onChange();
    }),
    button('⏹ ゆれを ぜんぶ 止める', () => {
      edit('ゆれを 止める', () => {
        set.gain = 0; set.breath = 0;
        applyRig(S.proj, root);
      });
      notify('止めました');
      back && back();
      onChange();
    })
  ));
}

/* 🌬 ゆれ だけを ひらく 入口。
   「うごき追加」で つけた ゆれを 直す ところが 深くて 分からない、
   という ことが あった ので、モーションの メニューから 1回で ひらける。 */
export function buildSwaySheet(box, back){
  const l = selected();
  if(!l){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'レイヤーをえらんでね';
    box.appendChild(e);
    return;
  }
  buildSway(box, l);
  physRow(box, l);
}

/* ---------- 🌀 ばね（物理） ----------
   親（頭・体）の 動きに ふられて ゆれる。じく（回る 中心）を 付け根に すると それらしい。 */
function physRow(box, l){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🌀 ばね（物理）'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '親（頭・体 など）が 動いた いきおいで ふられて、ばねで もどります。' + NL
    + 'じく（回る 中心）を 付け根に して おいてね（髪なら はえぎわ）。' + NL
    + (l.parent ? '' : 'いまは 親が ない ので、この レイヤーを 動かした ときだけ ゆれます。');
  box.appendChild(n);
  const on = !!(l.phys && l.phys.on);
  const row = document.createElement('div');
  row.className = 'rowbtns wrap';
  PHYS_LOOKS.forEach(([name, v]) => {
    const b = button(name, () => {
      edit('ばね: ' + name, () => { l.phys = Object.assign(newPhys(), v, { on: true }); });
      notify('ばね「' + name + '」を つけました');
      onChange();
    });
    row.appendChild(b);
  });
  if(on) row.appendChild(button('はずす', () => {
    edit('ばねを はずす', () => { l.phys.on = false; });
    onChange();
  }));
  box.appendChild(row);
  if(!on) return;
  const P = l.phys;
  box.appendChild(slider('かたさ', () => P.stiff, v => { P.stiff = v; }, 0.3, 6, 0.05, v => v.toFixed(2) + '回/秒'));
  box.appendChild(slider('おさまり', () => P.damp, v => { P.damp = v; }, 0.02, 1, 0.01, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('重さ（ふられ方）', () => P.inertia, v => { P.inertia = v; }, 0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('ねじれ（まわった ときの のこり）', () => P.twist, v => { P.twist = v; }, 0, 1.5, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('重力', () => P.grav, v => { P.grav = v; }, -1, 1, 0.05, v => Math.round(v * 100) + '%'));
}

/* ずっと うごく だけを ひらく 入口（むかしの 呼び出し方に そろえる用） */
export function buildLoopSheet(box, back){
  return buildEnterSheet(box, back, 'loop');
}

/* ---------- ③ みちを なぞる ---------- */
export function buildTraceSheet(box, back){
  const l = selected();
  if(!l) return;
  backRow(box, back);
  const NL = String.fromCharCode(10);

  box.appendChild(heading('👆 パスで 動かす'));
  const tnote = document.createElement('div');
  tnote.className = 'empty';
  tnote.style.textAlign = 'left';
  tnote.textContent = '絵の上を 指で なぞると、その みちを 通ります。' + NL
    + 'なぞった あとで「何秒で 通るか」を きめます。' + NL
    + '道のりで 等分に キーフレームを 打つので、まがり角でも 形が くずれません。';
  tnote.textContent += NL + NL
    + '🎥 の 行を えらんで から なぞると、カメラが その みちを 通ります' + NL
    + '（アフターエフェクトの「カメラを パスに 沿わせる」）。';
  box.appendChild(tnote);
  box.appendChild(btnRow(
    button('👆 パスを なぞる', () => { onTrace(); })
  ));
}

/* ---------- ④ リズム ---------- */
export function buildBeatSheet(box, back){
  const l = selected();
  if(!l) return;
  backRow(box, back);
  buildRhythm(box, l);
}

/* ---------- ⑤ しあげ ---------- */
export function buildFinishSheet(box, back){
  const l = selected();
  if(!l) return;
  backRow(box, back);
  const NL = String.fromCharCode(10);
  const { chans, count } = motionHelp(box, l);

  box.appendChild(heading('💨 モーションブラー'));
  const bnote = document.createElement('div');
  bnote.className = 'empty';
  bnote.style.textAlign = 'left';
  bnote.textContent = 'はやく 動いている ときだけ ぶれます。' + NL
    + '止まっている ときは 何も 変わりません。' + NL
    + '（置く・回す・大きさ・パペットピンの曲げ ぜんぶに 効きます）' + NL
    + NL
    + 'つよさ＝シャッターの 開いて いる 長さ です。' + NL
    + '100%で 3コマぶん。長いほど 尾が のびます。' + NL
    + '何枚 ならすかは、画面で 何ドット 動いたかを 見て' + NL
    + 'じどうで きめます（すじが 出ない ように）。';
  box.appendChild(bnote);
  box.appendChild(slider('ブラーの つよさ',
    () => l.mblur || 0, v => l.mblur = v, 0, 1, 0.05,
    v => v < 0.03 ? 'なし'
       : (Math.round(v * 100) + '%（' + (0.5 + 2.5 * v).toFixed(1) + 'コマ）')));

  /* カメラの 残像は 絵ぜんぶに かかる。
     文字だけは くっきり させたい、が よく ある ので 逃げ道を つける。 */
  const nb = !!l.noMB;
  box.appendChild(btnRow(
    button(nb ? '✅ この レイヤーには かけない' : '⬜ この レイヤーには かけない', () => {
      edit('残像を かけない', () => { l.noMB = !nb; });
      notify(nb ? '残像が かかるように しました'
                : 'この レイヤーは くっきりの ままに しました');
      onChange();
    })
  ));
  const nbn = document.createElement('div');
  nbn.className = 'empty';
  nbn.style.textAlign = 'left';
  nbn.textContent = 'カメラの 残像は 絵ぜんぶに かかります。' + NL
    + 'ここを 入れると、この レイヤーだけ かからなく なります。' + NL
    + '文字が ぶれて 読めない ときに どうぞ。';
  box.appendChild(nbn);

  box.appendChild(heading('🗑 キーフレームの 整理'));
  const c = document.createElement('div');
  c.className = 'empty';
  c.style.textAlign = 'left';
  c.textContent = 'いま うごきのキーフレームは ' + count() + 'コ。' + NL
    + '（パペットピンの 変形は のこります）';
  box.appendChild(c);
  box.appendChild(btnRow(
    button('🗑 うごきのキーフレームを ぜんぶ けす', () => {
      const n = count();
      if(!n) return notify('けす キーフレームが ありません');
      if(!confirm('「' + l.name + '」の うごきのキーフレーム ' + n + 'コを ぜんぶ けしますか？' + NL + NL
        + '（パペットピンの 変形は のこります）')) return;
      edit('うごきのキーフレームを ぜんぶけす', () => {
        chans().forEach(ch => delete l.tracks[ch]);
        l.loop = null;
      });
      notify(n + 'コ けしました（もどす で 戻せます）');
      onChange();
    })
  ));
}

/* ---------- リズム（BPM）でキーフレームをうつ ----------
   拍の しゅんかんに ぐっと 変えて、すぐ もどす。
   もどりを 少し 行きすぎさせると ぽにょんと はねて見える。 */
function buildRhythm(box, l){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🥁 リズム（BPM）'));

  /* 曲の 拍（音を 読みこむと じどうで 入る）を はじめの 数に する */
  const PB = (S.proj.beat && S.proj.beat.bpm > 0) ? S.proj.beat : null;
  l.beat = l.beat || {
    bpm: PB ? PB.bpm : 120, every: 1, kind: 'omote', motion: 'ぽにょん',
    power: 0.35, offset: PB ? PB.offset || 0 : 0, bars: 8
  };
  const B = l.beat;

  /* ---- 曲から きた はやさ ----
     音を 読みこむと BPM を その場で さがして おぼえて ある。
     ここから ひと おしで つかえる。 */
  if(PB){
    const sb = document.createElement('div');
    sb.className = 'empty';
    sb.style.textAlign = 'left';
    sb.textContent = 'この 曲は だいたい ' + PB.bpm + ' BPM'
      + '（はじまり ' + (PB.offset || 0).toFixed(2) + '秒）。' + NL
      + 'タイムラインの あおい めもりが 拍です。';
    box.appendChild(sb);

    box.appendChild(btnRow(
      button('🎵 曲の ' + PB.bpm + ' BPM に 合わせる', () => {
        B.bpm = PB.bpm; B.offset = PB.offset || 0;
        notify('曲の はやさに しました');
        onChange();
        openLayer();
      }),
      (() => {
        const on = PB.snap !== false;
        const b = button((on ? '✅' : '⬜') + ' 拍に すいつく', () => {
          S.proj.beat.snap = !on;
          notify(on ? 'すいつきを やめました' : 'キーフレームが 拍に すいつきます');
          onChange();
          openLayer();
        });
        b.classList.toggle('on', on);
        return b;
      })()
    ));
  }

  /* ---- ひと おしで 曲に のせる ----
     1小節ぶん（4拍）だけ うごきを 作って、そこを くり返す。
     キーフレームを 曲ぜんぶに ばらまくより 軽いし、
     あとから 1か所 直すと ぜんぶに 効く。 */
  const putLoopBar = (beats, label) => {
    const bl = beatSec(B.bpm);
    /* はじまりは「いまの 時こく」から いちばん 近い 拍。
       曲の あたま（offset）から 数えて そろえる。 */
    const off = B.offset || 0;
    let start = off + Math.round((S.time - off) / bl) * bl;
    if(start < 0) start = off;
    const end = start + bl * beats;
    if(end > S.proj.duration + 1e-6){
      return notify('のこり時間が たりません（' + (bl * beats).toFixed(2) + '秒 いります）');
    }
    const pose = valuesAt(l, start);
    const r = { n: 0 };
    edit(label, () => {
      r.n = rhythmKeys(l, {
        bpm: B.bpm, every: B.every, kind: B.kind, motion: B.motion,
        power: B.power, start, end: end - bl * 0.001, offset: 0, pose
      });
      // さいごの 拍の あとまで を くり返しに する
      l.loop = { from: +start.toFixed(3), to: +end.toFixed(3), mode: 'loop' };
    });
    if(!r.n) return notify('うてませんでした');
    notify(beats + '拍ぶん つくって くり返しに しました（' + r.n + 'コの キーフレーム）');
    onChange();
  };

  box.appendChild(btnRow(
    button('🥁 1小節（4拍）ぶん つくって くり返す',
           () => putLoopBar(4, '曲に 合わせて うごかす'))
  ));
  box.appendChild(btnRow(
    button('2拍ぶん', () => putLoopBar(2, '曲に 合わせて うごかす')),
    button('8拍ぶん', () => putLoopBar(8, '曲に 合わせて うごかす'))
  ));
  const lnote = document.createElement('div');
  lnote.className = 'empty';
  lnote.style.textAlign = 'left';
  lnote.textContent = 'いまの 時こくに いちばん 近い 拍から はじめます。' + NL
    + 'その ぶんだけ キーフレームを うって、あとは くり返すので 軽いです。' + NL
    + 'うごきの 種類と つよさは 下で えらべます（あとから 変えて 打ち直せます）。';
  box.appendChild(lnote);

  const info = document.createElement('div');
  info.className = 'empty';
  info.style.textAlign = 'left';
  const showInfo = () => {
    info.textContent = '1拍 ' + beatSec(B.bpm).toFixed(2) + '秒。'
      + NL + '拍の しゅんかんに うごいて、すぐ もどります。';
  };
  showInfo();
  box.appendChild(info);

  /* 数字で ずばり 入れられるように（120 など）。
     スライダーだけだと ぴったりの 数に しづらい。 */
  const bpmIn = document.createElement('input');
  bpmIn.type = 'number';
  bpmIn.min = 20; bpmIn.max = 400; bpmIn.step = 1;
  bpmIn.value = Math.round(B.bpm);
  bpmIn.inputMode = 'numeric';
  bpmIn.style.cssText = 'flex:0 0 84px;text-align:center;font-weight:800';
  const unit = document.createElement('span');
  unit.className = 'val';
  unit.textContent = 'BPM';
  bpmIn.addEventListener('change', () => {
    const v = Math.max(20, Math.min(400, Math.round(+bpmIn.value || 120)));
    B.bpm = v; bpmIn.value = v;
    showInfo();
    onChange();
  });
  box.appendChild(field('はやさ', bpmIn, unit));

  box.appendChild(slider('スライダーでも', () => B.bpm,
    v => { B.bpm = v; bpmIn.value = Math.round(v); showInfo(); },
    40, 220, 1, v => Math.round(v) + ' BPM'));

  const quick = document.createElement('div');
  quick.className = 'rowbtns';
  quick.style.flexWrap = 'wrap';
  [60, 90, 100, 120, 140, 160, 174, 180].forEach(v => {
    const b = button(String(v), () => {
      B.bpm = v; bpmIn.value = v; showInfo(); onChange();
    });
    b.style.flex = '0 0 22%';
    b.classList.toggle('on', Math.round(B.bpm) === v);
    quick.appendChild(b);
  });
  box.appendChild(field('よくある はやさ', quick));

  /* 音から さがす／トントンして きめる */
  const find = document.createElement('div');
  find.className = 'rowbtns';
  find.appendChild(button('🎵 音から さがす', () => {
    if(!hasAudio()) return notify('さきに 音を 読みこんでね（設定 → おと）');
    const bpm = guessBpm();
    if(!bpm) return notify('見つかりませんでした。トントンで きめてね');
    B.bpm = Math.max(60, Math.min(200, bpm));
    B.offset = firstOnset();
    /* 作品ぜんたいにも おぼえる。
       タイムラインの めもりと「拍に すいつく」が これを 見る。 */
    S.proj.beat = { bpm: B.bpm, offset: B.offset,
                    snap: S.proj.beat ? S.proj.beat.snap !== false : true };
    notify('だいたい ' + B.bpm + ' BPM。はじまり ' + B.offset.toFixed(2) + '秒');
    onChange();
    openLayer();
  }));

  let taps = [];
  const tapB = button('👆 トントン して きめる', () => {
    const now = performance.now() / 1000;
    if(taps.length && now - taps[taps.length - 1] > 2.5) taps = [];   // あいだが あいたら やりなおし
    taps.push(now);
    if(taps.length < 2){ tapB.textContent = '👆 もっと トントン'; return; }
    let sum = 0;
    for(let i = 1; i < taps.length; i++) sum += taps[i] - taps[i - 1];
    const avg = sum / (taps.length - 1);
    const bpm = Math.max(60, Math.min(200, 60 / avg));
    B.bpm = Math.round(bpm);
    S.proj.beat = { bpm: B.bpm, offset: B.offset || 0,
                    snap: S.proj.beat ? S.proj.beat.snap !== false : true };
    tapB.textContent = '👆 ' + B.bpm + ' BPM（' + taps.length + '回）';
    showInfo();
    onChange();
  });
  find.appendChild(tapB);
  box.appendChild(field('BPMを きめる', find));

  /* 表 / うら */
  const kinds = document.createElement('div');
  kinds.className = 'rowbtns';
  [['おもて拍','omote'], ['うら拍','ura'], ['りょうほう','both']].forEach(([lb, v]) => {
    const b = button(lb, () => { B.kind = v; onChange(); });
    b.style.flex = '1';
    b.classList.toggle('on', B.kind === v);
    kinds.appendChild(b);
  });
  box.appendChild(field('どの拍で', kinds));

  const evs = document.createElement('div');
  evs.className = 'rowbtns';
  [['8分（こまかく）', 0.5], ['1拍ごと', 1], ['2拍ごと', 2], ['4拍ごと', 4]].forEach(([lb, v]) => {
    const b = button(lb, () => { B.every = v; onChange(); });
    b.style.flex = '0 0 45%';
    b.classList.toggle('on', B.every === v);
    evs.appendChild(b);
  });
  evs.style.flexWrap = 'wrap';
  box.appendChild(field('かんかく', evs));

  box.appendChild(slider('はじまり', () => B.offset, v => B.offset = v,
    0, 2, 0.01, v => v.toFixed(2) + '秒'));
  box.appendChild(slider('なん拍ぶん', () => B.bars, v => B.bars = v, 2, 64, 1,
    v => Math.round(v) + '拍'));

  box.appendChild(heading('◆ キーフレームだけ うつ（うごきは 自分で）'));

  /* うごきは つけず、拍の ところに 印だけ うつ。
     あとで 自分で 動かせば、ぴったり リズムに 合う。 */

  /** 印のキーフレームを うつ。beats を わたすと その拍ぶんだけ */
  const putMarks = (beats, label) => {
    const start = S.time;
    const b = beatSec(B.bpm);
    const end = Math.min(S.proj.duration, start + b * beats);
    if(end - start < b * 0.99){
      return notify('のこり時間が みじかいです（' + b.toFixed(2) + '秒 いります）');
    }
    const pose = valuesAt(l, S.time);
    const r = { n: 0, times: [] };
    edit(label, () => {
      const got = markKeys(l, {
        bpm: B.bpm, every: B.every, kind: 'both',
        offset: 0, start, end, pose
      });
      r.n = got.n; r.times = got.times;
      if(B.loopIt !== false && got.times.length > 1){
        l.loop = { from: got.times[0].t, to: got.times[got.times.length - 1].t, mode: 'loop' };
      }
    });
    if(!r.n) return notify('うてませんでした');
    notify(r.times.length + 'コの 拍に キーフレームを うちました'
      + (B.loopIt !== false ? '（くり返しに しました）' : ''));
    onChange();
  };

  box.appendChild(btnRow(
    button('◆ 1拍ぶん（表2・裏1）', () => putMarks(1, '1拍ぶんのキーフレーム'))
  ));

  const onenote = document.createElement('div');
  onenote.className = 'empty';
  onenote.style.textAlign = 'left';
  onenote.textContent = 'はじめの拍・まん中の うら拍・つぎの拍 の 3つに キーフレームが つきます。'
    + NL + 'まん中を 動かせば、それだけで リズムに 合った くり返しに なります。';
  box.appendChild(onenote);

  box.appendChild(btnRow(
    button('◆ 拍のところに キーフレームだけ うつ', () => {
      const start = S.time;
      const end = Math.min(S.proj.duration, start + beatSec(B.bpm) * B.bars);
      const r = { n: 0, times: [] };
      const pose = valuesAt(l, S.time);
      edit('拍のキーフレームをうつ', () => {
        const got = markKeys(l, {
          bpm: B.bpm, every: B.every, kind: B.kind,
          offset: B.offset, start, end, pose
        });
        r.n = got.n; r.times = got.times;
        // さいごの拍まで を くり返しに する（自分で うごきを つければ ループになる）
        if(B.loopIt !== false && got.times.length > 1){
          l.loop = {
            from: got.times[0].t,
            to: got.times[got.times.length - 1].t,
            mode: 'loop'
          };
        }
      });
      if(!r.n) return notify('うてませんでした（時間を のばしてね）');
      notify(r.times.length + 'コの 拍に キーフレームを うちました'
        + (B.loopIt !== false ? '（くり返しに しました）' : ''));
      onChange();
    })
  ));

  const loopRow = document.createElement('div');
  loopRow.className = 'rowbtns';
  [['くり返す', true], ['くり返さない', false]].forEach(([lb, v]) => {
    const b = button(lb, () => { B.loopIt = v; onChange(); });
    b.style.flex = '1';
    b.classList.toggle('on', (B.loopIt !== false) === v);
    loopRow.appendChild(b);
  });
  box.appendChild(field('拍のキーフレームは', loopRow));

  const mnote = document.createElement('div');
  mnote.className = 'empty';
  mnote.style.textAlign = 'left';
  mnote.textContent = '「キーフレームだけ」は うごきを つけません。' + NL
    + 'いまの姿の まま 拍の ところに ならぶので、' + NL
    + 'その キーフレームを 1つずつ 動かせば 自分の うごきが リズムに 合います。';
  box.appendChild(mnote);

  /* ---- ここから下は うごきも つける ---- */
  box.appendChild(heading('🎬 動きも つける'));
  const mm = document.createElement('div');
  mm.className = 'empty';
  mm.style.textAlign = 'left';
  mm.textContent = 'こちらは 拍に 合わせて うごきまで つけます。'
    + NL + '自分で うごかしたいときは 上の「キーフレームだけ」を つかってね。';
  box.appendChild(mm);

  /* うごきの 種類 */
  const ms = document.createElement('div');
  ms.className = 'rowbtns';
  ms.style.flexWrap = 'wrap';
  RHYTHM_KINDS.forEach(name => {
    const b = button(name, () => { B.motion = name; onChange(); });
    b.style.flex = '0 0 30%';
    b.classList.toggle('on', B.motion === name);
    ms.appendChild(b);
  });
  box.appendChild(field('うごき', ms));

  box.appendChild(slider('つよさ', () => B.power, v => B.power = v, 0.05, 1, 0.05,
    v => Math.round(v * 100) + '%'));

  /* ---- 1回だけ 入れる ----
     ぜんぶの 拍に 打つと、あとから 1つだけ 変えるのが 大へん。
     1回ぶんだけ 入れて おけば、あとは
     タイムラインの ⧉コピー → 📋ペースト で
     好きな ところに 好きなだけ ならべられる。 */
  box.appendChild(btnRow(
    button('◆ ここに 1回だけ 入れる', () => {
      const t0 = S.time;
      const b = beatSec(B.bpm);
      if(t0 + b > S.proj.duration + 1e-6){
        return notify('のこり時間が みじかいです（' + b.toFixed(2) + '秒 いります）');
      }
      const pose = valuesAt(l, t0);
      const r = { n: 0 };
      edit(B.motion + ' を 1回', () => {
        r.n = putHit(l, t0, {
          motion: B.motion, beat: b, power: B.power,
          base: {
            x: pose.x, y: pose.y, sx: pose.scaleX, sy: pose.scaleY,
            rot: pose.rot, op: pose.opacity
          }
        });
      });
      if(!r.n) return notify('入れられませんでした');

      /* 入れた ぶんを そのまま えらんだ ことに して、
         すぐ ⧉コピー を おせるように する。
         （拍の おわりまでを ひとまとまりに して えらぶ） */
      const back = Math.min(0.34, b * 0.62);
      S.selPins = { layer: l.id, times: [+t0.toFixed(3), +(t0 + back).toFixed(3)] };

      notify(B.motion + ' を 1回 入れました（キーフレーム ' + r.n + 'コ）' + NL
        + 'えらんだ ままなので ⧉コピー → 📋ペースト で ならべられます');
      onChange();
    })
  ));

  const oneNote = document.createElement('div');
  oneNote.className = 'empty';
  oneNote.style.textAlign = 'left';
  oneNote.textContent = '1回ぶん（' + beatSec(B.bpm).toFixed(2) + '秒）だけ 入ります。' + NL
    + 'あとは タイムラインで その キーフレームを えらんで' + NL
    + '⧉コピー → 再生バーを うごかして → 📋ペースト。' + NL
    + '「◆ キーフレームだけ うつ」で 拍の 印を 先に 打っておくと' + NL
    + 'ペーストする ところが ぴったり わかります。';
  box.appendChild(oneNote);

  box.appendChild(heading('◆ すべての拍に 打つ'));
  box.appendChild(btnRow(
    button('◆ リズムで キーフレームをうつ', () => {
      const start = S.time;
      const end = Math.min(S.proj.duration, start + beatSec(B.bpm) * B.bars);
      const n = { v: 0 };
      edit('リズムで キーフレームをうつ', () => {
        n.v = rhythmKeys(l, {
          bpm: B.bpm, every: B.every, kind: B.kind, motion: B.motion,
          power: B.power, offset: B.offset, start, end
        });
      });
      if(!n.v) return notify('うてませんでした（時間を のばしてね）');
      const beats = beatTimes({ bpm:B.bpm, every:B.every, kind:B.kind, start, end, offset:B.offset });
      notify(beats.length + '回 きざみます（キーフレーム ' + n.v + 'コ）');
      onChange();
    }),
    button('リズムを 削除', () => {
      edit('リズムを削除', () => {
        rhythmChannels(B.motion).forEach(ch => delete (l.tracks || {})[ch]);
      });
      notify('リズムを けしました');
      onChange();
    })
  ));


  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'いまの時間から はじまります。' + NL
    + 'うら拍は 少し ひかえめに うごきます。' + NL
    + '音を 読みこんでいれば「音から さがす」で BPMが わかります。';
  box.appendChild(note);
}

/* ---------- かみのゆれ ----------
   パペットピンが 2本いじょう ささっていれば、骨を しならせて ゆらす
   （つけねは 止まったまま、毛先ほど おくれて 動く）。
   ささっていなければ、じくを 中心に かたむけて ゆらす。 */
function buildSway(box, l){
  const NL = String.fromCharCode(10);
  const boned = (l.pins || []).length > 1;

  box.appendChild(heading('🌬 髪の揺れ'));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = boned
    ? 'パペットピンが ' + l.pins.length + '本 あるので、骨を しならせて ゆらします。'
      + NL + 'つけねは 止まったまま、毛先ほど おくれて 動きます。'
    : 'じく（回転の中心）を 中心に かたむけて ゆらします。'
      + NL + 'かみのけの つけねに じくを 置くと それらしくなります。'
      + NL + '「パペットピン」を 2本いじょう さすと、しなって もっと自然に。';
  box.appendChild(note);

  l.sway = Object.assign(newSway(), l.sway || {}, { on: !!(l.sway && l.sway.on) });
  const sw = l.sway;

  /* ---- ずっと ゆらす（キーフレームを 打たない）----
     キーフレームを 何コマか 打って あいだを つなぐ やり方だと、
     なみの 山と 谷の あいだが まっすぐな 線に なって カクカクする。
     ここを オンに すると、何秒めでも 本物の なみを その場で 出すので
     なめらかに ゆれる。数字を 変えれば すぐ 効く。 */
  {
    const swt = document.createElement('button');
    swt.style.flex = '1';
    const paintSwt = () => {
      swt.textContent = sw.on ? '🌬 ずっと ゆらす … オン' : '🌬 ずっと ゆらす … オフ';
      swt.classList.toggle('on', !!sw.on);
    };
    paintSwt();
    swt.addEventListener('click', () => {
      edit('ずっと ゆらす', () => { sw.on = !sw.on; });
      paintSwt();
      onChange();
    });
    box.appendChild(btnRow(swt));

    const liveNote = document.createElement('div');
    liveNote.className = 'empty';
    liveNote.style.textAlign = 'left';
    liveNote.textContent = 'オンの あいだは キーフレームを 打たずに ずっと ゆれます。'
      + NL + 'カクカクせず、数字を 変えると すぐ 効きます。'
      + NL + 'レイヤー 1まいずつ 別べつに つけられます。'
      + NL + (boned
        ? '（オンの あいだ、そのレイヤーの パペットピンの'
          + NL + '　うごきのキーフレームは お休みします）'
        : 'キーフレームが ないので じくを 中心に かたむけて ゆらします。'
          + NL + '「パペットピン」を 2本いじょう さすと、しなって もっと自然に。');
    box.appendChild(liveNote);
  }

  /* ---- こまかい ちょうせつ ---- */
  box.appendChild(slider('曲がり角度', () => sw.angle, v => sw.angle = v,
    0, 30, 1, v => Math.round(v) + '°'));
  box.appendChild(slider('しゅうき', () => sw.period, v => sw.period = v,
    0.2, 4, 0.1, v => v.toFixed(1) + '秒'));
  box.appendChild(slider('いち（ずらし）', () => sw.phase, v => sw.phase = v,
    0, 1, 0.05, v => v.toFixed(2)));
  const dl = slider('おくれ', () => sw.delay, v => sw.delay = v,
    0, 1, 0.05, v => v.toFixed(2));
  box.appendChild(dl);
  if(!boned){
    const inp = dl.querySelector('input');
    if(inp) inp.disabled = true;
    const v = dl.querySelector('.val');
    if(v) v.textContent = '—';
    dl.title = 'パペットピンを 2本いじょう さすと つかえます（毛先が おくれて しなる）';
    const dn = dl.querySelector('label');
    if(dn) dn.textContent = 'おくれ（パペットピン2本〜）';
  }

  const desc = document.createElement('div');
  desc.className = 'empty';
  desc.style.textAlign = 'left';
  desc.textContent = '曲がり角度 … どれくらい 大きく ゆれるか' + NL
    + 'しゅうき … 1往復に かかる 時間' + NL
    + 'いち … ゆれ始める ところ（ほかの かみと ずらすと 自然）' + NL
    + 'おくれ … 毛先ほど おくれて しなる 度合い';
  box.appendChild(desc);

  /* ---- めやす（おすと 上の 数字が 入れかわる） ---- */
  /* 上の 3つは 風の つよさ。
     下の 3つは ボーン変形アニメ（psd-bone-anime）と 同じ 数字。
     あちらは「1ループに 何回 ゆれるか」で 持っていたので、
     2秒 ひとまわりに して 秒に なおしてある。 */
  const KAZE = [
    ['そよ風',  { angle: 4,  period: 2.4, delay: 0.30 }],
    ['ふつう',  { angle: 9,  period: 1.6, delay: 0.25 }],
    ['つよい風',{ angle: 17, period: 1.0, delay: 0.20 }],
    ['プルプル',{ angle: 5,  period: 0.5, delay: 0.12 }],
    ['くねくね',{ angle: 14, period: 2.0, delay: 0.30 }],
    ['ゆらゆら',{ angle: 7,  period: 2.0, delay: 0.18 }]
  ];
  const kaze = document.createElement('div');
  kaze.className = 'presets';
  KAZE.forEach(([label, opt]) => {
    const b = button(label, () => {
      edit('めやす（' + label + '）', () => {
        sw.angle = opt.angle; sw.period = opt.period; sw.delay = opt.delay;
      });
      // ずっと ゆらす が オンなら すぐ 効く。オフなら キーフレームを 打つ
      if(sw.on){ notify(label + ' に しました'); onChange(); }
      else put(label);
    });
    kaze.appendChild(b);
  });
  box.appendChild(heading('プリセット'));
  box.appendChild(kaze);

  /* ---- あと引き（止まった あとの ゆれ）----
     しゅっと 来て ピタッと 止まる ときに いる もの。
     風の ゆれ（ずっと 同じ はば）とは べつ。 */
  box.appendChild(heading('💨 停止時の 揺れ'));
  const an = document.createElement('div');
  an.className = 'empty';
  an.style.textAlign = 'left';
  an.textContent = 'しゅっと 入って きて 止まる ―― そのとき 髪は' + NL
    + 'すぐ 止まらず、いきおいで 先へ 流れて から' + NL
    + 'ゆれながら もどって きます。' + NL
    + '「うごき」の キーフレームを 見て、止まる ところを さがして' + NL
    + 'そこに 入れます。';
  box.appendChild(an);

  l.after = Object.assign({ amp: 14, period: 0.45, decay: 0.5 }, l.after || {});
  const af = l.after;
  box.appendChild(slider('ゆれの はば', () => af.amp, v => af.amp = v, 2, 40, 1,
    v => Math.round(v) + '°'));
  box.appendChild(slider('ゆれの はやさ', () => af.period, v => af.period = v, 0.15, 1.2, 0.05,
    v => v.toFixed(2) + '秒で 1おうふく'));
  box.appendChild(slider('おさまるまで', () => af.decay, v => af.decay = v, 0.15, 2, 0.05,
    v => afterLen({ decay: v }).toFixed(1) + '秒で 止まる'));

  /* 止まる ところは、自分の うごき か、親（フォルダ）の うごきから さがす。
     カットインは たいてい フォルダごと 動かす ので。 */
  const motionOwner = () => {
    const own = stopTimes(l, valuesAt);
    if(own.length) return { l, stops: own };
    let p = l.parent ? S.proj.layers.find(x => x.id === l.parent) : null;
    let guard = 0;
    while(p && guard++ < 8){
      const st = stopTimes(p, valuesAt);
      if(st.length) return { l: p, stops: st };
      p = p.parent ? S.proj.layers.find(x => x.id === p.parent) : null;
    }
    return null;
  };

  const putAfter = (stops, from) => {
    const dur = afterLen(af);
    edit('あと引き', () => {
      stops.forEach(st => {
        /* いきおいが 強い ほど 大きく ゆれる。250ドット/秒 で ちょうど 1ばい */
        const k = Math.max(0.35, Math.min(2.2, st.speed / 250));
        const opt = { amp: af.amp * k, period: af.period, decay: af.decay,
                      dir: -st.dir, delay: sw.delay, start: st.t };
        if(boned){
          afterKeys(l.pins, opt).forEach(kf => {
            kf.pins.forEach((v, i) => {
              const pin = l.pins[i];
              if(pin.type === 'fix') return;
              setPin(l, pinChX(pin.id), kf.t, v.dx, 'smooth');
              setPin(l, pinChY(pin.id), kf.t, v.dy, 'smooth');
            });
          });
        } else {
          const base = valuesAt(l, st.t).rot;
          const steps = Math.max(8, Math.round(dur / af.period * 10));
          for(let i = 0; i <= steps; i++){
            const local = i / steps * dur;
            const t = +(st.t + local).toFixed(3);
            setPin(l, 'rot', t, base + afterAngle(local, opt), 'smooth');
          }
        }
      });
    });
    notify(stops.length + 'か所（' + from + 'の うごき）に あと引きを 入れました');
    onChange();
  };

  box.appendChild(btnRow(
    button('💨 止まる ところを さがして 入れる', () => {
      const m = motionOwner();
      if(!m) return notify('うごきの キーフレームが 見つかりません（先に 動かしてね）');
      putAfter(m.stops, m.l === l ? 'じぶん' : '「' + m.l.name + '」');
    }),
    button('◆ いまの ところに 入れる', () => {
      putAfter([{ t: S.time, speed: 250, dir: 1 }], 'いまの 時こく');
    })
  ));

  function put(label){
    const start = S.time;
    const end = S.proj.duration;
    if(end - start < sw.period){
      return notify('のこり時間が みじかいです（' + sw.period.toFixed(1) + '秒 いります）');
    }

    if(boned){
      const keys = swayKeys(l.pins, {
        angle: sw.angle, period: sw.period, phase: sw.phase, delay: sw.delay,
        duration: end - start, start
      });
      if(!keys.length) return notify('パペットピンを 2本いじょう さしてね');
      edit('かみのゆれ', () => {
        keys.forEach(k => {
          k.pins.forEach((v, i) => {
            const pin = l.pins[i];
            if(pin.type === 'fix') return;
            setPin(l, pinChX(pin.id), k.t, v.dx, 'smooth');
            setPin(l, pinChY(pin.id), k.t, v.dy, 'smooth');
          });
        });
      });
      notify((label || 'ゆれ') + ' を いれました（キーフレーム ' + keys.length + 'コ）');
    } else {
      /* 回転の ゆれ。行って もどるを くり返す。 */
      const base = valuesAt(l, start).rot;
      const p = sw.period;
      edit('かみのゆれ', () => {
        let t = start, i = 0;
        const off = Math.round(sw.phase * 4) % 4;      // いち（ずらし）
        while(t <= end + 1e-6 && i < 400){
          const ph = (i + off) % 4;
          const v = ph === 1 ? base + sw.angle
                  : ph === 3 ? base - sw.angle
                  : base;
          setPin(l, 'rot', +t.toFixed(3), v, 'smooth');
          t += p / 4;
          i++;
        }
        l.loop = { from: start, to: Math.min(end, start + p), mode: 'loop' };
      });
      notify((label || 'ゆれ') + ' を いれました（' + p.toFixed(1) + '秒で ひとゆれ）');
    }
    onChange();
  }

  box.appendChild(btnRow(
    button('◆ キーフレームを 打って ゆらす', () => put(null)),
    button('ゆれを 削除', () => {
      edit('ゆれを削除', () => {
        if(l.sway) l.sway.on = false;
        if(boned){
          (l.pins || []).forEach(pn => {
            delete (l.tracks || {})[pinChX(pn.id)];
            delete (l.tracks || {})[pinChY(pn.id)];
            pn.dx = 0; pn.dy = 0;
          });
        } else {
          delete (l.tracks || {}).rot;
        }
        l.loop = null;
      });
      notify('ゆれを けしました');
      onChange();
    })
  ));

  const hint2 = document.createElement('div');
  hint2.className = 'empty';
  hint2.style.textAlign = 'left';
  hint2.textContent = SWAY_HINT;
  box.appendChild(hint2);
}

/* ================= かお（まばたき・口パク） =================
   さがしにくかったので、「うごき」から 独立させた。 */
export function buildFaceSheet(box){
  const l = selected();
  if(!l || l.kind === 'folder'){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'レイヤーをえらんでね';
    box.appendChild(e);
    return;
  }
  /* まばたき・口パク は「1つのレイヤーが 絵を2まい以上もっている」のが前提。
     PSDだと 目あき・目とじ が べつのレイヤーになっていることが多いので、
     ここで まとめられるようにしておく。 */
  const steps = document.createElement('div');
  steps.className = 'empty';
  steps.style.textAlign = 'left';
  const NL = String.fromCharCode(10);
  steps.textContent =
    '① このレイヤーに 目あき・目とじ の絵を そろえる' + NL +
    '② どれが「あいた絵」「とじた絵」か えらぶ' + NL +
    '③ ボタンを おすと、じどうで キーフレームが ならぶ';
  box.appendChild(steps);

  if(l.frames.length < 2){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = 'いま この レイヤーの 絵は 1まいです。' + NL
      + '目とじの絵が べつのレイヤーなら、' + NL
      + 'タイムラインで その行に ☑ を つけてから 下のボタン。' + NL
      + '（画像ファイルから足すときは「調整」の ＋コマを追加）';
    box.appendChild(e);
  }

  box.appendChild(btnRow(
    button('☑ えらんだレイヤーを コマにする', () => {
      const ids = S.pick.filter(id => id !== l.id);
      if(!ids.length) return notify('タイムラインで ☑ を つけてね');
      const r = { n: 0 };
      edit('コマにまとめる', () => { r.n = mergeAsFrames(S.proj, l, ids, S.time); });
      S.pick = [];
      notify(r.n ? r.n + 'まいを コマにしました（ぜんぶで ' + l.frames.length + 'コマ）'
                 : 'まとめられませんでした');
      onChange();
    }),
    /* まとめた あと、また 1まいずつに もどす。
       まとめた ときに「もとは どこに 居たか」を おぼえて あるので、
       もとの 場所に そのまま もどる。 */
    button('✂ コマを バラす', () => {
      if((l.frames || []).length < 2) return notify('コマが 1つしか ありません');
      const NL2 = String.fromCharCode(10);
      const n = l.frames.length;
      if(!confirm(n + 'コマを ' + n + 'まいの レイヤーに もどしますか？' + NL2 + NL2
        + '（目パチ・口パクの コマの キーフレームは 消えます）')) return;
      const r = { made: [] };
      edit('コマを バラす', () => { r.made = splitFrames(S.proj, l, S.time); });
      notify(r.made.length + 'まいを 外に 出しました（もどす で 戻せます）');
      onChange();
    })
  ));

  if(l.frames.length < 2) return;

  l.blink = l.blink || { open:0, close:1, every:3, hold:0.09 };
  l.talk  = l.talk  || { rate:8, len:2, closed:0, open:null };
  if(l.talk.open === undefined) l.talk.open = null;

  const frameSel = (label, get, set) => {
    const sel = document.createElement('select');
    l.frames.forEach((_, i) => {
      const o = document.createElement('option');
      const a = S.proj.assets[l.frames[i]];
      o.value = i;
      o.textContent = (i + 1) + 'コマめ' + (a && a.name ? '（' + a.name + '）' : '');
      if(i === get()) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => { set(+sel.value); onChange(); });
    return field(label, sel);
  };

  /* 「おまかせ」も えらべる ほう。
     あけた口を きめない ときは、とじた口 いがいの コマを
     ぜんぶ つかう（これまでと 同じ うごき）。 */
  const frameSelAuto = (label, get, set) => {
    const sel = document.createElement('select');
    const o0 = document.createElement('option');
    o0.value = '';
    o0.textContent = 'おまかせ（のこりの コマ ぜんぶ）';
    if(get() == null) o0.selected = true;
    sel.appendChild(o0);
    l.frames.forEach((_, i) => {
      const o = document.createElement('option');
      const a = S.proj.assets[l.frames[i]];
      o.value = i;
      o.textContent = (i + 1) + 'コマめ' + (a && a.name ? '（' + a.name + '）' : '');
      if(i === get()) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      set(sel.value === '' ? null : +sel.value);
      onChange();
    });
    return field(label, sel);
  };

  /* 口パクに つかう コマ。
     あけた口を きめて あれば その 2まいだけ、
     きめて いなければ ぜんぶ。 */
  const mouthFrames = () => (l.talk.open != null && l.talk.open !== l.talk.closed)
    ? [l.talk.closed, l.talk.open]
    : l.frames.map((_, i) => i);

  const sub = (t) => {
    const d = document.createElement('div');
    d.className = 'empty';
    d.style.textAlign = 'left';
    d.textContent = t;
    return d;
  };

  box.appendChild(heading('👁 まばたき'));
  box.appendChild(sub('ときどき 目をとじます。'
    + NL + '「あいだ」が みじかいほど よく またたきます。'));
  box.appendChild(frameSel('目があいた絵', () => l.blink.open,  v => l.blink.open = v));
  box.appendChild(frameSel('目をとじた絵', () => l.blink.close, v => l.blink.close = v));
  box.appendChild(slider('あいだ', () => l.blink.every, v => l.blink.every = v, 0.8, 8, 0.2,
    v => v.toFixed(1) + '秒'));
  box.appendChild(slider('とじる長さ', () => l.blink.hold, v => l.blink.hold = v, 0.04, 0.3, 0.01,
    v => v.toFixed(2) + '秒'));
  box.appendChild(btnRow(
    button('👁 まばたきを いれる', () => {
      const keys = blinkKeys({
        openFrame: l.blink.open, closeFrame: l.blink.close,
        every: l.blink.every, hold: l.blink.hold,
        start: S.time, end: S.proj.duration
      });
      edit('まばたきを いれる', () => {
        keys.forEach(k => setPin(l, 'frame', k.t, k.v, 'hold'));
      });
      notify(Math.floor((keys.length - 1) / 2) + 'かい まばたきします');
      onChange();
    })
  ));

  /* ---------- 音に合わせた 口パク ---------- */
  box.appendChild(heading('🎤 音に合わせた 口パク'));
  if(!hasAudio()){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = 'まだ 音が ありません。' + NL
      + '上の「1080×1920／◯秒」を おして、' + NL
      + 'おと → 🎤音を 読みこむ で 声を えらんでね。';
    box.appendChild(e);
  } else {
    l.voice = l.voice || { sense: 0.12, rate: 10 };
    const lv = levels();
    box.appendChild(sub('声が 出ている所だけ 口を動かします。'
      + NL + '大きい声ほど 口を 大きくあけます（コマが3まい以上のとき）。'));

    /* いまの 録音の「しずけさ」と「声」の ひらきを 見せる。
       ここが せまい（10デシベル いか）と、どんな つまみでも
       うまく いかない ―― まわりが うるさすぎる、が 見て 分かる。 */
    const gapDb = Math.round(lv.loud - lv.floor);
    box.appendChild(sub('この 録音は、しずけさと 声の ひらきが '
      + gapDb + 'デシベル。'
      + NL + (gapDb >= 18 ? 'たっぷり あるので うまく いきます。'
            : gapDb >= 10 ? 'まあまあ です。'
            : 'せまい です（まわりの 音が 大きい）。' + NL
              + 'マイクを 近づけて 録り直すと よく なります。')));

    box.appendChild(slider('ひろいやすさ', () => l.voice.sense, v => l.voice.sense = v,
      0.03, 0.4, 0.01,
      v => {
        const t = v <= 0.4 ? v / 0.4 : 1;
        const g = Math.round(3 + t * 15);
        return (v < 0.1 ? 'ささやきも' : v > 0.28 ? '大きい声だけ' : 'ふつう')
             + '（しずけさ +' + g + 'dB）';
      }));
    box.appendChild(slider('口のはやさ', () => l.voice.rate, v => l.voice.rate = v, 4, 16, 1,
      v => Math.round(v) + '/秒'));
    box.appendChild(frameSel('とじた口の絵', () => l.talk.closed, v => l.talk.closed = v));
    box.appendChild(frameSelAuto('あけた口の絵', () => l.talk.open, v => l.talk.open = v));
    box.appendChild(sub('あけた口を きめると、その 2まいだけで パクパクします。'
      + NL + 'おまかせの ままだと、のこりの コマを 声の 大きさで つかい分けます。'));
    box.appendChild(btnRow(
      button('🎤 音から 口パクを つくる', () => {
        const r = voiceMouthKeys({
          frames: mouthFrames(),
          closedFrame: l.talk.closed,
          rate: l.voice.rate, sense: l.voice.sense,
          shift: (S.proj.audio && S.proj.audio.offset) || 0,
          start: 0, end: S.proj.duration
        });
        if(!r.keys.length) return notify('声が 見つかりませんでした（ひろいやすさを 下げてみてね）');
        edit('音から 口パク', () => {
          framePinTimes(l).forEach(t => removePin(l, t, 'frame'));
          r.keys.forEach(k => setPin(l, 'frame', k.t, k.v, 'hold'));
        });
        notify(r.spans.length + 'か所 しゃべります（キーフレーム ' + r.keys.length + 'コ）');
        onChange();
      })
    ));
  }

  box.appendChild(heading('👄 口パク（音なしで つくる）'));
  box.appendChild(sub('いまの時間から「しゃべる長さ」のあいだ、'
    + NL + '口の絵を パタパタ 入れかえます。さいごは 口をとじます。'));
  box.appendChild(slider('口のはやさ', () => l.talk.rate, v => l.talk.rate = v, 3, 16, 1,
    v => Math.round(v) + '/秒'));
  box.appendChild(slider('しゃべる長さ', () => l.talk.len, v => l.talk.len = v, 0.3, 8, 0.1,
    v => v.toFixed(1) + '秒'));
  box.appendChild(frameSel('とじた口の絵', () => l.talk.closed, v => l.talk.closed = v));
  box.appendChild(frameSelAuto('あけた口の絵', () => l.talk.open, v => l.talk.open = v));
  box.appendChild(btnRow(
    button('👄 口パクを いれる', () => {
      const keys = talkKeys({
        frames: mouthFrames(),
        rate: l.talk.rate, closedFrame: l.talk.closed,
        start: S.time, end: Math.min(S.proj.duration, S.time + l.talk.len)
      });
      edit('口パクを いれる', () => {
        keys.forEach(k => setPin(l, 'frame', k.t, k.v, 'hold'));
      });
      notify(keys.length + 'コの キーフレームを うちました');
      onChange();
    }),
    button('コマのキーフレームを削除', () => {
      edit('コマのキーフレームを消す', () => {
        framePinTimes(l).forEach(t => removePin(l, t, 'frame'));
      });
      onChange();
    })
  ));
}

/* ================= テキスト ================= */
/* ================= もじ =================
   「もじ」ボタンから ひらく。ここには 文字のことだけ 置く。
   かたち（大きさ・回転）や うごきは 設定 に あるので まぜない。

   まだ レイヤーが 無いときは 下書きを いじって、
   「✓ 決定」を おしたときに はじめて レイヤーを作る。
   （おしただけで 勝手に 文字が 出てしまうのを やめた） */
/* ふつうの 文字（総合工房の 文字）を、動画工房と おなじ 文字に する。
   見た目（大きさ・いち・色・ふち）は そのまま、うごきは なし。 */
function plainToMoji(t){
  return Object.assign(newMojiText(), {
    str: t.str, font: t.font || 'rounded', size: t.size || 120, weight: t.weight || 800,
    color: t.color, stroke: t.stroke, sw: t.strokeWidth || 0,
    lineGap: t.lineHeight || 1.32, align: t.align || 'center', kana: t.kana || 1,
    fxIn: 'none', fxOut: 'none', fxLoop: 'none'
  });
}
function textLayerToMoji(l){
  const k = l.scaleX || 1;
  const T = plainToMoji(l.text);
  T.size = Math.max(8, Math.round(T.size * k));
  T.sw = Math.round(T.sw * k);
  l.kind = 'moji';
  l.moji = T;
  delete l.text;
  l.frames = [];
  l.pw = S.proj.w; l.ph = S.proj.h;
  l.pivot = { x: 0.5, y: 0.5 };
  l.scaleX = 1; l.scaleY = (l.scaleY || 1) / k;
  for(const ch of ['scaleX', 'scaleY']){
    const tr = l.tracks && l.tracks[ch];
    if(tr) tr.forEach(key => { key.v = key.v / k; });
  }
  l._mjC = null; l._tight = null;
}
export function buildTextSheet(box, closeFn){
  const NL = String.fromCharCode(10);

  /* ---- 🔤 動く文字を えらんで いる ときは、その 直す 画面を 出す ----
     （動く 文字を 新しく つくる ボタンは「動く 文字」の タブに ある） */
  { const c0 = selected(); if(c0 && c0.kind === 'moji'){ mojiSection(box); return; } }

  const cur = selected();
  const editing = !!(cur && cur.kind === 'text');
  const l = editing ? cur : null;
  const t = editing ? l.text : (draftText = draftText || newTextStyle());

  const head = document.createElement('div');
  head.className = 'empty';
  head.style.textAlign = 'left';
  head.textContent = editing
    ? '「' + shortName(t.str) + '」を なおしています。'
    : '文字を つくります。「✓ 決定」で 画面に 出ます。' + NL
      + '出した あとは 動画工房と おなじ ように、字くばり・グラデ・かげ・ひかり・うごき まで いじれます。';
  box.appendChild(head);
  /* まえに つくった ふつうの 文字は、ボタン 1つで 動画工房と おなじ 文字に できる */
  if(editing){
    const cv = button('✨ 動画工房と おなじ 文字に する（いじれる ところが ふえる）', () => {
      edit('動画工房の 文字に する', () => textLayerToMoji(l));
      notify('動画工房と おなじ 文字に しました（もどす で 戻せます）');
      onChange();
    });
    cv.classList.add('primary');
    box.appendChild(btnRow(cv));
  }

  /* 下書きのときは 見本を出す。作る前でも どんな字か 分かるように */
  let prev = null;
  if(!editing){
    prev = document.createElement('img');
    prev.className = 'textprev';
    prev.alt = '';
    box.appendChild(prev);
  }

  const redraw = async () => {
    if(editing){
      await renderTextLayer(l);
      l.name = shortName(t.str);
      onChange();
    } else if(prev){
      prev.src = textToCanvas(t).toDataURL('image/png');
    }
  };

  const ta = document.createElement('textarea');
  ta.value = t.str;
  ta.rows = 2;
  ta.className = 'textin';
  const readText = () => {
    if(editing){ edit('文字をかえる', () => { t.str = ta.value; }); }
    else t.str = ta.value;
    redraw();
  };
  ta.addEventListener('change', readText);
  ta.addEventListener('input', () => { if(!editing){ t.str = ta.value; redraw(); } });
  box.appendChild(field('もじ', ta));

  box.appendChild(fontField('しょたい', allFonts().map(f => [f.key, f.label]), () => t.font, async k => {
    await fontReady(k);              // 大きい フォントは 読みこんで から 描く
    if(editing) edit('書体をかえる', () => { t.font = k; });
    else t.font = k;
    redraw();
  }));

  const colorRow = (label, get, set) => colorPick(label, get, (v) => { set(v); redraw(); });
  box.appendChild(colorRow('もじの色', () => t.color,  v => t.color = v));
  box.appendChild(colorRow('ふちの色', () => t.stroke, v => t.stroke = v));

  const num = (label, get, set, min, max, step, fmt) => {
    const i = document.createElement('input');
    i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = get();
    const v = document.createElement('span');
    v.className = 'val';
    const show = () => v.textContent = fmt ? fmt(+i.value) : String(Math.round(+i.value));
    show();
    i.addEventListener('pointerdown', () => { holdSheet(true); if(editing) beginEdit(label); });
    guardSlide(i, () => { set(+i.value); show(); if(!editing) redraw(); });
    i.addEventListener('change', () => { holdSheet(false); if(editing) commitEdit(); redraw(); });
    ['pointerup','pointercancel'].forEach(ev => i.addEventListener(ev, () => holdSheet(false)));
    return field(label, i, v);
  };
  box.appendChild(num('大きさ',   () => t.size,        v => t.size = v,        24, 400, 2));
  box.appendChild(num('ふちの太さ',() => t.strokeWidth, v => t.strokeWidth = v,  0, 40, 1));
  box.appendChild(num('ふとさ',   () => t.weight,      v => t.weight = v,     400, 800, 100));
  box.appendChild(num('行の間',   () => t.lineHeight,  v => t.lineHeight = v, 0.9, 2.2, 0.05,
    v => v.toFixed(2)));

  /* あ ひらがなだけ 小さく（漢字・カタカナは そのまま） */
  const kanaRow = btnRow(...KANA_STEPS.map(([k, lb]) => {
    const b = button(lb, () => {
      if(editing) edit('ひらがなの 大きさ', () => { t.kana = k; });
      else t.kana = k;
      kanaRow.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      redraw();
    });
    b.classList.toggle('on', Math.abs((t.kana || 1) - k) < 1e-3);
    return b;
  }));
  kanaRow.classList.add('kanarow');
  box.appendChild(field('ひらがなだけ', kanaRow));

  const asel = document.createElement('select');
  [['center','まんなか'],['left','ひだり'],['right','みぎ']].forEach(([v, lb]) => {
    const o = document.createElement('option');
    o.value = v; o.textContent = lb;
    if(v === t.align) o.selected = true;
    asel.appendChild(o);
  });
  asel.addEventListener('change', () => {
    if(editing) edit('よせ方', () => { t.align = asel.value; });
    else t.align = asel.value;
    redraw();
  });
  box.appendChild(field('よせ方', asel));

  /* なおして いる ときは ここで 描き直さない。
     描き直すと onChange で シートが 作り直され、打って いる とちゅうの
     文字が 消えて（入れた 文字が 変わらない）いた。 */
  if(!editing) redraw();

  box.appendChild(btnRow(
    button(editing ? '✓ できた' : '✓ 決定（画面に 出す）', async () => {
      /* 打った 文字を まだ 読んで いなければ ここで 読む
         （スマホでは ボタンを 押しても change が 来ない ことが ある） */
      if(editing && ta.value !== t.str){
        edit('文字をかえる', () => { t.str = ta.value; });
        await redraw();
      }
      if(!editing){
        if(!String(t.str || '').trim()) return notify('文字を 入れてね');
        /* 動画工房と おなじ 文字で 出す（うごきは なし。あとから つけられる） */
        await fontReady(t.font);
        edit('文字を いれる', () => {
          const nl = newMojiLayer(S.proj, t.str);
          nl.name = shortName(t.str);
          nl.moji = plainToMoji(t);
          S.proj.layers.unshift(nl);
          S.sel = nl.id;
        });
        draftText = null;
        notify('文字を いれました');
        onChange();
      }
      if(closeFn) closeFn();
    })
  ));

  /* ---- 一文字ずつ（列車） ----
     1まいの 文字を 1字ずつの レイヤーに ばらして、
     なぞった みちを 順ぐりに 通らせる。 */
  if(editing && [...String(t.str || '')].filter(c => c.trim()).length > 1){
    box.appendChild(heading('🚂 一文字ずつ 走らせる'));
    const tn = document.createElement('div');
    tn.className = 'empty';
    tn.style.textAlign = 'left';
    tn.textContent = '文字を 1字ずつの レイヤーに ばらして、' + NL
      + '指で なぞった みちを 列車の ように' + NL
      + '1字ずつ おくれて 通らせます。' + NL
      + 'ばらしても 見た目は 変わりません。' + NL
      + 'もとの 文は 見えなく して のこす ので、' + NL
      + 'あとから 文を 直したく なったら もどせます。';
    box.appendChild(tn);
    box.appendChild(btnRow(
      button('🚂 一文字ずつ みちを なぞる', () => {
        if(closeFn) closeFn();
        onTrain();
      })
    ));
  }

  if(!editing){
    const note = document.createElement('div');
    note.className = 'empty';
    note.style.textAlign = 'left';
    note.textContent = '大きさや 回転、うごきは' + NL
      + '出したあとに 右上の ⚙ 設定 で かえられます。';
    box.appendChild(note);
  }
}

/** 「決定」を おすまでの 下書き */
let draftText = null;
export function clearDraftText(){ draftText = null; }



/* ================= 360°パノラマ =================
   正距円筒（ぐるり1しゅうの 絵）を、その場に 立って 見まわす ように 出す。
   よこ回転・たて回転・ズーム は ふつうの チャンネルなので、
   キーフレームが うてる＝そのまま 動画に なる。 */
/* ---------- 🔮 球に はる ----------
   絵の よこを ぐるり1しゅう、たてを 上から下 に して 玉に まく。
   ふつうの レイヤーの まま なので、場所・大きさ・親つけ・
   カメラは その まま きく。 */
/* ---------- 💬 セリフ枠 ---------- */
function talkRow(box, l, closeFn){
  if(!isTalk(l)) return;
  const NL = String.fromCharCode(10);
  const t = l.talk || (l.talk = talkDefaults(S.proj));
  const dirty = () => { l._tkKey = null; };

  box.appendChild(heading('💬 セリフ（ここに 書く）'));

  const lead = document.createElement('div');
  lead.className = 'empty';
  lead.style.textAlign = 'left';
  lead.textContent = '下の わくに 書いた 文が、画面の 帯に 1文字ずつ 出ます。' + NL
    + '打つ そばから 画面に 出ます（決定は いりません）。' + NL
    + NL
    + 'あとから 直す ときは' + NL
    + '　タイムラインで この 行（💬 ' + (l.name || 'セリフ') + '）を おして えらび、' + NL
    + '　左の「かたち」を おすと この 画面が 出ます。';
  box.appendChild(lead);

  const who = document.createElement('input');
  who.value = t.who || '';
  who.placeholder = '（なまえ なし）';
  who.addEventListener('focus', () => holdSheet(true));
  who.addEventListener('blur', () => {
    holdSheet(false);
    edit('なまえをかえる', () => { t.who = who.value; dirty(); });
    onChange();
  });
  who.addEventListener('input', () => { t.who = who.value; dirty(); onChange(); });
  box.appendChild(field('だれが', who));

  const ta = document.createElement('textarea');
  ta.value = t.text || '';
  ta.rows = 5;
  ta.placeholder = 'ここに セリフを 書く';
  ta.style.cssText = 'flex:1;min-width:0;font-size:.85rem;line-height:1.6;padding:.4rem';
  /* 打って いる あいだは 設定を 作り直さない。
     作り直すと この わく じたいが 作りなおされて、
     字を 打つ ところが 飛んだり 1文字ずつ 消えたり する。 */
  ta.addEventListener('focus', () => holdSheet(true));
  ta.addEventListener('blur', () => {
    holdSheet(false);
    edit('セリフをかえる', () => { t.text = ta.value; dirty(); });
    onChange();
  });
  /* 打つ たびに 画面へ うつす（作り直しは 上で 止めて ある） */
  ta.addEventListener('input', () => { t.text = ta.value; dirty(); onChange(); });
  box.appendChild(field('セリフ', ta));

  box.appendChild(slider('出る はやさ', () => t.cps || 20,
    v => { t.cps = v; dirty(); }, 4, 60, 1,
    v => Math.round(v) + '文字/秒'));

  /* 読みおわる ための 間。ここが 短いと、出おわった とたん
     つぎに 切りかわって しまって 読めない。 */
  box.appendChild(slider('よいん（読む 間）', () => (t.hold == null ? 1.2 : t.hold),
    v => { t.hold = v; }, 0, 5, 0.1,
    v => v < 0.05 ? 'なし' : v.toFixed(1) + '秒'));
  box.appendChild(btnRow(
    button('📏 文の 長さに 合わせる', () => {
      const v = niceHold(l);
      edit('よいん', () => { t.hold = v; });
      notify('よいんを ' + v.toFixed(1) + '秒に しました');
      onChange();
      if(closeFn) closeFn();
    })
  ));

  const tn = document.createElement('div');
  tn.className = 'empty';
  tn.style.textAlign = 'left';
  const dur = () => (talkEnd(l) - talkStart(l)).toFixed(1);
  tn.textContent = 'はじまりは この レイヤーの「出す ところ」の あたま。' + NL
    + '出おわるまで およそ ' + dur() + '秒、'
    + 'そのあと よいんが ' + (t.hold == null ? 1.2 : t.hold).toFixed(1) + '秒。' + NL
    + '（' + talkStart(l).toFixed(1) + '秒 〜 ' + talkOut(l).toFixed(1) + '秒）';
  box.appendChild(tn);

  /* ---- 見た目：帯 か 吹き出し か ---- */
  {
    const isB = t.shape === 'bubble';
    const bBand = button((isB ? '⬜' : '✅') + ' 下の 帯', () => {
      edit('帯に する', () => { t.shape = 'band'; dirty(); });
      onChange();
    });
    const bBub = button((isB ? '✅' : '⬜') + ' 💬 吹き出し', () => {
      edit('吹き出しに する', () => {
        t.shape = 'bubble';
        if(t.bx == null){ t.bx = 0.5; t.by = 0.28; t.bw = 0.62; t.tx = 0.5; t.ty = 0.52; }
        if(!t.bKind) t.bKind = 'round';
        if(!t.bFill) t.bFill = '#FFFFFF';
        if(!t.bInk) t.bInk = '#1E1C14';
        dirty();
      });
      onChange();
    });
    bBand.classList.toggle('on', !isB);
    bBub.classList.toggle('on', isB);
    box.appendChild(btnRow(bBand, bBub));
  }

  box.appendChild(slider('文字の 大きさ', () => t.size,
    v => { t.size = Math.round(v); dirty(); }, 16, Math.round(S.proj.h / 10), 1,
    v => Math.round(v) + 'px'));
  /* セリフの 書たい */
  box.appendChild(fontField('書たい', [['', '端末の ふつうの 字'], ...allFonts().map(f => [f.key, f.label])],
    () => t.font || '', async k => {
      if(k) await fontReady(k);
      edit('セリフの 書たい', () => { t.font = k || null; });
      dirty();
      onChange();
    }));

  if(t.shape === 'bubble'){
    /* ---- 💬 吹き出し ---- */
    const ksel = document.createElement('select');
    [['round', 'ふつう（まる）'], ['shout', 'さけび（とげとげ）'], ['think', 'こころの 声（くも）']]
      .forEach(([v, lab]) => {
        const op = document.createElement('option');
        op.value = v; op.textContent = lab;
        if((t.bKind || 'round') === v) op.selected = true;
        ksel.appendChild(op);
      });
    ksel.addEventListener('change', () => {
      edit('吹き出しの 形', () => { t.bKind = ksel.value; dirty(); });
      onChange();
    });
    box.appendChild(field('かたち', ksel));

    const pct = v => Math.round(v * 100) + '%';
    box.appendChild(slider('吹き出し よこ', () => t.bx, v => { t.bx = v; dirty(); }, 0, 1, 0.01, pct));
    box.appendChild(slider('吹き出し たて', () => t.by, v => { t.by = v; dirty(); }, 0, 1, 0.01, pct));
    box.appendChild(slider('いちばん 広い はば', () => t.bw, v => { t.bw = v; dirty(); }, 0.2, 0.95, 0.01, pct));
    box.appendChild(slider('しっぽの さき よこ', () => t.tx, v => { t.tx = v; dirty(); }, -0.1, 1.1, 0.01, pct));
    box.appendChild(slider('しっぽの さき たて', () => t.ty, v => { t.ty = v; dirty(); }, -0.1, 1.1, 0.01, pct));
    box.appendChild(colorPick('吹き出しの 中', () => t.bFill || '#FFFFFF',
      v => { t.bFill = v; dirty(); }));
    box.appendChild(colorPick('線と 字', () => t.bInk || '#1E1C14',
      v => { t.bInk = v; dirty(); }));

    const bnote = document.createElement('div');
    bnote.className = 'empty';
    bnote.style.textAlign = 'left';
    bnote.textContent = 'しっぽの さきを しゃべって いる 人の 口もとに 合わせてね。' + NL
      + '大きさは 文の 長さで きまります（出とちゅうで ふくらまない）。' + NL
      + 'はばを せまく すると 行が かわって たてに 長く なります。';
    box.appendChild(bnote);
  } else {

  box.appendChild(slider('帯の たかさ', () => t.hRatio,
    v => { t.hRatio = v; dirty(); }, 0.12, 0.6, 0.01,
    v => Math.round(v * 100) + '%'));
  box.appendChild(colorPick('帯の 色', () => t.bg || '#1E1C14',
    v => { t.bg = v; dirty(); }));
  box.appendChild(colorPick('文字の 色', () => t.fg || '#FFFEF7',
    v => { t.fg = v; dirty(); }));
  box.appendChild(slider('帯の 不透明度', () => t.bgAlpha == null ? 0.82 : t.bgAlpha,
    v => { t.bgAlpha = v; dirty(); }, 0, 1, 0.01,
    v => Math.round(v * 100) + '%'));
  box.appendChild(btnRow(
    button(t.box ? '✅ 帯を 出す' : '⬜ 帯を 出す', () => {
      edit('帯', () => { t.box = !t.box; dirty(); });
      onChange(); if(closeFn) closeFn();
    })
  ));
  }   // 帯 の ときだけ

  /* ---- ぽぽぽ ---- */
  box.appendChild(heading('🔈 ポップ音'));
  box.appendChild(btnRow(
    button(t.blip ? '✅ 文字が 出る たびに 鳴らす' : '⬜ 文字が 出る たびに 鳴らす', () => {
      edit('ぽぽぽ', () => { t.blip = !t.blip; });
      onChange(); if(closeFn) closeFn();
    })
  ));
  box.appendChild(slider('何文字ごとに', () => t.blipEvery || 2,
    v => { t.blipEvery = Math.round(v); }, 1, 6, 1,
    v => Math.round(v) + '文字ごと'));
  /* 音の 高さ。低いと おじさん、高いと 子ども っぽく なる。 */
  box.appendChild(slider('音の 高さ', () => t.blipHz || 880,
    v => { t.blipHz = Math.round(v); }, 240, 1800, 20,
    v => Math.round(v) + 'Hz'
       + (v < 450 ? '（ひくい）' : v > 1200 ? '（たかい）' : '')));
  box.appendChild(btnRow(
    button('🔈 ためしに 鳴らす', () => playBlip(0.3, t.blipHz || 880))
  ));
  const bn = document.createElement('div');
  bn.className = 'empty';
  bn.style.textAlign = 'left';
  bn.textContent = 'さいせい中に 鳴ります。書き出す 動画にも 入ります' + NL
    + '（こえが あれば こえに まぜます）。';
  box.appendChild(bn);

  /* ---- かさなりの 見はり ----
     セリフ枠が 時間で かさなると、帯が 2まい 重なって
     そこだけ 暗く なる（1コマ だけ 光って 見える ＝ ちらつき）。 */
  const ov = overlapping(S.proj, l);
  if(ov.length){
    const w = document.createElement('div');
    w.className = 'empty';
    w.style.textAlign = 'left';
    w.textContent = '⚠ ほかの セリフと 時間が かさなって います（'
      + ov.length + 'つ）。' + NL
      + 'かさなると 帯が 2まい 重なって、そこだけ 暗く' + NL
      + 'ちらついて 見えます。';
    box.appendChild(w);
    box.appendChild(btnRow(
      button('🔧 かさなりを なおす', () => {
        const r = { n: 0 };
        edit('かさなりを なおす', () => { r.n = fixOverlaps(S.proj); });
        notify(r.n ? r.n + 'つ ずらしました' : 'ならべ直しました');
        onChange();
        if(closeFn) closeFn();
      })
    ));
  }

  /* ---- つぎの セリフ ---- */
  box.appendChild(heading('➡ つぎの セリフ'));
  box.appendChild(btnRow(
    button('➡ つぎの セリフを 足す', () => {
      beginEdit('つぎの セリフ');
      addNextTalk(l);
      commitEdit();
      onChange();
      openLayer();          // そのまま 文を 書ける ように
    })
  ));
  const nn = document.createElement('div');
  nn.className = 'empty';
  nn.style.textAlign = 'left';
  nn.textContent = 'いまの セリフが 読みおわった（よいんの あと）から はじまる' + NL
    + 'セリフ枠を もう1つ つくります（見た目は そのまま 引きつぎ）。' + NL
    + 'いまの セリフは その ところで おわる ように なるので、' + NL
    + '2つが かさなって 出る ことは ありません。' + NL
    + 'タイミングは タイムラインの「出す ところ」で ずらせます。';
  box.appendChild(nn);

  /* ---- 口パク ---- */
  box.appendChild(heading('👄 口パク'));
  const cands = S.proj.layers.filter(x => x.frames && x.frames.length >= 2);
  if(!cands.length){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '口の コマ（とじ・あけ）を 2まい いじょう 持った' + NL
      + 'レイヤーが いります。「まとめる」で パラパラに してね。';
    box.appendChild(e);
  } else {
    const sel = document.createElement('select');
    const none = document.createElement('option');
    none.value = ''; none.textContent = '（えらぶ）';
    sel.appendChild(none);
    cands.forEach(x => {
      const o = document.createElement('option');
      o.value = x.id; o.textContent = x.name + '（' + x.frames.length + 'コマ）';
      if(t.mouth === x.id) o.selected = true;
      sel.appendChild(o);
    });
    box.appendChild(field('だれの 口', sel));

    /* えらんだ 口の レイヤーの、どの コマが とじ口／あけ口 か。
       「表情」の 口パクと 同じ ところに しまう ので、
       どちらの 画面で きめても 同じ ように 効く。 */
    const mouthBox = document.createElement('div');
    box.appendChild(mouthBox);
    const frameOpts = (target, cur, withAuto) => {
      const s2 = document.createElement('select');
      if(withAuto){
        const o = document.createElement('option');
        o.value = ''; o.textContent = 'おまかせ（のこりの コマ ぜんぶ）';
        if(cur == null) o.selected = true;
        s2.appendChild(o);
      }
      target.frames.forEach((fid, i) => {
        const o = document.createElement('option');
        const a = S.proj.assets[fid];
        o.value = i;
        o.textContent = (i + 1) + 'コマめ' + (a && a.name ? '（' + a.name + '）' : '');
        if(i === cur) o.selected = true;
        s2.appendChild(o);
      });
      return s2;
    };
    const drawMouth = () => {
      mouthBox.textContent = '';
      const target = S.proj.layers.find(x => x.id === t.mouth);
      if(!target) return;
      target.talk = target.talk || { rate: 8, len: 2, closed: 0, open: null };
      if(target.talk.open === undefined) target.talk.open = null;

      const a = frameOpts(target, target.talk.closed, false);
      a.addEventListener('change', () => { target.talk.closed = +a.value; });
      mouthBox.appendChild(field('とじた口の絵', a));

      const b = frameOpts(target, target.talk.open, true);
      b.addEventListener('change', () => {
        target.talk.open = b.value === '' ? null : +b.value;
      });
      mouthBox.appendChild(field('あけた口の絵', b));
    };
    sel.addEventListener('change', () => { t.mouth = sel.value || null; drawMouth(); });
    drawMouth();

    box.appendChild(btnRow(
      button('👄 セリフに 合わせて 口を 動かす', () => {
        const target = S.proj.layers.find(x => x.id === t.mouth);
        if(!target) return notify('口の レイヤーを えらんでね');
        const r = { n: 0 };
        edit('口パクを つける', () => { r.n = talkMouthKeys(l, target, setPin); });
        notify(r.n ? r.n + 'か所に キーフレームを うちました' : 'つけられませんでした');
        onChange();
      })
    ));
    const mn = document.createElement('div');
    mn.className = 'empty';
    mn.style.textAlign = 'left';
    mn.textContent = '「ぽ」と 同じ ところで 口が 開きます。' + NL
      + 'さいごは かならず「とじた口の絵」に もどします。' + NL
      + 'やり直す ときは、その レイヤーの コマの キーフレームを 消してね。';
    box.appendChild(mn);
  }
}

function ballRow(box, l){
  /* box は 中で いれかえる ので let あつかいに する */
  if(isPano(l)) return;
  /* フォルダは 中身を 1まいに まとめて から まく（中身が 材料）。
     ふつうの レイヤーは その 絵が 材料。 */
  if(!isFolder(l) && !(l.frames && l.frames.length)) return;
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🔮 球に 貼る'));

  const help = document.createElement('div');
  help.className = 'empty';
  help.style.textAlign = 'left';
  help.textContent = (isFolder(l) ? '中身を 1まいに まとめて から 玉に まきます。'
                                  : '絵を まるい 玉に まきます。') + NL
    + 'よこが ぐるり1しゅう、たてが 上から下 です。' + NL
    + '世界地図を まくと 地球ぎ に なります。';
  box.appendChild(help);

  box.appendChild(field('球に はる', (() => {
    const b = document.createElement('button');
    const show = () => {
      b.textContent = ballOn(l) ? '🔮 はって いる' : '□ はって いない';
      b.classList.toggle('on', ballOn(l));
    };
    show();
    b.style.flex = '1';
    b.addEventListener('click', () => {
      edit(ballOn(l) ? '球を やめる' : '球に はる', () => {
        if(ballOn(l)) l.ball.on = false;
        else l.ball = Object.assign(ballDefaults(), l.ball || {}, { on: true });
        l._blKey = null;
      });
      show();
      detail.hidden = !ballOn(l);
      onChange();
    });
    return b;
  })()));

  /* 中みの つまみは 出しっぱなしに して、はって いない ときだけ かくす。
     シートを 開きなおさずに すむ ので、さわり心地が とぎれない。 */
  const detail = document.createElement('div');
  detail.hidden = !ballOn(l);
  box.appendChild(detail);
  const box0 = box;
  box = detail;

  const deg = v => Math.round(v) + '°';
  box.appendChild(animSlider('玉を まわす', l, 'ballY', -720, 720, 1, deg));
  box.appendChild(animSlider('玉を たおす', l, 'ballP', -89, 89, 1, deg));

  /* はって いない ときも つまみは 作る ので、入れ物が 無い ことが ある */
  const B = () => (l.ball = l.ball || Object.assign(ballDefaults(), { on: false }));
  /* 大きさ。1.0 で「絵の みじかい ほうに ぴったり」。
     1.0 より 上に すると わくから はみ出て、画面ぜんたいが 玉に なる。 */
  box.appendChild(slider('玉の 大きさ', () => B().size == null ? 1 : B().size,
    v => { B().size = v; l._blKey = null; }, 0.2, 1.8, 0.05,
    v => v < 0.45 ? 'ちいさめ（' + Math.round(v * 100) + '%）'
       : v > 1.25 ? 'ぜんめん（' + Math.round(v * 100) + '%）'
       : Math.round(v * 100) + '%'));

  /* 貼る 絵の 大きさ。1.0 で 玉 1しゅうに ちょうど 1まい。
     小さく すると まん前に 1まいだけ 小さく のる（シール）。
     大きく すると 絵の 一部だけが 大うつしに なる。 */
  box.appendChild(slider('貼る 絵の 大きさ', () => B().art == null ? 1 : B().art,
    v => { B().art = v; l._blKey = null; l._blSpKey = null; }, 0.2, 4, 0.05,
    v => Math.abs(v - 1) < 0.03 ? 'ちょうど 1しゅう'
       : v < 1 ? 'シール（' + Math.round(v * 100) + '%）'
       : '大うつし（' + Math.round(v * 100) + '%）'));

  box.appendChild(slider('まるみの かげ', () => B().shade == null ? 0.35 : B().shade,
    v => { B().shade = v; l._blKey = null; }, 0, 0.8, 0.01,
    v => v < 0.02 ? 'なし' : Math.round(v * 100) + '%'));
  box.appendChild(slider('あみの こまかさ', () => B().cols || 32,
    v => { B().cols = Math.round(v); B().rows = Math.round(v / 2); l._blKey = null; },
    16, 72, 4, v => Math.round(v) + 'こま'));

  box.appendChild(field('うごきを つける', btnRow(
    button('🔄 ぐるっと1しゅう', () => {
      edit('玉を まわす', () => ballSpinKeys(l, S.proj.duration, 1, false));
      notify('さいしょから おわりまでで 1しゅう します');
      onChange();
    }),
    button('↩ ぎゃくまわり', () => {
      edit('玉を まわす', () => ballSpinKeys(l, S.proj.duration, 1, true));
      notify('ぎゃく に まわります');
      onChange();
    })
  )));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = (isFolder(l)
      ? '玉は 中身が おさまる しかくの 中に ぴったり 入る 円に なります。'
      : '玉は 絵の 中に ぴったり 入る 円に なります。') + NL
    + '「貼る 絵の 大きさ」を 小さく すると、まん前に 1まいだけ' + NL
    + 'シールの ように のります（のこりは 貼りません）。' + NL
    + '大きく すると 絵の 一部だけが 大うつしに なります。' + NL
    + 'つなぎ目を きれいに するには、絵の 左はしと 右はしを' + NL
    + 'つながる ように 描いて ください。' + NL
    + 'あみを こまかく するほど なめらかですが 重くなります。' + NL
    + '（1コマ 作るのに 24こま＝3ms、40こま＝9ms、60こま＝19ms）';
  box.appendChild(note);
  box = box0;
}


function panoRow(box, l){
  if(!isPano(l)) return;
  const NL = String.fromCharCode(10);
  box.appendChild(heading('360°パノラマ'));

  const help = document.createElement('div');
  help.className = 'empty';
  help.style.textAlign = 'left';
  help.textContent = '「ぐるり 360°」で 作った 絵です。' + NL
    + 'むきを かえると、その場で 見まわした 絵に なります。' + NL
    + '下の ボタンを おすと キーフレームが うたれて、動画に なります。';
  box.appendChild(help);

  const deg = v => Math.round(v) + '°';
  box.appendChild(animSlider('よこ回転', l, 'panY', -720, 720, 1, deg));
  box.appendChild(animSlider('たて回転', l, 'panP', -PITCH_MAX, PITCH_MAX, 1, deg));
  box.appendChild(animSlider('ズーム',   l, 'panZ', 25, 130, 1,
    v => v <= 40 ? 'よる（' + Math.round(v) + '°）'
       : v >= 110 ? 'ひろい（' + Math.round(v) + '°）'
       : Math.round(v) + '°'));

  const spin = (label, fn, msg) => button(label, () => {
    edit(label, fn);
    notify(msg);
    onChange();
  });

  box.appendChild(field('うごきを つける', btnRow(
    spin('🔄 ぐるっと1しゅう', () => spinKeys(l, S.proj.duration, 1, false),
      'さいしょから おわりまでで 1しゅう します'),
    spin('👀 見わたす', () => sweepKeys(l, S.proj.duration, 60),
      'ゆっくり 左右に 見わたします')
  )));
  box.appendChild(btnRow(
    spin('🔄 ゆっくり 2しゅう', () => spinKeys(l, S.proj.duration, 2, false),
      '2しゅう します'),
    spin('↩ ぎゃくまわり', () => spinKeys(l, S.proj.duration, 1, true),
      'ぎゃく に まわります'),
    button('むきを もどす', () => {
      edit('ぐるりを もどす', () => {
        const d = panoDefaults();
        Object.assign(l, d);
        ['panY','panP','panZ'].forEach(ch => { if(l.tracks) delete l.tracks[ch]; });
      });
      notify('まっすぐ 前を 見ます');
      onChange();
    })
  ));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'キーフレームを うった あとは、タイムラインで 速さを 直せます。' + NL
    + 'ほかの レイヤーは この 上に かさなるので、' + NL
    + 'キャラクターを おいて いっしょに 動かせます。';
  box.appendChild(note);
}

/* ---------- 見た目（塗り・ぼかし・境界線） ----------
   ふつうのレイヤーでも フォルダでも 同じものが使える。
   フォルダは 中身を1まいにまとめてから かかるので、
   中に何まい入っていても ふちは 外側にだけ出る。 */
export function buildLook(box, l, opts){
  const NL = String.fromCharCode(10);
  const closeLook = opts && opts.close;
  const pct = v => Math.round(v * 100) + '%';
  box.appendChild(heading('スタイル'));

  // 塗り（色と強さ）
  box.appendChild(colorPick('塗りの色',
    () => (l.tint && l.tint.color) || '#F2A0B8',
    v => { l.tint = l.tint || { color:'#F2A0B8', amount:0 }; l.tint.color = v; }));
  box.appendChild(animSlider('塗りの強さ', l, 'tint', 0, 1, 0.01, pct));

  box.appendChild(animSlider('ぼかし', l, 'blur', 0, 40, 0.5,
    v => v < 0.05 ? 'なし' : v.toFixed(1)));

  /* 境界線。太さは キャンバスの大きさに対して一定なので、
     レイヤーを 大きくしても 細くならない。 */
  box.appendChild(colorPick('ふちの色',
    () => (l.stroke && l.stroke.color) || '#FFFEF7',
    v => { l.stroke = l.stroke || { color:'#FFFEF7', width:0 }; l.stroke.color = v; }));
  box.appendChild(animSlider('境界線', l, 'stroke', 0, 40, 0.5,
    v => v < 0.4 ? 'なし' : Math.round(v) + 'px'));

  /* ---- ✂ マスク ----
     クリップは「べつの レイヤーの 形」で ぬく。
     マスクは「自分に かいた 形」で ぬく。抜き型の 絵を
     用意しなくて いい ぶん、その場で さっと できる。
     何まいでも かけられる（たす／ぬく）。形には キーフレームも うてる。 */
  box.appendChild(heading('✂ マスク（形で 切りぬく）'));
  const ms = masksOf(l);
  const mnote = document.createElement('div');
  mnote.className = 'empty';
  mnote.style.textAlign = 'left';
  mnote.textContent = ms.length
    ? (ms.length + 'まい かかって います。' + NL
       + (isFolder(l)
          ? 'フォルダの マスクは 画面に すわった まま です。'
          : 'マスクは 絵に くっついて いるので、動かしても ついて まわります。'))
    : ('絵の 上を 指で ぐるっと かこむと、その 中だけ 出ます。' + NL
       + 'かこんだ 形は ' + (isFolder(l) ? '画面に すわります。' : '絵に くっつきます。') + NL
       + '何まいでも 足せます（たす／ぬく）。');
  box.appendChild(mnote);

  box.appendChild(btnRow(
    button('✂ 形を かこむ（たす）', () => {
      if(closeLook) closeLook();
      onMask(l, { mode: 'add' });
    }),
    button('✂ ぬく 形を かこむ', () => {
      if(closeLook) closeLook();
      onMask(l, { mode: 'sub' });
    })
  ));

  ms.forEach((m, mi) => {
    const wrap = document.createElement('div');
    wrap.className = 'empty';
    wrap.style.textAlign = 'left';
    wrap.textContent = (mi + 1) + 'まいめ … ' + (m.mode === 'sub' ? 'ぬく' : 'たす')
      + (m.invert ? '（うら返し）' : '')
      + '・点 ' + (m.pts ? m.pts.length : 0) + 'コ';
    box.appendChild(wrap);

    box.appendChild(btnRow(
      button(m.mode === 'sub' ? '➖ ぬく' : '➕ たす', () => {
        edit('マスクの きき方', () => {
          const list = toMasks(l);
          list[mi].mode = list[mi].mode === 'sub' ? 'add' : 'sub';
          l._maskKey = null;
        });
        onChange();
        if(closeLook) closeLook();
        openLayer();
      }),
      button(m.invert ? '✅ うら返す' : '⬜ うら返す', () => {
        edit('マスクを うら返す', () => {
          const list = toMasks(l);
          list[mi].invert = !list[mi].invert;
          l._maskKey = null;
        });
        onChange();
        if(closeLook) closeLook();
        openLayer();
      }),
      button('🗑 削除', () => {
        edit('マスクを 削除', () => {
          const list = toMasks(l);
          list.splice(mi, 1);
          clearMaskKeys(l, mi);
          l._maskKey = null;
        });
        notify('マスクを けしました');
        onChange();
        if(closeLook) closeLook();
        openLayer();
      })
    ));

    box.appendChild(slider('ふちを ぼかす',
      () => (m.feather || 0),
      v => { const list = toMasks(l); list[mi].feather = v; l._maskKey = null; },
      0, 80, 1, v => v < 0.5 ? 'くっきり' : Math.round(v) + 'px'));

    box.appendChild(btnRow(
      button('✂ かこみ直す', () => {
        if(closeLook) closeLook();
        onMask(l, { mode: m.mode, at: mi });
      }),
      button('◆ いまの 形に キーフレームを うつ', () => {
        edit('マスクに キーフレーム', () => {
          const list = toMasks(l);
          const now = (valuesAt(l, S.time).maskPts || [])[mi] || list[mi].pts;
          setMaskKeys(l, mi, S.time, now, setPin);
        });
        notify('この 時こくの 形を おぼえました');
        onChange();
      })
    ));

    if(maskAnimated(l)){
      box.appendChild(btnRow(
        button('🗑 この マスクの キーフレームを 削除', () => {
          edit('マスクの キーフレームを 削除', () => { clearMaskKeys(l, mi); l._maskKey = null; });
          notify('形が 止まりました');
          onChange();
          if(closeLook) closeLook();
          openLayer();
        })
      ));
    }
  });

  if(ms.length){
    const mk = document.createElement('div');
    mk.className = 'empty';
    mk.style.textAlign = 'left';
    mk.textContent = '形を 動かすには … 時間を すすめて「◆ いまの 形に キーフレームを うつ」、' + NL
      + 'そのあと べつの 時こくで「✂ かこみ直す」。' + NL
      + '点の 数は こちらで そろえるので、かこみ方は 気に しなくて いいです。';
    box.appendChild(mk);
  }

  /* ---- ✨ ひかり（グロー）と 🌑 かげ ----
     どちらも 絵の 形を ぼかして 色を ぬって 下に 敷く だけ。
     境界線の やわらかい ばん。 */
  box.appendChild(heading('✨ グロー'));
  box.appendChild(colorPick('ひかりの色',
    () => (l.glow && l.glow.color) || '#FFF2A8',
    v => { l.glow = l.glow || { color:'#FFF2A8', amount:0, size:24 }; l.glow.color = v; }));
  box.appendChild(animSlider('ひかりの つよさ', l, 'glowAmt', 0, 1, 0.02,
    v => v < 0.02 ? 'なし' : pct(v)));
  box.appendChild(slider('ひかりの 大きさ',
    () => (l.glow && l.glow.size != null) ? l.glow.size : 24,
    v => { l.glow = l.glow || { color:'#FFF2A8', amount:0, size:24 }; l.glow.size = v; },
    2, 120, 1, v => Math.round(v) + 'px'));

  box.appendChild(heading('🌑 ドロップシャドウ'));
  box.appendChild(colorPick('かげの色',
    () => (l.shadow && l.shadow.color) || '#1E1C14',
    v => { l.shadow = l.shadow || { color:'#1E1C14', amount:0, x:14, y:18, blur:12 }; l.shadow.color = v; }));
  box.appendChild(animSlider('かげの こさ', l, 'shadowAmt', 0, 1, 0.02,
    v => v < 0.02 ? 'なし' : pct(v)));
  const shd = (key, label, min, max) => slider(label,
    () => (l.shadow && l.shadow[key] != null) ? l.shadow[key]
        : (key === 'x' ? 14 : key === 'y' ? 18 : 12),
    v => { l.shadow = l.shadow || { color:'#1E1C14', amount:0, x:14, y:18, blur:12 }; l.shadow[key] = v; },
    min, max, 1, v => Math.round(v) + 'px');
  box.appendChild(shd('x', 'よこに ずらす', -120, 120));
  box.appendChild(shd('y', 'たてに ずらす', -120, 120));
  box.appendChild(shd('blur', 'かげの ぼかし', 0, 80));
  box.appendChild(slider('かげを なめらかに',
    () => (l.shadow && l.shadow.soft != null) ? l.shadow.soft : 6,
    v => { l.shadow = l.shadow || { color:'#1E1C14', amount:0, x:14, y:18, blur:12 };
           l.shadow.soft = v; },
    0, 30, 1, v => v < 0.5 ? '絵の まま' : Math.round(v) + 'px'));
  const sfn = document.createElement('div');
  sfn.className = 'empty';
  sfn.style.textAlign = 'left';
  sfn.textContent = 'かげは 絵の 形を そのまま つかう ので、' + NL
    + '筆の ガサガサした ふちが そのまま 出ます。' + NL
    + 'ここを 上げると、かげに する 形だけ なだらかに して' + NL
    + 'すっきりした かげに なります（絵は そのまま）。';
  box.appendChild(sfn);

  /* ---- 🎨 色の 調整 ---- */
  box.appendChild(heading('🎨 色の 調整'));
  const adj = (ch, label, min, max, step, fmt, def) => animSlider(label, l, ch, min, max, step, fmt);
  box.appendChild(adj('bright',   'あかるさ',   0.2, 2, 0.01, pct));
  box.appendChild(adj('contrast', 'くっきり',   0.2, 2, 0.01, pct));
  box.appendChild(adj('sat',      'あざやかさ', 0,   2, 0.01, pct));
  box.appendChild(adj('hue',      '色あい',  -180, 180, 1, v => v === 0 ? 'そのまま' : Math.round(v) + '°'));

  const adjRow = document.createElement('div');
  adjRow.className = 'rowbtns';
  adjRow.style.flexWrap = 'wrap';
  [['もとに もどす', { bright:1, contrast:1, sat:1, hue:0 }],
   ['ゆうがた',      { bright:1.02, contrast:1.05, sat:1.15, hue:-14 }],
   ['よる',          { bright:0.62, contrast:1.12, sat:0.7,  hue:18 }],
   ['セピア',        { bright:1.05, contrast:0.95, sat:0.35, hue:-24 }],
   ['あせた 色',     { bright:1.08, contrast:0.85, sat:0.55, hue:0 }]
  ].forEach(([label, set]) => {
    const b = button(label, () => {
      edit('色の 調整', () => {
        Object.keys(set).forEach(k2 => {
          l[k2] = set[k2];
          if(hasPins(l)) setPin(l, k2, S.time, set[k2], 'smooth');
        });
      });
      onChange();
    });
    b.style.flex = '0 0 30%';
    adjRow.appendChild(b);
  });
  box.appendChild(field('プリセット', adjRow));

  lensRow(box, l);
  buildHand(box, l);

  if(opts && opts.flip){
    // 反転
    const flipRow = document.createElement('div');
    flipRow.className = 'rowbtns';
    [['flipX','⇄ 左右'], ['flipY','⇅ 上下']].forEach(([ch, label]) => {
      const b = document.createElement('button');
      const on = () => !!channelValue(l, ch, S.time);
      b.textContent = label;
      b.classList.toggle('on', on());
      b.addEventListener('click', () => {
        const next = !on();
        edit(label + 'に反転', () => {
          l[ch] = next;
          if(hasPins(l)) setPin(l, ch, S.time, next, 'hold');
        });
        onChange();
      });
      b.style.flex = '1';
      flipRow.appendChild(b);
    });
    box.appendChild(field('反転', flipRow));
  }
}


/* ---------- 親子付け（親につける）専用のページ ----------
   したいことが 1つしか無い画面にする。
   ☑ をつけていれば まとめて、つけていなければ いま選んでいる1まいを つける。 */
let openParent = () => {};
export function setParentOpener(fn){ openParent = fn; }

export function buildParentSheet(box, closeFn){
  const NL = String.fromCharCode(10);
  const picked = S.pick
    .map(id => S.proj.layers.find(l => l.id === id))
    .filter(Boolean);
  const cur = selected();
  const kids = picked.length ? picked : (cur ? [cur] : []);

  if(!kids.length){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = 'まず 子にしたいレイヤーを えらんでね。' + NL
      + '・1まいだけなら レイヤーの名前を おす' + NL
      + '・いくつも まとめてなら ☐ を おして ☑ にする';
    box.appendChild(e);
    return;
  }

  /* だれを 子にするか */
  const who = document.createElement('div');
  who.className = 'empty';
  who.style.textAlign = 'left';
  who.textContent = (picked.length ? '☑ でえらんだ ' + kids.length + 'まい' : 'えらんでいる 1まい')
    + '：' + kids.map(k => k.name).join('、');
  box.appendChild(who);

  const hint = document.createElement('div');
  hint.className = 'empty';
  hint.style.textAlign = 'left';
  hint.textContent = '親を動かすと 子も ついていきます。' + NL
    + '親をパペットピンで曲げても ついていきます。';
  box.appendChild(hint);

  /* だれに つけるか */
  const sel = document.createElement('select');
  const none = document.createElement('option');
  none.value = ''; none.textContent = '（どこにも つけない）';
  sel.appendChild(none);

  const now = kids[0].parent || '';
  S.proj.layers.forEach(o => {
    if(kids.some(k => k.id === o.id)) return;
    if(kids.some(k => isDescendant(S.proj, o.id, k.id))) return;
    const op = document.createElement('option');
    op.value = o.id;
    op.textContent = (isFolder(o) ? '📁 ' : '') + o.name;
    if(o.id === now && kids.every(k => k.parent === now)) op.selected = true;
    sel.appendChild(op);
  });
  box.appendChild(field('親にする', sel));

  box.appendChild(btnRow(
    button('🔗 くっつける', () => {
      if(!sel.value) return notify('親にする レイヤーを えらんでね');
      const oya = S.proj.layers.find(x => x.id === sel.value);
      const r = { n: 0 };
      edit('親子付けに する', () => {
        r.n = attachMany(S.proj, kids.map(k => k.id), oya.id, S.time);
      });
      S.pick = [];
      notify(r.n ? r.n + 'まいを「' + oya.name + '」に つけました'
                 : 'つけられませんでした（親子が わになります）');
      onChange();
      if(closeFn) closeFn();
    }),
    button('はなす', () => {
      const r = { n: 0 };
      edit('親子付けを はなす', () => {
        r.n = attachMany(S.proj, kids.map(k => k.id), null, S.time);
      });
      S.pick = [];
      notify(r.n + 'まいを はなしました');
      onChange();
      if(closeFn) closeFn();
    })
  ));

  /* いま ぶら下がっているもの */
  if(cur){
    const mine = S.proj.layers.filter(x => x.parent === cur.id);
    if(mine.length){
      box.appendChild(heading('「' + cur.name + '」についているもの'));
      const list = document.createElement('div');
      list.className = 'empty';
      list.style.textAlign = 'left';
      list.textContent = mine.map(x => '・' + x.name).join(NL);
      box.appendChild(list);
    }
  }
}


/* ---------- どうが ぜんたいの 設定 ----------
   1まいごとではなく 作品ぜんたいのこと（長さ・背景）を ここにまとめる。 */
let onBgFile = async () => 0;
export function setBgPicker(fn){ onBgFile = fn; }

let onAudioFile = async () => 0;
export function setAudioPicker(fn){ onAudioFile = fn; }

let onBusy = () => {};
export function setBusy(fn){ onBusy = fn; }

let onPlay = () => {};
export function setPlayer(fn){ onPlay = fn; }

let onTrace = () => {};
export function setTracer(fn){ onTrace = fn; }

let onTrain = () => {};
export function setTrainer(fn){ onTrain = fn; }

let onCam = () => {};
export function setCamOpener(fn){ onCam = fn; }

/* えらんで いる レイヤーの 設定を ひらく（作った 直後に つかう） */
let openLayer = () => {};
export function setLayerOpener(fn){ openLayer = fn; }

/* ファイルから 読みこんだ 作品を 開く。main.js が 入れる */
let onOpenFile = () => {};
export function setFileOpener(fn){ onOpenFile = fn; }

let onMask = () => {};
export function setMasker(fn){ onMask = fn; }

let onAudioSync = () => {};
export function setAudioSync(fn){ onAudioSync = fn; }

export function buildDocSheet(box, closeFn){
  const NL = String.fromCharCode(10);

  /* 🔍 画面の パーツの 大きさ（この 端末だけ） */
  box.appendChild(heading('🔍 画面の 大きさ'));
  const zn = document.createElement('div');
  zn.className = 'empty';
  zn.style.textAlign = 'left';
  zn.textContent = 'パーツごとに 大きく／小さく できます。この 端末だけの 設定です（作品には 入りません）。';
  box.appendChild(zn);
  /* つまみだと 動かして いる あいだに 画面の 大きさが かわって 指が ずれる。
     おすだけの ボタンに する（小さく・ふつう・大きく と、5% ずつの －／＋） */
  UI_PARTS.forEach(([k, label]) => {
    const v = uiScale(k);
    const row = document.createElement('div');
    row.className = 'uirow';
    const nm = document.createElement('b');
    nm.textContent = label;
    const val = document.createElement('span');
    val.className = 'uival';
    val.textContent = Math.round(v * 100) + '%';
    const step = (d) => button(d < 0 ? '－' : '＋', () => { setUI(k, Math.round((uiScale(k) + d) * 100) / 100); onChange(); }, 'uistep');
    const pre = (t, z) => {
      const b = button(t, () => { setUI(k, z); onChange(); }, 'uipre');
      b.classList.toggle('on', Math.abs(v - z) < 0.001);
      return b;
    };
    row.append(nm, pre('小さく', 0.8), pre('ふつう', 1), pre('大きく', 1.2), step(-0.05), val, step(0.05));
    box.appendChild(row);
  });
  box.appendChild(btnRow(button('もとの 大きさに もどす', () => { resetUI(); onChange(); })));

  /* ★ お気に入りの 道具（左の 道具の いちばん 上に ならぶ） */
  box.appendChild(heading('★ お気に入りの 道具'));
  const fn = document.createElement('div');
  fn.className = 'empty';
  fn.style.textAlign = 'left';
  fn.textContent = 'おすと ★ が つき、左の 道具の いちばん 上に まとめて 出ます。'
    + String.fromCharCode(10) + '左の 道具を 長押し（右クリック）しても つけられます。';
  box.appendChild(fn);
  const fw = document.createElement('div');
  fw.className = 'rowbtns wrap';
  favAll().forEach(t => {
    const b = button((isFav(t.id) ? '★ ' : '') + t.textContent.trim(), () => { toggleFav(t.id); onChange(); });
    b.classList.toggle('on', isFav(t.id));
    fw.appendChild(b);
  });
  box.appendChild(fw);

  box.appendChild(heading('作品名'));
  const nameIn = document.createElement('input');
  nameIn.value = S.proj.name || 'むだい';
  nameIn.addEventListener('change', () => {
    edit('なまえをかえる', () => { S.proj.name = nameIn.value.trim() || 'むだい'; });
    onChange();
  });
  box.appendChild(field('名前', nameIn));
  const nnote = document.createElement('div');
  nnote.className = 'empty';
  nnote.style.textAlign = 'left';
  nnote.textContent = 'さいしょの画面の ならびに この名前で 出ます。'
    + NL + 'じどうで ほぞんされるので 「ほぞん」ボタンは いりません。';
  box.appendChild(nnote);

  /* ---- 画質 ----
     玉や 部屋は 三角を たくさん 貼る ので、つまみを 動かして いる
     あいだ だけ あらく すると 手ざわりが 軽く なる。
     書き出す ときは いつも きれい（ここは 作って いる あいだの 話）。 */
  box.appendChild(heading('プレビュー画質'));
  const qrow = document.createElement('div');
  qrow.className = 'rowbtns';
  const QS = [
    ['fine',  '✨ いつも きれい'],
    ['auto',  '🪄 さわる 間だけ かるく'],
    ['light', '🍃 いつも かるく']
  ];
  QS.forEach(([k, lb]) => {
    const b = button(lb, () => {
      edit('画質をかえる', () => { S.proj.quality = k; });
      onChange();
      if(closeFn) closeFn();
    });
    b.style.flex = '1';
    b.classList.toggle('on', (S.proj.quality || 'auto') === k);
    qrow.appendChild(b);
  });
  box.appendChild(qrow);
  box.appendChild((() => {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = 'さわって いる あいだ だけ かるく できます。' + NL
      + '玉・部屋の あみを あらく します。' + NL
    + 'つまみを はなすと すぐ きれいに 描き直します。' + NL
    + '書き出す 動画は いつも きれいです。' + NL
    + '（実測: 玉 1コマ 6.1ms → あらいと 1.6ms）';
    return n;
  })());

  /* ---- 枠の そと ----
     書き出す 動画は 枠の 中だけ。作って いる あいだだけの 話。 */
  /* ---------- 📌 カメラに 合わせない ----------
     レイヤーの「かたち」にも 🎥カメラ の 中にも 置いたが、
     さがす とき まず ⚙設定 を 見る と 言われた。
     ここにも ぜんぶ ならべて、1つの 画面で 切りかえられる ように する。
     さわって いる ものは どこも 同じ（l.noCam）。 */
  /* ---------- 作品を ファイルに 出す・読みこむ ----------
     いままで 作品は この 機かいの 中（ブラウザの ひきだし）だけに あった。
     ほかの 機かいに うつす ことも、だれかに 見せる ことも、
     こわれた ときに もどす ことも できなかった。 */
  box.appendChild(heading('保存と 読みこみ'));
  {
    box.appendChild((() => {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '作品を ファイルに して とっておけます。' + NL
      + 'べつの 機かいに うつす とき・とっておく ときに どうぞ。' + NL
      + '「かるい」ほうは 絵を 入れません。' + NL
      + 'どう くみ立てて あるかだけ の ファイルなので、' + NL
      + 'ようすが おかしい ときに 見せる のに ちょうど いい。';
    return n;
  })());

    const put = (obj, tail) => {
      const name = (S.proj.name || 'むだい').replace(/[\/:*?"<>|]/g, '_');
      const blob = new Blob([JSON.stringify(obj)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name + tail;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    };

    box.appendChild(btnRow(
      button('💾 まるごと 出す', () => {
        put({ kind: 'anime-kobo', ver: 1, proj: plain(S.proj) }, '.anime-kobo.json');
        notify('ファイルに しました');
      }),
      button('🪶 かるく 出す（絵ぬき）', () => {
        const p2 = plain(S.proj);
        /* 絵の 中みは 重い ので おとす。大きさと なまえ だけ のこす。 */
        if(p2.assets) for(const k in p2.assets){
          if(p2.assets[k]) p2.assets[k].src = '';
        }
        put({ kind: 'anime-kobo', ver: 1, light: true, proj: p2 }, '.karui.json');
        notify('くみ立てだけの ファイルに しました');
      })
    ));

    const fi = document.createElement('input');
    fi.type = 'file';
    fi.accept = '.json,application/json';
    fi.style.display = 'none';
    fi.addEventListener('change', async () => {
      const f = fi.files && fi.files[0];
      fi.value = '';
      if(!f) return;
      try{
        const o = JSON.parse(await f.text());
        const pj = (o && o.proj) ? o.proj : o;
        if(!pj || !Array.isArray(pj.layers)) throw new Error('中みが ちがいます');
        if(o && o.light) return notify('これは「かるい」ファイル です。絵が 入って いません');
        onOpenFile(pj);
      }catch(err){
        notify('読めませんでした（' + (err && err.message || '') + '）');
      }
    });
    box.appendChild(fi);
    box.appendChild(btnRow(
      button('📂 ファイルから 読みこむ', () => fi.click())
    ));
  }

  box.appendChild(heading('📌 カメラに 合わせない もの'));
  {
    box.appendChild((() => {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = 'おすたびに 🎥 と 📌 が 入れかわります。' + NL
      + '📌 に した ものは、カメラの ふれ・よせ・まわりこみを' + NL
      + 'ぜんぶ うけません（いつも 同じ ところに 出ます）。' + NL
      + 'セリフ枠・ロゴ・字まく むけ。';
    return n;
  })());

    const rows = [];
    const walk = (parent, depth) => {
      S.proj.layers.forEach(x => {
        if((x.parent || null) !== parent) return;
        if(isCam(x)) return;
        rows.push({ x, depth });
        if(isFolder(x)) walk(x.id, depth + 1);
      });
    };
    walk(null, 0);

    if(!rows.length){
      const e = document.createElement('div');
      e.className = 'empty';
      e.textContent = 'まだ 絵が ありません';
      box.appendChild(e);
    } else {
      rows.forEach(({ x, depth }) => {
        const b = document.createElement('button');
        const pad = depth ? '　'.repeat(depth) + '└ ' : '';
        const show = () => {
          /* なまえ だけ だと、どちらの 状態なのか 分からない と
             言われた。いま どう なって いるかを 字で 書く。 */
          b.textContent = pad + (isFolder(x) ? '📁 ' : '') + (x.name || 'レイヤー')
            + '　… ' + (x.noCam ? '📌 合わせない' : '🎥 合わせる');
          b.classList.toggle('on', !!x.noCam);
        };
        show();
        b.style.flex = '1';
        b.style.textAlign = 'left';
        b.addEventListener('click', () => {
          edit('カメラとの つながり', () => { x.noCam = !x.noCam; });
          show();
          notify(x.noCam ? (x.name || 'これ') + ' は カメラで 動かなく なりました'
                         : (x.name || 'これ') + ' は カメラに 合わせて 動きます');
          onChange();
        });
        box.appendChild(btnRow(b));
      });
    }
  }

  box.appendChild(heading('フレームの外'));
  const outOn = S.outside !== false;
  box.appendChild(btnRow(
    button(outOn ? '✅ 枠の そとも 見せる' : '⬜ 枠の そとも 見せる', () => {
      S.outside = !outOn;
      notify(outOn ? '枠の 中だけ 見せます' : '枠の そとも 見せます');
      onChange();
      if(closeFn) closeFn();
    })
  ));
  box.appendChild((() => {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '枠の そとに いる ものを うすく 出します。' + NL
      + '「画面の そとから 走って くる」「そとへ 出て いく」を' + NL
    + '作る とき、そとで どこに いるかが 見えます。' + NL
    + '書き出す 動画は いままでどおり 枠の 中だけ です。' + NL
    + '画面を つまんで 小さく すれば、そとが 広く 見えます。';
    return n;
  })());

  /* ---- 紙の 方眼 ---- */
  box.appendChild(heading('グリッド'));
  const dotOn = S.paperDots !== false;
  box.appendChild(btnRow(
    button(dotOn ? '✅ うすい 点を 出す' : '⬜ うすい 点を 出す', () => {
      S.paperDots = !dotOn;
      notify(dotOn ? '点を 消しました' : '点を 出しました');
      onChange();
      if(closeFn) closeFn();
    })
  ));
  box.appendChild((() => {
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '目やすの 点です。書き出す 動画には 入りません。' + NL
      + '大きく して 見て いると 目に つく ので、' + NL
    + 'じゃまな ときは ここで 消せます。';
    return n;
  })());

  /* ---- 動画の長さ ----
     3〜120秒を つまみ 1本に すると、1秒が 1ドットも 無くて
     ショート（10秒いか）を 作る ときに まったく 合わせられない。
     ボタンで 1秒ずつ・0.5秒ずつ 動かせる ように して、
     つまみは よく つかう 3〜60秒 に しぼる。 */
  box.appendChild(heading('動画の長さ'));

  const durVal = document.createElement('div');
  durVal.className = 'empty';
  durVal.style.textAlign = 'left';
  const setDur = (v) => {
    const n = Math.max(1, Math.min(300, Math.round(v * 2) / 2));
    edit('長さをかえる', () => {
      S.proj.duration = n;
      if(S.time > n) S.time = n;
    });
    showDur();
    onChange();
  };
  function showDur(){
    const d = S.proj.duration;
    durVal.textContent = 'いまの 長さ … ' + (Number.isInteger(d) ? d : d.toFixed(1)) + '秒'
      + (d >= 60 ? '（' + (d / 60).toFixed(1) + '分）' : '');
  }
  showDur();
  box.appendChild(durVal);

  box.appendChild(btnRow(
    button('− 1秒',   () => setDur(S.proj.duration - 1)),
    button('− 0.5秒', () => setDur(S.proj.duration - 0.5)),
    button('+ 0.5秒', () => setDur(S.proj.duration + 0.5)),
    button('+ 1秒',   () => setDur(S.proj.duration + 1))
  ));

  const durRow = document.createElement('div');
  durRow.className = 'rowbtns';
  durRow.style.flexWrap = 'wrap';
  [3, 5, 6, 8, 10, 15, 20, 30, 60].forEach(sec => {
    const b = button(sec + '秒', () => setDur(sec));
    b.style.flex = '0 0 30%';
    b.classList.toggle('on', Math.abs(S.proj.duration - sec) < 0.01);
    durRow.appendChild(b);
  });
  box.appendChild(field('よく つかう', durRow));

  box.appendChild(slider('つまみで',
    () => Math.min(60, S.proj.duration),
    v => { S.proj.duration = v; if(S.time > v) S.time = v; showDur(); },
    1, 60, 0.5, v => (Number.isInteger(v) ? v : v.toFixed(1)) + '秒'));

  const dlong = document.createElement('div');
  dlong.className = 'empty';
  dlong.style.textAlign = 'left';
  dlong.textContent = 'つまみは 60秒まで。それより 長く したい ときは' + NL
    + '「＋1秒」を おしてね（300秒まで）。';
  box.appendChild(dlong);

  audioRows(box, closeFn);
}

/* ================= おと =================
   「どうがの 設定」と、タイムラインの 🔊 の 行、どちらからも 出す。 */
export function audioRows(box, closeFn){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('音声'));
  if(!hasAudio()){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '声や音楽を 読みこむと、' + NL
      + '・さいせい中に いっしょに 鳴る' + NL
      + '・しゃべっている所だけ 口を動かせる' + NL
      + '・書き出す MP4 にも 入る';
    box.appendChild(e);
  } else {
    const info = document.createElement('div');
    info.className = 'empty';
    info.style.textAlign = 'left';
    info.textContent = '「' + AUD.name + '」' + NL
      + '長さ ' + AUD.buf.duration.toFixed(1) + '秒／'
      + 'しゃべっている所 ' + speechSpans().length + 'か所';
    box.appendChild(info);

    S.proj.audio = S.proj.audio || { volume: 1, offset: 0 };
    box.appendChild(slider('おとの大きさ',
      () => S.proj.audio.volume == null ? 1 : S.proj.audio.volume,
      v => S.proj.audio.volume = v, 0, 1.5, 0.05,
      v => Math.round(v * 100) + '%'));
    box.appendChild(slider('はじまりを ずらす',
      () => S.proj.audio.offset || 0,
      v => { S.proj.audio.offset = v; onChange(); },
      0, Math.max(1, S.proj.duration), 0.05,
      v => v < 0.01 ? '0秒（あたま から）' : v.toFixed(2) + '秒'));
    /* 動画の 長さを 曲の おわりに ぴったり 合わせる（参考: 長さを 曲に 合わせる） */
    box.appendChild(btnRow(button('⏱ 動画の 長さを 曲に 合わせる', () => {
      const end = +((S.proj.audio.offset || 0) + AUD.buf.duration).toFixed(2);
      edit('長さを 曲に 合わせる', () => { S.proj.duration = Math.max(1, end); });
      notify('動画の 長さを ' + S.proj.duration.toFixed(2) + '秒に しました');
      onChange();
    })));
    /* 再生中に 音と 絵（歌詞）が ずれて 見える とき用。この 端末だけに のこる（書き出しには 関係 ない） */
    box.appendChild(slider('再生の ずれ直し（この 端末）', () => AUD.lag || 0, v => {
      AUD.lag = v;
      try{ localStorage.setItem('sougou-kobo.lag', String(v)); }catch(_){}
    }, -0.5, 0.5, 0.01, v => Math.abs(v) < 0.005 ? 'なし' : (v > 0 ? '絵を おくらせる ' : '絵を 早める ') + Math.abs(v).toFixed(2) + '秒'));
  }

  const apick = document.createElement('input');
  apick.type = 'file';
  apick.accept = 'audio/*';
  apick.hidden = true;
  apick.addEventListener('change', async (e) => {
    await onAudioFile(e.target.files);
    e.target.value = '';
    onAudioSync();
    onChange();
  });
  box.appendChild(apick);

  box.appendChild(btnRow(
    button(hasAudio() ? '🎤 音を えらびなおす' : '🎤 音を 読みこむ', () => apick.click()),
    button('音を 削除', () => {
      if(!hasAudio()) return notify('まだ 音は ありません');
      clearAudio();
      S.proj.audio = null;
      onAudioSync();
      notify('音を けしました');
      onChange();
    })
  ));

  box.appendChild(btnRow(
    button('🗣 文字から 声を 作る', () => onKoe && onKoe()),
    button('📥 ほかの 道具の 音', () => onMotte && onMotte())
  ));

  /* ---------- 🎙 その場で 録音 ---------- */
  box.appendChild(heading('🎙 自分の声で しゃべらせる'));
  const rn = document.createElement('div');
  rn.className = 'empty';
  rn.style.textAlign = 'left';
  rn.textContent = 'マイクで 録って、こえの 高さを かえて、' + NL
    + 'その まま キャラに しゃべらせられます。' + NL
    + '録ったあと「かお」で 口パクを 作ると、' + NL
    + '声に あわせて 口が 動きます。';
  box.appendChild(rn);

  const recBtn = button(isRecording() ? '■ とめる' : '🎙 録音する', async () => {
    try{
      if(isRecording()){
        recBtn.textContent = '…よみこみ中';
        await stopRec('じぶんの こえ');
        S.proj.audio = S.proj.audio || { volume: 1, offset: 0 };
        S.proj.audio.name = AUD.name;
        onAudioSync();
        notify('録れました。こえの 高さも かえられます');
        onChange();
        if(closeFn) closeFn();
      } else {
        await startRec();
        recBtn.textContent = '■ とめる';
        recBtn.classList.add('on');
        notify('録音中… もう一度 おすと とまります');
      }
    }catch(err){
      cancelRec();
      recBtn.textContent = '🎙 録音する';
      recBtn.classList.remove('on');
      notify(err.message || '録音できませんでした');
    }
  });
  box.appendChild(btnRow(recBtn));

  /* ---------- こえの 高さ ---------- */
  if(hasAudio()){
    box.appendChild(heading('声の高さ（ピッチ）'));
    const ph = document.createElement('div');
    ph.className = 'empty';
    ph.style.textAlign = 'left';
    const showPh = () => {
      const n = AUD.semi || 0;
      ph.textContent = (n === 0 ? 'もとの こえの まま。'
                       : (n > 0 ? '+' : '') + n + '半音 ' + (n > 0 ? '高く' : 'ひくく') + ' して います。')
        + NL + (AUD.keepLen === false
            ? 'はやさごと かえて います（テープの 早回し）。長さも かわります。'
            : '長さは そのまま なので、口パクの タイミングは ずれません。');
    };
    showPh();
    box.appendChild(ph);

    const applyPitch = (n, keep) => {
      onBusy(true, 'こえを かえて います…');
      setTimeout(() => {
        try{ setPitch(n, keep); showPh(); onChange(); }
        catch(err){ notify('うまく いきませんでした'); }
        onBusy(false);
      }, 30);
    };

    box.appendChild(slider('高さ（半音）',
      () => AUD.semi || 0,
      v => applyPitch(Math.round(v), AUD.keepLen !== false),
      -12, 12, 1,
      v => v === 0 ? 'そのまま' : ((v > 0 ? '+' : '') + Math.round(v))));

    const prow = document.createElement('div');
    prow.className = 'rowbtns';
    prow.style.flexWrap = 'wrap';
    [['もとの こえ', 0], ['ちょい高め', 3], ['子ども', 7], ['ちょい低め', -3], ['おじさん', -7]]
      .forEach(([lb, n]) => {
        const b = button(lb, () => applyPitch(n, AUD.keepLen !== false));
        b.style.flex = '0 0 30%';
        b.classList.toggle('on', (AUD.semi || 0) === n);
        prow.appendChild(b);
      });
    box.appendChild(field('プリセット', prow));

    box.appendChild(btnRow(
      button(AUD.keepLen === false ? '✅ はやさごと かえる' : '⬜ はやさごと かえる', () => {
        applyPitch(AUD.semi || 0, AUD.keepLen === false);
        if(closeFn) closeFn();
      })
    ));
    const kn = document.createElement('div');
    kn.className = 'empty';
    kn.style.textAlign = 'left';
    kn.textContent = 'はやさごと ＝ テープの 早回し。いちばん きれいに' + NL
      + 'かわるけれど、長さも かわります。' + NL
      + '切って あると、長さは そのまま で 高さだけ かわります' + NL
      + '（つぶに 切って 貼り直す やり方）。';
    box.appendChild(kn);
  }

}

/* ================= 背景 =================
   背景のことだけ。動画の長さや 音は 「どうがの 設定」に ある。 */
/* かべ 6面。1面ずつ 絵を えらぶ */
function roomFaces(box, room){
  ROOM_FACES.forEach(fc => {
    const has = room.faces && room.faces[fc.key];
    const pick = document.createElement('input');
    pick.type = 'file';
    pick.accept = 'image/*';
    pick.hidden = true;
    pick.addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if(!f) return;
      try{
        onBusy(true, fc.name + ' を よみこんでいます…');
        const src = await readAsDataURL(f);
        const im = await loadImage(src);
        beginEdit(fc.name + ' を はる');
        const id = addAsset(fc.name, src, im.naturalWidth, im.naturalHeight, im);
        room.faces = room.faces || {};
        room.faces[fc.key] = id;
        room._rmKey = null;
        commitEdit();
        notify(fc.name + ' に はりました');
        onChange();
      }catch(err){
        notify('よみこめませんでした');
      }finally{
        onBusy(false);
      }
    });
    box.appendChild(pick);

    const row = document.createElement('div');
    row.className = 'rowbtns';
    const b = button((has ? '✅ ' : '⬜ ') + fc.name, () => pick.click());
    b.style.flex = '1';
    row.appendChild(b);
    if(has){
      const x = button('はずす', () => {
        edit(fc.name + ' を はずす', () => {
          delete room.faces[fc.key];
          room._rmKey = null;
        });
        onChange();
      });
      x.style.flex = '0 0 5rem';
      row.appendChild(x);
    }
    box.appendChild(row);
  });
}

export function buildBgSheet(box, closeFn){
  const NL = String.fromCharCode(10);

  /* ---------- 💥 集中線・流線 ----------
     1コマごとに 線を 引き直した 絵を 何まいか 焼いて、順ぐりに 出す。
     ふつうの レイヤーに なる ので、重ねる 順番も 大きさも あとから 自由。 */
  /* 背景に 入れる もの だけ。画面ぜんたいに かける もの（仕上げ・紙・集中線・つなぎ）は
     「しあげ」に うつした（まえは ここにも 出て いて、どこに あるか 分かりにくかった） */
  ugokuRow(box);
  discRow(box);

  /* ---------- 🏠 部屋 ----------
     6まいの 絵を はこの 内がわに はって、その まん中から 見まわす。
     天じょう・かべを レイヤーで 1まいずつ たおして 作ると
     つなぎ目が 合わないので、はこ 1つ として まとめて 出す。 */
  box.appendChild(heading('🏠 部屋（ボックス）'));
  const room = S.proj.layers.find(isRoom);
  const rn = document.createElement('div');
  rn.className = 'empty';
  rn.style.textAlign = 'left';
  rn.textContent = room
    ? ('いま「' + room.name + '」が 入っています。' + NL
       + 'かべの 絵を えらぶと、その 面に はられます。' + NL
       + 'むきや ひろさは、下の つまみで かえられます。')
    : ('おく・ひだり・みぎ・天じょう・ゆか・うしろ の 6まいを' + NL
       + 'はこの 内がわに はって、まん中から 見まわします。' + NL
       + '入れたい 面だけで だいじょうぶ（入れない 面は 出ません）。' + NL
       + 'カメラの「まわりこみ」で 首を ふり、「よせ」で おくへ 進みます。');
  box.appendChild(rn);

  if(!room){
    box.appendChild(btnRow(
      button('🏠 部屋を つくる', () => {
        beginEdit('部屋を つくる');
        addRoomLayer('部屋');
        commitEdit();
        notify('部屋を つくりました。かべの 絵を えらんでね');
        onChange();
      })
    ));
  } else {
    roomFaces(box, room);
    const deg = v => Math.round(v) + '°';
    box.appendChild(animSlider('よこ回転', room, 'roomY', -720, 720, 1, deg));
    box.appendChild(animSlider('たて回転', room, 'roomP', -85, 85, 1, deg));
    box.appendChild(animSlider('ズーム',   room, 'roomZ', 25, 130, 1, deg));
    box.appendChild(slider('はこの 横スケール', () => room.rw || S.proj.w,
      v => { room.rw = Math.round(v); room._rmKey = null; },
      200, 4000, 20, v => Math.round(v) + 'px'));
    box.appendChild(slider('はこの たかさ', () => room.rh || S.proj.h,
      v => { room.rh = Math.round(v); room._rmKey = null; },
      200, 4000, 20, v => Math.round(v) + 'px'));
    box.appendChild(slider('はこの 奥行き', () => room.rd || S.proj.w,
      v => { room.rd = Math.round(v); room._rmKey = null; },
      200, 6000, 20, v => Math.round(v) + 'px'));
    box.appendChild(slider('あみの こまかさ', () => room.mesh1 || 10,
      v => { room.mesh1 = Math.round(v); room._rmKey = null; },
      4, 24, 1, v => Math.round(v) + 'こま'));

    const rnote = document.createElement('div');
    rnote.className = 'empty';
    rnote.style.textAlign = 'left';
    rnote.textContent = 'はこを 大きく するほど、かべが 遠くなります。' + NL
      + '奥行きを ながく すると、ろうか みたいに なります。' + NL
      + 'カメラを 足すと、まわりこみ で 首ふり・よせ で 前進 に なります。';
    box.appendChild(rnote);
  }

  /* ---------- 360°パノラマ ----------
     「ぐるり 360°」で かいた 絵を いれると、
     その場に 立って 見まわす 背景に なる。 */
  box.appendChild(heading('360°パノラマの 絵'));
  const pano = S.proj.layers.find(isPano);
  const pn = document.createElement('div');
  pn.className = 'empty';
  pn.style.textAlign = 'left';
  pn.textContent = pano
    ? ('いま「' + pano.name + '」が 入っています。' + NL
       + 'むきや うごきは、そのレイヤーの「かたち」で かえられます。')
    : ('「ぐるり 360°」で 作った 絵（よこが たての 2ばいの 絵）を いれると、' + NL
       + 'その場で 見まわす 背景に なります。' + NL
       + 'ぐるっと まわす ボタンを おすだけで 動画に できます。');
  box.appendChild(pn);

  const ppick = document.createElement('input');
  ppick.type = 'file';
  ppick.accept = 'image/*';
  ppick.hidden = true;
  ppick.addEventListener('change', async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if(!f) return;
    try{
      onBusy(true, 'ぐるりの 絵を よみこんでいます…');
      const src = await readAsDataURL(f);
      const im = await loadImage(src);
      const ratio = im.naturalWidth / Math.max(1, im.naturalHeight);
      beginEdit('360°パノラマを いれる');
      const l = addPanoLayer(f.name.replace(/\.[a-z0-9]+$/i, '') || '360°パノラマ', src, im);
      commitEdit();
      notify(ratio < 1.6 || ratio > 2.4
        ? 'いれました（よこが たての 2ばいの 絵だと きれいです）'
        : '360°パノラマを いれました');
      onChange();
      if(closeFn) closeFn();
    }catch(err){
      notify('よみこめませんでした（' + (err && err.message || '') + '）');
    }finally{
      onBusy(false);
    }
  });
  box.appendChild(ppick);
  box.appendChild(btnRow(
    button(pano ? '🌐 べつの 絵に する' : '🌐 360°パノラマの 絵を いれる', () => ppick.click())
  ));

  box.appendChild(heading('背景'));
  const bg = S.proj.layers.find(isBg);

  if(!bg){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '背景を 足すと、いちばん下に 1まい入ります。' + NL
      + 'ふつうのレイヤーなので、色をかえる・写真にする・' + NL
      + 'ゆっくり動かす も できます。';
    box.appendChild(e);
    box.appendChild(btnRow(
      button('＋ 背景を 足す', async () => {
        beginEdit('背景を足す');
        await addBgLayer('#BFE3F5');
        commitEdit();
        notify('背景を 足しました');
        onChange();
      }),
      button('🎨 もようで 足す', async () => {
        try{
          onBusy(true, 'もようを つくっています…');
          beginEdit('もようの 背景');
          await addPatternBg({ kind:'ドット' });
          commitEdit();
          notify('もようの 背景を 足しました');
          onChange();
        }catch(err){
          notify('つくれませんでした（' + (err && err.message || '') + '）');
        }finally{
          onBusy(false);
        }
      })
    ));
    return;
  }

  box.appendChild(colorPick('背景の色',
    () => bg.bgColor || '#BFE3F5',
    (v) => { paintBg(bg, v); }));


  const pick = document.createElement('input');
  pick.type = 'file';
  pick.hidden = true;
  pick.addEventListener('change', async (e) => {
    await onBgFile(e.target.files, bg);
    e.target.value = '';
    onChange();
  });
  box.appendChild(pick);

  box.appendChild(btnRow(
    button('🖼 写真を 背景にする', () => pick.click()),
    button('キャンバスに 合わせる', () => {
      edit('背景を 合わせる', () => fitToCanvas(bg));
      onChange();
    })
  ));

  /* ---------- もよう ---------- */
  box.appendChild(heading('パターン'));
  const pt = bg.bgPattern || {
    kind: 'ドット', back: bg.bgColor || '#FFFEF7', front: '#F2A0B8',
    size: Math.round(S.proj.w / 10), angle: 0, move: 'とめる', speed: 90
  };
  const apply = async (label) => {
    try{
      onBusy(true, 'もようを つくっています…');
      beginEdit(label);
      await paintPattern(bg, pt);
      commitEdit();
      onChange();
      notify(pt.kind + (pt.move !== 'とめる' ? '（' + pt.move + '）' : '') + ' に しました');
    }catch(err){
      notify('もようを つくれませんでした（' + (err && err.message || '') + '）');
    }finally{
      onBusy(false);
    }
  };

  const kinds = document.createElement('div');
  kinds.className = 'rowbtns';
  kinds.style.flexWrap = 'wrap';
  PATTERN_NAMES.forEach(name => {
    const b = button(name, () => { pt.kind = name; apply('もようを かえる'); });
    b.style.flex = '0 0 30%';
    b.classList.toggle('on', pt.kind === name);
    kinds.appendChild(b);
  });
  box.appendChild(field('がら', kinds));

  /* 色は カラーサークルで えらぶ。動かしている間は 貼り直さず、
     指を はなしたときに 1回だけ 作る（そうしないと 重い） */
  const colorRow = (label, key, def) => colorPick(label,
    () => pt[key] || def,
    (v) => { pt[key] = v; });
  box.appendChild(colorRow('じの色', 'back', '#FFFEF7'));
  box.appendChild(colorRow('がらの色', 'front', '#F2A0B8'));
  box.appendChild(btnRow(
    button('🎨 この色で ぬりなおす', () => apply('もようの色'))
  ));

  box.appendChild(slider('がらの大きさ', () => pt.size, v => pt.size = v,
    20, Math.round(S.proj.w / 3), 2, v => Math.round(v) + 'px'));
  /* ---- ながれる むき ---- */
  const flowRow = document.createElement('div');
  flowRow.className = 'rowbtns';
  [['とめる', false], ['ながす', true]].forEach(([lb, on]) => {
    const b = button(lb, () => {
      pt.move = on ? 'ながす' : 'とめる';
      apply(on ? 'もようを ながす' : 'もようを とめる').then(() => { if(on) onPlay(true); });
    });
    b.style.flex = '1';
    b.classList.toggle('on', (pt.move === 'ながす') === on);
    flowRow.appendChild(b);
  });
  box.appendChild(field('うごき', flowRow));

  if(pt.move === 'ながす'){
    /* むきは 角度で。もようは マスで くり返しているので、
       いちばん近い マスの ならびに 合わせる（そうしないと つながらない）。 */
    const dirs = document.createElement('div');
    dirs.className = 'rowbtns';
    dirs.style.flexWrap = 'wrap';
    DIR_PRESETS.forEach(([lb, deg]) => {
      const b = button(lb, () => {
        pt.dir = deg;
        apply('むきを かえる').then(() => onPlay(true));
      });
      b.style.flex = '0 0 22%';
      b.style.fontSize = '1.1rem';
      b.classList.toggle('on', Math.round(pt.dir || 0) === deg);
      dirs.appendChild(b);
    });
    box.appendChild(field('むき', dirs));

    box.appendChild(slider('むき（こまかく）', () => pt.dir || 0, v => pt.dir = v,
      0, 355, 5, v => Math.round(v) + '°'));
    box.appendChild(btnRow(
      button('➤ この むきで ながす', () => apply('むきを かえる').then(() => onPlay(true)))
    ));

    box.appendChild(slider('はやさ', () => pt.speed, v => pt.speed = v,
      10, 400, 5, v => v < 60 ? 'ゆっくり' : v > 200 ? 'はやい' : 'ふつう'));

    if(pt.realDir != null && Math.abs(((pt.realDir - (pt.dir || 0)) % 360)) > 3){
      const rd = document.createElement('div');
      rd.className = 'empty';
      rd.style.textAlign = 'left';
      rd.textContent = 'もようの ますめに 合わせて ' + pt.realDir + '° で ながしています。'
        + NL + '（ぴったりの 向きでないと 柄が つながらないため）';
      box.appendChild(rd);
    }
  }

  if(bg.loop){
    const lp = document.createElement('div');
    lp.className = 'empty';
    lp.style.textAlign = 'left';
    lp.textContent = '▶ をおすと 流れます（ひとまわり '
      + bg.loop.to.toFixed(1) + '秒）。'
      + NL + 'とまって見えるときは はやさを あげてね。';
    box.appendChild(lp);
  }

  box.appendChild(btnRow(
    button('🎨 このもように する', () => apply('もようを はる'))
  ));

  const pnote = document.createElement('div');
  pnote.className = 'empty';
  pnote.style.textAlign = 'left';
  pnote.textContent = 'いろ・大きさ・回転を かえると すぐ はりなおします。'
    + NL + 'うごくもようは、つなぎ目が 見えないように'
    + NL + 'ちょうど ひとマスぶん ずらして くり返します。';
  box.appendChild(pnote);

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = '背景も ふつうのレイヤーです。' + NL
    + 'タイムラインで えらべば、ぼかしたり ゆっくり動かしたり できます。';
  box.appendChild(note);
}


/* ---------- 使いまわす部品 ---------- */
/** たてよこを そろえるか、べつべつに するか。
    フォルダでも 同じように つかえる（中身ごと たてに つぶす など）。 */
export function aspectRow(l){
  const b = document.createElement('button');
  const on = () => l.lockAspect !== false;
  const show = () => { b.textContent = on() ? '🔗 そろえる' : '🔓 べつべつ'; };
  show();
  b.style.flex = '1';
  b.addEventListener('click', () => {
    edit('たてよこの そろえ方', () => {
      l.lockAspect = !on();
      if(l.lockAspect) l.scaleY = l.scaleX;   // そろえた瞬間に 横スケールへ合わせる
    });
    show();
    onChange();
  });
  return field('縦横比', b);
}

/** どのレイヤーの形で ぬくか えらぶ */
export function clipRow(l){
  const i = S.proj.layers.indexOf(l);
  const below = S.proj.layers[i + 1] || null;

  const sel = document.createElement('select');
  const none = document.createElement('option');
  none.value = ''; none.textContent = '（ぬかない）';
  sel.appendChild(none);

  if(below){
    const o = document.createElement('option');
    o.value = 'below';
    o.textContent = 'すぐ下の「' + below.name + '」';
    if(l.clip && !l.clipTo) o.selected = true;
    sel.appendChild(o);
  }

  S.proj.layers.forEach(o2 => {
    if(o2.id === l.id) return;
    if(isFolder(o2)) return;                 // フォルダには 形が ない
    const op = document.createElement('option');
    op.value = o2.id;
    op.textContent = o2.name + 'の かたち';
    if(l.clip && l.clipTo === o2.id) op.selected = true;
    sel.appendChild(op);
  });

  sel.addEventListener('change', () => {
    const v = sel.value;
    edit('クリップ', () => {
      if(!v){ l.clip = false; l.clipTo = null; }
      else if(v === 'below'){ l.clip = true; l.clipTo = null; }
      else { l.clip = true; l.clipTo = v; }
    });
    const t = !v ? 'ぬくのを やめました'
      : v === 'below' ? '下の「' + below.name + '」の形で ぬきます'
      : '「' + (S.proj.layers.find(x => x.id === v) || {}).name + '」の形で ぬきます';
    notify(t);
    onChange();
  });

  const row = field('かたちで ぬく', sel);
  return row;
}

export function parentLink(box, l, closeFn){
  box.appendChild(heading('親子付け'));
  const pnote = document.createElement('div');
  pnote.className = 'empty';
  pnote.style.textAlign = 'left';
  const oyaNow0 = l.parent ? S.proj.layers.find(x => x.id === l.parent) : null;
  pnote.textContent = oyaNow0
    ? 'いま「' + oyaNow0.name + '」に ついています。'
    : 'いまは どこにも ついていません。';
  box.appendChild(pnote);
  box.appendChild(btnRow(
    button('🔗 親子付けを きめる', () => { if(closeFn) closeFn(); openParent(); })
  ));
}

export function otherRow(box, l, closeFn){
  box.appendChild(heading('その他'));

  /* コピーは ☑ を つけていれば まとめて、なければ この1まい。
     絵そのものは 使いまわすので、ふやしても 重くならない。 */
  const ids = () => (S.pick.length ? [...S.pick] : [l.id]);

  /* ふくせい … 同じ場所・もとの すぐ上に もう1まい。
     目や 手のように 左右で 同じものを つくるとき に べんり。 */
  box.appendChild(btnRow(
    button('👯 ふくせい', () => {
      const made = { v: [] };
      edit('ふくせい', () => { made.v = duplicateLayers(S.proj, ids()); });
      if(made.v[0]) S.sel = made.v[0].id;
      S.pick = [];
      notify(made.v.length + 'まい ふくせいしました');
      onChange();
    }),
    button('🧊 合体して1まいに', async () => {
      const list = ids().map(id => S.proj.layers.find(x => x.id === id)).filter(Boolean);
      const nl = String.fromCharCode(10);
      if(list.length < 2) return notify('☑ で 2まい いじょう えらんでね');
      if(!confirm(list.length + 'まいを 1まいの 絵に しますか？' + nl + nl
        + list.map(x => x.name).join('、') + nl + nl
        + '（いまの 見た目で 焼きます。中の うごきや キーフレームは なくなります。'
        + nl + 'まちがえたら「もどす」で 戻せます）')) return;
      let made;
      try{
        made = await bakeLayers(ids(), list[0].name + ' 合体');
      }catch(err){
        return notify(err.message || '合体できませんでした');
      }
      const r = {};
      edit('合体', () => { r.l = applyBake(ids(), made); });
      S.sel = r.l ? r.l.id : null;
      S.pick = [];
      notify(list.length + 'まいを 1まいに しました');
      onChange();
      if(closeFn) closeFn();
    })
  ));

  box.appendChild(btnRow(
    button('⧉ コピー', () => {
      S.layerClip = copyLayers(S.proj, ids());
      notify(S.layerClip.length + 'まい コピーしました');
      onChange();
    }),
    button('📋 ペースト', () => {
      if(!S.layerClip || !S.layerClip.length) return notify('さきに コピーしてね');
      const made = { v: [] };
      edit('ペースト', () => { made.v = pasteLayers(S.proj, S.layerClip); });
      if(made.v[0]) S.sel = made.v[0].id;
      S.pick = [];
      notify(made.v.length + 'まい ペーストしました');
      onChange();
      if(closeFn) closeFn();
    })
  ));

  box.appendChild(btnRow(
    button('まんなかへ', () => {
      edit('まんなかへ', () => { l.x = S.proj.w / 2; l.y = S.proj.h / 2; });
      onChange();
    }),
    button('🗑 削除', () => {
      const nl = String.fromCharCode(10);
      const all = willRemove(S.proj, ids())
        .map(id => S.proj.layers.find(x => x.id === id)).filter(Boolean);
      const picked = ids().length;
      const extra = all.length - picked;
      if(!confirm(all.length + 'まい けしますか？'
        + (extra > 0 ? '（フォルダの 中み ' + extra + 'まいも いっしょ）' : '')
        + nl + nl + all.map(x => x.name).join('、'))) return;
      const r = { n: 0 };
      edit('レイヤーを削除', () => { r.n = removeLayers(S.proj, ids()); });
      S.pick = [];
      if(S.sel && !S.proj.layers.some(x => x.id === S.sel)) S.sel = null;
      notify(r.n + 'まい けしました（もどす で 戻せます）');
      onChange();
      if(closeFn) closeFn();
    })
  ));
}


/* ================= 書き出す =================
   MP4 … 音つき。SNSに あげる ふつうの 動画。
   すける GIF … 背景が すけたまま。動画の上に かさねる 素材に なる。 */
export function buildExportSheet(box, closeFn, run){
  const NL = String.fromCharCode(10);
  const g = S.proj.gif = S.proj.gif || { fps: 12, maxSide: 480, seconds: Math.min(6, S.proj.duration) };

  box.appendChild(heading('▶ 動画（MP4）'));
  const m = document.createElement('div');
  m.className = 'empty';
  m.style.textAlign = 'left';
  m.textContent = S.proj.w + '×' + S.proj.h + '／' + S.proj.duration + '秒。' + NL
    + '音も いっしょに 入ります。SNSに あげるなら こっち。';
  box.appendChild(m);
  box.appendChild(btnRow(
    button('▶ MP4で 書き出す', () => { if(closeFn) closeFn(); run('mp4'); })
  ));

  box.appendChild(heading('🎬 動画工房へ 送る'));
  const dn = document.createElement('div');
  dn.className = 'empty';
  dn.style.textAlign = 'left';
  dn.textContent = 'できた 動きを 動画工房に わたして、つづきを 編集します。' + NL
    + '背景ごと … 見たままの 動画（音つき）' + NL
    + 'すけたまま … 背景を ぬかずに わたす（動画工房で 下に 何か しける。音なし）';
  box.appendChild(dn);
  box.appendChild(btnRow(
    button('🎬 背景ごと 送る', () => { if(closeFn) closeFn(); run('douga'); }),
    button('🫧 すけたまま 送る', () => { if(closeFn) closeFn(); run('douga-alpha'); })
  ));

  box.appendChild(heading('🫧 すける GIF'));
  const t = document.createElement('div');
  t.className = 'empty';
  t.style.textAlign = 'left';
  t.textContent = '背景を ぬらずに 出すので、うしろが すけます。' + NL
    + '動画の上に かさねる 素材や、うごくスタンプに つかえます。' + NL
    + '（GIFは 色が 256いろまで。音は 入りません）';
  box.appendChild(t);

  box.appendChild(slider('大きさ', () => g.maxSide, v => g.maxSide = v,
    160, 720, 20, v => Math.round(v) + 'px'));
  box.appendChild(slider('なめらかさ', () => g.fps, v => g.fps = v,
    6, 24, 1, v => Math.round(v) + 'コマ/秒'));
  box.appendChild(slider('長さ', () => g.seconds,
    v => g.seconds = v, 0.5, Math.max(1, S.proj.duration), 0.5,
    v => v.toFixed(1) + '秒'));

  const size = document.createElement('div');
  size.className = 'empty';
  size.style.textAlign = 'left';
  const guess = () => {
    const k = Math.min(1, g.maxSide / Math.max(S.proj.w, S.proj.h));
    const w = Math.round(S.proj.w * k), h = Math.round(S.proj.h * k);
    const n = Math.round(g.seconds * g.fps);
    // だいたいの めやす（1ドットあたり 0.35バイトくらい）
    const mb = (w * h * n * 0.35) / 1048576;
    size.textContent = w + '×' + h + '／' + n + 'コマ・だいたい ' + mb.toFixed(1) + 'MB';
  };
  guess();
  box.appendChild(size);

  box.appendChild(btnRow(
    button('🫧 すけるGIFで 書き出す', () => { if(closeFn) closeFn(); run('gif'); }),
    button('めやすを 見なおす', () => { guess(); })
  ));

  box.appendChild(heading('💎 すける WebM（きれい）'));
  const wmNote = document.createElement('div');
  wmNote.className = 'empty';
  wmNote.style.textAlign = 'left';
  wmNote.textContent = 'GIF より ずっと きれい。色も すけぐあいも そのまま。' + NL
    + '動画工房に そのまま 置けます。' + NL
    + '画面を 実時間で 録るので、動画の ながさだけ 時間が かかります。' + NL
    + 'そのあいだ この画面を ほかに かえないでください。';
  box.appendChild(wmNote);
  box.appendChild(btnRow(
    button('💎 すけるWebMで 書き出す', () => { if(closeFn) closeFn(); run('webm'); })
  ));

  const w = document.createElement('div');
  w.className = 'empty';
  w.style.textAlign = 'left';
  w.textContent = '大きく・長く・なめらかに するほど 重くなります。' + NL
    + 'スマホなら 480px・12コマ・6秒 くらいが めやす。';
  box.appendChild(w);

  box.appendChild(heading('🎬 アフターエフェクトへ'));
  const ae = document.createElement('div');
  ae.className = 'empty';
  ae.style.textAlign = 'left';
  const aeN = Math.round(S.proj.duration * (S.proj.fps || 30));
  const aeL = S.proj.layers.filter(l => l.kind !== 'cam' && l.kind !== 'audio'
                                     && l.kind !== 'folder' && l.visible !== false).length;
  // 1コマ だいたい 0.2MB（実測の めやす）
  const aeMB = Math.round(aeN * Math.max(1, aeL) * 0.2);
  ae.textContent = 'レイヤーを 1まいずつ 連番の 絵に 焼いて、'
    + NL + 'AEで ならべ直す スクリプトと いっしょに zipで 出します。'
    + NL + 'うごき（キーフレーム・ワープ・手描き風・カメラ）は 絵に 入ります。'
    + NL + 'AEでは 順番・時間・エフェクト・合成が いじれます。'
    + NL
    + NL + aeN + 'コマ × ' + aeL + 'まい ＝ だいたい ' + aeMB + 'MB。'
    + NL + '時間も ファイルも 大きく なるので PCで どうぞ。'
    + NL + 'zipは ぜんぶ 展開してから .jsx を AEで 実行します。';
  box.appendChild(ae);
  box.appendChild(btnRow(
    button('🎬 AE用に 書き出す（zip）', () => { if(closeFn) closeFn(); run('ae'); })
  ));
}


/* ================= つなぎ方（イージング） =================
   キーフレームと キーフレームの あいだの 進み方。
   えらぶと すぐ 効く。形も 小さい絵で 見せる。 */
export function buildEaseSheet(box, closeFn, now, onPick, shape){
  const NL = String.fromCharCode(10);

  const head = document.createElement('div');
  head.className = 'empty';
  head.style.textAlign = 'left';
  head.textContent = 'えらんだ キーフレームから つぎの キーフレームまでの 進み方。'
    + NL + '「ゆっくり止まる」に すると、止まる ときが やわらかくなります。';
  box.appendChild(head);

  /** 進み方の 形を 小さい絵に する */
  const shapeCanvas = (fn, w, h) => {
    const cv = document.createElement('canvas');
    cv.width = w || 56; cv.height = h || 40;
    const g = cv.getContext('2d');
    g.fillStyle = '#FFFEF7';
    g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(30,28,20,.25)';
    g.lineWidth = 1;
    g.strokeRect(0.5, 0.5, cv.width - 1, cv.height - 1);
    g.strokeStyle = '#1E1C14';
    g.lineWidth = 2.5;
    g.beginPath();
    const pad = 4, WW = cv.width - pad * 2, HH = cv.height - pad * 2;
    for(let i = 0; i <= 40; i++){
      const u = i / 40;
      const f = fn(u);
      const x = pad + u * WW;
      const y = cv.height - pad - Math.max(-0.25, Math.min(1.25, f)) * HH;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    return cv;
  };

  EASE_LIST.forEach(([key, label, note]) => {
    const row = document.createElement('button');
    row.className = 'easeitem' + (now === key ? ' on' : '');
    row.appendChild(shapeCanvas(
      (u) => key === 'hold' ? 0 : (EASES[key] || EASES.smooth)(u)));

    const txt = document.createElement('span');
    txt.className = 'easetext';
    const b = document.createElement('b');
    b.textContent = label;
    const i2 = document.createElement('i');
    i2.textContent = note;
    txt.appendChild(b); txt.appendChild(i2);
    row.appendChild(txt);

    row.addEventListener('click', () => {
      onPick(key);
      notify(label + ' に しました');
      if(closeFn) closeFn();
    });
    box.appendChild(row);
  });

  /* ---------- ハンドルで つくる（ベジェ） ----------
     まる を つまんで 引っぱると 形が 変わる。
     アプリの つなぎ方 設定で よく 見る やつ。

     4つの 数（x1,y1,x2,y2）で 形が きまる。
     手で なぞるより きれいな 形に なるし、
     あとで 少しだけ 直す のも かんたん。

     エンジンには「33こに 分けた 高さ」で わたすので、
     なぞって かいた ものと まったく 同じ あつかいに なる。 */
  {
    box.appendChild(heading('🔵 ハンドルで つくる'));
    const bn = document.createElement('div');
    bn.className = 'empty';
    bn.style.textAlign = 'left';
    bn.textContent = '青い まるを つまんで 引っぱると 形が 変わります。'
      + NL + '左の まるを 右へ … はじめが ゆっくり'
      + NL + '右の まるを 左へ … おわりが ゆっくり';
    box.appendChild(bn);

    const BW = 260, BH = 220, BP = 26;
    const bc = document.createElement('canvas');
    bc.width = BW; bc.height = BH;
    bc.className = 'drawease';
    box.appendChild(bc);
    const bg = bc.getContext('2d');

    // はじめは「ゆっくり出て ゆっくり止まる」
    let P = [0.42, 0, 0.58, 1];
    const bx = (u) => BP + (BW - BP * 2) * u;
    const by = (v) => BH - BP - (BH - BP * 2) * v;
    const ux = (x) => (x - BP) / (BW - BP * 2);
    const uy = (y) => (BH - BP - y) / (BH - BP * 2);

    /** ベジェの 高さ（0〜1）。よこ が u に なる ところを さがす */
    const bezAt = (u) => {
      const cx = (t) => 3*(1-t)*(1-t)*t*P[0] + 3*(1-t)*t*t*P[2] + t*t*t;
      const cy = (t) => 3*(1-t)*(1-t)*t*P[1] + 3*(1-t)*t*t*P[3] + t*t*t;
      let lo = 0, hi = 1;
      for(let i = 0; i < 24; i++){
        const m = (lo + hi) / 2;
        if(cx(m) < u) lo = m; else hi = m;
      }
      return cy((lo + hi) / 2);
    };

    function bezRender(){
      bg.fillStyle = '#FFFEF7';
      bg.fillRect(0, 0, BW, BH);
      // ます目
      bg.strokeStyle = 'rgba(30,28,20,.12)';
      bg.lineWidth = 1;
      for(let i = 0; i <= 4; i++){
        bg.beginPath(); bg.moveTo(bx(i/4), by(0)); bg.lineTo(bx(i/4), by(1)); bg.stroke();
        bg.beginPath(); bg.moveTo(bx(0), by(i/4)); bg.lineTo(bx(1), by(i/4)); bg.stroke();
      }
      // まっすぐの めやす
      bg.strokeStyle = 'rgba(30,28,20,.22)';
      bg.setLineDash([5, 5]);
      bg.beginPath(); bg.moveTo(bx(0), by(0)); bg.lineTo(bx(1), by(1)); bg.stroke();
      bg.setLineDash([]);
      // ハンドルの ぼう
      bg.strokeStyle = 'rgba(30,28,20,.45)';
      bg.lineWidth = 2;
      bg.beginPath(); bg.moveTo(bx(0), by(0)); bg.lineTo(bx(P[0]), by(P[1])); bg.stroke();
      bg.beginPath(); bg.moveTo(bx(1), by(1)); bg.lineTo(bx(P[2]), by(P[3])); bg.stroke();
      // カーブ
      bg.strokeStyle = '#F2A0B8';
      bg.lineWidth = 4;
      bg.beginPath();
      for(let i = 0; i <= 60; i++){
        const u = i / 60, x = bx(u), y = by(bezAt(u));
        i ? bg.lineTo(x, y) : bg.moveTo(x, y);
      }
      bg.stroke();
      bg.strokeStyle = '#1E1C14'; bg.lineWidth = 1.5; bg.stroke();
      // はしの まる
      [[0,0],[1,1]].forEach(([u,v]) => {
        bg.beginPath(); bg.arc(bx(u), by(v), 6, 0, 7);
        bg.fillStyle = '#FFFEF7'; bg.fill();
        bg.lineWidth = 2.5; bg.strokeStyle = '#1E1C14'; bg.stroke();
      });
      // つまむ まる
      [[P[0],P[1]],[P[2],P[3]]].forEach(([u,v]) => {
        bg.beginPath(); bg.arc(bx(u), by(v), 11, 0, 7);
        bg.fillStyle = '#5B8DEF'; bg.fill();
        bg.lineWidth = 2.5; bg.strokeStyle = '#1E1C14'; bg.stroke();
      });
      bg.strokeStyle = '#1E1C14'; bg.lineWidth = 2.5;
      bg.strokeRect(1.5, 1.5, BW - 3, BH - 3);
    }
    bezRender();

    let grab = -1;
    const bat = (e) => {
      const r = bc.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (BW / r.width),
               y: (e.clientY - r.top) * (BH / r.height) };
    };
    bc.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try{ bc.setPointerCapture(e.pointerId); }catch(_){}
      const p = bat(e);
      const d0 = Math.hypot(p.x - bx(P[0]), p.y - by(P[1]));
      const d1 = Math.hypot(p.x - bx(P[2]), p.y - by(P[3]));
      grab = (d0 <= d1 ? 0 : 1);
      bmove(e);
    });
    const bmove = (e) => {
      if(grab < 0) return;
      const p = bat(e);
      // よこ は わくの 中だけ。たて は 少し はみ出して よい（はねる 形）
      const u = Math.max(0, Math.min(1, ux(p.x)));
      const v = Math.max(-0.5, Math.min(1.5, uy(p.y)));
      if(grab === 0){ P[0] = u; P[1] = v; } else { P[2] = u; P[3] = v; }
      bezRender();
    };
    bc.addEventListener('pointermove', (e) => { if(grab >= 0) bmove(e); });
    const bend = () => { grab = -1; };
    bc.addEventListener('pointerup', bend);
    bc.addEventListener('pointercancel', bend);

    // よく つかう 形
    const BEZ = [
      ['ゆっくり出る',   [0.42, 0, 1, 1]],
      ['ゆっくり止まる', [0, 0, 0.58, 1]],
      ['りょうほう',     [0.42, 0, 0.58, 1]],
      ['ぐいっと',       [0.68, -0.55, 0.27, 1.55]],
      ['するどく',       [0.9, 0, 0.1, 1]]
    ];
    const bp = document.createElement('div');
    bp.className = 'presets';
    BEZ.forEach(([label, v]) => {
      bp.appendChild(button(label, () => { P = v.slice(); bezRender(); }));
    });
    box.appendChild(bp);

    box.appendChild(btnRow(
      button('✓ この かたちで うごかす', () => {
        const arr = [];
        for(let i = 0; i < 33; i++) arr.push(Math.round(bezAt(i / 32) * 1000) / 1000);
        onPick('custom', arr);
        S.proj.eases = S.proj.eases || [];
        S.proj.eases.unshift(arr.slice());
        S.proj.eases = S.proj.eases.slice(0, MY_EASE_MAX);
        notify('この かたちで 動きます');
        if(closeFn) closeFn();
      })
    ));
  }

  /* ---------- 自分で かく ---------- */
  box.appendChild(heading('✏ 自分で 描く'));

  const note2 = document.createElement('div');
  note2.className = 'empty';
  note2.style.textAlign = 'left';
  note2.textContent = 'わくの中を 左から 右へ なぞると、その形の とおりに 動きます。'
    + NL + 'よこ ＝ 時間、たて ＝ どれだけ 進んだか。'
    + NL + 'まっすぐ 右上がりなら 同じ はやさ、'
    + NL + 'とちゅうで 平らに すれば そこで 止まります。';
  box.appendChild(note2);

  const N = 33;                       // 何こに 分けて おぼえるか
  const W = 260, H = 190, PAD = 10;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  cv.className = 'drawease';
  box.appendChild(cv);
  const g = cv.getContext('2d');

  let pts = (shape && shape.length === N) ? shape.slice() : null;

  const toY = (v) => H - PAD - Math.max(-0.3, Math.min(1.3, v)) * (H - PAD * 2);
  const toV = (y) => (H - PAD - y) / (H - PAD * 2);

  function render(){
    g.fillStyle = '#FFFEF7';
    g.fillRect(0, 0, W, H);

    g.strokeStyle = 'rgba(30,28,20,.12)';
    g.lineWidth = 1;
    for(let i = 0; i <= 4; i++){
      const x = PAD + (W - PAD * 2) * i / 4;
      const y = PAD + (H - PAD * 2) * i / 4;
      g.beginPath(); g.moveTo(x, PAD); g.lineTo(x, H - PAD); g.stroke();
      g.beginPath(); g.moveTo(PAD, y); g.lineTo(W - PAD, y); g.stroke();
    }
    g.strokeStyle = 'rgba(30,28,20,.22)';
    g.setLineDash([5, 5]);
    g.beginPath(); g.moveTo(PAD, H - PAD); g.lineTo(W - PAD, PAD); g.stroke();
    g.setLineDash([]);

    g.strokeStyle = '#1E1C14';
    g.lineWidth = 2.5;
    g.strokeRect(1.5, 1.5, W - 3, H - 3);

    if(pts){
      g.strokeStyle = '#F2A0B8';
      g.lineWidth = 4;
      g.beginPath();
      for(let i = 0; i < N; i++){
        const x = PAD + (W - PAD * 2) * (i / (N - 1));
        const y = toY(pts[i]);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      g.strokeStyle = '#1E1C14';
      g.lineWidth = 1.5;
      g.stroke();
    } else {
      g.fillStyle = 'rgba(30,28,20,.45)';
      g.font = '600 13px "M PLUS Rounded 1c", sans-serif';
      g.textAlign = 'center';
      g.fillText('ここを 左から 右へ なぞる', W / 2, H / 2);
    }
  }
  render();

  let drawing = false, raw = null;
  const at = (e) => {
    const b = cv.getBoundingClientRect();
    return { x: (e.clientX - b.left) * (W / b.width),
             y: (e.clientY - b.top) * (H / b.height) };
  };
  const put = (p) => {
    const u = (p.x - PAD) / (W - PAD * 2);
    const i = Math.round(Math.max(0, Math.min(1, u)) * (N - 1));
    raw[i] = toV(p.y);
    let last = -1;
    for(let k = 0; k < N; k++){
      if(raw[k] == null) continue;
      if(last >= 0 && k - last > 1){
        for(let m = last + 1; m < k; m++){
          raw[m] = raw[last] + (raw[k] - raw[last]) * ((m - last) / (k - last));
        }
      }
      last = k;
    }
  };
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    drawing = true;
    raw = new Array(N).fill(null);
    put(at(e));
  });
  cv.addEventListener('pointermove', (e) => {
    if(!drawing) return;
    put(at(e));
    const tmp = raw.slice();
    for(let i = 0; i < N; i++) if(tmp[i] == null) tmp[i] = i === 0 ? 0 : tmp[i - 1];
    pts = tmp;
    render();
  });
  const endDraw = () => {
    if(!drawing) return;
    drawing = false;
    const out = raw.slice();
    const first = out.findIndex(v => v != null);
    if(first < 0){ pts = null; render(); return; }
    for(let i = 0; i < first; i++) out[i] = out[first];
    let lastI = N - 1;
    while(out[lastI] == null) lastI--;
    for(let i = lastI + 1; i < N; i++) out[i] = out[lastI];
    for(let i = 0; i < N; i++) if(out[i] == null) out[i] = out[i - 1];

    /* 指の あとは こまかく ふるえている。
       そのままだと、進み方が 一歩ごとに 速く／おそく なって
       うごきが ガタガタして 見える。

       りょうどなりと 3つで ならす（まん中を 重めに）。
       これを 何回か くり返すと、かいた 形は のこったまま
       ふるえだけが 消える。はしの 2つは 動かさない
       （はじまりと おわりの 高さは かいた とおりに する）。 */
    const smooth = (arr, times) => {
      let a = arr.slice();
      for(let k = 0; k < times; k++){
        const b = a.slice();
        for(let i = 1; i < N - 1; i++) b[i] = (a[i - 1] + a[i] * 2 + a[i + 1]) / 4;
        a = b;
      }
      return a;
    };
    pts = smooth(out, 4).map(v => Math.round(v * 1000) / 1000);
    render();
  };
  cv.addEventListener('pointerup', endDraw);
  cv.addEventListener('pointercancel', endDraw);

  box.appendChild(btnRow(
    button('✓ この かたちで うごかす', () => {
      if(!pts) return notify('わくの中を なぞってね');
      onPick('custom', pts);
      S.proj.eases = S.proj.eases || [];
      S.proj.eases.unshift(pts.slice());
      S.proj.eases = S.proj.eases.slice(0, MY_EASE_MAX);
      notify('かいた かたちで 動きます');
      if(closeFn) closeFn();
    }),
    button('かきなおす', () => { pts = null; render(); })
  ));

  if(S.proj.eases && S.proj.eases.length){
    box.appendChild(heading('保存したパス'));
    const row = document.createElement('div');
    row.className = 'rowbtns';
    row.style.flexWrap = 'wrap';
    S.proj.eases.forEach((e2) => {
      const b = document.createElement('button');
      b.className = 'myease';
      b.appendChild(shapeCanvas((u) => curveAt(e2, u), 48, 34));
      b.addEventListener('click', () => {
        onPick('custom', e2);
        notify('この かたちで 動きます');
        if(closeFn) closeFn();
      });
      row.appendChild(b);
    });
    box.appendChild(row);
  }
}


/* ================= なぞった みちで うごかす =================
   道のりで 等分に キーフレームを 打つので、まがり角でも 形が くずれない。
   何秒で 通るか と、進み方（つなぎ方）を きめる。 */
export function buildPathSheet(box, closeFn, pts, apply){
  const NL = String.fromCharCode(10);
  const train = S.train;                 // 列車ごっこ 中なら 文字の ならび
  const l = train ? train.chars[0] : selected();
  if(!l || !pts || pts.length < 2){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'みちが ありません';
    box.appendChild(e);
    return;
  }

  S.proj.path = S.proj.path || { dur: 2, ease: 'linear', count: 24 };
  const P = S.proj.path;
  if(P.gap == null) P.gap = 0.12;
  if(P.orient == null) P.orient = false;
  if(P.orientOff == null) P.orientOff = 0;
  if(P.only == null) P.only = true;
  if(P.mb == null) P.mb = 0;
  /* 車間は なぞった みちの 長さで 意味が 変わる ので、
     なぞる たびに 見つもり直す（前の みちの 値を ひきずらない） */
  if(P.gapFor !== (pts && pts.length) + ':' + Math.round(pathLength(pts))){
    P.gapPx = null;
    P.gapFor = (pts && pts.length) + ':' + Math.round(pathLength(pts));
  }
  /* 車間は「みちの 上で 何ドット あける か」。
     秒で きめると、ゆっくり 走らせた とき 車間も つまって
     文字が 団子に なって しまう。
     はじめの 値は 字の 大きさ ＝ ちょうど つながって 見える あき。 */
  if(train && P.gapPx == null){
    const c0 = train.chars[0];
    const sz = (c0.text && c0.text.size) || 100;
    P.gapPx = Math.round(sz * (c0.scaleX == null ? 1 : c0.scaleX));
  }

  const len = Math.round(pathLength(pts));
  const info = document.createElement('div');
  info.className = 'empty';
  info.style.textAlign = 'left';
  const showInfo = () => {
    info.textContent = (train
        ? ('🚂 ' + train.chars.length + '文字が この みちを 通ります。')
        : ('「' + l.name + '」が この みちを 通ります。')) + NL
      + 'みちの 長さ ' + len + 'ドット／' + P.dur.toFixed(1) + '秒'
      + '（1秒に ' + Math.round(len / Math.max(0.1, P.dur)) + 'ドット）'
      + (train
        ? (NL + '車間 ' + Math.round(P.gapPx || 0) + 'ドット'
             + '（' + ((P.gapPx || 0) / Math.max(1, len) * P.dur).toFixed(2) + '秒 おくれ）'
             + NL + '最後の 字が 着くのは '
             + (P.dur + (P.gapPx || 0) / Math.max(1, len) * P.dur * (train.chars.length - 1)).toFixed(1) + '秒後'
             + ((P.gapPx || 0) * (train.chars.length - 1) > len
                ? (NL + '⚠ 車間が みちより 長いです。みちを 長く するか 車間を せまく。')
                : ''))
        : '');
  };
  showInfo();
  box.appendChild(info);

  /* みちの 見本 */
  const cv = document.createElement('canvas');
  cv.width = 260; cv.height = 150;
  cv.className = 'pathprev';
  box.appendChild(cv);
  (function(){
    const g = cv.getContext('2d');
    g.fillStyle = '#FFFEF7'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = '#1E1C14'; g.lineWidth = 2.5;
    g.strokeRect(1.5, 1.5, cv.width - 3, cv.height - 3);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(p => {
      x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y);
      x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y);
    });
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    const k = Math.min((cv.width - 26) / w, (cv.height - 26) / h);
    const ox = (cv.width - w * k) / 2 - x0 * k;
    const oy = (cv.height - h * k) / 2 - y0 * k;
    g.beginPath();
    pts.forEach((p, i) => {
      const x = p.x * k + ox, y = p.y * k + oy;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    });
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = 5; g.strokeStyle = '#F2A0B8'; g.stroke();
    // 打つ ところ
    const road = resample(pts, Math.max(2, Math.min(120, P.count)));
    road.forEach((p) => {
      g.beginPath(); g.arc(p.x * k + ox, p.y * k + oy, 3, 0, 7);
      g.fillStyle = '#1E1C14'; g.fill();
    });
  })();

  box.appendChild(slider('何秒で 通る', () => P.dur, v => { P.dur = v; showInfo(); },
    0.2, 20, 0.1, v => v.toFixed(1) + '秒'));
  box.appendChild(slider('キーフレームの こまかさ', () => P.count, v => P.count = v,
    4, 80, 2, v => Math.round(v) + 'コ'));

  /* ---- 頭の むき ----
     ふたつ ある。
       ・そのまま  … ずっと 同じ むきの まま すべって いく
       ・むきを かえる … 進む ほうへ 頭を むけて 進む（車・魚・矢）
     どちらが ほしいかは 絵しだい なので、えらべる ように して ある。 */
  const reopen = () => { if(closeFn) closeFn(); onChange(); setTimeout(() => reopenPath(), 0); };

  box.appendChild(heading('頭の向き'));
  const ors = document.createElement('div');
  ors.className = 'rowbtns';
  [['そのまま', false], ['進む むきに むける', true]].forEach(([lb, on]) => {
    const b = button(lb, () => { P.orient = on; reopen(); });
    b.style.flex = '1';
    b.classList.toggle('on', !!P.orient === on);
    ors.appendChild(b);
  });
  box.appendChild(ors);

  if(P.orient){
    /* 絵の どっちが「前」か。
       右むきに かいた 絵なら 右、上むきに かいた 絵（ロケットなど）なら 上。 */
    const fr = document.createElement('div');
    fr.className = 'rowbtns';
    fr.style.flexWrap = 'wrap';
    [['▶ 右', 0], ['▲ 上', -90], ['◀ 左', 180], ['▼ 下', 90]].forEach(([lb, off]) => {
      const b = button(lb, () => { P.orientOff = off; reopen(); });
      b.style.flex = '0 0 22%';
      b.classList.toggle('on', (P.orientOff || 0) === off);
      fr.appendChild(b);
    });
    box.appendChild(field('絵の 前は どっち', fr));
  }

  const on2 = document.createElement('div');
  on2.className = 'empty';
  on2.style.textAlign = 'left';
  on2.textContent = P.orient
    ? ('進む ほうへ 頭を むけて 進みます。' + NL
       + 'まがり角でも 頭が ついて まわります。' + NL
       + '「前は どっち」は、絵が もともと むいて いる ほうを えらんで ください。')
    : ('ずっと 同じ むきの まま 進みます。' + NL
       + '足が 下、頭が 上の まま すべって いきます。');
  box.appendChild(on2);

  /* ---- 列車の ときだけ 出す ---- */
  if(train){
    box.appendChild(heading('🚂 列車の きまり'));
    box.appendChild(slider('車間（字と 字の あき）', () => P.gapPx,
      v => { P.gapPx = v; showInfo(); }, 0, Math.max(200, Math.round(len)), 5,
      v => v < 2 ? 'かさねる（いっせいに）' : Math.round(v) + 'ドット'));

    box.appendChild(btnRow(
      button(P.only ? '✅ 走って いる あいだだけ 出す' : '⬜ 走って いる あいだだけ 出す', () => {
        P.only = !P.only;
        reopen();
      })
    ));
    box.appendChild(slider('文字の 残像', () => P.mb || 0, v => P.mb = v, 0, 1, 0.05,
      v => v < 0.03 ? 'なし（くっきり）'
         : (Math.round(v * 100) + '%（' + (0.5 + 2.5 * v).toFixed(1) + 'コマ）')));
    const bn = document.createElement('div');
    bn.className = 'empty';
    bn.style.textAlign = 'left';
    bn.textContent = '車間は「みちの 上の あき」なので、' + NL
      + '何秒で 通るかを かえても ならびは くずれません。' + NL
      + NL
      + 'はやく 走らせる ほど 文字は ぶれます。' + NL
      + 'ぶれの 長さは「はやさ × 残像の 長さ」。' + NL
      + '読ませたい ときは 残像を 0 に するか、' + NL
      + '「何秒で 通る」を のばして ください。' + NL
      + '秒を 2ばいに すると ぶれは 半分に なります。';
    box.appendChild(bn);
    const tn = document.createElement('div');
    tn.className = 'empty';
    tn.style.textAlign = 'left';
    tn.textContent = '走って いる あいだだけ 出す ＝ 出るまえ・着いたあとは' + NL
      + '消えます。切ると、はしっこに 文字が たまります。';
    box.appendChild(tn);
  }

  const es = document.createElement('div');
  es.className = 'rowbtns';
  es.style.flexWrap = 'wrap';
  [['まっすぐ', 'linear'], ['なめらか', 'smooth'],
   ['ゆっくり出る', 'in'], ['ゆっくり止まる', 'out']].forEach(([lb, key]) => {
    const b = button(lb, () => { P.ease = key; onChange(); });
    b.style.flex = '0 0 45%';
    b.classList.toggle('on', P.ease === key);
    es.appendChild(b);
  });
  box.appendChild(field('進み方', es));

  box.appendChild(btnRow(
    button('◆ この みちで うごかす', () => {
      apply(P);
      if(closeFn) closeFn();
    }),
    button('やめる', () => { if(closeFn) closeFn(); })
  ));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'いまの時間から はじまります。' + NL
    + '道のりで 等分に キーフレームを 打つので、まがり角でも 形が くずれません。';
  box.appendChild(note);
}

/* 列車の きまりを 切りかえた あと、同じ シートを 開き直す */
let reopenPath = () => {};
export function setPathReopener(fn){ reopenPath = fn; }


/* ================= できあがり =================
   書き出しが 終わったら、ここから ほぞんする。
   「きょうゆう」は 人が おした その場でしか ひらけないので、
   自動では よばずに ボタンに している。 */
export function buildDoneSheet(box, closeFn, info, save){
  const NL = String.fromCharCode(10);

  const head = document.createElement('div');
  head.className = 'empty';
  head.style.textAlign = 'left';
  head.textContent = 'できました！' + NL
    + info.name + '（' + info.mb + 'MB）';
  box.appendChild(head);

  if(info.canShare){
    box.appendChild(btnRow(
      button('📤 きょうゆう（カメラロールに ほぞん）', async () => {
        try{
          const r = await save('share');
          notify(r === 'cancel' ? 'やめました' : 'ほぞんしました');
          if(r !== 'cancel' && closeFn) closeFn();
        }catch(err){
          notify(err.message || 'ほぞんできませんでした');
        }
      })
    ));
    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = '出てきた 中から「ほぞん」や「フォトに ついか」を えらぶと'
      + NL + 'カメラロールに 入ります。';
    box.appendChild(t);
  } else {
    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = 'この 端末では「きょうゆう」が つかえません。' + NL
      + 'ダウンロードすると「ダウンロード」の中に 入ります。';
    box.appendChild(t);
  }

  box.appendChild(btnRow(
    button('⬇ ダウンロード', async () => {
      await save('download');
      notify('ダウンロードしました');
      if(closeFn) closeFn();
    }),
    button('とじる', () => { if(closeFn) closeFn(); })
  ));
}


/* ---------- 手描き風（ハンドドロウン） ----------
   紙に 何まいも 描いた アニメは、同じ絵でも 線が びみょうに ずれる。
   その ずれを まねる。

   だいじなのは「コマ数」。
   ずっと なめらかに ゆれると 手がきに 見えない。
   ぱっ ぱっ と 切りかわるから 手がきに 見える。 */
export function buildHand(box, l){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('✏ 手描き風'));

  const on = () => !!(l.hand && l.hand.on);
  const sw = document.createElement('button');
  sw.style.flex = '1';
  const paint = () => {
    sw.textContent = on() ? '✏ 手描き風 … オン' : '✏ 手描き風 … オフ';
    sw.classList.toggle('on', on());
  };
  paint();
  sw.addEventListener('click', () => {
    edit('手描き風', () => {
      if(on()) l.hand.on = false;
      else l.hand = Object.assign(newHand(), l.hand || {}, { on: true });
    });
    paint();
    onChange();
    rebuild();
  });
  box.appendChild(btnRow(sw));

  const body = document.createElement('div');
  box.appendChild(body);

  function rebuild(){
    body.textContent = '';
    if(!on()){
      const t = document.createElement('div');
      t.className = 'empty';
      t.style.textAlign = 'left';
      t.textContent = '線が ふるえて、紙に 描き直した ような 見た目に なります。'
        + NL + 'フォルダに かけると、中身ぜんぶが 1まいの絵として ゆれます。';
      body.appendChild(t);
      return;
    }
    const h = l.hand;

    body.appendChild(slider('線の ゆれ', () => h.amount, v => h.amount = v, 0, 1, 0.01,
      v => v < 0.01 ? 'なし' : Math.round(v * 100) + '%'));
    body.appendChild(slider('ゆれの こまかさ', () => h.detail, v => h.detail = v, 0, 1, 0.05,
      v => v < 0.2 ? 'ざっくり' : v > 0.8 ? 'こまかい' : 'ふつう'));
    body.appendChild(slider('紙の ずれ', () => h.wobble, v => h.wobble = v, 0, 1, 0.01,
      v => v < 0.01 ? 'なし' : Math.round(v * 100) + '%'));

    /* コマ数。ここが 手がきらしさの もと。
       8コマ／秒 は テレビアニメの「3コマ うち」に ちかい。 */
    const fpsRow = document.createElement('div');
    fpsRow.className = 'rowbtns';
    [[4, '4'], [6, '6'], [8, '8'], [12, '12'], [24, '24']].forEach(([n, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.flex = '1';
      b.classList.toggle('on', (h.fps || 8) === n);
      b.addEventListener('click', () => {
        edit('コマ数', () => h.fps = n);
        onChange();
        rebuild();
      });
      fpsRow.appendChild(b);
    });
    body.appendChild(field('コマ数（1秒に）', fpsRow));

    const st = document.createElement('button');
    st.style.flex = '1';
    const paintSt = () => {
      st.textContent = h.still ? '🎞 うごきも コマ落とし … オン' : '🎞 うごきも コマ落とし … オフ';
      st.classList.toggle('on', !!h.still);
    };
    paintSt();
    st.addEventListener('click', () => {
      edit('コマ落とし', () => h.still = !h.still);
      paintSt();
      onChange();
    });
    body.appendChild(btnRow(st));

    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = '「うごきも コマ落とし」を オンに すると、'
      + NL + 'このレイヤーの うごき ぜんぶが コマ数の きざみに なります。'
      + NL + '（ぬるっと 動かず、パラパラ まんがに 近づく）';
    body.appendChild(t);
  }
  rebuild();
}


/* ================= ペイント =================
   ペンで 書いた ものは「点の ならび」で おぼえる。
   書いた 順が のこるので、その順に 出す ことが できる。
   （情熱大陸の 名前みたいに、書いている ように 見せられる） */
let onPaint = () => {};
export function setPainter(fn){ onPaint = fn; }

/* つなぎ方の 画面は main が ひらく（シートの 出しかたを 知っているのは main） */
let askEase = () => {};
export function setEaseAsker(fn){ askEase = fn; }

export function buildPaintSheet(box, closeFn){
  const NL = String.fromCharCode(10);
  const l = selected();

  box.appendChild(heading('新しいレイヤー'));
  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'ペイントの かみ … すけたまま。上に かさねて 書きこめます。' + NL
    + 'いろの かみ … ぜんたいを 1つの 色で ぬります。';
  box.appendChild(note);

  box.appendChild(btnRow(
    button('✏ ペイントの かみ', () => {
      const made = {};
      edit('ペイントの かみ', () => {
        made.l = newPaintLayer('ペイント', S.proj.w, S.proj.h);
        S.proj.layers.unshift(made.l);
        S.sel = made.l.id;
      });
      notify('ペイントの かみを つくりました');
      onChange();
      if(closeFn) closeFn();
      onPaint();
    }),
    button('🎚 ちょうせいの かみ', () => {
      const made = {};
      edit('ちょうせいの かみ', () => {
        made.l = newAdjustLayer('ちょうせい', S.proj.w, S.proj.h);
        S.proj.layers.unshift(made.l);
        S.sel = made.l.id;
      });
      notify('下の ものに まとめて 効果を かける かみです');
      onChange();
      if(closeFn) closeFn();
    }),
    button('🟪 いろの かみ', () => {
      const made = {};
      edit('いろの かみ', () => {
        made.l = newSolidLayer('いろ', S.proj.w, S.proj.h, S.penColor);
        S.proj.layers.unshift(made.l);
        S.sel = made.l.id;
      });
      notify('いろの かみを つくりました');
      onChange();
      if(closeFn) closeFn();
    })
  ));

  if(!l){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = 'レイヤーを えらぶと つづきが 出ます';
    box.appendChild(e);
    return;
  }

  if(l.kind === 'solid'){
    box.appendChild(heading('カラー'));
    box.appendChild(colorPick('かみの色', () => l.color || '#F2A0B8',
      v => { l.color = v; paintDirty(l); }));
    return;
  }

  if(l.kind !== 'paint'){
    const e = document.createElement('div');
    e.className = 'empty';
    e.style.textAlign = 'left';
    e.textContent = '「' + l.name + '」は ペイントの かみでは ありません。' + NL
      + '上の ボタンで かみを つくるか、' + NL
      + 'ペイントの かみを えらんでね。';
    box.appendChild(e);
    return;
  }

  /* ---- ペンの 設定 ---- */
  box.appendChild(heading('ペン'));
  box.appendChild(colorPick('ペンの色', () => S.penColor, v => { S.penColor = v; }));
  box.appendChild(slider('ふとさ', () => S.penWidth, v => S.penWidth = v, 1, 80, 1,
    v => Math.round(v) + 'px'));
  box.appendChild(btnRow(
    button('✏ かきはじめる', () => { if(closeFn) closeFn(); onPaint(); })
  ));

  /* ---- 書いた 順に 出す ---- */
  box.appendChild(heading('✍ 描いた順に 表示'));
  const n = (l.strokes || []).length;
  const len = Math.round(totalLen(l.strokes));
  const info = document.createElement('div');
  info.className = 'empty';
  info.style.textAlign = 'left';
  info.textContent = 'いま ' + n + 'ふで（長さ ' + len + 'ドット）あります。' + NL
    + '書いた 順に、書いている ように 出てきます。';
  box.appendChild(info);

  const on = () => !!(l.reveal && l.reveal.on);
  const sw = document.createElement('button');
  sw.style.flex = '1';
  const paintSw = () => {
    sw.textContent = on() ? '✍ 書いた順に 出す … オン' : '✍ 書いた順に 出す … オフ';
    sw.classList.toggle('on', on());
  };
  paintSw();
  sw.addEventListener('click', () => {
    edit('書いた順に 出す', () => {
      if(on()) l.reveal.on = false;
      else l.reveal = Object.assign(newReveal(), l.reveal || {}, { on: true });
      paintDirty(l);
    });
    paintSw();
    onChange();
    rebuild();
  });
  box.appendChild(btnRow(sw));

  const body = document.createElement('div');
  box.appendChild(body);

  function rebuild(){
    body.textContent = '';
    if(!on() || !n) return;
    const r = l.reveal;

    body.appendChild(slider('はじまり', () => r.start, v => { r.start = v; paintDirty(l); },
      0, Math.max(1, S.proj.duration), 0.1, v => v.toFixed(1) + '秒'));
    body.appendChild(slider('かかる時間', () => r.dur, v => { r.dur = v; paintDirty(l); },
      0.2, 20, 0.1, v => v.toFixed(1) + '秒'));

    body.appendChild(btnRow(
      button('⏱ いまの時間から', () => {
        edit('はじまりを あわせる', () => { r.start = +S.time.toFixed(2); paintDirty(l); });
        notify(r.start.toFixed(1) + '秒から 書きはじめます');
        onChange();
        rebuild();
      }),
      button('〰 つなぎ方', () => { openEase(r); })
    ));

    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = 'いまの つなぎ方 … ' + (EASES[r.ease] ? easeName(r.ease) : '自分で かいた線') + NL
      + 'まっすぐ に すると 同じ はやさで 書きます。' + NL
      + '（ゆっくり出る に すると はじめが のろのろ）';
    body.appendChild(t);
  }
  rebuild();

  function easeName(k){
    const f = EASE_LIST.find(e => e[0] === k);
    return f ? f[1] : k;
  }
  function openEase(r){
    askEase(r.ease, r.shape, (key, shape) => {
      edit('つなぎ方', () => { r.ease = key; if(shape) r.shape = shape; paintDirty(l); });
      onChange();
    });
  }
}


/* ---------- 🎞 パラパラ ----------
   フォルダの 中身を 1まいずつ 順ぐりに 見せる。
   ＝ 中の レイヤーが そのまま コマに なる。

   1つの レイヤーに コマを つめる やり方と ちがって、
   コマは 1まいずつ 別の レイヤーの まま。
   だから コマごとに 場所や 大きさを 変えられる。
   （たたんで おけば タイムラインは フォルダの 1行だけ） */
export function buildFlipSheet(box, back){
  const NL = String.fromCharCode(10);
  const l = selected();
  if(!l) return;
  backRow(box, back);

  /* まだ フォルダに なっていない … ☑ で えらんだ ものを まとめる */
  if(!isFolder(l)){
    const ids = S.pick.length ? [...S.pick] : [l.id];
    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = 'コマに したい 絵を ☑ で えらんでから おしてね。' + NL
      + 'えらんだ 絵が 上から 順に コマに なります。' + NL + NL
      + 'いま えらんでいる … ' + ids.length + 'まい';
    box.appendChild(t);
    box.appendChild(btnRow(
      button('🎞 えらんだ ' + ids.length + 'まいを パラパラにする', () => {
        if(ids.length < 2) return notify('☑ で 2まい いじょう えらんでね');
        const made = {};
        edit('パラパラにする', () => {
          made.f = groupInto(S.proj, ids, S.time, 'パラパラ');
          if(made.f) made.f.flip = newFlip();
        });
        if(!made.f) return notify('まとめられませんでした');
        S.pick = [];
        S.sel = made.f.id;
        notify(ids.length + 'まいの パラパラに しました');
        onChange();
      })
    ));
    return;
  }

  const mem = membersOf(S.proj, l);
  const n = mem.length;

  const on = () => isFlip(l);
  const sw = document.createElement('button');
  sw.style.flex = '1';
  const paintSw = () => {
    sw.textContent = on() ? '🎞 パラパラ … オン' : '🎞 パラパラ … オフ';
    sw.classList.toggle('on', on());
  };
  paintSw();
  sw.addEventListener('click', () => {
    edit('パラパラ', () => {
      if(on()) l.flip.on = false;
      else l.flip = Object.assign(newFlip(), l.flip || {}, { on: true });
    });
    paintSw();
    onChange();
    rebuild();
  });
  box.appendChild(btnRow(sw));

  const head = document.createElement('div');
  head.className = 'empty';
  head.style.textAlign = 'left';
  head.textContent = '「' + l.name + '」の 中身 ' + n + 'まいが コマに なります。' + NL
    + '上に あるものが 1コマめ。' + NL
    + 'コマの 入れかえは タイムラインで レイヤーを 上下に 動かして。';
  box.appendChild(head);

  const body = document.createElement('div');
  box.appendChild(body);

  function rebuild(){
    body.textContent = '';
    if(!on()) return;
    if(n < 2){
      const e = document.createElement('div');
      e.className = 'empty';
      e.style.textAlign = 'left';
      e.textContent = 'コマが たりません。フォルダに 絵を 入れてね。';
      body.appendChild(e);
      return;
    }
    const f = l.flip;

    /* 「1コマ 何秒」より「1秒に 何コマ」の ほうが 分かりやすい。
       8コマ／秒 は テレビアニメの「3コマ うち」に ちかい。 */
    body.appendChild(slider('1秒に 何コマ',
      () => Math.round(1 / f.spf),
      v => { f.spf = 1 / Math.max(1, v); },
      1, 24, 1, v => Math.round(v) + 'コマ'));

    const one = document.createElement('div');
    one.className = 'empty';
    one.style.textAlign = 'left';
    one.textContent = '1コマ ' + f.spf.toFixed(3) + '秒　'
      + '' + n + 'コマで ひとまわり ' + (f.spf * n).toFixed(2) + '秒';
    body.appendChild(one);

    body.appendChild(slider('はじまり', () => f.start, v => f.start = v,
      0, Math.max(1, S.proj.duration), 0.05, v => v.toFixed(2) + '秒'));

    const modeRow = document.createElement('div');
    modeRow.className = 'rowbtns';
    [['loop', '🔁 ずっと'], ['once', '➡ 1回だけ'], ['ping', '🔄 往復']].forEach(([k, label]) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.style.flex = '1';
      b.classList.toggle('on', (f.mode || 'loop') === k);
      b.addEventListener('click', () => {
        edit('パラパラの 出しかた', () => f.mode = k);
        onChange();
        rebuild();
      });
      modeRow.appendChild(b);
    });
    body.appendChild(field('出しかた', modeRow));

    body.appendChild(btnRow(
      button('⏱ いまの時間から', () => {
        edit('はじまりを あわせる', () => { f.start = +S.time.toFixed(2); });
        notify(f.start.toFixed(2) + '秒から はじめます');
        onChange();
        rebuild();
      })
    ));

    const now = flipIndex(f, n, S.time);
    const t = document.createElement('div');
    t.className = 'empty';
    t.style.textAlign = 'left';
    t.textContent = 'いまの 時間（' + S.time.toFixed(2) + '秒）は '
      + (now + 1) + 'コマめ … ' + (mem[now] ? mem[now].name : '') + NL
      + '1回だけ に すると、さいごの コマで 止まります。';
    body.appendChild(t);
  }
  rebuild();
}


/* ---------- ここから ここまで 出す ----------
   タイムラインの ⟨ ⟩ を 引っぱるのが 本すじ。
   ここでは いまの ぐあいを 見せて、けせる ように するだけ。 */
let onSpan = () => {};
export function setSpanner(fn){ onSpan = fn; }

let onWarp = () => {};
export function setWarper(fn){ onWarp = fn; }

/* ---------- ワープ・自由変形 ----------
   絵の上に「あみの目（かご）」を かぶせて 引っぱる。
   骨（パペットピン）が「うごかす」ための ものなのに対して、
   こちらは「形を ととのえる」ための もの。 */
export function warpRow(box, l, closeFn){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🫳 ワープ・自由変形'));

  const t = document.createElement('div');
  t.className = 'empty';
  t.style.textAlign = 'left';
  t.textContent = '自由変形 … 赤い 四すみを 引っぱって 形を 変える' + NL
    + 'ワープ … むらさきの あみの目を つまんで 引っぱる' + NL
    + 'かためる … 筆で なぞった ところは かたまりに なって、' + NL
    + '　　　　　 つまむと まるごと 持ち上がります' + NL
    + (l.cage ? 'いま ゆがめて います。' : 'まだ さわって いません。')
    + (isFolder(l)
        ? NL + 'フォルダは 中身を 1まいに まとめてから ゆがめます。'
        : NL + 'ゆがめた 形の 上に、そのまま パペットピン（骨）で')
    + NL + '動きを つけられます。形を あとから 直しても'
    + NL + '動きは そのまま のこります。';
  box.appendChild(t);

  box.appendChild(btnRow(
    button('🫳 ワープ・自由変形', () => { if(closeFn) closeFn(); onWarp(l); })
  ));
}

/* ---------- ⏳ 時間を いじる（AEの タイムリマップ） ----------
   「その 時こくに、中みの 何秒めを 見せるか」を キーフレームで きめる。
   おそく する・止める・ぎゃくに 流す が できる。
   フォルダに かけると 中身も いっしょに その 時間で 動く。 */
export function remapRow(box, l){
  const NL = String.fromCharCode(10);
  const dur = S.proj.duration;
  const on = () => !!(l.remap && l.tracks && l.tracks.time && l.tracks.time.length);

  box.appendChild(heading('⏳ タイムリマップ'));

  const sw = button('', () => {
    edit('時間いじり', () => {
      if(on()){ l.remap = false; }
      else {
        l.remap = true;
        if(!l.tracks || !l.tracks.time || !l.tracks.time.length){
          // はじめは そのまま（1秒＝1秒）
          setPin(l, 'time', 0, 0, 'linear');
          setPin(l, 'time', dur, dur, 'linear');
        }
      }
    });
    notify(on() ? 'この レイヤーの 時間を いじれます' : '時間いじりを やめました');
    onChange();
    openLayer();
  });
  sw.textContent = (on() ? '✅' : '⬜') + ' 時間を いじる';
  sw.classList.toggle('on', on());
  box.appendChild(btnRow(sw));

  if(!on()){
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = 'オンに すると「いま 中みの 何秒めを 見せるか」を' + NL
      + 'キーフレームで きめられます。止める・ゆっくり・ぎゃく回し が できます。';
    box.appendChild(n);
    return;
  }

  /* いまの 時こくで 見せて いる「中みの 時こく」 */
  const now = () => {
    const k = (l.tracks || {}).time;
    return k && k.length ? channelValue(l, 'time', S.time) : S.time;
  };
  const sl = document.createElement('input');
  sl.type = 'range'; sl.min = 0; sl.max = dur; sl.step = 0.01; sl.value = now();
  const val = document.createElement('span');
  val.className = 'val';
  const show = () => { val.textContent = (+sl.value).toFixed(2) + '秒めを 見せる'; };
  show();
  sl.addEventListener('pointerdown', () => { holdSheet(true); beginEdit('見せる 時こく'); });
  guardSlide(sl, () => {
    setPin(l, 'time', S.time, +sl.value, 'linear');
    show();
    onChange();
  });
  sl.addEventListener('change', () => { holdSheet(false); commitEdit(); });
  box.appendChild(field('いま 見せる ところ', sl, val));

  const setKeys = (label, pairs, msg) => button(label, () => {
    edit(label, () => {
      if(l.tracks) delete l.tracks.time;
      pairs.forEach(([t, v]) => setPin(l, 'time', t, v, 'linear'));
    });
    notify(msg);
    onChange();
    openLayer();
  });

  box.appendChild(btnRow(
    setKeys('⏸ ここから 止める', [[0, 0], [S.time, S.time], [dur, S.time]],
            'この あと 絵が 止まります'),
    setKeys('↩ ぎゃく回し', [[0, dur], [dur, 0]], 'うしろから 流れます')
  ));
  box.appendChild(btnRow(
    setKeys('🐢 半分の はやさ', [[0, 0], [dur, dur / 2]], 'ゆっくりに なります'),
    setKeys('🐇 2ばいの はやさ', [[0, 0], [dur, dur * 2]], 'はやくなります'),
    setKeys('もとに もどす', [[0, 0], [dur, dur]], 'そのままの はやさに もどしました')
  ));

  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = 'キーフレームは タイムラインに 出る ので、あとから 引っぱって' + NL
    + '早さを 変えられます。コマ（パラパラ）にも かかります。' + NL
    + 'フォルダに かけると、中身 ぜんぶが その 時間で 動きます。';
  box.appendChild(note);
}

export function spanRow(box, l, closeFn){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('⏱ イン点・アウト点'));

  const t = document.createElement('div');
  t.className = 'empty';
  t.style.textAlign = 'left';
  t.textContent = (l.span
    ? (l.span.from || 0).toFixed(2) + '秒 〜 ' + (l.span.to == null ? 'さいご まで' : l.span.to.toFixed(2) + '秒') + ' だけ 出します。'
    : 'ずっと 出しています。')
    + NL + '「長さを 調節」を おすと、タイムラインに ⟨ ⟩ が 出ます。'
    + NL + 'フォルダに かけると 中身ごと 出たり 消えたり します。';
  box.appendChild(t);

  box.appendChild(btnRow(
    button('⟨⟩ 長さを 調節', () => { if(closeFn) closeFn(); onSpan(l); })
  ));

  if(l.span){
    box.appendChild(btnRow(
      button('⏱ いまの時間から', () => {
        edit('出す ところ', () => { l.span.from = Math.min(+S.time.toFixed(2), (l.span.to == null ? S.proj.duration : l.span.to) - 0.05); });
        notify('ここから 出します');
        onChange();
      }),
      button('⏱ いまの時間まで', () => {
        edit('出す ところ', () => { l.span.to = Math.max(+S.time.toFixed(2), (l.span.from || 0) + 0.05); });
        notify('ここまで 出します');
        onChange();
      }),
      button('ずっと 出す', () => {
        edit('ずっと 出す', () => { l.span = null; });
        notify('ずっと 出すように しました');
        onChange();
      })
    ));
  }
}


/* ================= 🙋 キャラの しぐさ・🦴 パーツの うごき =================
   ミニSpine の「よくある動き」を この 道具の キーフレームで つける。
   いまの 時こくから 1回ぶん（くり返しは 回数を えらぶ）。 */
let shigusaReps = 1;

function repsRow(box, durOf){
  const row = document.createElement('div');
  row.className = 'rowbtns';
  const opts = [[1, '1回'], [3, '3回'], [0, '最後まで']];
  const btns = opts.map(([n, label]) => {
    const b = button(label, () => { shigusaReps = n; btns.forEach((x, i) => x.classList.toggle('on', opts[i][0] === n)); });
    b.classList.toggle('on', shigusaReps === n);
    row.appendChild(b);
    return b;
  });
  box.appendChild(heading('くり返し'));
  box.appendChild(row);
  return (item) => shigusaReps > 0 ? shigusaReps
    : Math.max(1, Math.floor((S.proj.duration - S.time) / item.dur + 1e-6));
}

function shigusaGrid(box, list, run){
  const wrap = document.createElement('div');
  wrap.className = 'presets';
  list.forEach(p => {
    const b = document.createElement('button');
    b.className = 'preset';
    b.title = p.name + '（1回 ' + p.dur + '秒）';
    const fig = document.createElement('span');
    fig.className = 'pfig emo';
    fig.textContent = p.icon;
    const t = document.createElement('span');
    t.className = 'pname';
    t.textContent = p.name;
    b.append(fig, t);
    b.addEventListener('click', () => run(p));
    wrap.appendChild(b);
  });
  box.appendChild(wrap);
}

export function buildShigusaSheet(box, back){
  const NL = String.fromCharCode(10);
  const l = selected();
  backRow(box, back);
  const root = l ? charRoot(S.proj, l, rigRootOf) : null;
  const B = root ? findParts(S.proj, root) : null;
  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  if(!root || (B.head === B.body && !B.armR && !B.armL && B.body === root && !root.rigRole)){
    note.textContent = 'キャラ まるごとの しぐさです。' + NL
      + 'さきに「🏃 うごき追加」で 頭・体・うで を 見つけて おいてね' + NL
      + '（PSD の レイヤー名から さがします）。';
    box.appendChild(note);
    return;
  }
  const got = [B.head !== B.body && '頭', B.body.rigRole && '体',
               (B.armR || B.armL) && 'うで', B.hair.length && '髪', B.eyes.length && '目'].filter(Boolean);
  note.textContent = '「' + root.name + '」に つけます。見つけた ところ: ' + (got.join('・') || 'なし（まるごと 動きます）') + NL
    + 'いまの 時こく（' + S.time.toFixed(2) + '秒）から はじまります。';
  box.appendChild(note);
  const repsOf = repsRow(box);
  motionOpts(box, SHIGUSA_OPT, B.hair.length ? '髪 ' + B.hair.length + 'まい' : '髪が 見つかりません（名前に「髪」を）');
  box.appendChild(heading('しぐさ'));
  shigusaGrid(box, SHIGUSA, (item) => {
    const n = repsOf(item);
    edit('しぐさ: ' + item.name, () => applyShigusa(S.proj, root, item, S.time, n));
    if(S.time + item.dur * n > S.proj.duration + 1e-3){
      notify(item.name + 'を つけました（動画の 長さより 先まで あります）');
    }else notify(item.name + 'を つけました');
    onChange();
  });
}

export function buildPartsSheet(box, back){
  const NL = String.fromCharCode(10);
  const l = selected();
  backRow(box, back);
  if(!l || l.kind === 'cam' || l.kind === 'audio'){
    const e = document.createElement('div');
    e.className = 'empty';
    e.textContent = '動かす 絵を えらんでね';
    box.appendChild(e);
    return;
  }
  const note = document.createElement('div');
  note.className = 'empty';
  note.style.textAlign = 'left';
  note.textContent = '「' + l.name + '」だけに つけます。' + NL
    + 'まわる 中心（じく）が 付け根に ある と それらしく なります（しっぽ・うで・髪）。' + NL
    + '「先まで」は 子の レイヤーにも おくれて つきます。';
  box.appendChild(note);
  const repsOf = repsRow(box);
  box.appendChild(heading('パーツの うごき'));
  shigusaGrid(box, PARTS, (item) => {
    const n = repsOf(item);
    edit('うごき: ' + item.name, () => applyPart(S.proj, l, item, S.time, n));
    notify(item.name + 'を つけました');
    onChange();
  });
}


/* ================= 🔤 動く文字（動画工房の 1文字ずつ 動く 文字） =================
   えらんで いる のが 動く文字 なら 直す 画面だけ 出す（true を かえす）。 */
function mojiSelect(label, list, get, set){
  const sel = document.createElement('select');
  list.forEach(([k, name]) => {
    const o = document.createElement('option');
    o.value = k; o.textContent = name;
    if(k === get()) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => { edit(label + 'を かえる', () => set(sel.value)); onChange(); });
  return field(label, sel);
}
/* 書たいの 見本：大きい 入れこみ フォントは 絵で、ほかは その 書たいで 名前を 書く */
const fontImg = k => MJ_BUNDLED.some(b => b[0] === k) ? 'fonts/preview/' + k + '.png' : null;
const fontFam = k => {
  if(!k) return null;
  const f = FONTS.find(x => x.key === k);
  return f ? f.css : mjFamily(k);
};
function fontField(label, list, get, set, fam = fontFam, weight){
  return field(label, fontPick({ list, get, set, fam, img: fontImg, weight }));
}
/* 動画工房の 文字パネルと おなじ 項目（しくみ・字くばり・いろと かざり） */
let mjHsOpen = false;
function mojiTog(T, label, key, on = '✓ ', after){
  const b = button((T[key] ? on : '') + label, () => {
    edit(label, () => { T[key] = !T[key]; if(after) after(); }); onChange();
  });
  b.classList.toggle('on', !!T[key]);
  return b;
}
function mojiDougaCards(box, T){
  box.appendChild(btnRow(mojiTog(T, 'たて書き', 'vertical')));
  box.appendChild(mojiSelect('ふとさ', [['400', 'ほそい'], ['700', 'ふつう'], ['800', 'ふとい'], ['900', 'いちばん ふとい']],
    () => String(T.weight || 800), v => { T.weight = +v; }));
  if(!T.vertical) box.appendChild(mojiSelect('よせ', [['center', 'まんなか'], ['left', 'ひだり'], ['right', 'みぎ']],
    () => T.align || 'center', v => { T.align = v; }));

  box.appendChild(heading('字くばり'));
  box.appendChild(slider('文字づめ', () => T.tsume || 0, v => { T.tsume = v; }, 0, 1, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('字あき', () => T.tracking || 0, v => { T.tracking = v; }, -0.3, 1, 0.01, v => v.toFixed(2) + 'em'));
  box.appendChild(slider('行あき', () => T.lineGap || 1.32, v => { T.lineGap = v; }, 0.9, 2.4, 0.02, v => v.toFixed(2)));
  if(!T.vertical) box.appendChild(slider('カーブ', () => T.curve || 0, v => { T.curve = v; }, -100, 100, 1, v => String(Math.round(v))));
  box.appendChild(slider('かたむき よこ', () => T.skewH || 0, v => { T.skewH = v; }, -45, 45, 1, v => Math.round(v) + '°'));
  box.appendChild(slider('かたむき たて', () => T.skewV || 0, v => { T.skewV = v; }, -45, 45, 1, v => Math.round(v) + '°'));
  box.appendChild(field('反転', btnRow(mojiTog(T, 'よこ', 'flipH'), mojiTog(T, 'たて', 'flipV'))));

  box.appendChild(heading('いろ と かざり'));
  box.appendChild(field('配色', btnRow((() => {
    const b = button(mjHsOpen ? 'とじる' : '見本から えらぶ', () => { mjHsOpen = !mjHsOpen; onChange(); });
    b.classList.toggle('on', mjHsOpen); return b;
  })())));
  if(mjHsOpen) box.appendChild(haishokuPicker(p => {
    edit('配色を えらぶ', () => {
      T.color = p.text; T.stroke = p.stroke; T.color2 = p.acc[1];
      T.glowColor = p.acc[1]; T.shadowColor = p.bg[0]; T.bgColor = p.bg[1];
      if(!T.sw) T.sw = 8;
    });
    onChange();
  }));
  box.appendChild(field('グラデ', btnRow(mojiTog(T, 'あり', 'grad', ''))));
  if(T.grad){
    box.appendChild(colorPick('もう ひとつの 色', () => T.color2 || '#E1DD60', v => { T.color2 = v; }));
    box.appendChild(slider('グラデの むき', () => T.gradDir === undefined ? 90 : T.gradDir, v => { T.gradDir = v; }, -180, 180, 5, v => Math.round(v) + '°'));
  }
  box.appendChild(field('かげ', btnRow(mojiTog(T, 'あり', 'shadowOn', ''))));
  if(T.shadowOn){
    box.appendChild(colorPick('かげの 色', () => T.shadowColor || '#1E1C14', v => { T.shadowColor = v; }));
    box.appendChild(slider('かげ よこ', () => T.shadowX === undefined ? 6 : T.shadowX, v => { T.shadowX = v; }, -60, 60, 1, v => Math.round(v) + 'px'));
    box.appendChild(slider('かげ たて', () => T.shadowY === undefined ? 8 : T.shadowY, v => { T.shadowY = v; }, -60, 60, 1, v => Math.round(v) + 'px'));
    box.appendChild(slider('かげ ぼかし', () => T.shadowBlur || 0, v => { T.shadowBlur = v; }, 0, 60, 1, v => Math.round(v) + 'px'));
  }
  box.appendChild(field('ひかり', btnRow(mojiTog(T, 'あり', 'glowOn', ''))));
  if(T.glowOn){
    box.appendChild(colorPick('ひかりの 色', () => T.glowColor || '#E1DD60', v => { T.glowColor = v; }));
    box.appendChild(slider('ひかりの 強さ', () => T.glowSize || 18, v => { T.glowSize = v; }, 0, 80, 1, v => Math.round(v) + 'px'));
  }
  box.appendChild(field('ふだ地', btnRow(mojiTog(T, 'あり', 'bgOn', ''))));
  if(T.bgOn) box.appendChild(colorPick('ふだ地の 色', () => T.bgColor || '#E1DD60', v => { T.bgColor = v; }));
}
/* 動画工房の「もじの うごき」「出る 順番」の のこり（拍の 尺・うごきかた・きょり・きまり） */
function mojiMoveCards(box, T){
  const beatUnits = [['0', '秒で きめる'], ['0.25', '16ぶん'], ['0.5', '8ぶん'], ['1', '1拍'], ['2', '2拍'], ['4', '1小節']];
  box.appendChild(mojiSelect('出る 尺', beatUnits, () => String(T.inBeat || 0), v => { T.inBeat = +v; }));
  box.appendChild(mojiSelect('消える 尺', beatUnits, () => String(T.outBeat || 0), v => { T.outBeat = +v; }));
  box.appendChild(mojiSelect('うごきかた', MJ_EASES, () => T.ease || 'auto', v => { T.ease = v; }));
  box.appendChild(slider('きょり', () => T.dist || 0, v => { T.dist = v; }, 0, 1200, 10, v => Math.round(v) + 'px'));
  if((T.dist || 0) > 0) box.appendChild(slider('むき', () => T.angle === undefined ? 90 : T.angle, v => { T.angle = v; }, -180, 180, 5, v => Math.round(v) + '°'));
  box.appendChild(slider('うごきの あと', () => T.mblur || 0, v => { T.mblur = v; }, 0, 1, 0.05, v => Math.round(v * 100) + '%'));
  const PRE = [
    ['うたの 字幕', { fxIn: 'up', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .03, inBeat: 0, inDur: .35, outDur: .25, ease: 'out', dist: 0 }],
    ['拍で はずむ', { fxIn: 'pop', fxOut: 'fade', fxLoop: 'bounce', unit: 'char', order: 'fwd', stagger: .04, loopAmt: 1, inBeat: .5, ease: 'auto' }],
    ['どんと 出す', { fxIn: 'zoomout', fxOut: 'zoomin', fxLoop: 'zoombeat', unit: 'all', stagger: 0, inBeat: .25, ease: 'back' }],
    ['タイプ', { fxIn: 'type', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .07 }],
    ['ちらばる', { fxIn: 'scatter', fxOut: 'scatter', fxLoop: 'none', unit: 'char', order: 'random', stagger: .02, inBeat: 1 }],
    ['ゆらゆら', { fxIn: 'fade', fxOut: 'fade', fxLoop: 'wave', unit: 'char', order: 'fwd', stagger: .03, loopAmt: 1 }],
    ['まん中から', { fxIn: 'slide', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'center', stagger: .03, dist: 300, angle: 90, ease: 'out' }],
    ['よこに ながれる', { fxIn: 'slide', fxOut: 'fade', fxLoop: 'none', unit: 'char', order: 'fwd', stagger: .025, dist: 500, angle: 0, ease: 'out' }],
    ['うごかない', { fxIn: 'none', fxOut: 'none', fxLoop: 'none' }]
  ];
  const r = btnRow(...PRE.map(([n, pr]) => button(n, () => { edit('きまり: ' + n, () => { Object.assign(T, pr); }); onChange(); })));
  r.classList.add('wrap');
  box.appendChild(field('きまり', r));
}
function mojiSection(box, withLyrics){
  const NL = String.fromCharCode(10);
  const cur = selected();
  if(cur && cur.kind === 'moji'){
    const T = cur.moji;
    box.appendChild(heading('🔤 文字（動画工房と おなじ）'));
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '出る・消える 時こくは タイムラインの「出す ところ」で きめます。' + NL
      + 'うごきは 下の「うごき」から。うごかさない ときは きまりの「うごかない」。';
    box.appendChild(n);
    const ta = document.createElement('textarea');
    ta.value = T.str; ta.rows = 2; ta.className = 'textin';
    ta.addEventListener('change', () => { edit('文字を かえる', () => { T.str = ta.value; }); onChange(); });
    box.appendChild(field('もじ', ta));
    box.appendChild(fontField('書たい', mjFonts(), () => T.font, async v => {
      await fontReady(v);
      edit('書たいを かえる', () => { T.font = v; }); onChange();
    }, mjFamily));
    /* 自分の フォント（.ttf .otf .woff）。この 端末に のこる */
    const fin = document.createElement('input');
    fin.type = 'file'; fin.accept = '.ttf,.otf,.woff,.woff2,font/*'; fin.hidden = true;
    fin.addEventListener('change', async () => {
      const f = fin.files && fin.files[0]; if(!f) return;
      try{
        const key = await mjAddFont(f);
        edit('書たい', () => { T.font = key; });
        notify('フォント「' + f.name + '」を 入れました（この 端末に のこります）');
      }catch(e){ notify('この フォントは 読めませんでした'); }
      onChange();
    });
    box.appendChild(fin);
    const fontBtns = [button('📂 フォントを 読みこむ', () => fin.click())];
    if(T.font && T.font.startsWith('user:')) fontBtns.push(button('この フォントを けす', async () => {
      await mjRemoveFont(T.font);
      edit('書たい', () => { T.font = 'rounded'; });
      onChange();
    }));
    box.appendChild(btnRow(...fontBtns));
    box.appendChild(slider('大きさ', () => T.size, v => { T.size = v; }, 20, 400, 1, v => Math.round(v) + 'px'));
    box.appendChild(colorPick('文字の色', () => T.color, v => { T.color = v; }));
    box.appendChild(colorPick('ふちの色', () => T.stroke, v => { T.stroke = v; }));
    box.appendChild(slider('ふちの 太さ', () => T.sw, v => { T.sw = v; }, 0, 40, 1, v => Math.round(v) + 'px'));
    /* あ ひらがなだけ 小さく（漢字・カタカナは そのまま） */
    const kr = btnRow(...KANA_STEPS.map(([k, lb]) => {
      const b = button(lb, () => { edit('ひらがなの 大きさ', () => { T.kana = k; }); onChange(); });
      b.classList.toggle('on', Math.abs((T.kana || 1) - k) < 1e-3);
      return b;
    }));
    kr.classList.add('kanarow');
    box.appendChild(field('ひらがなだけ', kr));
    mojiDougaCards(box, T);
    const H = { slider, colorPick, button, btnRow, notify, orders: MJ_ORDERS,
      select: (label, list, get, set) => mojiSelect(label, list, get, set) };
    box.appendChild(heading('うごき（出かた・ずっと・消えかた）'));
    box.appendChild(mojiFxCard(T, H));
    mojiMoveCards(box, T);
    box.appendChild(heading('1文字ずつ'));
    box.appendChild(mojiCharCard(cur, H));
    return true;
  }
  box.appendChild(heading('🔤 動く文字（1文字ずつ）'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '1文字ずつ ぽんっと 出て、ゆれて、消える 文字です。' + NL
    + '出かた 50しゅ 以上・ずっと 30しゅ・消えかた 40しゅ。';
  box.appendChild(n);
  box.appendChild(btnRow(button('🔤 動く文字を つくる', () => {
    const made = {};
    edit('動く文字を つくる', () => {
      made.l = newMojiLayer(S.proj);
      made.l.span = { from: +S.time.toFixed(3), to: +Math.min(S.proj.duration, S.time + 3).toFixed(3) };
      S.proj.layers.unshift(made.l);
      S.sel = made.l.id;
    });
    notify('動く文字を つくりました。下で 文字と 動きを えらべます');
    onChange();
  })));

  if(withLyrics !== false) lyricsRow(box);
  return false;
}

function lyricsRow(box){
  const NL = String.fromCharCode(10);
  /* 歌詞を まとめて。1行 1まいの 動く文字に して、いまの 時こくから 順に ならべる。
     行の あたまに「12.5 」の ように 秒を 書くと その 時こくに 置く（動画工房と 同じ） */
  const lt = document.createElement('textarea');
  lt.rows = 4; lt.className = 'textin';
  lt.placeholder = '1行ずつ 書く' + NL + '12.5 秒を 書くと その 時こくに';
  box.appendChild(field('歌詞を まとめて', lt));
  const PB = (S.proj.beat && S.proj.beat.bpm > 0) ? S.proj.beat.bpm : 0;
  box.appendChild(slider('1行の 長さ', () => lyricEach, v => { lyricEach = v; }, 0.5, 8, 0.1,
    v => v.toFixed(1) + '秒' + (PB ? '（' + (v * PB / 60).toFixed(1) + '拍）' : '')));
  box.appendChild(btnRow(button('🎤 歌詞を ならべる', () => {
    const lines = lt.value.split(NL).map(x => x.trim()).filter(Boolean);
    if(!lines.length) return notify('歌詞を 書いてね');
    const made = [];
    let cur = S.time;
    lines.forEach(line => {
      const m = line.match(/^(?:(\d+):)?(\d+(?:\.\d+)?)\s+(.+)$/);
      let at = cur, str = line;
      if(m){ at = (+(m[1] || 0)) * 60 + (+m[2]); str = m[3]; }
      made.push({ at, str });
      cur = at + lyricEach;
    });
    made.sort((a, b) => a.at - b.at);
    let top = null;
    edit('歌詞を ならべる', () => {
      made.forEach((x, i) => {
        const nx = made[i + 1];
        const to = Math.min(x.at + lyricEach, nx ? nx.at : Infinity);
        const l = newMojiLayer(S.proj, x.str);
        l.name = x.str.slice(0, 12);
        l.moji.size = 90;
        l.y = S.proj.h * 0.72;
        l.span = { from: +x.at.toFixed(3), to: +Math.max(x.at + 0.2, to).toFixed(3) };
        S.proj.layers.unshift(l);
        top = l;
      });
      const end = made[made.length - 1].at + lyricEach;
      if(end > S.proj.duration) S.proj.duration = +end.toFixed(2);
      if(top) S.sel = top.id;
    });
    notify(made.length + '行 ならべました');
    onChange();
  })));
}
let lyricEach = 2.5;


/* ================= 動画工房の 道具（左の ならびから ひらく） ================= */
export function buildUtaSheet(box){
  box.appendChild(heading('🎵 うた（歌詞を ならべる）'));
  lyricsRow(box);
  omakaseRow(box);
  jizuraRow(box);
}
/* 💬 セリフ枠（buildSerifuSheet から） */
function serifuRow(box){
  const NL = String.fromCharCode(10);
  /* ---- 💬 セリフ枠 ----
     恋愛ゲームの あの 帯。文字レイヤーと ちがって
     1文字ずつ 出す ので、べつの しくみに して ある。 */
  box.appendChild(heading('💬 セリフ枠（1文字ずつ 出る）'));
  const tnote = document.createElement('div');
  tnote.className = 'empty';
  tnote.style.textAlign = 'left';
  tnote.textContent = '下に 帯を 出して、名前と セリフを 1文字ずつ 出します。' + NL
    + '「ぽぽぽ」と 鳴らしたり、その あいだ キャラの 口を' + NL
    + '動かしたり できます（作った あと 設定で）。';
  box.appendChild(tnote);
  box.appendChild(btnRow(
    button('💬 セリフ枠を つくる', () => {
      beginEdit('セリフ枠を つくる');
      addTalkLayer('セリフ');
      commitEdit();
      onChange();
      /* すぐ 文を 書ける ように、その まま 設定を ひらく */
      openLayer();
    })
  ));

}

export function buildMojiSheet(box){ mojiSection(box, false); telopRow(box); michiRow(box); tsumiRow(box); }
export function buildShiageSheet(box){ fxRow(box); paperRow(box); }
/* 💥 集中線・流線。レイヤーを 1まい 足す ものなので「エフェクト」に 出す */
export function buildLinesSheet(box, closeFn){ linesRow(box, closeFn); }
/* 💬 セリフ枠。「文字」の「セリフ」タブに 出す */
export function buildSerifuSheet(box){ serifuRow(box); }
export function buildTsunagiSheet(box){ transRow(box); }

/* 🥁 はやさ。曲の BPM と 拍の ずらし。拍に くっつく・拍で うごく ものが ぜんぶ これを 見る */
export function buildHayasaSheet(box){
  const NL = String.fromCharCode(10);
  const B = S.proj.beat || (S.proj.beat = { bpm: 0, offset: 0, snap: true });
  box.appendChild(heading('🥁 はやさ（BPM）'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '曲の はやさ です。キーを 拍に くっつける・画面の 仕上げの「拍で」・動く文字の 拍 が これに あわせます。' + NL
    + (B.bpm > 0 ? 'いまは ' + B.bpm + ' BPM（1拍 ' + (60 / B.bpm).toFixed(2) + '秒）。' : 'まだ きめて いません。');
  box.appendChild(n);
  const inp = document.createElement('input');
  inp.type = 'number'; inp.min = 20; inp.max = 400; inp.step = 1; inp.value = B.bpm || 120;
  inp.addEventListener('change', () => {
    const v = Math.max(20, Math.min(400, Math.round(+inp.value || 120)));
    edit('BPM', () => { B.bpm = v; });
    onChange();
  });
  box.appendChild(field('BPM', inp));
  box.appendChild(slider('拍の ずらし', () => B.offset || 0, v => { B.offset = v; }, -2, 2, 0.01, v => v.toFixed(2) + '秒'));
  const tap = [];
  box.appendChild(btnRow(
    button('👆 タップで はかる', () => {
      const now = performance.now() / 1000;
      if(tap.length && now - tap[tap.length - 1] > 2) tap.length = 0;
      tap.push(now);
      if(tap.length >= 3){
        const d = (tap[tap.length - 1] - tap[0]) / (tap.length - 1);
        const v = Math.round(60 / d);
        edit('BPM', () => { B.bpm = v; });
        notify(v + ' BPM');
        onChange();
      } else notify('拍に あわせて 何回か たたいてね');
    }),
    button((B.snap !== false ? '✓ ' : '') + '拍に くっつく', () => { edit('拍に くっつく', () => { B.snap = B.snap === false; }); onChange(); }),
    button('BPM を けす', () => { edit('BPM を けす', () => { B.bpm = 0; }); onChange(); })
  ));
}

/* ✨ 骨キャラの よくある動き（ミニSpine と 同じ 中身） */
export function buildHoneMotionSheet(box, boneId){
  const NL = String.fromCharCode(10);
  const l = selected();
  if(!l || l.kind !== 'hone'){
    const e = document.createElement('div'); e.className = 'empty'; e.textContent = '骨キャラを えらんでね';
    box.appendChild(e); return;
  }
  const B = bonesFound(l, S.proj);
  const nm = (b) => b ? b.name : 'なし';
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = (honeFull ? '0秒から 動画の おわりまで で ちょうど 1周 する ように 入れます。' : 'いまの 時こく（' + S.time.toFixed(2) + '秒）から キーを うちます。') + NL
    + '体: ' + nm(B.body) + '　頭: ' + nm(B.head) + '　うで: ' + nm(B.armR) + '・' + nm(B.armL) + NL
    + 'ちがう ときは セットアップの「✏ 名前」で 頭・体・右腕・左腕 などに すると あたります。';
  box.appendChild(n);
  /* 🎬 いれかた。ふつうは「動画の 長さで ちょうど 1周」を 0秒から。
     再生しながら 押しても 途中から かわらない */
  box.appendChild(heading('いれかた'));
  const mrow = document.createElement('div');
  mrow.className = 'rowbtns';
  [[true, '🎬 動画の 長さで 1周（' + S.proj.duration.toFixed(1) + '秒）'], [false, 'いまの 時こくから 回数で']].forEach(([v, label]) => {
    const b = button(label, () => { honeFull = v; onChange(); });
    b.classList.toggle('on', honeFull === v);
    mrow.appendChild(b);
  });
  box.appendChild(mrow);
  const repsOf = honeFull ? null : repsRow(box);
  const nHair = l.hone.bones.filter(b => b.spring || /髪|かみ|hair|ヘア|もみあげ|アホ毛|おさげ|ツイン|ポニー/i.test(b.name || '')).length;
  motionOpts(box, HONE_OPT, nHair ? '髪の 骨 ' + nHair + '本' : '髪の 骨が 見つかりません（骨の 名前に「髪」を）');
  const full = (dur) => ({ t0: 0, reps: 1, dur: Math.max(0.2, S.proj.duration) });
  const done = () => { if(honeFull) l.loop = { from: 0, to: +S.proj.duration.toFixed(3), mode: 'loop' }; };
  box.appendChild(heading('キャラ まるごと'));
  shigusaGrid(box, HN_WHOLE, (m) => {
    edit(m.name, () => {
      if(honeFull){ const f = full(); applyWholeHone(l, S.proj, Object.assign({}, m, { dur: f.dur }), 0, 1); }
      else applyWholeHone(l, S.proj, m, S.time, repsOf(m));
      done();
    });
    notify(m.name + 'を つけました' + (honeFull ? '（動画の 長さで 1周）' : ''));
    onChange();
  });
  const sb = l.hone.bones.find(b => b.id === boneId);
  box.appendChild(heading('えらんだ 骨だけ（' + (sb ? sb.name : '—') + '）'));
  const one = HN_ONE.map(m => Object.assign({ dur: 2 }, m));
  shigusaGrid(box, one, (m) => {
    if(!sb) return notify('骨を えらんでね');
    edit(m.name, () => {
      if(honeFull) applyOneHone(l, S.proj, m, sb.id, 0, 1, full().dur);
      else applyOneHone(l, S.proj, m, sb.id, S.time, repsOf(m), m.dur);
      done();
    });
    notify(sb.name + 'に ' + m.name);
    onChange();
  });
  honeLoopRow(box, l);
  /* 前に 入った 伸び縮みの キーを まとめて 消す */
  const rootB = (l.hone.bones.find(b => !b.parent) || {}).id;
  const stretch = Object.keys(l.tracks || {}).filter(k => /^H:.+:(sx|sy|shear)$/.test(k) || (/^H:.+:(x|y)$/.test(k) && k.split(':')[1] !== rootB));
  if(stretch.length) box.appendChild(btnRow(button('↕ 伸び縮みの 動きを ぜんぶ 消す（' + stretch.length + '）', () => {
    edit('伸び縮みを 消す', () => { stretch.forEach(k => delete l.tracks[k]); });
    notify('伸び縮みを 消しました');
    onChange();
  })));
}
let honeFull = true;

/* 👁 骨キャラの 目・口。どの パーツが 目(開)・目(閉)・口(開)・口(閉) かを きめる */
export function buildHoneFaceSheet(box){
  const NL = String.fromCharCode(10);
  const l = selected();
  if(!l || l.kind !== 'hone') return;
  const h = l.hone;
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '目(開)・目(閉) を きめると、ときどき まばたき します。' + NL
    + '口(開)・口(閉) を きめると、曲・声が 大きい ところで 口が あきます。';
  box.appendChild(n);
  const opts = [['', 'なし'], ...h.slots.map(s => [s.id, s.name])];
  const pick = (label, key) => {
    const sel = document.createElement('select');
    opts.forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = t; if((h[key] || '') === v) o.selected = true; sel.appendChild(o); });
    sel.addEventListener('change', () => { edit(label, () => { h[key] = sel.value || null; }); onChange(); });
    return field(label, sel);
  };
  box.appendChild(pick('目(開)', 'eyeOpen'));
  box.appendChild(pick('目(閉)', 'eyeClose'));
  box.appendChild(pick('口(開)', 'mouthOpen'));
  box.appendChild(pick('口(閉)', 'mouthClose'));
  box.appendChild(btnRow(button((h.blink === false ? '' : '✓ ') + 'まばたき', () => {
    edit('まばたき', () => { h.blink = h.blink === false; });
    onChange();
  })));
}


/* ================= 🎲 おまかせ・🎬 JIZURA（うたの 画面に ならべる） ================= */
let omaSeed = 1 + Math.floor(Math.random() * 99999);
let omaText = '';
function omakaseRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🎲 おまかせ組み立て'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '歌詞と BPM から、1行ずつ くじを 引いて 組み立てます。' + NL
    + '文字の 出かた・動き・消えかた・色・場所、行の かわりめの つなぎ、動く背景、画面の 仕上げ まで。' + NL
    + '🎲 で 引きなおし。まえに おまかせで 作った ものだけ 入れかわります。';
  box.appendChild(n);
  const ta = document.createElement('textarea');
  ta.rows = 5; ta.className = 'textin'; ta.value = omaText;
  ta.placeholder = '歌詞を 1行ずつ';
  ta.addEventListener('input', () => { omaText = ta.value; });
  box.appendChild(field('歌詞', ta));
  const run = (reroll) => {
    if(!ta.value.trim()) return notify('歌詞を 書いてね');
    if(reroll) omaSeed = 1 + Math.floor(Math.random() * 99999);
    let k = 0;
    edit('おまかせ組み立て', () => { k = omakase(S.proj, ta.value, omaSeed, { from: S.time }); });
    notify(k + '行 くみたてました（たね ' + omaSeed + '）');
    onChange();
  };
  box.appendChild(btnRow(button('🎲 おまかせで 組む', () => run(false)), button('🎲 引きなおす', () => run(true))));
}

let jzText = '';
function jizuraRow(box){
  const NL = String.fromCharCode(10);
  const cur = selected();
  /* ためし見 中は ためしの レイヤーを 直す（作品には まだ 入って いない） */
  const L = (pv && pv.kind === 'jz') ? pv.layer : (cur && cur.kind === 'jz' ? cur : null);
  box.appendChild(heading('🎬 JIZURA（文字PV を まるごと）'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = (L ? '「' + L.name + '」を 直して います。' : '歌詞から 文字PV を 1まいの レイヤーで まるごと 組み立てます。') + NL
    + 'スタイル 24しゅ。BPM が あれば 拍に あわせます。JIZURA（MIT・hakoniwa）を つかって います。';
  box.appendChild(n);
  if(!jzReady()){
    box.appendChild(btnRow(button('JIZURA を 読みこむ（2MB）', async () => {
      notify('読みこんで います…');
      const ok = await loadJz();
      notify(ok ? '読みこみました' : '読みこめませんでした');
      onChange();
    })));
    return;
  }
  const J = L ? L.jz : null;
  const ta = document.createElement('textarea');
  ta.rows = 5; ta.className = 'textin';
  ta.value = J ? J.lyrics : jzText;
  ta.placeholder = '歌詞を 1行ずつ';
  ta.addEventListener('input', () => { if(!J) jzText = ta.value; });
  ta.addEventListener('change', () => { if(J){ edit('JIZURA の 歌詞', () => { J.lyrics = ta.value; }); fitJz(L); onChange(); } });
  box.appendChild(field('歌詞', ta));
  const st = jzStyles();
  const sel = document.createElement('select');
  st.forEach(([k, name]) => { const o = document.createElement('option'); o.value = k; o.textContent = name; if(J ? J.style === k : k === 'noir') o.selected = true; sel.appendChild(o); });
  if(J) sel.addEventListener('change', () => { edit('JIZURA の スタイル', () => { J.style = sel.value; }); fitJz(L); onChange(); });
  box.appendChild(field('スタイル', sel));
  if(pv && pv.kind === 'jz') pvShow(box, 'jz');
  if(!J){
    box.appendChild(btnRow(button('👀 JIZURA を ためし見', () => {
      if(!ta.value.trim()) return notify('歌詞を 書いてね');
      const jl = newJzLayer(S.proj, ta.value);
      jl.jz.style = sel.value;
      jl.span = { from: 0, to: null };
      let d = 8;
      try{ d = Math.max(2, +jzDur(jl.jz) || 8); }catch(_){}
      const lyr = ta.value, sty = sel.value;
      pvOpen({ kind: 'jz', title: 'JIZURA', layer: jl, draw: jzCanvas, dur: d,
        insert: () => {
          let l = null;
          edit('JIZURA を つくる', () => {
            l = jl;
            l.span = { from: +S.time.toFixed(3), to: null };
            S.proj.layers.unshift(l);
            S.sel = l.id;
            fitJz(l);
          });
          notify('JIZURA を つくりました');
        } });
    }), button('🎬 すぐ つくる', () => {
      if(!ta.value.trim()) return notify('歌詞を 書いてね');
      let l = null;
      edit('JIZURA を つくる', () => {
        l = newJzLayer(S.proj, ta.value);
        l.jz.style = sel.value;
        l.span = { from: +S.time.toFixed(3), to: null };
        S.proj.layers.unshift(l);
        S.sel = l.id;
        fitJz(l);
      });
      notify('JIZURA を つくりました');
      onChange();
    })));
    return;
  }
  box.appendChild(btnRow(button('🎲 くじ引き（べつの 組み合わせ）', () => {
    edit('JIZURA くじ引き', () => { J.seed = 1 + Math.floor(Math.random() * 99999); });
    fitJz(L); onChange();
  })));
  const sl = (label, key) => slider(label, () => J[key], v => { J[key] = v; }, 0, 1, 0.05, v => Math.round(v * 100) + '%');
  box.appendChild(sl('うごき', 'motion'));
  box.appendChild(sl('グリッチ', 'glitch'));
  box.appendChild(sl('色ずれ', 'chroma'));
  box.appendChild(sl('かざり', 'decor'));
  box.appendChild(sl('こみぐあい', 'density'));
  box.appendChild(sl('きめ', 'texture'));
  /* 部品の くくり（くじ引きで つかう もの）。本家と 同じ きまり：ホラー・追加分2 は はじめ オフ */
  {
    const SETS = [['typo', '文字PV系', true], ['kinetic', 'キネティック', true], ['horror', 'ホラー', false], ['extra2', '追加分2（855こ）', false]];
    box.appendChild(btnRow(...SETS.map(([k, name, d]) => {
      const on = typeof J[k] === 'boolean' ? J[k] : d;
      const b = button((on ? '✓ ' : '') + name, () => { edit('JIZURA の 部品: ' + name, () => { J[k] = !on; }); fitJz(L); onChange(); });
      b.classList.toggle('on', on);
      return b;
    })));
  }
  box.appendChild(btnRow(button((J.transparent ? '✓ ' : '') + 'うしろを すかす', () => { edit('すかす', () => { J.transparent = !J.transparent; }); onChange(); })));
}
/* JIZURA の 長さに 出す ところを あわせる */
function fitJz(l){
  const d = jzDur(l.jz);
  if(!(d > 0)) return;
  const from = l.span && l.span.from > 0 ? l.span.from : 0;
  l.span = { from, to: +(from + d).toFixed(3) };
  if(from + d > S.proj.duration) S.proj.duration = +(from + d).toFixed(2);
}

/* ================= 📦 素材・🎚 だん・🎫 ふだ ================= */
export function buildSozaiSheet(box, onImport){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('📦 素材'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '読みこんだ 絵です。おすと いまの 時こくに レイヤーと して 足します。';
  box.appendChild(n);
  box.appendChild(btnRow(button('＋ 素材を 読みこむ（PSD・画像・動画・音）', () => onImport && onImport())));
  box.appendChild(btnRow(button('📥 ほかの 道具から 持ってくる（文字APNG工房 など）', () => onMotte && onMotte())));
  const ids = Object.keys(S.proj.assets || {});
  const wrap = document.createElement('div');
  wrap.className = 'sozai';
  ids.slice(0, 300).forEach(id => {
    const a = S.proj.assets[id], im = S.imgs[id];
    const b = document.createElement('button');
    b.className = 'sozaiitem';
    b.title = a.name || '';
    const c = document.createElement('canvas');
    c.width = 96; c.height = 72;
    if(im && (im.naturalWidth || im.width)){
      const g = c.getContext('2d'), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
      const k = Math.min(96 / w, 72 / h);
      try{ g.drawImage(im, (96 - w * k) / 2, (72 - h * k) / 2, w * k, h * k); }catch(_){}
    }
    const t = document.createElement('span'); t.textContent = a.name || '素材';
    b.append(c, t);
    b.addEventListener('click', () => {
      let l = null;
      edit('素材を 足す', () => {
        l = newLayer(a.name || '素材', [id]);
        l.x = S.proj.w / 2; l.y = S.proj.h / 2;
        l.span = { from: +S.time.toFixed(3), to: null };
        S.proj.layers.unshift(l);
        S.sel = l.id;
      });
      notify('「' + (a.name || '素材') + '」を 足しました');
      onChange();
    });
    wrap.appendChild(b);
  });
  if(!ids.length){
    const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'まだ 素材が ありません';
    box.appendChild(e);
  }
  box.appendChild(wrap);
}

export function buildDanSheet(box){
  box.appendChild(heading('☰ レイヤーの ならび'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '上ほど 手前です。目・カギ・ならびかえ を ここで まとめて。';
  box.appendChild(n);
  S.proj.layers.filter(l => !l.parent).forEach((l, i, arr) => {
    const nm = button((S.sel === l.id ? '▶ ' : '') + l.name, () => { S.sel = l.id; onChange(); });
    nm.style.flex = '3';
    const eye = button(l.visible === false ? '🚫' : '👁', () => { edit('出し入れ', () => { l.visible = l.visible === false; }); onChange(); });
    const lock = button(l.locked ? '🔒' : '🔓', () => { edit('カギ', () => { l.locked = !l.locked; }); onChange(); });
    const mv = (d) => () => {
      const L = S.proj.layers, at = L.indexOf(l);
      const other = arr[i + d]; if(!other) return;
      const to = L.indexOf(other);
      edit('ならびかえ', () => { L.splice(at, 1); L.splice(to, 0, l); });
      onChange();
    };
    box.appendChild(btnRow(nm, eye, lock, button('▲', mv(-1)), button('▼', mv(1))));
  });
}

export function buildFudaSheet(box){
  const NL = String.fromCharCode(10);
  const l = selected();
  box.appendChild(heading('⏱ 出す 時間'));
  if(!l){
    const e = document.createElement('div'); e.className = 'empty'; e.textContent = 'レイヤーを えらんでね';
    box.appendChild(e); kougoRow(box); return;
  }
  const s = l.span || {};
  const from = s.from == null ? 0 : s.from, to = s.to == null ? S.proj.duration : s.to;
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '「' + l.name + '」は ' + from.toFixed(2) + '秒 から ' + to.toFixed(2) + '秒 まで（' + (to - from).toFixed(2) + '秒）。';
  box.appendChild(n);
  const num = (label, get, set) => {
    const i = document.createElement('input');
    i.type = 'number'; i.step = 0.05; i.min = 0; i.value = (+get()).toFixed(2);
    i.addEventListener('change', () => { edit(label, () => set(Math.max(0, +i.value || 0))); onChange(); });
    return field(label, i);
  };
  box.appendChild(num('はじまり（秒）', () => from, v => { l.span = Object.assign({}, l.span || {}, { from: v }); }));
  box.appendChild(num('おわり（秒）', () => to, v => { l.span = Object.assign({}, l.span || {}, { to: v }); }));
  box.appendChild(btnRow(
    button('⏮ いまの 時こくへ 移す', () => {
      const d = S.time - from;
      edit('ふだを 移す', () => {
        Object.values(l.tracks || {}).forEach(keys => keys.forEach(k => { k.t = +(k.t + d).toFixed(3); }));
        l.span = { from: +(from + d).toFixed(3), to: s.to == null ? null : +(to + d).toFixed(3) };
      });
      onChange();
    }),
    button('ずっと 出す', () => { edit('ずっと 出す', () => { l.span = null; }); onChange(); })
  ));
  box.appendChild(heading('フェード'));
  const fade = (sec, which) => () => {
    edit('フェード', () => {
      const op = l.opacity == null ? 1 : l.opacity;
      if(which === 'in'){ setPin(l, 'opacity', from, 0, 'smooth'); setPin(l, 'opacity', from + sec, op, 'smooth'); }
      else { setPin(l, 'opacity', to - sec, op, 'smooth'); setPin(l, 'opacity', to, 0, 'smooth'); }
    });
    notify(which === 'in' ? 'フェードイン' : 'フェードアウト');
    onChange();
  };
  box.appendChild(btnRow(button('フェードイン 0.5秒', fade(0.5, 'in')), button('フェードアウト 0.5秒', fade(0.5, 'out'))));
  kougoRow(box);
}


/* ================= 🎬 交互カット・🧱 ことばを 積み上げる ================= */
/* 間の 長さ。拍（BPM）か コマ数で */
const STEP_OPTS = [['b1', '1拍'], ['b2', '半拍'], ['b4', '1/4拍'], ['f2', '2コマ'], ['f3', '3コマ'], ['f4', '4コマ']];
function stepSec(k){
  const bpm = S.proj.beat && S.proj.beat.bpm > 0 ? S.proj.beat.bpm : 120;
  const fps = S.proj.fps || 30;
  if(k[0] === 'b') return 60 / bpm / (+k.slice(1));
  return (+k.slice(1)) / fps;
}
function stepRow(box, label, get, set){
  const row = document.createElement('div');
  row.className = 'rowbtns wrap';
  STEP_OPTS.forEach(([k, t]) => {
    const b = button(t, () => { set(k); onChange(); });
    b.classList.toggle('on', get() === k);
    row.appendChild(b);
  });
  box.appendChild(heading(label));
  box.appendChild(row);
}

let kougoStep = 'b4', kougoLen = 2;
function kougoRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🎬 交互カット'));
  const ids = [...new Set([...(S.pick || []), ...(S.sel ? [S.sel] : [])])];
  const ls = S.proj.layers.filter(l => ids.includes(l.id) && l.kind !== 'cam' && l.kind !== 'audio');
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '☑ で えらんだ 場面（レイヤー・フォルダ）を、順番に 1つずつ ちかちか 切りかえます。' + NL
    + (ls.length >= 2 ? 'いま ' + ls.length + 'つ：' + ls.map(l => l.name).join(' ⇄ ') : '2つ いじょう ☑ で えらんでね（いま ' + ls.length + 'つ）。')
    + NL + 'いまの 時こく（' + S.time.toFixed(2) + '秒）から はじまり、おわった あとは 1つめが のこります。';
  box.appendChild(n);
  stepRow(box, '切りかえる 間', () => kougoStep, v => { kougoStep = v; });
  box.appendChild(slider('つづける 長さ', () => kougoLen, v => { kougoLen = v; }, 0.25, 10, 0.25, v => v.toFixed(2) + '秒'));
  box.appendChild(btnRow(button('🎬 交互カットを つける', () => {
    if(ls.length < 2) return notify('2つ いじょう ☑ で えらんでね');
    const t0 = +S.time.toFixed(3), st = stepSec(kougoStep), t1 = t0 + kougoLen;
    const steps = Math.max(1, Math.round(kougoLen / st));
    edit('交互カット', () => {
      ls.forEach((l, k) => {
        const op = l.opacity == null ? 1 : l.opacity;
        const keys = (l.tracks && l.tracks.opacity) || [];
        if(l.tracks && l.tracks.opacity) l.tracks.opacity = keys.filter(x => x.t < t0 - 1e-3 || x.t > t1 + 1e-3);
        for(let i = 0; i < steps; i++){
          setPin(l, 'opacity', t0 + i * st, i % ls.length === k ? op : 0, 'hold');
        }
        setPin(l, 'opacity', t0 + steps * st, k === 0 ? op : 0, 'hold');
      });
      if(t1 > S.proj.duration) S.proj.duration = +t1.toFixed(2);
    });
    notify(ls.length + 'つを ' + st.toFixed(3) + '秒ごとに 切りかえます');
    onChange();
  })));
}

let tsumiStep = 'b2', tsumiSize = 0, tsumiBox = true, tsumiText = '';
function tsumiRow(box){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('🧱 ことばを 積み上げる'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '1行を 空白（スペース）で 言葉に わけて、左上から 順に ならべて 出します。' + NL
    + 'れい：すべてが まる見え ハイパーレンズ' + NL
    + 'いまの 時こく（' + S.time.toFixed(2) + '秒）から、えらんだ 間ごとに 1つずつ。';
  box.appendChild(n);
  const ta = document.createElement('input');
  ta.type = 'text'; ta.value = tsumiText; ta.placeholder = 'すべてが まる見え ハイパーレンズ';
  ta.addEventListener('input', () => { tsumiText = ta.value; });
  box.appendChild(field('ことば', ta));
  stepRow(box, '出る 間', () => tsumiStep, v => { tsumiStep = v; });
  const auto = Math.round(Math.min(S.proj.w, S.proj.h) * 0.13);
  box.appendChild(slider('大きさ', () => tsumiSize || auto, v => { tsumiSize = v; }, 30, 400, 2, v => Math.round(v) + 'px'));
  box.appendChild(btnRow(
    button((tsumiBox ? '✓ ' : '') + 'わくに 入れる', () => { tsumiBox = !tsumiBox; onChange(); }),
    button('🧱 積み上げる', () => {
      const words = (ta.value || '').split(/[\s　/／]+/).filter(Boolean);
      if(!words.length) return notify('ことばを 書いてね');
      const size = tsumiSize || auto;
      const st = stepSec(tsumiStep), t0 = +S.time.toFixed(3);
      const W = S.proj.w, H = S.proj.h, m = Math.round(Math.min(W, H) * 0.06);
      const gap = size * 0.25, lh = size * 1.35;
      let x = m, y = m + lh / 2, top = null;
      const end = t0 + st * words.length + Math.max(1, st * 4);
      edit('ことばを 積み上げる', () => {
        words.forEach((w, i) => {
          const len = [...w].length * size * 1.02 + (tsumiBox ? size * 0.5 : 0);
          if(x > m && x + len > W - m){ x = m; y += lh; }
          const l = newMojiLayer(S.proj, w);
          l.name = w.slice(0, 12);
          const T = l.moji;
          T.size = size; T.unit = 'all'; T.fxIn = 'stamp'; T.fxOut = 'none'; T.fxLoop = 'none';
          T.inDur = Math.min(0.25, st); T.outDur = 0.1;
          if(tsumiBox){ T.bgOn = true; T.bgColor = '#FFFEF7'; T.color = '#1E1C14'; T.stroke = '#1E1C14'; T.sw = 0; }
          l.x = x + len / 2; l.y = y;
          l.span = { from: +(t0 + i * st).toFixed(3), to: +end.toFixed(3) };
          S.proj.layers.unshift(l);
          top = l;
          x += len + gap;
        });
        if(end > S.proj.duration) S.proj.duration = +end.toFixed(2);
        if(top) S.sel = top.id;
      });
      notify(words.length + 'つの ことばを 積み上げました');
      onChange();
    })
  ));
}

/* ================= 🎌 テロップ（文字APNG工房） ================= */
let tlMode = 'ugoku';
function telopRow(box){
  const NL = String.fromCharCode(10);
  const cur = selected();
  /* ためし見 中は ためしの レイヤーを 直す（作品には まだ 入って いない） */
  const L = (pv && pv.kind === 'telop') ? pv.layer : (cur && cur.kind === 'telop' ? cur : null);
  box.appendChild(heading('🎌 テロップ（文字APNG工房）'));
  pvShow(box, 'telop');
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = (L ? '「' + L.name + '」を 直して います。テンプレを えらぶと 文字は のこして 見た目だけ かわります。'
    : '戦闘開始・場所テロップ・かざり枠 などの テンプレから 文字を 出します。') + NL
    + '書き出しの APNG・連番PNG も そのまま つかえます。';
  box.appendChild(n);
  /* テンプレ。しゅるい → グループ → ボタン */
  const ms = document.createElement('select');
  Object.entries(TL_MODES).forEach(([k, m]) => { const o = document.createElement('option'); o.value = k; o.textContent = m.name; if(k === tlMode) o.selected = true; ms.appendChild(o); });
  ms.addEventListener('change', () => { tlMode = ms.value; onChange(); });
  box.appendChild(field('テンプレの しゅるい', ms));
  const md = TL_MODES[tlMode] || TL_MODES.msg;
  Object.entries(md.groups).forEach(([gname, list]) => {
    const row = btnRow(...list.map(([name, over]) => button(name, () => {
      if(L){
        edit('テロップの テンプレ', () => {
          const keep = L.telop.main;
          L.telop = tplState(over);
          if(keep) L.telop.main = keep;
          fitTelop(L);
        });
      } else {
        const tl = newTelopLayer(S.proj, over);
        tl.span = { from: 0, to: null };
        pvOpen({ kind: 'telop', title: name, layer: tl, draw: telopCanvas, durFn: () => telopDur(tl.telop) + 0.4,
          insert: () => {
            edit('テロップを つくる', () => {
              const l = tl;
              fitTelop(l, true);
              S.proj.layers.unshift(l);
              S.sel = l.id;
            });
            notify('「' + name + '」を 置きました');
          } });
        return;
      }
      onChange();
    })));
    box.appendChild(field(gname, row));
  });
  if(!L) return;
  const T = L.telop;
  const ta = document.createElement('textarea');
  ta.value = T.main; ta.rows = 2; ta.className = 'textin';
  ta.addEventListener('change', () => { edit('テロップの 文字', () => { T.main = ta.value; L.name = ta.value.split(NL)[0].slice(0, 12) || 'テロップ'; fitTelop(L); }); onChange(); });
  box.appendChild(field('メイン', ta));
  const sb = document.createElement('input');
  sb.value = T.sub || ''; sb.className = 'textin';
  sb.addEventListener('change', () => { edit('テロップの サブ', () => { T.sub = sb.value; fitTelop(L); }); onChange(); });
  box.appendChild(field('サブ', sb));
  const fx = (o) => Object.entries(o);
  box.appendChild(fontField('フォント', TL_FONTS.map(f => [f[0], f[1]]), () => T.font,
    v => { edit('フォントを かえる', () => { T.font = v; }); onChange(); },
    k => "'" + k + "', sans-serif", k => (TL_FONTS.find(f => f[0] === k) || [0, 0, 700])[2]));
  box.appendChild(mojiSelect('書く 向き', [['h', '横書き'], ['v', '縦書き']], () => T.dir, v => { T.dir = v; }));
  box.appendChild(mojiSelect('そろえ', [['left', '左'], ['center', 'まん中'], ['right', '右']], () => T.align, v => { T.align = v; }));
  box.appendChild(mojiSelect('サブの 場所', [['top', '上'], ['bottom', '下']], () => T.subPos, v => { T.subPos = v; }));
  box.appendChild(slider('大きさ', () => T.size, v => { T.size = v; }, 20, 400, 1, v => Math.round(v) + 'px'));
  box.appendChild(slider('サブの 大きさ', () => T.subSize, v => { T.subSize = v; }, 10, 200, 1, v => Math.round(v) + 'px'));
  box.appendChild(slider('字間', () => T.spacing, v => { T.spacing = v; }, -20, 60, 1, v => Math.round(v) + 'px'));
  box.appendChild(slider('かたむき', () => T.skew, v => { T.skew = v; }, -30, 30, 1, v => Math.round(v) + '°'));
  box.appendChild(slider('よこの 場所', () => T.posX, v => { T.posX = v; }, 0, 100, 1, v => Math.round(v) + '%'));
  box.appendChild(slider('たての 場所', () => T.posY, v => { T.posY = v; }, 0, 100, 1, v => Math.round(v) + '%'));
  box.appendChild(heading('うごき'));
  box.appendChild(mojiSelect('まとめて 出る', MATOME, () => T.wholeFx || 'none', v => { T.wholeFx = v; fitTelop(L); }));
  box.appendChild(mojiSelect('出かた（1文字ずつ）', fx(TL_IN), () => T.inFx, v => { T.inFx = v; fitTelop(L); }));
  box.appendChild(mojiSelect('ずっと', fx(TL_IDLE), () => T.idleFx, v => { T.idleFx = v; }));
  box.appendChild(mojiSelect('消えかた', [['', '消えない'], ...fx(TL_OUT)], () => T.useOut ? T.outFx : '', v => { T.useOut = !!v; if(v) T.outFx = v; fitTelop(L); }));
  box.appendChild(mojiSelect('流す', [['none', '流さない'], ['h', '横に 流す（右→左）'], ['v', '縦に 流す（下→上）']], () => T.scroll, v => { T.scroll = v; }));
  const tf = (label, key, max) => slider(label, () => T[key], v => { T[key] = v; fitTelop(L); }, 0, max, 0.05, v => (+v).toFixed(2) + '秒');
  box.appendChild(tf('出る 長さ', 'inDur', 3));
  box.appendChild(slider('1字ずつ ずらす', () => T.stagger, v => { T.stagger = v; fitTelop(L); }, 0, 0.3, 0.01, v => (+v).toFixed(2) + '秒'));
  box.appendChild(tf('止まる 長さ', 'hold', 10));
  box.appendChild(tf('消える 長さ', 'outDur', 3));
  box.appendChild(heading('色・ふち'));
  box.appendChild(colorPick('文字の 色', () => T.fill, v => { T.fill = v; }));
  {
    const b = button((T.grad ? '✓ ' : '') + '上下で 2色', () => { edit('2色', () => { T.grad = !T.grad; }); onChange(); });
    b.classList.toggle('on', !!T.grad);
    box.appendChild(btnRow(b));
  }
  if(T.grad) box.appendChild(colorPick('下の 色', () => T.fill2, v => { T.fill2 = v; }));
  box.appendChild(colorPick('サブの 色', () => T.subFill, v => { T.subFill = v; }));
  box.appendChild(colorPick('ふち', () => T.stroke, v => { T.stroke = v; }));
  box.appendChild(slider('ふちの 太さ', () => T.strokeW, v => { T.strokeW = v; }, 0, 40, 1, v => Math.round(v) + 'px'));
  box.appendChild(colorPick('外ふち', () => T.stroke2, v => { T.stroke2 = v; }));
  box.appendChild(slider('外ふちの 太さ', () => T.stroke2W, v => { T.stroke2W = v; }, 0, 40, 1, v => Math.round(v) + 'px'));
  box.appendChild(slider('かげ', () => T.shadowD, v => { T.shadowD = v; }, 0, 30, 1, v => Math.round(v) + 'px'));
  box.appendChild(colorPick('ひかりの 色', () => T.glow, v => { T.glow = v; }));
  box.appendChild(slider('ひかり', () => T.glowR, v => { T.glowR = v; }, 0, 60, 1, v => Math.round(v) + 'px'));
  box.appendChild(heading('かざり・帯'));
  box.appendChild(mojiSelect('かざり', fx(TL_KZ), () => T.kazari, v => { T.kazari = v; }));
  if(T.kazari !== 'none'){
    box.appendChild(colorPick('かざりの 色', () => T.kzColor, v => { T.kzColor = v; }));
    box.appendChild(colorPick('かざりの 色2', () => T.kzColor2, v => { T.kzColor2 = v; }));
    box.appendChild(slider('かざりの 線', () => T.kzW, v => { T.kzW = v; }, 1, 20, 1, v => Math.round(v) + 'px'));
    box.appendChild(slider('かざりの よはく', () => T.kzPad, v => { T.kzPad = v; }, 0, 120, 1, v => Math.round(v) + 'px'));
  }
  box.appendChild(mojiSelect('帯', [['none', 'なし'], ['bar', '横帯'], ['box', '文字の うしろに 箱'], ['slant', '斜め帯']], () => T.band, v => { T.band = v; }));
  if(T.band !== 'none'){
    box.appendChild(colorPick('帯の 色', () => T.bandColor, v => { T.bandColor = v; }));
    box.appendChild(slider('帯の こさ', () => T.bandAlpha, v => { T.bandAlpha = v; }, 0, 100, 1, v => Math.round(v) + '%'));
    box.appendChild(slider('帯の よはく', () => T.bandPad, v => { T.bandPad = v; }, 0, 120, 1, v => Math.round(v) + 'px'));
  }
}
/* 出す ところの 長さを テロップの 長さに あわせる */
function fitTelop(l, fresh){
  const d = telopDur(l.telop);
  const from = fresh ? +S.time.toFixed(3) : (l.span && l.span.from > 0 ? l.span.from : 0);
  l.span = { from, to: +(from + d).toFixed(3) };
  if(from + d > S.proj.duration) S.proj.duration = +(from + d).toFixed(2);
}

/* ================= 〰 文字のみち（文字のみち工房） ================= */
function michiRow(box){
  const cur = selected();
  /* ためし見 中は ためしの レイヤーを 直す（作品には まだ 入って いない） */
  const L = (pv && pv.kind === 'michi') ? pv.layer : (cur && cur.kind === 'michi' ? cur : null);
  box.appendChild(heading('〰 文字のみち（文字のみち工房）'));
  if(!L){
    const n = document.createElement('div');
    n.className = 'empty';
    n.style.textAlign = 'left';
    n.textContent = '文字を 円・弧・波・うずの 道に のせます。まわす・ながす で 動きます。';
    box.appendChild(n);
    if(pvShow(box, 'michi')) return;
    box.appendChild(btnRow(button('〰 文字のみちを ためし見', () => {
      const ml = newMichiLayer(S.proj);
      ml.span = { from: 0, to: null };
      pvOpen({ kind: 'michi', title: '文字のみち', layer: ml, draw: michiCanvas, durFn: () => ml.michi.motion === 'off' ? 3 : ml.michi.duration,
        insert: () => {
          edit('文字のみちを つくる', () => {
            const l = ml;
            l.span = { from: +S.time.toFixed(3), to: null };
            S.proj.layers.unshift(l);
            S.sel = l.id;
          });
          notify('文字のみちを 置きました。えらぶと 形や 動きを 直せます');
        } });
    })));
    return;
  }
  if(pv && pv.kind === 'michi') pvShow(box, 'michi');
  const M = L.michi;
  const ta = document.createElement('input');
  ta.value = M.text; ta.className = 'textin';
  ta.addEventListener('change', () => { edit('みちの 文字', () => { M.text = ta.value; L.name = ta.value.slice(0, 12) || '文字のみち'; }); onChange(); });
  box.appendChild(field('もじ', ta));
  box.appendChild(btnRow(...MICHI_KINDS.map(([k, name]) => {
    const b = button(name, () => { edit('みちの 形', () => { M.kind = k; }); onChange(); });
    b.classList.toggle('on', M.kind === k);
    return b;
  })));
  box.appendChild(fontField('書たい', MICHI_FONTS.map(f => [f[0], f[1]]), () => M.font,
    v => { edit('書たいを かえる', () => { M.font = v; }); onChange(); },
    k => (MICHI_FONTS.find(f => f[0] === k) || MICHI_FONTS[0])[2]));
  box.appendChild(mojiSelect('太さ', [['400', 'ふつう'], ['800', '太い']], () => M.weight, v => { M.weight = v; }));
  if(M.kind !== 'circle') box.appendChild(mojiSelect('よせ', [['start', 'はじめ'], ['middle', 'まんなか'], ['end', 'おわり']], () => M.align, v => { M.align = v; }));
  const sl = (label, key, min, max, st, unit) => slider(label, () => M[key], v => { M[key] = v; }, min, max, st, v => (st < 1 ? (+v).toFixed(1) : Math.round(v)) + (unit || ''));
  box.appendChild(sl('半径', 'radius', 40, 280, 1));
  if(M.kind === 'arc') box.appendChild(sl('曲がり', 'bend', 0, 300, 1));
  if(M.kind === 'wave') box.appendChild(sl('波の 高さ', 'amplitude', 0, 200, 1));
  if(M.kind === 'wave' || M.kind === 'spiral') box.appendChild(sl(M.kind === 'wave' ? '波の 数' : 'まき数', 'waves', 1, 8, 1));
  box.appendChild(sl('文字の 大きさ', 'size', 8, 120, 1, 'px'));
  box.appendChild(sl('字間', 'spacing', -5, 30, 0.5));
  box.appendChild(sl('くり返し', 'copies', 1, 12, 1));
  box.appendChild(sl('はじまる 場所', 'offset', 0, 100, 1, '%'));
  box.appendChild(colorPick('文字の 色', () => M.color, v => { M.color = v; }));
  box.appendChild(colorPick('差し色', () => M.accent, v => { M.accent = v; }));
  const tog = (label, key) => {
    const b = button((M[key] ? '✓ ' : '') + label, () => { edit(label, () => { M[key] = !M[key]; }); onChange(); });
    b.classList.toggle('on', !!M[key]);
    return b;
  };
  box.appendChild(btnRow(tog('飾り', 'scene'), tog('道を 見せる', 'guide')));
  box.appendChild(heading('うごき'));
  box.appendChild(btnRow(...[['off', 'とめる'], ['rotate', 'まわす'], ['flow', 'ながす']].map(([k, name]) => {
    const b = button(name, () => { edit('みちの うごき', () => { M.motion = k; }); onChange(); });
    b.classList.toggle('on', M.motion === k);
    return b;
  })));
  if(M.motion !== 'off'){
    box.appendChild(btnRow(...[['forward', 'まえへ'], ['reverse', 'うしろへ']].map(([k, name]) => {
      const b = button(name, () => { edit('みちの 向き', () => { M.direction = k; }); onChange(); });
      b.classList.toggle('on', M.direction === k);
      return b;
    })));
    box.appendChild(sl('1周の 秒数', 'duration', 2, 60, 1, '秒'));
  }
}

/* ================= 👀 ためし見（入れる まえに 見る） ================= */
let pv = null;
function pvOpen(o){ pv = o; onChange(); }
function pvShow(box, kind){
  if(!pv || pv.kind !== kind) return false;
  const cur = pv;
  previewBox(box, {
    layer: cur.layer, draw: cur.draw, dur: cur.durFn ? cur.durFn() : cur.dur, title: cur.title + '（下で 直せます）',
    insert: () => { pv = null; cur.insert(); onChange(); },
    cancel: () => { pv = null; onChange(); }
  });
  return true;
}

/* ⏱ 骨の うごきを 秒数で くり返す。
   えらんだ 秒数で うごきが ちょうど 1周 する ように のばす／ちぢめて、くり返す。
   「よくある動き」を 何回ぶんも 入れて いても、1周ぶんを 見つけて それを つかう。 */
let honeLoopSec = 2;
function honeTimes(l){
  let a = Infinity, b = -Infinity;
  for(const k of Object.keys(l.tracks || {})){
    if(!k.startsWith('H:')) continue;
    const ks = l.tracks[k]; if(!ks || !ks.length) continue;
    a = Math.min(a, ks[0].t); b = Math.max(b, ks[ks.length - 1].t);
  }
  return isFinite(a) ? { a, b } : null;
}
/* うごきの 1周の 長さ。同じ うごきが くり返して いれば その 長さ、なければ ぜんぶ */
function honeCycle(l, r){
  const keys = Object.keys(l.tracks).filter(k => k.startsWith('H:') && l.tracks[k] && l.tracks[k].length);
  const span = r.b - r.a;
  const cand = new Set();
  keys.forEach(k => l.tracks[k].forEach(p => { const T = +(p.t - r.a).toFixed(3); if(T > 0.05 && T < span - 0.05) cand.add(T); }));
  const same = (T) => keys.every(k => {
    const ks = l.tracks[k];
    for(let q = 0; q <= 12; q++){
      const x = r.a + T * q / 12;
      if(x + T > r.b + 1e-3) break;
      const v1 = sampleKeys(ks, x, 0), v2 = sampleKeys(ks, x + T, 0);
      if(Math.abs(v1 - v2) > 0.05 * (1 + Math.abs(v1))) return false;
    }
    return true;
  });
  for(const T of [...cand].sort((x, y) => x - y)) if(span / T >= 1.9 && same(T)) return T;
  return span;
}
function honeFit(l, sec){
  const r = honeTimes(l);
  if(!r || r.b - r.a < 1e-3){ notify('さきに 動きを つけてね'); return false; }
  const T = honeCycle(l, r), k = sec / T;
  edit('骨の 1周を ' + sec + '秒に', () => {
    for(const key of Object.keys(l.tracks)){
      if(!key.startsWith('H:')) continue;
      /* 1周ぶんだけ のこして、えらんだ 秒数に のばす／ちぢめる */
      const end = sampleKeys(l.tracks[key], r.a + T, 0);
      const ks = l.tracks[key].filter(p => p.t < r.a + T - 1e-3);
      ks.forEach(p => { p.t = +(r.a + (p.t - r.a) * k).toFixed(3); });
      const last = Object.assign({}, l.tracks[key].find(p => Math.abs(p.t - (r.a + T)) < 1e-3) || ks[ks.length - 1] || { e: 'linear' }, { t: +(r.a + sec).toFixed(3), v: end });
      ks.push(last);
      l.tracks[key] = ks;
    }
    l.loop = { from: +r.a.toFixed(3), to: +(r.a + sec).toFixed(3), mode: 'loop' };
  });
  notify(sec + '秒で ちょうど 1周 する ように しました');
  return true;
}
function honeLoopRow(box, l){
  const NL = String.fromCharCode(10);
  box.appendChild(heading('⏱ 1周の 秒数'));
  const r = honeTimes(l);
  const lp = l.loop;
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = (lp ? 'いま：' + (lp.to - lp.from).toFixed(2) + '秒で 1周して くり返し中' : r ? 'いまの 動き：' + (r.b - r.a).toFixed(2) + '秒（くり返し なし）' : 'まだ 動きが ありません')
    + NL + 'つまみを 長押しすると 区切りの いい 秒数を えらべます（えらぶと すぐ かわります）。';
  box.appendChild(n);
  const sl = slider('1周の 長さ', () => honeLoopSec, v => { honeLoopSec = v; }, 0.2, 20, 0.1, v => v.toFixed(1) + '秒');
  box.appendChild(sl);
  /* 長押しで 区切りの いい 秒数を えらぶ */
  longPressPick(sl, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10, 12, 15, 20], v => v + '秒', v => { honeLoopSec = v; honeFit(l, v); onChange(); });
  box.appendChild(btnRow(button('🔁 この 秒数で 1周に する', () => { if(honeFit(l, +honeLoopSec.toFixed(2))) onChange(); })));
  if(lp) box.appendChild(btnRow(button('くり返しを やめる', () => {
    edit('骨の くり返しを やめる', () => { l.loop = null; });
    onChange();
  })));
}

/* 長押し（0.5秒 うごかさずに おす）で、えらべる 数の 一覧を 出す */
function longPressPick(el, vals, fmt, pick){
  let tm = 0, p0 = null;
  const stop = () => { clearTimeout(tm); tm = 0; p0 = null; };
  el.addEventListener('pointerdown', (e) => {
    p0 = { x: e.clientX, y: e.clientY };
    tm = setTimeout(() => {
      tm = 0;
      el.querySelector('.lpick')?.remove();
      const row = document.createElement('div');
      row.className = 'rowbtns wrap lpick';
      vals.forEach(v => row.appendChild(button(fmt(v), (ev) => { ev.stopPropagation(); row.remove(); pick(v); })));
      row.appendChild(button('✕', (ev) => { ev.stopPropagation(); row.remove(); }));
      el.appendChild(row);
      if(navigator.vibrate) navigator.vibrate(15);
    }, 500);
  });
  el.addEventListener('pointermove', (e) => { if(p0 && Math.hypot(e.clientX - p0.x, e.clientY - p0.y) > 6) stop(); });
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* 動きを つける ときの おまけ。左右 反対・髪の やわらかさ */
function motionOpts(box, O, hairNote){
  box.appendChild(heading('おまけ'));
  const fb = button((O.flip ? '✓ ' : '') + '↔ 左右 反対', () => { O.flip = !O.flip; onChange(); });
  fb.classList.toggle('on', !!O.flip);
  box.appendChild(btnRow(fb));
  box.appendChild(slider('パーツの おくれ', () => O.lag || 0, v => { O.lag = v; }, 0, 0.3, 0.01,
    v => v < 0.005 ? 'なし' : v.toFixed(2) + '秒'));
  box.appendChild(slider('髪の やわらかさ', () => O.hair, v => { O.hair = v; }, 0, 1, 0.05,
    v => v < 0.03 ? 'そのまま' : v < 0.4 ? 'すこし やわらか' : v < 0.75 ? 'やわらか' : 'とても やわらか'));
  const n = document.createElement('div');
  n.className = 'empty';
  n.style.textAlign = 'left';
  n.textContent = '動きを えらぶ ときに かかります。' + hairNote;
  box.appendChild(n);
}

/* ---------- パーツごとに 直す（反対・強さ・やわらかさ・おくれ） ---------- */
let charPart = null;
function charPartRow(box, root, set, apply){
  const parts = rigParts(S.proj, root);
  if(!parts.length) return;
  box.appendChild(heading('パーツごと'));
  /* ゆれる パーツ（髪・イヤリング・リボン）に まとめて パペットを 組む */
  {
    const swingy = S.proj.layers.filter(x => parts.some(p => p.id === x.id) && /Hair|hair|earring|swing/.test(x.rigRole || '') && !(x.pins && x.pins.length >= 2));
    if(swingy.length) box.appendChild(btnRow(button('🧷 髪・ゆれる もの ' + swingy.length + 'まいに パペットを 組む', () => {
      let n = 0;
      edit('パペットを まとめて 組む', () => { swingy.forEach(x => { if(autoPins(S.proj, x, 4)) n++; }); applyRig(S.proj, root); });
      notify(n + 'まいに パペットを 組みました。毛先ほど しなって ゆれます');
      onChange();
    })));
  }
  const cur = selected();
  if(cur && parts.some(p => p.id === cur.id) && charPart !== cur.id && !charPartPinned) charPart = cur.id;
  if(!parts.some(p => p.id === charPart)) charPart = parts[0].id;
  set.per = set.per || {};
  const sel = document.createElement('select');
  parts.forEach(p => {
    const o = document.createElement('option');
    o.value = p.id; o.textContent = p.name + (set.per[p.id] && Object.keys(set.per[p.id]).length ? ' ✎' : '');
    if(p.id === charPart) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => { charPart = sel.value; charPartPinned = true; onChange(); });
  box.appendChild(field('パーツ', sel));
  const po = () => (set.per[charPart] = set.per[charPart] || {});
  const has = set.per[charPart] || {};
  const fb = button((has.flip ? '✓ ' : '') + '↔ この パーツだけ 反対', () => {
    edit('パーツを 反対', () => { po().flip = !po().flip; applyRig(S.proj, root); });
    onChange();
  });
  fb.classList.toggle('on', !!has.flip);
  box.appendChild(btnRow(fb));
  box.appendChild(slider('強さ', () => has.gain == null ? 1 : has.gain, v => { po().gain = v; apply(); },
    0, 3, 0.05, v => Math.round(v * 100) + '%'));
  box.appendChild(slider('やわらかさ', () => has.soft == null ? 0 : has.soft, v => { po().soft = v; apply(); },
    0, 1, 0.05, v => v < 0.03 ? 'ふつう' : Math.round(v * 100) + '%'));
  box.appendChild(slider('おくれ', () => has.lag == null ? (set.lag || 0) : has.lag, v => { po().lag = v; apply(); },
    0, 1, 0.05, v => v < 0.03 ? 'なし' : Math.round(v * 100) + '%'));
  /* 🧷 パペット・🦴 骨を 組む／直す */
  if(charPart.startsWith('b:')){
    const hid = charPart.split(':')[1];
    box.appendChild(btnRow(button('🦴 骨を 直す', () => {
      S.sel = hid; onChange();
      const t = document.getElementById('hone'); if(t) t.click();
    })));
  } else {
    const L = S.proj.layers.find(x => x.id === charPart);
    const hasPins = L && L.pins && L.pins.length >= 2;
    box.appendChild(btnRow(
      button(hasPins ? '🧷 パペットを 組みなおす' : '🧷 パペットを 組む（しなる ように）', () => {
        let ok = false;
        edit('パペットを 組む', () => { ok = autoPins(S.proj, L, 4); applyRig(S.proj, root); });
        notify(ok ? '「' + L.name + '」に パペットを 組みました' : '絵が ない ので 組めませんでした');
        onChange();
      }),
      button('📍 ピンを 自分で 直す', () => {
        S.sel = L.id; onChange();
        const t = document.getElementById('pivot'); if(t) t.click();
      })
    ));
  }
  if(set.per[charPart] && Object.keys(set.per[charPart]).length){
    box.appendChild(btnRow(button('この パーツを ぜんたいと 同じに もどす', () => {
      edit('パーツを もどす', () => { delete set.per[charPart]; applyRig(S.proj, root); });
      onChange();
    })));
  }
}
let charPartPinned = false;

/* 🎬 映画の 黒帯 */
function cineRow(box){
  box.appendChild(heading('🎬 映画の 黒帯'));
  const c = S.proj.cine;
  const on = !!(c && c.on);
  const tg = button(on ? '🎬 黒帯 … オン' : '🎬 黒帯 … オフ', () => {
    edit('映画の 黒帯', () => {
      if(on) S.proj.cine.on = false;
      else S.proj.cine = Object.assign(newCine(), S.proj.cine || {}, { on: true });
    });
    onChange();
  });
  tg.classList.toggle('on', on);
  box.appendChild(btnRow(tg));
  if(!on) return;
  /* 横長の 画面なら 映画の 比率で ちょうど いい 太さに */
  const aspect = (A) => { const r = S.proj.w / S.proj.h; return r < A ? +((1 - r / A) / 2).toFixed(3) : 0.1; };
  box.appendChild(btnRow(
    button('ビスタ（1.85）', () => { edit('黒帯の 太さ', () => { c.size = aspect(1.85); }); onChange(); }),
    button('シネスコ（2.39）', () => { edit('黒帯の 太さ', () => { c.size = aspect(2.39); }); onChange(); })
  ));
  box.appendChild(slider('帯の 太さ', () => c.size, v => { c.size = v; }, 0.02, 0.35, 0.005, v => Math.round(v * 100) + '%'));
  box.appendChild(colorPick('帯の 色', () => c.color || '#000000', v => { c.color = v; }));
  /* 🗂 レイヤーに する。仕上げの 黒帯は いつも いちばん 上に 描かれる ので、
     その 上に 文字を のせたい ときは ふつうの レイヤーに 焼きつける。
     あとから 足す 文字は 上に 重なる（ならびで 入れかえも できる） */
  box.appendChild(btnRow(button('🗂 レイヤーに する（上に 文字を のせられる）', () => {
    const W = S.proj.w, Hh = S.proj.h, bh = Math.round(Hh * (c.size || 0.12));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = Hh;
    const g = cv.getContext('2d'); g.fillStyle = c.color || '#000000';
    g.fillRect(0, 0, W, bh); g.fillRect(0, Hh - bh, W, bh);
    const src = cv.toDataURL('image/png');
    const im = new Image(); im.src = src;
    edit('黒帯を レイヤーに する', () => {
      const id = addAsset('黒帯', src, W, Hh, im);
      const l = newLayer('黒帯', [id]);
      l.x = W / 2; l.y = Hh / 2;
      S.proj.layers.unshift(l);
      S.sel = l.id;
      S.proj.cine.on = false;
    });
    notify('黒帯を レイヤーに しました。文字を 足すと この 上に のります');
    onChange();
  })));
  const sb = button((c.slide ? '✓ ' : '') + 'はじめに すっと 出る', () => { edit('黒帯の 出かた', () => { c.slide = !c.slide; }); onChange(); });
  sb.classList.toggle('on', !!c.slide);
  box.appendChild(btnRow(sb));
  if(c.slide) box.appendChild(slider('出る 長さ', () => c.inDur || 0.8, v => { c.inDur = v; }, 0.1, 3, 0.05, v => v.toFixed(2) + '秒'));
}

/* ---------- 🔭 深度レンズ（絵の 奥行きを 読んで 距離で 加工） ---------- */
let lensTab = 'blur';
function lensRow(box, l){
  if(!l || l.kind !== 'image' || !l.frames || !l.frames.length) return;
  box.appendChild(heading('🔭 深度レンズ'));
  const L = l.dlens;
  const n = document.createElement('div');
  n.className = 'empty'; n.style.textAlign = 'left'; n.style.whiteSpace = 'pre-line';
  n.textContent = !L || !L.dep
    ? '絵の 奥行きを AI で 読みとって、ぼかし・霧・色調・ライト・切り抜き・立体（動く 写真）を かけます。\nAI は 初回だけ 30〜100MB 読みこみます。絵は 端末の 中で 処理して、外へは 送りません。'
    : '奥行きを 読みとって あります（白が 手前・黒が 奥）。';
  box.appendChild(n);
  const read = button(L && L.dep ? '🪄 奥行きを 読みなおす' : '🪄 AI で 奥行きを 読みとる', async () => {
    const img = S.imgs[l.frames[0]];
    if(!img) return notify('絵が まだ 読めて いません');
    read.disabled = true;
    try{
      const id = await readDepth(img, l.name, (r) => { read.textContent = 'AI を 読みこみ中 ' + Math.round(r * 100) + '%'; });
      edit('深度レンズ', () => { l.dlens = Object.assign(newLens(), l.dlens || {}, { on: true, dep: id }); autoFocus(l); });
      notify('奥行きを 読みとりました。人に ピントを 合わせて あります');
    }catch(e){ console.error(e); notify('AI が 使えませんでした。通信を たしかめて もう一度'); }
    read.disabled = false;
    onChange();
  });
  box.appendChild(btnRow(read));
  if(!L || !L.dep) return;
  const tg = button(L.on ? '🔭 深度レンズ … オン' : '🔭 深度レンズ … オフ', () => { edit('深度レンズ', () => { L.on = !L.on; }); onChange(); });
  tg.classList.toggle('on', !!L.on);
  const vw = button(L.view === 1 ? '✓ 深度マップを 見る' : '深度マップを 見る', () => { edit('深度マップ', () => { L.view = L.view === 1 ? 0 : 1; }); onChange(); });
  vw.classList.toggle('on', L.view === 1);
  box.appendChild(btnRow(tg, vw));
  if(!L.on) return;
  const TABS = [['blur', 'ぼかし'], ['fog', '霧'], ['tone', '色調'], ['light', 'ライト'], ['cut', '切り抜き'], ['tri', '立体']];
  const tr = document.createElement('div'); tr.className = 'rowbtns wrap';
  TABS.forEach(([k, name]) => {
    const b = button((L[k] && L[k].on ? '● ' : '') + name, () => { lensTab = k; onChange(); });
    b.classList.toggle('on', lensTab === k);
    tr.appendChild(b);
  });
  box.appendChild(tr);
  const O = L[lensTab];
  const sw = button(O.on ? '✓ かける' : 'かけない', () => { edit('深度レンズ', () => { O.on = !O.on; }); onChange(); });
  sw.classList.toggle('on', !!O.on);
  box.appendChild(btnRow(sw));
  const rng = (label, key, min, max, fmt) => box.appendChild(slider(label, () => O[key], v => { O[key] = Math.round(v); }, min, max, 1, fmt || (v => Math.round(v) + '')));
  const oku = v => '奥行き ' + Math.round(v);
  const pct = v => Math.round(v) + '%';
  const tapBtn = (label, fn) => box.appendChild(btnRow(button('📍 ' + label, () => {
    S._lensTap = { id: l.id, fn: (u, v) => { edit('深度レンズ', () => fn(u, v, Math.round(depthAt(l, u, v) * 100))); onChange(); } };
    notify('絵の 上を タップしてね');
  })));
  if(lensTab === 'blur'){
    tapBtn('タップした ところに ピント', (u, v, d) => { O.on = true; O.focus = d; });
    rng('ピント位置（← 奥・手前 →）', 'focus', 0, 100, oku);
    rng('ピントの 合う 幅', 'range', 0, 40, v => '±' + Math.round(v));
    rng('ぼけの 強さ', 'f', 0, 100, v => 'f/' + (16 * Math.pow(1.4 / 16, v / 100)).toFixed(1).replace(/\.0$/, ''));
    const fb = button((O.front ? '✓ ' : '') + '手前の ものも ぼかす（前ボケ）', () => { edit('前ボケ', () => { O.front = !O.front; }); onChange(); });
    fb.classList.toggle('on', !!O.front); box.appendChild(btnRow(fb));
  } else if(lensTab === 'fog'){
    box.appendChild(btnRow(...[['朝もや', '#e6ebf0'], ['夕もや', '#f4c9a8'], ['夜霧', '#2b3550'], ['桜霞', '#f6d3e2']].map(([nm, c]) =>
      button(nm, () => { edit('霧', () => { O.on = true; O.col = c; }); onChange(); }))));
    box.appendChild(colorPick('霧の 色', () => O.col, v => { O.col = v; }));
    rng('こさ', 'dens', 0, 100, pct); rng('はれて いる 手前の 幅', 'start', 0, 90, pct);
    rng('下に たまる', 'low', 0, 100, pct); rng('光の にじみ', 'glow', 0, 100, pct);
  } else if(lensTab === 'tone'){
    box.appendChild(btnRow(...['モノクロ', 'セピア', '色を のせる', '暗く する'].map((nm, k) => {
      const b = button(nm, () => { edit('色調', () => { O.on = true; O.mode = k; }); onChange(); }); b.classList.toggle('on', O.mode === k); return b; })));
    if(O.mode === 2) box.appendChild(colorPick('のせる 色', () => O.col, v => { O.col = v; }));
    tapBtn('タップした ところより 手前を 残す', (u, v, d) => { O.on = true; O.split = Math.max(0, d - 12); });
    rng('境目の 奥行き', 'split', 0, 100, oku); rng('境目の ぼかし', 'soft', 0, 30);
    rng('かかり具合', 'amt', 0, 100, pct); rng('手前の 色を あざやかに', 'pop', 0, 100, pct);
  } else if(lensTab === 'light'){
    tapBtn(O.list.length ? 'タップした ところへ ライトを うごかす' : 'タップした ところに ライトを 置く', (u, v, d) => {
      O.on = true;
      if(!O.list.length){ O.list.push({ x: u, y: v, z: Math.min(100, d + 8), pre: 0, col: LIGHT_PRE[0][1], i: 130, r: 60 }); O.sel = 0; }
      else { const q = O.list[O.sel] || O.list[0]; q.x = u; q.y = v; q.z = Math.min(100, d + 8); }
    });
    const lr = document.createElement('div'); lr.className = 'rowbtns wrap';
    O.list.forEach((q, k) => { const b = button('ライト' + (k + 1), () => { O.sel = k; onChange(); }); b.classList.toggle('on', k === O.sel); lr.appendChild(b); });
    if(O.list.length < 4) lr.appendChild(button('＋ 足す', () => { edit('ライトを 足す', () => { O.on = true; O.list.push({ x: 0.3 + Math.random() * 0.4, y: 0.3 + Math.random() * 0.3, z: 60, pre: 0, col: LIGHT_PRE[0][1], i: 130, r: 60 }); O.sel = O.list.length - 1; }); onChange(); }));
    if(O.list.length) lr.appendChild(button('✕ 消す', () => { edit('ライトを 消す', () => { O.list.splice(O.sel, 1); O.sel = Math.max(0, O.sel - 1); }); onChange(); }));
    box.appendChild(lr);
    const q = O.list[O.sel];
    if(q){
      box.appendChild(btnRow(...LIGHT_PRE.map(([nm, c], k) => { const b = button(nm, () => { edit('ライトの 色', () => { q.col = c; q.pre = k; }); onChange(); }); b.classList.toggle('on', q.pre === k); return b; })));
      box.appendChild(colorPick('ライトの 色', () => q.col, v => { q.col = v; q.pre = -1; }));
      const qr = (label, key, min, max, fmt) => box.appendChild(slider(label, () => q[key], v => { q[key] = Math.round(v); }, min, max, 1, fmt));
      qr('明るさ', 'i', 0, 300, pct); qr('光の 届く 範囲', 'r', 0, 100, pct); qr('ライトの 奥行き', 'z', 0, 100, oku);
      box.appendChild(slider('よこの 場所', () => q.x * 100, v => { q.x = v / 100; }, 0, 100, 1, pct));
      box.appendChild(slider('たての 場所', () => q.y * 100, v => { q.y = v / 100; }, 0, 100, 1, pct));
    }
    rng('周りを 暗く する', 'amb', 0, 100, pct); rng('凹凸の 強さ', 'bump', 0, 100, pct);
    const sb = button((O.shadow ? '✓ ' : '') + '物の 影を 落とす', () => { edit('影', () => { O.shadow = !O.shadow; }); onChange(); });
    sb.classList.toggle('on', !!O.shadow); box.appendChild(btnRow(sb));
  } else if(lensTab === 'cut'){
    tapBtn('タップした ところを 残す', (u, v, d) => { O.on = true; O.far = Math.max(0, d - 15); O.near = 100; });
    rng('奥の 境目', 'far', 0, 100, oku); rng('手前の 境目', 'near', 0, 100, oku); rng('ふちの ぼかし', 'soft', 0, 20);
    box.appendChild(btnRow(...['透明', '色で ぬる'].map((nm, k) => { const b = button(nm, () => { edit('切り抜き', () => { O.bg = k; }); onChange(); }); b.classList.toggle('on', O.bg === k); return b; })));
    if(O.bg === 1) box.appendChild(colorPick('うしろの 色', () => O.col, v => { O.col = v; }));
  } else if(lensTab === 'tri'){
    const t2 = document.createElement('div'); t2.className = 'empty'; t2.style.textAlign = 'left';
    t2.textContent = '奥行きを もとに 視点を 少し ずらして、絵を 立体的に ゆらします。作品の 時間で 動くので、書き出しにも 入ります。';
    box.appendChild(t2);
    rng('ゆれの 大きさ', 'amp', 0, 100, pct);
    box.appendChild(slider('1周の 長さ', () => O.sec || 4, v => { O.sec = v; }, 1, 12, 0.5, v => (+v).toFixed(1) + '秒'));
  }
}
