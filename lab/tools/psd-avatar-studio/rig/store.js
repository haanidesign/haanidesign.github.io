/* しまう 所。
   手元の サーバーが あれば そこへ（PC と タブレットで 同じ 作品が 開ける）。
   なければ（公開サイトなど）この ブラウザの IndexedDB へ。
   作業中の 状態と 絵は いつも IndexedDB にも 置く（タブが 落ちても 消えない）。 */

let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    const q = indexedDB.open('psdRig', 1);
    q.onupgradeneeded = () => { const d = q.result; ['projects', 'assets', 'work'].forEach(s => d.objectStoreNames.contains(s) || d.createObjectStore(s)); };
    q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
  });
  return dbp;
}
async function tx(store, fn, mode = 'readonly') {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(store, mode), s = t.objectStore(store);
    let out; const r = fn(s);
    if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
}
const idbGet = (s, k) => tx(s, st => st.get(k));
const idbPut = (s, k, v) => tx(s, st => st.put(v, k), 'readwrite');
const idbDel = (s, k) => tx(s, st => st.delete(k), 'readwrite');
const idbAll = s => tx(s, st => st.getAll());
const idbKeys = s => tx(s, st => st.getAllKeys());

/* 絵の 名前（中身から 作る。crypto.subtle は タブレットの http では 使えないので 自前） */
export async function hashBlob(blob) {
  const b = new Uint8Array(await blob.arrayBuffer());
  let h1 = 0x811c9dc5 | 0, h2 = 0x01000193 ^ b.length;
  for (let i = 0; i < b.length; i++) { h1 = Math.imul(h1 ^ b[i], 16777619); h2 = Math.imul(h2 + b[i], 2654435761) ^ (h2 >>> 13); }
  return ('00000000' + (h1 >>> 0).toString(16)).slice(-8) + ('00000000' + (h2 >>> 0).toString(16)).slice(-8) + b.length.toString(36);
}

export const Store = {
  server: false,
  async init() {
    try {
      const r = await fetch('/api/rig/ping', { cache: 'no-store' });
      this.server = r.ok && (await r.json()).ok === true;
    } catch (_) { this.server = false; }
    return this.server;
  },
  async list() {
    if (this.server) { const r = await fetch('/api/rig/projects', { cache: 'no-store' }); return r.json(); }
    const all = await idbAll('projects');
    return (all || []).map(d => ({ id: d.id, name: d.name, updated: d.updated, thumb: d.thumb })).sort((a, b) => b.updated - a.updated);
  },
  async load(id) {
    if (this.server) { const r = await fetch('/api/rig/projects/' + id, { cache: 'no-store' }); if (!r.ok) throw new Error('開けませんでした'); return r.json(); }
    const d = await idbGet('projects', id); if (!d) throw new Error('見つかりません'); return d;
  },
  async save(id, data) {
    /* 先に 絵を そろえる */
    for (const a of new Set(data.parts.map(p => p.asset))) await this.pushAsset(a);
    data.id = id; data.updated = Date.now();
    if (this.server) {
      const r = await fetch('/api/rig/projects/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error('保存できませんでした'); return (await r.json()).updated;
    }
    await idbPut('projects', id, data); return data.updated;
  },
  async remove(id) {
    if (this.server) { await fetch('/api/rig/projects/' + id, { method: 'DELETE' }); return; }
    await idbDel('projects', id);
  },
  /* 絵 */
  async putAssetLocal(hash, blob) { await idbPut('assets', hash, blob); },
  async pushAsset(hash) {
    if (!this.server) return;
    const h = await fetch('/api/rig/assets/' + hash, { method: 'HEAD' });
    if (h.ok) return;
    const blob = await idbGet('assets', hash);
    if (!blob) return;
    await fetch('/api/rig/assets/' + hash, { method: 'PUT', body: blob });
  },
  async getAsset(hash) {
    let b = await idbGet('assets', hash);
    if (b) return b;
    if (this.server) {
      const r = await fetch('/api/rig/assets/' + hash);
      if (r.ok) { b = await r.blob(); await idbPut('assets', hash, b); return b; }
    }
    return null;
  },
  /* 作業中 */
  async saveWork(w) { await idbPut('work', 'cur', w); },
  async loadWork() { return idbGet('work', 'cur'); },
  /* 使って いない 絵を IndexedDB から 消す（作業中と しまった 作品で 使って いる ものは 残す） */
  async gc(used) {
    const keep = new Set(used);
    for (const d of (await idbAll('projects')) || []) for (const p of d.parts || []) keep.add(p.asset);
    for (const k of (await idbKeys('assets')) || []) if (!keep.has(k)) await idbDel('assets', k);
  },
};
