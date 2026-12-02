/* ===================================================================
   DADOS DO JOGO — mude números, nomes e textos aqui sem medo.
   =================================================================== */

// Os 5 jogáveis. "visual" controla o desenho do sprite (veja sprites.js).
const PERSONAGENS = {
  caio:   { nome: 'CAIO',   texto: 'Equilibrado. Bom para aprender.', hp: 100, vel: 70, forca: 7, bonus: {},
            visual: { olhos: '#8a5a2b', pele: '#f2c29a', cabelo: '#6b3e26', estilo: 'curto', camisa: '#2f6fb3', calca: '#2d3250' } },
  theo:   { nome: 'THEO',   texto: 'Agitado. Mais rápido, bate mais fraco.', hp: 90, vel: 88, forca: 6, bonus: {},
            visual: { olhos: '#c2701f', pele: '#c98e63', cabelo: '#1f1a24', estilo: 'espetado', camisa: '#e07a2f', calca: '#3b3b4f' } },
  miguel: { nome: 'MIGUEL', texto: 'Observador. Pistas brilham e há mais itens.', hp: 100, vel: 70, forca: 7, bonus: { sorte: true },
            visual: { olhos: '#2f8f5b', pele: '#f6d0b1', cabelo: '#a0522d', estilo: 'curto', camisa: '#3c8d4f', calca: '#44352a', oculos: true } },
  lara:   { nome: 'LARA',   texto: 'Prática. Vence testes físicos com facilidade.', hp: 110, vel: 68, forca: 8, bonus: { fisico: true },
            visual: { olhos: '#8c3b2a', menina: true, pele: '#8d5a3b', cabelo: '#2a1a14', estilo: 'rabo', camisa: '#c0392b', calca: '#23232f' } },
  nina:   { nome: 'NINA',   texto: 'Sensível e esperta. Lê melhor os padrões.', hp: 95, vel: 74, forca: 7, bonus: { padroes: true },
            visual: { olhos: '#7b4fc9', menina: true, pele: '#f2c29a', cabelo: '#e8871e', estilo: 'longo', camisa: '#8e44ad', calca: '#30304a' } }
};

// Pessoas da escola
const NPCS = {
  rafa:   { nome: 'RAFA',          visual: { olhos: '#b9861f', pele: '#d9a273', cabelo: '#4a2c1a', estilo: 'espetado', camisa: '#f1c40f', calca: '#34495e' } },
  prof:   { nome: 'PROF. HELENA',  visual: { adulto: true, menina: true, pele: '#f2c29a', cabelo: '#555566', estilo: 'coque', camisa: '#16a085', calca: '#2c3e50', oculos: true } },
  nunes:  { nome: 'PROF. NUNES',   visual: { adulto: true, pele: '#a9714b', cabelo: '#999999', estilo: 'curto', camisa: '#ecf0f1', calca: '#4b3621', oculos: true } },
  bia:    { nome: 'BIA',           visual: { menina: true, pele: '#f6d0b1', cabelo: '#f4d03f', estilo: 'rabo', camisa: '#ecf0f1', calca: '#2874a6' } },
  pedro:  { nome: 'PEDRO',         visual: { pele: '#8d5a3b', cabelo: '#17120f', estilo: 'curto', camisa: '#ecf0f1', calca: '#2874a6' } },
  julia:  { nome: 'JÚLIA',         visual: { menina: true, pele: '#d9a273', cabelo: '#3b1f12', estilo: 'longo', camisa: '#ecf0f1', calca: '#2874a6' } },
  lucas:  { nome: 'LUCAS',         visual: { pele: '#f2c29a', cabelo: '#c0662b', estilo: 'espetado', camisa: '#27ae60', calca: '#ecf0f1' } },
  tiago:  { nome: 'TIAGO',         visual: { pele: '#c98e63', cabelo: '#222222', estilo: 'curto', camisa: '#ecf0f1', calca: '#555555' } },
  davi:   { nome: 'DAVI',          visual: { pele: '#f6d0b1', cabelo: '#222244', estilo: 'longo', camisa: '#5d6d7e', calca: '#222222' } },
  marta:  { nome: 'DONA MARTA',    visual: { adulto: true, menina: true, pele: '#e0ac85', cabelo: '#dddddd', estilo: 'coque', camisa: '#884ea0', calca: '#4a235a', oculos: true } },
  sofia:  { nome: 'SOFIA',         visual: { menina: true, pele: '#f6d0b1', cabelo: '#7d3c98', estilo: 'longo', camisa: '#ecf0f1', calca: '#2874a6' } }
};

// Itens. tam = espaços ocupados na mochila (1 ou 2)
const ITENS = {
  osso:       { nome: 'PEDAÇO DE OSSO', tipo: 'arma',     dano: 4,  tam: 2, frase: 'Ainda está morno.' },
  regua:      { nome: 'RÉGUA DE FERRO', tipo: 'arma',     dano: 8,  tam: 2, frase: 'Trinta centímetros de respeito.' },
  hamburguer: { nome: 'HAMBÚRGUER',     tipo: 'cura',     cura: 20, tam: 1, frase: 'MEU LANCHE!' },
  maca:       { nome: 'MAÇÃ',           tipo: 'cura',     cura: 12, tam: 1, frase: 'Era para a professora.' },
  suco:       { nome: 'SUCO DE CAIXINHA', tipo: 'cura',   cura: 15, tam: 1, frase: 'Sabor indefinido.' },
  kit:        { nome: 'KIT MÉDICO',     tipo: 'cura',     cura: 60, tam: 2, frase: 'Com adesivo de dinossauro.' },
  chaveQuadra:{ nome: 'CHAVE DA QUADRA',tipo: 'chave',    tam: 1, frase: 'Cheira a bola velha.' },
  chaveRef:   { nome: 'CHAVE DO REFEITÓRIO', tipo: 'chave', tam: 1, frase: 'Engordurada.' },
  chaveEscada:{ nome: 'CHAVE DA ESCADA',tipo: 'chave',    tam: 1, frase: 'Leva ao 2º piso.' },
  fita:       { nome: 'FITA ADESIVA',   tipo: 'material', tam: 1, frase: 'Resolve quase tudo.' },
  foto:       { nome: 'FOTO ANTIGA',    tipo: 'estranho', tam: 1, frase: 'A mesma escola. Os mesmos bancos. 1987.' },
  fragmento:  { nome: 'FRAGMENTO DE SOMBRA', tipo: 'estranho', tam: 1, frase: 'Ele pulsa como um sinal.' },
  pagina:     { nome: 'PÁGINA ESTRANHA',tipo: 'material', tam: 1, frase: 'Escrita ao contrário.' },
  metal:      { nome: 'METAL ESCOLAR',  tipo: 'material', tam: 1, frase: 'Parte de um armário.' },
  borracha:   { nome: 'BORRACHA ESTRANHA', tipo: 'material', tam: 1, frase: 'Apaga sombras? Não.' }
};

/* Inimigos. ia: investida | golpe | tiro | pancada | ricochete
   fraqueza: rapido (toma +dano de golpes normais) | carregado (segure J) */
const INIMIGOS = {
  sombra:    { nome: 'SOMBRA ESCOLAR',    sprite: 'sombra',    hp: 38,  dano: 9,  vel: 34, ia: 'investida', fraqueza: 'rapido', drop: 'suco' },
  esqueleto: { nome: 'ESQUELETO DE AULA', sprite: 'esqueleto', hp: 96,  dano: 14, vel: 28, ia: 'golpe', drop: 'maca', escala: 1.4 },
  caderno:   { nome: 'CADERNO VIVO',      sprite: 'caderno',   hp: 48,  dano: 10,  vel: 30, ia: 'tiro', drop: 'pagina' },
  armario:   { nome: 'ARMÁRIO POSSUÍDO',  sprite: 'armario',   hp: 88,  dano: 17, vel: 16, ia: 'pancada', drop: 'metal', escala: 1.2 },
  bola:      { nome: 'BOLA MALDITA',      sprite: 'bola',      hp: 54,  dano: 11,  vel: 80, ia: 'ricochete', fraqueza: 'carregado', drop: 'borracha' },
  rapido:    { nome: 'DIABRETE DO LANCHE',sprite: 'diabrete',  hp: 32,  dano: 8,  vel: 62, ia: 'investida', drop: 'maca' },
  eletrico:  { nome: 'GOSMA ELÉTRICA',    sprite: 'gosma',     hp: 58,  dano: 12, vel: 26, ia: 'tiro', drop: 'suco' },
  goleiro:   { nome: 'GOLEIRO DA SOMBRA', sprite: 'goleiro',   hp: 320, dano: 16, vel: 30, ia: 'tiro', drop: 'chaveRef', escala: 2, chefe: true },
  zelador:   { nome: 'ZELADOR SEM ROSTO — GUARDIÃO', sprite: 'zelador', hp: 230, dano: 18, vel: 21, ia: 'onda', drop: 'kit', escala: 1.8 },
  enxame:    { nome: 'ENXAME DE PROVAS', sprite: 'enxame', hp: 58, dano: 10, vel: 52, ia: 'investida', drop: 'pagina', escala: 1.2 },
  sentinela: { nome: 'SENTINELA DE VIDRO', sprite: 'sentinela', hp: 145, dano: 15, vel: 20, ia: 'duplo', drop: 'metal', escala: 1.5 },
  eco:       { nome: 'ECO DO CORREDOR', sprite: 'eco', hp: 82, dano: 12, vel: 36, ia: 'onda', drop: 'fragmento', escala: 1.25 },
  relogio:   { nome: 'PONTEIRO VIVO', sprite: 'relogio', hp: 95, dano: 13, vel: 44, ia: 'ricochete', drop: 'suco', escala: 1.35 }
};

const SALVAR_CHAVE = 'sinalzero_save', TECLAS_CHAVE = 'sinalzero_teclas';
const TECLAS_PADRAO = { cima: 'KeyW', baixo: 'KeyS', esquerda: 'KeyA', direita: 'KeyD',
  interagir: 'KeyE', ataque: 'KeyJ', esquiva: 'KeyK', item: 'KeyL', mochila: 'KeyI', mapa: 'KeyM' };
const TOTAL_FRAGMENTOS = 6, TOTAL_RESGATES = 9;
