/* Motor: laço principal, controles, desenho, menus e save. */
const Jogo = (() => {
  const canvas = document.getElementById('jogo'), g = canvas.getContext('2d');
  g.imageSmoothingEnabled = false;
  const $ = s => document.querySelector(s);
  const teclas = { ...TECLAS_PADRAO, ...ler(TECLAS_CHAVE) };
  const apertadas = new Set();
  let estado = null, modo = 'menu', cenas = 0, fundoVN = null, tremor = 0, sombra = null, musicaAtual = null, salaAtual = null, partida = 0;
  const J = { x: 0, y: 0, dir: 'baixo', passo: 0, anda: 0, invul: 0, dash: 0, energia: 100, golpe: null, carga: null, comendo: 0, andou: 0, atkCd: 0 };

  function ler(chave) { try { return JSON.parse(localStorage.getItem(chave)); } catch (e) { return null; } }
  function gravar(chave, v) { try { localStorage.setItem(chave, JSON.stringify(v)); } catch (e) { /* navegador sem armazenamento */ } }
  const pers = () => PERSONAGENS[estado.pers];
  const esperar = ms => new Promise(ok => setTimeout(ok, ms));
  const livre = () => modo === 'explorar' && !cenas && !UI.aberta();

  // Congela o jogo enquanto uma cena acontece
  async function cena(fn) {
    const p = partida; cenas++; J.carga = null;
    try { await fn(); } finally { if (p === partida) { cenas--; if (!cenas && modo === 'explorar') { Combate.atualizarSpawns(); salvar(); hud(); } } }
  }

  /* ---------- Save ---------- */
  function salvar() {
    if (!estado || modo !== 'explorar' || Combate.chefe || estado.flags.fim) return;
    estado.x = J.x; estado.y = J.y;
    gravar(SALVAR_CHAVE, estado);
  }

  /* ---------- Inventário ---------- */
  function ganhar(id) {
    const m = estado.mochila, empilha = ['cura', 'material', 'estranho'].includes(ITENS[id].tipo);
    const ja = m.find(s => s.id === id);
    if (ja && empilha) ja.n++;
    else if (!ja) {
      if (!UI.arrumar([...m, { id, n: 1 }])) { UI.aviso('Mochila cheia!'); return; }
      m.push({ id, n: 1 });
    }
    const it = ITENS[id];
    if (it.tipo === 'arma' && (!estado.arma || it.dano > ITENS[estado.arma].dano)) estado.arma = id;
    if (it.tipo === 'cura' && !estado.itemSel) estado.itemSel = id;
    UI.cartaoItem(id);
    if (id === 'osso') UI.aviso('I — MOCHILA', 6000);
    hud();
  }
  function usarItem(id = estado.itemSel) {
    const s = estado.mochila.find(x => x.id === id);
    if (!s || ITENS[id].tipo !== 'cura') return UI.aviso('Nenhum item de cura selecionado.');
    if (estado.hp >= pers().hp) return UI.aviso('Seu HP já está cheio.');
    const cura = ITENS[id].cura;
    estado.hp = Math.min(pers().hp, estado.hp + cura); estado.usouCura = true;
    J.comendo = 0.4; Som.fx('cura'); Combate.numero(J.x, J.y - 20, '+' + cura + ' ♥', '#8be07a');
    if (--s.n <= 0) {
      estado.mochila = estado.mochila.filter(x => x !== s);
      const outro = estado.mochila.find(x => ITENS[x.id].tipo === 'cura');
      estado.itemSel = outro ? outro.id : null;
    }
    hud();
  }

  /* ---------- Mapa e posição ---------- */
  function irPara(piso, tx, ty, manterChefe) {
    estado.piso = piso; J.x = tx * TAM + 8; J.y = ty * TAM + 12; salaAtual = null;
    Mapa.carregar(piso, estado.flags);
    if (!manterChefe) { Combate.reiniciar(); Combate.atualizarSpawns(); }
    hud();
  }
  const abrirPortas = () => Mapa.carregar(estado.piso, estado.flags);

  function derrota() {
    cena(async () => {
      Som.musica(null);
      await UI.narrar('As sombras te alcançaram... mas o recreio ainda não acabou.');
      estado.hp = pers().hp; J.invul = 1; Combate.reiniciar();
      if (estado.flags.miniboss) irPara(0, 20, 20); else irPara(0, 3, 11);
    });
  }

  /* ---------- Telas ---------- */
  function menu() {
    partida++; cenas = 0; modo = 'menu'; fundoVN = 'portao'; UI.limpar(); Combate.reiniciar(); apertadas.clear();
    $('#hud').classList.add('oculto'); Som.musica('manha');
    const p = UI.el('div', 'painel'); p.style.background = '#07070c99';
    const t = UI.el('h1', '', 'SINAL ZERO');
    const bs = [UI.botao('NOVO JOGO', () => { Som.musica('manha'); selecao(); })];
    const save = ler(SALVAR_CHAVE);
    if (save) bs.push(UI.botao('CONTINUAR', () => continuar(save)));
    bs.push(UI.botao('CONTROLES', UI.controles));
    const c = UI.el('div', 'coluna'); c.append(...bs);
    p.append(t, c);
    UI.abrir(p, UI.navegar(bs));
  }

  function selecao() {
    UI.limpar(); fundoVN = 'corredor';
    const p = UI.el('div', 'painel'); p.style.background = '#f3e9cfee';
    const linha = UI.el('div', 'linha'), texto = UI.el('p', '', ''), comecar = UI.botao('COMEÇAR ✎', () => novo(ids[sel]));
    const ids = Object.keys(PERSONAGENS); let sel = 0, confirmado = false;
    const fichas = ids.map((id, i) => {
      const f = UI.el('div', 'ficha'), v = PERSONAGENS[id].visual;
      f.append(Sprites.copiar(Sprites.pessoa(v)), UI.el('div', '', PERSONAGENS[id].nome));
      f.onmouseenter = () => { sel = i; pintar(); };
      f.onclick = () => { sel = i; confirmado = true; pintar(); };
      return f;
    });
    const retrato = UI.el('div'); retrato.style.height = '180px';
    function pintar() {
      fichas.forEach((f, i) => f.classList.toggle('foco', i === sel));
      texto.textContent = PERSONAGENS[ids[sel]].texto;
      const img = Retratos.criar(PERSONAGENS[ids[sel]].visual, confirmado ? 'feliz' : 'normal'); img.height = 180; img.width = 120;
      retrato.replaceChildren(img);
    }
    linha.append(...fichas);
    p.append(UI.el('h2', 'falha', 'ANUÁRIO ESCOLAR — QUEM É VOCÊ?'), linha, retrato, texto, comecar);
    UI.abrir(p, (k, e) => {
      if (UI.cima(k)) sel = (sel + ids.length - 1) % ids.length;
      else if (UI.baixo(k)) sel = (sel + 1) % ids.length;
      else if (UI.confirma(k) && !e.repeat) return novo(ids[sel]);
      else if (k === 'Escape') return menu();
      confirmado = false; pintar();
    });
    pintar();
  }

  async function novo(id) {
    Som.iniciar(); UI.limpar();
    estado = { pers: id, piso: 0, x: 0, y: 0, hp: PERSONAGENS[id].hp, mochila: [], arma: null, itemSel: null, flags: {}, mortos: {}, resgates: [], fragmentos: [], exploracao: 0, empatia: 0, coragem: 0, curiosidade: 0, visitadas: {}, usouCura: false };
    modo = 'cena'; const p = ++partida;
    await Historia.prologo();
    if (p !== partida) return;
    comecarExploracao();
    irPara(0, 3, 11);
    UI.aviso(Historia.tutorial(), 0);
    J.andou = 0; salvar();
  }
  function continuar(save) {
    Som.iniciar(); UI.limpar(); estado = save; partida++;
    comecarExploracao();
    irPara(save.piso, 0, 0); J.x = save.x; J.y = save.y;
  }
  function comecarExploracao() {
    modo = 'explorar'; fundoVN = null; cenas = 0; J.invul = 1; J.energia = 100; J.dir = 'baixo';
    $('#hud').classList.remove('oculto');
    const r = $('#hud-retrato').getContext('2d'); r.clearRect(0, 0, 18, 18); r.drawImage(Sprites.pessoa(pers().visual), 0, -1);
  }

  function mapaMaior() {
    return new Promise(ok => {
      const p = UI.el('div', 'painel escuro'), c = UI.el('canvas'); c.width = 600; c.height = 380;
      const x = c.getContext('2d'); x.fillStyle = '#fffdf2'; x.fillRect(0, 0, 600, 380); x.strokeStyle = '#2b2233'; x.lineWidth = 2;
      for (let i = 0; i < 90; i++) x.strokeRect(10 + (i * 97) % 540, 10 + (i * 53) % 330, 20 + i % 5 * 8, 14 + i % 3 * 9);
      x.fillStyle = '#e0485a'; x.fillRect(280, 170, 40, 30); x.font = 'bold 14px monospace'; x.fillText('ESCOLA', 276, 218);
      let j; const f = () => { j.fechar(); ok(); };
      p.append(c, UI.botao('...', f)); j = UI.abrir(p, k => { if (UI.confirma(k)) f(); });
    });
  }

  /* ---------- HUD ---------- */
  function hud() {
    if (!estado) return;
    $('#hud-nome').textContent = `${pers().nome}  ${estado.hp}/${pers().hp} ♥`;
    $('#hud-hp').style.width = estado.hp / pers().hp * 100 + '%';
    $('#hud-objetivo').textContent = Historia.objetivo();
    const box = $('#hud-item'), s = estado.mochila.find(x => x.id === estado.itemSel);
    box.replaceChildren();
    if (s) box.append(Sprites.copiar(Sprites.item(s.id), 18, 18), UI.el('div', '', `[L] ${ITENS[s.id].nome} x${s.n}`));
    else box.append(UI.el('div', '', '[L] sem item'));
    if (estado.arma) box.append(Sprites.copiar(Sprites.item(estado.arma), 18, 18));
  }

  /* ---------- Entrada ---------- */
  function interagivel() {
    if (Combate.chefe) return null; // sem conversas no meio do chefe
    return Historia.objetos
      .filter(o => o.piso === estado.piso && (!o.se || o.se(estado)))
      .map(o => ({ o, d: Math.hypot(o.x * TAM + 8 - J.x, o.y * TAM + 12 - J.y) }))
      .filter(a => a.d < 22).sort((a, b) => a.d - b.d).map(a => a.o)[0];
  }

  addEventListener('keydown', e => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault();
    Som.iniciar();
    if (UI.aberta()) return UI.tecla(e);
    if (!livre()) return;
    apertadas.add(e.code);
    if (e.repeat) return;
    const k = e.code;
    if (k === 'Escape') { apertadas.clear(); J.carga = null; return UI.pausa(); }
    if (k === teclas.mochila) { apertadas.clear(); return UI.mochila(); }
    if (k === teclas.mapa) { apertadas.clear(); return UI.mapa(); }
    if (k === teclas.item) usarItem();
    if (k === teclas.interagir) { const o = interagivel(); if (o) { apertadas.clear(); cena(() => o.acao()); } }
    if (k === teclas.ataque && J.atkCd <= 0) { Combate.atacar(false); J.carga = performance.now(); J.atkCd = 0.62; }
    if (k === teclas.esquiva && J.energia >= 35 && J.dash <= 0) { J.energia -= 35; J.dash = 0.16; J.invul = Math.max(J.invul, 0.35); Som.fx('esquiva'); }
  });
  addEventListener('keyup', e => {
    apertadas.delete(e.code);
    if (e.code === teclas.ataque && J.carga) { if (livre() && performance.now() - J.carga > 500 && J.atkCd <= 0.08) { Combate.atacar(true); J.atkCd = 1.05; } J.carga = null; }
  });
  addEventListener('blur', () => { apertadas.clear(); J.carga = null; });

  /* ---------- Atualização ---------- */
  function atualizar(dt) {
    tremor -= dt;
    if (!livre()) return;
    J.invul -= dt; J.dash -= dt; J.comendo -= dt; J.atkCd = Math.max(0, J.atkCd - dt);
    if (J.golpe && (J.golpe.t -= dt) <= 0) J.golpe = null;
    J.energia = Math.min(100, J.energia + 28 * dt);
    $('#hud-energia').style.width = J.energia + '%';

    let dx = (apertadas.has(teclas.direita) || apertadas.has('ArrowRight') ? 1 : 0) - (apertadas.has(teclas.esquerda) || apertadas.has('ArrowLeft') ? 1 : 0);
    let dy = (apertadas.has(teclas.baixo) || apertadas.has('ArrowDown') ? 1 : 0) - (apertadas.has(teclas.cima) || apertadas.has('ArrowUp') ? 1 : 0);
    if (dx) J.dir = dx > 0 ? 'direita' : 'esquerda'; else if (dy) J.dir = dy > 0 ? 'baixo' : 'cima';
    if (J.dash > 0 && !dx && !dy) [dx, dy] = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] }[J.dir];
    if (dx || dy) {
      const n = Math.hypot(dx, dy), v = pers().vel * (J.dash > 0 ? 3.2 : 1) * (J.carga && performance.now() - J.carga > 200 ? 0.5 : 1) * dt;
      mover(dx / n * v, 0); mover(0, dy / n * v);
      J.anda += dt; J.passo = [1, 0, 2, 0][Math.floor(J.anda * 8) % 4];
      J.andou += dt;
      if (!estado.flags.sombra1 && J.andou > 1.5) UI.aviso('J — ATAQUE · K — ESQUIVA', 1500);
    } else J.passo = 0;

    const sala = Mapa.sala(J.x, J.y - 3);
    if (sala && sala.id !== salaAtual) {
      salaAtual = sala.id; estado.visitadas[sala.id] = true;
      $('#hud-local').textContent = `${PISOS[estado.piso].nome} · ${sala.nome}`;
      salvar(); Historia.aoEntrar(sala.id);
      if (!livre()) { apertadas.clear(); return; }
    }
    Combate.atualizar(dt);

    const o = interagivel();
    $('#hud-dica').textContent = o ? `[${teclas.interagir.replace('Key', '')}] ${o.dica}` : '';
    const alvo = Combate.alvoAtual(), barra = $('#hud-inimigo');
    barra.style.display = alvo ? 'block' : 'none';
    if (alvo) { barra.querySelector('span').textContent = alvo.nome; barra.querySelector('i').style.width = Math.max(0, alvo.hp / alvo.max * 100) + '%'; }
    const m = Combate.chefe || (alvo && alvo.chefe) ? 'chefe' : alvo ? 'combate' : 'exploracao';
    if (m !== musicaAtual) musicaAtual = m;
    Som.musica(m);
  }
  function mover(dx, dy) {
    const nx = J.x + dx, ny = J.y + dy;
    for (const [ox, oy] of [[-5, -6], [4, -6], [-5, 0], [4, 0]]) if (Mapa.solido(nx + ox, ny + oy)) return;
    J.x = nx; J.y = ny;
  }

  /* ---------- Desenho ---------- */
  function desenharFundoVN() {
    const r = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const escuro = fundoVN === 'apagao';
    if (fundoVN === 'portao') {
      r('#9fd8f5', 0, 0, 320, 180); r('#fff', 30, 20, 46, 10); r('#fff', 220, 34, 60, 9);
      r('#e8d3a2', 40, 45, 240, 85); r('#b5533c', 32, 36, 256, 12);
      for (let i = 0; i < 6; i++) { r('#1b1424', 52 + i * 40, 60, 22, 24); r('#7fb3d5', 54 + i * 40, 62, 18, 20); }
      r('#5a3a28', 140, 92, 40, 38); r('#999', 0, 130, 320, 50); r('#bbb', 130, 130, 60, 50);
      for (let x = 0; x < 320; x += 10) if (x < 120 || x > 195) r('#333a44', x, 108, 3, 30);
    } else if (fundoVN === 'corredor') {
      r('#e9dcb8', 0, 0, 320, 120); r('#8b6f52', 0, 96, 320, 24); r('#c9c2b0', 0, 120, 320, 60);
      for (let i = 0; i < 8; i++) { r('#1b1424', 8 + i * 22, 44, 20, 76); r('#5b7fa6', 9 + i * 22, 45, 18, 74); r('#ddd', 22 + i * 22, 80, 2, 8); }
      r('#7a4a28', 210, 30, 40, 90); r('#24513c', 262, 40, 50, 34);
      for (let y = 132; y < 180; y += 14) r('#0002', 0, y, 320, 1);
    } else {
      r(escuro ? '#0b0b18' : '#9fd8f5', 0, 0, 320, 80); r(escuro ? '#141428' : '#e8d3a2', 0, 40, 320, 70);
      for (let i = 0; i < 9; i++) r(escuro ? '#06060f' : '#7fb3d5', 12 + i * 35, 54, 20, 26);
      r(escuro ? '#10101f' : '#7fae63', 0, 110, 320, 70);
      for (const x of [30, 240]) { r(escuro ? '#050508' : '#7a4a28', x, 126, 50, 8); r(escuro ? '#050508' : '#444', x + 4, 134, 4, 10); r(escuro ? '#050508' : '#444', x + 42, 134, 4, 10); }
      if (fundoVN !== 'vazio') ['bia', 'pedro', 'julia', 'lucas', 'tiago'].forEach((n, i) => {
        if (escuro) g.filter = 'brightness(0)';
        g.drawImage(Sprites.pessoa(NPCS[n].visual), 40 + i * 55, 96 + (i % 2) * 8, 24, 30); g.filter = 'none';
      });
    }
    if (sombra) { // silhueta atravessando o fundo
      sombra.x += 9; g.globalAlpha = 0.85; g.drawImage(Sprites.bicho('sombra'), sombra.x, 55, 54, 66); g.globalAlpha = 1;
      if (sombra.x > 330) sombra = null;
    }
  }

  function desenhar() {
    g.save();
    if (tremor > 0) g.translate(Math.random() * 6 - 3 | 0, Math.random() * 6 - 3 | 0);
    g.fillStyle = '#07070c'; g.fillRect(-4, -4, 328, 188);
    if (fundoVN) desenharFundoVN();
    else if (modo === 'explorar') desenharMundo();
    g.restore();
  }

  function desenharMundo() {
    const cx = Math.round(Math.max(0, Math.min(MAPA_L * TAM - 320, J.x - 160)));
    const cy = Math.round(Math.max(0, Math.min(MAPA_A * TAM - 180, J.y - 96)));
    Mapa.desenhar(g, cx, cy, true);
    Combate.desenharChao(g, cx, cy);
    const lista = [];
    const sombraPe = (x, y) => { g.fillStyle = '#0005'; g.fillRect(x - cx - 5, y - cy - 1, 10, 3); };
    const pessoa = (s, x, y) => { sombraPe(x, y); g.drawImage(s, Math.round(x - cx - 8), Math.round(y - cy - 19)); };
    for (const o of Historia.objetos) {
      if (o.piso !== estado.piso || (o.se && !o.se(estado))) continue;
      const x = o.x * TAM + 8, y = o.y * TAM + 12, t = Date.now() / 250;
      if (o.tipo === 'npc') lista.push({ y, f: () => pessoa(Sprites.pessoa(NPCS[o.id].visual), x, y) });
      else if (o.tipo === 'item') lista.push({ y, f: () => { sombraPe(x, y); const s = Sprites.item(o.id); g.drawImage(s, x - cx - 7, y - cy - 13 + Math.round(Math.sin(t)), 14, 14 * s.height / s.width); } });
      else if (o.tipo === 'fragmento') lista.push({ y: y + 99, f: () => { // Miguel enxerga muito melhor
        if (pers().bonus.sorte || Math.floor(t) % 4 === 0) { g.fillStyle = '#d9a8ff'; g.fillRect(x - cx - 1, y - cy - 8, 2, 8); g.fillRect(x - cx - 4, y - cy - 5, 8, 2); } } });
      else lista.push({ y: y + 100, f: () => { g.fillStyle = '#ffd93d'; const b = Math.round(Math.sin(t) * 2); g.fillRect(x - cx - 2, y - cy - 24 + b, 4, 3); g.fillRect(x - cx - 1, y - cy - 21 + b, 2, 2); } });
    }
    // desenho das escadas entre os três pisos
    if (estado.piso === 0) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#8d8678' : '#6f695e'; g.fillRect(16 - cx, 16 * 15 + i * 8 - cy, 32, 8); }
    if (estado.piso === 1) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#8d8678' : '#6f695e'; g.fillRect(42 * 16 - cx, 27 * 16 + i * 8 - cy, 32, 8); }
    if (estado.piso === 2) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#8d8678' : '#6f695e'; g.fillRect(2 * 16 - cx, 15 * 16 + i * 8 - cy, 32, 8); }
    for (const i of Combate.todos()) lista.push({ y: i.y, f: () => Combate.desenharUm(g, i, cx, cy) });
    if (Combate.chefe && Combate.chefe.fase === 3) lista.push({ y: 14.5 * TAM, f: () => pessoa(Sprites.pessoa(NPCS.rafa.visual), 11 * TAM, 15 * TAM) });
    lista.push({ y: J.y, f: () => {
      if (J.invul > 0 && Math.floor(Date.now() / 80) % 2) g.globalAlpha = 0.45;
      pessoa(Sprites.pessoa(pers().visual, J.dir, J.passo, J.comendo > 0 ? 'susto' : 'normal'), J.x, J.y); g.globalAlpha = 1;
      if (J.comendo > 0 && estado) g.drawImage(Sprites.item('hamburguer'), J.x - cx - 4, J.y - cy - 12, 9, 6);
      if (J.carga && performance.now() - J.carga > 500) { g.strokeStyle = '#ffd93d'; g.strokeRect(J.x - cx - 9, J.y - cy - 21, 18, 23); }
    } });
    lista.sort((a, b) => a.y - b.y).forEach(a => a.f());
    if (J.golpe) { g.strokeStyle = J.golpe.carregado ? '#ffd93d' : '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(J.golpe.x - cx, J.golpe.y - cy, J.golpe.r, 0, Math.PI * 1.5); g.stroke(); }
    const alvo = Combate.alvoAtual();
    if (alvo) { g.strokeStyle = '#ff6b5a88'; g.lineWidth = 1; g.setLineDash([4, 4]); g.beginPath(); g.ellipse(J.x - cx, J.y - cy - 4, 60, 40, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    // iluminação do apagão
    const salaJ = Mapa.sala(J.x, J.y - 3), seguro = salaJ && salaJ.id === 'patio' && !Combate.chefe;
    const pisca = !seguro && Math.random() < 0.012 ? 0.2 : 0;
    const luz = g.createRadialGradient(J.x - cx, J.y - cy - 8, 40, J.x - cx, J.y - cy - 8, 190);
    luz.addColorStop(0, `rgba(10,8,35,${0.05 + pisca})`); luz.addColorStop(1, `rgba(5,4,20,${(seguro ? 0.4 : 0.8) + pisca})`);
    g.fillStyle = luz; g.fillRect(-4, -4, 328, 188);
    Combate.desenharEfeitos(g, cx, cy);
  }

  let antes = performance.now();
  function laco(agora) {
    const dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
    if (modo === 'explorar') atualizar(dt); else tremor -= dt;
    desenhar();
    requestAnimationFrame(laco);
  }

  function ajustarTela() { $('#tela').style.transform = `scale(${Math.min(innerWidth / 960, innerHeight / 540)})`; }
  addEventListener('resize', ajustarTela);

  addEventListener('load', () => { ajustarTela(); menu(); requestAnimationFrame(laco); });

  return {
    teclas, pers, esperar, cena, salvar, ganhar, usarItem, irPara, abrirPortas, derrota, menu, mapaMaior, hud,
    salvarTeclas: () => gravar(TECLAS_CHAVE, teclas),
    musicaAtual: () => musicaAtual,
    fundo: f => fundoVN = f,
    tremer: s => tremor = s,
    sombraPassando: () => sombra = { x: -50 },
    get estado() { return estado; }, get jogador() { return J; }
  };
})();
