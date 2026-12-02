/* ===================================================================
   MAPA — escola de 3 pisos, baseada no formato da planta de exemplo.
   Cada sala é um retângulo em blocos de 16px: [x, y, largura, altura].
   Portas: [x, y, 'trava'] abre 2 blocos na parede. A trava é o nome
   de uma "flag" da história que precisa estar ligada para abrir.
   =================================================================== */
const TAM = 16, MAPA_L = 56, MAPA_A = 40;

const PISOS = [
  { nome: 'TÉRREO',
    salas: [
      { id: 'refeitorio', nome: 'Refeitório',        r: [1,1,12,8],   chao: 'xadrez' },
      { id: 'cozinha',    nome: 'Cozinha',           r: [14,1,5,8],   chao: 'xadrez' },
      { id: 'sala1',      nome: 'Sala 1',            r: [20,1,8,8],   chao: 'madeira' },
      { id: 'sala2',      nome: 'Sala 2 (Matemática)', r: [29,1,8,8], chao: 'madeira' },
      { id: 'sala4',      nome: 'Sala 4 (Geografia)',r: [38,1,9,8],   chao: 'madeira' },
      { id: 'corredorA',  nome: 'Corredor A',        r: [1,10,46,3],  chao: 'ladrilho' },
      { id: 'escada',     nome: 'Escada',            r: [1,14,7,8],   chao: 'ladrilho' },
      { id: 'patio',      nome: 'Pátio',             r: [9,14,24,8],  chao: 'patio' },
      { id: 'enfermaria', nome: 'Enfermaria',        r: [34,14,13,8], chao: 'xadrez' },
      { id: 'corredorB',  nome: 'Corredor B',        r: [1,23,46,3],  chao: 'ladrilho' },
      { id: 'quadra',     nome: 'Quadra',            r: [1,27,16,6],  chao: 'quadra' },
      { id: 'vestiario',  nome: 'Vestiário',         r: [18,27,8,6],  chao: 'xadrez' },
      { id: 'artes',      nome: 'Sala de Artes',     r: [27,27,10,6], chao: 'madeira' },
      { id: 'entrada',    nome: 'Portão',            r: [38,27,9,6],  chao: 'patio' }
    ],
    portas: [
      [6,9,'refeitorioAberto'], [16,9,'mesas'], [23,9], [32,9], [42,9],
      [19,13,'miniboss'], [4,13,'miniboss'], [40,13,'miniboss'],
      [19,22], [4,22], [40,22],
      [8,26,'quadraAberta'], [21,26], [31,26], [42,26]
    ],
    moveis: [ // [tipo, x, y]
      ['mesa',3,3],['mesa',4,3],['mesa',8,3],['mesa',9,3],['mesa',3,6],['mesa',4,6],['mesa',8,6],['mesa',9,6],
      ['fogao',14,1],['fogao',15,1],['fogao',16,1],
      ['carteira',22,4],['carteira',25,4],['carteira',22,6],['carteira',25,6],['quadroNegro',23,1],['quadroNegro',24,1],
      ['carteira',31,4],['carteira',34,4],['carteira',31,6],['carteira',34,6],['quadroNegro',32,1],['quadroNegro',33,1],
      ['carteira',40,4],['carteira',43,4],['carteira',40,6],['carteira',43,6],['quadroNegro',41,1],
      ['armarioM',10,10],['armarioM',11,10],['armarioM',27,10],['armarioM',28,10],
      ['fonte',20,17],['fonte',21,17],['banco',12,15],['banco',13,15],['banco',28,15],['banco',29,15],['planta',9,21],['planta',32,14],
      ['cama',36,15],['cama',40,15],['cama',44,15],
      ['armarioM',18,27],['armarioM',19,27],['armarioM',24,27],['armarioM',25,27],
      ['cavalete',29,29],['cavalete',34,29],['planta',38,32],['planta',46,32]
    ]
  },
  { nome: '2º PISO',
    salas: [
      { id: 'biblioteca',  nome: 'Biblioteca',           r: [1,1,14,8],   chao: 'madeira' },
      { id: 'laboratorio', nome: 'Laboratório',          r: [16,1,13,8],  chao: 'xadrez' },
      { id: 'professores', nome: 'Sala dos Professores', r: [30,1,17,8],  chao: 'madeira' },
      { id: 'corredorC',   nome: 'Corredor Superior',    r: [1,10,46,3],  chao: 'ladrilho' },
      { id: 'escada2',     nome: 'Escada',               r: [1,14,7,8],   chao: 'ladrilho' },
      { id: 'auditorio',   nome: 'Auditório',            r: [9,14,24,8],  chao: 'quadra' },
      { id: 'secreta',     nome: 'Sala Esquecida',       r: [34,14,13,8], chao: 'madeira' },
      { id: 'corredorD',   nome: 'Corredor Final',       r: [1,23,46,3],  chao: 'ladrilho' },
      { id: 'diretor',     nome: 'Sala do Diretor',      r: [14,27,20,6], chao: 'tapete' },
      { id: 'escada3',    nome: 'Escada para a Ala Restrita', r: [38,27,9,6], chao: 'ladrilho' }
    ],
    portas: [
      [7,9], [21,9,'bibliotecaOk'], [37,9,'auditorioOk'],
      [4,13], [20,13,'labOk'], [44,13,'passagemSecreta'],
      [4,22,'profOk'], [23,26,'profOk'], [42,26,'profOk']
    ],
    moveis: [
      ['estante',2,2],['estante',3,2],['estante',4,2],['estante',7,2],['estante',8,2],['estante',9,2],['estante',2,5],['estante',3,5],['estante',10,5],['estante',11,5],
      ['bancada',18,3],['bancada',19,3],['bancada',24,3],['bancada',25,3],['bancada',18,6],['bancada',25,6],
      ['mesa',34,4],['mesa',35,4],['mesa',36,4],['mesa',37,4],['armarioM',45,1],['armarioM',46,1],
      ['banco',13,17],['banco',14,17],['banco',17,17],['banco',18,17],['banco',23,17],['banco',24,17],['banco',27,17],['banco',28,17],
      ['carteira',37,17],['carteira',43,19],['armarioM',34,14],
      ['mesa',23,31],['mesa',24,31],['estante',14,27],['estante',33,27],['banco',40,29],['banco',43,29]
    ]
  },
  { nome: '3º PISO — ALA RESTRITA',
    salas: [
      { id: 'arquivo', nome: 'Arquivo Morto', r: [1,1,13,8], chao: 'madeira' },
      { id: 'salaSom', nome: 'Sala de Música', r: [15,1,13,8], chao: 'madeira' },
      { id: 'observatorio', nome: 'Observatório', r: [30,1,12,8], chao: 'xadrez' },
      { id: 'deposito', nome: 'Depósito', r: [44,1,10,8], chao: 'madeira' },
      { id: 'corredorE', nome: 'Corredor das Lâmpadas', r: [1,10,53,3], chao: 'ladrilho' },
      { id: 'escadaAlta', nome: 'Escadaria Superior', r: [1,15,7,10], chao: 'ladrilho' },
      { id: 'laboratorioFinal', nome: 'Laboratório de Frequência', r: [9,15,19,10], chao: 'xadrez' },
      { id: 'salaEspelhos', nome: 'Sala dos Espelhos', r: [30,15,12,10], chao: 'tapete' },
      { id: 'salaRelogio', nome: 'Sala do Relógio', r: [44,15,10,10], chao: 'madeira' },
      { id: 'corredorF', nome: 'Corredor das Janelas', r: [1,27,53,3], chao: 'ladrilho' },
      { id: 'salaControle', nome: 'Central de Sinal', r: [5,31,16,8], chao: 'tapete' },
      { id: 'salaOculta', nome: 'Sala Atrás do Sinal', r: [23,31,16,8], chao: 'madeira' },
      { id: 'varanda', nome: 'Varanda Coberta', r: [41,31,13,8], chao: 'patio' }
    ],
    portas: [
      [6,9], [21,9], [35,9], [48,9],
      [4,14], [18,14,'somAberto'], [35,14,'espelhosOk'], [48,14,'relogioOk'],
      [4,26], [14,30,'frequenciaOk'], [30,30,'sinalEstavel']
    ],
    moveis: [
      ['estante',2,2],['estante',3,2],['estante',8,2],['estante',9,2],['estante',2,5],['estante',9,5],
      ['bancada',17,3],['bancada',22,3],['bancada',17,6],['bancada',22,6],
      ['mesa',32,3],['mesa',35,3],['planta',39,6],['armarioM',46,2],['armarioM',50,2],
      ['caixa',47,6],['caixa',50,6],['banco',11,18],['banco',12,18],['banco',23,18],['banco',24,18],
      ['espelho',32,17],['espelho',39,17],['relogio',47,17],['relogio',50,17],
      ['bancada',8,33],['bancada',14,33],['fonte',17,35],['estante',25,33],['estante',26,33],
      ['planta',36,36],['banco',44,34],['banco',48,34]
    ]
  }
];

const Mapa = (() => {
  let grade, portas, piso = 0;

  function carregar(n, flags) {
    piso = n;
    const p = PISOS[n];
    grade = Array.from({ length: MAPA_A }, () => Array(MAPA_L).fill(null));
    for (const s of p.salas) {
      const [x, y, w, h] = s.r;
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grade[j][i] = { chao: s.chao, sala: s };
    }
    portas = p.portas.map(([x, y, trava]) => ({ x, y, trava }));
    for (const d of portas) {
      const aberta = !d.trava || flags[d.trava];
      for (let i = d.x; i < d.x + 2; i++) grade[d.y][i] = { chao: 'ladrilho', porta: d, fechada: !aberta };
    }
    for (const [tipo, x, y] of p.moveis) if (grade[y][x]) grade[y][x].movel = tipo;
  }

  const bloco = (x, y) => (grade[y] && grade[y][x]) || null;
  function solido(px, py) {
    const b = bloco(Math.floor(px / TAM), Math.floor(py / TAM));
    return !b || b.fechada || !!b.movel;
  }
  function sala(px, py) { const b = bloco(Math.floor(px / TAM), Math.floor(py / TAM)); return b && b.sala; }

  const COR = {
    ladrilho: ['#c9c2b0', '#bdb5a2'], xadrez: ['#dfe6e4', '#a9bcc0'], madeira: ['#b9875a', '#a87849'],
    patio: ['#7fae63', '#73a258'], quadra: ['#d08c4a', '#c58140'], tapete: ['#7b3b46', '#6d333d']
  };

  function desenharMovel(g, tipo, x, y) {
    const r = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
    const m = {
      mesa: () => { r('#1b1424',0,3,16,11); r('#c9955f',1,4,14,7); r('#7a4a28',1,11,14,2); },
      carteira: () => { r('#1b1424',2,2,12,9); r('#d9b07a',3,3,10,6); r('#555',4,11,1,3); r('#555',11,11,1,3); r('#fff',5,4,4,3); },
      quadroNegro: () => { r('#7a4a28',0,1,16,13); r('#24513c',1,2,14,10); r('#cfe',3,5,8,1); r('#cfe',4,8,5,1); },
      armarioM: () => { r('#1b1424',1,0,14,16); r('#5b7fa6',2,1,12,14); r('#1b1424',8,1,1,14); r('#ddd',6,7,1,3); r('#ddd',10,7,1,3); },
      estante: () => { r('#4a2c17',0,0,16,16); ['#c0392b','#2f6fb3','#3fa34d','#e1b12c','#8e44ad','#ddd'].forEach((c,i) => { r(c,1+i*2.4|0,2,2,5); r(c,13-i*2.4|0,9,2,5); }); },
      banco: () => { r('#1b1424',0,6,16,7); r('#a0703f',0,7,16,3); r('#444',2,12,2,3); r('#444',12,12,2,3); },
      planta: () => { r('#a0522d',4,10,8,5); r('#2e7d32',3,3,10,8); r('#66bb6a',5,1,5,6); },
      fonte: () => { r('#1b1424',0,2,16,13); r('#aab',1,3,14,11); r('#4fc3d9',3,5,10,7); r('#e8fbff',7,1+(Date.now()/300&1),2,6); },
      cama: () => { r('#1b1424',1,0,14,16); r('#fff',2,1,12,4); r('#7fb3d5',2,5,12,10); },
      fogao: () => { r('#1b1424',0,0,16,15); r('#ccd',1,1,14,13); r('#333',3,3,4,4); r('#333',9,3,4,4); },
      bancada: () => { r('#1b1424',0,3,16,12); r('#e8e8ee',1,4,14,5); r('#667',1,9,14,5); r('#6ee7a0',3,1,3,5); r('#ff7ab6',10,2,3,4); },
      caixa: () => { r('#1b1424',1,2,14,13); r('#8b6f52',2,3,12,10); r('#d8c9a3',7,3,2,10); r('#5b3a2a',3,7,10,2); },
      espelho: () => { r('#1b1424',2,0,12,16); r('#8b6f9e',3,1,10,14); r('#d9e8f5',5,2,3,10); r('#fff',6,3,1,5); },
      relogio: () => { r('#1b1424',2,0,12,16); r('#c9b68b',3,1,10,12); r('#3a2433',7,3,1,5); r('#3a2433',7,7,4,1); r('#ffd93d',6,2,3,1); },
      cavalete: () => { r('#7a4a28',2,12,2,4); r('#7a4a28',12,12,2,4); r('#1b1424',1,0,14,12); r('#fff',2,1,12,10); r('#e0485a',4,3,4,4); r('#2f6fb3',8,5,4,4); }
    };
    (m[tipo] || m.mesa)();
  }

  function desenhar(g, cx, cy, escuro) {
    const x0 = Math.floor(cx / TAM), y0 = Math.floor(cy / TAM);
    for (let j = y0; j <= y0 + 12; j++) for (let i = x0; i <= x0 + 21; i++) {
      const x = i * TAM - cx, y = j * TAM - cy, b = bloco(i, j);
      const r = (c, a, bb, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + bb, w, h); };
      if (!b) { // parede: com "face" quando há chão logo abaixo
        r('#4a3f5c', 0, 0, 16, 16);
        if (bloco(i, j + 1)) {
          r('#d8c9a3', 0, 0, 16, 16); r('#8b6f52', 0, 11, 16, 5); r('#1b1424', 0, 15, 16, 1); r('#efe3c2', 0, 0, 16, 2);
          if ((i * 7 + j * 3) % 7 === 0) { r('#1b1424', 3, 2, 10, 8); r(['#e0485a','#4fc3d9','#ffd93d'][i % 3], 4, 3, 8, 6); r('#fff', 5, 5, 6, 1); }
        } else r('#3a3149', 0, 0, 16, 1);
        continue;
      }
      const c = COR[b.chao];
      r(c[(b.chao === 'madeira' ? j : i + j) & 1], 0, 0, 16, 16);
      if (b.chao === 'ladrilho' || b.chao === 'xadrez') r('#00000018', 0, 15, 16, 1);
      if (b.chao === 'madeira') r('#00000030', (i * 5 + j * 9) % 16, 0, 1, 16);
      if (b.chao === 'patio' && (i * 13 + j * 7) % 5 === 0) { r('#a5d67f', 4, 5, 1, 3); r('#a5d67f', 10, 10, 1, 3); }
      if (escuro && (i * 31 + j * 17) % 13 === 0) r('#00000040', 3, 6, 6, 3);
      if (b.fechada) {
        r('#1b1424', 0, 0, 16, 16); r('#8a5a34', 1, 1, 14, 14); r('#a8744a', 3, 3, 10, 4); r('#ffd93d', 7, 9, 3, 3);
      }
      if (b.movel) desenharMovel(g, b.movel, x, y);
    }
  }

  return { carregar, bloco, solido, sala, desenhar, get piso() { return piso; } };
})();
