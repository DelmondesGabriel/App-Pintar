// Lê app/desenhos/<categoria>/ e gera app/desenhos/lista.json.
// Uso: node ferramentas/gerar-lista.mjs
// Cada pasta vira uma categoria. Arquivos .svg .png .jpg .jpeg .webp viram desenhos.
// Opcional: app/desenhos/<categoria>/_info.json com { "nome", "emoji", "cor", "ordem" }.
// Arquivos e pastas que começam com "_" ou "." são ignorados.
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs';
import { join, extname, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', 'app');
const PASTA = join(RAIZ, 'desenhos');
const EXT = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp']);
const CORES = ['#b57cf2', '#ff9f43', '#3fbf5f', '#ff6b9d', '#3fa9f5', '#f5b700', '#ef5350', '#26a69a'];
const EMOJIS = ['🎨', '⭐', '🌈', '🎈', '🌸', '🍭'];

const ordenar = (a, b) => a.localeCompare(b, 'pt-BR', { numeric: true, sensitivity: 'base' });
const bonito = s => s.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^./, c => c.toUpperCase());

function tamanho(caminho, ext) {
  try {
    const b = readFileSync(caminho);
    if (ext === '.svg') {
      const t = b.toString('utf8');
      const tag = (t.match(/<svg[^>]*>/i) || [''])[0];
      const num = n => { const m = tag.match(new RegExp(`\\s${n}\\s*=\\s*["']\\s*([\\d.]+)\\s*(px)?\\s*["']`, 'i')); return m ? +m[1] : 0; };
      let w = num('width'), h = num('height');
      const vb = tag.match(/viewBox\s*=\s*["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i);
      if ((!w || !h) && vb) { w = +vb[1]; h = +vb[2]; }
      if (!/\swidth\s*=/.test(tag) || !/\sheight\s*=/.test(tag))
        console.warn(`  aviso: ${basename(caminho)} sem width/height no <svg>; o iPad pode desenhar errado.`);
      return w && h ? [w, h] : null;
    }
    if (ext === '.png' && b.toString('ascii', 12, 16) === 'IHDR') return [b.readUInt32BE(16), b.readUInt32BE(20)];
    if (ext === '.jpg' || ext === '.jpeg') {
      let i = 2;
      while (i < b.length) {
        if (b[i] !== 0xff) { i++; continue; }
        const m = b[i + 1], len = b.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        i += 2 + len;
      }
    }
    if (ext === '.webp' && b.toString('ascii', 12, 16) === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  } catch { /* sem tamanho: o app usa o tamanho natural da imagem */ }
  return null;
}

const pastas = readdirSync(PASTA).filter(n => !/^[._]/.test(n) && statSync(join(PASTA, n)).isDirectory()).sort(ordenar);
const categorias = pastas.map((id, i) => {
  const dir = join(PASTA, id);
  let info = {};
  const arqInfo = join(dir, '_info.json');
  if (existsSync(arqInfo)) {
    try { info = JSON.parse(readFileSync(arqInfo, 'utf8')); } catch (e) { console.warn(`  aviso: ${id}/_info.json inválido (${e.message})`); }
  }
  const desenhos = readdirSync(dir)
    .filter(n => !/^[._]/.test(n) && EXT.has(extname(n).toLowerCase()))
    .sort(ordenar)
    .map(n => {
      const t = tamanho(join(dir, n), extname(n).toLowerCase());
      const d = { arquivo: `desenhos/${id}/${n}`, nome: bonito(basename(n, extname(n))) };
      if (t) { d.l = t[0]; d.a = t[1]; }
      return d;
    });
  return {
    id,
    nome: info.nome || bonito(id),
    emoji: info.emoji || EMOJIS[i % EMOJIS.length],
    cor: info.cor || CORES[i % CORES.length],
    ordem: Number.isFinite(info.ordem) ? info.ordem : 1000 + i,
    desenhos,
  };
}).filter(c => c.desenhos.length).sort((a, b) => a.ordem - b.ordem);

const lista = { versao: new Date().toISOString(), categorias };
writeFileSync(join(PASTA, 'lista.json'), JSON.stringify(lista, null, 2) + '\n');
console.log(`lista.json: ${categorias.length} categorias, ${categorias.reduce((s, c) => s + c.desenhos.length, 0)} desenhos`);
for (const c of categorias) console.log(`  ${c.emoji} ${c.nome}: ${c.desenhos.length}`);
