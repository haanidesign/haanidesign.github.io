/* WebGL2 で メッシュを 描く。
   クリッピング（下の パーツの 形で 切りぬく）は ステンシルで やる:
   土台の パーツを 描く ときに 不透明な 所へ 番号を 書き、上に のる パーツは その番号の 所だけ 描く。 */

const VS = `#version 300 es
in vec2 aPos; in vec2 aUv;
uniform vec4 uM;    // 拡大x, 拡大y, ずらしx, ずらしy（モデル → クリップ座標）
out vec2 vUv;
void main(){ vUv = aUv; gl_Position = vec4(aPos.x*uM.x + uM.z, aPos.y*uM.y + uM.w, 0.0, 1.0); }`;
const FS = `#version 300 es
precision mediump float;
in vec2 vUv; uniform sampler2D uT; uniform float uA; uniform float uCut;
out vec4 o;
void main(){ vec4 c = texture(uT, vUv); if(c.a <= uCut) discard; o = c * uA; }`;

export class Renderer {
  constructor(canvas, opts = {}) {
    this.cv = canvas;
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, stencil: true, antialias: true, preserveDrawingBuffer: !!opts.keep });
    if (!gl) throw new Error('この ブラウザは WebGL2 が 使えません');
    this.gl = gl;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pg = gl.createProgram();
    gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
    this.pg = pg;
    this.loc = { pos: gl.getAttribLocation(pg, 'aPos'), uv: gl.getAttribLocation(pg, 'aUv'), M: gl.getUniformLocation(pg, 'uM'), A: gl.getUniformLocation(pg, 'uA'), cut: gl.getUniformLocation(pg, 'uCut'), T: gl.getUniformLocation(pg, 'uT') };
    this.posBuf = gl.createBuffer();
    this.tex = new Map();       // 素材の 名前 → テクスチャ
    this.meshBuf = new WeakMap();
    gl.useProgram(pg);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(this.loc.T, 0);
  }
  texture(key, src) {
    const gl = this.gl;
    if (this.tex.has(key)) return this.tex.get(key);
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.tex.set(key, t);
    return t;
  }
  forget(keep) {   // 使わなく なった テクスチャを すてる
    for (const [k, t] of this.tex) if (!keep.has(k)) { this.gl.deleteTexture(t); this.tex.delete(k); }
  }
  bufs(mesh) {
    let b = this.meshBuf.get(mesh);
    if (b) return b;
    const gl = this.gl;
    b = { uv: gl.createBuffer(), idx: gl.createBuffer(), n: mesh.idx.length };
    gl.bindBuffer(gl.ARRAY_BUFFER, b.uv); gl.bufferData(gl.ARRAY_BUFFER, mesh.uv, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);
    this.meshBuf.set(mesh, b);
    return b;
  }
  /* view: {s, ox, oy}（モデル1px → 画面 CSS px）、dpr。bg: null か [r,g,b]（0〜1） */
  begin(view, dpr, bg) {
    const gl = this.gl, W = this.cv.width, H = this.cv.height;
    gl.viewport(0, 0, W, H);
    if (bg) gl.clearColor(bg[0], bg[1], bg[2], 1); else gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    const k = dpr;
    gl.uniform4f(this.loc.M, 2 * view.s * k / W, -2 * view.s * k / H, 2 * view.ox * k / W - 1, 1 - 2 * view.oy * k / H);
    this.ref = 0;
  }
  /* mode: 'plain' ふつう / 'base' 土台（番号を 書く） / 'clip' 番号の 所だけ */
  draw(mesh, verts, texKey, alpha, mode) {
    const gl = this.gl, t = this.tex.get(texKey);
    if (!t || !mesh.idx.length) return;
    const b = this.bufs(mesh);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.posBuf); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(this.loc.pos); gl.vertexAttribPointer(this.loc.pos, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, b.uv);
    gl.enableVertexAttribArray(this.loc.uv); gl.vertexAttribPointer(this.loc.uv, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.idx);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1f(this.loc.A, alpha);
    if (mode === 'base') {
      if (++this.ref > 255) { gl.clear(gl.STENCIL_BUFFER_BIT); this.ref = 1; }
      /* 1回目: 不透明な 所に 番号だけ 書く。2回目: 色を 描く */
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.ALWAYS, this.ref, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
      gl.colorMask(false, false, false, false); gl.uniform1f(this.loc.cut, 0.08);
      gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
      gl.colorMask(true, true, true, true); gl.disable(gl.STENCIL_TEST);
      gl.uniform1f(this.loc.cut, 0.0);
      if (alpha > 0) gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
      return;
    }
    if (mode === 'clip') {
      gl.enable(gl.STENCIL_TEST);
      gl.stencilFunc(gl.EQUAL, this.ref, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
      gl.uniform1f(this.loc.cut, 0.0);
      gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.STENCIL_TEST);
      return;
    }
    gl.uniform1f(this.loc.cut, 0.0);
    gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_SHORT, 0);
  }
}
