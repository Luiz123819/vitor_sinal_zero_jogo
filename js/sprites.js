/* ===================================================================
   SPRITES — toda a arte é desenhada por código, pixel a pixel.
   Para trocar por um desenho seu (PNG), basta devolver uma Image
   nas funções Sprites.pessoa() ou Sprites.bicho().
   =================================================================== */
const Sprites = (() => {
  const cache = {};
  const TINTA = '#1b1424';

  function tela(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // Contorno escuro automático em volta de tudo que foi pintado
  function contornar(c) {
    const g = c.getContext('2d'), { width: w, height: h } = c;
    const d = g.getImageData(0, 0, w, h).data;
    const cheio = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    g.fillStyle = TINTA;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!cheio(x, y) && (cheio(x-1, y) || cheio(x+1, y) || cheio(x, y-1) || cheio(x, y+1))) g.fillRect(x, y, 1, 1);
    return c;
  }

  // Pessoa 16x20, cabeça grande. dir: baixo|cima|esquerda|direita. passo: 0,1,2
  function pessoa(v, dir = 'baixo', passo = 0, expressao = 'normal') {
    const chave = JSON.stringify(v) + dir + passo + expressao;
    if (cache[chave]) return cache[chave];
    const c = tela(16, 20), g = c.getContext('2d');
    const r = (cor, x, y, w = 1, h = 1) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    const lado = dir === 'esquerda' || dir === 'direita';
    // pernas (alternam ao andar)
    const e = passo === 1 ? -1 : 0, d = passo === 2 ? -1 : 0;
    r(v.calca, 5, 15, 3, 3 + e); r(v.calca, 8, 15, 3, 3 + d);
    r('#3a2a22', 5, 18 + e, 3, 1); r('#3a2a22', 8, 18 + d, 3, 1);
    // tronco e braços
    r(v.camisa, 4, 11, 8, 5);
    if (!v.adulto) { // uniforme escolar: blazer, camisa clara e gravata
      r('#26364f', 4, 11, 8, 5); r('#26364f', 3, 11, 1, 3); r('#26364f', 12, 11, 1, 3);
      r('#e8e3d2', 7, 11, 2, 4); r('#b23a48', 7, 12, 2, 3); r('#d5b66d', 5, 12, 1, 1); r('#d5b66d', 10, 12, 1, 1);
    }
    if (!lado) { r(v.adulto ? v.camisa : '#26364f', 3, 11, 1, 3); r(v.adulto ? v.camisa : '#26364f', 12, 11, 1, 3); r(v.pele, 3, 14); r(v.pele, 12, 14); }
    else { r('#00000044', 7, 11, 2, 4); r(v.pele, 7, 15, 2, 1); }
    r('#00000033', 4, 15, 8, 1);
    // cabeça
    r(v.pele, 4, 3, 8, 8); r(v.pele, 3, 5, 10, 4);
    // cabelo
    r(v.cabelo, 4, 1, 8, 3); r(v.cabelo, 3, 2, 10, 2);
    if (dir === 'cima') r(v.cabelo, 3, 3, 10, 6);
    else if (dir === 'esquerda') r(v.cabelo, 9, 3, 4, 5);
    else if (dir === 'direita') r(v.cabelo, 3, 3, 4, 5);
    else { r(v.cabelo, 3, 3, 1, 4); r(v.cabelo, 12, 3, 1, 4); r(v.cabelo, 4, 4, 3, 1); }
    if (v.estilo === 'longo') { r(v.cabelo, 2, 4, 2, 9); r(v.cabelo, 12, 4, 2, 9); if (dir === 'cima') r(v.cabelo, 3, 8, 10, 5); }
    if (v.estilo === 'rabo') { const x = dir === 'direita' ? 1 : dir === 'cima' ? 7 : 12; r(v.cabelo, x, dir === 'cima' ? 7 : 3, 3, dir === 'cima' ? 7 : 8); r('#e0485a', x, dir === 'cima' ? 7 : 3, 3, 1); }
    if (v.estilo === 'espetado') { r(v.cabelo, 4, 0); r(v.cabelo, 7, 0, 2, 1); r(v.cabelo, 11, 0); }
    if (v.estilo === 'coque') r(v.cabelo, 6, 0, 4, 2);
    // rosto
    const olhos = dir === 'baixo' ? [6, 9] : dir === 'esquerda' ? [4] : dir === 'direita' ? [11] : [];
    for (const x of olhos) {
      r(TINTA, x, 6, 1, expressao === 'susto' ? 2 : expressao === 'feliz' ? 1 : 2);
      if (v.oculos) { r('#cfe8ff', x - 1, 6); r('#cfe8ff', x + 1, 6); r('#333', x - 1, 5, 3, 1); }
      if (expressao === 'triste') r(v.cabelo, x, 5);
    }
    if (dir === 'baixo') {
      if (expressao === 'susto') r('#5a1f2a', 7, 9, 2, 2);
      else if (expressao === 'feliz') { r('#8a3b3b', 7, 9, 2, 1); r('#8a3b3b', 6, 8); r('#8a3b3b', 9, 8); }
      else if (expressao === 'triste') { r('#8a3b3b', 7, 8, 2, 1); r('#8a3b3b', 6, 9); r('#8a3b3b', 9, 9); }
      else r('#8a3b3b', 7, 9, 2, 1);
    }
    return cache[chave] = contornar(c);
  }

  /* Desenhos em texto: cada letra é um pixel, "." é transparente.
     Edite à vontade — é o jeito mais fácil de criar bichos e itens. */
  const PAL = { k: TINTA, w: '#f4f1e8', c: '#b8b2c8', g: '#6c657e', d: '#3a2d4a', p: '#7b2cbf', P: '#b57ee0',
    r: '#c0392b', R: '#ff6b5a', o: '#e67e22', y: '#ffd93d', n: '#7a4a28', N: '#b87b45', v: '#3fa34d', V: '#8be07a', b: '#2f6fb3', B: '#7fd4ff' };

  const DESENHOS = {
    sombra: ['................','.....ddddd......','....ddddddd.....','....dwddwdd.....','....ddddddd.....','.....ddddd......','...ddddddddd....','..dd.ddddd.dd...','..d..ddddd..d...','.....ddddd......','.....dd.dd......','....dd...dd.....','................'],
    esqueleto: ['....wwwwww......','...wwwwwwww.....','...wkkwwkkw.....','...wkkwwkkw.....','...wwwkwwww.....','....wkwkww....nn','.....wwww....nn.','..wwwwwwwwwwwn..','..w..wccw...w...','..w..wwww.......','.....wccw.......','....bbbbbb......','....ww..ww......','....ww..ww......','...www..www.....'],
    caderno: ['................','..bbbbbbbbbbb...','.wbwwwbbbwwwb...','..bwkwbbbwkwb...','.wbwwwbbbwwwb...','..bbbbbbbbbbb...','.wbkkkkkkkkkb...','..bkwkwkwkwkb...','.wbkkrrrrrkkb...','..bbbbbbbbbbb...','.wbbbbbbbbbbb...','................'],
    armario: ['....gggggggg....','....gccggccg....','....gkkggkkg....','....gRkggkRg....','.gg.gggggggg.gg.','g...gkkggkkg...g','g...gggggggg...g','gg..gkkkkkkg..gg','....gkwkwkwg....','....gkkkkkkg....','....gggggggg....','....gg....gg....'],
    bola: ['................','.....oooooo.....','...ooookoooo....','..oRookooookoo..','..okkokooookoo..','..oookkkkkkkko..','..oooooookoooo..','..doooooookood..','...dddoooookd...','....dddddddd....','......dddd......'],
    diabrete: ['..r.......r.....','..rr.....rr.....','...rrrrrrr......','..rryrrryrr.....','..rrrrrrrrr.....','...rkwkwkr......','.rr.rrrrr.rr....','r...rrrrr...r...','....rr.rr.......','...rr...rr......'],
    gosma: ['................','......BBBB......','....BBBBBBBB....','...BBwBBBBBBB...','..BBkkBBBBkkBB..','..BBkkBBBBkkBB.y','y.BBBBBkkBBBBByy','yyBBBBBBBBBBBBB.','.bbbbbbbbbbbbbb.'],
    goleiro: ['....dddddd......','...ddddddddd....','...dRRddRRdd....','...ddddddddd....','....dkwkwkd.....','.wwvvvvvvvvvww..','wwwvvvwwvvvvwww.','ww.vvvvwvvvv.ww.','...vvvvwvvvv....','...vvvwwwvvv....','...dddddddddd...','...ddd....ddd...','..kkkk....kkkk..'],
    zelador: ['....gggggggg....','...gkkkkkkkkg...','...gkggggggkg...','...ggkkkkkkgg...','..gggggggggggg..','.gggwwggggwwggg.','.gggggggggggggg.','...gggRRRRggg...','....gggggggg....','..nnnggggggnnn..','..nnnggggggnnn..','...nn......nn...'],
    enxame: ['..ww..ww..ww....','.wkkwwkkwwkkw...','..ww..ww..ww....','....rrrrrr......','...rRrRrRrRr.....','..rrrrrrrrrr....','...rr.rr.rr......','..kk..kk..kk.....'],
    sentinela: ['.....BBBBB......','....BBcccBB.....','...BBcwwwwBB....','...BBckkkkBB....','....BBccccBB....','..BBBBBBBBBBBB..','.BBccBBkkBBccBB.','.BBccBBBBBBccBB.','...BBccBBccBB....','...BBkkBBkkBB....','....kk....kk.....'],
    eco: ['......PPPP......','....PPPPPPPP....','...PPwPPPPwPP...','..PPPPPPPPPPPP..','..PPkkPPPPkkPP..','...PPPPrrrrPP...','....PPPPPPPP....','..PP..PPPP..PP..','..kk..PPPP..kk..'],
    relogio: ['.....yyyyyy.....','...yyccccccyy...','..ycckkkkkkccy..','.ycckkkwwkkkccy.','.ycckkkwwkkkccy.','..ycckkkkkkccy..','...yyccccccyy...','.....yyyyyy.....','.......kk.......','......kkkk......'],
    diretor: ['........dddddddd........','......dddddddddddd......','.....dddddddddddddd.....','.....ddRRRddddRRRdd.....','.....dddRddddddRddd.....','.....dddddddddddddd.....','.....ddkwkwkwkwkkdd.....','......dddddddddddd......','..wwddddddwrrwdddddd....','.wwwddddddwrrwddddddww..','.ww.dddddddrrddddddddww.','.d..dvvvvvvrrvvvvvvd..d.','.d..dvwwvvvrrvvwwwvd..d.','dd..dvvvvvvrrvvvvvvd..dd','ww..dvvwwwvrvvwwvvvd..ww','....dddddddrdddddddd....','....ddddddddddddddd.....','...ddddd.ddddd.ddddd....','...dd.....ddd.....dd....','..dd......d.d......dd...'],
    massa: ['.......ddddddd..........','....ddddddddddddd.......','...ddddddddddddddddd....','..ddRRdddddddddRRddd....','.dddRRRdddddddRRRdddd...','.ddddddddddddddddddddd..','dddddddRRddddddddddddddd','ddddddddddddddddddRRdddd','dddkwkwkwkwkwkwkwkdddddd','dddkkkkkkkkkkkkkkkdddddd','ddddkwkwkwkwkwkwkddddddd','.dddddddddddddddddddddd.','.ddpddddddpdddddddpdddd.','..pp.dddpp.ddddpp..ddp..','..p....p....pp.....p....'],
    // itens
    i_osso: ['..........ww....','.........wwww...','..........wwww..','.........www....','........wcw.....','.......wcw......','......wcw.......','.....wcw........','....www.........','..wwww..........','..wwww..........','...ww...........'],
    i_regua: ['............cc..','...........ccc..','..........cwc...','.........ckc....','........cwc.....','.......ckc......','......cwc.......','.....ckc........','....cwc.........','...ccc..........','...cc...........'],
    i_hamburguer: ['................','.....NNNNNN.....','...NNNwNNwNNN...','..NNwNNNNNNNNN..','..VVVVVVVVVVVV..','..rrrrrrrrrrrr..','..yyyyyyyyyyyy..','..nnnnnnnnnnnn..','..NNNNNNNNNNNN..','...NNNNNNNNNN...'],
    i_maca: ['........n.......','.......n.vv.....','....rrrnrrr.....','...rRwrrrrrr....','...rRrrrrrrr....','...rrrrrrrrr....','...rrrrrrrrr....','....rrrrrrr.....','.....rr.rr......'],
    i_suco: ['.........cc.....','........c.......','.....wwwcww.....','....oooooooo....','....oyyyyooo....','....oywwyooo....','....oyyyyooo....','....oooooooo....','....oooooooo....','....wwwwwwww....'],
    i_kit: ['......gggg......','.....g....g.....','..wwwwwwwwwwww..','..wwwwwrrwwwww..','..wwwwwrrwwwww..','..wwwrrrrrrwww..','..wwwrrrrrrwww..','..wwwwwrrwwwww..','..wwwwwrrwwwww..','..cccccccccccc..'],
    i_chave: ['................','...yyyy.........','..yy..yy........','..y....yyyyyyyy.','..yy..yy...y.y..','...yyyy....y.y..'],
    i_fita: ['.....cccccc.....','...cccccccccc...','..ccc......ccc..','..cc........cc..','..cc........cc..','..ccc......ccc..','...cccccccccc...','.....cccccccccc.'],
    i_foto: ['..wwwwwwwwwwww..','..wNNNNNNNNNNw..','..wNNnnnnnNNNw..','..wNNnNnNnNNNw..','..wNNnnnnnNNNw..','..wNNnNNNnNNNw..','..wnnnnnnnnnnw..','..wwwwwwwwwwww..','..wwwwwwwwwwww..'],
    i_fragmento: ['.......P........','......PPp.......','.....PPppp......','....PPpppdd.....','...PPpppdddd....','....pppdddd.....','.....pdddd......','......ddd.......','.......d........'],
    i_pagina: ['....wwwwwww.....','....wggggwww....','....wwwwwwww....','....wggggggw....','....wwwwwwww....','....wgggrrgw....','....wwwwwwww....','....wggggggw....','....wwwwwwww....'],
    i_metal: ['................','....cccccccc....','...cwwccccgg....','...cccccccg.....','....ccggccc.....','....ccgkgccc....','.....ccccccgg...','.......gggg.....'],
    i_borracha: ['................','................','....RRRRRbbbb...','...RRRRRbbbbbb..','...RRRRRbbbbb...','....RRRRbbbb....']
  };

  function bicho(nome) {
    if (cache[nome]) return cache[nome];
    const linhas = DESENHOS[nome], w = Math.max(...linhas.map(l => l.length));
    const c = tela(w + 2, linhas.length + 2), g = c.getContext('2d');
    linhas.forEach((l, y) => [...l].forEach((ch, x) => { if (PAL[ch]) { g.fillStyle = PAL[ch]; g.fillRect(x + 1, y + 1, 1, 1); } }));
    return cache[nome] = contornar(c);
  }

  function item(id) { return bicho(id.startsWith('chave') ? 'i_chave' : 'i_' + id); }

  // Copia um sprite para um <canvas> da interface
  function copiar(origem, w, h) {
    const c = tela(w || origem.width, h || origem.height), g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(origem, (c.width - origem.width) >> 1, (c.height - origem.height) >> 1);
    return c;
  }

  return { pessoa, bicho, item, copiar };
})();
