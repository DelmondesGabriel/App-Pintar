import * as banco from './banco.js';
import { Pintura } from './pintura.js';

// Paleta provisória (trocar depois pela do print).
const CORES = [
  '#e53935', '#ff7043', '#ff9800', '#ffc107', '#ffeb3b', '#fff59d',
  '#c6ff00', '#8bc34a', '#43a047', '#1b5e20', '#80deea', '#29b6f6',
  '#1e88e5', '#283593', '#b39ddb', '#8e24aa', '#f48fb1', '#ec407a',
  '#ad1457', '#ffe0bd', '#e0ac69', '#a1665e', '#6d4c41', '#3e2723',
  '#ffffff', '#bdbdbd', '#757575', '#212121',
];

const ICONES = {
  voltar: '<svg viewBox="0 0 48 48"><path d="M28 10 L14 24 L28 38" fill="none" stroke="#3b2f22" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  desfazer: '<svg viewBox="0 0 48 48"><path d="M16 14 L8 22 L16 30" fill="none" stroke="#3b2f22" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 22 H28 a10 10 0 0 1 0 20 H22" fill="none" stroke="#3b2f22" stroke-width="5.5" stroke-linecap="round"/></svg>',
  pincel: '<svg viewBox="0 0 64 64"><path d="M52 4 L60 12 L34 38 L26 30 Z" fill="#c98b4f" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/><path d="M24 32 L32 40 L30 42 C26 52 16 58 4 60 C6 48 12 38 22 34 Z" fill="var(--cor-atual)" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/></svg>',
  lapis: '<svg viewBox="0 0 64 64"><path d="M46 6 L58 18 L22 54 L10 42 Z" fill="#ffd54f" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/><path d="M46 6 L58 18 L52 24 L40 12 Z" fill="#f48fb1" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/><path d="M10 42 L22 54 L6 58 Z" fill="#f3d9b1" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/><path d="M8 50 L14 56 L6 58 Z" fill="var(--cor-atual)"/></svg>',
  spray: '<svg viewBox="0 0 64 64"><rect x="14" y="24" width="26" height="36" rx="6" fill="var(--cor-atual)" stroke="#3b2f22" stroke-width="3"/><rect x="20" y="12" width="14" height="12" rx="3" fill="#bdbdbd" stroke="#3b2f22" stroke-width="3"/><circle cx="46" cy="12" r="3" fill="var(--cor-atual)"/><circle cx="54" cy="7" r="3" fill="var(--cor-atual)"/><circle cx="54" cy="18" r="3" fill="var(--cor-atual)"/><circle cx="60" cy="12" r="2.5" fill="var(--cor-atual)"/></svg>',
  borracha: '<svg viewBox="0 0 64 64"><path d="M6 40 L32 14 L54 36 L28 62 Z" fill="#f48fb1" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/><path d="M6 40 L18 28 L40 50 L28 62 Z" fill="#81d4fa" stroke="#3b2f22" stroke-width="3" stroke-linejoin="round"/></svg>',
};

const $ = s => document.querySelector(s);
const caminho = p => encodeURI(p);
const novoId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

let lista = { categorias: [] };
let categoriaAtual = null;
let voltarPara = 'inicio';
let aberto = null;        // { id, desenho, categoria, criado } da pintura na tela
let salvando = Promise.resolve();
let timerSalvar = 0;
const urlsMeus = [];

// ---------- navegação ----------
function mostrar(nome) {
  document.querySelectorAll('.tela').forEach(t => t.classList.toggle('ativa', t.id === `tela-${nome}`));
  if (nome === 'pintura') requestAnimationFrame(ajustarFolha);
}

document.querySelectorAll('.btn-voltar').forEach(b => {
  b.innerHTML = ICONES.voltar;
  b.addEventListener('click', () => mostrar(b.dataset.ir));
});
$('#btn-sair').innerHTML = ICONES.voltar;
$('#btn-desfazer').innerHTML = ICONES.desfazer;

// ---------- 1. categorias ----------
async function carregarLista() {
  try {
    const r = await fetch('desenhos/lista.json', { cache: 'no-cache' });
    lista = await r.json();
  } catch (e) {
    console.warn('Sem lista de desenhos', e);
  }
  const area = $('#lista-categorias');
  area.textContent = '';
  for (const cat of lista.categorias) {
    const b = document.createElement('button');
    b.className = 'cat';
    b.style.setProperty('--cor', cat.cor);
    const em = document.createElement('span'); em.className = 'emoji'; em.textContent = cat.emoji;
    const nm = document.createElement('span'); nm.textContent = cat.nome;
    b.append(em, nm);
    b.addEventListener('click', () => abrirCategoria(cat));
    area.append(b);
  }
  // Pede ao service worker para guardar todos os desenhos para uso offline.
  const urls = lista.categorias.flatMap(c => c.desenhos.map(d => caminho(d.arquivo)));
  navigator.serviceWorker?.ready.then(reg => reg.active?.postMessage({ tipo: 'guardar', urls })).catch(() => {});
}

// ---------- 2. galeria ----------
function abrirCategoria(cat) {
  categoriaAtual = cat;
  $('#titulo-galeria').textContent = cat.nome;
  $('#emoji-galeria').textContent = cat.emoji;
  const grade = $('#grade-desenhos');
  grade.textContent = '';
  for (const d of cat.desenhos) {
    const b = document.createElement('button');
    b.className = 'cartao';
    b.style.setProperty('--cor', cat.cor);
    b.setAttribute('aria-label', d.nome);
    const img = document.createElement('img');
    img.src = caminho(d.arquivo); img.alt = ''; img.loading = 'lazy';
    b.append(img);
    b.addEventListener('click', () => abrirPintura({ desenho: d, categoria: cat.id }, 'galeria'));
    grade.append(b);
  }
  grade.scrollTop = 0;
  mostrar('galeria');
}

// ---------- meus desenhos ----------
$('#btn-meus').addEventListener('click', abrirMeus);

async function abrirMeus() {
  mostrar('meus');
  const grade = $('#grade-meus');
  urlsMeus.splice(0).forEach(u => URL.revokeObjectURL(u));
  grade.textContent = '';
  let itens = [];
  try { itens = await banco.listar(); } catch (e) { console.error(e); }
  $('#meus-vazio').classList.toggle('mostrar', itens.length === 0);
  for (const reg of itens) {
    const b = document.createElement('button');
    b.className = 'cartao';
    b.style.setProperty('--cor', corDaCategoria(reg.categoria));
    const img = document.createElement('img');
    const url = URL.createObjectURL(banco.paraBlob(reg.miniatura));
    urlsMeus.push(url);
    img.src = url; img.alt = '';
    b.append(img);
    toqueOuSegurar(b,
      () => abrirSalvo(reg),
      () => perguntarApagar(reg, url));
    grade.append(b);
  }
}

function corDaCategoria(id) {
  return lista.categorias.find(c => c.id === id)?.cor || '#ffd84d';
}

function acharDesenho(arquivo) {
  for (const c of lista.categorias) for (const d of c.desenhos) if (d.arquivo === arquivo) return d;
  return { arquivo, nome: '' };
}

// Toque rápido abre; segurar ~1 s pergunta se quer apagar (difícil de acontecer sem querer).
function toqueOuSegurar(el, aoTocar, aoSegurar) {
  let timer = 0, x = 0, y = 0, segurou = false, ativo = false;
  const parar = () => { clearTimeout(timer); el.classList.remove('segurando'); ativo = false; };
  el.addEventListener('pointerdown', e => {
    ativo = true; segurou = false; x = e.clientX; y = e.clientY;
    el.classList.add('segurando');
    timer = setTimeout(() => { segurou = true; parar(); aoSegurar(); }, 1000);
  });
  el.addEventListener('pointermove', e => { if (ativo && Math.hypot(e.clientX - x, e.clientY - y) > 15) parar(); });
  el.addEventListener('pointercancel', parar);
  el.addEventListener('pointerleave', parar);
  el.addEventListener('pointerup', () => { const ok = ativo && !segurou; parar(); if (ok) aoTocar(); });
  el.addEventListener('contextmenu', e => e.preventDefault());
}

function perguntarApagar(reg, url) {
  const dlg = $('#dialogo');
  $('#dialogo-img').src = url;
  dlg.hidden = false;
  const fechar = () => { dlg.hidden = true; $('#dialogo-sim').onclick = $('#dialogo-nao').onclick = null; };
  $('#dialogo-nao').onclick = fechar;
  $('#dialogo-sim').onclick = async () => { fechar(); await banco.apagar(reg.id); abrirMeus(); };
}

// ---------- 3. pintura ----------
const canvas = $('#tinta');
const contorno = $('#contorno');
const pintura = new Pintura(canvas, {
  aoMudar(fimDeTraco) {
    $('#btn-desfazer').disabled = !pintura.podeDesfazer();
    if (fimDeTraco) agendarSalvar();
  },
});

// barra de ferramentas
document.querySelectorAll('.ferr').forEach(b => {
  b.innerHTML = ICONES[b.dataset.ferramenta];
  b.addEventListener('click', () => escolherFerramenta(b.dataset.ferramenta));
});
document.querySelectorAll('.tam').forEach(b => b.addEventListener('click', () => {
  pintura.tamanho[pintura.ferramenta] = +b.dataset.tamanho;
  atualizarBarra();
}));
$('#btn-desfazer').addEventListener('click', () => { pintura.desfazer(); agendarSalvar(); });
$('#btn-sair').addEventListener('click', sairDaPintura);

const paleta = $('#paleta');
for (const cor of CORES) {
  const b = document.createElement('button');
  b.className = 'cor';
  b.style.setProperty('--c', cor);
  b.dataset.cor = cor;
  b.setAttribute('aria-label', 'Cor');
  b.addEventListener('click', () => { pintura.cor = cor; if (pintura.ferramenta === 'borracha') pintura.ferramenta = 'pincel'; atualizarBarra(); });
  paleta.append(b);
}

function escolherFerramenta(f) {
  pintura.ferramenta = f;
  atualizarBarra();
}

function atualizarBarra() {
  const f = pintura.ferramenta;
  document.documentElement.style.setProperty('--cor-atual', pintura.cor);
  document.querySelectorAll('.ferr').forEach(b => b.classList.toggle('sel', b.dataset.ferramenta === f));
  document.querySelectorAll('.tam').forEach(b => b.classList.toggle('sel', +b.dataset.tamanho === pintura.tamanho[f]));
  document.querySelectorAll('.cor').forEach(b => b.classList.toggle('sel', b.dataset.cor === pintura.cor));
  paleta.classList.toggle('escondida', f === 'borracha');
  $('.tam i') && document.querySelectorAll('.tam i').forEach(i => { i.style.background = f === 'borracha' ? '#f48fb1' : ''; });
}

function carregarContorno(src) {
  return new Promise(ok => {
    contorno.onload = () => ok(true);
    contorno.onerror = () => ok(false);
    contorno.src = src;
  });
}

async function abrirPintura({ desenho, categoria }, origem) {
  await salvando;
  voltarPara = origem;
  aberto = { id: null, desenho: desenho.arquivo, categoria, criado: null };
  await carregarContorno(caminho(desenho.arquivo));
  pintura.preparar(desenho.l || contorno.naturalWidth || 4, desenho.a || contorno.naturalHeight || 3);
  atualizarBarra();
  mostrar('pintura');
}

async function abrirSalvo(reg) {
  await salvando;
  voltarPara = 'meus';
  aberto = { id: reg.id, desenho: reg.desenho, categoria: reg.categoria, criado: reg.criado };
  const d = acharDesenho(reg.desenho);
  await carregarContorno(caminho(reg.desenho));
  pintura.preparar(d.l || contorno.naturalWidth || 4, d.a || contorno.naturalHeight || 3);
  try {
    const camada = await banco.obterCamada(reg.id);
    if (camada) await pintura.carregar(banco.paraBlob(camada));
  } catch (e) { console.error('Não consegui abrir a pintura', e); }
  atualizarBarra();
  mostrar('pintura');
}

async function sairDaPintura() {
  clearTimeout(timerSalvar);
  salvar();
  await salvando;
  aberto = null;
  if (voltarPara === 'meus') abrirMeus();
  else if (voltarPara === 'galeria' && categoriaAtual) mostrar('galeria');
  else mostrar('inicio');
}

// Salva só se algo mudou. As chamadas entram em fila para nunca gravar duas ao mesmo tempo.
function salvar() {
  if (!aberto || !pintura.sujo) return salvando;
  pintura.sujo = false;
  const info = aberto;
  if (!info.id) { info.id = novoId(); info.criado = Date.now(); }
  salvando = salvando.then(async () => {
    try {
      const [camada, mini] = await Promise.all([pintura.paraBlob(), miniatura()]);
      await banco.salvar(
        { id: info.id, desenho: info.desenho, categoria: info.categoria, criado: info.criado, atualizado: Date.now(),
          miniatura: await banco.paraBuf(mini) },
        await banco.paraBuf(camada));
    } catch (e) {
      console.error('Falha ao salvar', e);
      pintura.sujo = true;
    }
  });
  return salvando;
}

function agendarSalvar() {
  clearTimeout(timerSalvar);
  timerSalvar = setTimeout(salvar, 4000);
}

// Junta tinta + contorno numa imagem pequena para a galeria "Meus desenhos".
function miniatura() {
  const L = 480, A = Math.round(480 * canvas.height / canvas.width);
  const c = document.createElement('canvas');
  c.width = L; c.height = A;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, L, A);
  ctx.drawImage(canvas, 0, 0, L, A);
  if (contorno.naturalWidth) {
    const k = Math.min(L / contorno.naturalWidth, A / contorno.naturalHeight);
    const w = contorno.naturalWidth * k, h = contorno.naturalHeight * k;
    try { ctx.drawImage(contorno, (L - w) / 2, (A - h) / 2, w, h); } catch { /* ignora */ }
  }
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85));
}

// Mantém a folha do tamanho máximo que cabe na tela, sem distorcer.
function ajustarFolha() {
  const area = $('#area'), folha = $('#folha');
  const st = getComputedStyle(area);
  const aw = area.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight);
  const ah = area.clientHeight - parseFloat(st.paddingTop) - parseFloat(st.paddingBottom);
  const r = canvas.width / canvas.height;
  const w = Math.max(50, Math.min(aw, ah * r));
  folha.style.width = `${Math.floor(w)}px`;
  folha.style.height = `${Math.floor(w / r)}px`;
}
new ResizeObserver(() => { if ($('#tela-pintura').classList.contains('ativa')) ajustarFolha(); }).observe($('#area'));

// Salva se o app for fechado, minimizado ou o iPad bloquear a tela.
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salvar(); });
window.addEventListener('pagehide', () => salvar());

// ---------- proteção contra zoom e gestos acidentais ----------
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault()));
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => e.preventDefault());
document.addEventListener('contextmenu', e => e.preventDefault());

// ---------- início ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
navigator.storage?.persist?.().catch(() => {});
atualizarBarra();
carregarLista();
