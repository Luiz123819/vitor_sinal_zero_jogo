/* ===================================================================
   HISTÓRIA — cenas, diálogos, resgates, objetos do mapa e finais.
   Quer mudar uma fala? É aqui. Coordenadas são em blocos do mapa.
   =================================================================== */
const Historia = (() => {
  const E = () => Jogo.estado;
  const eu = (t, expressao) => UI.falar(Jogo.pers().nome, t, { visual: Jogo.pers().visual, expressao });
  const diz = (q, t, expressao) => UI.falar(NPCS[q].nome, t, { visual: NPCS[q].visual, expressao, lado: 'dir' });
  const voz = (nome, t) => UI.falar(nome, t);
  // Fala de monstro com retrato de visual novel (MONSTROS fica em retratos.js)
  const mon = (q, t, expressao, nome) => UI.falar(nome || MONSTROS[q].nome, t, { visual: MONSTROS[q], expressao, lado: 'dir' });
  const meuNome = () => { const n = Jogo.pers().nome; return n[0] + n.slice(1).toLowerCase() + '.'; };

  /* ---------- Conversas com monstros (roteiro V2) ----------
     Cada tipo tem uma lista: a 1ª criatura daquele tipo usa a 1ª cena,
     a 2ª usa a 2ª, e assim por diante. Cada criatura fala só uma vez. */
  const FALAS = {
    sombra: [
      async () => {
        await mon('sombra', 'Nome.'); await eu('O quê?'); await mon('sombra', 'Nome.');
        const c = await UI.escolher(['Dizer o próprio nome', 'Ficar em silêncio']);
        await eu(c === 0 ? meuNome() : '...', c === 0 ? 'normal' : 'triste');
        await mon('sombra', 'Ausente.'); await eu('Ele acabou de me dar falta?', 'susto');
        await voz('', 'Os monstros não gritam. Eles repetem regras da escola, tortas.');
      },
      async () => {
        await mon('sombra', 'Você está perdido.'); await eu('Estou procurando meus amigos.');
        await mon('sombra', 'Eles também estavam procurando.'); await eu('Onde estão?'); await Jogo.esperar(700);
        await mon('sombra', 'Na chamada.');
      }
    ],
    esqueleto: [
      async () => {
        await mon('esqueleto', 'Atrasado.'); await eu('O quê?'); await mon('esqueleto', 'A aula começou.');
        await eu('Que aula?'); await Jogo.esperar(600); await mon('esqueleto', 'A última.');
      },
      async () => {
        await mon('esqueleto', 'Posso entregar depois?'); await eu('Entregar o quê?'); await mon('esqueleto', 'Meu nome.', 'triste');
      }
    ],
    caderno: [
      async () => {
        await mon('caderno', 'Você não fez a lição.'); await eu('Eu nem sei qual lição.'); await mon('caderno', 'Não importa.');
        await eu('Isso não é justo.'); await mon('caderno', 'A escola também não.');
      },
      async () => {
        await mon('criatura', 'Você gosta de histórias?'); await eu('Algumas.'); await mon('criatura', 'Eu também.', 'feliz');
        await eu('Qual é a sua?'); await Jogo.esperar(600); await mon('criatura', 'A que ninguém terminou de escrever.', 'triste');
      }
    ],
    armario: [
      async () => {
        await mon('professor', 'Sentem-se.'); await eu('Não tem cadeira.'); await mon('professor', 'Então aprendam em pé.');
        await eu('Aprender o quê?'); await mon('professor', 'Como não repetir o mesmo erro.');
      }
    ],
    rapido: [
      async () => {
        await mon('rapido', 'Refeitório fecha às dez.', 'normal', 'CRIATURA'); await eu('Agora são que horas?');
        await mon('rapido', 'Não importa.', 'normal', 'CRIATURA'); await eu('Você pode deixar a gente sair?');
        await mon('rapido', 'Ninguém pediu autorização.', 'normal', 'CRIATURA');
      }
    ],
    goleiro: [
      async () => {
        await mon('goleiro', 'Time incompleto.'); await eu('Eu só quero passar.'); await mon('goleiro', 'Falta um jogador.');
        await eu('Quem?'); await mon('goleiro', 'Sempre falta.');
      }
    ]
  };
  function aoVer(i) {
    const e = E(); e.falou = e.falou || {};
    const lista = FALAS[i.tipo], k = e.falou['#' + i.tipo] || 0;
    if (!lista || e.falou[i.id] || k >= lista.length) return;
    e.falou[i.id] = true; e.falou['#' + i.tipo] = k + 1;
    Jogo.cena(() => lista[k]());
  }

  function salvou(id) { if (!E().resgates.includes(id)) { E().resgates.push(id); UI.aviso(`RESGATADO: ${NPCS[id].nome} (${E().resgates.length}/${TOTAL_RESGATES})`, 3000); Som.fx('item'); } }
  const tem = id => E().resgates.includes(id);

  /* ---------- Prólogo ---------- */
  async function prologo() {
    const p = E().pers;
    Som.musica('manha');
    Jogo.fundo('portao');
    await UI.narrar('Era só mais um dia.', { fundo: '#0007' });
    await UI.narrar('Era só mais um dia.', { fundo: '#0007', falha: true });
    await eu({ theo: 'Hoje vai ser um dia normal. Né? NÉ?', miguel: 'Hoje vai ser um dia normal. Acho que sim.', nina: 'Hoje vai ser um dia normal... tem algo no ar.', lara: 'Hoje vai ser um dia normal. Vamos logo.' }[p] || 'Hoje vai ser um dia normal.');
    Jogo.fundo('corredor');
    await diz('rafa', 'Você viu a hora?');
    await eu('Vi.');
    await diz('rafa', 'E mesmo assim veio andando?');
    await eu('Sim.');
    await diz('rafa', 'Coragem.', 'feliz');
    await eu({ theo: 'Preguiça. Tô poupando energia pro apocalipse.', miguel: 'Preguiça. E a lâmpada da entrada estava piscando, sabia?', nina: 'Preguiça. ...Mas a escola está estranha hoje.', lara: 'Preguiça. E eu odeio chegar cedo.' }[p] || 'Preguiça.');
    await diz('rafa', 'Hahaha! Essa foi boa.', 'feliz');
    await voz('', 'Na parede, o relógio marca 09:47. Ele pula para 09:48 com um pequeno estalo.');
    await diz('rafa', 'Enfim. Recreio. Depois a gente vê o que tem pra fazer.');
    const c = await UI.escolher(['"Você estudou pra prova?"', '"Vamos comer."', '"Quero explorar a escola."']);
    if (c === 0) { E().empatia++; await diz('rafa', 'PROVA?! Que prova? Olha, um pombo! Vamos mudar de assunto.', 'susto'); }
    else if (c === 1) await diz('rafa', 'FINALMENTE alguém falando a minha língua!', 'feliz');
    else { E().curiosidade++; await diz('rafa', 'Explorar? A gente estuda aqui há anos... tá, eu vou junto.'); await diz('rafa', 'Dizem que tem uma sala no 2º piso que não está na planta.'); }
    Jogo.fundo('patio'); Som.musica('manha');
    await voz('', 'O pátio está cheio. Um professor passa com papéis, uma bola bate na parede, alguém esquece um hambúrguer na mesa.');
    await diz('bia', 'Vocês viram meu estojo? Deixei em cima da mesa agora mesmo.');
    await diz('pedro', 'Se a prova de matemática for hoje, eu finjo um desmaio.', 'triste');
    await diz('julia', 'O relógio do corredor está atrasado. Ou o nosso está adiantado?');
    await voz('ALUNO', 'Você já ouviu falar da sala que fica atrás da diretoria?');
    await eu('Que sala?');
    await voz('ALUNO', 'Exatamente.');
    await voz('', 'Ele vai embora. Parece uma piada. Parece.');
    Som.musica(null); Som.fx('sinal');
    await voz('', 'TRIIIIIIIIIIIIIIIIIIIIM... O sinal toca. E continua tocando. As conversas param.');
    for (let i = 0; i < 3; i++) { Jogo.fundo(null); await Jogo.esperar(140); Jogo.fundo('patio'); await Jogo.esperar(220); }
    Jogo.fundo('apagao'); Som.musica('apagao'); Som.fx('grave');
    await diz('rafa', '...Você viu isso?', 'susto');
    await eu('Vi o quê?');
    Jogo.sombraPassando();
    await diz('rafa', 'Aquilo.', 'susto');
    Jogo.sombraPassando();
    await voz('', 'Uma aluna grita. O pátio entra em pânico.');
    await diz('nunes', 'Todo mundo para trás!', 'susto');
    await mon('presente', '...presente.');
    await diz('nunes', 'O quê?', 'susto');
    await mon('presente', 'Presente.');
    await voz('', 'A criatura desaparece. A porta do pátio fecha sozinha.');
    Jogo.tremer(1);
    await diz('rafa', 'CORRE!', 'susto');
    Jogo.fundo(null);
    for (let i = 0; i < 6; i++) { Som.fx('passo'); await Jogo.esperar(220); }
    Som.musica(null);
    await UI.narrar('QUANDO O SINAL TOCOU, A ESCOLA DEIXOU DE SER UMA ESCOLA.');
    E().flags.prologo = true;
  }

  const tutorial = () => 'WASD — MOVA-SE';

  /* ---------- Objetivo atual (post-it) ---------- */
  function objetivo() {
    const f = E().flags;
    if (!f.sombra1) return 'Ande pelo Corredor A →';
    if (!f.osso) return 'Pegue o pedaço de osso.';
    if (!f.miniboss) return 'Passe pelo Esqueleto de Aula.';
    if (!f.objetivo) return 'Vá ao Pátio (porta abaixo).';
    if (!f.quadraAberta) return `Resgate 3 alunos nas Salas 1, 2 e 4. (${['bia', 'pedro', 'julia'].filter(tem).length}/3)`;
    if (!f.lucas) return 'Vá à Quadra (canto inferior esquerdo).';
    if (!f.goleiro) return 'Derrote o Goleiro da Sombra!';
    if (!f.lanche) return 'Vá ao Refeitório (canto superior esquerdo).';
    if (!f.mesas) return 'Limpe o Refeitório e mova as mesas.';
    if (!f.bibliotecaOk) return 'Suba a Escada. Vá à Biblioteca.';
    if (!f.labOk) return 'Investigue o Laboratório.';
    if (!f.auditorioOk) return f.auditorio ? 'Limpe o Auditório e examine o piano.' : 'Vá ao Auditório.';
    if (!f.profOk) return 'Salve o professor na Sala dos Professores.';
    if (!f.sinalEstavel) return 'Explore o 3º piso: Ala Restrita. Investigue os registros e desligue o SINAL ZERO.';
    return 'Volte ao 2º piso e entre na Sala do Diretor.';
  }

  /* ---------- Inimigos do mapa ---------- */
  const I = (id, tipo, piso, x, y, se) => ({ id, tipo, piso, x, y, se });
  const inimigos = [
    I('s1', 'sombra', 0, 11, 11),
    I('mini', 'esqueleto', 0, 19, 11, e => e.flags.osso),
    I('a1', 'sombra', 0, 33, 4, e => e.flags.objetivo), I('a2', 'caderno', 0, 44, 6, e => e.flags.objetivo),
    I('a3', 'caderno', 0, 36, 11, e => e.flags.objetivo), I('a4', 'armario', 0, 39, 24, e => e.flags.objetivo),
    I('a5', 'sombra', 0, 12, 24, e => e.flags.objetivo), I('a6', 'caderno', 0, 33, 31, e => e.flags.objetivo),
    I('q1', 'bola', 0, 4, 31, e => e.flags.quadraAberta && !e.flags.lucas),
    I('gol', 'goleiro', 0, 13, 29, e => e.flags.lucas),
    I('r1', 'rapido', 0, 6, 2, e => e.flags.lanche), I('r2', 'rapido', 0, 11, 5, e => e.flags.lanche), I('r3', 'rapido', 0, 2, 7, e => e.flags.lanche),
    I('b1', 'caderno', 1, 12, 7), I('c1', 'eletrico', 1, 22, 7, e => e.flags.bibliotecaOk), I('c2', 'armario', 1, 28, 11, e => e.flags.bibliotecaOk),
    ...[[12, 15], [30, 15], [12, 20], [30, 20], [21, 20], [21, 15]].map(([x, y], i) => I('au' + i, i % 2 ? 'rapido' : 'sombra', 1, x, y, e => e.flags.auditorio)),
    I('p1', 'sombra', 1, 37, 6, e => e.flags.auditorioOk), I('p2', 'sombra', 1, 42, 6, e => e.flags.auditorioOk),
    I('f1', 'esqueleto', 1, 11, 24, e => e.flags.profOk), I('f2', 'armario', 1, 17, 24, e => e.flags.profOk), I('f3', 'eletrico', 1, 31, 24, e => e.flags.profOk),
    // Ala restrita — terceiro piso
    I('z1', 'eco', 2, 6, 5), I('z2', 'enxame', 2, 24, 5), I('z3', 'relogio', 2, 48, 5),
    I('z4', 'zelador', 2, 12, 20, e => e.flags.arquivoAberto),
    I('z5', 'sentinela', 2, 36, 20, e => e.flags.espelhosOk),
    I('z6', 'eco', 2, 49, 22, e => e.flags.relogioOk),
    I('z7', 'enxame', 2, 12, 35, e => e.flags.controleOk),
    I('z8', 'zelador', 2, 31, 35, e => e.flags.controleOk)
  ];
  const vivos = ids => ids.some(id => !E().mortos[id]);

  function aoDerrotar(i) {
    const f = E().flags;
    if (i.id === 's1') { f.sombra1 = true; UI.aviso('E — INTERAJA com o que brilha', 5000); }
    if (i.id === 'mini') Jogo.cena(async () => {
      f.miniboss = true; Jogo.abrirPortas();
      await diz('rafa', 'Você acabou de derrotar um esqueleto.', 'susto');
      await eu('Sim.');
      await diz('rafa', 'Com um pedaço de osso.');
      await eu('Também.');
      await diz('rafa', 'Isso é muito errado.', 'triste');
      await eu('Você prefere que eu use o quê?');
      await diz('rafa', 'Um taco.');
      await eu('Tem um?');
      await diz('rafa', 'Não.');
      await eu('Então pronto.', 'feliz');
    });
    if (i.id === 'gol') Jogo.cena(async () => {
      f.goleiro = f.refeitorioAberto = true; Jogo.abrirPortas();
      await diz('lucas', 'Você ganhou do goleiro! A chave dele é do refeitório.', 'feliz');
    });
  }

  /* ---------- Resgates e puzzles ---------- */
  async function bia() {
    await diz('bia', 'Não abre! Tem uma coisa lá fora imitando a voz da minha mãe!', 'susto');
    const c = await UI.escolher(['"Eu tô aqui. A gente sai junto."', '"Para de drama e vem."', '"Que voz? Me conta."']);
    if (c === 1) { await diz('bia', 'Assim eu não saio.', 'triste'); return; }
    if (c === 0) E().empatia++; else E().curiosidade++;
    await diz('bia', 'Tá... mas você vai na frente.', 'feliz'); salvou('bia');
  }
  async function pedro() {
    await diz('pedro', 'O armário me engoliu até a metade! No quadro tem uma conta...', 'susto');
    if (await Puzzles.matematica()) { await diz('pedro', 'Abriu! Nunca fiquei tão feliz com matemática.', 'feliz'); salvou('pedro'); }
  }
  async function julia() {
    await diz('julia', 'Tô presa e o mapa da parede está todo trocado. Arruma ele!');
    if (await Puzzles.geografia()) { await diz('julia', 'O mapa mostra a chave da quadra... e eu estava sentada em cima dela.', 'feliz'); salvou('julia'); }
  }
  async function checarTres() {
    const f = E().flags;
    if (!f.quadraAberta && ['bia', 'pedro', 'julia'].every(tem)) { f.quadraAberta = true; Jogo.ganhar('chaveQuadra'); Jogo.abrirPortas(); await diz('prof', 'Os três voltaram! A quadra se destrancou. Tem alguém gritando lá.'); }
  }
  async function lucas() {
    await diz('lucas', 'EI! AQUI! ME AJUDA!', 'susto');
    if (await Puzzles.forca()) {
      await diz('lucas', 'Eu achei que ia ficar aqui pra sempre.', 'triste');
      await eu('Eu também achei que ia ficar aqui pra sempre.');
      await diz('lucas', '...Isso não ajudou.');
      await eu('Foi mal.');
      E().flags.lucas = true; salvou('lucas');
      await voz('', 'Do fundo da quadra, algo enorme calça as luvas. (Segure J e solte para um ataque CARREGADO.)');
    } else {
      E().hp = Math.max(1, E().hp - 10); Jogo.hud();
      await diz('lucas', 'Ela me puxou de novo! Tenta outra vez!', 'susto');
    }
  }

  /* ---------- Objetos do mapa ----------
     {piso, x, y, tipo, se: quando aparece, acao}                      */
  const npc = (id, piso, x, y, se, acao) => ({ piso, x, y, tipo: 'npc', id, se, acao, dica: 'Falar' });
  const ver = (piso, x, y, dica, acao, se) => ({ piso, x, y, tipo: 'ver', dica, acao, se });
  const item = (flag, id, piso, x, y, se) => ({ piso, x, y, tipo: 'item', id, flag, dica: 'Pegar',
    se: e => !e.flags[flag] && (!se || se(e)), acao: async () => { E().flags[flag] = true; Jogo.ganhar(id); } });
  const frag = (n, piso, x, y, se) => ({ piso, x, y, tipo: 'fragmento', dica: 'Examinar brilho',
    se: e => !e.fragmentos.includes(n) && (!se || se(e)),
    acao: async () => { E().fragmentos.push(n); E().exploracao++; Jogo.ganhar('fragmento'); UI.aviso(`Fragmentos: ${E().fragmentos.length}/${TOTAL_FRAGMENTOS}`, 3000); } });

  async function subir() {
    if (!E().flags.mesas) return voz('', 'A escada está trancada com uma corrente de sombra. Falta uma chave.');
    Jogo.irPara(1, 5, 18);
  }

  const objetos = [
    item('osso', 'osso', 0, 14, 11, e => e.flags.sombra1),
    // pátio
    npc('prof', 0, 18, 15, e => e.flags.miniboss, async () => {
      await diz('prof', E().flags.profOk ? 'O Nunes confirmou: a resposta está na sala do diretor.' : objetivo());
      if (E().hp < Jogo.pers().hp) { E().hp = Jogo.pers().hp; Som.fx('cura'); await diz('prof', 'Sente e respire um pouco. (HP recuperado)', 'feliz'); }
    }),
    npc('rafa', 0, 23, 16, e => e.flags.objetivo && !e.flags.auditorio, async () => {
      await diz('rafa', 'Eu fico aqui cuidando da fonte. Alguém tem que fazer o trabalho difícil.', 'feliz');
      if (!E().usouCura && E().flags.goleiro) await diz('rafa', 'Reparei que você não comeu nada até agora. Você é de ferro? Come alguma coisa, vai.', 'triste');
    }),
    ...[['bia', 13, 16], ['pedro', 14, 19], ['julia', 27, 19], ['lucas', 29, 16], ['tiago', 17, 20], ['marta', 25, 20], ['nunes', 21, 15], ['davi', 11, 18], ['sofia', 31, 19]].map(([id, x, y]) =>
      npc(id, 0, x, y, () => tem(id), async () => {
        if (id === 'davi') { // fala muda conforme o personagem
          const t = { caio: 'Você é a pessoa mais normal que sobrou. Obrigado por isso.', theo: 'Suas piadas são ruins. Continua, ajuda.', miguel: 'Você repara em tudo. Viu que a fonte corre ao contrário?', lara: 'Você nem pediu licença pra me salvar. Respeito.', nina: 'Você também sente quando elas chegam, né?' };
          return diz('davi', t[E().pers]);
        }
        await diz(id, { bia: 'Aqui no pátio a voz não chega.', pedro: 'Se tiver prova depois disso, eu processo alguém.', julia: 'Estou desenhando um mapa novo. O antigo mente.', lucas: 'Minha perna ainda treme. Não conta pra ninguém.', tiago: 'Dividi a merenda com todo mundo.', marta: 'Livros guardam o que as pessoas esquecem.', nunes: 'A planta antiga tem uma sala a menos que a escola. Curioso, não?', sofia: 'Quanto tempo eu fiquei lá? ...Que ano é?' }[id], 'feliz');
      })),
    ver(0, 20, 18, 'Beber da fonte', async () => { E().hp = Jogo.pers().hp; Jogo.salvar(); Som.fx('cura'); await voz('', 'A fonte ainda é só água. HP recuperado e jogo salvo.'); }),
    frag(1, 0, 31, 21, e => e.flags.miniboss),
    // salas
    npc('bia', 0, 24, 3, e => e.flags.objetivo && !tem('bia'), async () => { await bia(); await checarTres(); }),
    npc('pedro', 0, 32, 3, e => e.flags.objetivo && !tem('pedro'), async () => { await pedro(); await checarTres(); }),
    npc('julia', 0, 42, 3, e => e.flags.objetivo && !tem('julia'), async () => { await julia(); await checarTres(); }),
    item('maca1', 'maca', 0, 27, 2), frag(2, 0, 20, 8, e => e.flags.objetivo),
    item('fita', 'fita', 0, 45, 8), item('kit1', 'kit', 0, 45, 17), item('suco1', 'suco', 0, 35, 20), item('maca2', 'maca', 0, 35, 31),
    item('regua', 'regua', 0, 24, 30, e => e.flags.objetivo),
    ver(0, 27, 10, 'Examinar armário', async () => {
      if (E().flags.foto) return voz('', 'O armário está vazio agora.');
      E().flags.foto = true; E().curiosidade++; E().exploracao++; Jogo.ganhar('foto');
      await voz('', 'Uma foto antiga da escola. No pátio, uma sombra posa junto com os alunos.');
    }),
    npc('davi', 0, 22, 31, e => e.flags.objetivo && !tem('davi'), async () => {
      await diz('davi', '(sussurro) Fecha a porta. Elas ouvem.', 'susto');
      const c = await UI.escolher(['"Pode ficar com medo. Eu espero."', '"Então fica aí."']);
      if (c === 0) { E().empatia++; await diz('davi', '...Tá. Agora eu consigo ir.', 'feliz'); salvou('davi'); } else await diz('davi', 'Fico.', 'triste');
    }),
    ver(0, 29, 29, 'Teste de Artes', async () => { if (await Puzzles.artes()) { E().flags.artes = true; await voz('', 'A tinta escorre e revela algo brilhando perto do outro cavalete.'); } }, e => !e.flags.artes),
    frag(3, 0, 34, 30, e => e.flags.artes),
    // quadra e refeitório
    npc('lucas', 0, 8, 30, e => e.flags.quadraAberta && !tem('lucas'), lucas),
    frag(4, 0, 2, 32, e => e.flags.goleiro),
    item('burger', 'hamburguer', 0, 6, 5, e => e.flags.lanche),
    ver(0, 12, 2, 'Mover as mesas', async () => {
      if (vivos(['r1', 'r2', 'r3'])) return voz('', 'Não dá para empurrar nada com essas criaturas soltas.');
      if (await Puzzles.mesas()) { E().flags.mesas = true; Jogo.abrirPortas(); Jogo.ganhar('chaveEscada'); await voz('TIAGO', 'Aqui na cozinha! A porta do corredor abriu! E achei a chave da escada!'); }
    }, e => e.flags.lanche && !e.flags.mesas),
    npc('tiago', 0, 16, 5, e => e.flags.mesas && !tem('tiago'), async () => { await diz('tiago', 'Eu me tranquei com a comida. Estrategicamente.', 'feliz'); salvou('tiago'); }),
    // corredor B: o NPC da parede (cena extra)
    npc('pedro', 0, 35, 23, e => e.flags.objetivo && !e.flags.parede, async () => {
      await voz('ALUNO', 'Você também está ouvindo isso?'); await eu('O quê?');
      await voz('ALUNO', 'Parece alguém batendo dentro da parede.'); await eu('...Você quer que eu veja?');
      await voz('ALUNO', 'Não.'); await eu('Então por que me contou?'); await voz('ALUNO', 'Não sei.'); E().flags.ouviu = true;
    }),
    ver(0, 36, 23, 'Examinar parede', async () => { E().flags.parede = true; E().curiosidade++; await voz('', 'Uma rachadura pequena. Dentro, algo pulsa.'); }, e => e.flags.ouviu && !e.flags.parede),
    frag(5, 0, 36, 23, e => e.flags.parede),
    // escadas
    ver(0, 2, 18, 'Subir a escada', subir), ver(1, 2, 18, 'Descer a escada', async () => Jogo.irPara(0, 5, 18)),
    ver(1, 42, 29, 'Subir para a ala restrita', async () => {
      if (!E().flags.profOk) return voz('', 'A escada está bloqueada. O professor Nunes precisa liberar o acesso.');
      Jogo.irPara(2, 4, 18); await voz('', '3º PISO — ALA RESTRITA. O sinal parece mais forte aqui.');
    }),
    ver(2, 4, 18, 'Descer para o 2º piso', async () => Jogo.irPara(1, 42, 29)),
    // 2º piso
    npc('marta', 1, 6, 4, () => !tem('marta'), async () => {
      await diz('marta', 'Os livros se bagunçaram sozinhos. A frase que falta é a saída.');
      if (await Puzzles.portugues()) { E().flags.bibliotecaOk = true; Jogo.abrirPortas(); salvou('marta'); await diz('marta', '"O sinal já tocou uma vez." Em 1987 a escola fechou por três dias. Ninguém explicou. O laboratório está aberto.', 'triste'); }
    }),
    frag(6, 1, 13, 2),
    ver(1, 22, 3, 'Teste de Ciências', async () => {
      if (!await Puzzles.ciencias()) return;
      E().flags.labOk = true; Jogo.abrirPortas();
      await voz('REGISTRO ANTIGO', '"Dia 3. O alarme não é um alarme. Chamamos de SINAL ZERO. Quem escuta fica do outro lado do prédio."');
      await eu('Sinal Zero...', 'susto');
    }, e => !e.flags.labOk),
    ver(1, 21, 18, 'Examinar o piano', async () => {
      if (vivos(['au0', 'au1', 'au2', 'au3', 'au4', 'au5'])) return voz('', 'O enxame não deixa você chegar perto.');
      await voz('', 'Algo dentro do piano canta. Repita a melodia para calá-lo.');
      if (!await Puzzles.musica()) return;
      await diz('rafa', 'Você tá vivo! Quer dizer, eu sabia. Totalmente sabia.', 'feliz');
      await diz('rafa', 'Escuta... eu ouvi uma voz vindo da sala do diretor. Ela sabia o meu nome.', 'susto');
      const c = await UI.escolher(['"Fica perto de mim."', '"Vamos lá encarar essa voz."']);
      if (c === 0) E().empatia++; else E().coragem++;
      await diz('rafa', c === 0 ? 'Tá bom. Eu vou fingir que não precisava ouvir isso.' : 'Você ficou corajoso. Isso me preocupa.', 'feliz');
      E().flags.auditorioOk = true; Jogo.abrirPortas();
    }, e => e.flags.auditorio && !e.flags.auditorioOk),
    npc('nunes', 1, 40, 3, e => e.flags.auditorioOk && !tem('nunes'), async () => {
      if (vivos(['p1', 'p2'])) return diz('nunes', 'Cuidado! Ainda tem sombras aqui dentro!', 'susto');
      await voz('PROFESSOR', 'Todo mundo para o pátio. Agora.'); await eu('E as pessoas que estão presas?');
      await diz('nunes', '...'); await diz('nunes', 'Você vai ter que me ajudar a trazê-las.');
      await diz('nunes', 'Conheço a planta antiga. Há uma passagem pela escada que leva ao corredor final.', 'feliz');
      E().flags.profOk = true; Jogo.abrirPortas(); salvou('nunes');
    }),
    item('kit2', 'kit', 1, 31, 7), item('suco2', 'suco', 1, 6, 15), item('burger2', 'hamburguer', 1, 3, 24, e => e.flags.profOk),
    // segredo: examinar a mesma parede três vezes
    ver(1, 44, 12, 'Examinar parede', async () => {
      const f = E().flags; f.batidas = (f.batidas || 0) + 1;
      if (f.batidas < 3) return voz('', f.batidas === 1 ? 'Só uma parede.' : '...Ela soa oca.');
      f.passagemSecreta = true; E().curiosidade++; E().exploracao++; Jogo.abrirPortas();
      await voz('', 'MENSAGEM RISCADA: "ainda estou aqui". A parede se abre.');
    }, e => !e.flags.passagemSecreta),
    npc('sofia', 1, 40, 18, () => !tem('sofia'), async () => { await diz('sofia', 'Você consegue me ver? Faz tanto tempo que ninguém me vê.', 'triste'); await eu('Consigo. Vem comigo.'); E().empatia++; salvou('sofia'); }),
    // 3º piso — cada puzzle libera uma ala e revela parte do mistério
    ver(2, 6, 4, 'Abrir o arquivo antigo', async () => {
      if (await Puzzles.codigoArquivo()) { E().flags.arquivoAberto = true; E().curiosidade++; Jogo.abrirPortas(); await voz('REGISTRO 1987', 'O primeiro sinal veio do relógio da escola. A lista de presença foi apagada no mesmo dia.'); }
    }, e => !e.flags.arquivoAberto),
    item('kit3', 'kit', 2, 11, 7, e => e.flags.arquivoAberto),
    ver(2, 21, 4, 'Examinar o piano quebrado', async () => {
      if (await Puzzles.musica()) { E().flags.somAberto = true; Jogo.abrirPortas(); await voz('', 'A última nota abre a porta do observatório.'); }
    }, e => !e.flags.somAberto),
    ver(2, 35, 4, 'Alinhar os espelhos', async () => {
      if (await Puzzles.espelhos()) { E().flags.espelhosOk = true; Jogo.abrirPortas(); await voz('', 'Os reflexos apontam para o laboratório de frequência.'); }
    }, e => !e.flags.espelhosOk),
    ver(2, 48, 4, 'Ajustar o relógio parado', async () => {
      if (await Puzzles.circuito()) { E().flags.relogioOk = true; Jogo.abrirPortas(); await voz('', 'O relógio volta a funcionar. Algo se move no corredor.'); }
    }, e => !e.flags.relogioOk),
    ver(2, 18, 20, 'Ativar a máquina de frequência', async () => {
      if (vivos(['z1','z2','z3','z4'])) return voz('', 'A máquina está cercada. Afaste as criaturas antes de mexer nela.');
      if (await Puzzles.circuito()) { E().flags.frequenciaOk = true; Jogo.abrirPortas(); await voz('', 'Frequência estabilizada. A porta dos espelhos destrava.'); }
    }, e => !e.flags.frequenciaOk),
    ver(2, 35, 20, 'Investigar a sala dos espelhos', async () => {
      if (vivos(['z5'])) return voz('', 'A sentinela ainda protege o espelho central.');
      E().flags.controleOk = true; Jogo.abrirPortas(); await voz('', 'Atrás do espelho há um painel de controle.');
    }, e => e.flags.espelhosOk && !e.flags.controleOk),
    ver(2, 13, 35, 'Desligar o SINAL ZERO', async () => {
      if (vivos(['z7','z8'])) return voz('', 'As criaturas estão defendendo a central.');
      if (E().flags.arquivoAberto && E().flags.somAberto && E().flags.relogioOk && E().flags.frequenciaOk) {
        E().flags.sinalEstavel = true; E().curiosidade++; await voz('', 'O ruído cessa por um instante. Uma gravação começa: “A chamada nunca terminou.”');
      } else await voz('', 'Faltam registros e frequências. Explore todas as salas do terceiro piso.');
    }, e => !e.flags.sinalEstavel),
    item('metal3', 'metal', 2, 36, 35, e => e.flags.sinalEstavel),
    item('suco3', 'suco', 2, 51, 36, e => e.flags.sinalEstavel)
  ];

  /* ---------- Gatilhos ao entrar numa sala ---------- */
  async function aoEntrar(sala) {
    const f = E().flags;
    if (sala === 'escadaAlta' && !f.restritaVisitada) await Jogo.cena(async () => { f.restritaVisitada = true; await voz('', '3º PISO — ALA RESTRITA. O corredor está coberto de poeira, mas há pegadas recentes.'); await eu('Alguém esteve aqui depois que a escola fechou.'); });
    if (sala === 'patio' && !f.objetivo && f.miniboss) await Jogo.cena(async () => {
      await diz('prof', 'Todo mundo para o pátio. Agora. Aqui as sombras não entram.');
      await diz('prof', 'As portas não obedecem mais ao prédio normal. E faltam pessoas.', 'triste');
      await diz('prof', 'Encontre três alunos nas Salas 1, 2 e 4. Talvez isso destranque o bloco esportivo.');
      f.objetivo = true; UI.aviso('M — MAPA', 5000);
    });
    if (sala === 'refeitorio' && !f.lanche) await Jogo.cena(async () => {
      await voz('ALUNO', 'MEU LANCHE!');
      await voz('', 'Ele corre embora sem olhar para trás. Criaturas pequenas saem de baixo das mesas.');
      f.lanche = true;
    });
    if (sala === 'biblioteca' && !f.biblio) await Jogo.cena(async () => {
      f.biblio = true; E().curiosidade++;
      await voz('', 'A biblioteca está quase em silêncio. Os livros foram arrumados há pouco tempo, mas não há ninguém aqui.');
      await voz('', 'Uma fotografia antiga mostra a escola. Ao fundo, uma porta que não existe hoje. No verso: "Não tocar o sinal."');
      await diz('rafa', 'Eu já vi isso.', 'susto'); await eu('Onde?'); await diz('rafa', 'Na casa da minha avó.', 'triste');
      await mon('biblio', 'Silêncio.'); await eu('Você é um bibliotecário?'); await mon('biblio', 'Sempre fui.');
      await eu('Mas você é um monstro.'); await mon('biblio', 'E você é um aluno.'); await Jogo.esperar(900);
      await mon('biblio', 'Nenhum dos dois está exatamente certo hoje.', 'triste');
      await voz('', 'Ele desaparece entre as estantes.');
    });
    if (sala === 'auditorio' && !f.auditorio) await Jogo.cena(async () => { await voz('', 'As cortinas se mexem. Um ENXAME desce do teto!'); f.auditorio = true; });
    if (sala === 'diretor' && !f.fim) await Jogo.cena(async () => {
      Som.musica(null);
      await voz('', 'A porta abre sozinha. O diretor não está atrás da mesa.');
      await voz('', 'Há apenas uma cadeira vazia. A sombra da cadeira começa a se mexer.');
      Som.fx('grave'); Jogo.tremer(1);
      await UI.narrar('O DIRETOR DA SOMBRA', { falha: true });
      await voz('', 'O telefone toca.');
      await voz('VOZ', 'Você chegou atrasado.'); await eu('Quem é você?'); await voz('VOZ', 'O responsável.');
      await eu('Responsável por quê?'); await voz('VOZ', 'Por manter a escola funcionando.');
      await voz('', 'A porta fecha. A cadeira começa a se mover. A sombra atrás dela cresce.');
      await mon('diretor', 'Alunos precisam de regras.'); await eu('Você não é nosso diretor.');
      await mon('diretor', 'Não?'); await mon('diretor', 'Então por que ainda está respondendo à chamada?');
      await mon('diretor', 'Por que ainda usa o uniforme?'); await mon('diretor', 'Por que ainda chama este lugar de escola?');
      UI.aviso('FASE 1 — REGRAS: fique entre as linhas!', 5000);
      Combate.iniciarChefe();
    });
  }

  /* ---------- Fases do chefe ---------- */
  const fase2 = () => Jogo.cena(async () => {
    await mon('diretor', 'Vocês querem sair.'); await mon('diretor', 'Mas ninguém quer lembrar.'); await eu('Lembrar do quê?');
    await mon('diretor', 'Da primeira vez.', 'triste');
    await voz('', 'A escola muda para a sua versão antiga. Crianças aparecem como silhuetas.');
    await mon('diretor', 'A escola aprendeu.'); await mon('diretor', 'E vocês continuam ensinando.');
    await mon('diretor', 'Guardem o material. PROVA SURPRESA.'); UI.aviso('FASE 2 — PROVA: responda rápido!', 5000); });
  const fase3 = () => Jogo.cena(async () => {
    await voz('', 'A sala se desfaz. Vocês estão no pátio. O Diretor perde a forma humana.');
    const c = Combate.chefe; Jogo.irPara(0, 14, 18, true);
    c.sprite = 'massa'; c.escala = 2.2; c.x = 26 * TAM; c.y = 18 * TAM; c.t = 2; c.linhas = 3;
    await mon('massa', 'Uma última chamada.');
    await voz('', 'Nomes começam a ser chamados. Alguns pertencem a desaparecidos.');
    await mon('massa', 'Rafa.'); await eu('Rafa?'); await diz('rafa', 'Não.', 'susto');
    await mon('massa', 'Presente?'); await diz('rafa', 'NÃO!', 'susto');
    await diz('rafa', 'Ele tá mais rápido! Esquiva com K e bate quando ele parar de atirar!', 'susto');
    UI.aviso('FASE 3 — RECREIO', 4000);
  });
  function ajudaAleatoria() {
    const l = ['Um professor joga um molho de chaves no monstro!', 'Um aluno abre uma porta: a luz atordoa a sombra!', 'Alguém grita e distrai a criatura!', 'RAFA: "AGORA! ELE PAROU!"'];
    return l[Math.random() * l.length | 0];
  }

  /* ---------- Finais ---------- */
  const vencerChefe = () => Jogo.cena(async () => {
    const e = E(); e.flags.fim = true; Som.musica('fim');
    await voz('', 'A massa de sombra se desfaz. As lâmpadas voltam, uma a uma.');
    Jogo.fundo('patio');
    const segredo = e.fragmentos.length >= TOTAL_FRAGMENTOS, muitos = e.resgates.length >= 6;
    if (muitos) {
      await voz('', 'A escola volta ao normal. Quase. Os alunos são encontrados.');
      if (e.empatia >= 3) await diz('rafa', 'Todo mundo tá perguntando de você. Do jeito bom.', 'feliz');
      await diz('rafa', 'Acabou?'); await eu('Acho que sim.');
      await diz('rafa', 'Você sempre fala isso quando não sabe.', 'feliz'); await eu('Aprendi com você.', 'feliz');
      await UI.narrar('O sinal tocou de novo.', { falha: true });
    } else {
      Jogo.fundo('vazio');
      await voz('', 'O pátio. Os bancos estão vazios.');
      await eu('...', 'triste');
      await voz('', 'A escola voltou ao normal. Mas não parece vitória.');
    }
    if (segredo) {
      await voz('', 'Os fragmentos se juntam na sua mão e formam uma planta. O Sinal Zero não começou hoje.');
      await UI.narrar('A escola era apenas o ponto de entrada.');
      await Jogo.mapaMaior();
      if (e.resgates.length === TOTAL_RESGATES) await voz('???', 'Você não deixou ninguém para trás. Desta vez o outro lado vai lembrar de você.');
    }
    const nome = segredo ? 'FINAL C — O SEGREDO' : muitos ? 'FINAL A — TODO MUNDO VOLTOU' : 'FINAL B — A ESCOLA FICOU VAZIA';
    await UI.narrar(`${nome}\nResgates ${e.resgates.length}/${TOTAL_RESGATES} · Fragmentos ${e.fragmentos.length}/${TOTAL_FRAGMENTOS}`);
    await UI.narrar('Ainda são 09:47.', { falha: true });
    await UI.narrar('FIM DO CAPÍTULO 1');
    Jogo.menu();
  });

  return { prologo, tutorial, objetivo, inimigos, objetos, aoDerrotar, aoEntrar, aoVer, fase2, fase3, ajudaAleatoria, vencerChefe };
})();
