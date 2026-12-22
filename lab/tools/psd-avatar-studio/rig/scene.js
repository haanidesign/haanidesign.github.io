/* 作品（proj）と いまの 値から、描く 順番と 頂点を 作る。画面と 書き出しで 同じ ものを 使う。 */
import { buildMesh, deformPart, Physics, ROLES, blinkAt } from './engine.js?v=12';

export class Scene {
  constructor() {
    this.meshes = new Map();   // part.id → mesh
    this.verts = new Map();    // part.id → Float32Array（曲げた あと）
    this.phys = new Physics();
    this.alpha = new Map();    // part.id → 小さい 不透明度
  }
  /* パーツの 増減・メッシュの 細かさの 変化に 合わせて 作り直す */
  sync(proj) {
    const keep = new Set();
    for (const p of proj.parts) {
      keep.add(p.id);
      const m = this.meshes.get(p.id);
      const sig = `${p.mesh.cols}x${p.mesh.rows}@${p.x},${p.y},${p.w},${p.h}`;
      if (!m || m.sig !== sig) {
        const nm = buildMesh(p, this.alpha.get(p.id));
        nm.sig = sig;
        this.meshes.set(p.id, nm);
        this.verts.set(p.id, new Float32Array(nm.n * 2));
      }
    }
    for (const k of [...this.meshes.keys()]) if (!keep.has(k)) { this.meshes.delete(k); this.verts.delete(k); }
  }
  /* 頂点を 計算する。V はもう 時間軸・自動の 動きを 足した 最終の 値 */
  pose(proj, V, blink, breathPh, dt, physOn, wavePh) {
    const has = r => proj.parts.some(p => p.role === r && p.visible !== false);
    const S = { V, blink, breathPh, wavePh, hasIris: has('iris'), eyeDiff: has('eyeSmileClose') };
    if (physOn && dt > 0) this.phys.step(Math.min(dt, 0.1), proj, S);
    if (physOn) S.bend = this.phys.bends(proj, V);
    for (const p of proj.parts) {
      const m = this.meshes.get(p.id); if (!m) continue;
      deformPart(p, m, proj, S, this.verts.get(p.id));
    }
  }
  /* 描く 順番: クリッピングの 土台の すぐ あとに、のる パーツを 描く */
  order(proj, V, blink) {
    const P = proj.parts, out = [];
    const hasEyeClose = P.some(p => p.role === 'eyeClose' && p.visible !== false);
    const hasMouthOpen = P.some(p => p.role === 'mouthOpen' && p.visible !== false);
    const hasSmile = P.some(p => p.role === 'eyeSmileClose' && p.visible !== false);
    /* 左右の 目が 別の パーツなら 片目ずつ（ウインク）、1枚なら 平均で きめる */
    const fx = proj.rig.face ? proj.rig.face.x : proj.w / 2;
    const eyeOf = p => {
      const o = p.x + p.w <= fx ? V.eyeL : p.x >= fx ? V.eyeR : (V.eyeL + V.eyeR) / 2;
      const e = proj.rig.eyes && proj.rig.eyes[p.x + p.w / 2 < fx ? 'L' : 'R'], fold = !!(e && e.lid);
      const smile = hasSmile && V.eyeSmile > (fold ? 0.86 : 0.6), shut = o * (1 - blink) * (fold ? 1 - V.eyeSmile : 1) < (fold ? 0.14 : 0.35);
      return smile ? 'smile' : shut && (hasEyeClose || hasSmile) ? (hasEyeClose ? 'close' : 'smile') : 'open';
    };
    const mOpen = V.mouthOpen >= 0.15;
    const show = p => {
      if (p.visible === false || p.role === 'hide') return false;
      if (p.role === 'eyeClose') return eyeOf(p) === 'close';
      if (p.role === 'eyeSmileClose') return eyeOf(p) === 'smile';
      if ((p.role === 'eyeWhite' || p.role === 'iris' || p.role === 'eyeLight' || p.role === 'lash' || p.role === 'lashLow' || p.role === 'lidFold' || p.role === 'lidSkin') && eyeOf(p) !== 'open') return false;
      if (p.role === 'mouthOpen') return mOpen;
      if (p.role === 'mouth' && hasMouthOpen) return !mOpen;
      return true;
    };
    /* 土台を 決める */
    const baseOf = new Map();
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (p.clip) {
        for (let j = i - 1; j >= 0; j--) if (!P[j].clip) { baseOf.set(p.id, P[j].id); break; }
      } else if ((p.role === 'iris' || p.role === 'eyeLight' || p.role === 'lidSkin') && p.autoClip !== false) {
        for (let j = i - 1; j >= 0; j--) if (P[j].role === 'eyeWhite' && !P[j].clip) { baseOf.set(p.id, P[j].id); break; }
      }
    }
    const kids = new Map();
    for (const p of P) { const b = baseOf.get(p.id); if (b) { if (!kids.has(b)) kids.set(b, []); kids.get(b).push(p); } }
    for (const p of P) {
      if (baseOf.has(p.id)) continue;
      if (!show(p)) continue;
      const ch = (kids.get(p.id) || []).filter(show);
      out.push({ p, mode: ch.length ? 'base' : 'plain' });
      for (const c of ch) out.push({ p: c, mode: 'clip' });
    }
    return out;
  }
  render(rd, proj, view, dpr, bg, V, blink, only) {
    rd.begin(view, dpr, bg);
    for (const it of this.order(proj, V, blink)) {
      const m = this.meshes.get(it.p.id); if (!m) continue;
      let a = it.p.opacity != null ? it.p.opacity : 1;
      if (only && only !== it.p.id) a *= 0.25;
      rd.draw(m, this.verts.get(it.p.id), it.p.asset, a, it.mode);
    }
  }
  /* 当たり判定: 上から 順に、曲げた 三角形の 中で 不透明な 所 */
  hit(proj, x, y, V, blink) {
    const list = this.order(proj, V, blink).map(o => o.p).reverse();
    for (const p of list) {
      const m = this.meshes.get(p.id), v = this.verts.get(p.id), al = this.alpha.get(p.id);
      if (!m || !v) continue;
      const I = m.idx;
      for (let k = 0; k < I.length; k += 3) {
        const a = I[k], b = I[k + 1], c = I[k + 2];
        const ax = v[a * 2], ay = v[a * 2 + 1], bx = v[b * 2], by = v[b * 2 + 1], cx = v[c * 2], cy = v[c * 2 + 1];
        const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
        if (Math.abs(d) < 1e-9) continue;
        const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d;
        const l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d;
        const l3 = 1 - l1 - l2;
        if (l1 < 0 || l2 < 0 || l3 < 0) continue;
        if (!al) return p;
        const u = l1 * m.uv[a * 2] + l2 * m.uv[b * 2] + l3 * m.uv[c * 2];
        const w = l1 * m.uv[a * 2 + 1] + l2 * m.uv[b * 2 + 1] + l3 * m.uv[c * 2 + 1];
        const px = Math.min(al.w - 1, Math.max(0, Math.floor(u * al.w))), py = Math.min(al.h - 1, Math.max(0, Math.floor(w * al.h)));
        if (al.d[py * al.w + px] > 24) return p;
      }
    }
    return null;
  }
  bounds(id) {
    const v = this.verts.get(id); if (!v || !v.length) return null;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < v.length; i += 2) { if (v[i] < x0) x0 = v[i]; if (v[i] > x1) x1 = v[i]; if (v[i + 1] < y0) y0 = v[i + 1]; if (v[i + 1] > y1) y1 = v[i + 1]; }
    return [x0, y0, x1, y1];
  }
}

/* 自動の 動き（まばたき・呼吸・ゆらぎ）を 足して 最終の 値を 作る */
export function autoValues(V0, t, opt) {
  const V = Object.assign({}, V0);
  const blink = opt.blink ? blinkAt(t, opt.blinkPeriod || 3.4) : 0;
  const per = opt.breathPeriod || 3.6;
  const breathPh = (t / per) % 1;
  if (opt.idle) {
    /* 書き出しの ループ では、ちょうど 1周で もどる 速さに そろえる */
    const q = k => opt.loopDur ? Math.max(1, Math.round(k * opt.loopDur / (2 * Math.PI))) * 2 * Math.PI / opt.loopDur : k;
    const n = (s, k) => Math.sin(t * q(k) + s) * 0.5 + Math.sin(t * q(k * 2.31) + s * 3.7) * 0.5;
    V.headX += n(1, 0.53) * 0.07; V.headY += n(2, 0.41) * 0.05; V.neckTilt += n(3, 0.37) * 0.06; V.bodyTilt += n(4, 0.29) * 0.04;
    V.gazeX += n(5, 0.6) * 0.1;
  }
  const wq = opt.loopDur ? Math.max(1, Math.round(opt.loopDur / 2.7)) / opt.loopDur : 1 / 2.7;
  return { V, blink, breathPh, wavePh: 2 * Math.PI * wq * t };
}
export { ROLES };
