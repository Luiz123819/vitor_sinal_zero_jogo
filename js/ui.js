/* Interface do SINAL ZERO — camada de menus, diálogos, inventário e mapas. */
const UI = (() => {
  const camada = document.getElementById('camada');
  let atual = null, avisoTimer = null, cartaoTimer = null;
  const el = (tag, classe = '', texto = '') => {
    const n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto !== undefined && texto !== null) n.textContent = texto;
    return n;
  };
  const botao = (texto, acao) => { const b = el('button', '', texto); b.type = 'button'; b.addEventListener('click', acao); return b; };
  const confirma = k => ['Enter', 'Space', 'NumpadEnter'].includes(k);
  const cima = k => ['ArrowUp', 'KeyW'].includes(k);
  const baixo = k => ['ArrowDown', 'KeyS'].includes(k);
  const esquerda = k => ['ArrowLeft', 'KeyA'].includes(k);
  const direita = k => ['ArrowRight', 'KeyD'].includes(k);

  function limpar() {
    if (atual && atual.fechar) atual.fechar();
    camada.replaceChildren(); atual = null;
    const cartao = document.getElementById('cartao'); if (cartao) cartao.replaceChildren();
  }
  function abrir(node, handler = () => {}) {
    if (atual && atual.fechar) atual.fechar();
    camada.replaceChildren(node);
    let fechada = false;
    const janela = {
      fechar() { if (fechada) return; fechada = true; if (node.parentNode === camada) camada.removeChild(node); if (atual === janela) atual = null; }
    };
    atual = janela;
    janela.tecla = e => { if (!fechada) handler(e.code || e.key, e); };
    return janela;
  }
  const aberta = () => !!atual;
  const tecla = e => { if (atual && atual.tecla) atual.tecla(e); };
  function navegar(bs) {
    let sel = Math.max(0, bs.findIndex(b => !b.disabled));
    const pintar = () => bs.forEach((b, i) => { b.classList.toggle('foco', i === sel && !b.disabled); });
    pintar();
    return (k, e) => {
      if (cima(k) || esquerda(k)) { do { sel = (sel + bs.length - 1) % bs.length; } while (bs[sel].disabled); pintar(); }
      else if (baixo(k) || direita(k)) { do { sel = (sel + 1) % bs.length; } while (bs[sel].disabled); pintar(); }
      else if (confirma(k) && !e?.repeat && bs[sel]) bs[sel].click();
    };
  }
  function aviso(texto, ms = 2500) {
    const dica = document.getElementById('hud-dica'), tutorial = document.getElementById('hud-tutorial');
    if (ms === 0) { if (tutorial) tutorial.textContent = texto; return; }
    if (!dica) return;
    dica.textContent = texto; dica.style.display = 'block'; clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { dica.textContent = ''; }, ms);
  }
  function cartaoItem(id) {
    const alvo = document.getElementById('cartao'); if (!alvo || !ITENS[id]) return;
    alvo.replaceChildren();
    const c = el('div', 'item-card');
    c.append(el('h2', '', 'ITEM ENCONTRADO'), el('p', '', ITENS[id].nome), el('small', '', ITENS[id].frase || 'Adicionado à mochila.'));
    alvo.append(c); clearTimeout(cartaoTimer); cartaoTimer = setTimeout(() => alvo.replaceChildren(), 1900);
  }
  function arrumar(mochila) { return mochila.reduce((s, i) => s + (ITENS[i.id]?.tam || 1) * (i.n || 1), 0) <= 24; }

  function narrar(texto, op = {}) {
    return new Promise(resolve => {
      const p = el('div', 'painel escuro');
      const papel = el('div', 'papel'); if (op.fundo) papel.style.background = op.fundo;
      if (op.falha) papel.classList.add('falha');
      const linhas = String(texto).split('\n');
      linhas.forEach((l, i) => { if (i) papel.append(el('br')); papel.append(document.createTextNode(l)); });
      const b = botao('CONTINUAR', fechar); papel.append(el('div'), b); p.append(papel);
      let j; function fechar() { if (j) j.fechar(); resolve(); }
      j = abrir(p, (k, e) => { if (confirma(k) || k === 'Escape') fechar(); });
      p.addEventListener('click', e => { if (e.target === p || e.target === papel) fechar(); });
    });
  }
  function falar(nome, texto, op = {}) {
    return new Promise(resolve => {
      const d = el('div', 'dialogo');
      const n = el('div', 'nome', nome || '');
      const caixa = el('div', 'caixa'); caixa.textContent = texto;
      caixa.append(el('span', 'seta', 'ENTER ▸'));
      d.append(n, caixa);
      const p = el('div', 'painel'); p.style.justifyContent = 'flex-end'; p.append(d);
      if (op.visual && window.Retratos) {
        const img = Retratos.criar(op.visual, op.expressao || 'normal');
        img.className = 'retrato ' + (op.lado === 'dir' ? 'dir' : 'esq'); p.append(img);
      }
      let j; const fechar = () => { if (j) j.fechar(); resolve(); };
      j = abrir(p, (k, e) => { if (confirma(k) || k === 'Escape') fechar(); });
      caixa.addEventListener('click', fechar);
    });
  }
  function escolher(opcoes) {
    return new Promise(resolve => {
      const p = el('div', 'painel escuro'), papel = el('div', 'papel');
      papel.append(el('h2', '', 'O QUE VOCÊ VAI FAZER?'));
      const col = el('div', 'coluna'); let j;
      const bs = opcoes.map((o, i) => botao(o, () => { j.fechar(); resolve(i); }));
      col.append(...bs); papel.append(col); p.append(papel);
      j = abrir(p, navegar(bs));
    });
  }
  function controles() {
    return narrar('CONTROLES\nWASD ou setas — mover\nJ — atacar (segure para golpe carregado)\nK — esquivar\nE — interagir\nI — mochila\nL — usar item\nM — mapa\nESC — pausa');
  }
  function pausa() {
    const p = el('div', 'painel escuro'), papel = el('div', 'papel');
    papel.append(el('h2', '', 'PAUSADO'));
    const bs = [botao('CONTINUAR', () => j.fechar()), botao('CONTROLES', () => { j.fechar(); controles().then(pausa); }), botao('SALVAR', () => { Jogo.salvar(); aviso('Jogo salvo.', 1800); j.fechar(); }), botao('MENU PRINCIPAL', () => { j.fechar(); Jogo.menu(); })];
    papel.append(...bs); p.append(papel); const j = abrir(p, navegar(bs));
  }
  function mochila() {
    const estado = Jogo.estado; if (!estado) return;
    const p = el('div', 'painel escuro'), papel = el('div', 'papel');
    papel.append(el('h2', '', 'MOCHILA'));
    const grade = el('div', 'grade');
    for (let i = 0; i < 24; i++) {
      const slot = el('div', 'slot'); const item = estado.mochila[i];
      if (item) {
        const b = botao(`${ITENS[item.id]?.nome || item.id} x${item.n}`, () => { estado.itemSel = item.id; Jogo.hud(); aviso(`${ITENS[item.id]?.nome} selecionado para L.`, 1800); });
        b.classList.add('coisa'); grade.append(b);
      } else grade.append(slot);
    }
    const rodape = el('p', '', 'Clique em um item para selecioná-lo. Pressione L para usar itens de cura.');
    const fechar = botao('FECHAR', () => j.fechar()); papel.append(grade, rodape, fechar); p.append(papel);
    const j = abrir(p, k => { if (k === 'Escape' || confirma(k)) j.fechar(); });
  }
  function mapa() {
    const estado = Jogo.estado; if (!estado) return;
    const p = el('div', 'painel escuro'), papel = el('div', 'papel');
    papel.append(el('h2', '', `MAPA — ${PISOS[estado.piso].nome}`));
    const lista = el('div', 'coluna');
    PISOS[estado.piso].salas.forEach(s => lista.append(el('div', '', '▸ ' + s.nome)));
    papel.append(lista, botao('FECHAR', () => j.fechar())); p.append(papel);
    const j = abrir(p, k => { if (k === 'Escape' || confirma(k)) j.fechar(); });
  }
  return { el, botao, abrir, navegar, limpar, aberta, tecla, aviso, cartaoItem, arrumar, narrar, falar, escolher, pausa, controles, mochila, mapa, cima, baixo, esquerda, direita, confirma };
})();
