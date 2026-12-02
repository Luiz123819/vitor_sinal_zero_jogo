/* Os testes escolares. Todos devolvem true (venceu) ou false (tentar depois).
   Errar nunca trava o jogo: ESC sai e dá para tentar de novo. */
const Puzzles = (() => {
  const { el, botao } = UI;
  const embaralhar = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

  // Moldura comum: montar(corpo, fim) cria o conteúdo
  function janela(titulo, instrucao, montar) {
    return new Promise(ok => {
      const antes = Jogo.musicaAtual(); Som.musica('puzzle');
      const p = el('div', 'painel escuro'), papel = el('div', 'papel'), corpo = el('div', 'coluna'), msg = el('div');
      corpo.style.alignItems = 'center';
      let j, nav = null, extra = null, acabou = false;
      const limpezas = [];
      const fim = r => { if (acabou) return; acabou = true; limpezas.forEach(f => f()); j.fechar(); Som.musica(antes); Som.fx(r ? 'item' : 'erro'); ok(r); };
      const api = {
        corpo, fim,
        msg: t => msg.textContent = t,
        botoes: bs => nav = UI.navegar(bs.filter(b => !b.disabled)),
        tecla: f => extra = f,
        depois: (f, ms) => { const t = setTimeout(f, ms); limpezas.push(() => clearTimeout(t)); },
        repetir: (f, ms) => { const t = setInterval(f, ms); limpezas.push(() => clearInterval(t)); }
      };
      papel.append(el('h2', '', titulo), el('p', '', instrucao), corpo, msg, el('small', '', 'ESC: desistir por agora'));
      p.append(papel);
      j = UI.abrir(p, (k, e) => { if (k === 'Escape') return fim(false); if (extra) extra(k, e); else if (nav) nav(k, e); });
      montar(api);
    });
  }

  // Educação Física: apertar J várias vezes
  function forca() {
    return janela('TESTE DE FORÇA', 'APERTE J RAPIDAMENTE antes que o tempo acabe!', a => {
      const bar = el('div', 'barrona'), enche = el('i'), t = el('div'), tecla = el('div', 'tecla', 'J');
      bar.append(enche); a.corpo.append(tecla, bar, t);
      let v = 25, tempo = 9, comecou = false;
      const ganho = Jogo.pers().bonus.fisico ? 8 : 5.5;
      a.tecla((k, e) => { if (k === Jogo.teclas.ataque && !e.repeat) { comecou = true; v += ganho; Som.fx('ataque'); } });
      a.repetir(() => {
        if (!comecou) { t.textContent = 'Aperte J para começar'; enche.style.width = v + '%'; return; }
        v -= 1.4; tempo -= 0.1; enche.style.width = Math.max(0, Math.min(100, v)) + '%'; t.textContent = tempo.toFixed(1) + 's';
        if (v >= 100) a.fim(true); else if (v <= 0 || tempo <= 0) a.fim(false);
      }, 100);
    });
  }

  // Clicar os itens na ordem certa (usado em Matemática e Português)
  function ordenar(titulo, instrucao, certo, opcoes) {
    return janela(titulo, instrucao, a => {
      const escrito = el('h2', '', '...'), linha = el('div', 'linha');
      a.corpo.append(escrito, linha);
      let feito = [];
      function pintar() {
        linha.innerHTML = ''; feito = []; escrito.textContent = '...';
        const bs = embaralhar(opcoes).map(o => {
          const b = botao(o, () => {
            if (o !== certo[feito.length]) { a.msg('Não é essa. Tente de novo!'); Som.fx('erro'); return pintar(); }
            feito.push(o); escrito.textContent = feito.join(' '); b.disabled = true; a.msg('');
            if (feito.length === certo.length) a.fim(true); else a.botoes(bs);
          });
          return b;
        });
        linha.append(...bs); a.botoes(bs);
      }
      pintar();
    });
  }
  const matematica = () => ordenar('MATEMÁTICA', 'Complete a sequência do quadro: 3, 6, 12, 24, __, __, __', ['48', '96', '192'], ['48', '96', '192', '36', '72', '100']);
  const portugues = () => ordenar('PORTUGUÊS', 'A frase está espalhada pelos livros. Monte-a na ordem.', ['O', 'SINAL', 'JÁ', 'TOCOU', 'UMA', 'VEZ'], ['O', 'SINAL', 'JÁ', 'TOCOU', 'UMA', 'VEZ']);

  // Ciências: ligar pares
  function ciencias() {
    return janela('CIÊNCIAS', 'Ligue cada símbolo ao seu par para desligar a barreira.', a => {
      const pares = [['H₂O', 'Água'], ['O₂', 'Oxigênio'], ['NaCl', 'Sal'], ['CO₂', 'Gás carbônico']];
      const l1 = el('div', 'linha'), l2 = el('div', 'linha'); a.corpo.append(l1, l2);
      let sel = null, ok = 0; const todos = [];
      const esq = embaralhar(pares).map(p => { const b = botao(p[0], () => { sel = { p, b }; todos.forEach(x => x.style.outline = ''); b.style.outline = '4px solid #7b2cbf'; }); return b; });
      const dir = embaralhar(pares).map(p => {
        const b = botao(p[1], () => {
          if (!sel) return a.msg('Escolha primeiro um símbolo de cima.');
          if (sel.p[1] !== p[1]) { a.msg('Faísca! Par errado.'); Som.fx('erro'); return; }
          sel.b.disabled = b.disabled = true; sel.b.style.outline = ''; sel = null; a.msg('Conectado!'); Som.fx('texto');
          if (++ok === pares.length) a.fim(true); else a.botoes(todos);
        });
        return b;
      });
      l1.append(...esq); l2.append(...dir); todos.push(...esq, ...dir); a.botoes(todos);
    });
  }

  // Geografia: trocar peças até o mapa ficar em ordem
  function geografia() {
    return janela('GEOGRAFIA', 'Organize o mapa do Brasil por regiões, de NORTE a SUL (1º ao 5º). Clique em duas para trocar.', a => {
      const certo = ['NORTE', 'NORDESTE', 'CENTRO-OESTE', 'SUDESTE', 'SUL'];
      let atual; do atual = embaralhar(certo); while (atual.join() === certo.join());
      let sel = null; const col = el('div', 'coluna'); a.corpo.append(col);
      function pintar() {
        col.innerHTML = '';
        const bs = atual.map((r, i) => botao(`${i + 1}º  ${r}`, () => {
          if (sel === null) { sel = i; bs[i].style.outline = '4px solid #7b2cbf'; return; }
          [atual[sel], atual[i]] = [atual[i], atual[sel]]; sel = null;
          if (atual.join() === certo.join()) a.fim(true); else pintar();
        }));
        col.append(...bs); a.botoes(bs);
      }
      pintar();
    });
  }

  // Música: repetir a sequência
  function musica() {
    return janela('MÚSICA', 'Escute e repita a sequência. São 3 rodadas.', a => {
      const nomes = ['DÓ', 'RÉ', 'MI', 'SOL'], tons = [0, 2, 4, 7];
      const linha = el('div', 'linha'); a.corpo.append(linha);
      let seq = [], pos = 0, rodada = 0, ouvindo = true;
      const bs = nomes.map((n, i) => botao(n, () => {
        if (ouvindo) return;
        acender(i);
        if (seq[pos] !== i) { a.msg('Desafinou! Ouça outra vez.'); Som.fx('erro'); ouvindo = true; a.depois(tocar, 900); return; }
        if (++pos === seq.length) { if (rodada === 3) return a.fim(true); ouvindo = true; a.depois(proxima, 800); }
      }));
      linha.append(...bs); a.botoes(bs);
      function acender(i) { Som.fx('nota', tons[i]); bs[i].style.background = '#e0485a'; a.depois(() => bs[i].style.background = '', 300); }
      function tocar() { a.msg('Ouça...'); pos = 0; seq.forEach((n, k) => a.depois(() => acender(n), k * 600)); a.depois(() => { ouvindo = false; a.msg('Sua vez!'); }, seq.length * 600); }
      function proxima() { rodada++; const n = rodada + (Jogo.pers().bonus.padroes ? 1 : 2); seq = Array.from({ length: n }, () => Math.random() * 4 | 0); tocar(); }
      a.depois(proxima, 600);
    });
  }

  // Artes: achar a diferença
  function artes() {
    return janela('ARTES', 'Os dois quadros parecem iguais. Clique na diferença no quadro da DIREITA.', a => {
      const base = ['★','●','▲','■','♥','◆','▲','★','■','●','◆','♥','●','▲','♥','★'];
      const dif = Math.random() * base.length | 0;
      const linha = el('div', 'linha'); linha.style.gap = '40px'; a.corpo.append(linha);
      const quadro = clicavel => {
        const g = el('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(4,62px);gap:4px';
        const bs = base.map((s, i) => {
          const b = botao(clicavel && i === dif ? (s === '●' ? '○' : s === '★' ? '☆' : s === '▲' ? '△' : s === '■' ? '□' : s === '♥' ? '♡' : '◇') : s,
            () => { if (!clicavel) return; if (i === dif) a.fim(true); else { a.msg('Essa é igual. Olhe de novo.'); Som.fx('erro'); } });
          b.classList.add('celula'); return b;
        });
        g.append(...bs); linha.append(g); return bs;
      };
      quadro(false); a.botoes(quadro(true));
    });
  }

  // Refeitório: girar as fileiras até alinhar a passagem
  function mesas() {
    return janela('MESAS BLOQUEANDO', 'Clique numa fileira para empurrá-la. Alinhe os vãos na coluna do meio.', a => {
      const vaos = [0, 4, 1], col = el('div', 'coluna'); a.corpo.append(col);
      function pintar() {
        col.innerHTML = '';
        const bs = vaos.map((v, f) => botao([0, 1, 2, 3, 4].map(i => i === v ? '    ' : '[▆▆]').join(' ') + '  ➜', () => {
          vaos[f] = (vaos[f] + 1) % 5; Som.fx('passo');
          if (vaos.every(x => x === 2)) a.fim(true); else { const foco = f; pintar(); a.msg('Fileira ' + (foco + 1) + ' empurrada.'); }
        }));
        bs.forEach(b => b.style.whiteSpace = 'pre');
        col.append(...bs); a.botoes(bs);
      }
      pintar();
    });
  }


  // Código lógico do arquivo: dedução por pistas, sem tentativa aleatória.
  function codigoArquivo() {
    return janela('ARQUIVO 03 — CÓDIGO DE ACESSO', 'Descubra a senha de 3 algarismos. Pistas: 682 = um algarismo correto e no lugar certo; 614 = um correto, mas no lugar errado; 206 = dois corretos, ambos no lugar errado; 738 = nenhum correto; 780 = um correto, mas no lugar errado.', a => {
      const opcoes = ['042', '024', '204', '420', '402', '240'];
      const linha = el('div', 'linha'); a.corpo.append(linha);
      const bs = opcoes.map(s => botao(s, () => {
        if (s === '042') { a.msg('O arquivo destrava. A senha estava escondida nas pistas.'); a.fim(true); }
        else { a.msg('O painel rejeita a sequência. Releia as pistas e tente deduzir.'); Som.fx('erro'); }
      }));
      linha.append(...bs); a.botoes(bs);
    });
  }

  // Sequência de símbolos em duas etapas, com uma rodada de inversão.
  function espelhos() {
    return janela('SALA DOS ESPELHOS', 'Observe a sequência de reflexos e repita-a. Na segunda rodada, a ordem será invertida.', a => {
      const simbolos = ['◆', '●', '▲', '■'];
      const linha = el('div', 'linha'); a.corpo.append(linha);
      let seq = [], pos = 0, rodada = 0, ouvindo = true;
      const bs = simbolos.map((s, i) => botao(s, () => {
        if (ouvindo) return;
        acender(i);
        if (seq[pos] !== i) { a.msg('O reflexo se partiu. A sequência recomeça.'); Som.fx('erro'); ouvindo = true; a.depois(tocar, 850); return; }
        if (++pos === seq.length) {
          if (rodada === 1) return a.fim(true);
          rodada++; seq = seq.slice().reverse().concat([2, 0]);
          ouvindo = true; a.msg('O espelho mudou. Memorize a nova ordem.'); a.depois(tocar, 900);
        }
      }));
      linha.append(...bs); a.botoes(bs);
      function acender(i) { bs[i].style.background = '#b8a2e8'; Som.fx('nota', i * 2); a.depois(() => bs[i].style.background = '', 260); }
      function tocar() { pos = 0; a.msg('Observe...'); seq.forEach((n,k) => a.depois(() => acender(n), k * 620)); a.depois(() => { ouvindo = false; a.msg('Sua vez!'); }, seq.length * 620); }
      seq = [0, 2, 1, 3]; a.depois(tocar, 500);
    });
  }

  // Circuito com três interruptores: encontrar a combinação que mantém a corrente estável.
  function circuito() {
    return janela('LABORATÓRIO DE FREQUÊNCIA', 'Ajuste os três disjuntores. A soma dos valores deve ser 9 e o primeiro precisa ser maior que o último. Cada botão alterna entre 1, 2, 3 e 4.', a => {
      let v = [1, 1, 1]; const col = el('div', 'coluna'), saida = el('h2', '', '1 — 1 — 1  |  TOTAL: 3');
      a.corpo.append(saida, col);
      function pintar() {
        col.innerHTML = '';
        const bs = v.map((n, i) => botao(`DISJUNTOR ${i+1}: ${n}`, () => { v[i] = v[i] % 4 + 1; saida.textContent = `${v.join(' — ')}  |  TOTAL: ${v.reduce((x,y)=>x+y,0)}`; if (v.reduce((x,y)=>x+y,0) === 9 && v[0] > v[2]) a.fim(true); }));
        col.append(...bs); a.botoes(bs);
      }
      pintar();
    });
  }

  return { forca, matematica, portugues, ciencias, geografia, musica, artes, mesas, codigoArquivo, espelhos, circuito };
})();
