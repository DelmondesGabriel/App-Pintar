// Pinturas salvas no IndexedDB do aparelho (nada sai do iPad).
// Loja "pinturas": { id, desenho, categoria, criado, atualizado, miniatura: {buf, tipo} }
// Loja "camadas":  { id, camada: {buf, tipo} }  (a tinta em tamanho real, só lida ao reabrir)
// As imagens ficam como ArrayBuffer, que o Safari guarda de forma mais confiável que Blob.
const NOME = 'pintar', VERSAO = 1;
let conexao;

function abrir() {
  if (conexao) return conexao;
  conexao = new Promise((ok, erro) => {
    const r = indexedDB.open(NOME, VERSAO);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('pinturas', { keyPath: 'id' });
      r.result.createObjectStore('camadas', { keyPath: 'id' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { conexao = null; erro(r.error); };
  });
  return conexao;
}

async function operar(modo, fn) {
  const db = await abrir();
  return new Promise((ok, erro) => {
    const tx = db.transaction(['pinturas', 'camadas'], modo);
    const req = fn(tx.objectStore('pinturas'), tx.objectStore('camadas'));
    tx.oncomplete = () => ok(req && req.result);
    tx.onerror = () => erro(tx.error);
    tx.onabort = () => erro(tx.error);
  });
}

export const paraBuf = async blob => ({ buf: await blob.arrayBuffer(), tipo: blob.type });
export const paraBlob = img => new Blob([img.buf], { type: img.tipo });

export function salvar(info, camada) {
  return operar('readwrite', (p, c) => { c.put({ id: info.id, camada }); return p.put(info); });
}
export const obterCamada = async id => (await operar('readonly', (p, c) => c.get(id)))?.camada;
export const apagar = id => operar('readwrite', (p, c) => { c.delete(id); return p.delete(id); });
export async function listar() {
  const todos = await operar('readonly', p => p.getAll());
  return (todos || []).sort((a, b) => b.atualizado - a.atualizado);
}
