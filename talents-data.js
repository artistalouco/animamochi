// talents-data.js — Catálogo estático de Talentos Naturais e Falhas extraído de Peculiaridades.docx (Anomalia).
// Foco: apenas Talentos Naturais (Físico, Mental, Social, Especial) e Falhas (Física, Mental, Sobrenatural).

export const TALENT_CATEGORIES = [
  { key: "fisico", label: "Físico" },
  { key: "mental", label: "Mental" },
  { key: "social", label: "Social" },
  { key: "especial", label: "Especial" }
];

export const FLAW_CATEGORIES = [
  { key: "fisica", label: "Física" },
  { key: "mental", label: "Mental" },
  { key: "sobrenatural", label: "Sobrenatural" }
];

export const EFFECT_FIELDS = [
  { key: "for", label: "FOR" },
  { key: "agi", label: "AGI" },
  { key: "res", label: "RES" },
  { key: "int", label: "INT" },
  { key: "car", label: "CAR" },
  { key: "ess", label: "ESS" },
  { key: "sin", label: "SIN" },
  { key: "pv", label: "PV máx" },
  { key: "pm", label: "PM máx" },
  { key: "pe", label: "PE máx" },
  { key: "rm", label: "RM" },
  { key: "gm", label: "GM" },
  { key: "re", label: "RE" },
  { key: "pr", label: "PR" },
  { key: "mo", label: "MO" },
  { key: "dn", label: "DN" },
  { key: "rd", label: "RD" },
  { key: "pp", label: "PP total" },
  { key: "cargoStr", label: "+FOR Carga" },
  { key: "psychPts", label: "Pts Psic." }
];

const EFFECT_LABEL_MAP = Object.fromEntries(EFFECT_FIELDS.map((f) => [f.key, f.label]));

export const NATURAL_TALENTS = [
  { id: "tal_aliado", kind: "talent", cat: "social", name: "Aliado", cost: 5, repeatable: true, desc: "Aliado fiel (PC duas etapas abaixo, Nível -1, mín. 1)." },
  { id: "tal_analgesia", kind: "talent", cat: "fisico", name: "Analgesia", cost: 5, repeatable: false, desc: "Penalidades por PV reduzido caem pela metade." },
  { id: "tal_anfibio", kind: "talent", cat: "fisico", name: "Anfíbio", cost: 5, repeatable: false, desc: "Respira embaixo d'água e em terra sem penalidades." },
  { id: "tal_aprendiz_apto", kind: "talent", cat: "mental", name: "Aprendiz Apto", cost: 1, repeatable: true, desc: "Converte 1 PC em +2 Pontos de Perícia (PP).", effects: { pp: 2 } },
  { id: "tal_aptidao_natural", kind: "talent", cat: "mental", name: "Aptidão Natural", cost: 1, repeatable: true, desc: "Aumenta em +1 o limite de graduações em uma Perícia escolhida." },
  { id: "tal_aquatico", kind: "talent", cat: "fisico", name: "Aquático", cost: 0, repeatable: false, desc: "Respira na água normalmente, mas sufoca fora dela." },
  { id: "tal_arma_natural", kind: "talent", cat: "fisico", name: "Arma Natural", cost: 3, repeatable: true, desc: "Parte do corpo escolhida causa +2 de dano (cont., perf. ou cort.)." },
  { id: "tal_arma_natural_av", kind: "talent", cat: "fisico", name: "Arma Natural Avançada", cost: 3, repeatable: true, desc: "Adiciona uma Ação Especial à parte modificada por Arma Natural." },
  { id: "tal_armadura_natural", kind: "talent", cat: "fisico", name: "Armadura Natural", cost: 3, repeatable: true, desc: "Redução de Dano natural aumenta em +2.", effects: { rd: 2 } },
  { id: "tal_assustador", kind: "talent", cat: "fisico", name: "Assustador", cost: 3, repeatable: true, desc: "+2 em Fala (Imponência/Sagacidade) e Impressão por aparência intimidadora." },
  { id: "tal_beleza", kind: "talent", cat: "fisico", name: "Beleza", cost: 3, repeatable: true, desc: "+2 em Fala (Charme/Sagacidade) e Impressão com quem possa ser atraído." },
  { id: "tal_berserker", kind: "talent", cat: "fisico", name: "Berserker", cost: 3, repeatable: false, desc: "Em sobrelimite de fúria, ignora penalidades de PV e PE reduzidos." },
  { id: "tal_cabeca_adicional", kind: "talent", cat: "fisico", name: "Cabeça Adicional", cost: 5, repeatable: true, desc: "Cabeça/cérebro extra (divide INT; reduz perda de AGI por Tamanho em 1)." },
  { id: "tal_calma_inabalavel", kind: "talent", cat: "mental", name: "Calma Inabalável", cost: 3, repeatable: false, desc: "+5 em Testes para resistir a medo, fúria e nervosismo." },
  { id: "tal_compostura_perfeita", kind: "talent", cat: "mental", name: "Compostura Perfeita", cost: 3, repeatable: false, desc: "Não sofre penalidades quando inimigo aplica pressão." },
  { id: "tal_concentracao", kind: "talent", cat: "mental", name: "Concentração", cost: 2, repeatable: true, desc: "+5 em Testes de Resistência Mental para manter concentração." },
  {
    id: "tal_contato", kind: "talent", cat: "social", name: "Contato", cost: 1, repeatable: true,
    desc: "Alguém disposto a ajudar dentro de limites razoáveis.",
    tiers: [
      { label: "Insignificante", cost: 1, desc: "Funcionário médio, policial distrital, advogado." },
      { label: "Notável", cost: 3, desc: "Juiz, delegado, jornalista de TV, chefe do crime." },
      { label: "Influente", cost: 5, desc: "Governador, CEO nacional, líder de sindicato." },
      { label: "Figurão", cost: 7, desc: "Presidente de país pequeno ou multinacional bilionária." }
    ]
  },
  { id: "tal_couro_grosso", kind: "talent", cat: "fisico", name: "Couro Grosso", cost: 3, repeatable: true, desc: "+5 em Testes de Resistência contra efeitos de dano pesado e extremo." },
  { id: "tal_defesa_magica", kind: "talent", cat: "especial", name: "Defesa Mágica", cost: 3, repeatable: true, desc: "Guarda Mágica aumenta em +2.", effects: { gm: 2 } },
  {
    id: "tal_destaque_social", kind: "talent", cat: "social", name: "Destaque Social", cost: 1, repeatable: true,
    desc: "Membro oficial/honorário (+20 Impressão com o grupo).",
    tiers: [
      { label: "Local", cost: 1, desc: "Conselho estudantil, microempresa." },
      { label: "Regional", cost: 3, desc: "Cidade, empresa média, universidade." },
      { label: "Estadual", cost: 5, desc: "Estado, grande empresa, rede de universidades." },
      { label: "Nacional", cost: 7, desc: "País, multinacional, grandes órgãos científicos." }
    ]
  },
  { id: "tal_determinado", kind: "talent", cat: "mental", name: "Determinado", cost: 3, repeatable: false, desc: "Resistência Mental (DT 10+5/dano) para ficar com 1 PV em vez de cair (1×/h/Nv)." },
  { id: "tal_diligente", kind: "talent", cat: "mental", name: "Diligente", cost: 3, repeatable: false, desc: "+5 em Resistência Mental para agir além do limite de exaustão." },
  { id: "tal_equilibrio", kind: "talent", cat: "fisico", name: "Equilíbrio", cost: 1, repeatable: true, desc: "Reduz em 1 penalidades por Terreno Desfavorável." },
  { id: "tal_estivador", kind: "talent", cat: "fisico", name: "Estivador", cost: 1, repeatable: true, desc: "Conta FOR +1 para efeito de Carga máxima.", effects: { cargoStr: 1 } },
  {
    id: "tal_famoso", kind: "talent", cat: "social", name: "Famoso", cost: 1, repeatable: false,
    desc: "+10 Impressão com quem te reconhece.",
    tiers: [
      { label: "Restrito", cost: 1, desc: "Nicho pequeno." },
      { label: "Local", cost: 3, desc: "Reconhecido na rua." },
      { label: "Nacional", cost: 5, desc: "Figura notável no país." },
      { label: "Mundial", cost: 7, desc: "Lenda conhecida globalmente." }
    ]
  },
  {
    id: "tal_identidade_falsa", kind: "talent", cat: "social", name: "Identidade Falsa", cost: 1, repeatable: true,
    desc: "Documentos falsos (Investigação/Informática + INT para checar).",
    tiers: [
      { label: "DT 15", cost: 1, desc: "Identidade simples." },
      { label: "DT 20", cost: 3, desc: "Identidade consistente." },
      { label: "DT 25", cost: 5, desc: "Identidade profissional." },
      { label: "DT 30", cost: 7, desc: "Identidade de alto sigilo." }
    ]
  },
  { id: "tal_impressionante", kind: "talent", cat: "fisico", name: "Impressionante", cost: 3, repeatable: true, desc: "Presença aumenta em +3.", effects: { pr: 3 } },
  { id: "tal_incansavel", kind: "talent", cat: "fisico", name: "Incansável", cost: 2, repeatable: true, desc: "RES e RM contam +2 para limite de exaustão." },
  { id: "tal_inquebravel", kind: "talent", cat: "mental", name: "Inquebrável", cost: 3, repeatable: true, desc: "PE máximos aumentam em +10.", effects: { pe: 10 } },
  { id: "tal_maduro", kind: "talent", cat: "mental", name: "Maduro", cost: 1, repeatable: true, desc: "Recebe +2 pontos para distribuir em Atributos Psicológicos.", effects: { psychPts: 2 } },
  { id: "tal_meditacao", kind: "talent", cat: "mental", name: "Meditação", cost: 3, repeatable: false, desc: "Isola sentidos (inconsciente) mas rola 2× Testes de ação mental e pega o maior." },
  {
    id: "tal_membro_adicional", kind: "talent", cat: "fisico", name: "Membro Adicional", cost: 3, repeatable: true,
    desc: "Braço, tentáculo ou cauda funcional adicional.",
    tiers: [
      { label: "Não Manipulador", cost: 1, desc: "+1 para resistir a queda/equilíbrio." },
      { label: "Secundário", cost: 2, desc: "Manipula como membro secundário." },
      { label: "Primário", cost: 3, desc: "+2 FOR para agarrar/manter agarrado." }
    ]
  },
  { id: "tal_memoria_fotografica", kind: "talent", cat: "mental", name: "Memória Fotográfica", cost: 2, repeatable: false, desc: "INT DT 15 para memorizar campo de visão perfeitamente." },
  { id: "tal_mente_aco", kind: "talent", cat: "mental", name: "Mente de Aço", cost: 3, repeatable: false, desc: "PE tratados uma etapa acima para penalidades." },
  { id: "tal_metabolismo_eficiente", kind: "talent", cat: "fisico", name: "Metabolismo Eficiente", cost: 1, repeatable: true, desc: "Tamanho conta -1 para consumo diário de comida/água." },
  { id: "tal_olho_aguia", kind: "talent", cat: "fisico", name: "Olho de Águia", cost: 3, repeatable: false, desc: "Dobra área que pode vigiar sem penalidades." },
  { id: "tal_olho_camaleao", kind: "talent", cat: "fisico", name: "Olho de Camaleão", cost: 5, repeatable: false, desc: "Com 2+ armas de fogo, -5 para atacar 2 alvos ao mesmo tempo." },
  { id: "tal_pes_velozes", kind: "talent", cat: "fisico", name: "Pés Velozes", cost: 3, repeatable: false, desc: "Segundo Passo Tático como ação livre por rodada." },
  { id: "tal_pulmoes_grandes", kind: "talent", cat: "fisico", name: "Pulmões Grandes", cost: 1, repeatable: false, desc: "Reduz pela metade a DT para prender a respiração." },
  { id: "tal_rapido", kind: "talent", cat: "fisico", name: "Rápido", cost: 1, repeatable: true, desc: "Movimento aumenta em +1.", effects: { mo: 1 } },
  { id: "tal_recursos", kind: "talent", cat: "social", name: "Recursos", cost: 1, repeatable: true, desc: "Recebe +5% do dinheiro inicial por sessão por ponto." },
  { id: "tal_reflexos_ageis", kind: "talent", cat: "fisico", name: "Reflexos Ágeis", cost: 3, repeatable: true, desc: "Reação aumenta em +2.", effects: { re: 2 } },
  { id: "tal_resistencia_climatica", kind: "talent", cat: "fisico", name: "Resistência Climática", cost: 2, repeatable: true, desc: "Tolerância à temperatura aumenta em 1 etapa." },
  { id: "tal_resistente", kind: "talent", cat: "fisico", name: "Resistente", cost: 3, repeatable: true, desc: "PV máximo aumenta em +10.", effects: { pv: 10 } },
  { id: "tal_rico", kind: "talent", cat: "social", name: "Rico", cost: 1, repeatable: true, desc: "Dinheiro inicial aumenta em +20% do valor base." },
  { id: "tal_sentido_agucado", kind: "talent", cat: "fisico", name: "Sentido Aguçado", cost: 3, repeatable: true, desc: "Um sentido escolhido torna-se primário." },
  { id: "tal_sentido_especial", kind: "talent", cat: "fisico", name: "Sentido Especial", cost: 3, repeatable: true, desc: "Ecolocalização, eletrocepção, termocepção ou vibrocepção (sentido secundário)." },
  { id: "tal_sentido_melhorado", kind: "talent", cat: "fisico", name: "Sentido Melhorado", cost: 1, repeatable: true, desc: "+2 em Testes de Investigação com um sentido escolhido." },
  { id: "tal_sono_leve", kind: "talent", cat: "fisico", name: "Sono Leve", cost: 1, repeatable: true, desc: "-5 na DT para acordar enquanto dorme." },
  { id: "tal_magico_incomum", kind: "talent", cat: "especial", name: "Talento Mágico Incomum", cost: 3, repeatable: true, desc: "PM máximo aumenta em +10.", effects: { pm: 10 } },
  {
    id: "tal_terreno_pessoal", kind: "talent", cat: "mental", name: "Terreno Pessoal", cost: 1, repeatable: true,
    desc: "+1 em todos os Testes dentro do território escolhido.",
    tiers: [
      { label: "Pequeno", cost: 1, desc: "Uma casa." },
      { label: "Médio", cost: 3, desc: "Uma rua." },
      { label: "Grande", cost: 5, desc: "Um bairro." },
      { label: "Enorme", cost: 7, desc: "Uma cidade pequena." },
      { label: "Colossal", cost: 9, desc: "Uma cidade grande." }
    ]
  },
  { id: "tal_tigre_furioso", kind: "talent", cat: "mental", name: "Tigre Furioso", cost: 3, repeatable: false, desc: "Em sobrelimite de fúria, +2 natural em FOR e AGI." },
  { id: "tal_vontade_ferro", kind: "talent", cat: "mental", name: "Vontade de Ferro", cost: 3, repeatable: true, desc: "Resistência Mental aumenta em +2.", effects: { rm: 2 } }
];

export function emptyTalentBonuses() {
  return {
    for: 0, agi: 0, res: 0, int: 0, car: 0, ess: 0, sin: 0,
    pv: 0, pm: 0, pe: 0, rm: 0, gm: 0, re: 0, pr: 0, mo: 0, dn: 0, rd: 0,
    pp: 0, cargoStr: 0, psychPts: 0,
    talPcCost: 0, talPpCost: 0, flawsPcGain: 0
  };
}

export function computeTalentBonuses(entries) {
  const b = emptyTalentBonuses();
  if (!Array.isArray(entries)) return b;
  for (const en of entries) {
    if (!en) continue;
    const qty = Math.max(1, Math.round(Number(en.qty) || 1));
    const unitCost = Math.max(0, Math.round(Number(en.cost) || 0));
    if (en.kind === "flaw") {
      b.flawsPcGain += unitCost * qty;
    } else if (en.payWith === "pp") {
      b.talPpCost += unitCost * 2 * qty;
    } else {
      b.talPcCost += unitCost * qty;
    }
    if (en.effects && typeof en.effects === "object") {
      for (const f of EFFECT_FIELDS) {
        const val = Number(en.effects[f.key]);
        if (Number.isFinite(val) && val !== 0) {
          b[f.key] += val * qty;
        }
      }
    }
  }
  return b;
}

export function formatEffectsSummary(effects, qty = 1) {
  if (!effects || typeof effects !== "object") return "";
  const parts = [];
  for (const f of EFFECT_FIELDS) {
    const val = Number(effects[f.key]);
    if (!Number.isFinite(val) || val === 0) continue;
    const tot = val * Math.max(1, Math.round(Number(qty) || 1));
    parts.push(`${tot > 0 ? `+${tot}` : tot} ${EFFECT_LABEL_MAP[f.key]}`);
  }
  return parts.join(" · ");
}

export const FLAWS_CATALOG = [
    {
        "id":  "flw_afasia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "AFASIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Você sofre de algum tipo de transtorno linguístico que dificulta sua comunicação. O grau (e tipo) de dificuldade variam de acordo com o preço dessa Falha:",
        "tiers":  [
                      {
                          "label":  "Leve",
                          "cost":  1,
                          "desc":  "Dificuldade leve para formular e compreender discursos ou textos de alto nível. Você sofre uma Penalidade de -2 em todos os Testes de Fala."
                      },
                      {
                          "label":  "Média",
                          "cost":  3,
                          "desc":  "Dificuldade avançada para compreensão e produção de sentenças. Você sofre uma Penalidade de -3 em qualquer Teste que envolva linguagem (seja para compreensão ou produção)."
                      },
                      {
                          "label":  "Pesada",
                          "cost":  5,
                          "desc":  "Dificuldade profunda de comunicação. A personagem é incapaz de concatenar ou mesmo compreender sentenças curtas. Ela deve rolar um Teste de Inteligência a cada vez que tentar passar uma mensagem, seja via escrita ou via fala (DT 20) e sofre uma penalidade de -5 em qualquer Teste que envolva compreensão ou produção de linguagem (já considerados no Teste para produção anteriormente citado)."
                      },
                      {
                          "label":  "Desabilitante",
                          "cost":  7,
                          "desc":  "Afasia total. Você é incapaz de compreender ou produzir linguagem escrita ou falada."
                      }
                  ]
    },
    {
        "id":  "flw_alergia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "ALERGIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Defina uma substância. Se entrar em contato com essa substância, você deverá rolar um Teste de Resistência (DT 15 para contato leve, DT 20 para ingestão, DT 30 para injeção venal). Se falhar nesse Teste, você sofre Enjoo +1, +1 para cada 2 pontos na margem ...",
        "tiers":  [
                      {
                          "label":  "Rara",
                          "cost":  1,
                          "desc":  "Componentes incomuns de remédios, alimentos exóticos"
                      },
                      {
                          "label":  "Comum",
                          "cost":  3,
                          "desc":  "Morfina, analgésicos, carne de porco"
                      },
                      {
                          "label":  "Muito comum",
                          "cost":  5,
                          "desc":  "Aspirinas, saliva de animais, álcool"
                      },
                      {
                          "label":  "Extremamente comum",
                          "cost":  7,
                          "desc":  "água, luz solar, etc."
                      }
                  ]
    },
    {
        "id":  "flw_amn_sia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "AMNÉSIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Você não se recorda de parte do seu passado. Dedique um número de Pontos de Criação (mínimo 3) a essa Falha. O Narrador deve então selecionar uma Falha um número de Falhas cujo custo total seja equivalente à quantidade de Pontos de Criação dedicados a esta ..."
    },
    {
        "id":  "flw_anemia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "ANEMIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando você realizar um Teste Quando passar por uma situação de muito esforço físico ou estresse mental, você deverá passar em um Teste de Resistência (DT 15). Se falhar nesse teste, você fica Exausto +1, +1 para cada 5 pontos na margem de falha."
    },
    {
        "id":  "flw_apagamento",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "APAGAMENTO",
        "cost":  7,
        "repeatable":  false,
        "desc":  "Sua existência é instável, incerta, sua ligação à realidade mantida apenas através do dispêndio de energia mágica. No início de cada hora em que se mantiver ativo, você deve pagar 1 PM/Nível ou sofrer 1d10ep."
    },
    {
        "id":  "flw_apar_ncia_desgrad_vel",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "APARÊNCIA DESGRADÁVEL",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Algo na sua aparência incomoda pessoas - cicatrizes, desequilíbrios, deformidades. O que quer que seja, prejudica a percepção de outros sobre você. Para cada ponto nesta falha, você sofre uma penalidade de -1 em Testes de Fala para influenciar positivamente..."
    },
    {
        "id":  "flw_apatia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "APATIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Você é incapaz de sentir interesse ou motivação quanto a qualquer coisa que seja. Quando colocado diante de uma situação fora do seu habitual, você deve passar em um Teste de Resistência Mental (DT 15) ou reagirá a tudo de forma extremamente passiva, sofren..."
    },
    {
        "id":  "flw_azar",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "AZAR",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Aumenta a Margem de Fracasso de todas as suas ações em 1."
    },
    {
        "id":  "flw_boca_grande",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "BOCA GRANDE",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Durante discussões, você tende a falar sem pensar. Em uma Cena  Social, quando rolar um Teste de Fala, a Tensão gerada por suas ações aumenta em 1."
    },
    {
        "id":  "flw_bravata",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "BRAVATA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Quando tentar fugir de uma batalha ou situação de conflito, você deve rolar um Teste de Resistência Mental (DT 20 - Presença dos inimigos, Max. -10). Caso falhe no Teste, você não poderá fugir. Você pode tentar novamente caso um de seus aliados seja derrota..."
    },
    {
        "id":  "flw_caolho",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "CAOLHO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Você não tem um dos seus olhos. você sofre uma penalidade de -3 em seus Testes de Acerto (-6 quando atacando com armas de longo alcance a partir de seu alcance estendido) e uma penalidade igual em Testes relacionados à visão. Ademais, quando flanqueada pelo..."
    },
    {
        "id":  "flw_cegueira",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "CEGUEIRA",
        "cost":  2,
        "repeatable":  true,
        "desc":  "Você sofre de uma condição que afeta sua visão. Você sofre de Cegueira 1 e esse efeito não pode ser removido a menos que essa falha seja removida. Para cada vez a mais que adquirir essa falha, aumente o limite em 1 até um máximo equivalente à sua Resistência."
    },
    {
        "id":  "flw_c_digo_de_honra",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "CÓDIGO DE HONRA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Estabeleça uma regra qualquer. Se desobedecer a essa regra, você receberá uma Penalidade de -5 em sua Resistência Mental até que realize uma determinada ação de expurgação, definida pelo Narrador. O valor dessa Falha é dado de acordo com a abrangência da re...",
        "tiers":  [
                      {
                          "label":  "Leve",
                          "cost":  1,
                          "desc":  "Não pode matar fêmeas grávidas, não pode andar de carro durante uma sexta-feira treze, não pode fazer compras em dias santos."
                      },
                      {
                          "label":  "Médio",
                          "cost":  3,
                          "desc":  "Não pode matar pessoas, não pode comer carne, não pode usar armas de fogo."
                      },
                      {
                          "label":  "Pesado",
                          "cost":  5,
                          "desc":  "Não pode matar nenhuma criatura viva, não pode ter nenhuma posse além do mínimo necessário para a sua sobrevivência, não pode atacar nenhuma criatura a menos que corra risco de vida."
                      },
                      {
                          "label":  "Muito pesado",
                          "cost":  7,
                          "desc":  "Não pode abrir os próprios olhos, usar um braço e uma perna, mentir, tocar em dinheiro ou armas."
                      }
                  ]
    },
    {
        "id":  "flw_complexo_de_inferioridade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "COMPLEXO DE INFERIORIDADE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Sua impressão sobre outras pessoas sempre te coloca numa posição de inferioridade. Aumente a Impressão que você tem de todas as outras pessoas em 10."
    },
    {
        "id":  "flw_compulsividade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "COMPULSIVIDADE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando em situações sociais, você deve rolar um Teste de Resistência Mental (DT 20 - Presença dos interactantes, Max. -10). Se falhar, ela irá agir agressivamente durante toda essa interação social, ofendendo um ou todos os envolvidos."
    },
    {
        "id":  "flw_controlador",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "CONTROLADOR",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Você não aceita que as coisas sejam de um jeito que não o seu. Quando outro personagem discordar de você ou recusar seus planos, você deve passar em um Teste de Resistência Mental (DT 20 - Presença do outro personagem) ou irá se recusar a cooperar e insisti..."
    },
    {
        "id":  "flw_covardia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "COVARDIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Quando diante de uma situação de perigo, você passar deve rolar em um Teste de Resistência Mental (DT 15 + Presença dos inimigos, max. +10) ou. Caso falhe, você sofre Medo +1, +1 para cada 5 pontos na margem de fracasso. Esse efeito permanece pela duração d..."
    },
    {
        "id":  "flw_daltonismo",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "DALTONISMO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem é incapaz de enxergar em algum espectro de cor, seja verde, azul ou vermelho."
    },
    {
        "id":  "flw_decad_ncia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "DECADÊNCIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Essa falha funciona como Necessidade, exceto que ao invés de sofrer penalidades, você sofrerá 1d6vt por hora se passar mais de 1h/[Resistência] sem ingerir a substância selecionada. Dano sofrido desse modo ignora todo tipo de redução de dano e não pode ser ..."
    },
    {
        "id":  "flw_d_ficit_de_aten_o",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DÉFICIT DE ATENÇÃO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "O personagem sofre uma Penalidade de -2 em Testes de Inteligência para realizar tarefas de longa duração (como ler livros, procurar algo num espaço grande, etc.)."
    },
    {
        "id":  "flw_del_rios_de_grandeza",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DELÍRIOS DE GRANDEZA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando quer que seja posta diante de uma situação de perigo, você deve rolar um Teste de Resistência Mental (DT 20 - Presença da ameaça, Max. -10) ou desconsiderará o perigo, tratando a situação como algo casual ou pouco importante."
    },
    {
        "id":  "flw_depend_ncia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DEPENDÊNCIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Incapaz de estar sozinha, você busca continuamente pela atenção e cuidado de outros. Quando sozinha, você sofre uma penalidade de -5 em todos os Testes feitos para realizar ações de longa duração e de -3 (não cumulativa) em todas as outras ações."
    },
    {
        "id":  "flw_derrotista",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DERROTISTA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "A personagem tem todas as penalidades de PE baixo dobradas."
    },
    {
        "id":  "flw_desconfian_a",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DESCONFIANÇA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "A personagem sofre com uma enorme dificuldade em confiar em outras pessoas. Quando quer que você esteja interagindo com uma pessoa com a qual não seja familiar, role um Teste de Resistência Mental (DT 20 - Presença da pessoa). Se falhar nesse Teste, você ag..."
    },
    {
        "id":  "flw_desequil_brio",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "DESEQUILÍBRIO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A personagem sofre uma penalidade de -3 em qualquer Teste que precise rolar para se manter de pé ou qualquer outra situação onde equilíbrio seja importante."
    },
    {
        "id":  "flw_desmaio",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "DESMAIO",
        "cost":  7,
        "repeatable":  false,
        "desc":  "Em situações de emoções extremas (como durante batalhas ou eventos sociais muito adversos), você deve passar em um Teste de Resistência (DT 16) ou desmaiar, permanecendo inconsciente por uma hora para cada ponto em sua margem de falha."
    },
    {
        "id":  "flw_desnorteamento",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "DESNORTEAMENTO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A personagem sofre uma penalidade de -5 em qualquer Teste que precise realizar para encontrar o caminho para algum lugar."
    },
    {
        "id":  "flw_desordem_de_estresse_p_s_traum_tico",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DESORDEM DE ESTRESSE PÓS-TRAUMÁTICO",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Defina um evento focal da história da personagem. Toda vez que for exposta a algo que se relacione com ou lembre esse evento, mesmo que indiretamente, você deverá rolar um Teste de Resistência Mental (DT 15 para menção indireta, 18 para menção direta, 20 po..."
    },
    {
        "id":  "flw_dislexia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "DISLEXIA",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Você sofre uma penalidade de -5 em todos os Testes realizados para ações que envolvam leitura."
    },
    {
        "id":  "flw_dor_cr_nica",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "DOR CRÔNICA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando fazendo algum esforço físico intenso, você deve passar em um Teste de Resistência (DT 18) ou passará a sofrer, por uma hora por ponto em sua margem de falha, uma penalidade de -3 em todos os seus Testes."
    },
    {
        "id":  "flw_egocentria",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "EGOCENTRIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando você for posta diante de uma escolha onde deve priorizar a si mesma ou a outra pessoa, role um Teste de Resistência Mental (DT 20 - Presença da outra pessoa). Se você falhar no Teste, ela deve seguir o curso de ação que priorize a ela mesma."
    },
    {
        "id":  "flw_entorpecimento",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "ENTORPECIMENTO",
        "cost":  7,
        "repeatable":  false,
        "desc":  "O sistema nervoso da personagem é incapaz de responder corretamente a estímulos. Sensações físicas discretas, como toque, calor e frio escapam a ela, fazendo com que ela incorra uma Penalidade de -5 em todos os Testes que exigirem precisão de movimento e ma..."
    },
    {
        "id":  "flw_esquecimento",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "ESQUECIMENTO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem sofre uma Penalidade de -5 em Testes para tentar recuperar informações de sua memória."
    },
    {
        "id":  "flw_esquizofrenia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "ESQUIZOFRENIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "A qualquer momento do jogo, o Narrador (ou outro jogador), pode começar a falar com você e indicar que ele tome determinadas ações. Você deve então passar por um Teste de Resistência Mental (DT 15) ou irá obedecer às sugestões dadas."
    },
    {
        "id":  "flw_fadiga_cr_nica",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "FADIGA CRÔNICA",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A cada dia em que não dormir pelo menos oito horas, você sofre penalidade física de -1 em seu bônus de Resistência. Essa Penalidade é cumulativa por noites seguidas e só pode ser removida se você dormir. A cada oito horas dormidas, a penalidade é reduzida e..."
    },
    {
        "id":  "flw_falta_de_jeito",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "FALTA DE JEITO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A personagem sofre penalidade de -3 pontos em todos os Testes de Agilidade feitos para manipular objetos com um Nível alto de precisão (mas não em Testes de Acerto)."
    },
    {
        "id":  "flw_ferida_antiga",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "FERIDA ANTIGA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem tem uma ferida em um de seus membros. Quando rolando um Teste que envolva o uso desse membro, ela sofrerá uma penalidade de -2 em seu resultado final."
    },
    {
        "id":  "flw_fobia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "FOBIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Defina um foco de medo, seja um objeto, uma condição ou tipo de criatura. Quando exposto ao objeto desse medo, você deve rolar um Teste de Resistência Mental (DT 15, +1 para cada fonte adicional, até um máximo de +10). Se falhar, sofre medo +1, +1 para cada..."
    },
    {
        "id":  "flw_fobia_social",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "FOBIA SOCIAL",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando estiver em uma Cena Social, você sofre a Tensão atual como uma Penalidade nos Testes de Fala e Ações sociais que rolar."
    },
    {
        "id":  "flw_fotossensibilidade",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "FOTOSSENSIBILIDADE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Para cada categoria de luz acima de 2, você sofre -2 em seus Testes de Acerto e Defesa."
    },
    {
        "id":  "flw_fragilidade",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "FRAGILIDADE",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Para cada ponto nessa falha, todo o dano sofrido por você aumenta em 1."
    },
    {
        "id":  "flw_f_ria",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "FÚRIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Quando sofrer dano mental, você deve passar por um Teste de Resistência Mental (DT 20 - Presença do agressor, Max. -10). Se falhar, você perderá seu autocontrole, ficando enfurecido +1, +1 para cada 5 pontos na margem de falha. Esse efeito dura até o final ..."
    },
    {
        "id":  "flw_gan_ncia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "GANÂNCIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando se ver diante da oportunidade de obter algo valioso (seja financeiramente valioso ou valioso de outro modo), você deve passar em um Teste de Resistência Mental (DT 15) ou irá se jogar atrás da oportunidade de lucro."
    },
    {
        "id":  "flw_geas",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "GEAS",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Essa Falha funciona como Maldição, exceto que ao invés de ter uma ação que você é proibido de realizar, você tem uma ação que é obrigado a realizar quando a chance se apresenta. A ação que precisa ser realizada deve ser algo complexo, que exija, no mínimo, ...",
        "tiers":  [
                      {
                          "label":  "Raro",
                          "cost":  1,
                          "desc":  "Sacrificar uma pessoa a cada Eclipse."
                      },
                      {
                          "label":  "Comum",
                          "cost":  3,
                          "desc":  "Rezar toda vez que passar diante de uma igreja."
                      },
                      {
                          "label":  "Muito comum",
                          "cost":  5,
                          "desc":  "Cantar uma canção em voz alta a cada vez que entrar num ambiente fechado."
                      },
                      {
                          "label":  "Constante",
                          "cost":  7,
                          "desc":  "Cumprimentar todas as pessoas por quem passar."
                      }
                  ]
    },
    {
        "id":  "flw_h_bito",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "HÁBITO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Um hábito é uma pequena compulsão subconsciente de uma personagem, um gesto ou ação simples que ela faz dadas certas condições, como arrumar coisas que estão desorganizadas ou girar moedas. Um jogador deve definir o hábito da personagem e, quando exposto a ..."
    },
    {
        "id":  "flw_h_bito_sombr_o",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "HÁBITO SOMBRÍO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem possui um vício mental em determinada atividade ilegal. A cada dia que passar sem realizar essa atividade, você deverá passar em um Teste de Resistência Mental (DT 13) ou terá sua Resistência Mental reduzida em 1 até que se entregue a seu hábit...",
        "tiers":  [
                      {
                          "label":  "Leve",
                          "cost":  1,
                          "desc":  "Furtos, depredação, ameaças, etc."
                      },
                      {
                          "label":  "Grave",
                          "cost":  3,
                          "desc":  "Agressão física, bullying, assalto a mão armada."
                      },
                      {
                          "label":  "Hediondo",
                          "cost":  5,
                          "desc":  "Homicídio, estupro, sequestro, tortura."
                      },
                      {
                          "label":  "Desumano",
                          "cost":  7,
                          "desc":  "Homicídios em massa, canibalismo, infanticídio."
                      }
                  ]
    },
    {
        "id":  "flw_hemofilia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "HEMOFILIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Se você sofrer dano e começar a sangrar, o sangramento não irá se interromper a menos que ela seja alvo de um Teste de Enfermagem: Primeiros Socorros (DT 20). A qualquer momento em que sofra dano cortante ou penetrante, você deve passar um Teste de Resistên..."
    },
    {
        "id":  "flw_hesita_o",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "HESITAÇÃO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Caso você entre numa situação de combate, no começo de cada rodada, ela precisará passar por um Teste de Resistência Mental (DT 20 - Presença dos inimigos, Max. -10). Se falhar nesse Teste, você não poderá tomar ações ofensivas nessa rodada, embora possa us..."
    },
    {
        "id":  "flw_hipersensibilidade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "HIPERSENSIBILIDADE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Em face de situações de violência extrema ou tragédia, você deve passar por Teste de Resistência Mental (DT 20). Se falhar, ela ficará chocada e amedrontada por um minuto por ponto em sua margem de falha."
    },
    {
        "id":  "flw_identidade_dissociada",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "IDENTIDADE DISSOCIADA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "A personagem apresenta múltiplas personalidades consideravelmente diferentes. Selecione um Gatilho. Quando o gatilho acontecer, role de Resistência Mental (DT 16). Caso falhe no teste, você irá passar para uma personalidade alternativa até que o Narrador pr..."
    },
    {
        "id":  "flw_idolatria",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "IDOLATRIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Defina um indivíduo ou grupo de indivíduos como foco dessa Falha. A impressão da personagem sobre esse indivíduo aumenta em 30. O personagem será incapaz de negar qualquer comando dado pelo foco dessa Falha, mesmo que esse esteja em detrimento de seu intere..."
    },
    {
        "id":  "flw_impulsividade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "IMPULSIVIDADE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Toda vez que estiver em uma situação de risco (seja qual for a natureza desse risco), você deve passar por um Teste de Resistência Mental (DT 20 - Presença dos inimigos, Max. -10). Caso falhe no Teste, você deverá fazer algo estúpido. Numa batalha, isso pod..."
    },
    {
        "id":  "flw_incompatibilidade_m_gica",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "INCOMPATIBILIDADE MÁGICA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Toda vez que utilizar PM, você sofrerá dano vital equivalente ao PM consumido."
    },
    {
        "id":  "flw_incompet_ncia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INCOMPETÊNCIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem recebe uma penalidade de -8 em Testes de uma determinada Perícia. Essa Falha pode ser adquirida diversas vezes, cada vez para uma Perícia diferente."
    },
    {
        "id":  "flw_inimigos",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "INIMIGOS",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Social Por qualquer razão que seja, um grupo de pessoas não gosta da personagem e irá tentar atrapalhá-la sempre que puder. Diferente de um Nemesis, Inimigos não irão dedicar toda sua vida e recursos a caçar você, mas muito possivelmente manterão uma parte ...",
        "tiers":  [
                      {
                          "label":  "Moderadamente poderoso",
                          "cost":  1,
                          "desc":  "Policiais de uma cidade, um pequeno grupo de caçadores, membros importantes de uma Universidade."
                      },
                      {
                          "label":  "Poderoso",
                          "cost":  3,
                          "desc":  "A polícia federal de um país, uma grande empresa, um grupo médio de caçadores bem treinados."
                      },
                      {
                          "label":  "Muito poderoso",
                          "cost":  5,
                          "desc":  "agências internacionais, megacorporações, uma poderosa facção criminosa, todos os acadêmicos de um país."
                      },
                      {
                          "label":  "Extremamente poderoso",
                          "cost":  7,
                          "desc":  "Uma corte de demônios e todos os seus servos, uma gigantesca rede criminosa, toda a máquina administrativa de um estado."
                      }
                  ]
    },
    {
        "id":  "flw_inoc_ncia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INOCÊNCIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Você sofre uma Penalidade de -3 em seus Testes de Fala feitos para resistir à ação de outra pessoa."
    },
    {
        "id":  "flw_insensibilidade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INSENSIBILIDADE",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Você sofre uma Penalidade de -5 em Testes de fala quando iniciando uma ação de fala ou quando rolando Testes de Política para influenciar um alvo positivamente."
    },
    {
        "id":  "flw_inst_vel",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INSTÁVEL",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Reduza seu PE Máximo em 5."
    },
    {
        "id":  "flw_intemperan_a",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INTEMPERANÇA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando sofrer dano físico ou mental, você deve passar em um Teste de Resistência Mental (DT 10, +1 para cada 2 pontos de dano sofrido) ou sofrer Fúria +1."
    },
    {
        "id":  "flw_intoler_ncia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "INTOLERÂNCIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Você tem um preconceito extremo em relação a determinado grupo de pessoas. Quando estiver interagindo com pessoas desse grupo, você deve passar em um Teste de Resistência Mental (DT 20 - Presença dos alvos, Max: -10) ou irá tentar atacar (verbal ou fisicame...",
        "tiers":  [
                      {
                          "label":  "Pequeno",
                          "cost":  1,
                          "desc":  "Povos Roma, membros de um determinado partido político, comunistas, puritanos e albinos."
                      },
                      {
                          "label":  "Médio",
                          "cost":  3,
                          "desc":  "Classe média alta, juízes de futebol e povos indígenas."
                      },
                      {
                          "label":  "Grande",
                          "cost":  5,
                          "desc":  "Agentes do estado, estrangeiros, advogados."
                      },
                      {
                          "label":  "Enorme",
                          "cost":  7,
                          "desc":  "Negros, mulheres, pobres."
                      }
                  ]
    },
    {
        "id":  "flw_lento",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "LENTO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Para cada ponto nesta falha, reduza seu movimento em 2."
    },
    {
        "id":  "flw_liga_o_vital",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "LIGAÇÃO VITAL",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Você tem uma conexão vital com outra pessoa. Selecione outro personagem. Caso esse outro personagem morra, você também morre. Esse Talento não implica uma ligação recíproca, de modo que, por padrão, a sua morte não implica na morte daquele com quem ela tem ...",
        "tiers":  [
                      {
                          "label":  "Poderoso",
                          "cost":  1,
                          "desc":  "Indivíduo alvo é mais poderoso que você."
                      },
                      {
                          "label":  "Igual",
                          "cost":  3,
                          "desc":  "Indivíduo é tão poderoso quanto você."
                      },
                      {
                          "label":  "Fraco",
                          "cost":  5,
                          "desc":  "Indivíduo é mais fraco que você."
                      },
                      {
                          "label":  "Indefeso",
                          "cost":  7,
                          "desc":  "Indivíduo é extremamente fraco e indefeso."
                      }
                  ]
    },
    {
        "id":  "flw_lobo_solit_rio",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "LOBO SOLITÁRIO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Durante uma Cena de conflito em que você estiver trabalhando junto com outras pessoas, você sofre uma penalidade de 5 em Testes de Resistência Mental."
    },
    {
        "id":  "flw_psicose",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "PSICOSE",
        "cost":  3,
        "repeatable":  false,
        "desc":  "No início de uma cena, role um Teste de Resistência Mental (DT 20). Se falhar nesse Teste, você tem um surto psicótico e sofre Dano mental equivalente à margem de falha."
    },
    {
        "id":  "flw_lux_ria",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "LUXÚRIA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "No início de uma cena, role um teste de Resistência mental (DT 15). Se falhar nesse Teste, você sofre uma penalidade de -2 em seus Testes Mentais e uma penalidade adicional de -1 para resistir a Ações de Fala feitas com Charme. Essas penalidades aumentam em..."
    },
    {
        "id":  "flw_maldi_o",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "MALDIÇÃO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "“ Falha sobrenatural Em algum momento de sua vida, você foi amaldiçoado por alguém. Ao adquirir essa falha, defina uma ação proibida. Você é incapaz de se forçar a realizar essa ação. Caso você seja forçado por alguém a realizar a ação proibida, você sofre ...",
        "tiers":  [
                      {
                          "label":  "Rara",
                          "cost":  1,
                          "desc":  "Não pode jogar em casinos, entrar em Igrejas em noites de lua cheia, falar com demônios, etc."
                      },
                      {
                          "label":  "Comum",
                          "cost":  3,
                          "desc":  "Não pode usar medicamentos para dor de cabeça, recusar ofertas de comidas, cruzar corpos de água móvel, etc."
                      },
                      {
                          "label":  "Muito comum",
                          "cost":  5,
                          "desc":  "Não pode trabalhar por dinheiro, entrar em casas sem ser convidado por alguém que mora nela, entrar em veículos automotivos."
                      },
                      {
                          "label":  "Constante",
                          "cost":  7,
                          "desc":  "Não pode estar a menos de quinze centímetros do chão, sair de casa durante o dia, tocar ou ser tocado por outros seres da mesma espécie."
                      }
                  ]
    },
    {
        "id":  "flw_medo_profundo",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "MEDO PROFUNDO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Quando precisar rolar um Teste de Resistência Mental para resistir a efeitos de medo ou quando precisar rolar Testes de Fala para resistir a ameaças, você sofre -3 no resultado final do Teste."
    },
    {
        "id":  "flw_megalomania",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "MEGALOMANIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Você nunca aceita fazer as coisas de maneira simples. Quando estiver executando uma ação, você sempre tenta fazer isso da maneira mais dramática e chamativa que o normal. Aumente em 2 a Dificuldade de todos os Testes de Perícia que realizar."
    },
    {
        "id":  "flw_membro_ausente",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "MEMBRO AUSENTE",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem não tem um de seus membros, o que lhe causa algumas penalidades. Essa Falha pode ser adquirida várias vezes para membros diferentes. O valor dessa Falha é dado de acordo com o membro afetado:",
        "tiers":  [
                      {
                          "label":  "Mão",
                          "cost":  1,
                          "desc":  "Por padrão, essa é a mão não-dominante. Você sofre uma penalidade de -3 em Testes para agarrar um oponente, para manter um oponente agarrado e em Testes de Perícia e Atributos que exijam o uso de ambas as mãos."
                      },
                      {
                          "label":  "Pé",
                          "cost":  1,
                          "desc":  "Seu movimento cai para a metade de seu valor normal."
                      },
                      {
                          "label":  "Braço",
                          "cost":  2,
                          "desc":  "Além das Penalidades listadas para a ausência de uma mão, você também sofre uma penalidade de -5 quando rolando Testes de Atletismo ou quando está em terreno desfavorável."
                      },
                      {
                          "label":  "Perna",
                          "cost":  2,
                          "desc":  "Você não pode correr e seu movimento é reduzido pela metade."
                      }
                  ]
    },
    {
        "id":  "flw_miseric_rdia_universal",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "MISERICÓRDIA UNIVERSAL",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A cada vez em que estiver diante de uma situação em que precisar matar uma criatura, você deve passar em um Teste de Resistência Mental (DT 15 + Presença do alvo) ou não conseguirá ir adiante com o assassinato."
    },
    {
        "id":  "flw_mudez",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "MUDEZ",
        "cost":  3,
        "repeatable":  false,
        "desc":  "A personagem é completamente incapaz de falar ou se comunicar vocalmente."
    },
    {
        "id":  "flw_narcisismo",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "NARCISISMO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Em qualquer situação, você precisa ser o centro das atenções. Quando numa situação social em que outra pessoa estiver chamando atenção ou se destacando mais do que você, role um Teste de Resistência Mental (DT 20 - Presença da outra pessoa). Se falhar nesse..."
    },
    {
        "id":  "flw_narcolepsia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "NARCOLEPSIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Após realizar esforço físico exaustivo ou quando realizando esforço mental de longa duração, você deverá passar em um Teste de Resistência Mental (DT 15). Se falhar, você irá ficar adormecida por um minuto por ponto em sua margem de falha."
    },
    {
        "id":  "flw_n_useas",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "NÁUSEAS",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando fizer esforço físico extremo (como em qualquer situação em que precise rolar um Teste de Resistência) ou quando diante de uma cena chocante de violência ou degradação, você deve rolar um Teste de Resistência (DT 15 ou DT equivalente à DT do Teste de ..."
    },
    {
        "id":  "flw_necessidade",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "NECESSIDADE",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Defina uma substância. A cada 1h/[Resistência], você deve ingerir essa substância ou receberá uma penalidade natural de -1 em seus Atributos físicos e mentais. O valor dessa Falha é determinado a partir da raridade da substância que se deve consumir, de aco...",
        "tiers":  [
                      {
                          "label":  "Comum",
                          "cost":  1,
                          "desc":  "Medicamentos de ampla produção, um tipo específico de alimento."
                      },
                      {
                          "label":  "Incomum ou ilegal",
                          "cost":  3,
                          "desc":  "Medicamentos de produção controlada, sangue humano, alimentos raros (como trufas)."
                      },
                      {
                          "label":  "Raro",
                          "cost":  5,
                          "desc":  "Substâncias produzidas em locais específicos do mundo e em pouca quantidade, meteoritos, sangue de dragão."
                      }
                  ]
    },
    {
        "id":  "flw_nega_o",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "NEGAÇÃO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Quando colocada diante de acusações contra sua pessoa, você deve passar em um Teste de Resistência Mental (DT 20 - Presença do acusador, Max. -10) ou tentará justificar a situação mentindo, transferindo a culpa ou usando qualquer tática que estiver ao seu a..."
    },
    {
        "id":  "flw_nemesis",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "NEMESIS",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Social Existe um indivíduo que se dedica ativamente a caçar e destruir, seja fisicamente ou socialmente, você. Essa pessoa tem a ruína da personagem como uma de suas grandes prioridades, investindo continuamente um esforço físico, mental, social e monetário...",
        "tiers":  [
                      {
                          "label":  "Fraco",
                          "cost":  1,
                          "desc":  "O Nemesis é mais fraco que você. O narrador deve criar o Nemesis como uma personagem dois Níveis abaixo da personagem (mas nunca com um Nível abaixo de 1) ou do mesmo Nível, mas criado com 0,75x os Pontos de Criação da personagem que opõe."
                      },
                      {
                          "label":  "Igual",
                          "cost":  3,
                          "desc":  "O Nemesis é tão poderoso quanto você. Esses são criados com o mesmo Nível e quantidade de Pontos de Criação que você."
                      },
                      {
                          "label":  "Poderoso",
                          "cost":  5,
                          "desc":  "O Nemesis é mais poderoso que você. Trata-se de um inimigo terrível, podendo ser criado como um adversário três Níveis acima da personagem ou com 1,5x dos seus Pontos de Criação e com mais recursos e equipamentos do que você que esse Nemesis antagoniza."
                      },
                      {
                          "label":  "Implacável",
                          "cost":  7,
                          "desc":  "Nesse ponto, o Nemesis é um verdadeiro pesadelo encarnado. Sendo criado cinco Níveis a mais que seu inimigo e com o dobro de seus Pontos de Criação. Além disso, você conta com recursos financeiros e equipamentos muito superiores ao de seu alvo."
                      }
                  ]
    },
    {
        "id":  "flw_orgulho",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "ORGULHO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando desafiado por alguém, você deve rolar um Teste de Resistência Mental (DT 10 + Presença do agressor, Max. +10). Se falhar no Teste, você deverá aceitar o desafio."
    },
    {
        "id":  "flw_paix_o_obsessiva",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "PAIXÃO OBSESSIVA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Você tem alguém ou algo por quem sente uma paixão extrema e desmedida. Caso um indivíduo se aproxime emocionalmente do alvo de sua obsessão ou em qualquer outra situação em que sinta (ou imagine) existir uma ameaça para seu relacionamento ou para a seguranç..."
    },
    {
        "id":  "flw_p_ria",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "PÁRIA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Social A personagem vive numa sociedade onde é rejeitada e detestada. Essa falha pode indicar tanto algo advindo de alguma condição natural da personagem (como uma minoria racial), alguma escolha de estilo de vida (como um criminoso) ou de algum acontecimen...",
        "tiers":  [
                      {
                          "label":  "Pequeno",
                          "cost":  1,
                          "desc":  "Um grupo pequeno e/ou pouco influente, como um conclave de professores, um grupo de lojistas, moradores de um condomínio, etc."
                      },
                      {
                          "label":  "Médio",
                          "cost":  3,
                          "desc":  "Um grupo médio e/ou influente, como os policiais de uma região, os habitantes de um de um determinado bairro, uma família influente numa região, etc."
                      },
                      {
                          "label":  "Grande",
                          "cost":  5,
                          "desc":  "Um grupo grande e/ou muito influente, como todos os habitantes de um estado, todos os policiais ou juízes do país, advogados, etc."
                      },
                      {
                          "label":  "Global",
                          "cost":  7,
                          "desc":  "Virtualmente todos aqueles país onde você vive, desde os mais pobres até a elite ou um grupo com alcance mundial."
                      }
                  ]
    },
    {
        "id":  "flw_paralisia",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "PARALISIA",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Um dos membros da personagem não pode ser movido por ela. No caso de um ser humanoide, esses são os braços e pernas, mas para seres com outros tipos de membros, como tentáculos e asas, esses podem ser selecionados para essa falha. No caso de uma perna, você..."
    },
    {
        "id":  "flw_pesadelos",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "PESADELOS",
        "cost":  3,
        "repeatable":  false,
        "desc":  "A personagem tem pesadelos constantes que a impedem de dormir adequadamente. A cada noite, você deve rolar um Teste de Resistência Mental (DT 18) ou sofrerá de Pesadelos que te impedirão de dormir adequadamente."
    },
    {
        "id":  "flw_ponto_fraco",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "PONTO FRACO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Uma parte de seu corpo é particularmente sensível a dano. Selecione uma parte de seu corpo. Todo dano sofrido por essa parte é considerado crítico. O valor dessa falha é dado de acordo com a parte selecionada, como na lista a seguir: Cabeça: 5 Tronco: 3 Órg..."
    },
    {
        "id":  "flw_psicopatia",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "PSICOPATIA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Você sofre de transtornos mentais que te impedem de identificar o certo e o errado. Quando diante de uma situação em que tomar uma atitude desumana, cruel ou vil lhe der alguma vantagem, você deverá rolar um Teste de Resistência Mental (DT 16) ou tomará ess..."
    },
    {
        "id":  "flw_repulsa",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "REPULSA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "A personagem possui um desprezo profundo e patológico por determinadas atividades ou objetos cuja simples menção é suficiente para irritá-la. Quando colocada diante da fonte de sua repulsa, você deve passar em um Teste de Resistência Mental (DT 20) ou reage...",
        "tiers":  [
                      {
                          "label":  "Raro",
                          "cost":  1,
                          "desc":  "Objetos ou situações que dificilmente serão encontradas por uma personagem em seu dia-a-dia."
                      },
                      {
                          "label":  "Comum",
                          "cost":  3,
                          "desc":  "Objetos e situações que, embora não constantes, provavelmente serão encontradas pela personagem algumas vezes por semana."
                      },
                      {
                          "label":  "Muito comum",
                          "cost":  5,
                          "desc":  "Objetos e situações que você inevitavelmente encontrará uma ou duas vezes por dia."
                      }
                  ]
    },
    {
        "id":  "flw_riso_compulsivo",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "RISO COMPULSIVO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Quando você sofrer dano mental, role um Teste de Resistência Mental (DT 10+Dano sofrido). Se falhar, você começa a rir sem controle pelo restante da cena."
    },
    {
        "id":  "flw_sadismo",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "SADISMO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Em situações em que tiver a chance de causar alguma dor ou prejuízo a outra pessoa, você deve rolar um Teste de Resistência Mental (DT 20 - Presença da pessoa, Max. -10). Se falhar, você cede ao impulso de machucar essa pessoa, seja fisicamente ou psicologi..."
    },
    {
        "id":  "flw_segredo",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "SEGREDO",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Social de 3 pontos Há algo sobre você que você precisa esconder a todo preço. Todos aqueles que sabem do segredo da personagem podem usar essa informação para receber um bônus de +5 em Testes de fala feitos contra ela."
    },
    {
        "id":  "flw_sensibilidade_auditiva",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "SENSIBILIDADE AUDITIVA",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando em ambientes barulhentos (como festas ou grandes aglomerações urbanas), você deve passar em um Teste de Resistência Mental (DT 15 ou 20, de acordo com o grau de barulho) ou sofrer dispersão +1, +1 para cada 5 pontos na margem de falha."
    },
    {
        "id":  "flw_s_ndrome_de_m_rtir",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "SÍNDROME DE MÁRTIR",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Quando precisar tomar uma decisão na qual poderá colocar o bem-estar de outra pessoa acima do seu, você deverá passar em um Teste de Resistência Mental (DT 10 + Presença do outro) ou terá obrigatoriamente que tomar a decisão que for melhor para a outra pessoa."
    },
    {
        "id":  "flw_s_ndrome_do_p_nico",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "SÍNDROME DO PÂNICO",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Enquanto estiver no meio de um número grande de pessoas, como uma aglomeração ou uma multidão, você sofre uma penalidade de -3 em todos os seus Testes."
    },
    {
        "id":  "flw_super_sinceridade",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "SUPER SINCERIDADE",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Quando tiver que mentir, você deve passar em um Teste de Resistência Mental (DT 15 + Presença do alvo da mentira), caso contrário irá, obrigatoriamente, falar a verdade."
    },
    {
        "id":  "flw_suporte_de_vida",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "SUPORTE DE VIDA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Alguma condição física anormal afeta você, impedindo que ela possa sequer continuar viva sem aparelhagem específica. Essa aparelhagem deve ser uma estrutura complexa e não móvel, como máquinas hospitalares ou tanques de oxigênio, à qual você deve se manter ..."
    },
    {
        "id":  "flw_surdez",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "SURDEZ",
        "cost":  1,
        "repeatable":  false,
        "desc":  "“Desculpe, eu não ouvi nada”. Física, 3 pontos Você não tem audição, de modo que não é capaz de captar qualquer tipo de estímulo sonoro."
    },
    {
        "id":  "flw_temer_rio",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "TEMERÁRIO",
        "cost":  5,
        "repeatable":  false,
        "desc":  "No começo de um confronto, seja uma batalha, debate ou cena social, você deve rolar um Teste de Resistência Mental (DT 20, menos a Presença mais alta do inimigo, -1 para cada inimigo adicional). Se falhar nesse Teste, você deve impor algum tipo de desvantag..."
    },
    {
        "id":  "flw_timidez",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "TIMIDEZ",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Em qualquer situação em que seja o centro das atenções, você deve passar em um Teste de Resistência Mental (DT 15 para grupos pequenos, 20 para grupos médios e 25 para grupos grandes) ou ficar Nervoso 1, +1 para cada cinco pontos na margem de falha."
    },
    {
        "id":  "flw_tique",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "TIQUE",
        "cost":  2,
        "repeatable":  false,
        "desc":  "Quando tenta mentir, você faz algum gesto não intencional, como coçar o nariz ou desviar os olhos, que pode ser percebido por outras personagens com um Teste de Inteligência (DT 10)."
    },
    {
        "id":  "flw_tontura_de_movimento",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "TONTURA DE MOVIMENTO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando se movendo (ou sendo movido) a uma velocidade maior que sua Taxa de Movimento em corrida, você deve passar em um Teste de Resistência (DT 10 + 1 para cada 10 metros em que a velocidade superar a Taxa de Movimento) ou ficará enjoada por todo o período..."
    },
    {
        "id":  "flw_vendeta",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "VENDETA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Por alguma razão, você possui um desejo profundo e irrefreável de acertar uma dívida com outro indivíduo ou grupo de indivíduos e nada vai pará-lo até que consiga. você deve escolher um alvo para essa Falha e então, sempre que tiver a oportunidade de prejud...",
        "tiers":  [
                      {
                          "label":  "Fraco",
                          "cost":  1,
                          "desc":  "Um indivíduo ou grupo de indivíduos com pouco poder e/ou influência (o dono de uma loja, um professor de escola, uma família pobre)."
                      },
                      {
                          "label":  "Médio",
                          "cost":  3,
                          "desc":  "Um grupo ou indivíduo com poder ou influência razoáveis (um juiz, uma milícia de policiais, um vampiro antigo)."
                      },
                      {
                          "label":  "Poderoso",
                          "cost":  5,
                          "desc":  "Um grupo de indivíduos ou um indivíduo com poder e/ou influência extensas e muitos recursos (o governador de um estado, uma empresa de segurança, a máfia."
                      },
                      {
                          "label":  "Muito poderoso",
                          "cost":  7,
                          "desc":  "Uma organização influente e poderosa, com vínculos profundos ou um único indivíduo de poder fenomenal (um monstro ancestral, o presidente de um país, um exército mercenário)."
                      }
                  ]
    },
    {
        "id":  "flw_vertigem",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "VERTIGEM",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Se você falhar em qualquer Teste de Resistência exigido (exceto aqueles iniciados por efeitos Sobrenaturais), além dos efeitos negativos advindos de uma falha nesse Teste, você ficará tonta +1 (+1 por cada 5 na margem de fracasso)."
    },
    {
        "id":  "flw_v_cio",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "VÍCIO",
        "cost":  2,
        "repeatable":  false,
        "desc":  "A personagem é viciada em alguma substância (em princípio, legal). A cada [Resistência] horas que passar sem fazer uso da substância em que é viciado, você sofrerá 1d6 PE que não podem ser recuperados até que realize seu vício."
    },
    {
        "id":  "flw_vingativo",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "VINGATIVO",
        "cost":  3,
        "repeatable":  false,
        "desc":  "Quando sofrer um ataque mental que lhe cause dano, você deve rolar um Teste de Resistência Mental (DT 15) ou deverá responder com um ataque mental de sua parte."
    },
    {
        "id":  "flw_viol_ncia_extrema",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "VIOLÊNCIA EXTREMA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "Quando precisar decidir entre parar de atacar fisicamente um alvo ou continuar atacando, você deve passar em um Teste de Resistência Mental (DT 20 - Presença dos inimigos, Max. -10) ou será forçado a continuar atacando."
    },
    {
        "id":  "flw_vontade_d_bil",
        "kind":  "flaw",
        "cat":  "mental",
        "name":  "VONTADE DÉBIL",
        "cost":  1,
        "repeatable":  true,
        "desc":  "Para cada ponto nessa Falha, a Resistência Mental da personagem é reduzida em 1.",
        "effects":  {
                        "rm":  -1
                    }
    },
    {
        "id":  "flw_vulnerabilidade",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "VULNERABILIDADE",
        "cost":  1,
        "repeatable":  true,
        "desc":  "Você é particularmente suscetível a certos tipos de dano. Selecione um tipo de dano. Quando você sofrer dano desse tipo, aumente o dano final em 3 por nível dessa opção."
    },
    {
        "id":  "flw_vulnerabilidade_clim_tica",
        "kind":  "flaw",
        "cat":  "fisica",
        "name":  "VULNERABILIDADE CLIMÁTICA",
        "cost":  1,
        "repeatable":  false,
        "desc":  "Reduza a faixa de tolerância de temperatura da personagem em uma etapa."
    },
    {
        "id":  "flw_vulnerabilidade_m_gica",
        "kind":  "flaw",
        "cat":  "sobrenatural",
        "name":  "VULNERABILIDADE MÁGICA",
        "cost":  5,
        "repeatable":  false,
        "desc":  "A personagem é mais suscetível aos efeitos de Magia. Quando quer que tenha que rolar um Teste para resistir a efeitos sobrenaturais, você tem o resultado final desse Teste reduzido em 5."
    }
];

export const HABILIDADES_CATALOG = [
    {
        "id":  "hab_acelera_o_s_bita",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ACELERAÇÃO SÚBITA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas, Desarmado 6",
        "desc":  "Quando iniciar um Ataque em Movimento, como uma ação componente, você pode consumir um Dado de Combate para contar seu valor de Movimento como a distância percorrida para efeito do bônus de Força e da Penalidade de acerto desse ataque."
    },
    {
        "id":  "hab_acumular_poder",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ACUMULAR PODER",
        "cost":  3,
        "repeatable":  true,
        "req":  "Magia 6",
        "desc":  "Quando iniciar a Liberação Maior de uma habilidade sobrenatural, consuma um Dado de Combate e 1 PA adicional. Aumente sua Sintonia e Essência em 1 para efeito desta Ativação desse Talento."
    },
    {
        "id":  "hab_acupress_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ACUPRESSÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 6 ou Medicina 6",
        "desc":  "Você pode realizar um ataque desarmado focado especial contra o tronco de um oponente. Consuma um Dado de Combate. Em um ataque bem-sucedido, o alvo deve passar em um Teste de Resistência (DT 10 + dano sofrido) ou sofrer Distorção +1 por uma duração equivalente à sua margem de..."
    },
    {
        "id":  "hab_agarr_o_s_bito",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "AGARRÃO SÚBITO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 6",
        "desc":  "Quando realizar um ataque desarmado com um membro manipulador e o alvo responder com um bloqueio, você pode consumir um Dado de combate e iniciar um Teste de Força para agarrar a parte do alvo utilizada para bloquear seu ataque. Você sofre uma penalidade de -5 nesse Teste de F..."
    },
    {
        "id":  "hab_ajustar_forma",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "AJUSTAR FORMA",
        "cost":  3,
        "repeatable":  true,
        "req":  "Desarmado ou Armas Brancas 4",
        "desc":  "Quando se Rebalancear, você recupera um dado adicional."
    },
    {
        "id":  "hab_alta_estrat_gia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ALTA ESTRATÉGIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas ou Política 8",
        "desc":  "No início de uma situação social, determine o papel que cada aliado deve executar para alcançar o objetivo. Quando executando seu papel, cada personagem pode usar metade das suas Graduações sua Perícia de entrada no lugar da própria Perícia."
    },
    {
        "id":  "hab_analista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ANALISTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação 4",
        "desc":  "Durante um combate, selecione um alvo. Você deve então usar uma ação mental e consumir um Dado de Combate. Então, role um Teste de Investigação + Inteligência (DT 10 + Graduações mais altas que o alvo tiver numa Perícia de ataque). Caso passe nesse Teste, você recebe, até o in..."
    },
    {
        "id":  "hab_animar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ANIMAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 4 ou Artes Performáticas 4",
        "desc":  "Quando um aliado estiver realizando um Teste de Perícia, você pode realizar um Teste da Perícia de Entrada + Carisma. Para cada 5 pontos que você obtiver nesse Teste, o aliado pode somar +1 ao resultado final de seu Teste de Perícia."
    },
    {
        "id":  "hab_arrancada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ARRANCADA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo 2",
        "desc":  "Você pode correr sem que para isso tenha que ter se movido em sua ação anterior."
    },
    {
        "id":  "hab_arma_favorita",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ARMA FAVORITA",
        "cost":  2,
        "repeatable":  false,
        "req":  "Armas brancas 2 ou armas de fogo 2 ou arquearia 2 ou desarmado 2",
        "desc":  "Selecione um tipo específico de armas (como pistolas pequenas, espadas longas japonesas, ataques desarmados) referente à Perícia usada para se classificar para esse Talento. Você recebe um bônus de +2 quando atacando ou realizando um bloqueio com armas do tipo selecionado."
    },
    {
        "id":  "hab_arqueiro_montado",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ARQUEIRO MONTADO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Atletismo 4 ou Veículos 4 ou Arquearia 4 ou Armas de Fogo 4",
        "desc":  "Quando você atacar com uma arma de longo alcance de cima de um veículo em movimento, a sua penalidade de acerto é reduzida em 2."
    },
    {
        "id":  "hab_art_fice_da_magia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ARTÍFICE DA MAGIA",
        "cost":  3,
        "repeatable":  true,
        "req":  "Magia 6",
        "desc":  "O ritmo do Teste prolongado necessário para Moldar uma habilidade cai em uma etapa. ÁS 1 [R] Requisito: Atletismo 4 ou Veículos 4 Quando rolar um Teste de Pilotar após ter realizado uma ação enquanto pilota, reduza a penalidade em 1."
    },
    {
        "id":  "hab_assalto_m_vel",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ASSALTO MÓVEL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas, Desarmado 6",
        "desc":  "Enquanto estiver realizando um movimento, você pode consumir um Dado de Combate e 1 PA para realizar um ataque em movimento ou um ataque voador contra um alvo que entre em seu alcance. Após a resolução desse ataque, você pode prosseguir o seu movimento normalmente. Todo esse m..."
    },
    {
        "id":  "hab_s_na_manga",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ÁS NA MANGA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Subterfúgio 6",
        "desc":  "Você pode tratar objetos como uma categoria de tamanho menor do que eles são quando tentar esconder eles com Subterfúgio."
    },
    {
        "id":  "hab_ataque_ascendente",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ATAQUE ASCENDENTE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 8 ou Desarmado 8",
        "desc":  "Quando realizar um ataque corpo-a-corpo contra um alvo, você pode consumir 1 Dado de Combate e sofrer uma penalidade de -5 em seu acerto. Em troca, se o ataque for bem-sucedido, você joga o alvo para o alto. O alvo sobe um metro para cada 5 pontos de dano físico rolado, sofre ..."
    },
    {
        "id":  "hab_ataque_distante",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ATAQUE DISTANTE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 8 ou Desarmado 8",
        "desc":  "Quando realizar um ataque corpo-a-corpo com a Perícia de entrada, consuma um dado de Combate. Você pode aumentar o alcance desse ataque em um número igual às suas graduações nessa Perícia."
    },
    {
        "id":  "hab_ataque_em_cadeia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ATAQUE EM CADEIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas 6 ou Desarmado 6",
        "desc":  "Quando atacar um alvo com um ataque corpo-a-corpo, se esse ataque for bem-sucedido, caso sua ação seguinte seja um novo ataque realizado contra esse mesmo alvo, você receberá um bônus de +2 em seu Teste Acerto. Para cada ataque diretamente seguinte que fizer contra esse mesmo ..."
    },
    {
        "id":  "hab_ataque_pr_ximo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ATAQUE PRÓXIMO",
        "cost":  1,
        "repeatable":  false,
        "req":  "Armas brancas 4",
        "desc":  "Quando usando uma Arma de Alcance 2, você pode escolher atacar um inimigo que esteja dentro de seu ponto cego. Esse ataque, porém, sofre uma Penalidade de -5 em seu Acerto. Esse Talento não altera sua Zona de Controle."
    },
    {
        "id":  "hab_ataque_veloz",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ATAQUE VELOZ",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 8, Desarmado 8",
        "desc":  "Quando realizar um ataque corpo-a-corpo, você pode escolher consumir um Dado de Combate e usar esse Talento como uma ação componente. Você pode realizar um número de ataques equivalente à metade das graduações na Perícia de entrada em uma única ação, rolando um único teste de ..."
    },
    {
        "id":  "hab_auto_hipnose",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "AUTO HIPNOSE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas, Humanas, Ocultismo 8",
        "desc":  "Quando esse Talento é adquirido, você deve nomear a personalidade e estabelecer um gatilho para a troca (um acessório que vista, um jeito de utilizar o cabelo, etc). Uma vez que o gatilho é ativado, você pode alternar para a nova personalidade, devendo se manter nela por ao me..."
    },
    {
        "id":  "hab_avan_o_s_bito",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "AVANÇO SÚBITO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Atletismo 4",
        "desc":  "Você recebe um bônus de +3 quando rolar um Teste de Atletismo para se mover na Zona de Controle de inimigos."
    },
    {
        "id":  "hab_bala_jurada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BALA JURADA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas de fogo, Arquearia, Ocultismo 10",
        "desc":  "Você pode criar um projétil especial dedicado a derrubar um alvo. Quando esse projétil é disparado, se ele atingir o alvo, seu ataque será automaticamente contado como um acerto crítico. Você só pode ter um número de balas juradas ao mesmo tempo equivalentes a suas graduações ..."
    },
    {
        "id":  "hab_bal_stica",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BALÍSTICA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Exatas, Armas de fogo 8",
        "desc":  "Quando identificar uma arma de fogo usando a Perícia de Entrada, você pode somar um bônus de +1 para cada 5 pontos obtidos no Teste usado para identificar a arma de fogo em seus Testes de Defesa ativa contra armas desse tipo. Esse bônus se mantém por 10 minutos por graduação n..."
    },
    {
        "id":  "hab_bater_e_correr",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BATER E CORRER",
        "cost":  1,
        "repeatable":  false,
        "req":  "Atletismo 4",
        "desc":  "Se você atacar um inimigo após ter se aproximado dele nesse mesmo turno, você pode automaticamente executar um passo tático como uma ação livre após o ataque."
    },
    {
        "id":  "hab_bioadapta_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BIOADAPTAÇÃO",
        "cost":  5,
        "repeatable":  false,
        "req":  "Medicina, Biológicas 6",
        "desc":  "Com uma hora de esforço, você pode realizar um Teste da Perícia de entrada + Inteligência contra um número máximo de alvos equivalente às suas graduações na Perícia de entrada. Para cada 5 pontos obtidos nesse Teste, você pode aplicar um modificador natural de +1 em um dos Atr..."
    },
    {
        "id":  "hab_blitz",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BLITZ",
        "cost":  2,
        "repeatable":  false,
        "req":  "Armas Brancas, Armas de Fogo, Arquearia, Desarmado 6",
        "desc":  "Em seu primeiro ataque em qualquer combate, se esse for feito contra um inimigo que ainda não tenha agido, você pode consumir um Dado de Combate e receber um bônus de +5 em seu Teste de Acerto."
    },
    {
        "id":  "hab_bloqueio_agressivo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BLOQUEIO AGRESSIVO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 4",
        "desc":  "Quando realizar um bloqueio bem-sucedido contra um ataque inimigo, você pode consumir um Dado de Combate. Então, como uma ação livre, você pode rolar um Teste de Força resistido por um Teste de Força desse mesmo inimigo. Se vencer, você pode empurrar o inimigo para trás um met..."
    },
    {
        "id":  "hab_bloqueio_perfeito",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BLOQUEIO PERFEITO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 6",
        "desc":  "Quando você for bem-sucedido em aparar um golpe de um inimigo, esse inimigo perde um Dado de Combate. Esse efeito ocorre antes do seu contra-ataque."
    },
    {
        "id":  "hab_bloquear_avan_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "BLOQUEAR AVANÇO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Atletismo, Armas Brancas, Desarmado 4",
        "desc":  "Você recebe um bônus de +3 em qualquer Teste que precise fazer para impedir movimento em sua Zona de Controle."
    },
    {
        "id":  "hab_ca_ador_de_javalis",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CAÇADOR DE JAVALIS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Arquearia, Armas de Fogo 6",
        "desc":  "Quando um inimigo se aproximar de você com uma Ação de movimento, consuma 2 Dados de Combate e 1 PA. Você pode realizar um ataque com uma arma controlada pela Perícia de entrada contra esse inimigo. Se esse ataque atingir o inimigo e seu dano for maior que o Equilíbrio dele, v..."
    },
    {
        "id":  "hab_can_o_do_poder",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CANÇÃO DO PODER",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas 6",
        "desc":  "Você pode consumir 2 PA para realizar uma performance artística e então rolar um Teste de Artes Performáticas + Carisma. Aliados que possam perceber essa performance recebem um bônus de +1 para cada 5 pontos obtidos no Teste em um Teste qualquer que realizarem até o fim de seu..."
    },
    {
        "id":  "hab_cavaleiro",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CAVALEIRO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Atletismo, Veículos, Armas Brancas, Desarmado 4",
        "desc":  "Sua penalidade de acerto por realizar ataques corpo-a-corpo a partir de um veículo é reduzida em 2."
    },
    {
        "id":  "hab_chuva_de_balas",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CHUVA DE BALAS",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas de fogo 6",
        "desc":  "Quando você realizar disparos automáticos, reduza a penalidade final em 1."
    },
    {
        "id":  "hab_cirurgia_de_qi",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CIRURGIA DE QI",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado, Ocultismo 8",
        "desc":  "Por 2 Pontos de Ação, selecione um alvo que possa tocar e faça um Teste da Perícia de entrada + agilidade. Para cada 5 pontos obtidos nesse Teste, você pode reduzir um nível de uma condição atualmente ativa sobre o alvo."
    },
    {
        "id":  "hab_comando",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "COMANDO",
        "cost":  2,
        "repeatable":  false,
        "req":  "Atletismo 6",
        "desc":  "Selecione um tipo de ambiente (como selva, desertos, urbano, caatinga, etc). Enquanto nesse tipo de ambiente, você trata todo o terreno como uma etapa acima de seu estado real para efeito de sua movimentação de longa distância."
    },
    {
        "id":  "hab_combate_defensivo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "COMBATE DEFENSIVO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 4",
        "desc":  "No começo de seu turno, você pode escolher sofrer uma penalidade em seus Teste de Acerto equivalente a, no máximo, metade de suas graduações na Perícia de entrada. Em troca, você recebe um bônus igual à penalidade sofrida em seus Testes de Defesa Ativa. A penalidade de acerto ..."
    },
    {
        "id":  "hab_combate_no_ch_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "COMBATE NO CHÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 4",
        "desc":  "Você ignora penalidades de Acerto e Defesa ativa da condição Queda."
    },
    {
        "id":  "hab_compreens_o_total",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "COMPREENSÃO TOTAL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação 8",
        "desc":  "Consuma 1 PA e role um Teste de Investigação + Inteligência (DT 20). Se bem-sucedido nesse Teste, você pode medir o estado emocional de todas as pessoas em um raio de [Inteligência] metros."
    },
    {
        "id":  "hab_conhecimento_profundo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CONHECIMENTO PROFUNDO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Biológicas, Exatas, Humanas, Ocultismo 6",
        "desc":  "Quando usar a aplicação da Perícia de entrada, você pode somar 10 ao resultado final do Teste para efeitos do bônus recebido."
    },
    {
        "id":  "hab_conselheiro",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CONSELHEIRO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Biológicas, Exatas, Humanas, Ocultismo 6",
        "desc":  "Consuma um Dado de Combate. Você pode usar a aplicação da Perícia de entrada para melhorar um Teste feito por um aliado que te possa perceber."
    },
    {
        "id":  "hab_contra_agarr_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CONTRA-AGARRÃO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Desarmado 2",
        "desc":  "Você recebe um bônus de +2 em Testes para escapar de um agarramento e para evitar uma derrubada ou arremesso."
    },
    {
        "id":  "hab_cortador_de_balas",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CORTADOR DE BALAS",
        "cost":  3,
        "repeatable":  true,
        "req":  "Armas Brancas, Desarmado 8",
        "desc":  "Você recebe um bônus de +10 em Testes de Bloqueio contra armas de longo alcance."
    },
    {
        "id":  "hab_cortador_de_ondas",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CORTADOR DE ONDAS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 8",
        "desc":  "Quando for alvo de uma magia cujo alcance seja diferente de toque e da qual você tenha consciência, você pode consumir um Dado de Combate e rolar um Teste de Acerto com a Perícia de entrada. Para cada 5 pontos obtidos nesse teste, você recebe um bônus de +1 em sua Guarda Mágica."
    },
    {
        "id":  "hab_corte_fantasma",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CORTE FANTASMA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Subterfúgio 10",
        "desc":  "Quando realizar um ataque contra um alvo, você pode consumir um Dado de Combate para ativar esse Talento. Role um Teste da Perícia de entrada + Agilidade contra Investigação + Inteligência do alvo. Se você vencer o Teste resistido, o alvo não perceberá que foi atacado."
    },
    {
        "id":  "hab_corte_rel_mpago",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "CORTE RELÂMPAGO",
        "cost":  1,
        "repeatable":  true,
        "req":  "armas brancas 4",
        "desc":  "Ao realizar um ataque com uma arma branca, sendo que sua ação anterior foi sacar essa mesma arma, você aumenta seu acerto em +3. Para cada vez que adquirir este Talento, aumente o bônus de acerto em 1."
    },
    {
        "id":  "hab_dan_a_ilus_ria",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DANÇA ILUSÓRIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas 6",
        "desc":  "Quando for alvo de um ataque, você pode realizar uma defesa especial, usando Artes Performáticas + Reação. Essa defesa conta como uma Evasão e, se for bem-sucedida, após a defesa, o atacante sofre atordoamento +1 até o final do próximo turno dele."
    },
    {
        "id":  "hab_defesa_girat_ria",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DEFESA GIRATÓRIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas 6",
        "desc":  "Se você estiver usando uma arma branca de haste ou corrente, na sua rodada, você pode sacrificar 3 PA e um dado de combate para ativar este Talento. A partir de então, a cada vez que um alvo entrar pela primeira vez no alcance de sua arma, você pode consumir um Dado de Combate..."
    },
    {
        "id":  "hab_dem_nio_das_sombras",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DEMÔNIO DAS SOMBRAS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Infiltração, Ocultismo 8",
        "desc":  "Quando você realizar uma Evasão bem-sucedida, você pode consumir um Dado de Combate para ativar esse Talento. Role um Teste da Perícia de entrada + Agilidade, resistido contra Investigação + Inteligência do seu alvo. Se você vencer o Teste resistido, você pode então realizar u..."
    },
    {
        "id":  "hab_desarme_imediato",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DESARME IMEDIATO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 6",
        "desc":  "Quando um inimigo declarar um ataque corpo-a-corpo contra você e você for bem-sucedido em aparar o ataque com a perícia de entrada, você pode consumir um Dado de Combate para iniciar um agarramento contra o membro ou arma usado para atacar. Se o agarramento for bem-sucedido, v..."
    },
    {
        "id":  "hab_destruidor_de_dem_nios",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DESTRUIDOR DE DEMÔNIOS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Arquearia, Desarmado 8",
        "desc":  "Quando declarar um ataque contra um alvo, você pode consumir dois Dados de Combate para ativar esse Talento como uma ação componente. Esse ataque passa a ignorar magias ativas sobre o alvo cujo nível efetivo seja menor do que suas graduações na Perícia de Entrada e habilidades..."
    },
    {
        "id":  "hab_disc_pulo_de_asclepius",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DISCÍPULO DE ASCLEPIUS",
        "cost":  5,
        "repeatable":  false,
        "req":  "Medicina, Biológicas 12",
        "desc":  "Com uma hora de esforço, você pode tentar realizar um teste da perícia de entrada em um alvo que tenha morrido a até 1 hora para cada 5 pontos obtidos no Teste. Se bem-sucedido, você traz o alvo de volta à vida. Se o alvo tiver perdido órgãos ou partes do corpo, você deve ser ..."
    },
    {
        "id":  "hab_disparo_zen",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DISPARO ZEN",
        "cost":  3,
        "repeatable":  false,
        "req":  "Arquearia 8",
        "desc":  "Durante um ataque com a Perícia de entrada, como uma Ação Componente, consuma um Dado de Combate. Você pode adicionar seu bônus de Resistência Mental à Precisão deste ataque."
    },
    {
        "id":  "hab_distrair",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DISTRAIR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes Performáticas, Humanas 6",
        "desc":  "Selecione um alvo que possa te perceber e Consuma 1 PA e um Dado de Combate. Então, role um Teste da Perícia de Entrada + Carisma (DT 15 + Perícia de combate mais alta do alvo). Se você passar no Teste, o próximo ataque feito contra ele por alguém que não seja você irá tratar ..."
    },
    {
        "id":  "hab_drible",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DRIBLE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo 6",
        "desc":  "Quando você realiza uma ação de movimento em que passe pela Zona de controle de ao menos um inimigo, se for bem-sucedido em completar esse movimento, você recupera um dado de combate adicional."
    },
    {
        "id":  "hab_dois_c_us",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "DOIS CÉUS",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas brancas 4",
        "desc":  "Quando atacar usando manejo duplo com armas de combate corpo-a-corpo, você tem a Penalidade de acerto por manejo duplo reduzida em 1."
    },
    {
        "id":  "hab_eleg_ncia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ELEGÂNCIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 4 ou Desarmado 4",
        "desc":  "Ao rolar um ataque corpo-a-corpo, você pode consumir um Dado de Combate para usar seu bônus de Agilidade no lugar de seu bônus de Força para definir seu dano natural."
    },
    {
        "id":  "hab_embainhar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "EMBAINHAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 6",
        "desc":  "Uma vez por rodada, no seu turno, você pode tentar embainhar uma arma branca como uma ação livre, sofrendo no Teste desta ação uma penalidade de -5. Se for bem-sucedido, você pode se rebalancear como uma ação livre."
    },
    {
        "id":  "hab_encanto_da_serpente",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ENCANTO DA SERPENTE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política, Artes Performáticas 6",
        "desc":  "Durante um debate, você pode realizar uma ação de fala com Charme vs Calma. Se for bem-sucedido, cause dano mental e reduza a Resistência Mental do alvo em 1, +1 para cada 5 pontos em sua margem de sucesso."
    },
    {
        "id":  "hab_enfermeiro",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ENFERMEIRO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Medicina 2",
        "desc":  "Quando rolando  um Teste de Medicina para ajudar um personagem a se recuperar de feridas durante descanso, aumente o resultado final em 3."
    },
    {
        "id":  "hab_erudito_do_arcano",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ERUDITO DO ARCANO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Magia 4 [M]",
        "desc":  "Selecione um Talento sobrenatural ou uma tradição mágica. Você recebe um bônus de +4 em sua Defesa Mágica contra habilidades do tipo selecionado ou iniciadas na tradição selecionada e em Testes de Magia feitos para identificar habilidades do mesmo tipo. Você pode comprar esse ..."
    },
    {
        "id":  "hab_escudo_pinball",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESCUDO PINBALL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas 8",
        "desc":  "Quando estiver usando um escudo, você pode consumir um Dado de Combate e 1 PA para realizar um ataque especial. Você pode Lançar o escudo como se ele tivesse a Ação Especial Lançar. Se o escudo atingir um alvo, como uma ação livre, você pode consumir outro Dado de Combate para..."
    },
    {
        "id":  "hab_esfera_absoluta",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESFERA ABSOLUTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação 6",
        "desc":  "Quando quer que algo se aproxime a menos de [Inteligência] metros de você, você percebe essa aproximação, mesmo quando está inconsciente. Alvos ainda podem tentar rolar um Teste resistido de Infiltração + Agilidade contra sua Investigação + Inteligência para se manterem ocultos."
    },
    {
        "id":  "hab_especialista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESPECIALISTA",
        "cost":  2,
        "repeatable":  false,
        "req":  "4 na Perícia selecionada",
        "desc":  "Selecione uma especialização de uma Perícia. Você recebe um bônus de +2 em Testes dessa especialização."
    },
    {
        "id":  "hab_esquiva_de_emerg_ncia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESQUIVA DE EMERGÊNCIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas, Desarmado 6",
        "desc":  "Quando você responder a um ataque usando uma Evasão como sua Defesa Ativa, você pode consumir um Dado de Combate adicional para poder se desviar sem precisar se mover."
    },
    {
        "id":  "hab_estilo_escorpi_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO ESCORPIÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas ou Desarmado 4",
        "desc":  "Quando você realizar um ataque corpo-a-corpo contra um inimigo agarrado por uma arma branca, você pode contar o inimigo como flanqueado."
    },
    {
        "id":  "hab_estilo_gar_a",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO GARÇA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 6",
        "desc":  "Quando realizar um contra-ataque após aparar um ataque, você pode consumir um Dado de Combate para deixar o oponente atordoado +1, +1 para cada 5 pontos de dano sofrido por ele nesse ataque. Esse efeito dura até o começo do próximo turno do alvo."
    },
    {
        "id":  "hab_estilo_louva_deus",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO LOUVA-DEUS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 6",
        "desc":  "Quando for bem-sucedido em desarmar um oponente, se sua ação diretamente seguinte for um ataque, você pode consumir um Dado de Combate para considerar esse um ataque em movimento."
    },
    {
        "id":  "hab_estilo_macaco",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO MACACO",
        "cost":  2,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas 6",
        "desc":  "Quando realizar um ataque voador, você pode consumir um Dado de Combate para, num ataque bem-sucedido, causar queda +1, +1 para cada 5 pontos de dano sofrido."
    },
    {
        "id":  "hab_estilo_raposa",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO RAPOSA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado, Armas Brancas ou Artes performáticas 4",
        "desc":  "No seu turno, consuma um Dado de Combate e 1 PA e selecione um alvo no seu alcance. Role um Teste da Perícia de entrada + Carisma, resistido por Política + Inteligência ou uma Perícia de ataque + Inteligência. Se você vencer esse Teste, você pode contar o alvo como flanqueado ..."
    },
    {
        "id":  "hab_estilo_serpente",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO SERPENTE",
        "cost":  2,
        "repeatable":  false,
        "req":  "Desarmado 4",
        "desc":  "Quando tentar iniciar ou manter um agarramento, você pode consumir um Dado de Combate para tratar o inimigo como se ele fosse uma categoria de tamanho menor do que realmente é."
    },
    {
        "id":  "hab_estilo_tigre",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO TIGRE",
        "cost":  2,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 4",
        "desc":  "Quando declarar um ataque corpo-a-corpo, você pode consumir um Dado de Combate e sofrer uma penalidade equivalente a até metade de suas graduações na Perícia de entrada em sua próxima defesa ativa. Você recebe, no Teste de Acerto desse Ataque, um bônus equivalente à Penalidade..."
    },
    {
        "id":  "hab_estilo_woo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESTILO WOO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas de fogo 6",
        "desc":  "Quando realizar um ataque com duas armas de fogo ao mesmo tempo, você tem a penalidade de manejo duplo reduzida em 1."
    },
    {
        "id":  "hab_et_circenses",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ET CIRCENSES",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes Performáticas 6",
        "desc":  "Durante uma situação social, você pode realizar ativar esta habilidade como uma ação. Faça um Teste Artes Performáticas + Carisma + Charme contra a Dificuldade da situação. Se você for bem-sucedido, a Tensão nesta rodada não pode crescer pelo efeito de ações, exceto por aquela..."
    },
    {
        "id":  "hab_evas_o_ninja",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "EVASÃO NINJA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Infiltração 6",
        "desc":  "Quando for alvo de um ataque, você pode consumir um Dado de Combate para realizar uma evasão rolando Infiltração + Agilidade. Se a Evasão for bem-sucedida, você pode consumir 1 PA e um Dado de Combate para realizar um contra-ataque contra o atacante, considerando ele como flan..."
    },
    {
        "id":  "hab_ex_rdio",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "EXÓRDIO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas, Política 4",
        "desc":  "Em seu primeiro turno de fala durante um Debate, o valor da sua Impressão é dobrado."
    },
    {
        "id":  "hab_floreio_art_stico",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "FLOREIO ARTÍSTICO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas 4",
        "desc":  "Você pode ativar esta habilidade como uma ação social. Role artes performáticas + carisma + charme. Em um sucesso, aumente a Favorabilidade sobre você em 1, +1 para cada 5 na margem de sucesso, e ganhe Influência."
    },
    {
        "id":  "hab_fluxo_cont_nuo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "FLUXO CONTÍNUO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo 6",
        "desc":  "Ao fim de cada rodada que passar sem sofrer dano e tendo se deslocado uma distância equivalente, no mínimo, a seu movimento, você recebe um bônus de +1 em seus Testes de Defesa Ativa e Acerto. Esse bônus é cumulativo até um máximo equivalente às suas graduações na Perícia de e..."
    },
    {
        "id":  "hab_foco",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "FOCO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas 4 ou Armas de fogo 4 ou Arquearia 4 ou Desarmado 4",
        "desc":  "Consuma um PA e um Dado de Combate para se concentrar por um momento, adicionando sua Inteligência ao rolamento de seu próximo ataque ou defesa."
    },
    {
        "id":  "hab_foco_em_combate",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "FOCO EM COMBATE",
        "cost":  2,
        "repeatable":  false,
        "req":  "Desarmado 2",
        "desc":  "Selecione uma parte (ou par de partes) do seu corpo. A parte selecionada é contada como um membro dominante."
    },
    {
        "id":  "hab_for_a_bruta",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "FORÇA BRUTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 4",
        "desc":  "Ao rolar um ataque corpo-a-corpo, seja esse armado ou desarmado, você pode consumir um Dado de Combate para usar seu bônus de Força no lugar de seu bônus de Agilidade para definir seu Acerto."
    },
    {
        "id":  "hab_gambito",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GAMBITO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas, Política 6",
        "desc":  "Você pode ativar este Talento na primeira rodada de uma situação social. Você automaticamente aumenta a Tensão em um número equivalente a até, no máximo, metade das suas graduações na Perícia de entrada. Em troca, escolha um número de personagens envolvidos na Situação Social ..."
    },
    {
        "id":  "hab_g_nio_criador",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GÊNIO CRIADOR",
        "cost":  2,
        "repeatable":  true,
        "req":  "Engenharia, Exatas 6",
        "desc":  "Sua habilidade em desenvolver máquinas é sobre-humana. Você trata a Complexidade de qualquer máquina que tente construir como 10% menor do que seu valor total."
    },
    {
        "id":  "hab_gest_o_de_crise",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GESTÃO DE CRISE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas, Política 4",
        "desc":  "Quando realizar uma ação social, some metade da Tensão atual ao resultado do seu Teste."
    },
    {
        "id":  "hab_gizmo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GIZMO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Engenharia, Profissão 8",
        "desc":  "Como um Teste prolongado (médio), você pode criar um item improvisado de uso único ligado a uma determinada Perícia. Quando esse item é usado, você pode somar um bônus de +1 nesse Teste por cada 10 Complexidade desse item, até um bônus máximo equivalente às suas graduações na ..."
    },
    {
        "id":  "hab_golpe_atordoante",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GOLPE ATORDOANTE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 4",
        "desc":  "Consuma um Dado de Combate para ativar esse Talento. Some suas Graduações na Perícia de entrada ao dano deste ataque para efeito de superar o Equilíbrio do oponente."
    },
    {
        "id":  "hab_golpe_da_lua_cheia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GOLPE DA LUA CHEIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 6",
        "desc":  "Quando realizar um ataque corpo-a-corpo, você pode consumir um Dado de Combate e sofrer -5 no Teste de Acerto para, em troca, atingir todos os alvos próximos dentro do alcance de sua arma. Apenas um Teste de acerto deve ser feito com essa ação."
    },
    {
        "id":  "hab_golpe_terremoto",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GOLPE TERREMOTO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Desarmado 8",
        "desc":  "Consuma um Dado de Combate. Por 1 PA, você pode realizar um ataque especial contra o chão, fazendo tremer todo o chão num raio alcance de metros equivalente às suas graduações na Perícia de entrada. Role seu dano e o aplique contra o equilíbrio de todos os alvos no alcance, co..."
    },
    {
        "id":  "hab_guarda_costas",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "GUARDA-COSTAS",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo 4 ou Desarmado 4",
        "desc":  "Quando realizar uma defesa ativa contra um ataque direcionado a um aliado, você não sofre a penalidade de -5 normalmente aplicável."
    },
    {
        "id":  "hab_escapada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ESCAPADA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Subterfúgio 4",
        "desc":  "Quando você for agarrado, você pode, por 1 PA, tentar escapar com um Teste de Subterfúgio + Agilidade resistido contra Desarmado + Agilidade do alvo."
    },
    {
        "id":  "hab_her_i_de_a_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "HERÓI DE AÇÃO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Atletismo 6",
        "desc":  "Quando realizar um Teste de Atletismo para saltar,reduzir dano de queda ou fazer wallrun, some 10 ao resultado final do seu Teste."
    },
    {
        "id":  "hab_ichisen",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ICHISEN",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 10",
        "desc":  "Quando realizar um ataque, você pode consumir um Dado de Combate para usar esse Talento como uma Ação Componente. Você sofre uma penalidade de -5 em seu Teste de acerto e, em troca, pode atingir todos os alvos num raio equivalente às suas graduações na Perícia de entrada."
    },
    {
        "id":  "hab_imagem_residual",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "IMAGEM RESIDUAL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Infiltração 8",
        "desc":  "Durante uma Defesa Ativa em que realizar uma Evasão, você pode consumir um Dado de Combate para ativar este Talento como uma Ação Componente. Se sua defesa ativa for bem-sucedida, você pode automaticamente se mover para qualquer espaço adjacente ao inimigo. Esse movimento igno..."
    },
    {
        "id":  "hab_imitador",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "IMITADOR",
        "cost":  5,
        "repeatable":  false,
        "req":  "Artes performáticas, Subterfúgio 8",
        "desc":  "Quando vir uma Habilidade sendo usada, você pode tentar consumir 1 PA e rolar um Teste da Perícia de Entrada + Inteligência (DT 15 + graduações exigidas pela Habilidade). Se bem-sucedido nesse Teste, você aprende essa Habilidade temporariamente, podendo usar ela por até 1 minu..."
    },
    {
        "id":  "hab_impacto",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "IMPACTO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Armas brancas, Arquearia, Desarmado 4",
        "desc":  "Quando realizar um ataque, você pode consumir um Dado de Combate para aumentar seu Dano Natural em 3. A cada vez que adquirir esse Talento, aumente o Dano extra em 3."
    },
    {
        "id":  "hab_impacto_preciso",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "IMPACTO PRECISO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 6",
        "desc":  "Quando realizar um ataque corpo-a-corpo focado, você pode consumir um Dado de Combate e sofrer uma penalidade de acerto equivalente a, no máximo, suas graduações na Perícia de entrada. Para cada ponto nessa penalidade, conte o dano rolado pelo ataque como 1 ponto acima do seu ..."
    },
    {
        "id":  "hab_mpeto_de_escudo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ÍMPETO DE ESCUDO",
        "cost":  2,
        "repeatable":  false,
        "req":  "Armas brancas 4",
        "desc":  "Quando declarar um ataque com um escudo, você pode consumir um Dado de Combate para ativar esse Talento. Se o ataque for bem-sucedido, você pode rolar um Teste de Força resistido contra Força ou Agilidade do alvo (qualquer dos dois que for mais alto). Se você vencer o Teste Re..."
    },
    {
        "id":  "hab_ind_mito",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INDÔMITO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 4",
        "desc":  "No início de cada um de seus turnos, como uma ação livre, você pode consumir um Dado de Combate e rolar um Teste de Resistência Mental. Se for bem-sucedido, você pode ignorar penalidades de PV reduzido até o início de seu próximo turno (DT 10 para etapa 4 e +5 para cada etapa ..."
    },
    {
        "id":  "hab_indu_o_ps_quica",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INDUÇÃO PSÍQUICA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 6",
        "desc":  "Quando um alvo estiver com PE 0, você pode tentar passar em um Teste de Política + Carisma (DT 10 + Graduações do alvo em Política + sua Resistência Mental). Se for bem-sucedido nesse Teste, você pode implantar uma ideia simples, não mais longa que uma única sentença, na mente..."
    },
    {
        "id":  "hab_instinto_de_combate",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INSTINTO DE COMBATE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 4",
        "desc":  "Quando for alvo de um Ataque Focado, você recebe um bônus de +5 em sua Defesa Ativa."
    },
    {
        "id":  "hab_investida_agressiva",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INVESTIDA AGRESSIVA",
        "cost":  2,
        "repeatable":  false,
        "req":  "Atletismo 4 ou Armas brancas 4 ou Desarmado 4",
        "desc":  "Quando executar um Ataque em Movimento bem-sucedido, você pode consumir um Dado de Combate e rolar um Teste de Força resistido contra um Teste de Força do alvo. Se você vencer, o alvo será empurrado um metro para trás para cada 5 pontos em que você tiver vencido o Teste de For..."
    },
    {
        "id":  "hab_insuport_vel",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INSUPORTÁVEL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 6",
        "desc":  "Sempre que executar uma Ação de Fala resistida por um teste de Fala + Calma, você pode desconsiderar a Calma do alvo para efeitos do dano mental causado."
    },
    {
        "id":  "hab_interpela_o_ofensiva",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "INTERPELAÇÃO OFENSIVA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas, Desarmado 6",
        "desc":  "Uma vez por rodada, quando um inimigo tentar se mover na sua Zona de Controle, você pode consumir um Dado de Combate para ativar esse Talento e tentar parar com um ataque feito com uma arma controlada pela perícia de entrada. Esse ataque sofre uma penalidade de -5 em seu Teste..."
    },
    {
        "id":  "hab_l_mina_do_vazio",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LÂMINA DO VAZIO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 12",
        "desc":  "Quando você realizar um ataque com a Perícia de entrada desse Talento, você pode consumir dois Dados de Combate para ignorar toda a redução de dano física do alvo."
    },
    {
        "id":  "hab_l_mina_da_noite",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LÂMINA DA NOITE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Infiltração 8",
        "desc":  "Se você realizar um ataque contra um alvo que não tiver te percebido, se o ataque for bem-sucedido, você pode consumir um Dado de Combate para rolar o dano duas vezes e manter o maior resultado."
    },
    {
        "id":  "hab_lan_ador_poderoso",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LANÇADOR PODEROSO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Atletismo, Desarmado 4",
        "desc":  "Quando você realizar um lançamento, você pode consumir um Dado de Combate para somar um modificador de +5 em sua Força para efeito da distância máxima e do tamanho do objeto que pode lançar."
    },
    {
        "id":  "hab_lan_amento_m_ltiplo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LANÇAMENTO MÚLTIPLO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado, Atletismo 6",
        "desc":  "Quando realizar um Lançamento, você pode consumir um Dado de Combate para lançar mais de um objeto de uma única vez contra um único alvo. O número máximo de objetos que você pode lançar é equivalente a metade de suas graduações na Perícia de Entrada e você sofre uma penalidade..."
    },
    {
        "id":  "hab_leitura_din_mica",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LEITURA DINÂMICA",
        "cost":  1,
        "repeatable":  false,
        "req":  "Investigação 2",
        "desc":  "Você pode realizar Testes prolongados para estudar via livros em uma etapa de tempo abaixo."
    },
    {
        "id":  "hab_levantar_e_seguir",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LEVANTAR E SEGUIR",
        "cost":  2,
        "repeatable":  false,
        "req":  "Desarmado 2",
        "desc":  "Você pode negar a condição caído como uma ação livre uma vez por rodada."
    },
    {
        "id":  "hab_l_ngua",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LÍNGUA",
        "cost":  1,
        "repeatable":  false,
        "req":  "",
        "desc":  "Habilidade Requisito: -- Você é capaz de falar e compreender uma língua além de sua língua nativa. Esse Talento pode ser comprado em três versões: 1 ponto: você é capaz de compreender algumas palavras e frases simples na língua, mas fala pouco. você sofre uma penalidade de -8 ..."
    },
    {
        "id":  "hab_l_ngua_de_faca",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LÍNGUA DE FACA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 4",
        "desc":  "Selecione um tipo de Ação de Fala. Você recebe um bônus de +3 em seus Testes de fala quando realiza esse tipo de ação. Esse Talento pode ser adquirido mais de uma vez, cada vez para uma ação diferente."
    },
    {
        "id":  "hab_l_gica_irredut_vel",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "LÓGICA IRREDUTÍVEL",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política, Humanas 6",
        "desc":  "Quando usando uma prova durante uma ação de fala, você pode usar uma ação de fala adicional para elevar a eficácia da prova em uma etapa."
    },
    {
        "id":  "hab_machine_breaker",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MACHINE BREAKER",
        "cost":  3,
        "repeatable":  false,
        "req":  "Engenharia 6 ou Investigação 6",
        "desc":  "Com um simples olhar, você pode identificar detalhes de uma máquina, seu funcionamento e suas falhas. Por 1 PA, você pode rolar um Teste da Perícia de entrada contra uma máquina (DT = 1/100 da Complexidade da máquina). Se bem-sucedido, você pode somar 10 a seu próximo Teste fe..."
    },
    {
        "id":  "hab_maestria_do_oculto",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MAESTRIA DO OCULTO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Magia 4",
        "desc":  "Você pode usar suas Liberações menores uma vez mais por rodada."
    },
    {
        "id":  "hab_m_os_firmes",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MÃOS FIRMES",
        "cost":  2,
        "repeatable":  false,
        "req":  "Armas brancas 4 ou Desarmado 4",
        "desc":  "Quando tomado como alvo de um desarme, você recebe um bônus de +5 no Teste de Acerto de sua defesa."
    },
    {
        "id":  "hab_martelo_do_rei",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MARTELO DO REI",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas brancas 4",
        "desc":  "Ao realizar um ataque com uma arma branca que cause dano contundente, você pode consumir um Dado de Combate e aumentar o dano causado em 2 para efeitos de superar o equilíbrio do alvo. A cada vez que adquirir este Talento, aumente o dano extra em 1."
    },
    {
        "id":  "hab_medida_de_emerg_ncia",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MEDIDA DE EMERGÊNCIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas 6 ou Política 6",
        "desc":  "Em uma situação social, quando um evento de gatilho ocorre devido ao aumento de Tensão, você pode automaticamente realizar uma ação social, mesmo que não seja seu turno."
    },
    {
        "id":  "hab_mentalista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MENTALISTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 6 ou Investigação 6 ou Humanas 6",
        "desc":  "Ao ativar esse Talento, selecione um alvo que possa observar através de um sentido primário. A partir de então, você pode começar a estudar o alvo, rolando Testes de Investigação + Inteligência (DT 15 + Inteligência do alvo) sobre ele uma vez por minuto por um número máximo de..."
    },
    {
        "id":  "hab_mestre_do_arremesso",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MESTRE DO ARREMESSO",
        "cost":  2,
        "repeatable":  false,
        "req":  "Desarmado 4",
        "desc":  "Quando realizar uma derrubada ou arremesso contra um oponente, você pode consumir 1 Dado de Combate para ativar este Talento. Se fizer isso, some metade de suas graduações na Perícia de entrada a seu Tamanho para efeito desse ataque."
    },
    {
        "id":  "hab_mestre_da_cura",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MESTRE DA CURA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Medicina 8 ou Biológicas 8",
        "desc":  "Seu profundo conhecimento sobre o corpo te permite tratar mesmo das feridas mais terríveis. Você pode restaurar dano pesado ou extremo com os usos da Perícia Medicina."
    },
    {
        "id":  "hab_mestre_do_volante",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MESTRE DO VOLANTE",
        "cost":  2,
        "repeatable":  true,
        "req":  "Veículos 6",
        "desc":  "Sua capacidade com veículos lhe permite controlar qualquer máquina com maestria. Você pode tratar a Resposta de qualquer veículo como 1 a menos do que seu valor real."
    },
    {
        "id":  "hab_mimese",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MIMESE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas 8 ou Medicina 8",
        "desc":  "Controlando seus músculos e movimentos, você consegue alterar sua aparência levemente. Com dez minutos de preparo, você é capaz de ajustar seus músculos e cordas vocais, alterando seu tom de voz e seu semblante. Alvos que tentem lhe reconhecer precisam passar em um Teste resis..."
    },
    {
        "id":  "hab_mira_r_pida",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MIRA RÁPIDA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas de fogo 6 ou Arquearia 6",
        "desc":  "Uma vez por rodada, no seu turno, você pode mirar como uma ação livre."
    },
    {
        "id":  "hab_monologuista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MONOLOGUISTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política 6",
        "desc":  "Em combate, quando realizar uma ação de fala bem-sucedida contra um alvo, você recebe um bônus cumulativo +2 em seu próximo Teste caso sua ação seguinte seja outra ação de fala."
    },
    {
        "id":  "hab_muralha_incontorn_vel",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "MURALHA INCONTORNÁVEL",
        "cost":  1,
        "repeatable":  false,
        "req":  "Armas brancas 6",
        "desc":  "Você trata escudos como armas de Alcance 1 para efeitos de Zona de Controle."
    },
    {
        "id":  "hab_olho_do_ca_ador",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "OLHO DO CAÇADOR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação 6",
        "desc":  "Consuma 1 PA e um Dado de Combate e selecione uma peça de equipamento ou uma parte do corpo de um alvo que você possa observar. Até o início do seu próximo turno, reduza a Redução de Dano da parte selecionada em um número equivalente à suas graduações na Perícia de Entrada."
    },
    {
        "id":  "hab_oportunista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "OPORTUNISTA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas 6 ou desarmado 6",
        "desc":  "Quando você conseguir bloquear o movimento de um alvo dentro de sua Zona de Controle, você pode consumir um Dado de Combate e 1 PA para executar um ataque contra esse alvo."
    },
    {
        "id":  "hab_orador",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ORADOR",
        "cost":  2,
        "repeatable":  true,
        "req":  "Artes Performáticas, Humanas, Política 4",
        "desc":  "Aumente o dano mental causado por suas Ações de Fala em 1."
    },
    {
        "id":  "hab_percep_o_agu_ada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PERCEPÇÃO AGUÇADA",
        "cost":  2,
        "repeatable":  false,
        "req":  "Investigação 6",
        "desc":  "Escolha uma das seguintes Perícias: Armas brancas, armas de fogo, arquearia ou desarmado. Quando realizar um ataque com essa Perícia, sua margem crítica aumenta em 1. Esse Talento pode ser adquirido mais de uma vez, cada vez para uma Perícia diferente."
    },
    {
        "id":  "hab_performance_inspiradora",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PERFORMANCE INSPIRADORA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas 6",
        "desc":  "Você pode gastar um minuto realizando uma performance artística e então rolar um Teste de Artes performáticas + Carisma. Alvos que presenciem a sua performance recuperam 2 PE por cada 5 pontos obtidos nesse Teste. Uma vez que um alvo é afetado por esse Talento, ele não pode se..."
    },
    {
        "id":  "hab_palma_vibrat_ria",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PALMA VIBRATÓRIA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado, Medicina 8",
        "desc":  "Quando realizar um ataque desarmado contra um alvo, você pode consumir um Dado de Combate para ativar esse Talento. O dano do ataque é reduzido pela metade e convertido em Dano Vital."
    },
    {
        "id":  "hab_passo_fantasma",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PASSO FANTASMA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Infiltração 6",
        "desc":  "Quando você realizar um movimento bem-sucedido iniciado e encerrado dentro da zona de controle de um mesmo inimigo, se você conseguir desenhar uma linha reta entre seu ponto inicial e seu ponto final e essa reta passar pelo inimigo, você pode contar esse inimigo como flanquead..."
    },
    {
        "id":  "hab_passo_defensivo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PASSO DEFENSIVO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Desarmado, Armas Brancas 4",
        "desc":  "Quando um inimigo der um Passo Tático em sua direção, você pode consumir um Dado de Combate e 1 PA para dar um Passo Tático para longe dele."
    },
    {
        "id":  "hab_passo_longo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PASSO LONGO",
        "cost":  2,
        "repeatable":  true,
        "req":  "Atletismo, Desarmado, Armas Brancas 4",
        "desc":  "Aumente a distância que você pode percorrer com um Passo Tático em 1m."
    },
    {
        "id":  "hab_perseguidor",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PERSEGUIDOR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Atletismo 6",
        "desc":  "Quando um inimigo adjacente à sua Zona de Controle tentar realizar um movimento que não seja um Passo Tático, você pode consumir um Dado de Combate para realizar um Passo Tático em direção a esse inimigo antes do movimento dele ser iniciado."
    },
    {
        "id":  "hab_p_s_firmes",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PÉS FIRMES",
        "cost":  3,
        "repeatable":  true,
        "req":  "Armas brancas, desarmado 4",
        "desc":  "Aumente seu Equilíbrio em 5."
    },
    {
        "id":  "hab_pistoleiro",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PISTOLEIRO",
        "cost":  3,
        "repeatable":  true,
        "req":  "Armas de Fogo 4",
        "desc":  "Quando usar uma arma de fogo para atacar um alvo que esteja a uma distância de metros equivalente às suas Graduações em Armas de Fogo, se você consumir um Dado de Combate para melhorar seu acerto, aumente o resultado final do Teste de Acerto em 2. Para cada vez que adquirir es..."
    },
    {
        "id":  "hab_posicionamento_t_tico",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "POSICIONAMENTO TÁTICO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas de fogo, Arquearia, Exatas 8",
        "desc":  "Quando você for alvo de um ataque com uma arma de longo alcance, você pode consumir um Dado de Combate e rolar sua evasão com a perícia de entrada + Reação. Se sua defesa for bem-sucedida, você pode realizar um ataque contra o atacante."
    },
    {
        "id":  "hab_postura_agressiva",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "POSTURA AGRESSIVA",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas Brancas 4",
        "desc":  "Quando você escolher aplicar pressão sobre um inimigo, aumente a penalidade causada em 1."
    },
    {
        "id":  "hab_precis_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PRECISÃO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas de Fogo, Arquearia, Exatas 4",
        "desc":  "Você pode contar a precisão de qualquer arma de longo alcance que usar como 1 a mais do que seu valor real."
    },
    {
        "id":  "hab_prepara_o_perfeita",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PREPARAÇÃO PERFEITA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Humanas, Política 4",
        "desc":  "Quando usar a ação de Preparar, aumente o resultado final rolado em 10."
    },
    {
        "id":  "hab_presen_a_intimidadora",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PRESENÇA INTIMIDADORA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Política, Artes Performáticas 6",
        "desc":  "Quando um inimigo te atacar, consuma um Dado de Combate. O Atacante então sofre uma penalidade em seu Teste de Acerto equivalente à diferença entre seu Carisma + Imponência e a Resistência Mental + Coragem dele."
    },
    {
        "id":  "hab_profiling",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PROFILING",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação, Política , Humanas 4",
        "desc":  "Quando interagindo com um certo indivíduo, você pode tentar um Teste Resistido de Perícia de entrada + Inteligência contra Política + Inteligência. Se vencer, você pode identificar uma informação sobre o alvo (um fato de seu histórico, como sua profissão ou o local onde estudo..."
    },
    {
        "id":  "hab_provocar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PROVOCAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "artes performáticas, Desarmado, política 6",
        "desc":  "Uma vez por rodada, selecione um alvo que possa te perceber. Por 1 PA, você pode realizar uma ação de fala com Sagacidade vs Calma contra o alvo selecionado. Se a ação de fala for bem-sucedida, você não causa dano mental, mas o oponente fica Furioso +1 por uma rodada, +Uma rod..."
    },
    {
        "id":  "hab_punho_mortal",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PUNHO MORTAL",
        "cost":  3,
        "repeatable":  true,
        "req":  "Desarmado 4",
        "desc":  "A cada vez que adquirir esse Talento, selecione a Ação Especial de uma arma. Você pode usar essa Ação Especial com seus ataques desarmados."
    },
    {
        "id":  "hab_puxar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "PUXAR",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas Brancas 4",
        "desc":  "Quando você estiver com um inimigo agarrado por uma arma branca, some +1 em Testes que você faça para tentar movê-lo"
    },
    {
        "id":  "hab_quebra_terra",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "QUEBRA TERRA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 6",
        "desc":  "Consuma um Dado de Combate e 1 PA. Você realiza um ataque corpo-a-corpo especial contra um alvo. Você pode comparar o dano desse ataque ao Equilíbrio do alvo mesmo que o alvo seja bem-sucedido numa tentativa de desviar."
    },
    {
        "id":  "hab_quebrador_de_c_digos",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "QUEBRADOR DE CÓDIGOS",
        "cost":  3,
        "repeatable":  true,
        "req":  "Informática 6",
        "desc":  "Reduza em uma etapa o tempo entre rolamentos durante um Teste prolongado de informática feito para invadir um sistema."
    },
    {
        "id":  "hab_quebrar_ritmo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "QUEBRAR RITMO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 4",
        "desc":  "Quando um alvo realizar um ataque corpo-a-corpo contra você e a ação antecedente do atacante também tiver sido um ataque contra você, você pode consumir um Dado de Combate para forçar o oponente a rolar seu Teste de Acerto duas vezes e manter o menor resultado."
    },
    {
        "id":  "hab_recarga_r_pida",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RECARGA RÁPIDA",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas de fogo 6",
        "desc":  "Quando realizar uma recarga rápida, some um bônus de +3 ao resultado."
    },
    {
        "id":  "hab_recarga_ousada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RECARGA OUSADA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas de fogo 6",
        "desc":  "Uma vez por rodada, você pode tentar realizar uma recarga rápida, sofrendo no teste dessa uma penalidade de -5. Se a recarga rápida for bem-sucedida, você pode se Rebalancear como uma ação livre."
    },
    {
        "id":  "hab_raz_o_dedutiva",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RAZÃO DEDUTIVA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação, Exatas 8",
        "desc":  "Quando estiver observando uma máquina ou um lugar, como uma ação simples, você pode tentar um Teste de Investigação + Inteligência (DT 20). Se for bem-sucedido nesse Teste, você consegue deduzir perfeitamente a estrutura do local (como a disposição dos seus cômodos, o número d..."
    },
    {
        "id":  "hab_reconstitui_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RECONSTITUIÇÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Investigação, Exatas 8",
        "desc":  "Por 2 PA, você pode analisar um ambiente, buscando pistas para reconstruir fatos ocorridos ali. Faça um Teste de Investigação + Inteligência (DT 20). Se bem-sucedido, você consegue rastrear eventos ocorridos nos últimos dez minutos, mais dez minutos para cada 5 pontos na marge..."
    },
    {
        "id":  "hab_reverter_fluxo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "REVERTER FLUXO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 6",
        "desc":  "Ao realizar um contra-ataque, você pode consumir um Dado de Combate para somar metade da Força do seu atacante como um modificador físico à sua Força para efeitos do dano causado."
    },
    {
        "id":  "hab_ref_gio_da_raz_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "REFÚGIO DA RAZÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes performáticas, Política 6",
        "desc":  "Em seu turno de fala, role um Teste de fala + Calma (DT 15). Se o seu resultado superar a DT, e para cada 5 a mais além desse valor, some +1 à sua Resistência Mental até o início de seu próximo turno de fala."
    },
    {
        "id":  "hab_rejei_o_de_autoridade",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "REJEIÇÃO DE AUTORIDADE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Magia 8",
        "desc":  "Quando um inimigo ativar seu Território Especial, se você vencer o Teste de Ativação, o Território Especial será negado para todos os personagens nesta rodada."
    },
    {
        "id":  "hab_reposicionar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "REPOSICIONAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 4",
        "desc":  "Quando você se Reequilibrar estando agarrado, você recupera todos os Dados de Combate que recuperaria normalmente."
    },
    {
        "id":  "hab_ricochetear",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RICOCHETEAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Arqueria, Armas de fogo 8",
        "desc":  "Quando realizar um disparo com a Perícia de entrada, você pode consumir um Dado de Combate e aceitar sofrer uma penalidade de -5 em seu Teste de acerto para, em troca, ricochetear o disparo contra uma parede ou outra superfície sólida, alterando sua direção."
    },
    {
        "id":  "hab_ritmo_combinado",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "RITMO COMBINADO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 4",
        "desc":  "Se você escolher atacar um alvo que tenha sido atacado, nessa mesma rodada, por um aliado que também tenha esse Talento, você recebe um bônus de +3 em seu Teste de Acerto. Caso mais de um aliado com esse Talento tenha atacado esse mesmo alvo, cada ataque adicional aumentará o ..."
    },
    {
        "id":  "hab_sakura_fubuki",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SAKURA FUBUKI",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas brancas, Desarmado 4",
        "desc":  "Se você realizar um contra-ataque bem-sucedido após aparar um ataque, você pode consumir um Dado de Combate para contar seu dano como o dobro do valor normal para efeitos de superar o Equilíbrio do oponente."
    },
    {
        "id":  "hab_saque_r_pido",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SAQUE RÁPIDO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas brancas, armas de fogo 4",
        "desc":  "Quando rolar um Teste para sacar uma arma da categoria selecionada, você recebe um bônus de +3 no resultado ."
    },
    {
        "id":  "hab_senso_de_ritmo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SENSO DE RITMO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas Brancas, Atletismo, Desarmado 6",
        "desc":  "Quando realizar uma Evasão bem-sucedida, você pode automaticamente consumir 1 PA para se Rebalancear."
    },
    {
        "id":  "hab_sobrecarregar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SOBRECARREGAR",
        "cost":  3,
        "repeatable":  true,
        "req":  "Magia 4",
        "desc":  "Quando ativar uma Habilidade sobrenatural, você pode consumir um Dado de Combate e 1 PM adicional para aumentar o Nível efetivo da habilidade em 1. Para cada vez que adquirir esta Habilidade, aumente o ganho de Nível efetivo e o consumo de PM em 1."
    },
    {
        "id":  "hab_soco_de_uma_polegada",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SOCO DE UMA POLEGADA",
        "cost":  2,
        "repeatable":  false,
        "req":  "Desarmado 6",
        "desc":  "Quando realizar um ataque desarmado contra um alvo, você pode consumir um Dado de Combate e sofrer uma penalidade de -5 em seu Teste de acerto. Se o ataque fizer contato, você e o alvo rolam um Teste Resistido de Força. Se você vencer o Teste, o alvo é empurrado para trás um m..."
    },
    {
        "id":  "hab_sem_sombra",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SEM SOMBRA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Infiltração 6",
        "desc":  "Quando você falhar em um Teste de Infiltração, você pode escolher deixar para trás uma pequena pista de sua presença, como um boneco ou pegadas, e, em troca, rolar o Teste novamente. Você não pode usar essa habilidade duas vezes em sequência."
    },
    {
        "id":  "hab_star_power",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "STAR POWER",
        "cost":  3,
        "repeatable":  false,
        "req":  "Artes Performáticas, Política 6",
        "desc":  "Um número de vezes por debate equivalente a metade de suas graduações na Perícia de entrada, você pode dobrar o dano mental causado."
    },
    {
        "id":  "hab_supera_o",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "SUPERAÇÃO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo, Armas Brancas, Arquearia, Desarmado 4",
        "desc":  "Por 1 PA, role um Teste da Perícia de entrada + Resistência. Você recebe um modificador físico em seu bônus de Força ou Agilidade equivalente a 1 para cada 5 pontos no resultado desse Teste por uma rodada."
    },
    {
        "id":  "hab_tempestade_de_flechas",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TEMPESTADE DE FLECHAS",
        "cost":  5,
        "repeatable":  false,
        "req":  "Arquearia 4",
        "desc":  "Quando realizar um ataque com um arco e flecha, você pode consumir um Dado de Combate para fazer disparos automáticos, contando sua taxa de disparo como metade de suas graduações em Arquearia."
    },
    {
        "id":  "hab_tempestade_s_bita",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TEMPESTADE SÚBITA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, desarmado 6",
        "desc":  "Quando você for bem-sucedido em uma defesa ativa feita como parte de um contra-ataque, você pode consumir um Dado de Combate para ativar esse Talento. Seu contra-ataque não causa dano, mas, no lugar disso, deixa o alvo Exausto +1 por uma rodada para cada 5 pontos de dano que e..."
    },
    {
        "id":  "hab_tiro_interceptador",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TIRO INTERCEPTADOR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas de Fogo, Arquearia, Investigação 10",
        "desc":  "Quando for alvo de um ataque com armas de fogo, você pode consumir um Dado de Combate para reagir realizando um contra-ataque especial com uma arma de longo alcance que tenha. Role um Teste de Acerto contra o Teste de Acerto do oponente . Se você vencer, você bloqueia o ataque..."
    },
    {
        "id":  "hab_travar_e_deslocar",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TRAVAR E DESLOCAR",
        "cost":  3,
        "repeatable":  false,
        "req":  "Desarmado 4",
        "desc":  "Uma vez que tenha agarrado um membro de um alvo, você pode escolher realizar um ataque para deslocar esse membro. Role Teste resistido de Força + Desarmado contra Força + Desarmado ou Agilidade + Desarmado desse alvo. Se vencer, você pode aplicar seu Dano Natural ao membro e d..."
    },
    {
        "id":  "hab_treinamento_de_escudo",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TREINAMENTO DE ESCUDO",
        "cost":  1,
        "repeatable":  true,
        "req":  "Armas brancas 4",
        "desc":  "Reduz em 1 a penalidade de acerto causada por escudos, até uma penalidade mínima de 0."
    },
    {
        "id":  "hab_tuning_r_pido",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "TUNING RÁPIDO",
        "cost":  3,
        "repeatable":  false,
        "req":  "Veículos, Profissão, Exatas 6",
        "desc":  "Selecione um veículo em que possa mexer e faça um Teste da Perícia de entrada + Inteligência. Para cada 5 pontos obtidos nesse Teste, você pode adicionar uma melhoria a esse veículo. Essas melhorias se mantêm por apenas uma hora antes de pararem de funcionar. Essa ação toma 15..."
    },
    {
        "id":  "hab_velocista",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "VELOCISTA",
        "cost":  3,
        "repeatable":  true,
        "req":  "Atletismo 4",
        "desc":  "Seu multiplicador de velocidade em corrida aumenta em 0,5."
    },
    {
        "id":  "hab_virada_r_pida",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "VIRADA RÁPIDA",
        "cost":  3,
        "repeatable":  false,
        "req":  "Atletismo 6",
        "desc":  "Você pode contar todo o seu movimento, independentemente de direção, para efeito de seus ataques em movimento."
    },
    {
        "id":  "hab_zona_de_tempestade",
        "kind":  "habilidade",
        "cat":  "habilidade",
        "name":  "ZONA DE TEMPESTADE",
        "cost":  3,
        "repeatable":  false,
        "req":  "Armas brancas, Desarmado 6",
        "desc":  "Sua Zona de Controle é tratada como Terreno Desfavorável por todos os inimigos."
    }
];
