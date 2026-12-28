// skills-data.js — Guia didático de Perícias (Anomalia), extraído de Perícias.docx.

export const SKILLS_GUIDE = {
  armas_fogo: {
    name: "Armas de Fogo",
    tags: ["Prática: Básico"],
    summary: "Uso, manutenção, recarga e teoria sobre armas de fogo, bestas e armas de longo alcance que não usam o dano natural do personagem.",
    pratica: [
      { title: "Realizar ataque", attr: "AGI", dt: "Defesa / Acerto", desc: "Soma suas graduações + Agilidade no Teste de Acerto." },
      { title: "Carregar arma", attr: "AGI", dt: "DT 20 / 30", desc: "Pente = 2 PA. DT 20 reduz para Ação Simples; DT 30 para Ação Livre. Munição individual: 1 bala a cada 5 pontos." },
      { title: "Sacar arma", attr: "AGI", dt: "DT 20 / 30", desc: "Tenta sacar como Ação Livre (DT 20 uma mão; DT 30 duas mãos)." }
    ],
    teoria: [
      { title: "Identificar arma / projétil", attr: "INT", dt: "DT 15–30", desc: "Comum 15 · Incomum 20 · Rara 25 · Muito rara 30. +1 info extra a cada 5 acima." },
      { title: "Consertar arma travada", attr: "INT", dt: "Comp. da arma", desc: "Teste prolongado (Ação Simples por rolagem) até atingir a Complexidade da arma." }
    ]
  },
  armas_brancas: {
    name: "Armas Brancas",
    tags: ["Prática: Básico"],
    summary: "Utilização, defesa, história e análise de armas corpo-a-corpo (espadas, lanças, machados, martelos, adagas).",
    pratica: [
      { title: "Realizar ataque", attr: "AGI", dt: "Defesa / Acerto", desc: "Soma graduações + Agilidade no Teste de Acerto." },
      { title: "Bloquear ataque", attr: "AGI", dt: "Vs Acerto inimigo", desc: "Defesa ativa usando o objeto equipado." },
      { title: "Sacar arma", attr: "AGI", dt: "DT 20 / 30", desc: "Exposta = 1 PA; oculta = 2 PA. DT 20 (Tam -2 ou menor) / DT 30 (maiores) reduz 1 PA (+1 se +5 acima)." },
      { title: "Guardar arma", attr: "AGI", dt: "DT 25", desc: "Reduz o tempo em 1 PA (+1 PA a cada 5 acima)." }
    ],
    teoria: [
      { title: "Averiguar usabilidade", attr: "INT", dt: "1/10 da Comp.", desc: "Julga se o objeto serve para combate e seu dano aproximado." },
      { title: "Identificar arma por ferida", attr: "INT", dt: "DT 15+", desc: "+1/dia passado · +5 alterada · +3 incomum · +6 rara. +detalhes a cada 5 acima." }
    ]
  },
  arquearia: {
    name: "Arquearia",
    tags: ["Prática: Básico"],
    summary: "Uso de armas brancas de longo alcance (arcos, flechas, zarabatanas, estilingues) que usam força muscular para disparar projéteis.",
    pratica: [
      { title: "Realizar ataque", attr: "AGI", dt: "Defesa / Acerto", desc: "Soma graduações + Agilidade no Teste de Acerto." },
      { title: "Sacar projétil", attr: "AGI", dt: "DT 20", desc: "Normal = Ação Simples. DT 20 prepara como Ação Livre (+1 projétil a cada 5 acima)." }
    ],
    teoria: [
      { title: "Identificar / averiguar arma", attr: "INT", dt: "Igual Armas Brancas", desc: "Aplicado a armas brancas de longo alcance." }
    ]
  },
  desarmado: {
    name: "Desarmado",
    tags: ["Prática: Básico · Comum"],
    summary: "Combate corpo-a-corpo usando apenas o próprio corpo (ou soqueiras/manoplas leves).",
    pratica: [
      { title: "Atacar", attr: "AGI", dt: "Defesa / Acerto", desc: "Ataque corpo-a-corpo com parte do corpo." },
      { title: "Bloquear / Desviar", attr: "AGI", dt: "Vs Acerto inimigo", desc: "Defesa ativa sem precisar de arma." }
    ],
    teoria: [
      { title: "Reconhecer estilo", attr: "INT", dt: "10 + Desarmado alvo", desc: "Identifica o estilo marcial usado pelo oponente." }
    ]
  },
  atletismo: {
    name: "Atletismo",
    tags: ["Prática: Básico · Comum"],
    summary: "Corrida, natação, salto, escalada, parkour, montaria e resistência ao esforço físico extremo.",
    pratica: [
      { title: "Saltar", attr: "AGI / FOR", dt: "DT 10+", desc: "+1m horizontal ou +10cm vertical a cada 2 pontos acima de 10 (máx. Movimento)." },
      { title: "Reduzir queda", attr: "AGI / RES", dt: "A cada 5 pts", desc: "Reduz a distância efetiva da queda em 1m por cada 5 pontos." },
      { title: "Wallrun", attr: "AGI", dt: "DT 20+", desc: "Corre em paredes/inclinações: +1m horizontal ou +5cm vertical a cada 2 acima de 20." },
      { title: "Nadar", attr: "FOR", dt: "A cada 5 pts", desc: "+1 de movimento na água por cada 5 pontos; ≥ 20 permite correr na água." },
      { title: "Forçar limites", attr: "RES", dt: "DT 20 (+5/uso)", desc: "Trata PV como 1 estágio acima para penalidades nesta rodada." },
      { title: "Prender respiração", attr: "RES", dt: "DT 10 (+1/rod.)", desc: "Segura fôlego por 2×RES rodadas; depois rola por rodada." },
      { title: "Cavalgar / Parkour", attr: "AGI", dt: "Variável", desc: "Controlar montaria ou cruzar obstáculos sem perder embalo." }
    ],
    teoria: [
      { title: "Alongar (5 min)", attr: "INT", dt: "DT 10+", desc: "A cada 5 acima de 10, reduz em 1 penalidades naturais num atributo físico." }
    ]
  },
  infiltracao: {
    name: "Infiltração",
    tags: ["Prática"],
    summary: "Furtividade, camuflagem, disfarce e perseguição silenciosa sem ser notado.",
    pratica: [
      { title: "Ações furtivas / Seguir", attr: "AGI", dt: "Vs Alerta passivo", desc: "Modificadores comuns: terreno ruim (-3), iluminado (-5), correndo (-10), escuro (+5), obstáculos (+5), agachado (+2), arrastando (+4)." }
    ],
    teoria: []
  },
  veiculos: {
    name: "Veículos",
    tags: ["Prática"],
    summary: "Pilotagem de qualquer veículo (bicicleta, carro, moto, barco, helicóptero, avião, tanque).",
    pratica: [
      { title: "Pilotar", attr: "AGI", dt: "Resposta / Manobra", desc: "Soma graduações + Agilidade em qualquer manobra ou controle do veículo." }
    ],
    teoria: []
  },
  biologicas: {
    name: "Biológicas",
    tags: ["Teoria · Conhecimento"],
    summary: "Anatomia, botânica, infectologia e zoologia. Permite aplicar saber para ganhar bônus em outras perícias.",
    pratica: [],
    teoria: [
      { title: "Aplicação", attr: "INT", dt: "Ação mental", desc: "+1 em outro teste relacionado a cada 5 pontos (máx. suas graduações)." },
      { title: "Reconhecimento", attr: "INT", dt: "DT 5–30", desc: "5 geral · 10 amplo · 15 incomum · 20 especializado · 25 avançado · 30 obscuro." }
    ]
  },
  exatas: {
    name: "Exatas",
    tags: ["Teoria · Conhecimento"],
    summary: "Computação, física, geologia, matemática, química e teoria da informação.",
    pratica: [],
    teoria: [
      { title: "Aplicação", attr: "INT", dt: "Ação mental", desc: "+1 em outro teste relacionado a cada 5 pontos (máx. suas graduações)." },
      { title: "Reconhecimento", attr: "INT", dt: "DT 5–30", desc: "5 geral · 10 amplo · 15 incomum · 20 especializado · 25 avançado · 30 obscuro." }
    ]
  },
  humanas: {
    name: "Humanas",
    tags: ["Teoria · Conhecimento"],
    summary: "Economia, filosofia, geografia, história, linguística, literatura e sociologia.",
    pratica: [],
    teoria: [
      { title: "Aplicação", attr: "INT", dt: "Ação mental", desc: "+1 em outro teste relacionado a cada 5 pontos (máx. suas graduações)." },
      { title: "Reconhecimento", attr: "INT", dt: "DT 5–30", desc: "5 geral · 10 amplo · 15 incomum · 20 especializado · 25 avançado · 30 obscuro." }
    ]
  },
  ocultismo: {
    name: "Ocultismo",
    tags: ["Teoria · Conhecimento"],
    summary: "Criptozoologia, parapsicologia, mitos, fenômenos misteriosos e teorias da conspiração.",
    pratica: [],
    teoria: [
      { title: "Aplicação", attr: "INT", dt: "Ação mental", desc: "+1 em outro teste relacionado a cada 5 pontos (máx. suas graduações)." },
      { title: "Reconhecimento", attr: "INT", dt: "DT 5–30", desc: "5 geral · 10 amplo · 15 incomum · 20 especializado · 25 avançado · 30 obscuro." }
    ]
  },
  engenharia: {
    name: "Engenharia",
    tags: ["Prática & Teoria · Hardware"],
    summary: "Construção, manutenção, reparo e análise estrutural de máquinas, objetos físicos e construções.",
    pratica: [
      { title: "Produção", attr: "INT", dt: "Comp. do item", desc: "Teste prolongado (longo) para fabricar itens." },
      { title: "Consertar", attr: "INT", dt: "1/10 Comp./defeito", desc: "Remove permanentemente defeitos/downgrades." },
      { title: "Reparar (emergência)", attr: "INT", dt: "1 / 100 Comp.", desc: "Temporário (1 min/pt); ao terminar, volta o defeito +1 novo." }
    ],
    teoria: [
      { title: "Analisar estrutura", attr: "INT", dt: "Comp. estrutura", desc: "Encontra pontos fracos (1h e +1 exaustão/teste; ×1,5 só fotos, ½ com planta)." },
      { title: "Diagnosticar problema", attr: "INT", dt: "DT 5–30", desc: "5 óbvio · 10 simples · 15 comum · 20 difícil · 25 muito difícil · 30 complexo." }
    ]
  },
  informatica: {
    name: "Informática",
    tags: ["Prática & Teoria · Software"],
    summary: "Computadores, programação, invasão (hacking), decriptação e controle de drones.",
    pratica: [
      { title: "Controlar drone", attr: "Atributos do drone", dt: "Variável", desc: "Perícias usadas pelo drone ficam limitadas ao seu valor em Informática." },
      { title: "Decriptação / Invasão", attr: "INT", dt: "Comp. do sistema", desc: "Teste prolongado (longo); decriptação multiplica pelo fator de encriptação." },
      { title: "Programar sistema", attr: "INT", dt: "Comp. do software", desc: "Teste prolongado para criar software." }
    ],
    teoria: [
      { title: "Reconhecer sistema", attr: "INT", dt: "Variável", desc: "Identifica software ou hardware conforme raridade." }
    ]
  },
  investigacao: {
    name: "Investigação",
    tags: ["Prática: Básico · Comum"],
    summary: "Percepção sensorial, busca por pistas, avaliação de falsificações e alerta passivo.",
    pratica: [
      { title: "Alerta (passivo)", attr: "INT", dt: "10 + Grad. + INT", desc: "Comparado contra testes de Infiltração e para notar eventos ao redor." },
      { title: "Procurar", attr: "INT", dt: "Defesa do objeto", desc: "Encontra pistas ou itens escondidos no ambiente." },
      { title: "Avaliar / Autenticar", attr: "INT", dt: "Qualidade da forja", desc: "Identifica falsificações ou avalia a qualidade de um objeto." },
      { title: "Sentido secundário", attr: "INT", dt: "DT 10 + 1/m", desc: "Localiza alvo usando sentido alternativo (audição, tato, etc.)." }
    ],
    teoria: []
  },
  magia: {
    name: "Magia",
    tags: ["Prática & Teoria · Sobrenatural"],
    summary: "Conhecimento prático e teórico sobre o sobrenatural, rituais, proteção mágica e identificação de Anomalias.",
    pratica: [
      { title: "Moldar habilidade", attr: "INT", dt: "10 / PC adicionado", desc: "Teste prolongado (lento) para adicionar opções a uma habilidade." },
      { title: "Proteger", attr: "INT", dt: "50 / Nv criatura", desc: "Aumenta a Guarda Mágica contra uma criatura identificada (até suas graduações)." },
      { title: "Realizar Ritual", attr: "INT", dt: "10 / custo PC", desc: "Custo máx. do ritual = dobro das suas graduações." },
      { title: "Bloquear Território", attr: "—", dt: "Ativação", desc: "Usa suas graduações em Magia no lugar do Nível." }
    ],
    teoria: [
      { title: "Identificar habilidade", attr: "INT", dt: "10 / PC", desc: "1 PA por rodada acumulando até revelar os efeitos." },
      { title: "Identificar Anomalia", attr: "INT", dt: "A cada 10 pts", desc: "Revela 1 informação por cada 10 pontos (1× por criatura)." },
      { title: "Identificar rituais", attr: "INT", dt: "10 + Magia + Nv", desc: "Identifica intenção e associações místicas de um ritual." }
    ]
  },
  medicina: {
    name: "Medicina",
    tags: ["Prática & Teoria"],
    summary: "Primeiros socorros, cirurgia, diagnóstico de doenças e auxílio na recuperação durante descansos.",
    pratica: [
      { title: "Primeiros Socorros", attr: "AGI / INT", dt: "A cada 5 pts", desc: "Para sangramentos/penalidades imediatas; +1 por 5 pts em testes contra condições físicas." },
      { title: "Cirurgia", attr: "AGI", dt: "10 / pt pesado/ext.", desc: "Teste prolongado (1h, +1 exaustão); permite recuperar dano pesado/extremo." }
    ],
    teoria: [
      { title: "Diagnóstico (10 min)", attr: "INT", dt: "DT 5–25", desc: "5 comum · 10 usual · 15 incomum · 20 rara · 25 muito rara." },
      { title: "Enfermagem (1h)", attr: "INT", dt: "A cada 5 pts", desc: "+1 por 5 pts no teste de Resistência para recuperar PV no descanso." }
    ]
  },
  artes_perf: {
    name: "Artes Performáticas",
    tags: ["Prática: Básico"],
    summary: "Atuação, música, dança, expressão artística e leitura/simulação de emoções.",
    pratica: [
      { title: "Atuação", attr: "CAR", dt: "Vs Política / Artes", desc: "Esconde trejeitos, imita pessoas ou finge emoções." },
      { title: "Atrair atenção", attr: "PR", dt: "Caos do ambiente", desc: "Faz pessoas no ambiente olharem para você." },
      { title: "Cativar", attr: "CAR", dt: "20 + RM do alvo", desc: "Mantém alvos atentos à sua performance." },
      { title: "Impressionar", attr: "CAR", dt: "15 + RM do alvo", desc: "+1 Impressão (+1 a cada 5 acima). 1×/semana." }
    ],
    teoria: [
      { title: "Reconhecer emoções", attr: "INT", dt: "Vs engano", desc: "Resistência contra mentiras (Política / Artes Performáticas)." }
    ]
  },
  politica: {
    name: "Política",
    tags: ["Prática: Básico · Comum"],
    summary: "Retórica, persuasão, manipulação, coleta de informações sociais e leitura de intenções.",
    pratica: [
      { title: "Convencer / Enganar", attr: "CAR", dt: "Vs Sentir Intenção", desc: "Persuasão baseada em lógica e retórica." },
      { title: "Sentir Intenção", attr: "INT", dt: "Passivo 10+INT+Grad.", desc: "Detecta mentiras, manipulações e fraquezas no argumento." },
      { title: "Animar (5 min)", attr: "CAR", dt: "A cada 5 pts", desc: "Aliados que ouvem recuperam 1 PE por cada 5 pontos." },
      { title: "Recolher informação", attr: "INT / CAR", dt: "DT 5–30 (1h)", desc: "5 popular · 10 conhecido · 15 desconhecido · 20 impopular · 25 infame · 30 odiado." }
    ],
    teoria: []
  },
  subterfugio: {
    name: "Subterfúgio",
    tags: ["Prática"],
    summary: "Arrombamento, escapismo, falsificação, furto e ocultação de objetos.",
    pratica: [
      { title: "Abrir fechadura", attr: "AGI / INT", dt: "15 + 1/100 Comp.", desc: "Ação complexa para destravar trancas mecânicas ou eletrônicas." },
      { title: "Escapada", attr: "AGI", dt: "DT da amarra", desc: "Solta-se de cordas, algemas ou camisas de força." },
      { title: "Falsificação", attr: "AGI", dt: "Variável", desc: "Forja assinaturas, documentos ou cópias." },
      { title: "Ocultar objeto", attr: "INT", dt: "Vs Inv + INT + 5×Tam", desc: "Esconde itens no corpo ou no ambiente." }
    ],
    teoria: []
  },
  profissao: {
    name: "Profissão",
    tags: ["Prática · Livre"],
    summary: "Qualquer ofício manual ou técnico não coberto pelas demais perícias (ferreiro, químico, alfaiate, cozinheiro, etc.).",
    pratica: [
      { title: "Produção", attr: "INT", dt: "Comp. do item", desc: "Teste prolongado (longo) para construir itens do ofício." },
      { title: "Reparo", attr: "INT", dt: "10% Comp./defeito", desc: "Teste prolongado para consertar itens danificados." }
    ],
    teoria: []
  }
};
