/* ===================================================================
   RETRATOS DE VISUAL NOVEL (estilo "Doki Doki"), desenhados em SVG.
   - Pessoas: cada uma tem um perfil em PERFIS (cabelo, roupa, cores).
   - Monstros: MONSTROS.<tipo> serve como "visual" nas falas
     (veja Historia.mon). Para usar PNG seu: imagem: 'img/x_{expressao}.png'
   =================================================================== */
const MONSTROS = {
  sombra:    { nome: 'SOMBRA ESCOLAR',      monstro: 'sombra', imagem: 'img/retratos/m_sombra.png' },
  presente:  { nome: 'CRIATURA',            monstro: 'sombra', imagem: 'img/retratos/m_presente.png' },
  esqueleto: { nome: 'ESQUELETO DE AULA',   monstro: 'esqueleto', imagem: 'img/retratos/m_esqueleto.png' },
  caderno:   { nome: 'CADERNO VIVO',        monstro: 'caderno', imagem: 'img/retratos/m_caderno.png' },
  armario:   { nome: 'ARMÁRIO POSSUÍDO',    monstro: 'armario', imagem: 'img/retratos/m_armario.png' },
  bola:      { nome: 'BOLA MALDITA',        monstro: 'bola', imagem: 'img/retratos/m_bola.png' },
  rapido:    { nome: 'DIABRETE DO LANCHE',  monstro: 'diabrete', imagem: 'img/retratos/m_rapido.png' },
  eletrico:  { nome: 'GOSMA ELÉTRICA',      monstro: 'gosma', imagem: 'img/retratos/m_eletrico.png' },
  goleiro:   { nome: 'GOLEIRO DA SOMBRA',   monstro: 'goleiro', imagem: 'img/retratos/m_goleiro.png' },
  diretor:   { nome: 'O DIRETOR',           monstro: 'diretor', imagem: 'img/retratos/m_diretor.png' },
  massa:     { nome: 'O DIRETOR',           monstro: 'massa', imagem: 'img/retratos/m_massa.png' },
  professor: { nome: 'PROFESSOR POSSUÍDO',  monstro: 'professor', imagem: 'img/retratos/m_professor.png' },
  biblio:    { nome: 'BIBLIOTECÁRIO',       monstro: 'fantasma', cor: '#c9cbe8', imagem: 'img/retratos/m_biblio.png' },
  criatura:  { nome: 'CRIATURA DA BIBLIOTECA', monstro: 'fantasma', cor: '#bfe3d2', imagem: 'img/retratos/m_criatura.png' }
};

const Retratos = (() => {
  const tom = (hex, f) => '#' + [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16);
    return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, '0');
  }).join('');
  const LINHA = '#3a2433';
  let n = 0;
  const P = (d, fill, w = 2.4) => `<path d="${d}" fill="${fill}" stroke="${LINHA}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const L = (d, cor = LINHA, w = 2.5) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${w}" stroke-linecap="round"/>`;
  const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

  /* ---------- Perfis (conforme as ilustrações de referência) ---------- */
  const PERFIS = {
    caio:   { estilo: 'curto', cab: '#6b3e26', pele: '#e8b68e', olhos: '#8a5a2b', roupa: 'gakuran', c1: '#2a3b8f' },
    theo:   { estilo: 'espetado', cab: '#1f1a24', pele: '#c98e63', olhos: '#c2701f', roupa: 'jaqueta', c1: '#e07a2f' },
    miguel: { estilo: 'curto', cab: '#b23a2a', pele: '#f2c9a8', olhos: '#2f8f5b', roupa: 'gakuran', c1: '#2f6b46', oculos: 1 },
    lara:   { estilo: 'rabo', cab: '#3a1f16', pele: '#8d5a3b', olhos: '#8c3b2a', roupa: 'marinheiro', c1: '#b3202a', c2: '#2a1218', laco: '#d23b44', fita: '#c0392b', menina: 1 },
    nina:   { estilo: 'ondas', cab: '#d4552b', pele: '#f2c9a8', olhos: '#7b4fc9', roupa: 'blusa', c1: '#4b2a6e', laco: '#7b3fa8', menina: 1 },
    rafa:   { estilo: 'espetado', cab: '#6b3e26', pele: '#d9a273', olhos: '#b9861f', roupa: 'gakuran', c1: '#d9b32a' },
    bia:    { estilo: 'rabolado', cab: '#f1d058', pele: '#f6d0b1', olhos: '#5f9bb0', roupa: 'jumper', c1: '#4a8fc0', laco: '#3b5b8f', menina: 1 },
    pedro:  { estilo: 'curto', cab: '#17120f', pele: '#8d5a3b', olhos: '#3a2a22', roupa: 'gakuran', c1: '#1d1b30' },
    julia:  { estilo: 'liso', cab: '#4a2a1e', pele: '#d9a273', olhos: '#5f8f8f', roupa: 'marinheiro', c1: '#e8d8b8', c2: '#2a2a3a', laco: '#222230', menina: 1 },
    lucas:  { estilo: 'espetado', cab: '#c0392b', pele: '#e3a77f', olhos: '#6a4a3a', roupa: 'gakuran', c1: '#2f6b46' },
    tiago:  { estilo: 'curto', cab: '#1b1b22', pele: '#c98e63', olhos: '#3a2a22', roupa: 'camisa', c1: '#eceaf0' },
    davi:   { estilo: 'longoM', cab: '#2a1f35', pele: '#f0cdb0', olhos: '#5a4a7a', roupa: 'gakuran', c1: '#1d1b30' },
    marta:  { estilo: 'coque', cab: '#ebebf2', pele: '#e0ac85', olhos: '#6a7f9a', roupa: 'cardigan', c1: '#9a5a9e', oculos: 1, adulto: 1, idoso: 1, menina: 1 },
    prof:   { estilo: 'coque', cab: '#5a5566', pele: '#f0c9a8', olhos: '#5a6a7a', roupa: 'blazer', c1: '#2a2630', oculos: 1, adulto: 1, menina: 1 },
    nunes:  { estilo: 'grisalho', cab: '#b8b8c0', pele: '#c98e63', olhos: '#4a3a2a', roupa: 'terno', c1: '#6b4a2e', oculos: 1, adulto: 1 },
    sofia:  { estilo: 'ondas', cab: '#7a3aa8', pele: '#f6d0b1', olhos: '#8a6ac8', roupa: 'blusa', c1: '#2d1a45', laco: '#8a4ac8', menina: 1 }
  };
  // descobre quem é o "visual" comparando com os objetos de dados.js
  function perfil(v) {
    for (const t of [PERSONAGENS, NPCS]) for (const k in t) if (t[k].visual === v && PERFIS[k]) return PERFIS[k];
    return { estilo: v.estilo, cab: v.cabelo, pele: v.pele, olhos: v.olhos || '#6a4a8c', roupa: v.menina ? 'marinheiro' : 'gakuran', c1: v.camisa, c2: '#2a1a30', laco: '#c0334d', oculos: v.oculos, adulto: v.adulto, menina: v.menina };
  }

  /* ---------- cabelo ---------- */
  const FRANJAS = {
    longo: 'M150 40C98 40 74 78 80 150L82 215L96 232L98 150L108 122Q112 140 102 156Q130 134 134 100Q138 128 128 146Q160 128 162 96Q168 128 196 148Q190 132 190 118Q198 134 204 150L204 232L218 215L220 150C226 78 202 40 150 40Z',
    rabo: 'M150 42C100 42 76 76 82 150L92 190L96 130Q112 128 122 100Q122 122 110 140Q150 128 172 92Q176 120 204 136L206 190L218 150C224 76 200 42 150 42Z',
    curto: 'M150 42C100 42 76 78 82 140L88 160L96 118L106 140L118 106Q122 124 118 134Q140 120 146 98L152 128Q164 112 166 96Q176 122 192 134L192 112L204 128L212 160L218 140C224 78 200 42 150 42Z',
    espetado: 'M150 44L128 22L124 48L92 34L98 62L68 70L86 90L70 124L88 128L88 158L100 120L112 138L120 102L134 130L146 96L160 128L170 100L190 136L194 108L212 156L214 122L232 118L214 90L232 66L204 62L208 32L176 48L170 20Z',
    coque: 'M150 44C100 44 78 76 84 140L90 175L96 120Q130 112 156 74Q170 108 204 120L210 175L216 140C222 76 200 44 150 44Z'
  };
  const MAPAFR = { ondas: 'longo', liso: 'longo', longoM: 'longo', rabolado: 'rabo', grisalho: 'curto' };
  const LONGOS = ['longo', 'ondas', 'liso', 'longoM', 'rabolado'];

  function cabeloAtras(p, esc, cab) {
    const e = p.estilo;
    if (e === 'ondas') return P('M150 40C66 40 56 130 62 200C66 270 40 320 62 400Q80 430 100 390Q120 420 150 380Q180 420 200 390Q220 430 238 400C260 320 234 270 238 200C244 130 234 40 150 40Z', esc);
    if (e === 'liso' || e === 'longoM') return P('M150 40C70 40 62 120 66 190C68 270 52 340 66 400L128 372L172 372L234 400C248 340 232 270 234 190C238 120 230 40 150 40Z', esc);
    if (e === 'rabolado') return P('M150 40C72 40 64 120 68 200C70 280 56 350 70 420L130 380L170 380L222 400C240 340 232 270 232 200C236 120 228 40 150 40Z', esc) + P('M92 70C40 86 30 190 44 260C50 330 36 380 50 430C70 400 80 330 76 260C72 190 90 150 100 110Z', cab);
    if (e === 'rabo') return P('M205 78C292 74 272 190 276 250C280 300 258 340 236 360C250 296 216 262 218 200Z', cab) + P('M150 42C82 42 76 110 82 200L218 200C224 110 218 42 150 42Z', esc);
    if (e === 'coque') return P(`M150 ${p.idoso ? 0 : 6}C112 ${p.idoso ? 0 : 6} 108 56 150 58C192 56 188 ${p.idoso ? 0 : 6} 150 ${p.idoso ? 0 : 6}Z`, cab) + P('M150 42C82 42 76 110 86 190L214 190C224 110 218 42 150 42Z', esc);
    return P('M150 40C80 40 72 110 84 188L104 200L196 200L216 188C228 110 220 40 150 40Z', esc);
  }
  const lateraisFrente = (p, cab) => (LONGOS.includes(p.estilo) && p.estilo !== 'longoM') ?
    P('M92 150C70 220 74 300 88 372C102 330 108 260 106 190Z', cab) + P('M208 150C230 220 226 300 212 372C198 330 192 260 194 190Z', cab) : '';

  /* ---------- roupas ---------- */
  const laco = (x, y, c, s = 1) => P(`M${x} ${y}L${x - 40 * s} ${y - 22 * s}L${x - 44 * s} ${y + 22 * s}Z`, c) + P(`M${x} ${y}L${x + 40 * s} ${y - 22 * s}L${x + 44 * s} ${y + 22 * s}Z`, c) + E(x, y, 8 * s, 9 * s, tom(c, -0.2), `stroke="${LINHA}" stroke-width="2"`);
  const BASE = c => P('M122 242C84 252 50 266 38 320L22 450L278 450L262 320C250 266 216 252 178 242Z', c);
  const ROUPAS = {
    marinheiro: p => BASE(p.c1) + P('M114 246L150 336L186 246L218 262L150 380L82 262Z', p.c2 || '#2a1a30') + L('M100 264L150 354L200 264', '#fff', 3) + laco(150, 334, p.laco || '#c0334d'),
    gakuran: p => BASE(p.c1) + P('M118 246C130 266 170 266 182 246L184 222H116Z', p.c1) + P('M132 262L150 334L168 262Z', '#f4f1e8') + L('M150 334V450', tom(p.c1, -0.4)) +
      [356, 392, 428].map(y => E(150, y, 6, 6, '#ffd93d', `stroke="${LINHA}" stroke-width="1.8"`)).join('') + E(150, 322, 5, 5, '#ffd93d', `stroke="${LINHA}" stroke-width="1.8"`),
    jaqueta: p => BASE(p.c1) + P('M112 240C118 276 182 276 188 240L206 262L150 300L94 262Z', tom(p.c1, -0.25)) + P('M134 262L150 330L166 262Z', '#f4f1e8') + L('M150 300V450', tom(p.c1, -0.45), 3) + L('M120 280Q150 296 180 280', tom(p.c1, 0.4), 2.5),
    jumper: p => P('M70 296C36 316 34 392 56 412L108 400L116 290Z', '#fbf8ff') + P('M230 296C264 316 266 392 244 412L192 400L184 290Z', '#fbf8ff') + P('M98 258C112 292 188 292 202 258L226 450H74Z', p.c1) +
      P('M114 246Q150 300 186 246Q150 262 114 246Z', '#fff') + laco(150, 288, p.laco, 0.7) + L('M120 340V450M150 340V450M180 340V450', tom(p.c1, -0.25), 1.5),
    blusa: p => BASE(p.c1) + P('M62 292C26 312 28 392 52 410L104 396L112 290Z', tom(p.c1, 0.08)) + P('M238 292C274 312 272 392 248 410L196 396L188 290Z', tom(p.c1, 0.08)) + laco(150, 292, p.laco, 1.15),
    cardigan: p => BASE(p.c1) + P('M122 246L150 340L178 246L196 262L150 420L104 262Z', '#fbf8ff') + P('M122 246L150 280L136 296Z', '#fff') + P('M178 246L150 280L164 296Z', '#fff') + E(150, 330, 8, 8, '#d9a23a', `stroke="${LINHA}" stroke-width="2"`) + L('M104 262L124 450M196 262L176 450', tom(p.c1, -0.3), 2),
    blazer: p => BASE(p.c1) + P('M120 206V252Q150 272 180 252V206Z', '#f1e6d2') + P('M120 244L150 380L96 300L110 262Z', tom(p.c1, 0.12)) + P('M180 244L150 380L204 300L190 262Z', tom(p.c1, 0.12)) + E(206, 330, 4, 4, '#d9a23a'),
    terno: p => BASE(p.c1) + P('M124 244L150 340L176 244Z', '#eaf0fb') + P('M124 244L150 270L138 292L112 262Z', tom(p.c1, 0.12)) + P('M176 244L150 270L162 292L188 262Z', tom(p.c1, 0.12)) + P('M144 272H156L160 300L150 372L140 300Z', '#7a1f3a'),
    camisa: p => BASE(p.c1) + P('M122 244L150 290L178 244L190 252L150 312L110 252Z', '#fff') + L('M150 312V450', '#c8c4d4', 2) + L('M62 330Q56 390 64 440M238 330Q244 390 236 440', '#c8c4d4', 2)
  };

  function svg(v, expr = 'normal') {
    const p = perfil(v), id = 'r' + (n++), cab = p.cab, esc = tom(cab, -0.28), luz = tom(cab, 0.35);
    const pele = p.pele, sombra = tom(pele, -0.16), iris = p.olhos;
    const adu = p.adulto, boy = !p.menina;
    const pescoco = P('M128 205L128 256L150 276L172 256L172 205Z', pele) + `<path d="M129 224Q150 248 171 224L171 207L129 207Z" fill="${sombra}"/>`;
    const rosto = P('M90 128C82 116 72 122 76 140C78 156 88 164 96 160Z', pele) + P('M210 128C218 116 228 122 224 140C222 156 212 164 204 160Z', pele) +
      P('M88 104C88 62 212 62 212 104C214 136 206 164 190 186C176 204 162 220 150 222C138 220 124 204 110 186C94 164 86 136 88 104Z', pele);

    // olhos grandes e brilhantes
    const k = adu ? 0.85 : boy ? 0.92 : 1, ry = 23 * k + (expr === 'susto' ? 3 : 0), irx = (expr === 'susto' ? 9 : 14) * (boy ? 0.95 : 1);
    const olho = (cx, s) => {
      if (expr === 'feliz') return L(`M${cx - 18} 150Q${cx} 126 ${cx + 18} 150`, LINHA, 4.8);
      return E(cx, 146, 18, ry, '#fff', `stroke="${LINHA}" stroke-width="1.5"`) +
        E(cx, 149, irx, ry - 2, `url(#${id})`, `stroke="${tom(iris, -0.55)}" stroke-width="1.6"`) +
        E(cx, 151, irx / 2.2, ry / 2.6, '#1d1026') +
        E(cx - 5 * s, 146 - ry / 2.4, irx / 2.5, irx / 2.5, '#fff') + E(cx + 6 * s, 155 + ry / 4, 3, 3, '#fff', 'opacity=".9"') +
        L(`M${cx - 20} ${150 - ry * .8}Q${cx} ${140 - ry * 1.05} ${cx + 20} ${150 - ry * .8}`, LINHA, boy ? 4.6 : 6) +
        (boy ? '' : L(`M${cx + 18 * s} ${148 - ry * .8}l${7 * s} -4`, LINHA, 3)) + (expr === 'triste' ? L(`M${cx + 6 * s} ${170 + ry / 3}q-2 8 2 12`, '#8fd3ff', 3) : '');
    };
    const sy = expr === 'susto' ? 104 : 112;
    const sobr = expr === 'triste' ? L(`M102 ${sy + 8}Q116 ${sy + 2} 134 ${sy - 7}`, esc, 3.5) + L(`M198 ${sy + 8}Q184 ${sy + 2} 166 ${sy - 7}`, esc, 3.5)
      : L(`M102 ${sy + (boy ? 2 : 0)}Q118 ${sy - 8} 134 ${sy - (boy ? 4 : 1)}`, esc, boy ? 4.2 : 3.2) + L(`M198 ${sy + (boy ? 2 : 0)}Q182 ${sy - 8} 166 ${sy - (boy ? 4 : 1)}`, esc, boy ? 4.2 : 3.2);
    const boca = expr === 'feliz' ? P('M136 192Q150 196 164 192Q160 212 150 212Q140 212 136 192Z', '#b04058', 2)
      : expr === 'susto' ? P('M150 190C142 190 141 206 150 206C159 206 158 190 150 190Z', '#7a2438', 2)
      : expr === 'triste' ? L('M140 203Q150 194 160 203', '#8a3b4b', 2.5) : L('M140 196Q150 202 160 196', '#8a3b4b', 2.5);
    const detalhes = L('M149 172l3 5l-4 1', tom(pele, -0.4), 1.6) + E(106, 178, 13, 7, '#ff6f7d', 'opacity=".32"') + E(194, 178, 13, 7, '#ff6f7d', 'opacity=".32"') +
      (p.idoso ? L('M104 196q8 6 14 0M196 196q-8 6 -14 0M112 100q14 -6 28 0M160 100q14 -6 28 0', tom(pele, -0.35), 1.6) : '');
    const oculos = p.oculos ? `<g fill="#bfe3ff33" stroke="#2b2b3d" stroke-width="3"><rect x="92" y="124" width="50" height="42" rx="13"/><rect x="158" y="124" width="50" height="42" rx="13"/></g>` + L('M142 138Q150 133 158 138', '#2b2b3d', 3) : '';

    const fr = FRANJAS[MAPAFR[p.estilo] || p.estilo] || FRANJAS.curto;
    const franja = P(fr, cab) + L('M106 76Q140 50 194 74', luz, 6) + L('M120 64l-8 28M150 58l-3 30M182 66l7 26', esc, 1.6) +
      (p.estilo === 'rabo' ? P('M202 72l26 -6l3 22l-25 4Z', p.fita || '#e0485a') : '') +
      (p.estilo === 'rabolado' ? P('M92 64l-24 8l4 20l22 -8Z', '#e0485a') : '');

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${tom(iris, -0.5)}"/><stop offset=".5" stop-color="${iris}"/><stop offset="1" stop-color="${tom(iris, 0.6)}"/></linearGradient></defs>` +
      cabeloAtras(p, esc, cab) + pescoco + (ROUPAS[p.roupa] || ROUPAS.gakuran)(p) + lateraisFrente(p, cab) + rosto + olho(118, -1) + olho(182, 1) + detalhes + boca + franja + `<g opacity=".85">${sobr}</g>` + oculos + '</svg>';
  }

  /* ---------- Monstros ---------- */
  const dentes = (cx, cy, rx, ry, q, c = '#f4efe0') => Array.from({ length: q }, (_, i) => {
    const a = i / q * Math.PI * 2, b = (i + 1) / q * Math.PI * 2, m = (a + b) / 2;
    return P(`M${cx + Math.cos(a) * rx} ${cy + Math.sin(a) * ry}L${cx + Math.cos(m) * rx * .62} ${cy + Math.sin(m) * ry * .62}L${cx + Math.cos(b) * rx} ${cy + Math.sin(b) * ry}Z`, c, 1.6);
  }).join('');
  const MON = {
    esqueleto: () => P('M30 450C30 350 70 296 150 286C230 296 270 350 270 450Z', '#5a4f58') + P('M104 318H196V430H104Z', '#d8cfb8') + L('M104 342H196M104 366H196M104 390H196M150 318V430', LINHA, 3) + P('M134 224H166V322H134Z', '#d8cfb8') + L('M134 246H166M134 268H166M134 290H166', LINHA, 2.5) +
      P('M92 118C92 50 208 50 208 118C208 158 192 182 180 192V228H120V192C108 182 92 158 92 118Z', '#ebe2cb') + E(120, 122, 19, 25, '#1b1424') + E(180, 122, 19, 25, '#1b1424') + E(122, 120, 4, 4, '#fff') + E(182, 120, 4, 4, '#fff') +
      P('M143 162L150 148L157 162Z', '#1b1424') + L('M128 206V228M140 206V228M150 206V228M160 206V228M172 206V228', LINHA, 3) + L('M120 206H180', LINHA, 3),
    sombra: () => P('M24 450C24 300 66 150 150 90C234 150 276 300 276 450Z', '#3b2a6b') + P('M60 450C62 330 96 220 150 180C204 220 238 330 240 450Z', '#2a1d4d') +
      P('M96 150C96 90 204 90 204 150C204 200 176 230 150 232C124 230 96 200 96 150Z', '#0d0918') + P('M112 140L140 152L114 158Z', '#fff', 1.5) + P('M188 140L160 152L186 158Z', '#fff', 1.5) +
      L('M40 300Q20 340 44 400M262 290Q286 340 258 410M110 90Q96 60 120 40', '#7b5cc4', 3),
    caderno: () => P('M50 90H250V400H50Z', '#2f6fb3') + P('M62 100H244V392H62Z', '#f4f1e8') + [130, 170, 210, 250, 290, 330, 370].map(y => L(`M80 ${y}H230`, '#b8c7e0', 2)).join('') +
      [110, 150, 190, 230, 270, 310, 350].map(y => E(56, y, 7, 7, '#c8c8d8', `stroke="${LINHA}" stroke-width="2"`)).join('') +
      L('M240 150Q290 170 270 230M64 300Q10 330 36 390M150 400Q140 440 170 450', '#4a2a6e', 7) +
      E(150, 240, 64, 64, '#fff', `stroke="${LINHA}" stroke-width="3"`) + E(150, 240, 34, 38, '#b3202a', `stroke="${LINHA}" stroke-width="2.5"`) + E(150, 240, 10, 24, '#1b0f14') + E(138, 224, 8, 8, '#fff') +
      L('M96 210Q110 220 106 240M204 280Q190 270 196 252M120 292Q132 284 130 270', '#d84a58', 2),
    armario: () => P('M64 440V150H236V440Z', '#5b5078') + P('M72 160H228V430H72Z', '#6a5f8e') + L('M150 160V430', LINHA, 3.5) + [190, 250, 310, 370].map(y => L(`M92 ${y}H132M168 ${y}H208`, '#4a3f68', 5)).join('') +
      P('M80 150L52 70L112 120Z', '#a9a3c0') + P('M220 150L248 70L188 120Z', '#a9a3c0') + P('M90 110H210L200 170H100Z', '#4a3f68') + P('M108 134L136 142L108 150Z', '#ff4b5c', 1.5) + P('M192 134L164 142L192 150Z', '#ff4b5c', 1.5) +
      E(136, 270, 5, 14, '#d8d3e8', `stroke="${LINHA}" stroke-width="2"`) + E(164, 270, 5, 14, '#d8d3e8', `stroke="${LINHA}" stroke-width="2"`),
    bola: () => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return P(`M${150 + Math.cos(a - .18) * 96} ${240 + Math.sin(a - .18) * 96}L${150 + Math.cos(a) * 134} ${240 + Math.sin(a) * 134}L${150 + Math.cos(a + .18) * 96} ${240 + Math.sin(a + .18) * 96}Z`, '#8a4fd0'); }).join('') +
      E(150, 240, 100, 100, '#7b2cbf', `stroke="${LINHA}" stroke-width="3"`) + E(150, 240, 66, 60, '#f6efdc', `stroke="${LINHA}" stroke-width="3"`) + E(150, 240, 34, 34, '#a0242c', `stroke="${LINHA}" stroke-width="2.5"`) + E(150, 240, 9, 26, '#1b0f14') + E(138, 226, 8, 8, '#fff'),
    diabrete: () => P('M92 150L8 112L84 96Z', '#8cae52') + P('M208 150L292 112L216 96Z', '#8cae52') + P('M30 450C34 340 80 290 150 284C220 290 266 340 270 450Z', '#6b5a3a') + P('M116 206H184V296H116Z', '#7a9a48') +
      P('M84 124C84 62 216 62 216 124C216 176 190 218 150 222C110 218 84 176 84 124Z', '#8cae52') + P('M102 120L142 140L104 146Z', '#fff', 1.6) + P('M198 120L158 140L196 146Z', '#fff', 1.6) +
      E(124, 136, 7, 6, '#d92a3a') + E(176, 136, 7, 6, '#d92a3a') + L('M98 106L142 120M202 106L158 120', LINHA, 5) + L('M144 160l6 12l6 -12', LINHA, 2.5) +
      P('M118 186Q150 200 182 186Q176 214 150 214Q124 214 118 186Z', '#5a1f2a', 2) + P('M128 190L134 204L140 192Z', '#fff', 1.4) + P('M172 190L166 204L160 192Z', '#fff', 1.4),
    gosma: () => P('M30 450C20 330 60 200 150 190C240 200 280 330 270 450Z', '#4a56c8') + E(110, 260, 30, 40, '#fff', 'opacity=".2"') + E(224, 330, 14, 18, '#fff', 'opacity=".18"') +
      P('M80 250L130 272L84 288Z', '#10112a', 2) + P('M220 250L170 272L216 288Z', '#10112a', 2) + P('M118 330Q150 308 182 330Q150 322 118 330Z', '#10112a', 2) + L('M62 210Q76 190 100 200', '#fff', 4) + L('M230 160l-18 -26M246 176l-22 -14M214 150l-4 -26', '#ffe66d', 5),
    goleiro: () => P('M40 450C46 340 90 290 150 284C210 290 254 340 260 450Z', '#2c2a3e') + E(46, 380, 40, 44, '#f4f1e8', `stroke="${LINHA}" stroke-width="3"`) + E(254, 380, 40, 44, '#f4f1e8', `stroke="${LINHA}" stroke-width="3"`) +
      P('M76 200C76 80 224 80 224 200C224 270 190 300 150 300C110 300 76 270 76 200Z', '#5a8f3a') + E(150, 218, 58, 52, '#2a0f1a') + dentes(150, 218, 58, 52, 14) + E(150, 232, 22, 20, '#c0392b') +
      E(116, 150, 12, 14, '#f4f1e8', `stroke="${LINHA}" stroke-width="2"`) + E(184, 150, 12, 14, '#f4f1e8', `stroke="${LINHA}" stroke-width="2"`) + E(118, 152, 5, 7, '#1b1424') + E(182, 152, 5, 7, '#1b1424'),
    diretor: () => P('M16 450C20 330 70 270 150 260C230 270 280 330 284 450Z', '#7a1f2a') + P('M60 450C70 350 100 300 150 292C200 300 230 350 240 450Z', '#a8402c') +
      P('M30 300L70 250L110 280L90 330Z', '#d9a82a') + P('M270 300L230 250L190 280L210 330Z', '#d9a82a') + P('M44 270L30 220L66 250Z', '#d9a82a') + P('M256 270L270 220L234 250Z', '#d9a82a') +
      P('M100 220C100 150 200 150 200 220C200 262 176 286 150 286C124 286 100 262 100 220Z', '#0d0918') + P('M118 206L140 214L120 220Z', '#fff', 1.4) + P('M182 206L160 214L180 220Z', '#fff', 1.4) +
      P('M90 170L96 90L122 140L150 70L178 140L204 90L210 170Z', '#e3b52e') + E(150, 140, 7, 9, '#b14ad8', `stroke="${LINHA}" stroke-width="2"`) + P('M150 300L134 330L150 366L166 330Z', '#e3b52e') + E(150, 330, 7, 10, '#b14ad8', `stroke="${LINHA}" stroke-width="2"`),
    massa: () => P('M90 450C80 340 76 250 96 170H204C224 250 220 340 210 450Z', '#b04a6a') + [250, 330, 410].map(y => L(`M84 ${y}Q150 ${y + 24} 216 ${y}`, '#7a2a46', 6)).join('') +
      [[96, 280, '#d9b32a'], [204, 340, '#8a6ac8'], [100, 400, '#8a9a2a']].map(([x, y, c]) => E(x, y, 14, 14, c, `stroke="${LINHA}" stroke-width="2.5"`) + E(x, y, 4, 7, '#1b1424')).join('') +
      E(150, 130, 112, 104, '#c2587a', `stroke="${LINHA}" stroke-width="3"`) + E(150, 130, 86, 78, '#1d0a14') + dentes(150, 130, 86, 78, 16) + E(150, 136, 44, 38, '#2a0f1a') +
      L('M60 70Q30 40 52 20M240 70Q270 40 248 20', '#8a2a4a', 7),
    fantasma: v => P('M40 450C30 340 50 250 70 190C70 90 230 90 230 190C250 250 270 340 260 450Q235 420 210 450Q180 420 150 450Q120 420 90 450Q65 420 40 450Z', v.cor || '#c9cbe8') +
      E(150, 170, 70, 78, tom(v.cor || '#c9cbe8', .35), 'opacity=".6"') + P('M100 130L134 152L98 164Z', '#1b1424', 2) + P('M200 130L166 152L202 164Z', '#1b1424', 2) + P('M138 188H162L158 206H142Z', '#1b1424', 2) +
      P('M112 226Q150 250 188 226Q180 262 150 264Q120 262 112 226Z', '#1b1424', 2) + L('M126 238V252M138 244V258M150 246V260M162 244V258M174 238V252', '#e8e8f4', 3) +
      L('M70 300Q30 330 50 380M230 300Q270 330 250 380', '#fff', 5),
    professor: v => MON.sombra() + `<g fill="#bfe3ff44" stroke="#e8e8f4" stroke-width="3"><circle cx="124" cy="148" r="22"/><circle cx="176" cy="148" r="22"/></g>` + L('M146 148H154', '#e8e8f4', 3) +
      P('M138 232H162L170 262L150 300L130 262Z', '#a0242c') + L('M70 330H110', '#f4f1e8', 5)
  };

  function monstroSvg(v) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450">` + (MON[v.monstro] || MON.sombra)(v) + '</svg>';
  }

  // acha a chave (caio, julia, prof...) de um "visual" de dados.js
  function chaveDe(v) {
    for (const t of [PERSONAGENS, NPCS]) for (const k in t) if (t[k].visual === v) return k;
    return null;
  }
  /* Retrato = PNG recortado das ilustrações (img/retratos/<chave>.png).
     Para trocar um retrato, basta substituir o arquivo (600x900, fundo transparente). */
  function criar(v, expr) {
    const img = new Image(), k = chaveDe(v);
    const svgUrl = () => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(v.monstro ? monstroSvg(v) : svg(v, expr));
    const png = v.imagem ? v.imagem.replace('{expressao}', expr) : (k ? 'img/retratos/' + k + '.png' : null);
    img.dataset.expr = expr;
    if (png) { img.onerror = () => { img.onerror = null; img.src = svgUrl(); }; img.src = png; }
    else img.src = svgUrl();
    return img;
  }
  return { svg, monstroSvg, criar };
})();
