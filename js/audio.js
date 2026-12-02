/* Música e efeitos chiptune gerados na hora (sem arquivos de áudio). */
const Som = (() => {
  let ctx = null, timer = null, passo = 0, atual = '', ligado = true;
  // Cada trilha: notas em semitons (null = pausa), velocidade em ms
  const TRILHAS = {
    manha:      { ms: 220, onda: 'square',   notas: [0,4,7,4,9,7,4,null,2,5,9,5,7,4,0,null], baixo: [0,5,7,0] },
    exploracao: { ms: 300, onda: 'triangle', notas: [0,null,3,null,6,5,null,null,0,null,-2,null,1,null,null,null], baixo: [-5,-6] },
    combate:    { ms: 130, onda: 'square',   notas: [0,0,3,0,5,0,3,6,0,0,3,0,7,6,5,3], baixo: [-12,-12,-9,-7], batida: true },
    puzzle:     { ms: 260, onda: 'triangle', notas: [7,null,12,null,7,null,11,null], baixo: [0] },
    apagao:     { ms: 500, onda: 'sawtooth', notas: [-24,null,-25,null], baixo: [-29] },
    final:      { ms: 150, onda: 'square',   notas: [], baixo: [], batida: true },
    chefe:      { ms: 120, onda: 'sawtooth', notas: [0,3,6,3,0,3,7,6,1,4,7,4,1,4,8,7], baixo: [-12,-11], batida: true },
    fim:        { ms: 420, onda: 'triangle', notas: [0,4,7,null,9,7,4,null,2,4,0,null], baixo: [0,5] }
  };
  function iniciar() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); }
    if (ctx && ctx.state === 'suspended') ctx.resume();
  }
  function tom(freq, dur, onda = 'square', vol = 0.05, desliza = 0) {
    if (!ctx || !ligado) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = onda; o.frequency.setValueAtTime(freq, t);
    if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + desliza), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  const nota = s => 330 * Math.pow(2, s / 12);
  function musica(nome) {
    if (nome === atual) return;
    atual = nome; clearInterval(timer); passo = 0;
    const m = TRILHAS[nome]; if (!m) return;
    timer = setInterval(() => {
      if (m.notas.length) { const n = m.notas[passo % m.notas.length]; if (n !== null) tom(nota(n), m.ms / 900, m.onda, 0.025); }
      if (m.baixo.length && passo % 4 === 0) tom(nota(m.baixo[(passo / 4) % m.baixo.length] - 12), m.ms / 300, 'triangle', 0.07);
      if (m.batida && passo % 2 === 0) tom(90, 0.08, 'sawtooth', 0.06, -50);
      passo++;
    }, m.ms);
  }
  const FX = {
    passo: () => tom(120, 0.03, 'triangle', 0.02), texto: () => tom(520, 0.025, 'square', 0.015),
    ataque: () => tom(300, 0.1, 'square', 0.05, -200), acerto: () => tom(160, 0.12, 'sawtooth', 0.08, -90),
    dano: () => tom(110, 0.25, 'sawtooth', 0.1, -60), esquiva: () => tom(400, 0.12, 'triangle', 0.06, 400),
    item: () => [0, 4, 7, 12].forEach((n, i) => setTimeout(() => tom(nota(n + 12), 0.12), i * 70)),
    cura: () => [0, 7, 12].forEach((n, i) => setTimeout(() => tom(nota(n), 0.15, 'triangle', 0.08), i * 90)),
    sinal: () => { tom(880, 2.4, 'square', 0.05); tom(886, 2.4, 'square', 0.05); },
    grave: () => tom(60, 1.6, 'sawtooth', 0.12, -25), erro: () => tom(140, 0.2, 'square', 0.07),
    nota: n => tom(nota(n), 0.3, 'square', 0.07)
  };
  return { iniciar, musica, fx: (n, a) => FX[n] && FX[n](a), alternar: () => (ligado = !ligado), get ligado() { return ligado; } };
})();
