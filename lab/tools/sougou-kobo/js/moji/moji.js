/* 🔤 動く文字（kind: 'moji'）。動画工房の「1文字ずつ 動く 文字」を レイヤーに した もの。

   作品と 同じ 大きさの 紙に、まん中を 0 に して 文字を 描く。
   レイヤーの 動かす・大きさ・回転・効果は ほかと 同じに きく。
   時間は レイヤーの「出す ところ」の はじまりが 0。おわりで 消えかたが 出る。 */
import { newLayer } from '../engine/layer.js?v=444';
import { drawText, ensureFont, glyphSpots } from './text.js?v=444';

export function newMojiText(){
  return {
    str: 'ここに もじ', size: 110, color: '#FFFEF7', stroke: '#1E1C14',
    sw: 10, weight: 800, align: 'center', bgOn: false, bgColor: '#E1DD60',
    font: 'rounded', vertical: false, tsume: 0, lineGap: 1.32,
    tracking: 0, kerning: 0, curve: 0,
    skewH: 0, skewV: 0, flipH: false, flipV: false,
    grad: false, color2: '#E1DD60', gradDir: 90,
    shadowOn: false, shadowColor: '#1E1C14', shadowX: 6, shadowY: 8, shadowBlur: 0,
    glowOn: false, glowColor: '#E1DD60', glowSize: 18,
    charOn: false, off: {},
    fxIn: 'pop', fxOut: 'fade', fxLoop: 'none',
    unit: 'char', inDur: .45, outDur: .3, stagger: .05,
    inBeat: 0, outBeat: 0, order: 'fwd', ease: 'out', dist: 0, angle: 90,
    loopAmt: 1, loopSec: .5, loopLag: true, mblur: 0
  };
}

export function newMojiLayer(project, str){
  const l = newLayer('動く文字', []);
  l.kind = 'moji';
  l.moji = newMojiText();
  if(str) l.moji.str = str;
  l.pw = project.w; l.ph = project.h;
  l.x = project.w / 2; l.y = project.h / 2;
  return l;
}

export function mojiCanvas(l, time, project){
  const w = Math.max(1, project.w), h = Math.max(1, project.h);
  if(!l._mjC || l._mjC.width !== w || l._mjC.height !== h){
    l._mjC = document.createElement('canvas');
    l._mjC.width = w; l._mjC.height = h;
    l._mjC.complete = true;
    l._mjC.naturalWidth = w; l._mjC.naturalHeight = h;
  }
  l.pw = w; l.ph = h;
  const T = l.moji;
  if(T.font && T.font.startsWith('g-')) ensureFont(T.font);
  const s = l.span;
  const from = s && s.from > 0 ? s.from : 0;
  const to = s && s.to != null ? s.to : project.duration;
  const local = time - from, dur = Math.max(0.05, to - from);
  const g = l._mjC.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, w, h);
  g.translate(w / 2, h / 2);
  drawText(g, { text: T, dur }, local, time);
  l._tight = tightOf(g, T, w, h);
  return l._mjC;
}

/* 文字の まわりの 四角（紙の 中の ざひょう）。わくと つかむ ところに つかう */
function tightOf(g, T, w, h){
  let spots;
  try{ spots = glyphSpots(g, T); }catch(e){ return null; }
  if(!spots || !spots.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for(const s of spots){
    const r = Math.max(s.w, s.h) * (s.rot ? 0.75 : 0.5);
    const hw = s.rot ? r : s.w / 2, hh = s.rot ? r : s.h / 2;
    x0 = Math.min(x0, s.x - hw); x1 = Math.max(x1, s.x + hw);
    y0 = Math.min(y0, s.y - hh); y1 = Math.max(y1, s.y + hh);
  }
  const pad = (T.size || 100) * 0.12 + (T.sw || 0) / 2;
  return { x0: w / 2 + x0 - pad, y0: h / 2 + y0 - pad, x1: w / 2 + x1 + pad, y1: h / 2 + y1 + pad };
}
