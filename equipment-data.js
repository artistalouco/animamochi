// equipment-data.js — Catálogo estático extraído de Equipamentos.docx (Anomalia).
// Contém todas as tabelas: Raridade, Armas Brancas, Arquearia, Escudos, Armas de Fogo,
// Armaduras, Modificações, Outros Equipamentos, Materiais, Drones, Veículos,
// Feitiços (Itens Enfeitiçados), Condições de Ativação e helpers de cálculo.

export const RARITY_MULTIPLIERS = [
  { key: "abundante", label: "Abundante (×2)", mult: 2 },
  { key: "muito_comum", label: "Muito comum (×5)", mult: 5 },
  { key: "comum", label: "Comum (×10)", mult: 10 },
  { key: "incomum", label: "Incomum (×15)", mult: 15 },
  { key: "raro", label: "Raro (×30)", mult: 30 },
  { key: "muito_raro", label: "Muito raro (×50)", mult: 50 },
  { key: "ultra_raro", label: "Ultra raro (×100)", mult: 100 }
];

export const WEAPON_SPECIAL_ACTIONS = {
  "Agarrar": "Pode iniciar agarramento contra arma, parte do corpo ou objeto no alcance (testes com Armas Brancas).",
  "Bumerangue": "Ao lançar e errar, retorna à mão do usuário.",
  "Choque": "Alvo faz Teste de Resistência (DT 10+Dano) ou fica Atordoado +1 (+1 por ponto na margem de falha) por 1 rodada.",
  "Derrubar": "Alvo atingido perde 1 Dado de Combate.",
  "Golpe Fatal": "Aumenta o dano da arma em +5.",
  "Ataque Mortal": "Aumenta o dano da arma em +5 (Golpe Fatal).",
  "Lançar": "Quando lançada, causa seu dano normal em vez de dano por peso.",
  "Nocaute": "Alvo faz Teste de Resistência (DT 10+Dano) ou fica Atordoado +1 por 1 rodada (+1 rodada a cada 5 na falha).",
  "Penetrar": "Ignora metade da Redução de Dano física do alvo.",
  "Riposte": "Durante um contra-ataque, aumenta o dano em +10.",
  "Rush": "Se acertar, pode gastar +1 DC para novo ataque com -2 no acerto, repetindo enquanto acertar.",
  "Sangrar": "Alvo faz Teste de Resistência (DT 10+dano sofrido) ou fica Sangrando +1 por rodadas igual à margem de falha (mín. 1).",
  "Surpresa": "O alvo é considerado flanqueado durante este ataque.",
  "Sweep": "Se errar o alvo, pode tentar atingir outro alvo dentro do alcance com o mesmo ataque.",
  "Tiro Certeiro": "Ignora metade da armadura natural do alvo."
};

export const ARMOR_LOCATIONS = [
  { key: "head", label: "Cabeça" },
  { key: "body", label: "Tronco" },
  { key: "armLeft", label: "Braço Esq." },
  { key: "armRight", label: "Braço Dir." },
  { key: "legLeft", label: "Perna Esq." },
  { key: "legRight", label: "Perna Dir." },
  { key: "shield", label: "Escudo" }
];

export const MELEE_WEAPONS = [
  // Bastões
  { id: "bastao", cat: "weapon", group: "Bastões", name: "Bastão", dmg: "3ct", range: "1", req: 3, size: -2, weight: 2, rd: 5, comp: 15, specials: ["Derrubar"], vfx: "slam" },
  { id: "bastao_choque", cat: "weapon", group: "Bastões", name: "Bastão de choque", dmg: "3ct", range: "1", req: 3, size: -2, weight: 1, rd: 10, comp: 120, specials: ["Choque"], notes: "Até 50 choques antes de recarregar.", vfx: "electric" },
  { id: "bumerangue", cat: "weapon", group: "Bastões", name: "Bumerangue", dmg: "2ct", range: "P", req: 0, size: -2, weight: 0.5, rd: 5, comp: 50, specials: ["Bumerangue"], vfx: "wind" },
  { id: "cassetete", cat: "weapon", group: "Bastões", name: "Cassetete", dmg: "3ct", range: "1", req: 2, size: -2, weight: 0.5, rd: 10, comp: 5, specials: [], vfx: "slam" },
  { id: "tessen", cat: "weapon", group: "Bastões", name: "Tessen", dmg: "3ct", range: "1", req: 0, size: -2, weight: 0.5, rd: 10, comp: 60, specials: ["Riposte", "Surpresa"], notes: "Aberto conta como escudo médio.", vfx: "slash" },
  { id: "tonfa", cat: "weapon", group: "Bastões", name: "Tonfa", dmg: "5ct", range: "1", req: 2, size: -2, weight: 0.5, rd: 10, comp: 15, specials: ["Rush", "Surpresa"], vfx: "slam" },
  // Correntes
  { id: "bastao_3_secoes", cat: "weapon", group: "Correntes", name: "Bastão de três seções", dmg: "4ct", range: "1/2", req: 6, size: -1, weight: 2, rd: 10, comp: 80, specials: ["Surpresa", "Sweep"], vfx: "slam" },
  { id: "chicote", cat: "weapon", group: "Correntes", name: "Chicote", dmg: "2ct", range: "1/2", req: 0, size: -2, weight: 0.5, rd: 5, comp: 30, specials: ["Agarrar"], notes: "Modelos com ganchos dão +2 em desarme/agarrar.", vfx: "slash" },
  { id: "kusarigama", cat: "weapon", group: "Correntes", name: "Kusarigama", dmg: "4cr", range: "1/2", req: 0, size: -2, weight: 1, rd: 10, comp: 50, specials: ["Agarrar", "Sangrar"], vfx: "slash" },
  { id: "mangual", cat: "weapon", group: "Correntes", name: "Mangual", dmg: "6ct", range: "1", req: 6, size: -2, weight: 1, rd: 10, comp: 40, specials: ["Golpe Fatal", "Surpresa"], vfx: "slam" },
  { id: "nunchaku", cat: "weapon", group: "Correntes", name: "Nunchaku", dmg: "4ct", range: "P/1", req: 0, size: -2, weight: 1, rd: 5, comp: 30, specials: ["Rush", "Surpresa"], notes: "+2 em finta; conta +1 tamanho ao manter agarramento.", vfx: "slam" },
  // Hastes
  { id: "alabarda", cat: "weapon", group: "Hastes", name: "Alabarda", dmg: "8cr", range: "2", req: 7, size: 0, weight: 5, rd: 10, comp: 80, specials: ["Penetrar", "Sweep"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "slash" },
  { id: "bastao_combate", cat: "weapon", group: "Hastes", name: "Bastão de combate", dmg: "5ct", range: "2", req: 0, size: -2, weight: 2, rd: 10, comp: 10, specials: ["Derrubar", "Sweep"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "slam" },
  { id: "foice", cat: "weapon", group: "Hastes", name: "Foice", dmg: "5cr", range: "2", req: 6, size: 0, weight: 2, rd: 10, comp: 40, specials: ["Sangrar", "Sweep"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "slash" },
  { id: "lanca", cat: "weapon", group: "Hastes", name: "Lança", dmg: "6pf", range: "2", req: 6, size: 1, weight: 1.5, rd: 10, comp: 20, specials: ["Lançar", "Penetrar"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "perf" },
  { id: "machado_guerra", cat: "weapon", group: "Hastes", name: "Machado de guerra", dmg: "10cr/5ct", range: "2", req: 7, size: 0, weight: 4, rd: 10, comp: 80, specials: ["Golpe Fatal", "Sweep"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "slash" },
  { id: "martelo_guerra", cat: "weapon", group: "Hastes", name: "Martelo de guerra", dmg: "10ct", range: "2", req: 8, size: 0, weight: 6, rd: 10, comp: 60, specials: ["Derrubar", "Sweep"], notes: "Haste: +3 bloqueio 2 mãos; -3 acerto 1 mão.", vfx: "slam" },
  // Lâminas
  { id: "adaga", cat: "weapon", group: "Lâminas", name: "Adaga", dmg: "3cr/3pf", range: "P", req: 0, size: -3, weight: 0.2, rd: 10, comp: 40, specials: ["Lançar", "Penetrar"], vfx: "perf" },
  { id: "espada_curta", cat: "weapon", group: "Lâminas", name: "Espada curta", dmg: "5cr/3pf", range: "1", req: 0, size: -2, weight: 0.5, rd: 10, comp: 60, specials: ["Penetrar", "Surpresa"], vfx: "slash" },
  { id: "espada_longa", cat: "weapon", group: "Lâminas", name: "Espada longa", dmg: "8cr/4pf", range: "1", req: 6, size: -1, weight: 1, rd: 10, comp: 100, specials: ["Penetrar", "Golpe Fatal"], vfx: "slash" },
  { id: "florete", cat: "weapon", group: "Lâminas", name: "Florete", dmg: "6pf/4cr", range: "1", req: 0, size: -1, weight: 0.5, rd: 10, comp: 100, specials: ["Riposte", "Sangrar"], vfx: "perf" },
  { id: "katana", cat: "weapon", group: "Lâminas", name: "Katana", dmg: "8cr/4pf", range: "1", req: 6, size: -1, weight: 1, rd: 10, comp: 120, specials: ["Golpe Fatal", "Riposte"], vfx: "slash" },
  { id: "montante", cat: "weapon", group: "Lâminas", name: "Montante", dmg: "10cr/6pf", range: "2", req: 8, size: 0, weight: 3, rd: 10, comp: 120, specials: ["Golpe Fatal", "Sweep"], vfx: "slash" },
  { id: "serra_eletrica", cat: "weapon", group: "Lâminas", name: "Serra elétrica", dmg: "5ct", range: "1", req: 0, size: -2, weight: 3, rd: 10, comp: 250, specials: ["Sangrar"], notes: "Penetração 3 contra armaduras duras. 1L gasolina = 10 min.", vfx: "slash" },
  // Martelos
  { id: "clava", cat: "weapon", group: "Martelos", name: "Clava", dmg: "4ct", range: "1", req: 4, size: -2, weight: 1, rd: 10, comp: 15, specials: ["Derrubar"], vfx: "slam" },
  { id: "machado", cat: "weapon", group: "Martelos", name: "Machado", dmg: "6cr/4ct", range: "1", req: 4, size: -2, weight: 0.5, rd: 10, comp: 40, specials: ["Golpe Fatal"], vfx: "slash" },
  { id: "martelo", cat: "weapon", group: "Martelos", name: "Martelo", dmg: "6ct", range: "1", req: 4, size: -2, weight: 0.5, rd: 10, comp: 30, specials: ["Derrubar"], vfx: "slam" },
  { id: "tomahawk", cat: "weapon", group: "Martelos", name: "Tomahawk", dmg: "4ct", range: "1", req: 0, size: -2, weight: 0.3, rd: 10, comp: 50, specials: ["Lançar"], vfx: "slash" },
  // Manoplas
  { id: "soco_ingles", cat: "weapon", group: "Manoplas", name: "Soco inglês", dmg: "3ct", range: "P", req: 0, size: -3, weight: 0.2, rd: 10, comp: 30, specials: [], vfx: "slam" },
  { id: "bagh_nakh", cat: "weapon", group: "Manoplas", name: "Bagh Nakh", dmg: "3cr", range: "P", req: 0, size: -3, weight: 0.2, rd: 10, comp: 35, specials: ["Sangrar", "Nocaute"], notes: "Impede fechar a mão enquanto equipado.", vfx: "slash" },
  { id: "luva_pesada", cat: "weapon", group: "Manoplas", name: "Luva pesada", dmg: "5ct", range: "P", req: 0, size: -3, weight: 0.5, rd: 10, comp: 15, specials: [], vfx: "slam" },
  { id: "manopla", cat: "weapon", group: "Manoplas", name: "Manopla", dmg: "6ct", range: "P", req: 0, size: -3, weight: 1, rd: 10, comp: 60, specials: ["Derrubar", "Nocaute"], vfx: "slam" }
];

export const ARCHERY_WEAPONS = [
  { id: "arco_curto", cat: "weapon", group: "Arquearia", name: "Arco curto", dmg: "4pf", range: "Longo", pre: 3, req: 4, size: -1, weight: 0.3, rd: 10, comp: 15, ammoMax: 1, td: 1, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "arco_longo", cat: "weapon", group: "Arquearia", name: "Arco longo", dmg: "6pf", range: "Longo", pre: 4, req: 6, size: 0, weight: 1, rd: 10, comp: 45, ammoMax: 1, td: 1, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "arco_composto", cat: "weapon", group: "Arquearia", name: "Arco composto", dmg: "8pf", range: "Longo", pre: 5, req: 6, size: -1, weight: 0.5, rd: 10, comp: 90, ammoMax: 1, td: 1, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "estilingue", cat: "weapon", group: "Arquearia", name: "Estilingue", dmg: "2ct", range: "Longo", pre: 1, req: 0, size: -3, weight: 0.2, rd: 8, comp: 5, ammoMax: 1, td: 1, specials: [], vfx: "shot" }
];

export const ARROW_TYPES = [
  { id: "flecha_padrao", cat: "other", group: "Munição", name: "Flecha Padrão", weight: 0.05, rd: 20, comp: 1, notes: "Dano padrão da arma." },
  { id: "flecha_larga", cat: "other", group: "Munição", name: "Flecha Larga", weight: 0.06, rd: 20, comp: 2, notes: "+1 de dano." },
  { id: "flecha_fina", cat: "other", group: "Munição", name: "Flecha Fina", weight: 0.04, rd: 15, comp: 2, notes: "Ponta estreita." },
  { id: "flecha_esferica", cat: "other", group: "Munição", name: "Flecha Esférica", weight: 0.06, rd: 30, comp: 1, notes: "-1 dano (contundente)." }
];

export const SHIELDS = [
  { id: "broquel", cat: "armor", group: "Escudos", location: "shield", name: "Broquel", rd: 10, bloq: 2, pen: -1, dmg: "1ct", req: 0, temp: 0, weight: 1, comp: 40, notes: "Bloq +2 · Pen -1 · Pode usar com arma na mesma mão." },
  { id: "escudo_medio", cat: "armor", group: "Escudos", location: "shield", name: "Escudo Médio", rd: 20, bloq: 3, pen: -2, dmg: "1ct", req: 0, temp: 0, weight: 2, comp: 50, notes: "Bloq +3 · Pen -2." },
  { id: "escudo_grande", cat: "armor", group: "Escudos", location: "shield", name: "Escudo Grande", rd: 20, bloq: 4, pen: -3, dmg: "2ct", req: 4, temp: 0, weight: 5, comp: 50, notes: "Bloq +4 · Pen -3." },
  { id: "escudo_torre", cat: "armor", group: "Escudos", location: "shield", name: "Escudo Torre", rd: 20, bloq: 5, pen: -4, dmg: "2ct", req: 6, temp: 0, weight: 10, comp: 50, notes: "Bloq +5 · Pen -4 · Cobertura parcial móvel / total parado." }
];

export const FIREARMS = [
  { id: "arbalete", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Arbalete", ammoMax: 1, td: 1, dmg: "10", pre: 1, req: 4, size: -1, weight: 2, def: 20, rd: 12, comp: 70, specials: ["Tiro Certeiro"], notes: "2 ações para disparar; arpão RD 10.", vfx: "shot" },
  { id: "besta_mao", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Besta de mão", ammoMax: 1, td: 1, dmg: "5", pre: 1, req: 0, size: -3, weight: 0.5, def: 32, rd: 10, comp: 80, specials: ["Tiro Certeiro"], notes: "Recarga: ação complexa + Força DT 10.", vfx: "shot" },
  { id: "besta", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Besta", ammoMax: 1, td: 1, dmg: "10", pre: 2, req: 6, size: -1, weight: 3, def: 32, rd: 12, comp: 90, specials: ["Tiro Certeiro"], notes: "Recarga: 1 ação + Força DT 15.", vfx: "shot" },
  { id: "revolver_pimenteiro", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Revólver Pimenteiro", ammoMax: 3, td: 1, dmg: "10", pre: 1, req: 0, size: -3, weight: 0.5, def: 32, rd: 10, comp: 110, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "revolver_pequeno", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Revólver Pequeno", ammoMax: 6, td: 1, dmg: "10", pre: 3, req: 0, size: -3, weight: 1, def: 38, rd: 12, comp: 200, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "revolver_grande", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Revólver Grande", ammoMax: 6, td: 1, dmg: "15", pre: 3, req: 6, size: -2, weight: 2, def: 36, rd: 14, comp: 250, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "pistola_pequena", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Pistola Pequena", ammoMax: 15, td: 3, dmg: "10", pre: 2, req: 0, size: -3, weight: 1, def: 42, rd: 12, comp: 400, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "pistola_grande", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Pistola Grande", ammoMax: 10, td: 3, dmg: "15", pre: 2, req: 6, size: -2, weight: 1.5, def: 38, rd: 14, comp: 450, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "smg_p", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Submetralhadora (P)", ammoMax: 30, td: 15, dmg: "10", pre: 2, req: 4, size: -3, weight: 2.5, def: 42, rd: 15, comp: 700, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "smg_g", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Submetralhadora (G)", ammoMax: 20, td: 10, dmg: "15", pre: 2, req: 6, size: -2, weight: 3, def: 38, rd: 16, comp: 850, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "arcabuz", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Arcabuz", ammoMax: 1, td: 1, dmg: "10", pre: 3, req: 2, size: -1, weight: 4, def: 32, rd: 12, comp: 60, specials: ["Tiro Certeiro"], notes: "Recarga: 3 ações.", vfx: "shot" },
  { id: "mosquete", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Mosquete", ammoMax: 1, td: 1, dmg: "15", pre: 4, req: 2, size: -1, weight: 4.5, def: 32, rd: 12, comp: 70, specials: ["Tiro Certeiro"], notes: "Recarga longa.", vfx: "shot" },
  { id: "espingarda_rep", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Espingarda Repetidora", ammoMax: 5, td: 1, dmg: "15", pre: 4, req: 4, size: -1, weight: 4.5, def: 40, rd: 15, comp: 300, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "fuzil", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Fuzil", ammoMax: 31, td: 15, dmg: "20", pre: 5, req: 6, size: -1, weight: 3, def: 46, rd: 18, comp: 1200, specials: ["Tiro Certeiro"], vfx: "shot" },
  { id: "espingarda_combate", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Espingarda de Combate", ammoMax: 6, td: 3, dmg: "25", pre: 2, req: 6, size: -1, weight: 4, def: 36, rd: 16, comp: 800, specials: ["Tiro Certeiro"], notes: "RD do alvo conta em dobro contra dispersão.", vfx: "shot" },
  { id: "rifle_antipessoal", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Rifle Antipessoal", ammoMax: 11, td: 1, dmg: "30", pre: 10, req: 8, size: -1, weight: 7, def: 48, rd: 18, comp: 2000, specials: ["Tiro Certeiro"], notes: "Consome 2 PA para disparar.", vfx: "shot" },
  { id: "rifle_antimaterial", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Rifle Antimaterial", ammoMax: 6, td: 1, dmg: "40", pre: 10, req: 12, size: 0, weight: 15, def: 48, rd: 22, comp: 4000, specials: ["Tiro Certeiro"], notes: "Consome 2 PA para disparar.", vfx: "shot" },
  { id: "lanca_foguetes", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Lança-foguetes", ammoMax: 1, td: 1, dmg: "20ct+10qm", pre: 3, req: 8, size: 0, weight: 8, def: 30, rd: 20, comp: 1000, specials: ["Tiro Certeiro"], notes: "Área 3m raio. Consome 2 PA.", vfx: "bomb", range: "3" },
  { id: "lanca_granadas", cat: "weapon", group: "Armas de Fogo / Bestas", name: "Lança-granadas", ammoMax: 6, td: 1, dmg: "granada", pre: 3, req: 4, size: -1, weight: 3, def: 25, rd: 15, comp: 250, specials: ["Tiro Certeiro"], vfx: "bomb" }
];

export const ARMOR_TYPES = [
  { id: "arm_malha", cat: "armor", group: "Armaduras", location: "body", name: "Malha", rd: 1, req: 0.5, equi: 0, temp: 1, weight: 2, comp: 150, notes: "Por parte do corpo. Temp +1." },
  { id: "arm_lamelar", cat: "armor", group: "Armaduras", location: "body", name: "Lamelar", rd: 3, req: 1, equi: 1, temp: 1, weight: 3.5, comp: 300, notes: "Por parte do corpo. Equi +1 · Temp +1." },
  { id: "arm_placa", cat: "armor", group: "Armaduras", location: "body", name: "Placa", rd: 5, req: 2, equi: 2, temp: 2, weight: 6, comp: 600, notes: "Por parte do corpo. Equi +2 · Temp +2." }
];

export const MODIFICATIONS = [
  { key: "", label: "Nenhuma" },
  { key: "dano_adic", label: "Dano adicional (+1 tipo)" },
  { key: "leve", label: "Leve (Req -1, Dano/RD -1)" },
  { key: "longa", label: "Longa (Corrente: Alc +1, Req +1)" },
  { key: "pesada", label: "Pesada (Dano/RD +2, Req +1)" },
  { key: "penetrante", label: "Penetrante (Ignora 3 RD nat.)" },
  { key: "precisa", label: "Precisa (Pre +2, Dano -5)" }
];

export const MATERIALS = [
  { key: "", label: "Padrão", compMult: 1, rdPerCm: 0, notes: "" },
  { key: "terra", label: "Terra", compMult: 1, rdPerCm: 5, compPerKg: 1, notes: "RD/cm³ 5" },
  { key: "madeira", label: "Madeira", compMult: 1, rdPerCm: 10, compPerKg: 2, notes: "RD/cm³ 10" },
  { key: "pedra", label: "Pedra", compMult: 1, rdPerCm: 15, compPerKg: 4, notes: "RD/cm³ 15" },
  { key: "ferro", label: "Ferro", compMult: 1, rdPerCm: 20, compPerKg: 8, notes: "RD/cm³ 20" },
  { key: "vidro", label: "Vidro", compMult: 1, rdPerCm: 1, compPerKg: 8, notes: "RD/cm³ 1" },
  { key: "aco", label: "Aço", compMult: 1, rdPerCm: 25, compPerKg: 10, notes: "RD/cm³ 25" },
  { key: "titanio", label: "Titânio", compMult: 1, rdPerCm: 35, compPerKg: 40, notes: "RD/cm³ 35" },
  { key: "aco_negro", label: "Aço Negro (×6)", compMult: 6, rdPerCm: 40, compPerKg: 80, notes: "Regenera 1 RD/hora em 500ml sangue fresco." },
  { key: "oricalco", label: "Oricalco (×20)", compMult: 20, rdPerCm: 25, compPerKg: 200, notes: "+1 em Testes de Ativação por parte de armadura." },
  { key: "nihilite", label: "Nihilite (×50)", compMult: 50, rdPerCm: 30, compPerKg: 500, notes: "Arma bloqueia magia por 1h; Armadura torna imune a magia/GM." }
];

export const OTHER_EQUIPMENT = [
  { id: "algemas", cat: "other", group: "Utilidades", name: "Algemas", weight: 0.5, rd: 15, comp: 30, notes: "-6 ações manuais / ½ Mov pernas. DT 30." },
  { id: "analgesico", cat: "other", group: "Médico", name: "Analgésico", weight: 0.1, rd: 2, comp: 250, notes: "Corta dor; +1 Sonolento por 20 Comp." },
  { id: "aparelho_auditivo", cat: "other", group: "Utilidades", name: "Aparelho auditivo", weight: 0.05, rd: 5, comp: 300, notes: "Reduz falha Surdez em 1." },
  { id: "bainha_rapida", cat: "other", group: "Acessórios", name: "Bainha de saque rápido", weight: 0.5, rd: 5, comp: 25, notes: "+2 para sacar arma branca." },
  { id: "baioneta", cat: "other", group: "Acessórios", name: "Baioneta", weight: 0.5, rd: 10, comp: 30, notes: "+3cr/+4pn; -2 acerto em armas P/M." },
  { id: "bateria", cat: "other", group: "Eletrônicos", name: "Bateria", weight: 0.5, rd: 8, comp: 150, notes: "1 carga por 10 Comp (0,01kg/carga)." },
  { id: "camera_digital", cat: "other", group: "Eletrônicos", name: "Câmera digital", weight: 0.2, rd: 4, comp: 250, notes: "Fotos/vídeo até 20m." },
  { id: "coldre", cat: "other", group: "Acessórios", name: "Coldre", weight: 0.2, rd: 4, comp: 20, notes: "+1 para sacar arma de fogo." },
  { id: "comunicador", cat: "other", group: "Eletrônicos", name: "Comunicador", weight: 0.2, rd: 4, comp: 500, notes: "Rádio alcance 5km." },
  { id: "corda", cat: "other", group: "Utilidades", name: "Corda (1m)", weight: 0.5, rd: 5, comp: 1, notes: "Preço e peso por metro." },
  { id: "detector_laser", cat: "other", group: "Eletrônicos", name: "Detector Laser", weight: 1, rd: 5, comp: 1500, notes: "Movimento em 10m." },
  { id: "detector_sonico", cat: "other", group: "Eletrônicos", name: "Detector Sônico", weight: 1, rd: 5, comp: 1000, notes: "Movimento em 20m." },
  { id: "emplasto", cat: "other", group: "Médico", name: "Emplasto", weight: 0.1, rd: 1, comp: 50, notes: "Reduz feridas em 1 parte do corpo." },
  { id: "espinhos", cat: "other", group: "Utilidades", name: "Espinhos (10 un.)", weight: 0.1, rd: 10, comp: 10, notes: "2 dano penetrante." },
  { id: "estimulante", cat: "other", group: "Médico", name: "Estimulante", weight: 0.01, rd: 1, comp: 5, notes: "Ignora 1 exaustão/5 Comp por 1h." },
  { id: "exoesqueleto", cat: "other", group: "Especial", name: "Exoesqueleto", weight: 5, rd: 20, comp: 1000, notes: "+1 FOR / -1 AGI no membro. 1 carga/min." },
  { id: "explosivo_plastico", cat: "other", group: "Explosivos", name: "Explosivo plástico", weight: 1, rd: 5, comp: 500, notes: "20ct em 2m." },
  { id: "granada_concussao", cat: "other", group: "Explosivos", name: "Granada de concussão", weight: 1, rd: 5, comp: 90, notes: "15ct em 3m + Res DT 15 (Atordoado)." },
  { id: "granada_frag", cat: "other", group: "Explosivos", name: "Granada de fragmentação", weight: 1, rd: 5, comp: 90, notes: "15ct em 3m + 5pf até 5m." },
  { id: "granada_fumaca", cat: "other", group: "Explosivos", name: "Granada de fumaça", weight: 1, rd: 5, comp: 90, notes: "3m por 2d6 rodadas; -5 Inv; DT 16 Sufoc." },
  { id: "granada_incendiaria", cat: "other", group: "Explosivos", name: "Granada incendiária", weight: 1, rd: 5, comp: 120, notes: "10qm em 2m + Reação DT 20 (fogo)." },
  { id: "kit_cirurgico", cat: "other", group: "Kits", name: "Kit cirúrgico", weight: 3, rd: 5, comp: 150, notes: "10 usos." },
  { id: "kit_escalada", cat: "other", group: "Kits", name: "Kit de escalada", weight: 5, rd: 8, comp: 60, notes: "Corda, martelos, esporas, capacete." },
  { id: "kit_ferramentas", cat: "other", group: "Kits", name: "Kit de ferramentas", weight: 2, rd: 10, comp: 15, notes: "Trabalhos mecânicos." },
  { id: "kit_intrusao", cat: "other", group: "Kits", name: "Kit de intrusão", weight: 2, rd: 6, comp: 40, notes: "Invasão e arrombamento." },
  { id: "kit_maquiagem", cat: "other", group: "Kits", name: "Kit de maquiagem", weight: 1, rd: 3, comp: 20, notes: "10 usos." },
  { id: "kit_primeiros_socorros", cat: "other", group: "Kits", name: "Kit de primeiros socorros", weight: 2, rd: 4, comp: 40, notes: "Tratamento imediato de feridas." },
  { id: "kit_sobrevivencia", cat: "other", group: "Kits", name: "Kit de sobrevivência", weight: 10, rd: 6, comp: 60, notes: "Tenda, lanterna, 20 rações." },
  { id: "luneta", cat: "other", group: "Acessórios", name: "Luneta", weight: 1, rd: 4, comp: 70, notes: "Reduz penalidade distância em Inv pela metade." },
  { id: "mascara_gas", cat: "other", group: "Utilidades", name: "Máscara de gás", weight: 0.5, rd: 4, comp: 150, notes: "+10 vs venenos aéreos." },
  { id: "mira_inteligente", cat: "other", group: "Miras", name: "Mira inteligente", weight: 0.5, rd: 5, comp: 900, notes: "-1 penalidade disparo automático." },
  { id: "mira_laser", cat: "other", group: "Miras", name: "Mira laser", weight: 0.5, rd: 5, comp: 100, notes: "+1 acerto até 10m." },
  { id: "mira_telescopica", cat: "other", group: "Miras", name: "Mira telescópica", weight: 0.5, rd: 5, comp: 150, notes: "+1 precisão ao mirar." },
  { id: "mochila", cat: "other", group: "Acessórios", name: "Mochila", weight: 0.5, rd: 4, comp: 10, notes: "+1 FOR para efeito de Carga.", strBonusCargo: 1 },
  { id: "neurotoxina", cat: "other", group: "Explosivos", name: "Neurotoxina", weight: 0.01, rd: 1, comp: 100, notes: "Res DT 13 ou Paralisia/Asfixia." },
  { id: "oculos", cat: "other", group: "Acessórios", name: "Óculos", weight: 0.01, rd: 3, comp: 150, notes: "Reduz efeitos de Cegueira." },
  { id: "pedra_mana", cat: "other", group: "Mágico", name: "Pedra de mana (1 PM)", weight: 0.005, rd: 3, comp: 1, notes: "Armazena PM (1 Comp e 5g por PM)." },
  { id: "protese_mec_braco", cat: "other", group: "Próteses", name: "Prótese mecânica (braço)", weight: 4, rd: 20, comp: 300, notes: "FOR 1, AGI 1." },
  { id: "protese_mec_perna", cat: "other", group: "Próteses", name: "Prótese mecânica (perna)", weight: 2, rd: 10, comp: 200, notes: "MOV 1, FOR 1, AGI 1." },
  { id: "protese_rob_braco", cat: "other", group: "Próteses", name: "Prótese robótica (braço)", weight: 4, rd: 15, comp: 1500, notes: "FOR 3, AGI 3, 1 carga/h." },
  { id: "protese_rob_perna", cat: "other", group: "Próteses", name: "Prótese robótica (perna)", weight: 4, rd: 15, comp: 1000, notes: "MOV 3, FOR 3, AGI 3, 1 carga/h." },
  { id: "rastreador", cat: "other", group: "Eletrônicos", name: "Rastreador", weight: 0.1, rd: 4, comp: 90, notes: "Alcance 5km, precisão 10m." },
  { id: "rede", cat: "other", group: "Utilidades", name: "Rede", weight: 1, rd: 10, comp: 15, notes: "Paralisado 2." },
  { id: "roupas", cat: "other", group: "Utilidades", name: "Roupas", weight: 1, rd: 2, comp: 10, notes: "Conjunto comum." },
  { id: "silenciador", cat: "other", group: "Acessórios", name: "Silenciador", weight: 0.3, rd: 8, comp: 30, notes: "-1 dado som / -5 acerto." },
  { id: "visor", cat: "other", group: "Eletrônicos", name: "Visor digital", weight: 0.3, rd: 4, comp: 1500, notes: "Display digital." },
  { id: "celular", cat: "other", group: "Eletrônicos", name: "Celular", weight: 0.2, rd: 3, comp: 1250, notes: "Mem 1000 · Proc 200 · Bat 100." },
  { id: "notebook", cat: "other", group: "Eletrônicos", name: "Notebook", weight: 2, rd: 3, comp: 1650, notes: "Mem 1500 · Proc 500 · Bat 300." },
  { id: "pc", cat: "other", group: "Eletrônicos", name: "PC", weight: 8, rd: 4, comp: 1600, notes: "Mem 3000 · Proc 1000." },
  ...ARROW_TYPES
];

export const DRONES = [
  { id: "drone_tanque", name: "Drone Tanque", for: 4, agi: 2, rd: 40, re: 3, mov: 4, size: -2, bat: 50, comp: 3000, notes: "Terrestre; não cruza terreno desfavorável." },
  { id: "drone_heli", name: "Drone Heli", for: 2, agi: 6, rd: 10, re: 5, mov: 6, size: -2, bat: 150, comp: 3000, notes: "Espionagem aérea." },
  { id: "drone_sub", name: "Drone Sub", for: 2, agi: 2, rd: 15, re: 3, mov: 6, size: -2, bat: 100, comp: 3000, notes: "Aquático." },
  { id: "drone_caca", name: "Drone Caça", for: 10, agi: 10, rd: 30, re: 8, mov: 20, size: 1, bat: 500, comp: 50000, notes: "Aéreo de ataque; curva máx. 45°." },
  { id: "drone_k9", name: "Drone K9", for: 3, agi: 3, rd: 15, re: 5, mov: 6, size: -1, bat: 100, comp: 5000, notes: "Ataque em forma animal." }
];

export const VEHICLES = [
  { id: "bicicleta", name: "Bicicleta", res: 0, mov: "*", rd: 5, for: 1, size: 1, comp: 150 },
  { id: "lambreta", name: "Lambreta", res: 0, mov: "4", rd: 5, for: 8, size: 1, comp: 2500 },
  { id: "moto", name: "Moto", res: 0, mov: "15", rd: 10, for: 13, size: 1, comp: 4000 },
  { id: "moto_esp", name: "Moto esportiva", res: 4, mov: "25", rd: 10, for: 20, size: 1, comp: 10000 },
  { id: "carro", name: "Carro de passeio", res: 2, mov: "12", rd: 15, for: 33, size: 3, comp: 8000 },
  { id: "jipe", name: "Jipe", res: 4, mov: "8", rd: 20, for: 52, size: 4, comp: 9000 },
  { id: "carro_esp", name: "Carro esportivo", res: 6, mov: "24", rd: 15, for: 40, size: 3, comp: 50000 },
  { id: "caminhao", name: "Caminhão", res: 4, mov: "5", rd: 20, for: 117, size: 9, comp: 15000 },
  { id: "onibus", name: "Ônibus", res: 4, mov: "8", rd: 20, for: 90, size: 9, comp: 15000 },
  { id: "barco_motor", name: "Barco a motor", res: 4, mov: "8", rd: 15, for: 33, size: 4, comp: 8000 },
  { id: "barco_corrida", name: "Barco de corrida", res: 2, mov: "12", rd: 12, for: 38, size: 4, comp: 10000 },
  { id: "heli_civil", name: "Helicóptero civil", res: 6, mov: "20", rd: 20, for: 81, size: 3, comp: 20000 },
  { id: "bimotor", name: "Bimotor", res: 2, mov: "24", rd: 15, for: 180, size: 4, comp: 150000 },
  { id: "jatinho", name: "Jatinho", res: 8, mov: "90", rd: 30, for: 120, size: 6, comp: 4000000 },
  { id: "tanque_guerra", name: "Tanque de Guerra", res: 10, mov: "5", rd: 40, for: 0, size: 6, comp: 0 }
];

export const ENCHANTMENTS = [
  { key: "aceleracao", name: "Aceleração", group: "alteration", variable: true, defaultLvl: 1, desc: "+2×Nível no Movimento." },
  { key: "antimagia", name: "Antimagia", group: "mod", variable: true, defaultLvl: 1, desc: "+Nível na Guarda Mágica." },
  { key: "arraigado", name: "Arraigado", group: "curse", variable: false, defaultLvl: -3, desc: "Prende-se ao portador; só sai com Remover maldição." },
  { key: "ataque_certeiro", name: "Ataque certeiro", group: "alteration", variable: true, defaultLvl: 1, desc: "Munição/Lançar: +Nível no Acerto." },
  { key: "boa_sorte", name: "Boa Sorte", group: "alteration", variable: true, defaultLvl: 1, desc: "Cargas = Nível para rerrolar (1 carga/h)." },
  { key: "controle_remoto", name: "Controle Remoto", group: "alteration", variable: true, defaultLvl: 2, desc: "Usa Essência; 1 PA move taxa = Essência." },
  { key: "corrupcao", name: "Corrupção", group: "curse", variable: true, defaultLvl: -2, desc: "Aplica uma falha enquanto portado." },
  { key: "dano_elemental", name: "Dano Elemental", group: "alteration", variable: true, defaultLvl: 1, desc: "+2 dano elemental por Nível." },
  { key: "defesa_auto", name: "Defesa Automática", group: "alteration", variable: true, defaultLvl: 1, desc: "Bloqueia ataques < 15 + 2×Nível." },
  { key: "derrubada", name: "Derrubada", group: "curse", variable: true, defaultLvl: 1, desc: "Alvo não voa/salta por 1d6 rodadas/Nível." },
  { key: "desgraca", name: "Desgraça", group: "curse", variable: false, defaultLvl: -3, desc: "Rola 2x e pega o menor num tipo de teste." },
  { key: "dissipacao", name: "Dissipação", group: "alteration", variable: true, defaultLvl: 1, desc: "2d10 + 2×Nível vs ativação de efeito sobrenatural." },
  { key: "enfraquecimento", name: "Enfraquecimento", group: "curse", variable: true, defaultLvl: -1, desc: "-1/Nível em um Atributo." },
  { key: "fortalecimento", name: "Fortalecimento", group: "alteration", variable: true, defaultLvl: 1, desc: "+2×Nível num Atributo (bônus mágico)." },
  { key: "indestrutibilidade", name: "Indestrutibilidade", group: "mod", variable: false, defaultLvl: 10, desc: "Imune a dano físico." },
  { key: "inteligencia", name: "Inteligência", group: "mod", variable: true, defaultLvl: 5, desc: "1 Int a cada 5 Níveis." },
  { key: "irrefreabilidade", name: "Irrefreabilidade", group: "alteration", variable: false, defaultLvl: 8, desc: "Ignora RD de equipamentos e cobertura." },
  { key: "magia_imbuida", name: "Magia Imbuída", group: "alteration", variable: true, defaultLvl: 1, desc: "Contém Talento de até 3 PC/Nível." },
  { key: "mortalidade", name: "Mortalidade", group: "curse", variable: false, defaultLvl: 10, desc: "Feridas não curam até destruir a arma." },
  { key: "mutabilidade", name: "Mutabilidade", group: "alteration", variable: true, defaultLvl: 1, desc: "Alterna alcance ±1m por Nível." },
  { key: "partilha", name: "Partilha", group: "alteration", variable: true, defaultLvl: 1, desc: "Mantém magia usando Nível como Sintonia." },
  { key: "procurar_destruir", name: "Procurar e Destruir", group: "alteration", variable: true, defaultLvl: 2, desc: "Projétil persegue alvo (+1 tentativa/2 níveis)." },
  { key: "projecao", name: "Projeção", group: "alteration", variable: true, defaultLvl: 1, desc: "Projeta ataque em linha de 2×Nível m." },
  { key: "protecao", name: "Proteção", group: "alteration", variable: true, defaultLvl: 1, desc: "+3 RD/Nível contra um tipo de dano." },
  { key: "puncao", name: "Punção", group: "alteration", variable: false, defaultLvl: 5, desc: "Ignora RD mágica." },
  { key: "reservatorio", name: "Reservatório", group: "alteration", variable: true, defaultLvl: 1, desc: "Armazena 10 PM/Nível (-1 PM/dia)." },
  { key: "retorno", name: "Retorno", group: "alteration", variable: true, defaultLvl: 1, desc: "Voa até o dono (100m/Nível)." },
  { key: "ruina", name: "Ruína", group: "alteration", variable: true, defaultLvl: 1, desc: "Ignora efeitos ≤ Nível no alvo específico." },
  { key: "rastreamento", name: "Rastreamento", group: "curse", variable: false, defaultLvl: 4, desc: "Aponta direção do último alvo ferido." },
  { key: "sacrificio", name: "Sacrifício", group: "curse", variable: true, defaultLvl: 1, desc: "Portador sofre 1dvt/Nível por rodada." },
  { key: "transmorfia", name: "Transmorfia", group: "alteration", variable: true, defaultLvl: 2, desc: "+2 específico, +5 classe, +10 qualquer." },
  { key: "vampirismo", name: "Vampirismo", group: "curse", variable: false, defaultLvl: 3, desc: "Recupera ¼ do dano (+¼ por +3 Níveis)." }
];

export const ENCHANT_PRICE_TABLE = {
  1: 1000, 2: 2000, 3: 4500, 4: 8000, 5: 12500,
  6: 18000, 7: 24500, 8: 32000, 9: 40500, 10: 50000
};

export const ENCHANT_COND_OPTIONS = [
  { value: 0, label: "Sem condição (0)" },
  { value: 1, label: "Recorrente / Categoria geral (-1 Nv)" },
  { value: 2, label: "Incomum / Espécie (-2 Nv)" },
  { value: 3, label: "Rara / Grupo específico (-3 Nv)" }
];

export function getAllCatalogItems() {
  return [...MELEE_WEAPONS, ...ARCHERY_WEAPONS, ...SHIELDS, ...FIREARMS, ...ARMOR_TYPES, ...OTHER_EQUIPMENT];
}

export function getRarityMult(rarityKey) {
  const found = RARITY_MULTIPLIERS.find((r) => r.key === rarityKey);
  return found ? found.mult : 10;
}

export function calcMarketPrice(comp, rarityKey = "comum") {
  const c = Math.max(0, Number(comp) || 0);
  return Math.round(c * getRarityMult(rarityKey));
}

export function calcEnchantPrice(level) {
  const lv = Math.max(0, Math.round(Number(level) || 0));
  if (lv <= 0) return 0;
  return ENCHANT_PRICE_TABLE[lv] || (lv * lv * 500);
}

/**
 * Calcula atributos efetivos do item considerando Modificação, Material e Tamanho Incomum.
 */
export function computeEffectiveItemStats(item, charSize = 0) {
  const mod = String(item?.mod || "");
  const matObj = MATERIALS.find((m) => m.key === (item?.material || "")) || MATERIALS[0];
  let req = Number(item?.req) || 0;
  let weight = Math.max(0, Number(item?.weight) || 0);
  let rdMax = Math.max(0, Number(item?.rdMax ?? item?.rd) || 0);
  let comp = Math.max(0, Number(item?.comp) || 0);
  let dmgNote = String(item?.dmg || "");
  let pre = Number(item?.pre) || 0;
  let bloq = Number(item?.bloq) || 0;
  let extraNote = "";

  // Modificação (dobra Complexidade)
  if (mod) {
    comp *= 2;
    if (mod === "leve") { req = Math.max(0, req - 1); extraNote = "Dano/RD -1"; if (item.cat === "armor") rdMax = Math.max(0, rdMax - 1); }
    else if (mod === "pesada") { req += 1; extraNote = "Dano/RD +2"; if (item.cat === "armor") rdMax += 2; }
    else if (mod === "longa") { req += 1; extraNote = "Alcance +1"; }
    else if (mod === "precisa") { pre += 2; extraNote = "Dano -5"; }
    else if (mod === "penetrante") { extraNote = "Ignora 3 RD nat."; }
    else if (mod === "dano_adic") { extraNote = "+1 dano elem."; }
  }

  // Material
  if (matObj.compMult > 1) comp *= matObj.compMult;

  // Tamanho incomum (armas/escudos)
  const itemSize = Number(item?.itemSize ?? 0) || 0;
  const targetSize = Number(charSize) || 0;
  if (item.cat === "weapon" && itemSize !== 0) {
    if (itemSize < 0) {
      const steps = Math.abs(itemSize);
      req = Math.max(0, req - steps);
      weight = Math.max(0.05, Math.floor((weight / Math.pow(2, steps)) * 100) / 100);
    } else {
      req += itemSize * 2;
      weight = Math.round(weight * Math.pow(2, itemSize) * 100) / 100;
    }
  }
  if (item.cat === "armor" && item.location === "shield") {
    const diff = itemSize - targetSize;
    if (diff !== 0) bloq += diff * 2;
  }

  // Nível de encantamento
  const enchants = Array.isArray(item?.enchants) ? item.enchants : [];
  let posLv = 0;
  let negLv = 0;
  let effLv = 0;
  for (const e of enchants) {
    const rawLv = Math.round(Number(e.level) || 0);
    if (rawLv > 0) posLv += rawLv;
    else negLv += Math.abs(rawLv);
    const condRed = Math.max(0, Math.min(3, Math.round(Number(e.condRed) || 0)));
    const absReduced = Math.max(Math.ceil(Math.abs(rawLv) / 2), Math.abs(rawLv) - condRed);
    effLv += rawLv >= 0 ? absReduced : -absReduced;
  }
  const enchantLevel = Math.max(0, effLv);
  const curseOverLimit = negLv > Math.floor(posLv / 2);
  const enchantPrice = calcEnchantPrice(enchantLevel);
  const marketPrice = calcMarketPrice(comp, item?.rarity || "comum") + enchantPrice;

  return {
    req: Math.max(0, Math.round(req * 100) / 100),
    weight: Math.round(weight * 100) / 100,
    rdMax,
    comp: Math.round(comp),
    dmgNote,
    pre,
    bloq,
    extraNote,
    enchantLevel,
    curseOverLimit,
    enchantPrice,
    marketPrice
  };
}
