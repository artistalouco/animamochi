// skill-svgs.js — Ilustrações SVG 128x128 em estilo xilogravura/jornalístico para o guia de Perícias.

const SVG_ART = {
  armas_fogo: `
    <circle cx="64" cy="64" r="42" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity="0.45"/>
    <path d="M22 52h62v10H68v8H54v-8H44l-8 28H24l6-28h-8z" fill="currentColor"/>
    <rect x="84" y="54" width="16" height="4" fill="currentColor"/>
    <path d="M46 62c0 6 4 10 10 10h8" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M104 56l10-6m-10 6l12 0m-10 0l10 6" stroke="#f0be96" stroke-width="2.5" stroke-linecap="round"/>
  `,
  armas_brancas: `
    <path d="M98 20L46 72l10 10 52-52 2-12z" fill="currentColor"/>
    <path d="M44 64l20 20-5 5-20-20z" fill="#f0be96"/>
    <path d="M42 78L24 96l8 8 18-18z" fill="currentColor"/>
    <circle cx="24" cy="104" r="5" fill="#f0be96"/>
    <line x1="94" y1="26" x2="54" y2="66" stroke="#181310" stroke-width="2.5"/>
    <path d="M28 32l10 10m-10 0l10-10" stroke="currentColor" stroke-width="2" opacity="0.5"/>
  `,
  arquearia: `
    <path d="M36 20c32 22 32 66 0 88" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
    <line x1="36" y1="20" x2="36" y2="108" stroke="#f0be96" stroke-width="2"/>
    <line x1="22" y1="64" x2="98" y2="64" stroke="currentColor" stroke-width="3"/>
    <polygon points="104,64 90,56 90,72" fill="#f0be96"/>
    <path d="M22 64l-6-6m6 6l-6 6" stroke="#f0be96" stroke-width="2.5"/>
    <circle cx="102" cy="64" r="14" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.4"/>
  `,
  desarmado: `
    <path d="M34 56c0-8 6-14 14-14h28c10 0 18 8 18 18v18c0 16-12 28-28 28H50c-10 0-16-8-16-18V56z" fill="currentColor"/>
    <path d="M48 42v24M62 42v24M76 44v22" stroke="#181310" stroke-width="3.5"/>
    <path d="M34 72h32c6 0 10 4 10 10" fill="none" stroke="#181310" stroke-width="3.5"/>
    <path d="M22 30l12 10M64 18v14M106 30L94 40" stroke="#f0be96" stroke-width="3" stroke-linecap="round"/>
  `,
  atletismo: `
    <circle cx="76" cy="28" r="10" fill="currentColor"/>
    <path d="M62 42l22 10-8 22 18 16-8 10-24-20-16 24-12-8 18-28-14-6-10 14-10-6 16-24 28 4z" fill="currentColor"/>
    <path d="M18 98h28M14 108h42M24 88h14" stroke="#f0be96" stroke-width="2.5" stroke-linecap="round" opacity="0.7"/>
  `,
  infiltracao: `
    <path d="M20 100c0-36 18-76 44-76s44 40 44 76H20z" fill="currentColor" opacity="0.88"/>
    <path d="M36 96c2-26 12-52 28-52s26 26 28 52H36z" fill="#181310"/>
    <path d="M46 66q18-12 36 0q-18 12-36 0z" fill="#f0be96"/>
    <circle cx="64" cy="66" r="5" fill="#181310"/>
    <path d="M22 104h84" stroke="#f0be96" stroke-width="2"/>
  `,
  veiculos: `
    <circle cx="64" cy="64" r="38" fill="none" stroke="currentColor" stroke-width="8"/>
    <circle cx="64" cy="64" r="10" fill="#f0be96"/>
    <line x1="28" y1="64" x2="54" y2="64" stroke="currentColor" stroke-width="7"/>
    <line x1="74" y1="64" x2="100" y2="64" stroke="currentColor" stroke-width="7"/>
    <line x1="64" y1="74" x2="64" y2="100" stroke="currentColor" stroke-width="7"/>
    <path d="M18 108h92" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4" opacity="0.5"/>
  `,
  biologicas: `
    <path d="M42 20c0 24 44 24 44 44s-44 20-44 44" fill="none" stroke="currentColor" stroke-width="5"/>
    <path d="M86 20c0 24-44 24-44 44s44 20 44 44" fill="none" stroke="#f0be96" stroke-width="5"/>
    <line x1="46" y1="30" x2="82" y2="30" stroke="currentColor" stroke-width="3"/>
    <line x1="50" y1="46" x2="78" y2="46" stroke="currentColor" stroke-width="3"/>
    <line x1="50" y1="82" x2="78" y2="82" stroke="currentColor" stroke-width="3"/>
    <line x1="46" y1="98" x2="82" y2="98" stroke="currentColor" stroke-width="3"/>
  `,
  exatas: `
    <ellipse cx="64" cy="64" rx="44" ry="18" fill="none" stroke="currentColor" stroke-width="3"/>
    <ellipse cx="64" cy="64" rx="44" ry="18" transform="rotate(60 64 64)" fill="none" stroke="currentColor" stroke-width="3"/>
    <ellipse cx="64" cy="64" rx="44" ry="18" transform="rotate(-60 64 64)" fill="none" stroke="currentColor" stroke-width="3"/>
    <circle cx="64" cy="64" r="9" fill="#f0be96"/>
  `,
  humanas: `
    <path d="M22 34h36c6 0 6 4 6 8v56c0-4-4-8-10-8H22V34z" fill="currentColor"/>
    <path d="M106 34H70c-6 0-6 4-6 8v56c0-4 4-8 10-8h32V34z" fill="#f0be96"/>
    <path d="M30 48h24M30 60h24M30 72h20" stroke="#181310" stroke-width="2.5"/>
    <path d="M74 48h24M74 60h24M74 72h20" stroke="#181310" stroke-width="2.5"/>
    <rect x="61" y="34" width="6" height="68" fill="#181310"/>
  `,
  ocultismo: `
    <circle cx="64" cy="64" r="42" fill="none" stroke="currentColor" stroke-width="3"/>
    <polygon points="64,22 77,98 26,48 102,48 51,98" fill="none" stroke="#f0be96" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="64" cy="64" r="7" fill="currentColor"/>
  `,
  engenharia: `
    <circle cx="52" cy="54" r="22" fill="none" stroke="currentColor" stroke-width="9" stroke-dasharray="8 6"/>
    <circle cx="52" cy="54" r="10" fill="currentColor"/>
    <circle cx="52" cy="54" r="5" fill="#181310"/>
    <circle cx="84" cy="84" r="16" fill="none" stroke="#f0be96" stroke-width="7" stroke-dasharray="7 5"/>
    <circle cx="84" cy="84" r="7" fill="#f0be96"/>
    <circle cx="84" cy="84" r="3" fill="#181310"/>
  `,
  informatica: `
    <rect x="22" y="28" width="84" height="58" rx="6" fill="none" stroke="currentColor" stroke-width="5"/>
    <rect x="30" y="36" width="68" height="42" fill="#1f1916"/>
    <path d="M40 50l10 8-10 8M56 66h18" fill="none" stroke="#f0be96" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M48 96h32M64 86v10" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>
  `,
  investigacao: `
    <circle cx="54" cy="52" r="28" fill="none" stroke="currentColor" stroke-width="7"/>
    <circle cx="54" cy="52" r="19" fill="none" stroke="#f0be96" stroke-width="1.5" opacity="0.7"/>
    <path d="M44 46c4-6 14-6 18 0" fill="none" stroke="#f0be96" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="74" y1="74" x2="104" y2="104" stroke="#f0be96" stroke-width="10" stroke-linecap="round"/>
  `,
  magia: `
    <circle cx="64" cy="64" r="40" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="6 4"/>
    <polygon points="64,20 88,64 64,108 40,64" fill="currentColor" opacity="0.88"/>
    <polygon points="64,34 78,64 64,94 50,64" fill="#f0be96"/>
    <path d="M24 30l6 6m-6 0l6-6M98 92l6 6m-6 0l6-6M96 28l4 8m-6-4h8" stroke="#f0be96" stroke-width="2.5" stroke-linecap="round"/>
  `,
  medicina: `
    <rect x="48" y="22" width="32" height="84" rx="4" fill="currentColor"/>
    <rect x="22" y="48" width="84" height="32" rx="4" fill="currentColor"/>
    <path d="M26 64h20l8-16 12 32 8-16h28" fill="none" stroke="#181310" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
  `,
  artes_perf: `
    <path d="M22 34c18-6 36-6 44 0v30c0 20-10 34-22 38-12-4-22-18-22-38V34z" fill="currentColor"/>
    <path d="M62 28c18-6 36-6 44 0v30c0 20-10 34-22 38-12-4-22-18-22-38V28z" fill="#f0be96"/>
    <circle cx="36" cy="54" r="3" fill="#181310"/><circle cx="52" cy="54" r="3" fill="#181310"/>
    <path d="M36 74q8 8 16 0" fill="none" stroke="#181310" stroke-width="3"/>
    <circle cx="76" cy="48" r="3" fill="#181310"/><circle cx="92" cy="48" r="3" fill="#181310"/>
    <path d="M76 70q8-8 16 0" fill="none" stroke="#181310" stroke-width="3"/>
  `,
  politica: `
    <line x1="64" y1="26" x2="64" y2="96" stroke="currentColor" stroke-width="6"/>
    <line x1="28" y1="40" x2="100" y2="40" stroke="#f0be96" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 40l-12 28h24z" fill="none" stroke="currentColor" stroke-width="2.5"/>
    <path d="M100 40l-12 28h24z" fill="none" stroke="currentColor" stroke-width="2.5"/>
    <path d="M16 68c0 10 24 10 24 0zM88 68c0 10 24 10 24 0z" fill="#f0be96"/>
    <rect x="42" y="96" width="44" height="8" rx="2" fill="currentColor"/>
  `,
  subterfugio: `
    <circle cx="48" cy="64" r="22" fill="none" stroke="currentColor" stroke-width="6"/>
    <circle cx="48" cy="64" r="8" fill="#181310"/>
    <path d="M70 64h34v14h-8v-6h-8v10h-8V64z" fill="#f0be96"/>
    <circle cx="96" cy="34" r="10" fill="none" stroke="currentColor" stroke-width="3" opacity="0.6"/>
  `,
  profissao: `
    <path d="M24 62h68c8 0 14-6 14-14H56l-8 10H24z" fill="currentColor"/>
    <path d="M40 62l-8 32h56l-8-32z" fill="currentColor"/>
    <rect x="24" y="94" width="76" height="8" rx="2" fill="#f0be96"/>
    <path d="M44 26l26 24" stroke="#f0be96" stroke-width="6" stroke-linecap="round"/>
    <rect x="34" y="20" width="22" height="12" transform="rotate(-45 45 26)" fill="#f0be96"/>
  `
};

export function createSkillIllustrationSvg(skillKey) {
  const inner = SVG_ART[skillKey];
  if (!inner) return null;
  const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" class="skill-info-svg">
    <rect x="2" y="2" width="124" height="124" rx="6" fill="#181310" stroke="#b87a4e" stroke-width="2"/>
    <rect x="7" y="7" width="114" height="114" rx="4" fill="none" stroke="#b87a4e" stroke-width="1" stroke-dasharray="3 3" opacity="0.45"/>
    <g color="#d8c7b6">${inner}</g>
  </svg>`;
  const doc = new DOMParser().parseFromString(raw, "image/svg+xml");
  const svgEl = doc.documentElement;
  if (!svgEl || svgEl.tagName.toLowerCase() !== "svg") return null;
  return document.importNode(svgEl, true);
}
