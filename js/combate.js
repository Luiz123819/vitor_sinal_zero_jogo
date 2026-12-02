/* Combate em tempo real: inimigos, projéteis e o chefe final.
   Posições em pixels; (x, y) é o ponto entre os pés. */
const Combate = (() => {
  let inimigos = [], tiros = [], numeros = [], perigos = [], chefe = null;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function criar(tipo, tx, ty, id) {
    const d = INIMIGOS[tipo];
    return { ...d, tipo, id, x: tx * TAM + 8, y: ty * TAM + 12, ox: tx * TAM + 8, oy: ty * TAM + 12, max: d.hp, estado: 'ocioso', t: 0, vx: 0, vy: 0, pisca: 0 };
  }
  // Cria os inimigos do piso que ainda não foram derrotados
  function atualizarSpawns() {
    const E = Jogo.estado;
    for (const s of Historia.inimigos) {
      if (s.piso !== E.piso || E.mortos[s.id] || (s.se && !s.se(E)) || inimigos.some(i => i.id === s.id)) continue;
      inimigos.push(criar(s.tipo, s.x, s.y, s.id));
    }
  }
  function reiniciar() { inimigos = []; tiros = []; numeros = []; perigos = []; chefe = null; }

  function numero(x, y, texto, cor = '#fff') { numeros.push({ x, y, texto, cor, t: 0.8 }); }

  function ferirJogador(dano) {
    const J = Jogo.jogador, E = Jogo.estado;
    if (J.invul > 0 || E.hp <= 0) return;
    E.hp = Math.max(0, E.hp - dano); J.invul = 0.8; Jogo.tremer(0.2); Som.fx('dano');
    numero(J.x, J.y - 18, '-' + dano, '#ff6b5a'); Jogo.hud();
    if (E.hp <= 0) Jogo.derrota();
  }

  function atacar(carregado) {
    const J = Jogo.jogador, P = Jogo.pers(), E = Jogo.estado;
    const [dx, dy] = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] }[J.dir];
    const alvo = { x: J.x + dx * 14, y: J.y + dy * 14 }, alcance = carregado ? 24 : 16;
    J.golpe = { t: 0.15, x: alvo.x, y: alvo.y - 6, r: alcance * 0.7, carregado };
    Som.fx('ataque');
    const base = Math.max(3, Math.round(P.forca * 0.72)) + (E.arma ? Math.round(ITENS[E.arma].dano * 0.75) : 0);
    for (const i of [...inimigos, ...(chefe && chefe.fase !== 2 ? [chefe] : [])]) {
      const corpo = i.chefe ? 14 : 8;
      if (dist(alvo, i) > alcance + corpo) continue;
      let d = base * (carregado ? 2 : 1);
      if (i.fraqueza === 'rapido' && !carregado) d *= 1.4;
      if (i.fraqueza === 'carregado') d *= carregado ? 1.8 : 0.6;
      d = Math.round(d);
      i.hp -= d; i.pisca = 0.15; numero(i.x, i.y - 20, d, '#ffd93d'); Som.fx('acerto');
      if (!i.chefe) { empurrar(i, dx * 8, dy * 8); if (i.estado === 'ocioso') i.estado = 'seguir'; }
      if (i.hp <= 0) morrer(i);
    }
  }

  function morrer(i) {
    inimigos = inimigos.filter(x => x !== i);
    if (i.id) Jogo.estado.mortos[i.id] = true;
    // Drops: o chefe sempre deixa; os outros às vezes (Miguel tem mais sorte)
    if (i.drop && (i.chefe || Math.random() < (Jogo.pers().bonus.sorte ? 0.6 : 0.35))) Jogo.ganhar(i.drop);
    Historia.aoDerrotar(i);
  }

  function empurrar(o, dx, dy) {
    if (!Mapa.solido(o.x + dx + Math.sign(dx) * 5, o.y - 3)) o.x += dx;
    if (!Mapa.solido(o.x, o.y + dy + (dy > 0 ? 1 : -6))) o.y += dy;
  }

  function atirar(de, ang, vel, dano, cor) { tiros.push({ x: de.x, y: de.y - 8, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, dano, cor, t: 3 }); }
  const anguloAte = (de, a) => Math.atan2(a.y - 6 - (de.y - 8), a.x - de.x);

  function pensar(i, dt) {
    const J = Jogo.jogador, d = dist(i, J);
    const mesmaSala = Mapa.sala(i.x, i.y - 3) === Mapa.sala(J.x, J.y - 3);
    i.t -= dt; i.pisca -= dt;
    if (i.estado === 'ocioso') { if (mesmaSala && d < (i.chefe ? 150 : 72)) { i.estado = 'seguir'; i.t = 0.8; Historia.aoVer(i); } return; }
    if (!mesmaSala || d > 170) { i.estado = 'ocioso'; i.hp = i.max; i.x = i.ox; i.y = i.oy; return; }
    const ux = (J.x - i.x) / (d || 1), uy = (J.y - i.y) / (d || 1);
    if (i.estado === 'seguir') {
      if (i.ia === 'ricochete') { i.estado = 'atacar'; i.t = 3; const a = Math.atan2(uy, ux) + 0.4; i.vx = Math.cos(a) * i.vel; i.vy = Math.sin(a) * i.vel; return; }
      const quer = i.ia === 'tiro' ? 60 : i.ia === 'investida' ? 40 : 18;
      if (d > quer) empurrar(i, ux * i.vel * dt, uy * i.vel * dt);
      if (i.t <= 0 && d < quer + 24) { i.estado = 'preparar'; i.t = i.ia === 'pancada' ? 0.9 : 0.5; i.vx = ux; i.vy = uy; }
    } else if (i.estado === 'preparar') { // piscar = aviso para esquivar
      if (i.t > 0) return;
      i.estado = 'atacar'; i.t = 0.3;
      if (i.ia === 'investida') { i.vx *= 150; i.vy *= 150; }
      else if (i.ia === 'golpe') { // golpe reto: esquive para o lado
        const px = J.x - i.x, py = J.y - i.y, frente = px * i.vx + py * i.vy, lado = Math.abs(px * i.vy - py * i.vx);
        if (frente > 0 && frente < 36 && lado < 11) ferirJogador(i.dano);
      } else if (i.ia === 'pancada') { Jogo.tremer(0.25); if (d < 30) ferirJogador(i.dano); }
      else if (i.ia === 'tiro' || i.ia === 'duplo') {
        const a = anguloAte(i, J);
        const offsets = i.ia === 'duplo' ? [-0.55, -0.28, 0, 0.28, 0.55] : [-0.3, 0, 0.3];
        offsets.forEach((o, k) => atirar(i, a + o, i.ia === 'duplo' ? 78 : 85, i.dano, i.tipo === 'eletrico' ? '#7fd4ff' : i.ia === 'duplo' ? '#d6a6ff' : '#fff'));
      }
      else if (i.ia === 'onda') {
        // Pulso circular anunciado: o jogador pode sair do raio antes da explosão.
        perigos.push({ x: i.x - 34, y: i.y - 34, w: 68, h: 68, aviso: 0.75, t: 0.22, circular: true, cx: i.x, cy: i.y, raio: 34 });
      }
    } else if (i.estado === 'atacar') {
      if (i.ia === 'ricochete') {
        if (Mapa.solido(i.x + i.vx * dt + Math.sign(i.vx) * 6, i.y - 3)) i.vx *= -1;
        if (Mapa.solido(i.x, i.y + i.vy * dt + (i.vy > 0 ? 2 : -8))) i.vy *= -1;
        i.x += i.vx * dt; i.y += i.vy * dt;
        if (d < 11) ferirJogador(i.dano);
      } else if (i.ia === 'investida') { empurrar(i, i.vx * dt, i.vy * dt); if (d < 12) ferirJogador(i.dano); }
      else if (i.ia === 'onda') { if (i.t <= 0) { i.estado = 'seguir'; i.t = 1.65; } }
      else if (i.ia === 'duplo') { if (i.t <= 0) { i.estado = 'seguir'; i.t = 1.35; } }
      if (i.t <= 0) { i.estado = 'seguir'; i.t = i.tipo === 'rapido' ? 0.5 : 1.2; }
    }
  }

  /* ---------- CHEFE FINAL: O DIRETOR (3 fases) ---------- */
  function iniciarChefe() {
    reiniciar();
    chefe = { chefe: true, final: true, nome: 'O DIRETOR DA SOMBRA', sprite: 'diretor', hp: 600, max: 600, fase: 1, x: 24 * TAM, y: 29 * TAM, ox: 0, t: 2, linhas: 2, pergunta: 0, t2: 5, ajuda: 4, escala: 2, pisca: 0, parado: 0 };
  }

  const PERGUNTAS = [
    ['Quanto é 7 × 8?', ['54', '56', '64'], 1],
    ['Qual destes é um verbo?', ['Correr', 'Mesa', 'Azul'], 0],
    ['Que planeta é o nosso?', ['Marte', 'Vênus', 'Terra'], 2],
    ['A água ferve a quantos °C (ao nível do mar)?', ['100', '50', '10'], 0],
    ['Quantos lados tem um triângulo?', ['4', '3', '5'], 1],
    ['Qual é a capital do Brasil?', ['Rio de Janeiro', 'São Paulo', 'Brasília'], 2]
  ];

  // Pergunta na tela; o tempo é curto, mas a resposta é simples
  function prova() {
    const [texto, ops, certa] = PERGUNTAS[chefe.pergunta++ % PERGUNTAS.length];
    const d = UI.el('div', 'prova papel'), barra = UI.el('div', 'barrona'), i = UI.el('i');
    barra.append(i); barra.style.margin = '10px auto';
    let j, resta = Jogo.pers().bonus.padroes ? 10 : 7; const total = resta;
    const responder = k => {
      clearInterval(timer); j.fechar();
      if (!chefe) return;
      if (k === certa) { chefe.hp -= 50; chefe.pisca = 0.5; Som.fx('item'); numero(chefe.x, chefe.y - 40, 'CERTO! -50', '#8be07a'); }
      else { Som.fx('erro'); Jogo.jogador.invul = 0; ferirJogador(14); }
      if (chefe) chefe.t2 = 3;
    };
    const bs = ops.map((o, k) => UI.botao(o, () => responder(k)));
    const l = UI.el('div', 'linha'); l.append(...bs);
    d.append(UI.el('h2', '', 'PROVA SURPRESA'), UI.el('p', '', texto), barra, l);
    j = UI.abrir(d, UI.navegar(bs));
    const timer = setInterval(() => { resta -= 0.1; i.style.width = Math.max(0, resta / total * 100) + '%'; if (resta <= 0) responder(-1); if (!d.isConnected) clearInterval(timer); }, 100);
  }

  function pensarChefe(dt) {
    const c = chefe, J = Jogo.jogador, rapido = c.fase === 3 ? 0.65 : 1;
    c.pisca -= dt; c.t -= dt; c.t2 -= dt; c.parado -= dt;
    if (c.hp <= 0) { chefe = null; tiros = []; perigos = []; inimigos = []; Historia.vencerChefe(); return; }
    if (c.fase === 1 && c.hp <= 400) { c.fase = 2; tiros = []; perigos = []; inimigos = []; c.t2 = 2; Historia.fase2(); return; }
    if (c.fase === 2 && c.hp <= 200) { c.fase = 3; tiros = []; perigos = []; Historia.fase3(); return; }
    if (c.parado > 0) return;
    if (c.fase === 3) { const d = dist(c, J) || 1; empurrar(c, (J.x - c.x) / d * 26 * dt, (J.y - c.y) / d * 26 * dt); if (d < 20) ferirJogador(12); }
    if (c.t <= 0) { // projéteis de giz
      c.t = 2.2 * rapido;
      const a = anguloAte(c, J);
      for (const o of c.fase === 3 ? [-0.6, -0.3, 0, 0.3, 0.6] : [-0.25, 0.25]) atirar(c, a + o, c.fase === 3 ? 95 : 70, 9, '#fff');
    }
    if (c.fase === 2) { if (c.t2 <= 0 && !UI.aberta()) { c.t2 = 99; prova(); } return; }
    c.linhas -= dt;
    if (c.linhas <= 0) { // "regras" escritas no chão: fique nos vãos
      c.linhas = 3.4 * rapido;
      const desloca = Math.random() < 0.5 ? 0 : 1, x0 = Math.floor(J.x / 32) - 6;
      for (let k = x0; k < x0 + 13; k++) if ((k + desloca) % 2 === 0) perigos.push({ x: k * 32, y: J.y - 80, w: 30, h: 160, aviso: 1.1, t: 0.35 });
    }
    if (c.fase === 1 && c.t2 <= 0 && inimigos.length < 2) { c.t2 = 9; const s = criar('sombra', 19 + (Math.random() * 10 | 0), 31); s.drop = null; s.estado = 'seguir'; inimigos.push(s); }
    if (c.fase === 3 && Jogo.estado.resgates.length >= 4) {
      c.ajuda -= dt;
      if (c.ajuda <= 0) { c.ajuda = 8; c.parado = 2.5; c.hp -= 12; UI.aviso(Historia.ajudaAleatoria(), 2500); Som.fx('item'); }
    }
  }

  function atualizar(dt) {
    const J = Jogo.jogador;
    for (const i of [...inimigos]) pensar(i, dt);
    if (chefe) pensarChefe(dt);
    for (const t of tiros) {
      t.x += t.vx * dt; t.y += t.vy * dt; t.t -= dt;
      if (Math.hypot(t.x - J.x, t.y - (J.y - 7)) < 7) { ferirJogador(t.dano); t.t = 0; }
      if (Mapa.solido(t.x, t.y + 6)) t.t = 0;
    }
    tiros = tiros.filter(t => t.t > 0);
    for (const p of perigos) {
      if (p.aviso > 0) p.aviso -= dt;
      else { p.t -= dt; const dentro = p.circular ? Math.hypot(J.x - p.cx, J.y - p.cy) < p.raio : (J.x > p.x && J.x < p.x + p.w && J.y > p.y && J.y < p.y + p.h); if (dentro) ferirJogador(p.circular ? 16 : 11); }
    }
    perigos = perigos.filter(p => p.t > 0);
    numeros.forEach(n => { n.t -= dt; n.y -= 18 * dt; });
    numeros = numeros.filter(n => n.t > 0);
  }

  const alvoAtual = () => chefe || inimigos.filter(i => i.estado !== 'ocioso').sort((a, b) => dist(a, Jogo.jogador) - dist(b, Jogo.jogador))[0];

  function desenharChao(g, cx, cy) {
    for (const p of perigos) {
      g.fillStyle = p.aviso > 0 ? 'rgba(255,255,255,.18)' : 'rgba(255,80,90,.75)';
      g.fillRect(p.x - cx, p.y - cy, p.w, p.h);
      g.fillStyle = '#fff'; for (let y = 6; y < p.h; y += 16) g.fillRect(p.x - cx + 5, p.y - cy + y, 20, 1);
    }
  }
  function desenharUm(g, i, cx, cy) {
    const s = Sprites.bicho(i.sprite), e = i.escala || 1, w = s.width * e, h = s.height * e;
    const x = Math.round(i.x - cx - w / 2), y = Math.round(i.y - cy - h + 2 + Math.sin(Date.now() / 200 + i.x) );
    g.fillStyle = '#0005'; g.fillRect(x + 3, i.y - cy - 1, w - 6, 3);
    if (i.pisca > 0 || (i.estado === 'preparar' && (Date.now() / 80 & 1))) g.filter = 'brightness(3)';
    g.drawImage(s, x, y, w, h); g.filter = 'none';
    if (i.estado === 'preparar') { g.fillStyle = '#ffd93d'; g.fillRect(i.x - cx - 1, y - 8, 3, 5); g.fillRect(i.x - cx - 1, y - 2, 3, 2); }
  }
  function desenharEfeitos(g, cx, cy) {
    for (const t of tiros) { g.fillStyle = '#1b1424'; g.fillRect(t.x - cx - 3, t.y - cy - 3, 6, 6); g.fillStyle = t.cor; g.fillRect(t.x - cx - 2, t.y - cy - 2, 4, 4); }
    g.font = 'bold 8px monospace'; g.textAlign = 'center';
    for (const n of numeros) { g.fillStyle = '#000'; g.fillText(n.texto, n.x - cx + 1, n.y - cy + 1); g.fillStyle = n.cor; g.fillText(n.texto, n.x - cx, n.y - cy); }
  }

  return { atualizar, atualizarSpawns, reiniciar, atacar, numero, iniciarChefe, alvoAtual, desenharChao, desenharUm, desenharEfeitos,
    get inimigos() { return inimigos; }, get chefe() { return chefe; },
    todos: () => chefe ? [...inimigos, chefe] : inimigos };
})();
