/* GIF を 作る（PSD アバタースタジオの ものを そのまま 移した）。中央値分割の 共通パレット ＋ LZW。透過は 1bit。 */
export function medianCut(px, n){
  const range = b => { let mn=[255,255,255], mx=[0,0,0];
    for(const p of b) for(let i=0;i<3;i++){ if(p[i]<mn[i])mn[i]=p[i]; if(p[i]>mx[i])mx[i]=p[i]; }
    return Math.max(mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]); };
  const widest = b => { let mn=[255,255,255], mx=[0,0,0];
    for(const p of b) for(let i=0;i<3;i++){ if(p[i]<mn[i])mn[i]=p[i]; if(p[i]>mx[i])mx[i]=p[i]; }
    const d=[mx[0]-mn[0], (mx[1]-mn[1])*1.2, mx[2]-mn[2]];
    return d[0]>=d[1]&&d[0]>=d[2] ? 0 : (d[1]>=d[2] ? 1 : 2); };
  let boxes = [px];
  while(boxes.length < n){
    boxes.sort((a,b)=> range(b)-range(a));
    const b = boxes.shift();
    if(!b || b.length < 2){ if(b) boxes.push(b); break; }
    const ch = widest(b);
    b.sort((x,y)=> x[ch]-y[ch]);
    const m = b.length >> 1;
    boxes.push(b.slice(0,m), b.slice(m));
  }
  return boxes.filter(b=>b && b.length).map(b=>{
    let r=0,g=0,bl=0; for(const p of b){ r+=p[0]; g+=p[1]; bl+=p[2]; }
    return [Math.round(r/b.length), Math.round(g/b.length), Math.round(bl/b.length)];
  });
}

// --- LZW (GIF仕様) ---
function lzwEncode(indices, minCodeSize){
  const out = [];
  let cur = 0, curBits = 0;
  const chunk = [];
  const flushChunk = ()=>{ if(!chunk.length) return; out.push(chunk.length, ...chunk); chunk.length = 0; };
  const push = (code, len)=>{
    cur |= code << curBits; curBits += len;
    while(curBits >= 8){
      chunk.push(cur & 255); cur >>= 8; curBits -= 8;
      if(chunk.length === 255) flushChunk();
    }
  };
  const clear = 1 << minCodeSize, eoi = clear + 1;
  let dict, next, codeSize;
  const reset = ()=>{ dict = new Map(); next = eoi + 1; codeSize = minCodeSize + 1; };
  reset(); push(clear, codeSize);
  let prefix = indices[0];
  for(let i=1;i<indices.length;i++){
    const k = indices[i], key = prefix * 4096 + k;
    if(dict.has(key)){ prefix = dict.get(key); continue; }
    push(prefix, codeSize);
    dict.set(key, next++);
    if(next - 1 === (1 << codeSize) && codeSize < 12) codeSize++;
    if(next > 4095){ push(clear, codeSize); reset(); }
    prefix = k;
  }
  push(prefix, codeSize);
  push(eoi, codeSize);
  if(curBits > 0){ chunk.push(cur & 255); if(chunk.length === 255) flushChunk(); }
  flushChunk();
  out.push(0);   // ブロック終端
  return out;
}

/* frames: [{index:Uint8Array}] / palette: [[r,g,b],...] / transparent: index or -1 */
export function gifBuild(frames, w, h, delayCs, palette, transparent){
  const bytes = [];
  const u8 = v => bytes.push(v & 255);
  const u16 = v => { bytes.push(v & 255, (v >> 8) & 255); };
  const str = s => { for(const c of s) bytes.push(c.charCodeAt(0)); };

  let bits = 1; while((1 << bits) < palette.length) bits++;   // 色表サイズ(2^bits)
  const tableLen = 1 << bits;

  str("GIF89a");
  u16(w); u16(h);
  u8(0x80 | ((bits-1) << 4) | (bits-1));   // 全体色表あり
  u8(0); u8(0);
  for(let i=0;i<tableLen;i++){
    const c = palette[i] || [0,0,0];
    u8(c[0]); u8(c[1]); u8(c[2]);
  }
  // 無限ループ
  u8(0x21); u8(0xFF); u8(0x0B); str("NETSCAPE2.0"); u8(0x03); u8(0x01); u16(0); u8(0);

  for(const f of frames){
    u8(0x21); u8(0xF9); u8(0x04);
    // 透過ありなら「背景に戻す」で消してから次を描かないと絵が残る
    u8(((transparent >= 0 ? 2 : 1) << 2) | (transparent >= 0 ? 1 : 0));
    u16(delayCs);
    u8(transparent >= 0 ? transparent : 0);
    u8(0);
    u8(0x2C); u16(0); u16(0); u16(w); u16(h); u8(0);
    const min = Math.max(2, bits);
    u8(min);
    for(const b of lzwEncode(f, min)) bytes.push(b);
  }
  u8(0x3B);
  return new Uint8Array(bytes);
}
