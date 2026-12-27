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
