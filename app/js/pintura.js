// Motor de pintura: uma camada de tinta (canvas) que fica ATRÁS do contorno.
// O contorno é uma <img> por cima, que não recebe toque; nada aqui mexe nele.

// Espessuras em pixels da camada (o lado maior da folha tem LADO_MAIOR px).
export const TAMANHOS = {
  pincel:   [22, 44, 80],
  lapis:    [5, 10, 18],
  spray:    [30, 55, 95],   // raio do jato
  borracha: [26, 52, 100],
};
const LADO_MAIOR = 1600;
const MAX_DESFAZER = 10;

export class Pintura {
  constructor(canvas, { aoMudar } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.aoMudar = aoMudar || (() => {});
    this.ferramenta = 'pincel';
    this.cor = '#e53935';
    this.tamanho = { pincel: 1, lapis: 1, spray: 1, borracha: 1 };
    this.pilha = [];
    this.sujo = false;
    this.traco = null;
    this._ligarEventos();
  }

  // Prepara uma folha nova com a proporção do desenho (largura x altura).
  preparar(largura, altura) {
    const k = LADO_MAIOR / Math.max(largura || 4, altura || 3);
    this.canvas.width = Math.round((largura || 4) * k);
    this.canvas.height = Math.round((altura || 3) * k);
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.pilha = [];
    this.sujo = false;
    this.traco = null;
    this.aoMudar();
  }

  // Recoloca uma pintura salva (a própria camada de tinta).
  async carregar(blob) {
    let img;
    if (window.createImageBitmap) img = await createImageBitmap(blob);
    else {
      img = new Image();
      const url = URL.createObjectURL(blob);
      img.src = url;
      await img.decode();
      URL.revokeObjectURL(url);
    }
    this.canvas.width = img.width;
    this.canvas.height = img.height;
    this.ctx.drawImage(img, 0, 0);
    this.pilha = [];
    this.sujo = false;
    this.aoMudar();
  }

  podeDesfazer() { return this.pilha.length > 0; }

  desfazer() {
    const img = this.pilha.pop();
    if (!img) return;
    this.ctx.putImageData(img, 0, 0);
    this.sujo = true;
    this.aoMudar();
  }

  paraBlob() {
    return new Promise(res => this.canvas.toBlob(res, 'image/png'));
  }

  // ---------- toque / Apple Pencil ----------
  _ligarEventos() {
    const c = this.canvas;
    c.addEventListener('pointerdown', e => this._inicio(e));
    c.addEventListener('pointermove', e => this._move(e));
    c.addEventListener('pointerup', e => this._fim(e));
    c.addEventListener('pointercancel', e => this._fim(e));
    // Evita lupa, seleção e rolagem do iOS em cima da folha.
    c.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
    c.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  }

  _ponto(e) {
    const r = this.traco.rect;
    const sx = this.canvas.width / r.width, sy = this.canvas.height / r.height;
    let f = 1;
    if (e.pointerType === 'pen' && e.pressure > 0) f = Math.min(1.6, Math.max(0.45, 0.4 + e.pressure * 1.2));
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy, f };
  }

  _inicio(e) {
    if (this.traco) {
      // Palma da mão tocou antes do Pencil: descarta o traço do dedo e segue com a caneta.
      if (e.pointerType === 'pen' && this.traco.tipo === 'touch') this._cancelarTraco();
      else return; // um traço por vez: ignora o segundo dedo
    }
    if (e.pointerType === 'touch' && this._canetaAte > performance.now()) return; // palma logo depois do Pencil
    e.preventDefault();
    try { this.canvas.setPointerCapture(e.pointerId); } catch { /* ok */ }

    this._guardarDesfazer();
    this.traco = { id: e.pointerId, tipo: e.pointerType, rect: this.canvas.getBoundingClientRect() };
    const p = this._ponto(e);
    Object.assign(this.traco, { ult: p, meio: p });
    this._prepararCtx();

    if (this.ferramenta === 'spray') {
      this._jato(p);
      this.traco.timer = setInterval(() => this.traco && this._jato(this.traco.ult), 30);
    } else if (this.ferramenta === 'lapis') {
      this._graos(p.x, p.y, this._largura(p) / 2);
    } else {
      this._bolinha(p);
    }
    this.sujo = true;
  }

  _move(e) {
    if (!this.traco || e.pointerId !== this.traco.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ev of (evs.length ? evs : [e])) this._segmento(this._ponto(ev));
  }

  _fim(e) {
    if (!this.traco || e.pointerId !== this.traco.id) return;
    const t = this.traco;
    if (this.ferramenta === 'pincel' || this.ferramenta === 'borracha') {
      const ctx = this.ctx;
      ctx.lineWidth = this._largura(t.ult);
      ctx.beginPath(); ctx.moveTo(t.meio.x, t.meio.y); ctx.lineTo(t.ult.x, t.ult.y); ctx.stroke();
    }
    clearInterval(t.timer);
    if (t.tipo === 'pen') this._canetaAte = performance.now() + 400;
    this.traco = null;
    this.ctx.globalCompositeOperation = 'source-over';
    this.ctx.globalAlpha = 1;
    this.aoMudar(true);
  }

  _cancelarTraco() {
    clearInterval(this.traco.timer);
    const img = this.pilha.pop();
    if (img) this.ctx.putImageData(img, 0, 0);
    this.traco = null;
  }

  _guardarDesfazer() {
    this.pilha.push(this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height));
    if (this.pilha.length > MAX_DESFAZER) this.pilha.shift();
  }

  // ---------- ferramentas ----------
  _largura(p) {
    const base = TAMANHOS[this.ferramenta][this.tamanho[this.ferramenta]];
    return this.ferramenta === 'spray' ? base : base * p.f;
  }

  _prepararCtx() {
    const ctx = this.ctx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = this.ferramenta === 'borracha' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = this.ferramenta === 'borracha' ? '#000' : this.cor;
  }

  _bolinha(p) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(p.x, p.y, this._largura(p) / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  _segmento(p) {
    const t = this.traco, ctx = this.ctx;
    const meio = { x: (t.ult.x + p.x) / 2, y: (t.ult.y + p.y) / 2, f: (t.ult.f + p.f) / 2 };

    if (this.ferramenta === 'spray') {
      const passo = TAMANHOS.spray[this.tamanho.spray] / 3;
      const d = Math.hypot(p.x - t.ult.x, p.y - t.ult.y);
      if (d >= passo) { this._jato(p); t.ult = p; }
      return;
    }

    if (this.ferramenta === 'lapis') {
      // Amostra a curva suave e espalha "grãos" de grafite.
      const n = Math.max(1, Math.ceil(Math.hypot(meio.x - t.meio.x, meio.y - t.meio.y) / 1.5));
      for (let i = 1; i <= n; i++) {
        const s = i / n, u = 1 - s;
        const x = u * u * t.meio.x + 2 * u * s * t.ult.x + s * s * meio.x;
        const y = u * u * t.meio.y + 2 * u * s * t.ult.y + s * s * meio.y;
        this._graos(x, y, this._largura(meio) / 2);
      }
    } else {
      ctx.lineWidth = this._largura(meio);
      ctx.beginPath();
      ctx.moveTo(t.meio.x, t.meio.y);
      ctx.quadraticCurveTo(t.ult.x, t.ult.y, meio.x, meio.y);
      ctx.stroke();
    }
    t.meio = meio;
    t.ult = p;
  }

  _graos(x, y, r) {
    const ctx = this.ctx;
    ctx.globalAlpha = 0.6;
    const n = Math.ceil(r * 1.6) + 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = r * Math.sqrt(Math.random());
      ctx.fillRect(x + Math.cos(a) * d - 1, y + Math.sin(a) * d - 1, 2, 2);
    }
    ctx.globalAlpha = 1;
  }

  _jato(p) {
    const ctx = this.ctx, R = TAMANHOS.spray[this.tamanho.spray];
    const n = Math.round(R * 1.5);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = R * Math.sqrt(Math.random());
      const s = 2 + Math.random() * 2;
      ctx.fillRect(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, s, s);
    }
    this.sujo = true;
  }
}
