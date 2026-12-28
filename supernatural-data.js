// supernatural-data.js — Catálogo estático de Talentos Sobrenaturais e Opções Universais
// extraído de Peculiaridades.docx (Anomalia).

export const SUP_KIND_LABELS = {
  habilidade: "Habilidade",
  propriedade: "Propriedade",
  talento: "Talento"
};

/**
 * Calcula o custo final de um Talento Sobrenatural segundo as regras do sistema:
 * - Multiplicadores (ex.: x2) aplicam sobre o valor base do talento.
 * - Opções aditivas/redutoras somam depois (com suporte a /Nível).
 * - Opções que reduzem custo jamais levam abaixo de max(1, ceil(base / 4)).
 */
export function calcSupernaturalCost(baseCost, activeOptions = []) {
  const base = Math.max(1, Math.round(Number(baseCost) || 1));
  const minCost = Math.max(1, Math.ceil(base / 4));
  let multExtra = 0;
  let delta = 0;
  const parts = [`Base ${base}`];

  if (Array.isArray(activeOptions)) {
    for (const opt of activeOptions) {
      if (!opt) continue;
      const lv = Math.max(1, Math.round(Number(opt.level) || 1));
      const mult = Number(opt.mult) || 1;
      const cost = Number(opt.cost) || 0;
      if (mult > 1) {
        const add = Math.round(base * (mult - 1));
        multExtra += add;
        parts.push(`${opt.name} (×${mult}: +${add})`);
      } else if (cost !== 0) {
        const d = opt.perLevel ? cost * lv : cost;
        delta += d;
        const lvTag = opt.perLevel && lv > 1 ? ` ×${lv}` : "";
        parts.push(`${opt.name}${lvTag} (${d > 0 ? `+${d}` : d})`);
      } else {
        parts.push(`${opt.name}`);
      }
    }
  }

  const raw = base + multExtra + delta;
  const finalCost = Math.max(minCost, raw);
  const clamped = raw < minCost;
  return {
    baseCost: base,
    minCost,
    multExtra,
    delta,
    rawCost: raw,
    finalCost,
    clamped,
    breakdown: `${parts.join(" + ").replace(/\+ \(/g, "(")} = ${finalCost} PC${clamped ? ` (piso mín. ${minCost})` : ""}`
  };
}

export function computeSupernaturalTotals(entries) {
  let pcTotal = 0;
  let ppTotal = 0;
  if (!Array.isArray(entries)) return { pcTotal, ppTotal };
  for (const en of entries) {
    if (!en) continue;
    const calc = calcSupernaturalCost(en.cost, en.options);
    if (en.payWith === "pp") {
      ppTotal += calc.finalCost * 2;
    } else {
      pcTotal += calc.finalCost;
    }
  }
  return { pcTotal, ppTotal };
}

export function formatEssRange(metaStr, ess) {
  const s = String(metaStr || "").toLowerCase();
  const e = Math.max(0, Math.round(Number(ess) || 0));
  if (s.includes("distante")) return `Distante (${e} km)`;
  if (s.includes("longo")) return `Longo (${e * 100} m)`;
  if (s.includes("médio") || s.includes("medio")) return `Médio (${e * 10} m)`;
  if (s.includes("próximo") || s.includes("proximo")) return `Próximo (${e} m)`;
  if (s.includes("toque")) return "Toque";
  if (s.includes("si mesmo")) return "Si mesmo";
  return "";
}

export function formatEssDuration(metaStr, ess) {
  const s = String(metaStr || "").toLowerCase();
  const e = Math.max(0, Math.round(Number(ess) || 0));
  if (s.includes("instantânea") || s.includes("instantanea")) return "Instantânea";
  if (s.includes("breve")) return `Breve (${e} rod.)`;
  if (s.includes("média") || s.includes("media")) return `Média (${e} min)`;
  if (s.includes("prolongada")) return `Prolongada (${e * 10} min)`;
  if (s.includes("longa")) return `Longa (${e} h)`;
  if (s.includes("1 rodada") || s.includes("1  rodada")) return "1 rodada";
  if (s.includes("passivo")) return "Passivo";
  return "";
}

export const SUPERNATURAL_TALENTS = [
    {
        "id":  "sup_adivinha_o",
        "name":  "ADIVINHAÇÃO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "1  rodada, Próximo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode somar metade do Nível Ajustado a um Teste de Fala.",
        "majorMeta":  "Breve, Especial, Especial",
        "majorDesc":  "Selecione um alvo vivo sobre que você possa identificar de alguma maneira, seja por uma imagem, uma foto, um pertence ou um nome e role um Teste de Ativação contra ele. Em um sucesso, você pode fazer um número de perguntas sobre essa pessoa equivalente ao Nível da Liberação, recebendo respostas absolutamente verdadeiras sobre ela. Essas perguntas devem ser de apenas uma oração, ter uma resposta de uma oração e não podem envolver informações sobre um segundo alvo. Você só pode usar a Liberação maior desse Talento...",
        "options":  [
                        {
                            "key":  "busca",
                            "name":  "BUSCA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Seu Talento também pode ser utilizado sobre objetos ou para perguntas gerais, como se irá chover ou se uma determinada ação na bolsa irá valorizar em uma semana. Você ainda só pode fazer cada pergunta uma vez."
                        },
                        {
                            "key":  "extra",
                            "name":  "EXTRA",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Você pode ativar este Talento contra um mesmo alvo um número de vezes a mais equivalente ao número de Níveis desta Opção."
                        },
                        {
                            "key":  "meio",
                            "name":  "MEIO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um tipo de objeto, como cartas, búzios, dados, ossos, etc. Ao usar sua adivinhação, você deve interagir com o objeto selecionado e espalhá-lo de maneira aleatória. O Narrador então responderá à pergunta feita via adivinhação utilizando o meio selecionado, cabendo a você interpretá-lo."
                        },
                        {
                            "key":  "profecia",
                            "name":  "PROFECIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes modificações à habilidade base. Liberação menor 1  rodada, Próximo, Concentrado Selecione um tipo de dano. O alvo desse Talento pode somar metade do Nível Ajustado em Testes de Defesa contra ataques que causem esse tipo de dano. Liberação maior Prolongada, Próximo, Concentrado Selecione um tipo..."
                        },
                        {
                            "key":  "vibra_es",
                            "name":  "VIBRAÇÕES",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes modificações à habilidade base. Liberação menor Passivo, Si mesmo, Concentrado Você consegue enxergar uma leve aura luminosa ao redor de pessoas que indica o estado mental delas. Você recebe um bônus equivalente à metade do Nível Ajustado em Testes de Fala. Esse é um efeito mental. Liberação ma..."
                        }
                    ]
    },
    {
        "id":  "sup_ataque_especial",
        "name":  "ATAQUE ESPECIAL",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, Próximo, Concentrado",
        "minorDesc":  "Uma vez por rodada, você pode realizar um ataque com a Perícia + Atributo. Esse ataque tem precisão 3 e causa dano equivalente a Essência + o dobro Nível Ajustado (Ess + NA x 2. O dano causado pode ser cortante, perfurante, contundente, queimante, congelante ou chocante. Essa escolha é feita quando o talento é adquirido e não pode ser alterada.",
        "majorMeta":  "Instantânea, Médio, Concentrado",
        "majorDesc":  "Funciona como a Liberação Menor, exceto que a precisão é 5 e o dano causado é igual à sua Essência somado ao Nível Ajustado vezes 5 (Ess + NA x 5). Combate Rápido: Quando você lutar Agressivamente, some o Nível dessa Habilidade à sua Defesa.",
        "options":  [
                        {
                            "key":  "adaptativo",
                            "name":  "ADAPTATIVO",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione um tipo de dano que seu ataque não causa. Você pode alterar o dano do ataque para esse tipo."
                        },
                        {
                            "key":  "chuva",
                            "name":  "CHUVA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode dividir o dano da Liberação Maior deste Talento entre alvos dentro do seu alcance. Ao fazer isso, distribua o Nível Ajustado da Liberação Maior deste Talento em várias liberações. Você deve rolar seu Teste de Ativação e Acerto apenas uma vez, porém pode mirar em vários alvos."
                        },
                        {
                            "key":  "combina_o",
                            "name":  "COMBINAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A Liberação Menor desse Talento pode ser usada como uma ação componente junto a um ataque corpo-a-corpo."
                        },
                        {
                            "key":  "constela_o",
                            "name":  "CONSTELAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  ""
                        },
                        {
                            "key":  "cone",
                            "name":  "CONE",
                            "priceLabel":  "+10/Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "A liberação maior desse ataque pode ser projetada como um cone de 1-0,25. Para cada Nível adicional, aumente o Tamanho Inicial em 1 ou a Dispersão em 0,25."
                        },
                        {
                            "key":  "dano_cont_nuo",
                            "name":  "DANO CONTÍNUO",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Um alvo atingido pela Liberação Maior desse Talento deve Resistir com Reação ou irá sofrer, no início de cada um de seus turnos, 1 ponto de dano  por Nível dessa Opção. O tipo de dano deve ser um dos tipos de dano causados pelo Ataque. Esse efeito permanece ativo por um número de rodadas equivalente à margem de falh..."
                        },
                        {
                            "key":  "dano_espiritual",
                            "name":  "DANO ESPIRITUAL",
                            "priceLabel":  "x3",
                            "cost":  0,
                            "mult":  3,
                            "perLevel":  false,
                            "desc":  "O ataque causa, total ou parcialmente, dano especial."
                        },
                        {
                            "key":  "dano_m_gico",
                            "name":  "DANO MÁGICO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Seu ataque especial causa dano ao PM do alvo. O dano da Liberação menor é reduzido para metade do Nível Ajustado e o dano da Liberação Maior é reduzido para 5 + Nível Ajustado."
                        },
                        {
                            "key":  "disparo_carregado",
                            "name":  "DISPARO CARREGADO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar a Liberação maior desse Talento para carregar um disparo mais forte. A Liberação maior é utilizada normalmente, porém você não realiza o disparo, podendo mantê-lo carregado por uma duração breve. Você pode usar esse modo de Liberação um número de vezes equivalente ao Nível Base do Talento. Você pode e..."
                        },
                        {
                            "key":  "drenar",
                            "name":  "DRENAR",
                            "priceLabel":  "+10/Nível, Max. +30",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Quando usar a Liberação Maior desse Talento, você recupera PV equivalente a um quarto do dano causado. Para cada Nível adicional dessa opção, aumente o PV recuperado em um quarto"
                        },
                        {
                            "key":  "driver",
                            "name":  "DRIVER",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione outro Talento sobrenatural que você tenha. Quando a Liberação Maior desse Talento causar dano a um alvo, você pode, como uma ação livre, tentar ativar o Talento selecionado contra esse alvo. Se mais de um alvo tiver sido atingido pelo Ataque Especial, você pode selecionar qualquer número de alvos até o lim..."
                        },
                        {
                            "key":  "duradouro",
                            "name":  "DURADOURO",
                            "priceLabel":  "+10/Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Essa opção só pode ser adicionada se o Ataque Especial for em disperso, área, linha ou cone. Uma vez ativado, esse Talento atingirá a primeira unidade de distância de seu alcance e então avançará uma unidade de distância no início de cada rodada seguinte por uma duração breve. Alvos que entram em contato com o ataqu..."
                        },
                        {
                            "key":  "linha",
                            "name":  "LINHA",
                            "priceLabel":  "+10/Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Você pode formar seu ataque como uma linha de 1m de largura que avança na direção indicada até o alcance máximo, afetando todos os alvos com que entra em contato. Cada Nível dessa opção além do primeiro aumenta o tamanho da linha em 1."
                        },
                        {
                            "key":  "maldi_o",
                            "name":  "MALDIÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao realizar a Liberação maior ou menor, você não rola um Teste de Perícia + Agilidade. No lugar disso, você rola um Teste de Ativação contra o alvo para ativar a habilidade sobre ele. Esse ataque não tem Precisão, mas funciona como um ataque mágico contra a Guarda Mágica do alvo."
                        },
                        {
                            "key":  "mental",
                            "name":  "MENTAL",
                            "priceLabel":  "x1,5",
                            "cost":  0,
                            "mult":  1.5,
                            "perLevel":  false,
                            "desc":  "Seu ataque não causa dano físico, mas mental."
                        },
                        {
                            "key":  "mina",
                            "name":  "MINA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode ativar sua Liberação Maior ou menor como uma mina. Ao fazer isso, selecione um ponto no alcance. Você posiciona o efeito nesse ponto como uma mina. A partir de então, até o início de seu próximo turno (liberação menor) ou por uma duração breve (liberação maior), a mina permanece nesse ponto. Quando um alvo..."
                        },
                        {
                            "key":  "mortal",
                            "name":  "MORTAL",
                            "priceLabel":  "x2",
                            "cost":  0,
                            "mult":  2,
                            "perLevel":  false,
                            "desc":  "Esse Talento causa, total ou parcialmente, dano vital."
                        },
                        {
                            "key":  "preciso",
                            "name":  "PRECISO",
                            "priceLabel":  "+1/Nível",
                            "cost":  1,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Aumente a precisão do ataque em 1."
                        },
                        {
                            "key":  "terra_ardente",
                            "name":  "TERRA ARDENTE",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Por um número de rodadas equivalente a seu Nível, toda a área afetada pela Liberação Maior desse Talento se torna um terreno perigoso. A cada vez que alguém entrar ou começar seu turno em um espaço de terreno perigoso, ele sofre dano equivalente ao Nível da habilidade. O tipo desse dano é o mesmo tipo do seu Ataque ..."
                        },
                        {
                            "key":  "terra_devastada",
                            "name":  "TERRA DEVASTADA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção só pode ser selecionada para um Ataque especial em área ou cone. Após a finalização do ataque, toda a área dentro do alcance da Liberação Maior desse Talento é convertida em um Terreno Desfavorável de Nível equivalente ao Nível da habilidade."
                        }
                    ]
    },
    {
        "id":  "sup_barreira",
        "name":  "BARREIRA",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Uma vez por rodada, você pode criar uma barreira que permanece ativa até o início de seu próximo turno. Essa barreira é formada por um número de placas de 1m² equivalente ao seu Nível e cada uma tem PV equivalente ao Nível Ajustado desta habilidade. Cada placa é capaz de sustentar peso equivalente a 10 x [Essência]. Uma vez criada, uma barreira não pode ser movida nem por vo...",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "Essa habilidade funciona como a liberação menor, exceto que cria um número de placas equivalente ao dobro do Nível Ajustado e cada placa tem (Essência + Nível x 5) PV. Combate Rápido: Some Metade do Nível dessa Habilidade à Defesa de todo o grupo.",
        "options":  [
                        {
                            "key":  "armadura_ablativa",
                            "name":  "ARMADURA ABLATIVA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar sua ativação maior para criar uma barreira ao redor de um alvo dentro do seu alcance próximo, criando um número de placas ao redor dele. Quando o alvo for atingido por um ataque, PV é removido das placas antes de atingir a personagem. O dano causado às placas é aplicado antes de qualquer RD do persona..."
                        },
                        {
                            "key":  "conjura_o",
                            "name":  "CONJURAÇÃO",
                            "priceLabel":  "+10/Nível, Max: +20",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione outro Talento Sobrenatural que você tenha. Enquanto sua barreira estiver ativa, uma vez por rodada, no seu turno, você pode, como uma ação livre, ativar esse Talento contra um alvo válido que esteja completamente cercado pela sua barreira, mesmo que esse esteja fora do alcance original do Talento ou Magia...."
                        },
                        {
                            "key":  "cortina",
                            "name":  "CORTINA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Toda a área cercada pela sua barreira é impenetrável por sentidos normais e mesmo por percepções naturais incomuns, como infravermelho ou visão de calor."
                        },
                        {
                            "key":  "escudo_de_emerg_ncia",
                            "name":  "ESCUDO DE EMERGÊNCIA",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você for alvo de um ataque, você pode usar a Liberação Menor do Talento Base como parte de sua Defesa Ativa, somando o Nível desta habilidade ao resultado do seu Teste de defesa."
                        },
                        {
                            "key":  "especializa_o",
                            "name":  "ESPECIALIZAÇÃO",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione um tipo de dano. Sua barreira recebe Redução de dano mágica equivalente a seu bônus de Essência contra esse tipo de dano. Para cada Nível adicional, selecione mais um tipo de dano."
                        },
                        {
                            "key":  "exorcismo",
                            "name":  "EXORCISMO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um tipo de criatura (como ‘homens’, ‘mulheres’, ‘seres sobrenaturais’, ‘animais’). Criaturas do tipo selecionado que estejam cercadas pela sua barreira sofrem uma penalidade equivalente ao Nível ajustado em seus Testes."
                        },
                        {
                            "key":  "guiar",
                            "name":  "GUIAR",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Uma vez que sua barreira tenha sido criada, por 1 PA, você pode mover um número de placas equivalente a seu bônus de Essência, deslocando elas até [Essência] metros"
                        },
                        {
                            "key":  "flutuante",
                            "name":  "FLUTUANTE",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode criar barreiras no ar. Barreiras que estejam no ar podem sustentar até 15kg/[Essência]."
                        },
                        {
                            "key":  "fortaleza_m_vel",
                            "name":  "FORTALEZA MÓVEL",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando criar uma barreira, você pode configurá-la para se mover automaticamente junto a um certo alvo."
                        },
                        {
                            "key":  "fronteira_esf_rica",
                            "name":  "FRONTEIRA ESFÉRICA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes modificações à habilidade base. Liberação menor Uma rodada, Próximo, Área Uma vez por rodada, você pode criar uma barreira esférica com PV equivalente a seu Nível e um raio equivalente ao Nível Ajustado da Liberação. Essa barreira é sólida, funcionando como uma parede Uma vez criada, a barreira..."
                        },
                        {
                            "key":  "imaterial",
                            "name":  "IMATERIAL",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Barreiras criadas por você não são físicas e não possuem PV e, portanto, não podem ser destruídas, mas ainda podem ser desencantadas. Todas as outras habilidades normalmente aplicáveis se mantêm."
                        },
                        {
                            "key":  "interfer_ncia_m_gica",
                            "name":  "INTERFERÊNCIA MÁGICA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao criar sua barreira, role um Teste de Ativação. Magias conjuradas a partir do lado de fora da barreira devem superar o resultado desse Teste para que possam afetar alvos do lado de dentro. Você pode, porém, deixar magias específicas passarem."
                        },
                        {
                            "key":  "lei_reversa",
                            "name":  "LEI REVERSA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Estabeleça uma condição especial (como ‘ser noite’ ou ‘estar chovendo’). Dentro de sua barreira, essa condição sempre é considerada verdadeira."
                        },
                        {
                            "key":  "parede_de_fogo",
                            "name":  "PAREDE DE FOGO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua barreira é criada, você pode fazer com que ela cause dano equivalente a seu bônus de Essência contra alvos que entrem em contato com ela. Esse dano pode ser queimante, congelante, chocante, penetrante, cortante ou contundente. Alvos em contato contínuo com a barreira sofrem esse dano apenas uma vez por ro..."
                        },
                        {
                            "key":  "pris_o",
                            "name":  "PRISÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando um alvo dentro de sua barreira ou completamente cercado por ela tentar sair ou entrar, ele deve passar em um Teste de Essência (DT 10 + Nível Ajustado) ou não poderá fazê-lo. Esse Teste só pode ser tentado uma vez por unidade de tempo deste Talento."
                        }
                    ]
    },
    {
        "id":  "sup_basti_o",
        "name":  "BASTIÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Livre",
        "minorDesc":  "Uma vez por rodada, quando você sofrer dano, reduza o dano final em metade do seu Nível.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Você recebe redução de dano mágica equivalente ao 3 + o dobro do seu Nível e aumenta seu Equilíbrio pelo mesmo valor. Combate RápidoAumente sua Defesa pelo Nível dessa Habilidade.",
        "options":  [
                        {
                            "key":  "ablativa",
                            "name":  "ABLATIVA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Uma vez que a liberação maior dessa habilidade é ativada, a cada vez que você sofrer dano, diminua a redução de dano oferecida pelo talento em 1."
                        },
                        {
                            "key":  "concentrado",
                            "name":  "CONCENTRADO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usar sua Liberação Maior, você pode escolher focar a Redução de dano em partes do seu corpo. Você pode reduzir o Nível Ajustado dessa Ativação em um número qualquer e, em troca, contar o Nível Ajustado como o dobro para efeito de uma parte específica do seu corpo."
                        },
                        {
                            "key":  "detona_o_preventiva",
                            "name":  "DETONAÇÃO PREVENTIVA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando estiver com sua Liberação Maior ativa e sofrer um ataque, você pode, como uma ação livre, escolher encerrar os efeitos de sua Liberação maior imediatamente. Para cada turno restante na duração da ativação no momento em que essa função é ativada, aumente a redução de dano para efeito desse ataque em 2."
                        },
                        {
                            "key":  "especializa_o",
                            "name":  "ESPECIALIZAÇÃO",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione um tipo de dano. Seu Nível conta como +2 para efeito da redução recebida contra esse tipo de dano. Para cada Nível adicional, você pode aumentar o seu Nível efetivo em +1 para um mesmo tipo de dano ou para outro tipo."
                        },
                        {
                            "key":  "explos_o_reversa",
                            "name":  "EXPLOSÃO REVERSA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Instantâneo, Si mesmo, Concentrado, Livre Uma vez por rodada, quando um inimigo causar dano a você, você pode ativar essa habilidade após calcular os efeitos do dano. Ao fazer isso, você causa, automaticamente, [Nível x 2] pontos de dano do mesmo tipo ao ..."
                        },
                        {
                            "key":  "f_sica",
                            "name":  "FÍSICA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A redução de dano recebida por esse Talento passa a ser natural e não mágica."
                        },
                        {
                            "key":  "muralha_de_prote_o",
                            "name":  "MURALHA DE PROTEÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto sua Liberação maior estiver ativa, aliados num alcance próximo de você recebem redução de dano mágica e um bônus em seu Equilíbrio equivalentes ao Nível Ajustado. Esse é um efeito de Aura."
                        },
                        {
                            "key":  "repuls_o",
                            "name":  "REPULSÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a Liberação Maior deste Talento estiver ativa, a cada ação em que um inimigo entrar em contato com você, ele sofrerá dano equivalente ao Nível Ajustado desta Liberação. O tipo de dano é decidido na compra dessa opção e pode ser qualquer um exceto Vital e Especial."
                        }
                    ]
    },
    {
        "id":  "sup_ben_o",
        "name":  "BENÇÃO",
        "kind":  "talento",
        "cost":  10,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Uma vez por rodada, você pode aplicar uma Bênção sobre um aliado.",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "Você aplica uma Bênção sobre um aliado. Combate RápidoAumente o Ataque ou a Defesa de um aliado pelo Nível dessa Habilidade.",
        "options":  [
                        {
                            "key":  "ben_o_maior",
                            "name":  "BENÇÃO MAIOR",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Quando ativar a Liberação Maior desse Talento, você pode aplicar uma bênção adicional por cada Nível dessa Opção."
                        },
                        {
                            "key":  "b_n_o_destrui_o",
                            "name":  "BÊNÇÃO - DESTRUIÇÃO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar uma Benção para aumentar todo o causado pelo alvo pelo Nível Ajustado. Esse dano pode ser de um tipo específico (exceto vital e especial) definido na compra dessa opção ou do mesmo tipo causado pelo ataque do alvo."
                        },
                        {
                            "key":  "b_n_o_fortalecimento",
                            "name":  "BÊNÇÃO - FORTALECIMENTO",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Ao adquirir essa Opção, selecione um Atributo Básico ou Derivado. Sua Bênção dá ao alvo um modificador mágico equivalente ao Nível Efetivo da ativação no Atributo selecionado. Níveis adicionais dessa Opção permitem selecionar Atributos adicionais."
                        },
                        {
                            "key":  "ben_o_prote_o",
                            "name":  "BENÇÃO - PROTEÇÃO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar uma Benção para conceder ao alvo Redução de Dano mágica igual ao Nível Ajustado desta habilidade."
                        },
                        {
                            "key":  "b_n_o_talento",
                            "name":  "BÊNÇÃO - TALENTO",
                            "priceLabel":  "+5, +1/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Ao adquirir essa Opção, selecione um Talento sobrenatural ou Talento Natural (mas não uma habilidade) cujo Preço seja equivalente a até, no máximo, seu Nível +3 (você pode modificar, mas não trocar, o Talento selecionado a cada vez que sobe de Nível). Para cada Nível adicional dessa Opção, aumente o preço máximo do ..."
                        }
                    ]
    },
    {
        "id":  "sup_clarivid_ncia",
        "name":  "CLARIVIDÊNCIA",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "ComponenteInstantâneaSi mesmoConcentrado",
        "minorDesc":  "Uma vez por rodada, esse Talento pode ser ativado como uma ação componente quando você estiver rolando um Teste de Investigação para somar metade do seu nível (arredondado para cima) a seus Teste de Investigação.",
        "majorMeta":  "Média, Distante, Concentrado",
        "majorDesc":  "Selecione um alvo cuja existência você conhece, seja esse alvo um objeto ou um indivíduo. Role um Teste de Ativação, sofrendo nesse uma penalidade de -2 caso nunca tenha visto o alvo pessoalmente. Secretamente, o narrador aplica a esse Teste de Ativação uma penalidade de -1 para cada 100m/[Essência] de distância entre você e o alvo. Se o Teste for bem-sucedido, você pode observar mentalmente o alvo e tudo aquilo num alcance próximo dele. Combate RápidoQuando o grupo lutar Defensivamente, some metade do Nível des...",
        "options":  [
                        {
                            "key":  "la_o_simp_tico",
                            "name":  "LAÇO SIMPÁTICO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para que possa usar a liberação maior desse Talento, você deve ter em mãos uma parte do objeto ou do indivíduo que deseja localizar. Para o caso de indivíduos, você pode substituir a parte do indivíduo por um objeto pertencente a ele, sofrendo, porém, uma penalidade de -5 em seu Teste de Ativação."
                        },
                        {
                            "key":  "limite_sensorial",
                            "name":  "LIMITE SENSORIAL",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione visão ou audição. Quando usando a Liberação Maior desse Talento, você recebe somente informação sensorial referente ao sentido que selecionou."
                        },
                        {
                            "key":  "meio",
                            "name":  "MEIO",
                            "priceLabel":  "-5 ou +5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os resultados da Liberação Maior desse Talento devem ser exibidos numa superfície reflexiva, como uma bacia de água ou um espelho. Se um objeto do tipo não estiver disponível, a imagem obtida pela clarividência não poderá ser visualizada."
                        },
                        {
                            "key":  "vis_o_remota",
                            "name":  "VISÃO REMOTA",
                            "priceLabel":  "+0 ou +10",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usando a Liberação Maior desse Talento, você não seleciona um alvo. Ao invés disso, você projeta seus sentidos para fora de seu corpo. Enquanto estiver fazendo isso, você perde toda a capacidade sensorial em seu próprio corpo, mas pode mover seus sentidos livremente, inclusive através de paredes, como uma açã..."
                        },
                        {
                            "key":  "terminal_remoto",
                            "name":  "TERMINAL REMOTO",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para efeitos de seus Talentos sobrenaturais, você pode contar um ambiente observado pela Liberação Maior desse Talento (ou a posição de seus sentidos) como a localização de seu corpo."
                        }
                    ]
    },
    {
        "id":  "sup_comunica_o_animal",
        "name":  "COMUNICAÇÃO ANIMAL",
        "kind":  "habilidade",
        "cost":  10,
        "minorMeta":  "Si mesmoConcentrado",
        "minorDesc":  "Você pode usar sua Política para afetar o comportamento de animais, como se estivesse o fazendo com humanos.",
        "majorMeta":  "MédiaSi mesmoConcentrado",
        "majorDesc":  "Ao ativar esse Talento, você passa a poder se comunicar verbalmente com animais e também a entender a comunicação dessas criaturas, podendo entender o que animais dizem. Combate RápidoQuando você estiver lutando em um ambiente que tenha animais com os quais você possa falar, some o Nível dessa Habilidade à Defesa do grupo.",
        "options":  [
                        {
                            "key":  "limitado",
                            "name":  "LIMITADO",
                            "priceLabel":  "-3/Nível, Max: -6",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Um Nível dessa Opção reduz o escopo dessa habilidade a uma família de animais (como canídeos, felinos, moluscos, etc.). Dois Níveis reduzem o escopo a uma espécie de animais (como gatos domésticos ou texugos)."
                        }
                    ]
    },
    {
        "id":  "sup_conhecimento_sobrenatural",
        "name":  "CONHECIMENTO SOBRENATURAL",
        "kind":  "habilidade",
        "cost":  25,
        "minorMeta":  "ComponenteInstantâneaSi mesmoConcentrado",
        "minorDesc":  "Uma vez por rodada, você pode somar metade do Nível Ajustado a um Teste de Perícia que realizar.",
        "majorMeta":  "Prolongada, Si mesmo, Concentrado",
        "majorDesc":  "Você recebe 6 PP/Nível. Esses PP podem ser utilizados para comprar graduações, técnicas treinadas e habilidades, mas não habilidades sobrenaturais ou magias. Uma vez distribuídos, esses pontos não poderão ser movidos durante esse uso do Talento. Combate RápidoSome metade do Nível dessa Habilidade a seu Ataque ou Defesa.",
        "options":  [
                        {
                            "key":  "copista",
                            "name":  "COPISTA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você só pode ativar essa habilidade para copiar habilidades e Perícias de pessoas que esteja observando no momento da ativação."
                        },
                        {
                            "key":  "biblioteca_oculta",
                            "name":  "BIBLIOTECA OCULTA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar seus PP para comprar Talentos sobrenaturais. Se você selecionou a opção Limitado, você pode escolher comprar apenas Talentos sobrenaturais ao invés de Perícias ou Habilidades/Técnicas. Habilidades adquiridas dessa maneira só podem ser Ativadas uma vez a cada uso e você só pode ter uma habilidade ativa..."
                        },
                        {
                            "key":  "limitado",
                            "name":  "LIMITADO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione Perícias ou Habilidades e Técnicas. Você só pode aplicar os Pontos de Perícia dados pela Liberação Maior desse Talento à seleção feita."
                        },
                        {
                            "key":  "memoriza_o",
                            "name":  "MEMORIZAÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para que adquira uma Perícia ou Habilidade, você deve se expor a um uso dela, seja assistindo a um vídeo dessa sendo realizada, lendo um livro ou vendo uma utilização prática. Cada 10 minutos de exposição te autorizam a aplicar 1 Ponto de Perícia a essa Perícia ou Habilidade em sua próxima ativação desse Talento."
                        }
                    ]
    },
    {
        "id":  "sup_corpo_leve",
        "name":  "CORPO LEVE",
        "kind":  "habilidade",
        "cost":  10,
        "minorMeta":  "ComponenteInstantâneaSi mesmoConcentrado",
        "minorDesc":  "Toda a queda que você sofrer é reduzida em um número de metros equivalente a seu Nível.",
        "majorMeta":  "Média, Si mesmo, Concentrado",
        "majorDesc":  "Quando você realizar um Salto, você recebe um bônus de +5/Nível no resultado final desse. Ademais, você pode andar sobre a água como se fosse uma superfície sólida. Combate RápidoReduza Penalidades de Terreno por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "passos_gentis",
                            "name":  "PASSOS GENTIS",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto sob efeito da Liberação Maior, quando você Saltar, você pode consumir uma Ação Componente para contar o ar como uma superfície sólida por uma ação."
                        },
                        {
                            "key":  "queda_lenta",
                            "name":  "QUEDA LENTA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto sob efeito da Liberação Maior, conte seu Nível inteiro para efeito da sua Liberação Menor."
                        }
                    ]
    },
    {
        "id":  "sup_corpo_puro",
        "name":  "CORPO PURO",
        "kind":  "propriedade",
        "cost":  15,
        "minorMeta":  "Passiva, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Some metade do Nível de Ativação a Testes para resistir ou remover estados alterados físicos.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Enquanto este Talento estiver ativo, ignore um número de Níveis de estados alterados físicos equivalente ao Nível da Liberação. Combate Rápido-",
        "options":  [
                        {
                            "key":  "autossuficiente",
                            "name":  "AUTOSSUFICIENTE",
                            "priceLabel":  "+1",
                            "cost":  1,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Reduza a sua necessidade de comida e água em um número de unidades equivalente a metade de seu Nível (arredondado para cima)."
                        },
                        {
                            "key":  "incans_vel",
                            "name":  "INCANSÁVEL",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode negar um número de Níveis de Exaustão equivalente a metade de seu Nível, arredondado para cima."
                        },
                        {
                            "key":  "mente_pura",
                            "name":  "MENTE PURA",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Aplique os efeitos da Liberação Menor e Maior do Talento base a estados alterados mentais."
                        }
                    ]
    },
    {
        "id":  "sup_cria_o",
        "name":  "CRIAÇÃO",
        "kind":  "talento",
        "cost":  25,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Uma vez rodada, você pode ativar esse Talento para criar um objeto de Complexidade 10 x Nível Ajustado e de tamanho máximo equivalente ao Nível Ajustado, ao seu alcance físico. Objetos criados assim permanecem reais até o começo de seu próximo turno.",
        "majorMeta":  "Média, Próximo, Concentrado",
        "majorDesc":  "Esse Talento cria um objeto qualquer no alcance. Esse objeto deve ter uma complexidade máxima de 50 x Nível de Ativação e tamanho máximo equivalente ao dobro do Nível Ajustado. Esse objeto é funcionalmente igual a um objeto comum de seu tipo. Combate RápidoSome metade do Nível dessa habilidade ao Ataque e à Defesa de um aliado.",
        "options":  [
                        {
                            "key":  "arsenal",
                            "name":  "ARSENAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usar a Liberação Maior desse Talento, você pode criar vários objetos com uma única ativação, desde que a Complexidade e o tamanho total dos objetos criados não ultrapasse a Complexidade e o tamanho máximo permitidos. Para efeitos de outras opções e Talentos sobrenaturais, todos os objetos criados são consider..."
                        },
                        {
                            "key":  "composi_o",
                            "name":  "COMPOSIÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode escolher usar a liberação maior desse Talento não só para criar um objeto novo, mas também para adicionar complexidade a um objeto já existente, seja esse um objeto normal ou um objeto criado por esse Talento. A complexidade que pode ser adicionada é equivalente ao limite normal desse Talento."
                        },
                        {
                            "key":  "construto_fantasma",
                            "name":  "CONSTRUTO FANTASMA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Objetos criados por você são compostos de energia mágica materializada. Todos os objetos são obviamente irreais - são feitos de energia luminosa, são vítreos, etc. Os objetos não sofrem nenhuma alteração em sua qualidade ou usos, porém qualquer um que os veja sabe que não são reais."
                        },
                        {
                            "key":  "especializado",
                            "name":  "ESPECIALIZADO",
                            "priceLabel":  "-5/Nível, Max. -15",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Os objetos criados por esse Talento são limitados a uma determinada classe. Um Nível dessa opção limita a uma classe geral (armas brancas, armaduras, armas de fogo, um material específico, etc.), enquanto dois Níveis a uma subclasse específica (espadas, computadores, bombas, roupas, etc.) e três Níveis a um único ob..."
                        },
                        {
                            "key":  "ferramenta_encantada",
                            "name":  "FERRAMENTA ENCANTADA",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, selecione um feitiço. Ao ativar este Talento, você pode atribuir parte de seu Nível Ajustado a Níveis de feitiço ao invés de Complexidade."
                        },
                        {
                            "key":  "materializa_o_agressiva",
                            "name":  "MATERIALIZAÇÃO AGRESSIVA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento pode ser usado ofensivamente, criando matéria como um ataque contra inimigos. Adicione as seguintes Liberações ao Talento: Liberação menor: 1 PA, Instantâneo, Próximo, Concentrado: Você pode ativar essa Liberação contra um alvo no alcance para causar dano equivalente a seu Nível + Essência contra ele. O..."
                        },
                        {
                            "key":  "transmuta_o",
                            "name":  "TRANSMUTAÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse talento não pode criar matéria, apenas manipular a forma de matéria existente para torná-la em um objeto dentro dos limites normais desse Talento."
                        },
                        {
                            "key":  "usu_rio_nico",
                            "name":  "USUÁRIO ÚNICO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Apenas o criador é capaz de usar os objetos manifestados por esse Talento. Se usados por outras pessoas, eles quebrarão ou não funcionarão."
                        }
                    ]
    },
    {
        "id":  "sup_cronocinese",
        "name":  "CRONOCINESE",
        "kind":  "habilidade",
        "cost":  25,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode somar um bônus equivalente à metade do seu Nível (arredondado para baixo) em um de seus Testes de Acerto ou Defesa Ativa.",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "O alvo afetado por esse Talento pode ser acelerado ou desacelerado. Alvos acelerados recebem 1 PA adicional, além de um bônus de equivalente a seu Nível em seus Testes de Acerto e Defesa Ativa. Alvos desacelerados perdem um Ponto de Ação e sofrem uma Penalidade equivalente a seu Nível em seus Testes de Acerto e Defesa Ativa. Um alvo que esteja acelerado não pode ser acelerado novamente, assim como um alvo que esteja desacelerado não pode ser desacelerado mais uma vez. Combate RápidoSome metade do Nível dessa Hab...",
        "options":  [
                        {
                            "key":  "deslocamento_temporal",
                            "name":  "DESLOCAMENTO TEMPORAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação Menor Instantâneo,  Si mesmo, Concentrado, Componente Uma vez por rodada, você pode somar metade do Nível Ajustado a um Teste de Acerto ou Defesa ativa. Liberação maior Instantâneo,  Si mesmo, Concentrado, Componente A ação à qual esta ativação está ligada não oco..."
                        },
                        {
                            "key":  "feedback",
                            "name":  "FEEDBACK",
                            "priceLabel":  "-3/Nível",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Um alvo acelerado pela Liberação maior desse Talento sofre 1vt (ou 1ct que ignora redução de dano) no início de cada turno que permanecer acelerado."
                        },
                        {
                            "key":  "hipertempo",
                            "name":  "HIPERTEMPO",
                            "priceLabel":  "+10/Nível, Max. +20",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa Opção, você pode aumentar o efeito da Liberação maior, adicionando ou removendo 1  PA a mais e aumentando o bônus ou a penalidade em 2. Alvos que tenham seus PA reduzidos por esse efeito a 0 estão ficam parados no tempo e não podem ser afetados por nenhuma ação ou dano exceto por dano especial."
                        },
                        {
                            "key":  "refra_o_temporal",
                            "name":  "REFRAÇÃO TEMPORAL",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções a seu talento: Liberação menor Instantânea, si mesmo, Concentrado Quando for alvo de um ataque, magia ou talento sobrenatural bem-sucedido, como uma ação livre, você pode adiar os efeitos desse ataque, magia ou talento até o início de seu próximo turno. Todos os efeitos resultantes da aç..."
                        },
                        {
                            "key":  "regress_o",
                            "name":  "REGRESSÃO",
                            "priceLabel":  "+20",
                            "cost":  20,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação maior Instantâneo, Próximo, Concentrado O alvo afetado pelo Talento pode ser retornado ao estado em que estava a um número de rodadas equivalente a, no máximo, o Nível Ajustado. Objetos que o alvo esteja segurando e cujo tamanho não supere o Nível Ajustado também ..."
                        },
                        {
                            "key":  "salto_temporal",
                            "name":  "SALTO TEMPORAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação maior Instantâneo, Próximo, Concentrado Você pode adiantar o alvo no tempo em um número de rodadas equivalente ao nível ajustado. Efeitos contínuos ativos sobre o alvo, como Regeneração, se aplicam para cada rodada adiantada e as rodadas puladas são contadas para ..."
                        },
                        {
                            "key":  "tempo_interno",
                            "name":  "TEMPO INTERNO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não pode afetar outros indivíduos com esse Talento, apenas a si mesmo."
                        },
                        {
                            "key":  "tempo_limitado",
                            "name":  "TEMPO LIMITADO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Escolha entre acelerar ou desacelerar. Você só pode afetar alvos com a opção escolhida."
                        }
                    ]
    },
    {
        "id":  "sup_cura",
        "name":  "CURA",
        "kind":  "talento",
        "cost":  20,
        "minorMeta":  "Instantânea, Próximo, Concentrado",
        "minorDesc":  "Uma vez por hora, você pode recuperar PV de um alvo equivalente a metade de seu Nível. Essa habilidade não é capaz de restaurar criaturas inorgânicas ou objetos nem de recuperar dano pesado ou extremo.",
        "majorMeta":  "Instantânea, Próximo, Concentrado",
        "majorDesc":  "Você recupera um número de PV do alvo equivalente a sua Essência + o dobro do Nível da Ativação. Esse efeito permite que membros cresçam de volta ou se religuem e pode restaurar mesmo dano pesado ou extremo. Esse efeito não é capaz de restaurar criaturas inorgânicas ou objetos. Combate RápidoUm aliado ignora metade do Dano sofrido nessa rodada",
        "options":  [
                        {
                            "key":  "auto_rejei_o",
                            "name":  "AUTO-REJEIÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não pode ativar esse Talento sobre si mesmo."
                        },
                        {
                            "key":  "ego_sta",
                            "name":  "EGOÍSTA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não pode ativar esse Talento sobre alvos além de si mesmo."
                        },
                        {
                            "key":  "purifica_o",
                            "name":  "PURIFICAÇÃO",
                            "priceLabel":  "+10/Nível, Máx. +20",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Com um Nível dessa opção, quando usar a Liberação Maior desse Talento, você pode sacrificar um Nível de cura para remover um Nível de uma condição do alvo. Com dois Níveis dessa Opção, você pode sacrificar dois Níveis para tentar dissipar magias ativas sobre o alvo. Para remover efeitos sobrenaturais, você deve rola..."
                        },
                        {
                            "key":  "restaura_o",
                            "name":  "RESTAURAÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os efeitos desse talento podem ser usados para restaurar objetos danificados e curar criaturas inorgânicas. Quando restaurando objetos, cada dado permite remover um defeito de um objeto de complexidade máxima 10 x [Essência] x Nível. Para objetos de complexidade maior, para cada 10 x [Essência] x Nível a mais na com..."
                        },
                        {
                            "key":  "transfer_ncia_de_vida",
                            "name":  "TRANSFERÊNCIA DE VIDA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao usar a Liberação maior desse Talento, você não recupera PV do alvo, mas transfere uma quantidade qualquer de seu próprio PV para o alvo a ser regenerado. PV perdido por esse meio é tratado como dano vital."
                        },
                        {
                            "key":  "m_rtir",
                            "name":  "MÁRTIR",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação maior Breve, Próximo, Concentrado Selecione um número de alvos equivalente a, no máximo, o Nível Ajustado e que estejam dentro do seu alcance próximo. Você se conecta a todos esses alvos. A partir de então, por uma duração média, você pode, como uma ação livre que..."
                        }
                    ]
    },
    {
        "id":  "sup_debilita_o",
        "name":  "DEBILITAÇÃO",
        "kind":  "talento",
        "cost":  15,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Alvo sofre um número de Níveis do estado selecionado equivalente à metade do Nível ajustado.",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "Funciona como a liberação menor, porém a duração é breve. Combate RápidoReduza o Ataque e a Defesa dos inimigos pela metade do Nível Ajustado dessa Habilidade.",
        "options":  [
                        {
                            "key":  "a_reo",
                            "name":  "AÉREO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para que um alvo seja afetado pela sua debilitação, ele deve ser capaz de respirar."
                        },
                        {
                            "key":  "bola_de_neve",
                            "name":  "BOLA DE NEVE",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto um alvo estiver sob efeito de sua debilitação, no início de cada unidade de tempo, ele deve resistir com Essência ou sofrer +1 Nível do estado ativo. Caso esse Talento possa aplicar mais de um estado, apenas um estado aumentará e você deve selecionar qual no momento da ativação."
                        },
                        {
                            "key":  "degrada_o",
                            "name":  "DEGRADAÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Alvos afetados sofrem 1vt/Nível por rodada."
                        },
                        {
                            "key":  "efeitos_adicionais",
                            "name":  "EFEITOS ADICIONAIS",
                            "priceLabel":  "Variável",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Permite causar um dos seguintes efeitos no lugar daqueles listados na descrição padrão: distorção (+3), fúria (+3), loucura (+5), medo (+2), sonolência (+3), sufocamento (+5)."
                        },
                        {
                            "key":  "enfraquecimento",
                            "name":  "ENFRAQUECIMENTO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua debilitação reduz um dos atributos, definido no momento da compra, do alvo em número equivalente ao Nível desta habilidade."
                        },
                        {
                            "key":  "falha",
                            "name":  "FALHA",
                            "priceLabel":  "Variável",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "No lugar dos efeitos listados, o alvo adquire uma Falha ou redução de atributo pela duração da debilitação. O preço dessa opção, em Pontos de Criação, é equivalente ao dobro do preço da Falha aplicada (mínimo 2). A Falha que o alvo adquire deve ser definida na compra desse Talento."
                        },
                        {
                            "key":  "golpe_debilitante",
                            "name":  "GOLPE DEBILITANTE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode ativar sua liberação menor como uma ação componente durante um ataque corpo-a-corpo."
                        },
                        {
                            "key":  "infec_o",
                            "name":  "INFECÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Alvos afetados por sua debilitação transmitem os efeitos dela para alvos que toquem. Essa ativação conta como uma Liberação menor."
                        },
                        {
                            "key":  "mortalidade",
                            "name":  "MORTALIDADE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ataques feitos contra o alvo que causem ao menos um ponto de dano após o limite causam dano adicional equivalente ao Nível desta habilidade. Esse dano é aplicado após o ajuste."
                        },
                        {
                            "key":  "secre_o",
                            "name":  "SECREÇÃO",
                            "priceLabel":  "Var.",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua debilitação é transferida via uma secreção gerada por uma parte específica de seu corpo. PM deve ser consumido no momento que a secreção é gerada, o que consome 1 PA. Cada ativação desse Talento gera uma quantidade de veneno suficiente para um uso. Esse veneno permanece utilizável por uma duração prolongada e um..."
                        },
                        {
                            "key":  "somat_ria",
                            "name":  "SOMATÓRIA",
                            "priceLabel":  "+2/Nível",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível adquirido, essa opção permite que um efeito adicional se some aos efeitos básicos da debilitação ao invés de substituí-lo. Efeitos adicionais devem ser comprados separadamente."
                        }
                    ]
    },
    {
        "id":  "sup_destina_o",
        "name":  "DESTINAÇÃO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Livre",
        "minorDesc":  "No começo da rodada, role um número de d10 equivalente à metade do Nível Ajustado e selecione um deles. Esse dado fica reservado. Até o fim da rodada, você pode substituir o valor de um dado que você rolar pelo valor do dado selecionado.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Role um número de d10 equivalente ao dobro do Nível Ajustado mais dois e reserve os resultados. Até o fim da duração, quando qualquer um dentro de um alcance próximo rolar um teste, você pode, como uma ação livre, substituir o valor de um dos dados rolados por ele por um dos valores anotados. Após isso, risque o valor anotado.OPÇÕES DESATAR (+5): Adicione as seguintes opções ao Talento Base. Liberação menor (1 PA, Médio, Próximo, Concentrado): Pela duração do talento, você desfaz qualquer conexão entre o alvo, s...",
        "options":  [

                    ]
    },
    {
        "id":  "sup_destruidor",
        "name":  "DESTRUIDOR",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, Si mesma, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode somar metade do seu Nível ao dano de um ataque.",
        "majorMeta":  "Ação: 1 PABreveSi mesmoConcentrado",
        "majorDesc":  "Aumente o dano de seus ataques corpo-a-corpo em 3 + Nv x 2. Esse dano é aplicado antes da redução de dano. Combate RápidoAumente seu Ataque pelo Nível dessa Habilidade",
        "options":  [
                        {
                            "key":  "corte_astral",
                            "name":  "CORTE ASTRAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "O dano extra causado pelo seu ataque é Especial."
                        },
                        {
                            "key":  "golpe_certeiro",
                            "name":  "GOLPE CERTEIRO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a Liberação maior estiver ativa, quando você conseguir um Acerto Crítico, dobre o dano extra deste Talento."
                        },
                        {
                            "key":  "l_mina_elemental",
                            "name":  "LÂMINA ELEMENTAL",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione um tipo de dano entre queimante, congelante ou chocante. O dano extra dado por esse Talento é do tipo selecionado. Para cada Nível adicional, você pode causar dano de um tipo diferente, podendo escolher qual tipo de dano irá causar ao ativar essa habilidade."
                        },
                        {
                            "key":  "l_mina_verdadeira",
                            "name":  "LÂMINA VERDADEIRA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Passivo, Si mesmo, Concentrado Todos os ataques feitos por você recebem a ação especial Penetrar. Liberação maior Breve, Si mesmo, Concentrado Você ignora Redução de Dano natural dos alvos do seu ataque."
                        }
                    ]
    },
    {
        "id":  "sup_detec_o",
        "name":  "DETECÇÃO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Ação: 1 PAInstantâneaPróximoConcentrado",
        "minorDesc":  "Selecione um alvo, seja um indivíduo, um objeto ou um local que consiga enxergar. Você pode detectar se há um efeito sobrenatural ativo sobre ele.",
        "majorMeta":  "Ação: 1 PAInstantâneaPróximoÁrea",
        "majorDesc":  "Você identifica todos os alvos, objetos e áreas no alcance que estejam sob efeito sobrenaturais. Se o resultado do Teste de Ativação deste Talento for maior que o de um efeito presente, você recebe uma descrição dos benefícios ou malefícios do efeito, da duração restante dele e do Nível Efetivo dele. Você só receber detalhes de efeitos cujo Nível Efetivo seja menor ou igual ao Nível Efetivo desta Ativação. Efeitos cujo Nível Efetivo seja maior são identificados apenas como Positivos, Negativos ou Neutros. Combat...",
        "options":  [
                        {
                            "key":  "detec_o_cont_nua",
                            "name":  "DETECÇÃO CONTÍNUA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Altere a duração da Liberação Maior deste Talento para Breve."
                        },
                        {
                            "key":  "rastrear",
                            "name":  "RASTREAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você detectar um efeito, você enxerga um caminho até o conjurador que o originou, desde que esse conjurador esteja dentro do alcance deste Talento. Esse caminho persiste pela duração do Talento."
                        },
                        {
                            "key":  "residual",
                            "name":  "RESIDUAL",
                            "priceLabel":  "+5, +2/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Você pode tentar detectar efeitos sobrenaturais que tenham sido conjurados sobre um alvo ou local mesmo após eles terem se encerrado. O tempo máximo para essa detecção equivale a um número de unidades de tempo equivalente ao Nível Efetivo da Ativação. Com um Nível, conte a unidade de tempo em minutos. Para cada níve..."
                        },
                        {
                            "key":  "restrita",
                            "name":  "RESTRITA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A Liberação maior deste Talento não é capaz de informar detalhes de um efeito, apenas se ele é positivo ou negativo."
                        },
                        {
                            "key":  "sentir_vida",
                            "name":  "SENTIR VIDA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor Instantânea, Próximo, Disperso Uma vez por rodada, você obtém a localização de todos os indivíduos dentro do alcance no momento em que esta habilidade é ativada. Esse é um efeito de vidência. Liberação maior Breve, Próximo, Disperso Enquanto está habilida..."
                        },
                        {
                            "key":  "tra_ar",
                            "name":  "TRAÇAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você utiliza a Liberação Menor ou a Liberação Maior desta habilidade sobre um alvo, esse alvo é marcado por uma aura visível. Essa aura revela o alcance da habilidade e o tipo de efeito e pode ser vista por outras pessoas além de você. Essa aura dura até o início do seu próximo turno ou até o fim da ativação,..."
                        }
                    ]
    },
    {
        "id":  "sup_devorador_de_magia",
        "name":  "DEVORADOR DE MAGIA",
        "kind":  "propriedade",
        "cost":  20,
        "minorMeta":  "Ação: 1 PAInstantâneaSi mesmoConcentrado",
        "minorDesc":  "Uma vez por rodada, quando for alvo de um efeito sobrenatural, você pode somar metade de seu Nível à sua Guarda Mágica.",
        "majorMeta":  "Ação: 1 PABreveSi mesmoConcentrado",
        "majorDesc":  "Quando um efeito sobrenatural que mire sua Guarda Mágica for ativado contra você e falhar em superar sua Guarda Mágica, você recupera PM equivalente ao Nível da habilidade. PM recuperados desse modo permanecem disponíveis por uma duração breve. Combate RápidoNessa rodada, você pode ativar uma outra Habilidade Sobrenatural sem consumir PM.",
        "options":  [
                        {
                            "key":  "impulso_de_absor_o",
                            "name":  "IMPULSO DE ABSORÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua Liberação Maior for ativada, você pode escolher não recuperar PM e, em troca, receber uma quantidade de modificadores mágicos em um de seus atributos físicos equivalente ao PM que recuperaria. Esse bônus é válido até o fim de seu próximo turno."
                        },
                        {
                            "key":  "implos_o_reversa",
                            "name":  "IMPLOSÃO REVERSA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua Liberação maior for ativada, você pode escolher não recuperar PM e, ao invés disso, tentar danificar a capacidade mágica de seu atacante. Para isso, como uma ação livre, role um Teste de Ativação contra o atacante. Se seu Teste for bem-sucedido, você pode causar um número de Níveis de Distorção ao alvo eq..."
                        },
                        {
                            "key":  "transbordar",
                            "name":  "TRANSBORDAR",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua Liberação maior for ativada, você não apenas recupera PM, mas também aumenta seu PM máximo em um número equivalente ao PM recuperado. Esse aumento permanece ativo por uma duração breve."
                        }
                    ]
    },
    {
        "id":  "sup_distor_o",
        "name":  "DISTORÇÃO",
        "kind":  "talento",
        "cost":  15,
        "minorMeta":  "Uma rodada, Próximo, Área",
        "minorDesc":  "Você pode ativar esse Talento para distorcer uma área, em m², equivalente à metade de seu Nível (arredondado para cima). Para todos os efeitos, a área escolhida conta como o dobro ou metade de sua distância real.",
        "majorMeta":  "Breve, Próximo, Área",
        "majorDesc":  "Selecione uma área de [Essência]m² dentro do alcance. Você pode aumentar ou reduzir a distância efetiva da área afetada. Ao aumentar a área, você pode fazer com que a distância efetiva de cada quadrado aumente em um multiplicador equivalente ao seu Nível (mínimo 2). Se diminuir, divida a distância pelo seu Nível (mínimo 2). Combate RápidoAumente a Defesa do Grupo por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "bolsa_secreta",
                            "name":  "BOLSA SECRETA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento: Bolsa Secreta: Você tem uma dimensão escondida que pode acessar e onde pode guardar objetos. Essa bolsa secreta é capaz de guardar objetos que somem um tamanho total de até [Nível x 10] e tamanho máximo equivalente ao seu Nível. Objetos de tamanho 0 ou menos contam como 1. Re..."
                        },
                        {
                            "key":  "campo_distorcido",
                            "name":  "CAMPO DISTORCIDO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento: Liberação menor - Componente, Instantâneo, Si mesmo: Você pode ativar esse Talento quando for alvo de um Ataque ou quando realizar um ataque corpo-a-corpo. Se usado como uma defesa, some metade do seu Nível ao resultado final da sua defesa. Se usado como ataque, some metade d..."
                        },
                        {
                            "key":  "casa_do_diabo",
                            "name":  "CASA DO DIABO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a Liberação maior desse Talento estiver ativa, você pode, por 1 PA, mudar a área afetada e alterar se está aumentando ou diminuindo a distância."
                        },
                        {
                            "key":  "evers_o",
                            "name":  "EVERSÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento. Descreva (e, se necessário, mapeie) um espaço com uma área de até 1m/Essência de raio. Essa área pode conter qualquer número de objetos e ser de qualquer natureza, como um palco, uma praia, uma caverna, etc. A área descrita forma o seu Território. Liberação menor Uma rodada, ..."
                        },
                        {
                            "key":  "labirinto",
                            "name":  "LABIRINTO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Alvos dentro da área afetada por esse Talento devem passar em um Teste Resistido de Inteligência contra sua Essência. Se falharem, eles não poderão se mover nessa rodada."
                        },
                        {
                            "key":  "portal",
                            "name":  "PORTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando ativar sua Liberação maior, você pode selecionar dois pontos na área afetada. Esses pontos passam a ser ligados, permitindo que personagens se movam de um para o outro sem passar por espaços intermediários."
                        }
                    ]
    },
    {
        "id":  "sup_escudo_mental",
        "name":  "ESCUDO MENTAL",
        "kind":  "habilidade",
        "cost":  10,
        "minorMeta":  "---",
        "minorDesc":  "Você pode somar metade do seu Nível (arredondado para cima) em Testes para resistir a efeitos mentais e como redução de dano contra dano mental.",
        "majorMeta":  "MédiaSi mesmoConcentrado",
        "majorDesc":  "Você pode somar o dobro do Nível de Ativação em Testes para Resistir a efeitos mentais sobrenaturais, Testes de Fala e como Redução de dano contra dano mental. Combate Rápido-",
        "options":  [
                        {
                            "key":  "placidez",
                            "name":  "PLACIDEZ",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a liberação maior desse Talento estiver ativa, você pode somar seu Nível à sua Resistência Mental para efeito de limites de Estados Alterados."
                        },
                        {
                            "key":  "xenomente",
                            "name":  "XENOMENTE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os efeitos desse Talento estão sempre ativos e não requerem PM. Alvos que tentem rolar Testes para compreender ou influenciar o seu pensamento sofre uma penalidade de -8 em seus Testes. Do mesmo modo, você sofre uma penalidade de -8 quando tentar compreender ou influenciar alguém que não tenha esse Talento."
                        }
                    ]
    },
    {
        "id":  "sup_fluxo_energ_tico",
        "name":  "FLUXO ENERGÉTICO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "---",
        "minorDesc":  "A contaminação ambiente conta como uma etapa acima para efeito da sua recuperação de PM.",
        "majorMeta":  "BrevePróximo Área",
        "majorDesc":  "Pela duração desse Talento, Reduza o consumo de PM dentro da área afetada em número equivalente à metade do seu Nível.",
        "options":  [
                        {
                            "key":  "ben_o_da_natureza",
                            "name":  "BENÇÃO DA NATUREZA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um Tipo de ambiente, como montanhas, florestas, cavernas, cidades, etc. você só recebe os efeitos desse Talento nesse ambiente."
                        },
                        {
                            "key":  "conex_o_profunda",
                            "name":  "CONEXÃO PROFUNDA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para cada Nível dessa opção, a contaminação é contada como uma etapa adicional acima."
                        },
                        {
                            "key":  "diagrama_de_poder",
                            "name":  "DIAGRAMA DE PODER",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: Selecione um espaço dentro do seu alcance próximo e crie um diagrama de poder nessa posição. Esse diagrama é invisível para todos, exceto para você. Todas as habilidades sobrenaturais ativas dentro de um alcance próximo do diagrama têm seu Nível Ajustado..."
                        },
                        {
                            "key":  "fluxo_natural",
                            "name":  "FLUXO NATURAL",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você recupera PM mesmo quando não está descansando."
                        }
                    ]
    },
    {
        "id":  "sup_gravita_o",
        "name":  "GRAVITAÇÃO",
        "kind":  "talento",
        "cost":  15,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Selecione um alvo no alcance. Você pode aumentar ou diminuir a gravidade ao redor dele, aplicando os seguintes efeitos: Aumento: O alvo sofre uma penalidade equivalente à metade do Nível Ajustado em Testes de Acerto, Defesa Ativa e em Testes de Perícia que envolvam Agilidade ou Força. O movimento do alvo é reduzido pelo mesmo valor. Diminuição: O alvo recebe um bônus  equiva...",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "Esse Talento funciona como a liberação menor, exceto que o bônus/modificador é equivalente ao Nível Ajustado. Combate Rápido: Reduza o ataque e a defesa dos inimigos pela metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "atrator",
                            "name":  "ATRATOR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor Uma rodada, Próximo, Concentrado Selecione uma  direção. Um alvo afetado por esse Talento passa a contar essa direção como o seu atrator gravitacional. Todo movimento feito pelo alvo numa direção diferente do atrator é reduzido pelo Nível Ajustado, enquan..."
                        },
                        {
                            "key":  "centro_gravitacional",
                            "name":  "CENTRO GRAVITACIONAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor Uma rodada, Próximo, Concentrado Selecione um alvo. Esse alvo tem sua atração gravitacional fortalecida. Todos os ataques realizados contra o alvo recebem um bônus equivalente à metade de seu Nível. Liberação maior Breve, Próximo, Concentrado Funciona com..."
                        },
                        {
                            "key":  "l_mina_gravitacional",
                            "name":  "LÂMINA GRAVITACIONAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Uma vez por rodada, selecione um personagem ou um objeto no alcance. Se você escolheu um personagem, ataques corpo-a-corpo feitos por esse personagem causam dano adicional equivalente à metade do Nível ajustado. Se escolhe..."
                        },
                        {
                            "key":  "repuls_o_gravitacional",
                            "name":  "REPULSÃO GRAVITACIONAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Selecione um alvo. Todos os ataques realizados contra o alvo até o início da próxima rodada do conjurador sofrem uma penalidade em seus Testes de Acerto equivalente à metade do Nível do conjurador. Liberação maior Breve, P..."
                        },
                        {
                            "key":  "repulsor",
                            "name":  "REPULSOR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo Selecione um número de espaços equivalente à metade do Nível ajustado e uma direção para cada espaço. Esses espaços se tornam repulsores. Quando um objeto ou pessoa entrar em contato com esse repulsor, ele deve resistir com um Teste de..."
                        }
                    ]
    },
    {
        "id":  "sup_hipnose",
        "name":  "HIPNOSE",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Instantânea, Próximo, concentrado",
        "minorDesc":  "Uma vez por rodada, você pode ativar esse Talento como uma ação componente para ganhar um bônus de +1 em um Teste de fala ou Política. Esse bônus aumenta em 1 para cada Nível ímpar acima de 1 que você tiver.",
        "majorMeta":  "Média, Próximo, Concentrado",
        "majorDesc":  "Você pode dar um comando para o alvo, que será obrigado a realizá-lo, da melhor maneira que puder, pela duração desse efeito. A cada rodada, o alvo pode tentar Resistir com Resistência Mental a esse efeito. O alvo recebe um bônus de +5 para resistir a ordens que vão contra sua índole e objetivos e de +10 para resistir a regras que sejam claramente nocivas para ele mesmo. Combate Rápido Reduza o Ataque ou a Defesa dos inimigos pela metade do Nível dessa Habilidade .",
        "options":  [
                        {
                            "key":  "comando_global",
                            "name":  "COMANDO GLOBAL",
                            "priceLabel":  "+10, +2/Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Comandos dados pelo personagem afetam um número máximo de alvos equivalente a seu Nível. Para cada Nível adicional, aumente o máximo de alvos em 1."
                        },
                        {
                            "key":  "corpo_sobre_a_mente",
                            "name":  "CORPO SOBRE A MENTE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Uma vez por rodada, você pode ativar esse Talento sobre um alvo para reduzir as penalidades por PV reduzido aplicadas sobre ele em um número equivalente à metade do seu Nível (arredondado para cima). Liberação maior Breve,..."
                        },
                        {
                            "key":  "d_vida",
                            "name":  "DÚVIDA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Reduza a RM do alvo em um número equivalente à metade do seu Nível. Liberação maior Breve, Próximo, Concentrado Funciona como a liberação menor, porém a redução é equivalente a seu Nível."
                        },
                        {
                            "key":  "empoderamento",
                            "name":  "EMPODERAMENTO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor 1 PA, 1 turno, Próximo Até o fim de seu próximo turno, o alvo pode somar metade do seu Nível a um Teste qualquer que realizar. Liberação maior Breve, Próximo, Concentrado Funciona como a liberação menor, porém o bônus é equivalente a seu Nível e pode ser ..."
                        },
                        {
                            "key":  "imunidade",
                            "name":  "IMUNIDADE",
                            "priceLabel":  "-5/Nível",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Uma vez que a Liberação Maior desse Talento é utilizada contra um alvo, esse mesmo alvo se torna imune a qualquer uso subsequente desse Talento por um número de unidades de tempo equivalente a seu Nível. As unidades de tempo usadas são: 1 Nível: 10 minutos 2 Níveis: 1 hora 3 Níveis: 1 dia 4 Níveis: Permanente"
                        },
                        {
                            "key":  "manipula_o_mnem_nica",
                            "name":  "MANIPULAÇÃO MNEMÔNICA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao talento base: Liberação menor Uma rodada, Próximo, Concentrado Você pode fazer um alvo esquecer uma ação que tenha realizado no último turno. Liberação maior Longo, Próximo, Concentrado Você deve rolar um Teste de Ativação normal contra o alvo. Se o Teste de Ativação for bem-sucedido, vo..."
                        },
                        {
                            "key":  "pequena_ordem",
                            "name":  "PEQUENA ORDEM",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A ordem dada à pessoa deve ser algo simples e direto que possa ser executado como uma única ação. Algo como “pule da janela” ou “coloque a chave na minha mão”, jamais nada que exija qualquer nível de pensamento complexo do alvo, como “se mate”."
                        },
                        {
                            "key":  "protocolo_de_a_o",
                            "name":  "PROTOCOLO DE AÇÃO",
                            "priceLabel":  "+10/Nível, Max. +20",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Selecione um tipo de ação ou um objetivo. Enquanto sob esse efeito, o alvo sofre uma penalidade equivalente à metade do Nível ajustado quando tomando essa ação ou quando agindo contra esse objetivo. Liberação maior Longa, ..."
                        }
                    ]
    },
    {
        "id":  "sup_ilus_o",
        "name":  "ILUSÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode ativar esse Talento para receber um bônus equivalente a metade do seu Nível em um Teste de Subterfúgio.",
        "majorMeta":  "Breve, Próximo, Concentrado",
        "majorDesc":  "Você pode criar uma ilusão em qualquer ponto dentro do alcance. A ilusão é indistinguível de um objeto real e é capaz de realizar movimentos simples e emitir sons, mas não de se deslocar. Alvos que vejam a ilusão podem resistir com Resistência Mental ou irão acreditar que a ilusão é real. A ilusão criada pode ser de um tamanho equivalente ao seu Nível e só pode ser um único objeto. Combate RápidoAumente a Defesa do grupo pela metade do Nível dessa Habilidade.",
        "options":  [
                        {
                            "key":  "alucina_o",
                            "name":  "ALUCINAÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Suas ilusões não se manifestam no mundo físico, mas apenas na mente de seus alvos. Ao usar esse Talento, selecione um alvo dentro de seu alcance próximo. Role um Teste de Ativação contra esse alvo. Se o Teste for bem-sucedido, você pode criar uma ilusão que será perceptível apenas por esse alvo."
                        },
                        {
                            "key":  "assombra_o",
                            "name":  "ASSOMBRAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode criar ilusões que se adaptam de acordo com quem as vê. Quando adquirir esta Opção, defina um certo tipo de imagem, como “o maior medo” ou “o lugar onde se sente mais confortável”. Todos que virem sua ilusão irão enxergar nela aquilo que você definiu. Alvos sob esse efeito sofrem um número de Níveis de uma ..."
                        },
                        {
                            "key":  "dividir",
                            "name":  "DIVIDIR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode criar mais de um objeto a cada uso desse da Liberação maior, desde que o tamanho total das ilusões criadas não supere seu Nível."
                        },
                        {
                            "key":  "fantasmagoria",
                            "name":  "FANTASMAGORIA",
                            "priceLabel":  "+5/+10",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Um nível: Ilusões criadas pela Liberação maior são capazes de se deslocar numa rota pré-definida. Dois níveis: A ilusão tem um semblante de inteligência que permite que ela siga um comportamento naturalístico pré-programado - um gato ilusório pode ir atrás de ratos ou reagir à aproximação de pessoas e um carro ilusó..."
                        },
                        {
                            "key":  "ilus_o_avan_ada",
                            "name":  "ILUSÃO AVANÇADA",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, você pode escolher um sentido entre olfato, paladar, tato e sentidos especiais. As ilusões criadas pela liberação maior reproduzem impulsos reconhecidos por esses sentidos. Essa opção ainda não permite que as ilusões tenham efeito no mundo físico."
                        },
                        {
                            "key":  "ilus_o_limitada",
                            "name":  "ILUSÃO LIMITADA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você é apenas capaz de criar ou sons ou imagens com suas ilusões."
                        },
                        {
                            "key":  "miragem",
                            "name":  "MIRAGEM",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento: Liberação menor Componente, Instantânea, Si mesmo Uma vez por rodada, você pode somar metade do seu Nível a um Teste de Defesa Ativa. Liberação maior Breve, Próximo, Concentrado Você cria uma série de ilusões ao redor do alvo, distorcendo sua posição real. Ataques feitos cont..."
                        },
                        {
                            "key":  "veste_ilus_ria",
                            "name":  "VESTE ILUSÓRIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento: Liberação menor Instantânea, Si mesmo, Concentrado, Componente Uma vez por rodada, você pode somar metade do seu Nível a um Teste de Política ou Artes Performáticas. Liberação maior Breve, Próximo, Concentrado Você pode recobrir um alvo com ilusões que acompanham seus movimen..."
                        }
                    ]
    },
    {
        "id":  "sup_imortalidade",
        "name":  "IMORTALIDADE",
        "kind":  "propriedade",
        "cost":  10,
        "minorMeta":  "",
        "minorDesc":  "",
        "majorMeta":  "Passiva, si mesmo, concentrado",
        "majorDesc":  "Combate Rápido-",
        "options":  [
                        {
                            "key":  "atemporal",
                            "name":  "ATEMPORAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando quer que efeitos de manipulação temporal ocorram, você não será afetado por esses. Sua percepção e memórias se ajustam automaticamente, percebendo a manipulação ocorrida e seu corpo não será afetado por qualquer fenômeno desta ordem."
                        },
                        {
                            "key":  "perfei_o_corporal",
                            "name":  "PERFEIÇÃO CORPORAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você é imune a dano vital, assim como a efeitos sobrenaturais que causem morte automática."
                        }
                    ]
    },
    {
        "id":  "sup_impulso_m_gico",
        "name":  "IMPULSO MÁGICO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode ativar esse Talento para receber um bônus mágico equivalente à metade do seu Nível (arredondado para cima) em um de seus Atributos Físicos para efeito de um Teste.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Some o Nível ajustado + 2 como um modificador mágico a seus Atributos Físicos. Combate RápidoAumente seu Ataque e sua Defesa pela metade do Nível desta habilidade.",
        "options":  [
                        {
                            "key":  "acelera_o_mental",
                            "name":  "ACELERAÇÃO MENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor Instantânea, Si mesmo, Concentrado, Componente Uma vez por rodada, você pode ativar esse Talento para receber um bônus mágico equivalente à metade do seu Nível (arredondado para cima) em um de seus Atributos Mentais para efeito de um Teste. Liberação maio..."
                        },
                        {
                            "key":  "avan_ado",
                            "name":  "AVANÇADO",
                            "priceLabel":  "+2",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um Atributo Derivado. Os efeitos deste Talento se aplicam também a esse Atributo."
                        },
                        {
                            "key":  "especializado",
                            "name":  "ESPECIALIZADO",
                            "priceLabel":  "-3/Nível, Max -9",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível desta opção, selecione um Atributo que poderia ser afetado por este Talento. Esse Atributo não recebe bônus quando este Talento é ativado."
                        },
                        {
                            "key":  "enchente",
                            "name":  "ENCHENTE",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, conte seu Nível como um a mais do que seu valor normal para definir o número e o limite de modificadores mágicos que você pode receber pelo efeito deste Talento."
                        },
                        {
                            "key":  "hora_final",
                            "name":  "HORA FINAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "No começo do seu turno, quando você tiver sua Liberação Maior ativa, você pode escolher ativar essa Opção como uma ação livre. A duração restante da ativação maior é reduzida a 0, mas o Talento permanece ativo até o fim dessa rodada. Para cada unidade de tempo restante no momento em que essa opção é ativada, aumente..."
                        },
                        {
                            "key":  "melhoria_sensorial",
                            "name":  "MELHORIA SENSORIAL",
                            "priceLabel":  "+2",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao talento base: Liberação menor Componente, 1 turno, Si mesmo Uma vez por rodada, some o Nível de liberação a um Teste de Investigação para Perceber ou procurar algo. Liberação maior Breve, Concentrado, Si mesmo Funciona como a liberação menor, exceto onde apontado aqui."
                        },
                        {
                            "key":  "refor_o",
                            "name":  "REFORÇO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Toque, Concentrado, Componente Você pode afetar um objeto, aumentando o dano ou Redução de Dano dele em metade do seu Nível. Liberação maior Média, Toque, Concentrado Funciona como a Liberação menor, exceto que o valor somado equivale a seu Ní..."
                        },
                        {
                            "key":  "refor_o_arcano",
                            "name":  "REFORÇO ARCANO",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível desse Talento, selecione um feitiço. Os feitiços selecionados são os que você poderá aplicar com o Talento. Adicione as seguintes opções ao Talento base: Liberação menor Um rodada, Toque, Concentrado, Componente Você pode afetar um objeto, adicionando a ele um número de Níveis de feitiços equivalente..."
                        },
                        {
                            "key":  "resist_ncia",
                            "name":  "RESISTÊNCIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor: Como uma ação componente, você pode ativar esse Talento para tratar sua condição de PV ou PE como uma etapa acima do que está de fato. Liberação maior: Você pode usar modificadores dados por esse Talento para reduzir penalidades de PV, PM e PE reduzido. ..."
                        }
                    ]
    },
    {
        "id":  "sup_inorg_nico",
        "name":  "INORGÂNICO",
        "kind":  "propriedade",
        "cost":  15,
        "minorMeta":  "",
        "minorDesc":  "",
        "majorMeta":  "--",
        "majorDesc":  "Você é imune a dano vital e a efeitos que mirem em seu metabolismo, como doenças e venenos, e não sofre dano extra por ataques focados. Combate Rápido-",
        "options":  [
                        {
                            "key":  "incorp_reo",
                            "name":  "INCORPÓREO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não tem uma forma sólida e, por isso, não pode tocar objetos físicos nem é afetado por dano, exceto Dano Especial. Você pode atravessar paredes e chão, mas não é capaz de voar."
                        },
                        {
                            "key":  "morto_vivo",
                            "name":  "MORTO-VIVO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Diferente de um ser inorgânico comum, você é um cadáver animado. Você sofre dano vital normalmente, porém mantém todas as outras propriedades listadas."
                        },
                        {
                            "key":  "n_o_regenerativo",
                            "name":  "NÃO-REGENERATIVO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não recupera pontos de vida naturalmente nem pode ser curado por Talentos sobrenaturais exceto aqueles que explicitamente funcionam com objetos."
                        }
                    ]
    },
    {
        "id":  "sup_instinto",
        "name":  "INSTINTO",
        "kind":  "habilidade",
        "cost":  30,
        "minorMeta":  "ComponenteInstantâneaSi mesmo",
        "minorDesc":  "Uma vez por rodada, você pode somar metade do seu Nível (arredondado para cima) ao resultado de um Teste de Perícia.",
        "majorMeta":  "BreveSi mesmo",
        "majorDesc":  "Enquanto esta habilidade estiver ativa, como um ação livre após rolar um Teste de Acerto, Defesa, Ativação, Perícia ou Atributo você pode rejeitar o valor dos dados e contar o resultado obtido como 10+Nível da Ativação. Combate RápidoAumente seu Ataque e sua Defesa pela metade do Nível dessa habilidade",
        "options":  [
                        {
                            "key":  "corre_o",
                            "name":  "CORREÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Próximo, Concentrado, Instantânea, Livre Uma vez por rodada, você pode reduzir ou aumentar o resultado de um Teste de um alvo pela metade do seu Nível. Você pode ativar esse efeito mesmo fora do seu turno. Liberação maior Si mesmo, Concentrado, Breve Enqu..."
                        },
                        {
                            "key":  "limitado",
                            "name":  "LIMITADO",
                            "priceLabel":  "-25, + 1/Nível",
                            "cost":  -25,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione uma Perícia. Os efeitos desse Talento só se aplicam a Testes feitos com essa Perícia, incluindo Testes de Acerto e Defesa. Para cada Nível adicional, adicione uma Perícia a mais à seleção."
                        }
                    ]
    },
    {
        "id":  "sup_intangibilidade",
        "name":  "INTANGIBILIDADE",
        "kind":  "habilidade",
        "cost":  25,
        "minorMeta":  "ComponenteInstantâneaSi mesmo",
        "minorDesc":  "Você se torna intangível por uma ação. Nesse modo, você não sofre dano físico e pode atravessar objetos. Objetos que estejam em contato com você e tenham um tamanho total equivalente ao Nível da liberação podem se tornar intangíveis junto com você, mas você não pode interagir com objetos materiais. Combate RápidoVocê ignora metade do dano sofrido nessa rodada",
        "majorMeta":  "BreveSi mesmo",
        "majorDesc":  "Funciona como a Liberação Menor, exceto que pela duração listada.",
        "options":  [
                        {
                            "key":  "evas_o_fantasmag_rica",
                            "name":  "EVASÃO FANTASMAGÓRICA",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando iniciar uma Defesa ativa, você pode ativar a Liberação Menor deste Talento como uma Ação Componente para somar o Nível desta habilidade à sua Defesa Ativa."
                        },
                        {
                            "key":  "forma_difusa",
                            "name":  "FORMA DIFUSA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto estiver usando a Liberação Maior ou Menor desse Talento, você não se torna intangível, mas se dilui em uma nuvem de material granular. Você se torna imune a ataques, exceto a ataques em área, como explosões e habilidades em área. Você não pode atravessar objetos, mas pode passar por aberturas até três etapa..."
                        },
                        {
                            "key":  "golpe_fantasma",
                            "name":  "GOLPE FANTASMA",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando realizar um ataque corpo-a-corpo, você pode ativar a Liberação Menor deste Talento como uma ação Componente. Se o oponente tentar Bloquear este ataque com uma arma, você pode ignorar esse Bloqueio e considerar apenas a Defesa do oponente."
                        },
                        {
                            "key":  "limite_vital",
                            "name":  "LIMITE VITAL",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você não consegue atravessar matéria viva, incluindo plantas."
                        },
                        {
                            "key":  "parcial",
                            "name":  "PARCIAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando ativar esse Talento, você pode deixar qualquer número de partes de seu corpo tangíveis. Essas partes não adquirem a característica intangíveis e ainda podem utilizadas para manipular objetos ou realizar ataques físicos, mas também podem sofrer dano. Você pode trocar as partes tangíveis e intangíveis por 1 PA."
                        },
                        {
                            "key":  "sombra",
                            "name":  "SOMBRA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento te torna em uma sombra ao invés de te deixar completamente intangível. Nesse modo, você é incapaz de atravessar objetos sólidos, mas pode se fundir com sombras e se mover ao longo delas."
                        }
                    ]
    },
    {
        "id":  "sup_invisibilidade",
        "name":  "INVISIBILIDADE",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "ComponenteInstantâneoSi mesmo",
        "minorDesc":  "Você recebe um número de Níveis de Invisibilidade equivalente à metade do Nível de Ativação.",
        "majorMeta":  "BreveSi mesmo",
        "majorDesc":  "Funciona como a Liberação Menor, exceto que você recebe um número de Níveis de Invisibilidade equivalente a dobro do Nível de Ativação. Combate RápidoQuando lutar Cuidadosamente, aumente sua Defesa pelo Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "ampliada",
                            "name":  "AMPLIADA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A Liberação maior deste Talento pode ser ativado de modo a afetar uma área no alcance próximo. Todos os objetos presentes na área ganham os efeitos da"
                        },
                        {
                            "key":  "corp_rea",
                            "name":  "CORPÓREA",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os efeitos desse Talento se aplicam apenas ao seu corpo. Objetos que você esteja segurando ou vestindo permanecem visíveis."
                        },
                        {
                            "key":  "inten_o_assassina",
                            "name":  "INTENÇÃO ASSASSINA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os efeitos da invisibilidade se encerram assim que você declarar uma ação hostil contra um alvo."
                        },
                        {
                            "key":  "oculta_o",
                            "name":  "OCULTAÇÃO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao invés de ficar invisível, sua Liberação Maior oculta sua presença, te tornando difícil de perceber por inimigos. Os efeitos são iguais aos do Talento padrão, porém você ainda é gravado por câmeras ou outros meios eletrônicos, além de ser detectado por qualquer objeto eletrônico. Esse é um efeito mental."
                        },
                        {
                            "key":  "olhos_nus",
                            "name":  "OLHOS NUS",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento opera apenas dentro dos limites do espectro de luz padrão e não impede detecção por outros espectros."
                        },
                        {
                            "key":  "transmiss_o",
                            "name":  "TRANSMISSÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento pode ser ativado sobre alvos que você toque, desde que esses não sejam de uma categoria de tamanho maior que o seu bônus de Essência."
                        }
                    ]
    },
    {
        "id":  "sup_invoca_o",
        "name":  "INVOCAÇÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Você invoca a criatura momentaneamente e ela, automaticamente, toma uma ação cujo custo de PA seja 1.",
        "majorMeta":  "Média, Próximo, Concentrado",
        "majorDesc":  "Você invoca uma criatura dentro do alcance. A criatura invocada surge com PV completo, porém com 0 PM. Assim que é invocada, a criatura deve rolar iniciativa. Se o resultado do Teste de Iniciativa for maior ou igual ao seu, ela pode agir automaticamente. Caso contrário, ela deve aguardar sua rodada. Enquanto estiver invocada, a criatura recebe 3 PA e você pode utilizar seu próprio PM para alimentar as ações da criatura. Se o PV da criatura for reduzido a 0, ela é automaticamente desconjurada e deixa o mapa. Você...",
        "options":  [
                        {
                            "key":  "besti_rio",
                            "name":  "BESTIÁRIO",
                            "priceLabel":  "+3/Nível",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Esta opção só pode ser selecionada se você tem a opção Captura. Você recebe um Bestiário. Para cada Nível desta opção, seu Bestiário tem um Espaço. Esse Espaço é capaz de manter uma criatura válida para sua invocação. Caso você tenha adquirido opções que modifiquem o poder máximo da criatura que pode invocar, cada e..."
                        },
                        {
                            "key":  "captura",
                            "name":  "CAPTURA",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você derrota uma criatura anômala, se ela atender aos critérios de uma criatura que você possa invocar, você pode escolher substituir uma das criaturas que você pode invocar pela criatura derrotada. Uma vez que faça isso, você perde, permanentemente, acesso à criatura abandonada. Essa criatura, por padrão, nã..."
                        },
                        {
                            "key":  "controle_direto",
                            "name":  "CONTROLE DIRETO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A criatura invocada por esse Talento não tem Pontos de Ação próprios. Para que ela possa agir, o conjurador deve usar seus próprios Pontos de Ação."
                        },
                        {
                            "key":  "horda",
                            "name":  "HORDA",
                            "priceLabel":  "+10/Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Quando usar a ativação maior desse Talento, você pode invocar uma criatura extra por Nível dessa opção. Esse efeito não altera o número máximo de criaturas que você pode controlar ao mesmo tempo."
                        },
                        {
                            "key":  "invoca_o_extra",
                            "name":  "INVOCAÇÃO EXTRA",
                            "priceLabel":  "+15/Nível",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Você pode criar uma criatura adicional, com uma ficha própria."
                        },
                        {
                            "key":  "la_o_simp_tico",
                            "name":  "LAÇO SIMPÁTICO",
                            "priceLabel":  "-5/Nível, Max: -10",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Quando uma criatura invocada por você sofrer dano, você também sofrerá dano equivalente a 50% do PV perdido pela criatura  por Nível dessa opção. Esse dano é vital e não é afetado por redução de dano."
                        },
                        {
                            "key":  "liga_o",
                            "name":  "LIGAÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Como uma ação mental, você é capaz de acessar os sentidos de uma criatura invocada por esse Talento."
                        },
                        {
                            "key":  "manuten_o",
                            "name":  "MANUTENÇÃO",
                            "priceLabel":  "-15",
                            "cost":  -15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "No início de cada unidade de tempo, você deve pagar 1 PM por cada criatura em campo. Se você não puder cumprir essa condição, os efeitos desse Talento são encerrados."
                        },
                        {
                            "key":  "invoca_o_inferior",
                            "name":  "INVOCAÇÃO INFERIOR",
                            "priceLabel":  "-10/Nível",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Reduza a quantidade de Pontos de Criação da criatura invocada em uma etapa"
                        },
                        {
                            "key":  "invoca_o_superior",
                            "name":  "INVOCAÇÃO SUPERIOR",
                            "priceLabel":  "+10/Nível, Max. +40",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, aumente os Pontos de Criação Base da criatura em uma etapa. Se você tiver mais de um aliado, você deve escolher um deles como alvo dessa opção."
                        },
                        {
                            "key":  "separa_o",
                            "name":  "SEPARAÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua criatura se forma a partir de uma parte de seu corpo que se separa fisicamente. A criatura invocada por esse Talento tem seu PV máximo contado como 0, porém, ao invocá-la, você pode transferir qualquer quantidade de seu PV atual para a criatura, fazendo com que esse se torne, efetivamente, o PV máximo da criatur..."
                        },
                        {
                            "key":  "substitui_o",
                            "name":  "SUBSTITUIÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Se você tiver mais de um tipo de criatura, por 1 PA, você pode trocar uma criatura invocada por outra. Da primeira vez que uma criatura entra em campo durante um uso desta Liberação, o dano sofrido pela criatura anterior é automaticamente aplicado a ela, a partir de seu PV máximo."
                        },
                        {
                            "key":  "nico",
                            "name":  "ÚNICO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto uma criatura invocada por esse Talento estiver em campo, você não poderá invocar outra do mesmo tipo. Se você tiver a opção Invocação Extra, você pode invocar uma instância de cada uma de suas criaturas."
                        }
                    ]
    },
    {
        "id":  "sup_la_o_m_stico",
        "name":  "LAÇO MÍSTICO",
        "kind":  "propriedade",
        "cost":  10,
        "minorMeta":  "Passivo, Próximo, Concentrado",
        "minorDesc":  "Enquanto você e o alvo desse Talento estiverem dentro do alcance, você pode somar metade do Nível dessa pessoa, arredondado para cima, à sua Guarda Mágica.",
        "majorMeta":  "Passivo, Próximo, Concentrado",
        "majorDesc":  "Você pode transferir qualquer quantidade de PM para o alvo desse Talento. Combate RápidoO alvo dessa habilidade pode ativar uma Habilidade sobrenatural gratuitamente nesta rodada.",
        "options":  [
                        {
                            "key":  "kagemusha",
                            "name":  "KAGEMUSHA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando uma magia for lançada contra o alvo desse Talento e você também estiver dentro do alcance dessa Magia, você pode transferir a magia para si mesmo, se tornando o novo alvo dela. Você não pode ativar esse efeito contra magias com o descritor Ataque."
                        },
                        {
                            "key":  "la_o_expandido",
                            "name":  "LAÇO EXPANDIDO",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa Opção, selecione um alvo adicional para esse Talento."
                        },
                        {
                            "key":  "proje_o",
                            "name":  "PROJEÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você ativar uma magia ou habilidade cujo alvo seja si mesmo, você pode também afetar o alvo desse Talento, desde que ele esteja em um alcance próximo."
                        }
                    ]
    },
    {
        "id":  "sup_majestade",
        "name":  "MAJESTADE",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantâneo, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada/cena, você pode adicionar metade do seu Nível a um Teste de Fala.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Enquanto essa habilidade estiver ativa, some Nível Ajustado +2 a seus Testes de Fala, Ações sociais e à sua Presença. Combate RápidoReduza o ataque e a defesa de inimigos pela metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "dom_nio",
                            "name":  "DOMÍNIO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base. Liberação menor Instantâneo, Próximo, Concentrado, livre Uma vez por rodada, quando um alvo tentar te atacar, você pode reduzir o resultado do Teste de Acerto dele por metade do Nível Ajustado. Liberação maior Breve, Próximo, Aura Enquanto essa habilidade estiver ativa, ..."
                        },
                        {
                            "key":  "especializado",
                            "name":  "ESPECIALIZADO",
                            "priceLabel":  "-2/Nível",
                            "cost":  -2,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Selecione um de seus Atributos Psicológicos. Os efeitos deste Talento não se aplicam a ações sociais ou de fala ligados a esse atributo psicológico."
                        },
                        {
                            "key":  "pacifica_o",
                            "name":  "PACIFICAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor [Livre, Instantâneo]: Uma vez por cena social, reduza a Tensão presente por metade do Nível de Ativação. Liberação maior: [Breve, Si mesmo, Concentrado]: Uma vez por rodada social, enquanto a Tensão for menor que o Nível Ajustado desta Habilidade, você po..."
                        },
                        {
                            "key":  "provocar",
                            "name":  "PROVOCAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Liberação menor Instantâneo, Próximo, Concentrado, Livre Uma vez por rodada, você pode tentar um Teste de Ativação contra um alvo no alcance. Se o Teste for bem-sucedido, o alvo é forçado a atacar você. Liberação maior Breve, Próximo, Aura Enquanto essa habilidade estiver ativa, todos os alvos afetados são obrigados..."
                        },
                        {
                            "key":  "inspira_o",
                            "name":  "INSPIRAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Liberação menor Instantâneo, Próximo, Concentrado, Livre Uma vez por rodada, você pode escolher um aliado no alcance e somar metade de seu Nível a um Teste feito por ele. Liberação maior Breve, Próximo, Aura Enquanto essa habilidade estiver ativa, aliados no alcance podem somar o Nível Ajustado a Testes de Acerto e ..."
                        }
                    ]
    },
    {
        "id":  "sup_manipula_o_clim_tica",
        "name":  "MANIPULAÇÃO CLIMÁTICA",
        "kind":  "talento",
        "cost":  20,
        "minorMeta":  "Passiva, Si mesmo, Concentrado",
        "minorDesc":  "Você pode reduzir penalidades provenientes de condições climáticas em um número equivalente à metade do seu nível (arredondado para cima). Ademais, sua faixa de tolerância climática aumenta em um número de etapas equivalente à metade do seu Nível (arredondado para cima).",
        "majorMeta":  "Prolongada, Longo, Especial",
        "majorDesc":  "Você pode alterar o clima ao seu redor, aumentando ou diminuindo efeitos climáticos em um grau de escalas equivalente a seu Nível. Essas mudanças ocorrem gradualmente, ao longo de 1 minuto/etapa. Você não pode manifestar fenômenos climáticos sobrenaturais através desse Talento. Combate RápidoReduza o ataque de todos os combatentes pelo Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "s_bita",
                            "name":  "SÚBITA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode reduzir o tempo necessário para a mudança de clima para Uma rodada/etapa."
                        },
                        {
                            "key":  "limitado",
                            "name":  "LIMITADO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um tipo de efeito climático específico. Você só é capaz de manipular esse evento climático."
                        },
                        {
                            "key":  "natureza_fantasmag_rica",
                            "name":  "NATUREZA FANTASMAGÓRICA",
                            "priceLabel":  "+2/Nível",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, selecione um efeito climático sobrenatural. Você pode criar esse efeito através desse talento."
                        },
                        {
                            "key":  "resist_ncia_superior",
                            "name":  "RESISTÊNCIA SUPERIOR",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Os bônus da sua liberação menor passam a contar seu Nível inteiro ao invés de metade do seu Nível."
                        }
                    ]
    },
    {
        "id":  "sup_manipula_o_material",
        "name":  "MANIPULAÇÃO MATERIAL",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, Próximo, Concentrado",
        "minorDesc":  "Uma vez por rodada você pode realizar um ataque contra um alvo no alcance, transformando material presente no ambiente em objeto que ataca o alvo. O Teste de Acerto é rolado como um Teste de Ativação e esse ataque causa dano equivalente a [Essência] + Nível, sendo que esse dano pode ser penetrante, contundente ou perfurante. Você deve ter material próximo que possa controlar...",
        "majorMeta":  "Instantânea, Próximo, Disperso",
        "majorDesc":  "Funciona como a Liberação Menor, porém o dano é de Essência + Nível Ajustado. Combate RápidoAumente seu Ataque pelo Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "degenera_o",
                            "name":  "DEGENERAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, concentrado Você pode danificar um objeto no alcance, aplicando, pela duração, um número de defeitos a ele equivalente a metade seu Nível. Liberação maior Instantâneo, Próximo, Concentrado Selecione um número de objetos cuja complexid..."
                        },
                        {
                            "key":  "forja",
                            "name":  "FORJA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Uma rodada, Próximo, Concentrado Você pode alterar a forma de material cuja complexidade não supere 10/Nível ou que ocupe uma área de até 1m³/Nível. Você pode também alterar a Complexidade do objeto em até 10/Nível. Liberação maior Breve, Próximo, Concent..."
                        },
                        {
                            "key":  "prender",
                            "name":  "PRENDER",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Liberação menor [1 PA, Uma rodada, Próximo]: Role um Teste de acerto contra um alvo. Se o ataque acertar, até o começo de seu próximo turno, o alvo não pode se mover e sofre uma penalidade equivalente à metade do Nível desta habilidade em seus Testes de Acerto e Defesa ativa. O alvo pode tentar escapar dessa habilid..."
                        },
                        {
                            "key":  "transmuta_o",
                            "name":  "TRANSMUTAÇÃO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor [1 PA, Uma rodada, Próximo] Você altera uma quantidade de material de Complexidade 10/Nível, transformando em outro material do mesmo tipo (um minério em outro, um metal em outro, etc). Liberação maior [1 PA, 5 PM,Média, Próximo] Funciona como a Liberação..."
                        }
                    ]
    },
    {
        "id":  "sup_manipula_o_energ_tica",
        "name":  "MANIPULAÇÃO ENERGÉTICA",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "InstantâneaEspecial",
        "minorDesc":  "Uma vez por rodada, como uma ação livre, você pode gerar um número de Cargas equivalente à metade do Nível Ajustado. Essas cargas permanecem até o começo de seu próximo turno. Você pode consumir cargas para realizar um ataque contra um alvo. Esse ataque é rolado com sua Perícia de ataque + Agilidade e causa dano equivalente à sua Essência, + 2 por carga consumida (mínimo 1 c...",
        "majorMeta":  "BreveSi mesmo",
        "majorDesc":  "Você gera um número de cargas equivalente a [Essência] + o Nível Ajustado x 5 e mais um número de Cargas Equivalente ao Nível Ajustado no início de cada um de seus Turnos. Combate RápidoAumente seu Ataque pelo Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "absor_o_elemental",
                            "name":  "ABSORÇÃO ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção só pode ser selecionada se você tiver a opção Escudo elemental. Quando usar a liberação maior para reduzir dano do tipo causado pelo elemento selecionado, você ganha uma carga para cada 5 pontos de dano absorvido. Essas cargas não contam para o seu limite normal de cargas e duram até o fim de seu próximo ..."
                        },
                        {
                            "key":  "acelera_o",
                            "name":  "ACELERAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte Opção ao Talento base: Liberação menor: [1 PA, Instantâneo, Si mesmo, Concentrado, Componente] Ao se mover, aumente seu Movimento em 3 para cada Carga consumida."
                        },
                        {
                            "key":  "amarras_energ_ticas",
                            "name":  "AMARRAS ENERGÉTICAS",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação menor: [1 PA, Breve, Próximo] Você pode consumir Cargas em um ataque contra um alvo no alcance. Se o ataque acertar o alvo, ele não causa dano, mas prende o alvo com correntes de energia. A partir de então, o alvo não poderá se mover da posição a menos que passe e..."
                        },
                        {
                            "key":  "barreira_elemental",
                            "name":  "BARREIRA ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação menor: [Livre, Instantânea, Toque]: Quando um alvo entrar em contato físico com você, você pode consumir cargas para causar dano a ele. O dano causado é de Essência mais 2 por carga consumida."
                        },
                        {
                            "key":  "controlar_energia",
                            "name":  "CONTROLAR ENERGIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione a seguinte opção ao Talento base: Liberação menor  [1 PA, Instantânea, Toque]: Você pode consumir cargas para assumir controle de manifestações da sua energia num alcance próximo. Isso lhe garante os seguintes efeitos até o início de sua próxima rodada: Eletricidade: Você pode transferir cargas criadas por ..."
                        },
                        {
                            "key":  "controle_superior",
                            "name":  "CONTROLE SUPERIOR",
                            "priceLabel":  "+2/Nível",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível desta opção, aumente o número máximo de Cargas que você pode consumir em uma única ação em 2."
                        },
                        {
                            "key":  "energia_ampliada",
                            "name":  "ENERGIA AMPLIADA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode escolher controlar uma forma adicional de energia."
                        },
                        {
                            "key":  "escudo_elemental",
                            "name":  "ESCUDO ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor [Livre, Instantânea, Si mesmo]: Quando sofrer um ataque, você pode consumir cargas para reduzir o dano base do ataque em 3 + 2 por carga consumida."
                        },
                        {
                            "key":  "espada_elemental",
                            "name":  "ESPADA ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor:  [Componente, Instantânea, Si mesmo]: Ao realizar um ataque com uma arma corpo-a-corpo, você pode consumir cargas para aumentar o dano em Essência, +2 por carga consumida."
                        },
                        {
                            "key":  "flecha_elemental",
                            "name":  "FLECHA ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Funciona como Espada Elemental, mas apenas com ataques feitos com armas de projéteis."
                        },
                        {
                            "key":  "impulso",
                            "name":  "IMPULSO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor:  [Componente, Instantânea, Si mesmo]: Você pode consumir cargas para fortalecer seu corpo. Para cada carga consumida, some um modificador natural de +2 a seu bônus de Agilidade e Força."
                        },
                        {
                            "key":  "luz",
                            "name":  "LUZ",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode selecionar Luz como sua Manipulação. Luz causa dano queimante. Alvos que sofram dano por Luz devem passar em um Teste de Resistência (DT 10 +2 por carga consumida no ataque) ou sofrem cegueira +1."
                        },
                        {
                            "key":  "m_o_sombria",
                            "name":  "MÃO SOMBRIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção só pode ser selecionada se você controla sombras. Adicione a seguinte opção ao Talento Base: Liberação menor  [Componente, Breve, Próximo]: Você pode consumir uma carga para contar sua sombra como uma extensão do seu corpo. Você pode aumentar seu alcance em 1 metro, mais um metro para cada Carga extra con..."
                        },
                        {
                            "key":  "parede_elemental",
                            "name":  "PAREDE ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor  [1 PA, Breve, Próximo]: Você pode consumir cargas para gerar uma parede de energia. Para cada carga consumida, selecione um espaço dentro do alcance. Alvos que entrem nesse espaço ou que iniciem seu turno nele sofrem dano equivalente a seu Nível. Você po..."
                        },
                        {
                            "key":  "pulso_magn_tico",
                            "name":  "PULSO MAGNÉTICO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção só pode ser selecionada se você controla eletricidade. Adicione as seguintes opções ao Talento base: Liberação menor  [1 PA, Especial, Próximo]: Você pode consumir cargas para desativar aparelhos elétricos num alcance próximo. Para cada carga consumida, aparelhos não poderão ser ativados por uma rodada."
                        },
                        {
                            "key":  "punho_elemental",
                            "name":  "PUNHO ELEMENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção funciona como Espada Elemental, exceto que seus dados só podem ser somados a ataques desarmados."
                        },
                        {
                            "key":  "radia_o",
                            "name":  "RADIAÇÃO",
                            "priceLabel":  "+15",
                            "cost":  15,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você controla energia radioativa. Radiação causa dano vital."
                        },
                        {
                            "key":  "rajada",
                            "name":  "RAJADA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usando a Liberação menor básica desse Talento, você pode distribuir os dados de dano do ataque entre alvos dentro do seu alcance. Você pode escolher livremente quantos dados aplicar a cada alvo, mas sofre uma penalidade de -1 em seu Teste de acerto para cada alvo após o primeiro."
                        },
                        {
                            "key":  "som",
                            "name":  "SOM",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua manipulação afeta o som. Som causa dano contundente. Alvos que sofram dano por Luz devem passar em um Teste de Resistência (DT 10 +2 por carga consumida no ataque) ou sofrem surdez +1."
                        },
                        {
                            "key":  "sombras",
                            "name":  "SOMBRAS",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua manipulação afeta sombras. Sombras causam dano congelante. Alvos que sofram dano por Sombras devem rolar um Teste de Resistência (DT 10 +2 por carga consumida no ataque) ou sofrem exaustão +1."
                        }
                    ]
    },
    {
        "id":  "sup_metamorfose",
        "name":  "METAMORFOSE",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "ProlongadaSi mesmo",
        "minorDesc":  "Você pode alterar pequenos aspectos de sua aparência física, mudando seu tom de cabelo, clareando ou escurecendo levemente sua pele, crescendo ou diminuindo alguns centímetros, etc. Enquanto transformado desse modo, você pode adicionar metade do seu Nível a Testes de Subterfúgio para se passar por outra pessoa.",
        "majorMeta":  "MédiaSi mesmo",
        "majorDesc":  "Você assume a forma física de outro indivíduo de sua mesma espécie.  Ao se transformar, você ganha 5 + [Nível x 2] Pontos de Criação para adicionar a Talentos Naturais Físicos e Atributos Físicos. Você também pode realocar seus Pontos de Criação alocados atribuídos a Atributos e Peculiaridades Físicas para outras Peculiaridades e Atributos Físicos, porém não pode usá-los para adquirir características que sua espécie não tenha – como chifres em humanos ou braços em serpentes. Essa é uma transformação física e per...",
        "options":  [
                        {
                            "key":  "base_material",
                            "name":  "BASE MATERIAL",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para ativar esse Talento, você deve ter uma amostra de material biológico de uma criatura. Você então se transforma numa cópia dessa criatura, ajustando seus atributos e talentos naturais para uma aproximação fiel dessa."
                        },
                        {
                            "key":  "controle_corporal",
                            "name":  "CONTROLE CORPORAL",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando redistribuir seus Pontos de Criação, você pode escolher adquirir propriedades físicas que não existam em seres da sua espécie, como tentáculos, asas ou chifres."
                        },
                        {
                            "key":  "estoque",
                            "name":  "ESTOQUE",
                            "priceLabel":  "+2/Nível",
                            "cost":  2,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa Opção, você recebe 3 PC adicionais que pode aplicar à sua forma apenas quando transformado. Esses PC só podem ser usados para comprar Peculiaridades e Atributos Físicos."
                        },
                        {
                            "key":  "forma_animal",
                            "name":  "FORMA ANIMAL",
                            "priceLabel":  "+5/Nível, Max: +15",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Além de formas humanas, você é capaz também de assumir a forma de outras criaturas. O tipo de Transformação varia de acordo com o número de Níveis comprados: Um Nível: Você pode assumir a forma de uma espécie de animal específico, como gatos, falcões ou ursos. Dois Níveis: Você pode se transformar em animais de uma ..."
                        },
                        {
                            "key":  "forma_definida",
                            "name":  "FORMA DEFINIDA",
                            "priceLabel":  "-10/Nível, Max: -20",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "1 Nível: Você pode assumir um número limitado de formas equivalente ao seu Nível. Cada forma deve ser criada separadamente. 2 Níveis: Você pode assumir uma única forma ao se transformar."
                        },
                        {
                            "key":  "forma_inanimada",
                            "name":  "FORMA INANIMADA",
                            "priceLabel":  "+5/Nível, Max: +15",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Você é capaz de se transformar em objetos. Quando usando sua Liberação Maior, você pode assumir a forma de um objeto cuja complexidade não seja maior que 10/[Essência]. Um Nível: Você pode se transformar em um tipo específico de objetos, como carros, espadas ou vestidos. Dois Níveis: Você pode se transformar em uma ..."
                        },
                        {
                            "key":  "gulliver",
                            "name":  "GULLIVER",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usar sua Liberação Maior, você pode alterar sua categoria de tamanho para cima ou para baixo em um número de categorias equivalente ao seu Nível."
                        }
                    ]
    },
    {
        "id":  "sup_necromancia",
        "name":  "NECROMANCIA",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "BreveToque",
        "minorDesc":  "Você pode ressuscitar um cadáver morto, dando a ele temporariamente um semblante de vida. O cadáver ressuscitado tem Essência e Sintonia 0 e Inteligência e Carisma 1, além de receber o Talento sobrenatural Inorgânico (morto-vivo). Além disso, ajustes os Atributos físicos do cadáver de acordo com seu estado, como indicado a seguir: Completamente conservado: sem ajustes Parcia...",
        "majorMeta":  "ProlongadaToqueConcentrado",
        "majorDesc":  "Funciona como a Liberação menor, exceto onde apontado aqui. Combate RápidoReduza o dano sofrido pelo grupo nessa rodada por metade do Nível dessa habilidade",
        "options":  [
                        {
                            "key":  "espiritualismo",
                            "name":  "ESPIRITUALISMO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua liberação maior pode invocar um fantasma ao invés de um zumbi. Diferentemente de zumbis, fantasmas não têm corpos, porém podem se comunicar com você e não sofrem ajustes em seus atributos mágicos ou mentais."
                        },
                        {
                            "key":  "frankenstein",
                            "name":  "FRANKENSTEIN",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode ressuscitar um cadáver através de partes de vários corpos diferentes. O morto-vivo resultante terá Atributos físicos que  são a média de todas as partes utilizadas em sua construção."
                        },
                        {
                            "key":  "limiar_do_abismo",
                            "name":  "LIMIAR DO ABISMO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A qualquer momento em que você for levado ao ponto de morte, você pode consumir 5 PM para ativar sua Liberação maior sobre si mesmo. Ao fazer isso, seus Atributos não são ajustados e você permanece vivo pela duração da liberação, podendo ser curado."
                        }
                    ]
    },
    {
        "id":  "sup_neutraliza_o",
        "name":  "NEUTRALIZAÇÃO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "InstantâneaPróximoConcentrado",
        "minorDesc":  "Uma vez por rodada, você pode suprimir um efeito sobrenatural ativo dentro do alcance até o começo de seu próximo turno. Você deve passar em um Teste de Ativação resistido para negar esse efeito.",
        "majorMeta":  "InstantâneaPróximoConcentrado",
        "majorDesc":  "Selecione um alvo dentro do alcance. Reduza o Nível de um efeito sobrenatural ativo sobre ele pelo Nível Ajustado desta habilidade. Combate RápidoUma Habilidade sobrenatural dos Inimigos é ignorada nessa Rodada.",
        "options":  [
                        {
                            "key":  "contrafeiti_o",
                            "name":  "CONTRAFEITIÇO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando uma Habilidade sobrenatural for ativada dentro do seu alcance, você pode consumir 1 PA para usar a Liberação Maior deste Talento imediatamente contra esse efeito. ESCONDER (+5): Adicione as seguintes opções ao Talento base: Liberação menor: Passiva, Si mesmo, Concentrado: Quando você for alvo de um efeito de ..."
                        },
                        {
                            "key":  "ladr_o_espectral",
                            "name":  "LADRÃO ESPECTRAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1 PA, Instantâneo, Próximo, Concentrado, Ao invés de suprimir um efeito ativo, você pode transferi-lo para outro alvo no seu alcance até o começo de seu próximo turno. Liberação maior: Como a liberação menor, porém o efeito é transferido por uma duração ..."
                        },
                        {
                            "key":  "prote_o",
                            "name":  "PROTEÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode criar uma proteção contra efeitos sobrenaturais. Adicione as seguintes opções ao talento base: Liberação menor: 1 PA, Próximo, Uma rodada: Você pode selecionar um alvo e aumentar a Guarda Mágica desse alvo em um número igual à metade do seu Nível (arredondado para cima). Liberação maior: 1 PA, Próximo, Con..."
                        },
                        {
                            "key":  "selar",
                            "name":  "SELAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode usar seu Talento preventivamente, bloqueando o acesso do alvo a um Talento. Adicione as seguintes opções ao talento base: Liberação menor: 1 PA, Próximo, Uma rodada: Selecione uma habilidade sobrenatural do alvo. Reduza o Nível Efetivo de ativações futuras desse Talento pelo Nível de Ativação deste Talento..."
                        },
                        {
                            "key":  "supress_o",
                            "name":  "SUPRESSÃO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Altere a Liberação maior do Talento base da seguinte maneira: 1 PA, Próximo, Concentrado, Breve. Pela duração desse efeito, os efeitos do Talento afetado são ignorados, mas o Talento ainda é considerado ativo."
                        }
                    ]
    },
    {
        "id":  "sup_olho_da_mente",
        "name":  "OLHO DA MENTE",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Instantânea, si mesmo, concentrado",
        "minorDesc":  "Uma vez por rodada, quando estiver flanqueado por um ataque inimigo, ignore o flanqueamento.",
        "majorMeta":  "MédiaSi mesmoConcentrado",
        "majorDesc":  "Enquanto esse Talento estiver ativo, inimigos têm seu bônus de flanqueamento contra você reduzido em um número equivalente a seu Nível. Você também ignora penalidades por lutar no escuro e trata a invisibilidade de inimigos como menor em um número de Níveis equivalente ao seu Nível. Combate RápidoAumente sua Defesa pelo Nível dessa Habilidade.",
        "options":  [
                        {
                            "key":  "instinto_de_combate",
                            "name":  "INSTINTO DE COMBATE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "No início de cada um de seus turnos, você recupera um número de Dados de Combate equivalente à metade do Nível Ajustado."
                        }
                    ]
    },
    {
        "id":  "sup_oniromancia",
        "name":  "ONIROMANCIA",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Passiva, Si mesmo, Concentrado",
        "minorDesc":  "Quando você dormir, aumente a qualidade do seu sono em um número de etapas equivalente à metade do seu Nível.",
        "majorMeta":  "Longa, Próximo, Concentrado",
        "majorDesc":  "Você pode afetar os sonhos de um alvo que esteja dormindo, afetando ele com pesadelos ou sonhos. Se você aplicar um pesadelo, o alvo não poderá recuperar PV, PE ou PM enquanto dorme e deverá, a cada unidade de tempo, resistir com um Teste de Resistência Mental ou acordar. Caso aplique um sonho, o alvo recupera PV, PE e PM adicionais equivalente ao Nível Ajustado do Talento. Combate Rápido:",
        "options":  [
                        {
                            "key":  "rei_de_sonhos",
                            "name":  "REI DE SONHOS",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto você estiver dentro do sonho de um alvo, você pode manipulá-lo de maneiras diversas. Enquanto o Talento estiver ativo, você pode, por 1 PA, adquirir um Talento Sobrenatural qualquer cujo Preço total, em Pontos de Criação, não supere o Nível ajustado desta habilidade, vezes 5. Você não pode comprar opções qu..."
                        },
                        {
                            "key":  "sonho_coletivo",
                            "name":  "SONHO COLETIVO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando a Liberação Maior deste Talento for usada em mais de um alvo, todos os alvos podem ser levados para um mesmo sonho."
                        },
                        {
                            "key":  "sonho_manifesto",
                            "name":  "SONHO MANIFESTO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você sair de dentro do sonho de um alvo, você pode escolher trazer de volta um objeto que esteja presente no sonho. Uma vez trazido para o mundo real, o objeto permanece manifestado por uma duração prolongada."
                        },
                        {
                            "key":  "visita_noturna",
                            "name":  "VISITA NOTURNA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você afetar um alvo com a Liberação Maior deste Talento, você pode escolher, adentrar no sonho do alvo. Ao adentrar no sonho, sua mente deixa o seu corpo e passa a habitar na mente do alvo. Durante esse período, seu corpo fica imóvel e o tempo, dentro do sonho, passa duas vezes mais rápido. Enquanto estiver n..."
                        }
                    ]
    },
    {
        "id":  "sup_possess_o",
        "name":  "POSSESSÃO",
        "kind":  "habilidade",
        "cost":  25,
        "minorMeta":  "Uma rodada, Próximo, Concentrado",
        "minorDesc":  "Uma vez por rodada, você pode rolar um Teste de ativação contra um alvo próximo. Se bem-sucedido, em sua próxima ação o alvo deve rolar qualquer Teste que fizer duas vezes e usar o menor resultado.",
        "majorMeta":  "Média,Próximo, Concentrado",
        "majorDesc":  "Você tenta possuir o alvo selecionado. Se bem-sucedido, seu corpo original desaparece, sendo absorvido pelo corpo do alvo, assim como os objetos que você carrega (até um máximo equivalente à sua carga), porém não podem ser usados ou recuperados até que você deixe o corpo possuído e qualquer efeito passivo desses será ignorado durante a possessão. Pela duração desse Talento, você pode controlar o corpo do alvo, usando as peculiaridades e Atributos físicos dele no lugar dos seus. Combate RápidoReduza o Ataque dos ...",
        "options":  [
                        {
                            "key":  "feedback",
                            "name":  "FEEDBACK",
                            "priceLabel":  "+0, -5/Nível, Max. -20",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Quando o alvo da possessão sofrer dano, há uma chance de 25% de que você sofra metade desse dano. A chance aumenta em 25% para cada Nível adicional dessa opção."
                        },
                        {
                            "key":  "proje_o_espiritual",
                            "name":  "PROJEÇÃO ESPIRITUAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao usar sua possessão, você transfere seu espírito para o corpo do oponente. Ao fazer isso, seu corpo fica completamente imóvel, mas você poderá ativar seus Talentos sobrenaturais a partir do alvo. Você pode também rolar um Teste de Ativação contra o alvo e, se esse for bem-sucedido, utilizar os Talentos Sobrenatura..."
                        },
                        {
                            "key":  "marionetista",
                            "name":  "MARIONETISTA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao seu Talento Base: Liberação Maior: Média, Próximo, Concentrado Você assume o controle  de um alvo dentro do alcance. Você pode controlar as ações do alvo, consumindo seu PA para fazê-lo agir. Enquanto controlar um alvo desse modo, você ainda pode controlar a si mesmo. O alvo, enquanto..."
                        }
                    ]
    },
    {
        "id":  "sup_precis_o",
        "name":  "PRECISÃO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Uma rodadaPróximo",
        "minorDesc":  "Uma vez por rodada, você pode aumentar o resultado de um de seus Teste de Acerto pela metade do Nível Ajustado.",
        "majorMeta":  "Breve, Si mesmo, Concentrado",
        "majorDesc":  "Some o dobro do Nível Ajustado, mais 2, ao resultado de seus Testes de Acerto, Bloqueio e Aparar. Combate Rápido: Role seu Ataque ou Defesa duas vezes e mantenha o maior resultado.",
        "options":  [
                        {
                            "key":  "bala_serpente",
                            "name":  "BALA SERPENTE",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Instantâneo, Si mesmo, Componente Uma vez por rodada, você pode reduzir a Penalidade de acerto causada por cobertura pela metade do Nível Ajustado. Liberação maior Breve, Concentrado, Si mesmo Enquanto este Talento estiver ativo, quando você realizar um a..."
                        },
                        {
                            "key":  "disparo_distante",
                            "name":  "DISPARO DISTANTE",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor Componente, Instantâneo, Concentrado, Si mesmo Uma vez por rodada, você pode somar metade do Nível Efetivo à Precisão do ataque modificado. Liberação maior Breve, Concentrado, Si mesmo Some o Nível ajustado à precisão de seus ataques de longo alcance."
                        },
                        {
                            "key":  "especializado",
                            "name":  "ESPECIALIZADO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione uma Perícia. Os efeitos deste talento só se aplicam a essa Perícia."
                        },
                        {
                            "key":  "olho_de_guia",
                            "name":  "OLHO DE ÁGUIA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a liberação maior deste Talento estiver ativa, some metade do Nível Efetivo da Liberação à Margem Crítica deste ataque."
                        },
                        {
                            "key":  "teleguiar",
                            "name":  "TELEGUIAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor Instantâneo, Si mesmo, Componente Uma vez por rodada, você pode rolar novamente um Teste de Acerto feito com uma arma de longo alcance. Você pode declarar esse uso após o resultado do Teste de Acerto do oponente. Liberação maior Breve, Concentrado, Si mes..."
                        }
                    ]
    },
    {
        "id":  "sup_precogni_o",
        "name":  "PRECOGNIÇÃO",
        "kind":  "habilidade",
        "cost":  25,
        "minorMeta":  "Ação: LivreUma rodadaPróximo",
        "minorDesc":  "Uma vez por rodada, você pode selecionar um alvo que esteja vendo. Até o início de seu próximo turno, você pode somar metade do seu Nível (arredondado para cima) a um Teste que realizar contra esse alvo.",
        "majorMeta":  "Uma rodadaSi mesmo",
        "majorDesc":  "Ative esse Talento e realize seu turno normalmente. Ao fim do seu turno, você pode escolher manter as suas ações ou retornar ao ponto inicial. Se escolher retornar ao ponto inicial, nada do que tiver acontecido será real, mas sim uma visão e todas as ações tomadas após a ativação do Talento são negadas. Combate RápidoRole seu Ataque ou Defesa duas vezes e mantenha o maior resultado.",
        "options":  [
                        {
                            "key":  "percep_o_preditiva",
                            "name":  "PERCEPÇÃO PREDITIVA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor: -, Contínuo, Si mesmo: Você pode somar metade do seu Nível à sua Iniciativa. Liberação maior: Breve, Si mesmo. Pela duração desse Talento, você recebe um bônus equivalente a seu Nível em Testes que precise fazer para evitar armadilhas, obstáculos ou outr..."
                        },
                        {
                            "key":  "premoni_o",
                            "name":  "PREMONIÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor: Livre, Instantânea, Si mesmo: Uma vez por rodada, você pode tentar rolar novamente uma defesa ativa mal-sucedida. Liberação maior: Livre, 5 PM, Instantâneo, Si mesmo. Quando você sofrer um Ataque surpresa, após o ataque ser resolvido, você pode escolher ..."
                        },
                        {
                            "key":  "previs_o",
                            "name":  "PREVISÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento Base: Liberação menor: Componente, Instantâneo, Si mesmo: Uma vez por rodada, você pode somar metade do seu Nível a um Teste qualquer. Liberação maior: Breve, Próximo. Selecione um alvo no alcance. Enquanto esse Talento estiver ativo, você recebe um bônus equivalente ao seu Ní..."
                        }
                    ]
    },
    {
        "id":  "sup_processamento_paralelo",
        "name":  "PROCESSAMENTO PARALELO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "--",
        "minorDesc":  "Reduza a penalidade aplicada a ações mentais por tomá-las junto a ações normais em metade do seu Nível, arredondado para cima.",
        "majorMeta":  "MédiaSi mesmo",
        "majorDesc":  "Você pode dividir sua mente, criando assim um compartimento mental. Você deve dividir seu bônus de Inteligência entre sua mente principal e o compartimento criado, podendo criar um número máximo de compartimentos equivalente ao seu Nível. Ao fazer isso, você pode realizar uma ação mental adicional por rodada para cada Compartimento que tiver. Combate RápidoAumente seu Ataque pelo Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "compartimentaliza_o_profunda",
                            "name":  "COMPARTIMENTALIZAÇÃO PROFUNDA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando for alvo de um efeito mental sobrenatural, você pode escolher perder um de seus compartimentos mentais para, em troca, neutralizar o efeito. Ao fim da duração do efeito neutralizado, o compartimento sacrificado retorna a você."
                        },
                        {
                            "key":  "compartimentos_adicionais",
                            "name":  "COMPARTIMENTOS ADICIONAIS",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, você recebe um compartimento mental adicional."
                        },
                        {
                            "key":  "compartimento_especializado",
                            "name":  "COMPARTIMENTO ESPECIALIZADO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao ativar esse Talento, você deve atribuir seus compartimentos mentais a funções específicas, como a uma única Perícia ou um tipo de Teste. Uma vez atribuídas, as funções dos compartimentos não podem ser alteradas."
                        }
                    ]
    },
    {
        "id":  "sup_regenera_o",
        "name":  "REGENERAÇÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "--",
        "minorDesc":  "A cada hora, você recupera PV equivalente à metade de seu Nível.",
        "majorMeta":  "MédiaSi mesmo",
        "majorDesc":  "No início de cada rodada, seu PV se regenera. O valor da regeneração é equivalente a seu Nível +2. Esse efeito permite que você reverta dano pesado e extremo, mas não permite regenerar membros perdidos. Esse Talento para de funcionar se o seu PV for reduzido ao ponto em que você morreria. Combate RápidoRecupere PV equivalente ao Nível dessa Habilidade.",
        "options":  [
                        {
                            "key":  "crescimento",
                            "name":  "CRESCIMENTO",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Um nível dessa opção permite que você reconecte membros perdidos, mantendo eles ligados ao seu corpo. Membros conectados ao seu corpo se recuperam normalmente quando PV é regenerado. Dois Níveis permitem que membros perdidos cresçam novamente a partir do zero."
                        },
                        {
                            "key":  "for_ar_regenera_o",
                            "name":  "FORÇAR REGENERAÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode consumir 1 PA e 1 DC para forçar regenerar seu PV."
                        },
                        {
                            "key":  "f_ria_berserker",
                            "name":  "FÚRIA BERSERKER",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você causar dano a um inimigo, recupere 1 PV. Quando você reduzir o PV de um inimigo a 0, regenere seu PV."
                        },
                        {
                            "key":  "vulnerabilidade",
                            "name":  "VULNERABILIDADE",
                            "priceLabel":  "-3/Nível",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, selecione um tipo de dano. O Tipo de dano selecionado não pode ser regenerado por esse Talento."
                        }
                    ]
    },
    {
        "id":  "sup_ressurrei_o",
        "name":  "RESSURREIÇÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "PMInstantâneaSi mesmo",
        "minorDesc":  "Some metade de seu Nível ao seu limite de Dano Pesado. Quando seu PV for reduzido ao ponto de morte, esse Talento se ativa automaticamente desde que você tenha PM suficiente para supri-lo. Após um número de dias equivalente ao seu Nível, você volta à vida. Seu corpo é restaurado a um estado perfeito, com PV completo, porém seu Nível é reduzido em 1 e sua Experiência é reduzi...",
        "majorMeta":  "",
        "majorDesc":  "",
        "options":  [
                        {
                            "key":  "acelerada",
                            "name":  "ACELERADA",
                            "priceLabel":  "+5/Nível, Max. +20",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Cada Nível dessa opção reduz o tempo necessário para que você possa retornar da morte. Um Nível reduz para 1h/Nível, dois para 1 min/Nível, três para Uma rodada/Nível e quatro torna o retorno instantâneo."
                        },
                        {
                            "key":  "esquecimento",
                            "name":  "ESQUECIMENTO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A cada vez que ressuscita, você perde todas as memórias de antes da sua morte. Você ainda é capaz de falar línguas que falava antes, mantém suas Perícias e suas Habilidades naturais e sobrenaturais, mas a informação das experiências que viveu é perdida completamente."
                        },
                        {
                            "key":  "lenta",
                            "name":  "LENTA",
                            "priceLabel":  "-5/Nível, Max: -20",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Cada Nível dessa opção aumenta o tempo necessário para que a Ressurreição entre em ação. Um Nível aumenta para uma semana por Nível, dois Níveis para um mês por Nível, três para um ano por Nível e quatro para dez anos por Nível."
                        },
                        {
                            "key":  "reencarna_o",
                            "name":  "REENCARNAÇÃO",
                            "priceLabel":  "+0",
                            "cost":  0,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua ressurreição for ativada, seu corpo novo deverá ser diferente do antigo, fazendo com que você deve alterar sua aparência, seus atributos e suas peculiaridades físicas."
                        },
                        {
                            "key":  "transmigra_o",
                            "name":  "TRANSMIGRAÇÃO",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando sua ressurreição for ativada, você não irá ressuscitar fisicamente. Ao invés disso, você deve selecionar um alvo que esteja no seu alcance médio quando o tempo de sua ressurreição chegar. Você deve então rolar um Teste de Ativação sobre esse alvo. Se bem-sucedido, você começa a tomar o corpo desse indivíduo. ..."
                        }
                    ]
    },
    {
        "id":  "sup_retrocogni_o",
        "name":  "RETROCOGNIÇÃO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "ComponenteInstantâneaSi mesmo",
        "minorDesc":  "Quando realizar um teste de Investigação para procurar pistas, você pode somar um bônus de +1 nesse Teste, +1 para cada Nível ímpar acima de 1 que tiver.",
        "majorMeta":  "Médio Toque Concentrado",
        "majorDesc":  "Você pode olhar para o passado do seu alvo e rever cenas ocorrida com eles. A duração das cenas que você pode rever é dependente de quanto você recua no tempo, porém essa duração pode ser distribuída de maneira não contígua em uma unidade de tempo por vez. Você deve selecionar uma referência temporal exata, como “dez minutos” ou “às 19h de ontem”, mas não “quando a pessoa X esteve aqui”. Cada uso desse Talento cria uma instância de memória e você é capaz de manter um número de instâncias de memória equivalente a...",
        "options":  [
                        {
                            "key":  "limite_sensorial",
                            "name":  "LIMITE SENSORIAL",
                            "priceLabel":  "-3/Nível, Max. -12",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa opção, escolha um dos sentidos da personagem. Ao usar esse Talento, ela não será capaz de receber a partir dele as informações referentes a esse sentido."
                        },
                        {
                            "key":  "percep_o_forte",
                            "name":  "PERCEPÇÃO FORTE",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Para cada Nível dessa Opção, a Dificuldade do Teste exigido por esse Talento é reduzida em uma etapa. Assim, se tentar recuperar informação de meses antes, você rolará como se tentasse recuperar informação de semanas, se tentar recuperar informação de semanas, você rolará como se tentasse recuperar de dias e assim p..."
                        },
                        {
                            "key":  "playback",
                            "name":  "PLAYBACK",
                            "priceLabel":  "-10",
                            "cost":  -10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "A informação recebida por você não é automática, funcionando como uma gravação que você deve assistir segundo a segundo. Você pode, porém, escolher “pausar”, “avançar” ou “retroceder” a gravação, como faria com um vídeo."
                        },
                        {
                            "key":  "reconstitui_o",
                            "name":  "RECONSTITUIÇÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você é capaz de “interagir” mentalmente com as informações obtidas por via desse Talento, podendo, por exemplo, mover objetos de lugar."
                        }
                    ]
    },
    {
        "id":  "sup_sexto_sentido",
        "name":  "SEXTO SENTIDO",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "InstantâneaSi mesmo",
        "minorDesc":  "No início de um combate, você pode somar metade de seu Nível (arredondado para cima) à sua Reação para efeito de seu Teste de Iniciativa.",
        "majorMeta":  "Média, Si mesmo, Concentrado",
        "majorDesc":  "Você passa a detectar ameaças que chegam a um alcance médio de você. Quando uma ameaça entra no alcance desse Talento, você é capaz de detectar o Nível dela, porém não sua localização. Esse é um efeito de vidência. Combate RápidoQuando estiver lutando agressivamente, some o Nível dessa Habilidade à sua defesa",
        "options":  [
                        {
                            "key":  "stigmata",
                            "name":  "STIGMATA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando uma ameaça entra no alcance desse Talento, você demonstra um sintoma físico visível, como feridas ou sangramentos. Esses efeitos permanecem ativos enquanto a ameaça estiver dentro do alcance e causam dor, fazendo com que seu PV seja considerado uma etapa abaixo."
                        },
                        {
                            "key":  "radar",
                            "name":  "RADAR",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você é capaz de detectar a localização da ameaça relativa a você, incluindo sua direção de origem e distância."
                        }
                    ]
    },
    {
        "id":  "sup_simbiose",
        "name":  "SIMBIOSE",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "Custo: Uma rodadaPróximo",
        "minorDesc":  "Você pode transferir para um alvo um Atributo ou Talento cujo custo, em PC, seja equivalente de pontos de criação equivalente a seu Nível. O alvo pode utilizar os Pontos transferidos em uma única ação dentro da duração. Enquanto esse Talento estiver ativo, você perde acesso ao Talento transferido. Você não pode transferir esse Talento ou tem seu Atributo reduzido por quanto ...",
        "majorMeta":  "BrevePróximo",
        "majorDesc":  "Funciona como a Liberação menor, exceto que a quantidade máxima de pontos é equivalente ao dobro do seu Nível. Combate RápidoSome o Nível dessa Habilidade ao ataque ou à Defesa de um aliado que não seja você mesmo.",
        "options":  [
                        {
                            "key":  "cadeia_simbi_tica",
                            "name":  "CADEIA SIMBIÓTICA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode utilizar essa habilidade para transferir não apenas seus Pontos de Criação, mas também o de alvos consensuais dentro do seu alcance. Você não pode escolher a si mesmo como receptor final dos pontos."
                        },
                        {
                            "key":  "contato_cont_nuo",
                            "name":  "CONTATO CONTÍNUO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Para que os efeitos desse Talento operem, é necessário contato contínuo entre o doador e o alvo. Se o contato físico for interrompido, esse talento é encerrado."
                        },
                        {
                            "key":  "parasita",
                            "name":  "PARASITA",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação Menor: 1 PA, Toque, Uma rodada. Selecione um alvo. Você pode roubar um Talento ou Atributo de um alvo, desde que o preço desse Talento ou Atributo seja equivalente a, no máximo, seu Nível. Enquanto você tiver roubado esse Talento, o alvo perde acesso a ele ou t..."
                        }
                    ]
    },
    {
        "id":  "sup_telecinese",
        "name":  "TELECINESE",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Uma rodadaPróximo",
        "minorDesc":  "Você cria um vetor.",
        "majorMeta":  "BrevePróximo",
        "majorDesc":  "Você cria um número de vetores equivalente ao seu Nível+2. Combate RápidoAumente seu Ataque ou sua Defesa por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "barreira_defensiva",
                            "name":  "BARREIRA DEFENSIVA",
                            "priceLabel":  "+5/Nível",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: Componente, Si mesmo, Instantânea - Quando você realizar uma defesa ativa, você pode usar um vetor para reduzir o resultado final do Teste de acerto do seu oponente em um 1. Liberação maior: Si mesmo, Breve. Você pode dedicar um número qualquer de vetore..."
                        },
                        {
                            "key":  "manual",
                            "name":  "MANUAL",
                            "priceLabel":  "-3",
                            "cost":  -3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Controlar seus vetores toma uma ação ao invés de uma ação mental."
                        },
                        {
                            "key":  "telecinese_t_til",
                            "name":  "TELECINESE TÁTIL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: Componente, Si mesmo, Instantânea - Quando você realizar uma ação, você pode usar um vetor para receber um modificador natural de +1 em sua Força e Agilidade. Liberação maior: Si mesmo, Breve. Você pode dedicar um número qualquer de vetores para te dar s..."
                        },
                        {
                            "key":  "vis_vel",
                            "name":  "VISÍVEL",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Sua telecinese funciona através de uma força não física, mas visível, como sombras, fios intangíveis, relâmpagos, etc."
                        },
                        {
                            "key":  "v_rtice_mental",
                            "name":  "VÓRTICE MENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1, Próximo, Uma rodada - Selecione um alvo e faça um ataque com um vetor contra ele. Esse é considerado um ataque desarmado. Se você acertar, o vetor se prende ao alvo, aplicando uma penalidade de -1 em seus Testes de Acerto e Defesa ativa até o início d..."
                        }
                    ]
    },
    {
        "id":  "sup_telepatia",
        "name":  "TELEPATIA",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "ComponenteInstantâneaSi mesmo",
        "minorDesc":  "Uma vez por turno de fala, você pode somar metade do seu Nível ao resultado final de um Teste de Fala que realizar.",
        "majorMeta":  "MédiaPróximo",
        "majorDesc":  "Selecione um alvo. Se a ativação dessa habilidade for bem-sucedida, você ganha acesso à mente do alvo. Pela duração desse efeito, você pode somar seu Nível como um bônus em Testes de Política, Atuação e Fala que fizer contra o alvo. Você pode também consumir 1 PA para procurar uma informação específica. Isso requer que você passe em um Teste de Inteligência resistido por Resistência Mental. Combate RápidoAumente seu Ataque e sua Defesa por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "ataque_mental",
                            "name":  "ATAQUE MENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: Componente, Instantânea, si mesmo - Uma vez por turno de fala, quando realizar uma ação de fala, você pode adicionar metade do seu Nível como um bônus ao dano mental causado. Liberação maior: Instantânea, Próximo. Você realiza um ataque mental contra um ..."
                        },
                        {
                            "key":  "compartilhamento_de_dados",
                            "name":  "COMPARTILHAMENTO DE DADOS",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto você estiver conectado com outro personagem, você pode selecionar um número de Graduações equivalente ao Nível da Ativação e somar a todos os outros personagens presentes na conexão."
                        },
                        {
                            "key":  "computa_o_dispersa",
                            "name":  "COMPUTAÇÃO DISPERSA",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto esse Talento estiver ativo, alvos sob o efeito dele podem escolher compartilhar os efeitos de ações mentais que tomarem e podem tomar ações mentais uns pelos outros."
                        },
                        {
                            "key":  "empatia",
                            "name":  "EMPATIA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento não permite que você leia pensamentos de seus alvos. Você não pode usá-lo para extrair informação ou identificar o que o alvo está pensando."
                        },
                        {
                            "key":  "horda",
                            "name":  "HORDA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Esse Talento opera apenas contra alvos que também tenham esse mesmo Talento e que tenham essa opção."
                        },
                        {
                            "key":  "link_mental",
                            "name":  "LINK MENTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1 PA, Instantânea, Médio - Você pode projetar uma mensagem mental com uma duração (em segundos) equivalente à sua Essência para a mente de um alvo no alcance. Liberação maior: Média, Longo. Você estabelece uma rede mental entre você e um número de alvos ..."
                        },
                        {
                            "key":  "mergulho",
                            "name":  "MERGULHO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usar a Liberação Maior desse Talento, você pode recuperar informação que o alvo tenha experimentado, mesmo que ele não se lembre disso."
                        },
                        {
                            "key":  "previs_o",
                            "name":  "PREVISÃO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Você pode somar o Nível de Ativação do Talento como um modificador em Testes de acerto e defesa ativa contra o alvo desse Talento."
                        }
                    ]
    },
    {
        "id":  "sup_teletransporte",
        "name":  "TELETRANSPORTE",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, você pode somar metade do Nível ajustado a um Teste de Acerto, Defesa Ativa ou em um Teste realizado para se mover pela Zona de Controle de um inimigo.",
        "majorMeta":  "InstantâneaSi mesmo Concentrado",
        "majorDesc":  "Selecione um ponto dentro de um alcance de 10m por Nível ajustado (esse é considerado o alcance desta Liberação para efeitos de opções que modifiquem o alcance). Você se move automaticamente para esse ponto. Caso o espaço esteja preenchido por um objeto, você será movido para o espaço vazio mais próximo e sofrerá 1ep para cada metro que tiver sido deslocado. Caso haja um alvo, você e o alvo devem rolar um Teste de Sintonia. Aquele que perder será movido para o espaço vazio mais próximo e sofrerá 1ep por cada met...",
        "options":  [
                        {
                            "key":  "ataque_dimensional",
                            "name":  "ATAQUE DIMENSIONAL",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Se sua ação diretamente seguinte a um teletransporte feito com este Talento for um ataque feito contra um inimigo, você pode contar esse inimigo como Flanqueado."
                        },
                        {
                            "key":  "confus_o",
                            "name":  "CONFUSÃO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você força um alvo a trocar de posição contra a vontade dele, esse alvo deve passar em um Teste de Inteligência + sua Perícia de Combate mais alta (DT 15+Nível Ajustado) ou perder 1 Dado de Combate."
                        },
                        {
                            "key":  "foco_material",
                            "name":  "FOCO MATERIAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1, Uma rodada, si mesmo - Selecione um par de objetos que esteja tocando. Esses objetos se tornam marcadores. Você só pode ter um número máximo de marcadores equivalente a seu Nível+1. Liberação menor: 1, instantâneo, especial - Selecione um marcador - e..."
                        },
                        {
                            "key":  "mpeto",
                            "name":  "ÍMPETO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando usar uma Liberação Maior do Talento Base, você não reaparece imediatamente num ponto. Ao invés disso, selecione um ponto numa linha reta dentro do alcance do Talento. Você se desloca para esse ponto como se tivesse realizado uma ação de movimento, considerando seu movimento como a distância percorrida. Ao faz..."
                        },
                        {
                            "key":  "passagem",
                            "name":  "PASSAGEM",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione um tipo de meio, como “água”, “portas”,”janelas”, “sombras”. Para que possa se teletransportar, você deve entrar pelo seu meio e sair por outro, por exemplo, pulando de uma janela para outra ou entre duas árvores."
                        },
                        {
                            "key":  "passo_fantasma",
                            "name":  "PASSO FANTASMA",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Uma vez por rodada, quando você usar uma ação de movimento, você pode se transportar diretamente para o ponto final de seu movimento. Isso é considerado um teletransporte e uma Liberação Maior, mas não consome PM."
                        },
                        {
                            "key":  "portal",
                            "name":  "PORTAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1, Uma rodada, próximo - Selecione dois pontos dentro do alcance. Você cria um portal entre esses dois pontos. Todos aqueles que entrem em um ponto são automaticamente transportados para o outro. Liberação maior: Breve, Médio. Funciona como a liberação m..."
                        },
                        {
                            "key":  "troca",
                            "name":  "TROCA",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Ao se teletransportar, você deve trocar de lugar com outro indivíduo. Se o alvo não quiser ter sua posição trocada, você deve passar em um Teste de Ativação contra ele para poder realizar o efeito."
                        },
                        {
                            "key":  "transporte_violento",
                            "name":  "TRANSPORTE VIOLENTO",
                            "priceLabel":  "+3",
                            "cost":  3,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: Instantânea, próximo, concentrado - Numa ativação bem-sucedida, você causa dano equivalente ao Nível ajustado contra o alvo selecionado. Liberação maior:  Instantâneo, Médio, Concentrado. Funciona como a liberação menor, exceto que o dano causado é equiv..."
                        }
                    ]
    },
    {
        "id":  "sup_termocinese",
        "name":  "TERMOCINESE",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "BrevePróximo",
        "minorDesc":  "Você pode reduzir ou aumentar a temperatura a seu redor em um número de etapas equivalente à metade de seu Nível. Você não pode alterar a temperatura de uma região mais de uma vez com essa habilidade. A temperatura se altera gradualmente, aumentando em uma etapa por rodada.",
        "majorMeta":  "MédiaPróximo",
        "majorDesc":  "Funciona como a Liberação menor, exceto que você pode alterar a temperatura em um número de etapas equivalente ao seu Nível. Combate RápidoReduza o ataque e a defesa dos inimigos por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "concentrado",
                            "name":  "CONCENTRADO",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Adicione as seguintes opções ao Talento base: Liberação menor: 1, Uma rodada, Próximo - Você aumenta ou diminui rapidamente a temperatura de um alvo, dano equivalente a metade de seu Nível. Liberação maior: Instantânea, Próximo. Funciona como a liberação menor, porém causa 1cg/Nível ou 1qm/Nível."
                        },
                        {
                            "key":  "especializado",
                            "name":  "ESPECIALIZADO",
                            "priceLabel":  "-5",
                            "cost":  -5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Selecione reduzir ou aumentar. Você só pode afetar a temperatura ambiente em uma dessas direções."
                        },
                        {
                            "key":  "instant_neo",
                            "name":  "INSTANTÂNEO",
                            "priceLabel":  "+10",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Uma vez que esse Talento é ativado, a temperatura aumenta imediatamente até o máximo de etapas permitido."
                        }
                    ]
    },
    {
        "id":  "sup_virtuomancia",
        "name":  "VIRTUOMANCIA",
        "kind":  "habilidade",
        "cost":  15,
        "minorMeta":  "ComponenteInstantâneaSi mesmo",
        "minorDesc":  "Uma vez por rodada, quando estiver rolando um Teste de Informática, some metade de seu Nível ao resultado do Teste.",
        "majorMeta":  "BrevePróximo",
        "majorDesc":  "Selecione uma máquina eletrônica de complexidade máxima 500/Nível. Você adquire controle sobre ela, podendo comandá-la ou acessar informação presente nela com uma Ação Mental. Combate RápidoSe houverem máquinas perto, aumente o ataque e defesa do grupo por metade do Nível dessa habilidade.",
        "options":  [
                        {
                            "key":  "fus_o_digital",
                            "name":  "FUSÃO DIGITAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto você estiver controlando uma máquina, você pode usá-la como sua posição para efeito de Talentos que tente iniciar."
                        },
                        {
                            "key":  "mergulho_digital",
                            "name":  "MERGULHO DIGITAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Quando você utilizar a Liberação maior do Talento, seu corpo se transforma em dados e entra no objeto ao qual você se conectou. Enquanto estiver dentro de uma máquina, metade do dano causado a ela é replicado em você."
                        },
                        {
                            "key":  "salto_digital",
                            "name":  "SALTO DIGITAL",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Enquanto a Liberação Maior deste Talento estiver ativa, você pode passar de uma máquina para outra com 1 PA, desde que a nova máquina para qual você saltar ainda esteja dentro do alcance. Ao saltar, você perde o controle da máquina anterior."
                        },
                        {
                            "key":  "v_rus",
                            "name":  "VÍRUS",
                            "priceLabel":  "+5",
                            "cost":  5,
                            "mult":  1,
                            "perLevel":  false,
                            "desc":  "Essa opção só pode ser escolhida se você tiver a opção Salto Digital. Ao saltar de uma máquina para outra, você não perde o controle da máquina anterior. Você pode manter controle sobre um número máximo de máquinas equivalente ao seu Nível."
                        }
                    ]
    },
    {
        "id":  "sup_voo",
        "name":  "VOO",
        "kind":  "habilidade",
        "cost":  20,
        "minorMeta":  "Instantânea, Si mesmo, Concentrado, Componente",
        "minorDesc":  "Uma vez por rodada, durante uma ação de salto, você pode ativar essa habilidade para somar um bônus  equivalente à metade do Nível Ajustado ao resultado de um Teste de Atletismo.",
        "majorMeta":  "MédiaSi mesmo",
        "majorDesc":  "Você se torna capaz de voar. Você pode se mover livremente pelo ar e pode se manter parado, flutuando, em qualquer posição. Combate RápidoVocê ignora modificadores de terreno.",
        "options":  [
                        {
                            "key":  "asas",
                            "name":  "ASAS",
                            "priceLabel":  "+10/-1 Nível",
                            "cost":  10,
                            "mult":  1,
                            "perLevel":  true,
                            "desc":  "Sua Liberação Maior não tem mais uma duração limitada ou um consumo de PM. Você adquire um par de asas. Asas são membros não-manipuladores. Enquanto você estiver voando, você deve gastar ao menos uma ação por rodada se movendo. Caso não possa se mover, você cai. Para cada ferida que você receber em uma de suas asas,..."
                        }
                    ]
    }
];

export const UNIVERSAL_OPTIONS = [
    {
        "key":  "u_aditivo",
        "name":  "ADITIVO",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione uma opção que contenha uma Liberação Menor e uma Liberação Maior. A opção selecionada é ativada juntamente ao Talento Base, sem consumir PM ou PA adicionais."
    },
    {
        "key":  "u_alcance_alterado",
        "name":  "ALCANCE ALTERADO",
        "priceLabel":  "var",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Por +8, aumente o alcance desse Talento em uma etapa. Talentos que requerem toque passam a ter alcance próximo. Por -4, reduza o alcance desse Talento em uma etapa. Essa opção afeta todas as outras opções deste Talento."
    },
    {
        "key":  "u_aleat_rio",
        "name":  "ALEATÓRIO",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Ao ativar a Liberação Maior desse Talento, role um dado cujo número de faces seja mais próximo do seu Nível (aproxime para cima, se necessário). O Nível efetivo do Talento ativado será o valor do dado, até um limite equivalente ao seu Nível de Ativação máximo. Caso seu Nível de Ativação máximo seja 1, role 1d10. Se ..."
    },
    {
        "key":  "u_alvos_limitados",
        "name":  "ALVOS LIMITADOS",
        "priceLabel":  "-5, -1/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser selecionada para Talentos com duração diferente de instantânea e alcance diferente de si mesmo. Você só pode ter um número máximo de alvos sob efeito da Liberação Maior de seu Talento equivalente ao seu Nível. Para cada Nível adicional, reduza o número máximo de alvos em 1."
    },
    {
        "key":  "u_aposta",
        "name":  "APOSTA",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser selecionada para Talentos que possam ser ativados de mais de uma maneira (seja com formas alternativas, selecionando habilidades, etc) ou que tenham mais de uma Liberação Maior. Selecione um meio de geração aleatória, como um baralho de cartas, valores em um dado, etc, e associe os resultados ..."
    },
    {
        "key":  "u_rea_de_efeito",
        "name":  "ÁREA DE EFEITO",
        "priceLabel":  "x2",
        "cost":  0,
        "mult":  2,
        "perLevel":  false,
        "desc":  "Essa opção é válida para Talentos que exijam a seleção de um alvo e cujo alcance seja diferente de toque. A Liberação maior deste Talento é ativada como área de efeito, afetando o espaço dentro do alcance da habilidade. Todos os alvos que entrarem na área de efeito devem tentar resistir ao efeito."
    },
    {
        "key":  "u_ria",
        "name":  "ÁRIA",
        "priceLabel":  "-15",
        "cost":  -15,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Seu Talento requer uma conjuração longa para ser ativada. Inicialmente, a Liberação Maior deste Talento é contada como tendo Nível 0. Por 1 PA, você pode conjurar uma vez, aumentando o Nível do Talento em 1, até um limite equivalente ao seu Nível. Uma vez que você atinja o limite de conjuração, o Talento é ativado. ..."
    },
    {
        "key":  "u_armadilha",
        "name":  "ARMADILHA",
        "priceLabel":  "-3",
        "cost":  -3,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando usar a liberação maior do seu talento, você deve selecionar um espaço dentro do seu alcance e deixar o Talento ali. A partir de então, o Talento se mantém ativo e sua duração é contada, mas ele só irá afetar um alvo que entre no espaço selecionado. Uma vez que o Talento tenha sido ativado sobre um alvo, o esp..."
    },
    {
        "key":  "u_ativa_o_explosiva",
        "name":  "ATIVAÇÃO EXPLOSIVA",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando a Liberação maior desta habilidade for ativada, alvos em um raio equivalente ao Nível desta habilidade sofrem dano queimante equivalente a seu bônus de Essência + o Nível desta habilidade. Este efeito é considerado um ataque em área que permite defesas dos alvos no alcance."
    },
    {
        "key":  "u_aura",
        "name":  "AURA",
        "priceLabel":  "x2",
        "cost":  0,
        "mult":  2,
        "perLevel":  false,
        "desc":  "A Liberação Maior deste Talento passa a ser um efeito de Aura."
    },
    {
        "key":  "u_auto_inclus_o",
        "name":  "AUTO INCLUSÃO",
        "priceLabel":  "-6",
        "cost":  -6,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser adicionada a Talentos com alcance em Aura, Disperso ou Área. Quando a Liberação Maior deste Talento é ativada, você também é selecionado como um alvo."
    },
    {
        "key":  "u_avalanche",
        "name":  "AVALANCHE",
        "priceLabel":  "+5/Nível",
        "cost":  5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione uma das condições abaixo. Enquanto o Talento estiver ativado, a cada vez que a condição se realizar, aumente o Nível ajustado da Liberação Maior do  Talento em 1, até um aumento máximo equivalente à metade do Nível Base (arredondado para cima). Ativações distintas deste Talento contam seus Níveis separadam..."
    },
    {
        "key":  "u_concentra_o",
        "name":  "CONCENTRAÇÃO",
        "priceLabel":  "-5/Nível, Máx. -15",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser aplicada a Talentos que tenham uma duração não-instantânea. Para que a Liberação Maior deste Talento permaneça ativa, você deve gastar um número de ações por rodada equivalente ao nível dessa opção. Se em qualquer momento você deixar de consumir as ações exigidas, a Ativação é encerrada."
    },
    {
        "key":  "u_condi_o",
        "name":  "CONDIÇÃO",
        "priceLabel":  "Variável",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "A Liberação Maior de um talento modificado por essa opção só pode ser ativada quando uma certa condição se realiza. O preço dessa opção é dado de acordo com o tipo de condição escolhida. Você pode aplicar essa modificação a outras Opções que aumentem o preço do Talento base. Ao fazer isso, essa Condição reduz o preç..."
    },
    {
        "key":  "u_compara_o",
        "name":  "COMPARAÇÃO",
        "priceLabel":  "Variável",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Os efeitos deste Talento são ajustados de acordo com os Atributos do alvo. Para cada ponto em que o Atributo do alvo for maior que ou menor que determinado valor, aumente o Nível final deste Talento em 1, até um valor máximo igual ao Nível base do Talento. Preço Maior Menor 1 10 2 2 8 4 3 6 6 4 4 8 5 2 10"
    },
    {
        "key":  "u_contador",
        "name":  "CONTADOR",
        "priceLabel":  "-3/Nível",
        "cost":  -3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Uma vez que a Liberação Maior deste Talento é ativada, é preciso esperar um número de unidades de tempo antes que ele se manifeste sobre o alvo. Quando o Talento é conjurado, o contador se inicia, caindo em um no início de cada unidade de tempo subsequente. Quando o contador chega a um número equivalente ao nível de..."
    },
    {
        "key":  "u_conting_ncia",
        "name":  "CONTINGÊNCIA",
        "priceLabel":  "+5, +2/Nível",
        "cost":  5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Ao ativar um Talento contra um alvo, se a Ativação for bem-sucedida, você pode condicionar a ativação a um gatilho (como o personagem se afastar tantos metros, falar alguma palavra, sofrer dano, etc). O efeito permanece inativo por uma duração equivalente a até um número de unidades de tempo (conte unidades de tempo..."
    },
    {
        "key":  "u_coro",
        "name":  "CORO",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando você ativar a Liberação Maior de um de seus Talentos, outros personagens podem escolher consumir 5 PM e 1 PA. Ao fazer isso, você pode somar o Nível dos aliados ao seu Teste de Ativação e aumentar o Nível efetivo do Talento em 1, até um limite máximo equivalente ao seu Nível."
    },
    {
        "key":  "u_corros_o",
        "name":  "CORROSÃO",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Para ativar a liberação maior desse Talento, você deve drenar a vitalidade da natureza ao seu redor. Ao fazer isso, você causa 1vt a criaturas ao seu redor, começando por aquelas mais próximas e de Nível mais baixo. Você pode causar apenas 1vt por alvo. Se você causar um dano total menor do que o seu Nível mais o PM..."
    },
    {
        "key":  "u_corrup_o",
        "name":  "CORRUPÇÃO",
        "priceLabel":  "var",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione uma falha mental ou sobrenatural. Quando a Liberação Maior deste Talento é ativada ou a cada unidade de tempo em que ela permanecer ativa, role um Teste de Resistência Mental (DT 15). Se falhar nesse Teste, você adquire temporariamente a falha listada por um número de unidades de tempo equivalente à sua ma..."
    },
    {
        "key":  "u_crescendo",
        "name":  "CRESCENDO",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando a Liberação Maior deste Talento é ativada, o Nível inicial dela é contado como 1 para efeitos dos benefícios concedidos, mas não para a dificuldade do Teste de Ativação. A partir de então, a cada unidade de Tempo passada, aumente o Nível da Liberação Maior em 1, até o Nível máximo válido."
    },
    {
        "key":  "u_custo_aumentado",
        "name":  "CUSTO AUMENTADO",
        "priceLabel":  "-3/Nível",
        "cost":  -3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Para cada Nível dessa Opção, aumente o consumo de PM da Ativação Maior deste Talento em 1."
    },
    {
        "key":  "u_custo_reduzido",
        "name":  "CUSTO REDUZIDO",
        "priceLabel":  "+5/Nível",
        "cost":  5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Reduz o consumo de PM do Talento em 1. O preço dessa opção aumenta para +8 para reduzir o consumo de PM de um Talento de 1 para 0."
    },
    {
        "key":  "u_dan_a_de_guerra",
        "name":  "DANÇA DE GUERRA",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser selecionada para um Talento de duração diferente de instantânea. Reduza a duração da Liberação Maior deste Talento para uma unidade de tempo. Uma vez ativada, a Liberação Maior permanece fora de funcionamento até que você cause dano a um inimigo. Quando causar dano, estenda a duração deste Tal..."
    },
    {
        "key":  "u_decrescendo",
        "name":  "DECRESCENDO",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser selecionada para Talentos de duração diferente de Instantânea. A cada unidade de tempo em que a Liberação maior deste Talento permanecer ativa, reduza seu Nível em 1, até um Nível mínimo de 1."
    },
    {
        "key":  "u_degrada_o",
        "name":  "DEGRADAÇÃO",
        "priceLabel":  "-3/Nível",
        "cost":  -3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Se a Liberação Maior deste Talento for instantânea, quando você a ativar, você sofre 1d6mn por Nível dessa opção. Se ela for contínua, ao adquirir essa opção, selecione uma das opções: você sofre 1mn/Nível a cada unidade de tempo em que a Liberação maior permanecer ativa ou 1d6mn/Nível ao ativá-la"
    },
    {
        "key":  "u_disperso",
        "name":  "DISPERSO",
        "priceLabel":  "x2",
        "cost":  0,
        "mult":  2,
        "perLevel":  false,
        "desc":  "Essa opção é válida para Talentos que exijam a seleção de um alvo e cujo alcance seja diferente de toque. A Liberação Maior deste Talento é ativada como um efeito disperso, afetando todos aqueles dentro do alcance da habilidade. Você pode excluir um número de alvos equivalente a seu Nível do efeito desse Talento."
    },
    {
        "key":  "u_dividir",
        "name":  "DIVIDIR",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção é válida para Talentos que selecionem um alvo. A Liberação Maior deste Talento pode ser ativada em mais de um alvo de uma única vez. Você deve atribuir uma parcela de cada um dos atributos usados nesse Talento para cada alvo, sendo que nenhum deles pode receber uma parcela menor do que 1."
    },
    {
        "key":  "u_dura_o_reduzida",
        "name":  "DURAÇÃO REDUZIDA",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Para cada Nível dessa opção, reduza a duração deste Talento em uma etapa, até uma duração mínima de Breve."
    },
    {
        "key":  "u_empurrar",
        "name":  "EMPURRAR",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser adicionada a Talentos que causam dano. Quando um alvo sofrer dano pela Liberação Maior deste Talento, ele deve passar em um teste de Força (DT 10 + Nível desta habilidade) ou ser movido 1m por cada ponto na margem de falha. A direção do movimento deve ser definida no momento em que essa opção ..."
    },
    {
        "key":  "u_enfeiti_ar",
        "name":  "ENFEITIÇAR",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Você não pode ativar a Liberação Maior deste Talento diretamente. Ao invés disso, você cria um item que serve como proxy de seu poder. Proxies são criados separadamente da ativação, por 1 PA, e você pode manter um número de proxies ativos equivalente a seu Nível. Para que o Talento seja ativado, o proxy deve estar e..."
    },
    {
        "key":  "u_enfraquecimento",
        "name":  "ENFRAQUECIMENTO",
        "priceLabel":  "-2/Nível",
        "cost":  -2,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Enquanto a Liberação maior desse Talento estiver ativa, um dos seus bônus de Atributo é reduzido em 1 para cada Nível dessa opção."
    },
    {
        "key":  "u_estopim",
        "name":  "ESTOPIM",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione uma Condição específica dentre a lista da Opção Universal Condições ou alguma outra, sob juízo do narrador. A Liberação Maior deste Talento não pode ser ativada pela sua própria vontade. Uma vez que a Condição selecionada se realize, o Talento é ativado automaticamente, desde que haja PM suficiente para is..."
    },
    {
        "key":  "u_feedback_negativo",
        "name":  "FEEDBACK NEGATIVO",
        "priceLabel":  "-2/Nível",
        "cost":  -2,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione um Estado alterado. Ao ativar a Liberação maior desse Talento, você recebe um Nível desse Estado alterado para cada Nível dessa opção. Você não pode selecionar um Estado Alterado ao qual seja imune. Níveis de estados alterados adicionados por esse efeito permanecem enquanto o Talento estiver ativo e por um..."
    },
    {
        "key":  "u_forma_o",
        "name":  "FORMAÇÃO",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando você ativar a Liberação Maior deste Talento, selecione um número qualquer de aliados que também tenham este Talento dentro de um alcance próximo uns dos outros (o alcance é contado pela Essência mais baixa entre os aliados selecionados). Cada pessoa escolhida se torna um Membro da Formação. O Talento então é ..."
    },
    {
        "key":  "u_f_sico",
        "name":  "FÍSICO",
        "priceLabel":  "Variável",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione uma parte do corpo de seu corpo. Esse Talento está ligado a essa parte do corpo. Caso ela seja inutilizada, nenhuma das Liberações desse Talento poderá ser ativada. Ademais, para cada ferida presente na parte do corpo selecionada, reduza o Nível máximo deste Talento em 1, até um mínimo de 0. Talentos modif..."
    },
    {
        "key":  "u_gatilho",
        "name":  "GATILHO",
        "priceLabel":  "Variável/Nível",
        "cost":  0,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Uma vez ativada, a Liberação maior deste Talento não se realiza automaticamente, mas permanece dormente sobre o alvo por uma determinada duração, se realizando apenas no momento em que uma certa condição é cumprida. Para talentos de efeito contínuo, o efeito só permanece ativo enquanto a condição estiver sendo cumpr..."
    },
    {
        "key":  "u_grada_o",
        "name":  "GRADAÇÃO",
        "priceLabel":  "0",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Reduza o consumo de PM da Liberação Maior deste Talento a 1. No início de cada unidade de tempo subsequente, você deve consumir 1 PM. Se deixar de consumir esse PM, a habilidade é encerrada. Essa opção não pode ser selecionada para habilidades que tenham uma duração Instantânea."
    },
    {
        "key":  "u_impreciso",
        "name":  "IMPRECISO",
        "priceLabel":  "-1/Nível",
        "cost":  -1,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser aplicada a Talentos que tenham um Teste de Ativação ou que afetem ataques. Para cada Nível dessa opção, você recebe uma Penalidade de -1 no seu Teste de Ativação ou nos Testes de Acerto de ataques afetados por este Talento."
    },
    {
        "key":  "u_incontrol_vel",
        "name":  "INCONTROLÁVEL",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser dada a Talentos de duração diferente de instantânea e cujos efeitos atinjam a própria personagem. Esse Talento é tratado como uma Propriedade ativa continuamente e cujos efeitos não podem ser intencionalmente desativados por você."
    },
    {
        "key":  "u_intoc_vel",
        "name":  "INTOCÁVEL",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Os efeitos da Liberação maior deste Talento são encerrados caso você sofra dano por um ataque."
    },
    {
        "key":  "u_la_o_simp_tico",
        "name":  "LAÇO SIMPÁTICO",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser adicionada a habilidades com alcance diferente de Si mesmo ou toque. Para que a Liberação Maior deste Talento possa ser ativada, você deve estar em contato físico com uma parte do corpo do alvo ou com um objeto que o alvo considere importante para ele mesmo."
    },
    {
        "key":  "u_lento",
        "name":  "LENTO",
        "priceLabel":  "-3/Nível, Max. -9",
        "cost":  -3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Para cada Nível dessa opção, aumente em um o número de PA necessários para ativar a Liberação Maior deste Talento."
    },
    {
        "key":  "u_liga_o",
        "name":  "LIGAÇÃO",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione dois Talentos Sobrenaturais que possam ser ativados. Quando um dos Talentos selecionados tiver sua Liberação Maior liberada, o outro também terá sua Liberação Maior ativada. O consumo de PM é aplicado normalmente para os dois Talentos e as ações necessárias para ativação são a soma das ações necessárias pa..."
    },
    {
        "key":  "u_limite",
        "name":  "LIMITE",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser selecionada para Talentos com duração diferente de Instantânea. Uma vez que a Liberação maior desse Talento tenha sido ativada, qualquer efeito que o Talento tenha só pode ser utilizado um número de vezes equivalente a seu Nível +2. Por exemplo, se aplicado a Impulso Mágico, essa opção só perm..."
    },
    {
        "key":  "u_manuten_o",
        "name":  "MANUTENÇÃO",
        "priceLabel":  "-1/Nível",
        "cost":  -1,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Seu Talento é dependente de um ritual que deve ser realizado de tempos em tempos, sem o qual ambas as Liberações dele deixam de funcionar. Descreva um ritual razoavelmente complexo (como se banhar em sangue, consumir um tipo raro de alimento, sacrificar uma virgem para uma entidade, etc.). Para cada Nível dessa opçã..."
    },
    {
        "key":  "u_marca",
        "name":  "MARCA",
        "priceLabel":  "Variável",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione uma Condição dentre a lista abaixo. Quando realizar essa condição, você recebe uma Marca, podendo ter um número máximo de Marcas equivalente ao seu Nível. Quando ativar a Liberação Maior do Talento, você deve consumir um número de Marcas equivalente a, no máximo, seu Nível. O Talento ativado tem como seu N..."
    },
    {
        "key":  "u_menor",
        "name":  "MENOR",
        "priceLabel":  "/2",
        "cost":  2,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Você não tem acesso à Liberação Maior deste Talento, apenas à Liberação Menor."
    },
    {
        "key":  "u_mira",
        "name":  "MIRA",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Para ativar este Talento, você deve primeiro estabelecer um número de alvos que pretende atingir, sendo esse número igual ou menor ao Nível Base do Talento. Para tanto, o inimigo deve estar no alcance deste Talento. A partir de então, você pode consumir 1 PA e rolar um Teste Prolongado de Ativação para aproximar uma..."
    },
    {
        "key":  "u_multialvos",
        "name":  "MULTIALVOS",
        "priceLabel":  "+10, +2/Nível",
        "cost":  10,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser ativada para Talentos cujo alcance seja diferente de si mesmo. Quando ativar a Liberação maior deste Talento, você pode afetar um número adicional de alvos equivalente ao seu Nível, desde que todos estejam no alcance do Talento. Para cada Nível adicional dessa opção, aumente o número de alvos ..."
    },
    {
        "key":  "u_natural",
        "name":  "NATURAL",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser comprada para Talentos que tenham custo de PM de 0. Você usa seu bônus de Resistência no lugar de seu bônus de Essência para efeitos da duração deste Talento. Você não precisa rolar Testes de Ativação para esse Talento, rolando, no lugar disso, Testes de acerto com desarmado + Agilidade."
    },
    {
        "key":  "u_pane",
        "name":  "PANE",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Uma vez que a Liberação maior de um Talento modificado por essa opção é ativada, você não poderá consumir PM enquanto a Liberação permanecer ativa nem por um número de unidades de tempo após isso, sendo o número de unidades de tempo equivalente ao Nível dessa opção vezes o Nível da Ativação."
    },
    {
        "key":  "u_perceptual",
        "name":  "PERCEPTUAL",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione um de seus sentidos. Os efeitos da Liberação Maior deste Talento só se mantêm ativos enquanto você puder perceber o alvo com o sentido selecionado. Se você deixar de perceber o alvo, a duração segue contando, mas os efeitos são desativados até que você possa voltar a observar o alvo."
    },
    {
        "key":  "u_performance",
        "name":  "PERFORMANCE",
        "priceLabel":  "-1/Nível",
        "cost":  -1,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione uma Perícia entre Artes Performáticas, Profissão ou Política e um Atributo entre Inteligência, Carisma e Agilidade. No começo de cada unidade de tempo em que a Liberação maior deste Talento permanecer ativa, você deve passar em um Teste dessa Perícia (DT 10+1 para cada Nível extra dessa opção) ou o Talento..."
    },
    {
        "key":  "u_poder_extra",
        "name":  "PODER EXTRA",
        "priceLabel":  "+3/Nível",
        "cost":  3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione um Atributo Básico ou derivado. Para efeito desse Talento, esse Atributo é contado como sendo 2 pontos maior do que seu valor real. Esse aumento se aplica sobre o valor base do Atributo selecionado."
    },
    {
        "key":  "u_poder_superior",
        "name":  "PODER SUPERIOR",
        "priceLabel":  "+3/Nível",
        "cost":  3,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Para cada Nível dessa opção, aumente o Nível ajustado deste Talento em 1."
    },
    {
        "key":  "u_proje_o",
        "name":  "PROJEÇÃO",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser adicionada a Talentos que sejam de área de efeito ou dispersos. Você pode mudar o ponto central do efeito da Liberação Maior deste Talento para qualquer ponto dentro do alcance, porém o alcance da área de efeito a partir do novo ponto é reduzido em uma etapa. Se esse efeito reduzir o alcance a..."
    },
    {
        "key":  "u_prolongado",
        "name":  "PROLONGADO",
        "priceLabel":  "+15/Nível",
        "cost":  15,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Para cada Nível desta opção, aumente a duração da Liberação maior deste Talento em uma etapa. Efeitos de duração longa ou instantânea não podem ser modificados por essa opção."
    },
    {
        "key":  "u_reativo",
        "name":  "REATIVO",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Se a Liberação maior deste Talento puder ser ativada por 1 PA ou menos, você pode escolher ativá-la como uma ação componente durante uma defesa ativa."
    },
    {
        "key":  "u_resistido",
        "name":  "RESISTIDO",
        "priceLabel":  "-5/Nível, Max. -15",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Selecione um Atributo. Quando um alvo é afetado por este Talento e a cada unidade de tempo em que ele estiver afetado, o alvo pode realizar um Teste desse Atributo (DT 15 + Nível ajustado). Se o alvo passar no Teste, o Talento é encerrado. Para cada Nível, reduza a Dificuldade do Teste em 5."
    },
    {
        "key":  "u_ritual",
        "name":  "RITUAL",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Antes de ativar a Liberação maior deste Talento, você deve criar um Altar. O altar criado é uma construção física que não pode ser movida ou alterada. Construir um altar requer um Teste Prolongado de [HUM + Int], [OCU + Int] ou [MAG + Int] (DT 20/Nível da ativação) do Talento. O ritmo do Teste está listado na tabela..."
    },
    {
        "key":  "u_sacrif_cio",
        "name":  "SACRIFÍCIO",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Se a Liberação maior deste Talento for instantânea, você sofre 1d6vt/Nível ao ativá-la. Se for contínua, escolha uma das seguintes opções: você sofre 1vt/Nível a cada unidade de tempo em que a Liberação maior permanecer ativa ou 1d6vt/Nível ao ativá-la. Esse dano ignora qualquer tipo de redução."
    },
    {
        "key":  "u_selo",
        "name":  "SELO",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser selecionada caso você tenha mais de um Talento sobrenatural. Selecione um de seus outros Talentos sobrenaturais: você não pode usar nenhuma das ativações do Talento selecionado enquanto este Talento estiver ativo. Se o Talento selecionado estiver ativo quando o Talento modificado por essa opçã..."
    },
    {
        "key":  "u_sensorial",
        "name":  "SENSORIAL",
        "priceLabel":  "-10",
        "cost":  -10,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione um sentido entre audição, visão, olfato ou tato. Seu Talento requer que o alvo seja capaz de percebê-lo por esse sentido para que o efeito seja ativado sobre ele.  Alvos que não tenham esse sentido ou que o tenham interrompido são imunes aos efeitos de seu ataque."
    },
    {
        "key":  "u_sinal",
        "name":  "SINAL",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Sua habilidade tem sinais sensoriais claros. Enquanto ela estiver ativada, qualquer pessoa que possa te perceber ou perceber um alvo afetado vê os sinais de sua habilidade e pode, com isso, identificar seus efeitos, a duração restante dela e o Nível Efetivo da Ativação."
    },
    {
        "key":  "u_som_tico",
        "name":  "SOMÁTICO",
        "priceLabel":  "variável",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando conjurar esse Talento, você deve ter um número de membros livres dependente do Nível dessa opção. Como parte da conjuração, todos os membros selecionados devem ser movidos de um modo específico. Se você não for capaz de realizar esses movimentos, o Talento não poderá ser ativado. Uma mão e um braço (-3) Duas ..."
    },
    {
        "key":  "u_talento_composto",
        "name":  "TALENTO COMPOSTO",
        "priceLabel":  "+0",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione dois Talentos sobrenaturais. Esses dois Talentos passam a ser considerados um único Talento. Quando a Liberação maior de um Talento for ativada, a do outro também é. O consumo de PA dos dois Talentos é um só, sendo o maior entre os dois, e o consumo de PM dos dois Talentos é somado. Você realiza apenas um ..."
    },
    {
        "key":  "u_torre",
        "name":  "TORRE",
        "priceLabel":  "+10, +3 Nível",
        "cost":  10,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Essa opção só pode ser selecionada para Talentos com uma duração diferente de Instantânea e um alcance diferente de si mesmo. Ao conjurar a Liberação maior deste Talento, selecione um espaço dentro do alcance. Esse espaço se torna uma Torre. A partir de então, a torre passa a projetar seus efeitos como uma aura de 1..."
    },
    {
        "key":  "u_totem",
        "name":  "TOTEM",
        "priceLabel":  "-5",
        "cost":  -5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Quando a Liberação Maior deste Talento é ativada, ela cria um objeto no alvo ou no ponto central onde o Talento é ativado. Esse objeto permanece no alvo enquanto a habilidade estiver ativa e não pode ser removido, porém pode ser destruído. O objeto tem 5 PV por Nível da habilidade, Tamanho -2 e pode ser atacado com ..."
    },
    {
        "key":  "u_transfer_ncia",
        "name":  "TRANSFERÊNCIA",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Essa opção só pode ser aplicada a Talentos cujo alcance seja Si mesmo. O alcance da Liberação Maior deste Talento se torna Toque."
    },
    {
        "key":  "u_transmissor",
        "name":  "TRANSMISSOR",
        "priceLabel":  "+5",
        "cost":  5,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Selecione um Talento, que se torna o Transmissor. Um Talento modificado por essa Opção não pode ter sua Liberação Maior ativada por conta própria, sendo, porém, ativado automaticamente quando a Liberação maior do Transmissor afeta um alvo. O alcance do Talento modificado é ignorado e o consumo de PA do Talento modif..."
    },
    {
        "key":  "u_variante",
        "name":  "VARIANTE",
        "priceLabel":  "+0",
        "cost":  0,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Ao selecionar essa Opção, você não recebe as Liberações Menor e Maior do Talento base. Ao invés disso, você deve selecionar uma Opção que adicione uma Liberação Menor e uma Liberação Maior ao Talento base. Essa opção é recebida gratuitamente."
    },
    {
        "key":  "u_verbal",
        "name":  "VERBAL",
        "priceLabel":  "-3",
        "cost":  -3,
        "mult":  1,
        "perLevel":  false,
        "desc":  "Você deve pronunciar palavras mágicas para ativar seu Talento. Essas palavras devem ser faladas em voz alta, de modo que qualquer pessoa possa ouvir. Se você não puder falar, você não pode usar o Talento. Aplique penalidades em Testes de Fala à Ativação deste Talento."
    },
    {
        "key":  "u_voto",
        "name":  "VOTO",
        "priceLabel":  "-5/Nível",
        "cost":  -5,
        "mult":  1,
        "perLevel":  true,
        "desc":  "Quando a Liberação maior deste Talento é ativada, seus efeitos não irão começar imediatamente. Ao invés disso, você deve cumprir um Desafio até o fim desta unidade de tempo. Se o desafio for cumprido, os efeitos do Talento são ativados. Caso contrário, o Talento é imediatamente encerrado e seus efeitos quebram. Se o..."
    }
];
