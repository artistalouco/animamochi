// vfx.js — Efeitos visuais leves em Canvas 2D para rolls de ataque/magia no tabuleiro.

export const VFX_LIST = [
  { key: "", label: "Nenhum" },
  { key: "heal", label: "Heal (Cura)" },
  { key: "bomb", label: "Bomb (Explosão)" },
  { key: "shot", label: "Shot (Tiro / Flecha)" },
  { key: "fire", label: "Fire (Fogo)" },
  { key: "water", label: "Water (Água)" },
  { key: "wind", label: "Wind (Vento)" },
  { key: "earth", label: "Earth (Terra)" },
  { key: "holy", label: "Holy (Sagrado)" },
  { key: "darkness", label: "Darkness (Trevas)" },
  { key: "electric", label: "Eletric (Elétrico)" },
  { key: "ice", label: "Ice (Gelo)" },
  { key: "invoc", label: "Invoc (Invocação)" },
  { key: "slash", label: "Slash (Corte)" },
  { key: "slam", label: "Slam ground (Impacto)" },
  { key: "perf", label: "Perf (Perfuração)" }
];

const VFX_DURATION_MS = {
  heal: 850,
  bomb: 680,
  shot: 420,
  fire: 760,
  fireball: 780,
  water: 720,
  wind: 640,
  earth: 740,
  holy: 820,
  darkness: 780,
  electric: 460,
  ice: 680,
  invoc: 920,
  slash: 360,
  slam: 620,
  perf: 380
};

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createVfxController() {
  const active = [];

  function spawn(type, fromPos, toPos, opts = {}) {
    if (!type || !VFX_DURATION_MS[type]) return;
    const freezeAt = opts && Number.isFinite(Number(opts.freezeAt))
      ? Math.max(0.1, Math.min(0.9, Number(opts.freezeAt)))
      : null;
    active.push({
      type,
      from: { x: fromPos.x, y: fromPos.y },
      to: { x: toPos.x, y: toPos.y },
      getFrom: typeof opts?.getFrom === "function" ? opts.getFrom : null,
      getTo: typeof opts?.getTo === "function" ? opts.getTo : null,
      start: performance.now(),
      dur: VFX_DURATION_MS[type],
      seed: Math.floor(Math.random() * 1e9),
      freezeAt,
      frozen: false,
      released: false
    });
  }

  function releaseAll() {
    const now = performance.now();
    for (const fx of active) {
      if (fx.frozen && !fx.released) {
        fx.released = true;
        fx.frozen = false;
        fx.start = now - fx.freezeAt * fx.dur;
      }
    }
  }

  function hasActive() {
    return active.length > 0;
  }

  function drawAll(ctx) {
    if (active.length === 0) return false;
    const now = performance.now();
    for (let i = active.length - 1; i >= 0; i--) {
      const fx = active[i];
      let p = (now - fx.start) / fx.dur;
      if (fx.freezeAt !== null && !fx.released && p >= fx.freezeAt) {
        fx.frozen = true;
        p = fx.freezeAt;
      }
      if (p >= 1) {
        active.splice(i, 1);
        continue;
      }
      ctx.save();
      drawOne(ctx, fx, Math.max(0, Math.min(1, p)));
      ctx.restore();
    }
    return active.length > 0;
  }

  return { spawn, releaseAll, hasActive, drawAll };
}

function drawOne(ctx, fx, p) {
  const { type, seed } = fx;
  const from = typeof fx.getFrom === "function" ? fx.getFrom() : fx.from;
  const to = typeof fx.getTo === "function" ? fx.getTo() : fx.to;
  const rnd = mulberry(seed);
  const tx = to.x;
  const ty = to.y;
  const fx0 = from.x;
  const fy0 = from.y;
  const fade = 1 - p;

  if (type === "heal") {
    ctx.strokeStyle = `rgba(110, 235, 160, ${fade * 0.85})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 18 + p * 18, 9 + p * 9, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const ox = (rnd() - 0.5) * 34;
      const delay = rnd() * 0.35;
      const lp = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
      if (lp <= 0) continue;
      const py = ty - lp * (44 + rnd() * 20);
      const r = 2 + (1 - lp) * 2.5;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(120, 250, 175, ${1 - lp})`
        : `rgba(255, 240, 150, ${1 - lp})`;
      ctx.beginPath();
      ctx.arc(tx + ox, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "bomb") {
    const r = 10 + p * 54;
    const g = ctx.createRadialGradient(tx, ty, 2, tx, ty, r);
    g.addColorStop(0, `rgba(255, 245, 170, ${fade})`);
    g.addColorStop(0.45, `rgba(255, 125, 40, ${fade * 0.85})`);
    g.addColorStop(1, "rgba(70, 30, 15, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255, 200, 100, ${fade * 0.9})`;
    ctx.lineWidth = 3 * fade;
    ctx.beginPath();
    ctx.arc(tx, ty, r * 0.95, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const ang = rnd() * Math.PI * 2;
      const dist = p * (26 + rnd() * 34);
      ctx.fillStyle = i % 3 === 0 ? `rgba(255, 220, 120, ${fade})` : `rgba(110, 90, 80, ${fade * 0.7})`;
      ctx.beginPath();
      ctx.arc(tx + Math.cos(ang) * dist, ty + Math.sin(ang) * dist, 2.5 + rnd() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "shot") {
    const travel = Math.min(1, p * 1.45);
    const px = fx0 + (tx - fx0) * travel;
    const py = fy0 + (ty - fy0) * travel;
    const ang = Math.atan2(ty - fy0, tx - fx0);
    const tail = 24;
    ctx.strokeStyle = `rgba(255, 235, 160, ${fade})`;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(px - Math.cos(ang) * tail, py - Math.sin(ang) * tail);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (p > 0.62) {
      const ip = (p - 0.62) / 0.38;
      ctx.strokeStyle = `rgba(255, 180, 90, ${1 - ip})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tx, ty, 4 + ip * 18, 0, Math.PI * 2);
      ctx.stroke();
    }
    return;
  }

  if (type === "fire") {
    for (let i = 0; i < 16; i++) {
      const ox = (rnd() - 0.5) * 32;
      const lp = Math.min(1, p * (0.8 + rnd() * 0.5));
      const py = ty - lp * (38 + rnd() * 24);
      const rad = (1 - lp) * (7 + rnd() * 6);
      ctx.fillStyle = i % 2 === 0
        ? `rgba(255, 105, 30, ${fade * 0.85})`
        : `rgba(255, 220, 80, ${fade * 0.9})`;
      ctx.beginPath();
      ctx.arc(tx + ox * (1 - lp * 0.3), py, Math.max(1, rad), 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "fireball") {
    const travel = Math.min(1, p * 1.45);
    const px = fx0 + (tx - fx0) * travel;
    const py = fy0 + (ty - fy0) * travel;
    for (let i = 1; i <= 8; i++) {
      const tBack = Math.max(0, travel - i * 0.055);
      const bx = fx0 + (tx - fx0) * tBack + (rnd() - 0.5) * 6;
      const by = fy0 + (ty - fy0) * tBack + (rnd() - 0.5) * 6;
      const r = (1 - i / 9) * 9;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(255, 110, 30, ${(1 - i / 9) * fade * 0.78})`
        : `rgba(255, 210, 75, ${(1 - i / 9) * fade * 0.85})`;
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(1.5, r), 0, Math.PI * 2);
      ctx.fill();
    }
    const glow = ctx.createRadialGradient(px, py, 2, px, py, 16);
    glow.addColorStop(0, `rgba(255, 248, 190, ${fade})`);
    glow.addColorStop(0.45, `rgba(255, 130, 35, ${fade * 0.95})`);
    glow.addColorStop(1, "rgba(255, 60, 10, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(px, py, 16, 0, Math.PI * 2);
    ctx.fill();
    if (p > 0.62) {
      const ip = (p - 0.62) / 0.38;
      ctx.strokeStyle = `rgba(255, 145, 50, ${1 - ip})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(tx, ty, 6 + ip * 28, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 + rnd() * 0.4;
        const d = ip * (18 + rnd() * 14);
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 110, 30, ${1 - ip})` : `rgba(255, 230, 110, ${1 - ip})`;
        ctx.beginPath();
        ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d, Math.max(1.5, (1 - ip) * 6), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return;
  }

  if (type === "water") {
    ctx.strokeStyle = `rgba(100, 210, 255, ${fade * 0.9})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 3, 12 + p * 34, 6 + p * 17, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + rnd() * 0.3;
      const d = p * 32;
      const arcY = -Math.sin(p * Math.PI) * (18 + rnd() * 14);
      ctx.fillStyle = `rgba(80, 195, 255, ${fade})`;
      ctx.beginPath();
      ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d * 0.55 + arcY, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "wind") {
    for (let i = 0; i < 4; i++) {
      const a0 = p * 7 + i * (Math.PI / 2);
      const rad = 14 + i * 7 + p * 14;
      ctx.strokeStyle = `rgba(195, 245, 238, ${fade * 0.78})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(tx, ty - 6 - p * 12, rad, a0, a0 + 1.5);
      ctx.stroke();
    }
    return;
  }

  if (type === "earth") {
    ctx.fillStyle = `rgba(150, 115, 78, ${fade * 0.38})`;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 14 + p * 28, 7 + p * 14, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 10; i++) {
      const ox = (rnd() - 0.5) * 34;
      const arcY = -Math.sin(p * Math.PI) * (22 + rnd() * 22);
      ctx.fillStyle = i % 2 === 0 ? `rgba(130, 96, 62, ${fade})` : `rgba(105, 95, 85, ${fade})`;
      ctx.fillRect(tx + ox * (0.4 + p * 0.7) - 3, ty + arcY - 3, 6, 6);
    }
    return;
  }

  if (type === "holy") {
    const bw = (1 - p * 0.5) * 34;
    const g = ctx.createLinearGradient(tx, ty - 140, tx, ty + 10);
    g.addColorStop(0, "rgba(255, 250, 200, 0)");
    g.addColorStop(0.5, `rgba(255, 240, 165, ${fade * 0.75})`);
    g.addColorStop(1, `rgba(255, 255, 230, ${fade})`);
    ctx.fillStyle = g;
    ctx.fillRect(tx - bw / 2, ty - 140, bw, 150);
    ctx.strokeStyle = `rgba(255, 245, 190, ${fade})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 12 + p * 28, 6 + p * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    return;
  }

  if (type === "darkness") {
    const r = 10 + p * 40;
    const g = ctx.createRadialGradient(tx, ty, 3, tx, ty, r);
    g.addColorStop(0, `rgba(25, 8, 38, ${fade * 0.92})`);
    g.addColorStop(0.65, `rgba(120, 48, 175, ${fade * 0.65})`);
    g.addColorStop(1, "rgba(40, 10, 60, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(tx, ty, r, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const ang = rnd() * Math.PI * 2 + p * 3;
      const d = (1 - p) * 28 + 6;
      ctx.fillStyle = `rgba(190, 110, 255, ${fade})`;
      ctx.beginPath();
      ctx.arc(tx + Math.cos(ang) * d, ty + Math.sin(ang) * d - p * 18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "electric") {
    const sx = Math.hypot(tx - fx0, ty - fy0) > 6 ? fx0 : tx;
    const sy = Math.hypot(tx - fx0, ty - fy0) > 6 ? fy0 : ty - 110;
    ctx.strokeStyle = `rgba(140, 235, 255, ${fade})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    const segs = 7;
    for (let s = 1; s < segs; s++) {
      const t = s / segs;
      const jx = (rnd() - 0.5) * 20;
      const jy = (rnd() - 0.5) * 20;
      ctx.lineTo(sx + (tx - sx) * t + jx, sy + (ty - sy) * t + jy);
    }
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 255, 255, ${fade})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    return;
  }

  if (type === "ice") {
    ctx.strokeStyle = `rgba(170, 235, 255, ${fade * 0.85})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, 10 + p * 26, 5 + p * 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const d = p * 32;
      const px = tx + Math.cos(ang) * d;
      const py = ty + Math.sin(ang) * d * 0.7;
      ctx.fillStyle = `rgba(200, 245, 255, ${fade})`;
      ctx.beginPath();
      ctx.moveTo(px + Math.cos(ang) * 7, py + Math.sin(ang) * 7);
      ctx.lineTo(px + Math.cos(ang + 1.8) * 3, py + Math.sin(ang + 1.8) * 3);
      ctx.lineTo(px + Math.cos(ang - 1.8) * 3, py + Math.sin(ang - 1.8) * 3);
      ctx.closePath();
      ctx.fill();
    }
    return;
  }

  if (type === "invoc") {
    const rad = 18 + Math.sin(p * Math.PI) * 14;
    ctx.strokeStyle = `rgba(210, 150, 255, ${fade * 0.9})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 5, rad, rad * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const ang = p * 4 + (i * Math.PI * 2) / 6;
      const px = tx + Math.cos(ang) * rad;
      const py = ty + 5 + Math.sin(ang) * rad * 0.5;
      ctx.fillStyle = `rgba(255, 220, 140, ${fade})`;
      ctx.beginPath();
      ctx.arc(px, py - p * 28, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (type === "slash") {
    const a1 = -Math.PI * 0.75 + p * 1.1;
    const a2 = a1 + 1.15;
    ctx.strokeStyle = `rgba(255, 255, 255, ${fade})`;
    ctx.lineWidth = 5 * fade + 1;
    ctx.beginPath();
    ctx.arc(tx, ty, 24, a1, a2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 85, 75, ${fade * 0.85})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(tx, ty, 27, a1, a2);
    ctx.stroke();
    return;
  }

  if (type === "slam") {
    // Flash central de impacto no chão
    const flashR = 14 + p * 42;
    const g = ctx.createRadialGradient(tx, ty + 4, 2, tx, ty + 4, flashR);
    g.addColorStop(0, `rgba(255, 240, 195, ${fade * 0.92})`);
    g.addColorStop(0.5, `rgba(215, 160, 95, ${fade * 0.58})`);
    g.addColorStop(1, "rgba(90, 60, 35, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 4, flashR, flashR * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rachaduras radiais no solo
    ctx.strokeStyle = `rgba(45, 28, 16, ${fade * 0.85})`;
    ctx.lineWidth = 2.4 * fade + 0.8;
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + rnd() * 0.4;
      const len = 12 + p * (34 + rnd() * 14);
      const midLen = len * 0.52;
      const jig = (rnd() - 0.5) * 0.35;
      ctx.beginPath();
      ctx.moveTo(tx, ty + 4);
      ctx.lineTo(tx + Math.cos(ang + jig) * midLen, ty + 4 + Math.sin(ang + jig) * midLen * 0.5);
      ctx.lineTo(tx + Math.cos(ang) * len, ty + 4 + Math.sin(ang) * len * 0.5);
      ctx.stroke();
    }

    // Ondas de choque concêntricas
    for (let ring = 0; ring < 3; ring++) {
      const rp = Math.max(0, Math.min(1, (p - ring * 0.14) / (1 - ring * 0.14)));
      if (rp <= 0) continue;
      ctx.strokeStyle = ring === 0
        ? `rgba(255, 230, 175, ${(1 - rp) * 0.95})`
        : `rgba(215, 170, 115, ${(1 - rp) * 0.85})`;
      ctx.lineWidth = (4.5 - ring) * (1 - rp) + 1.2;
      ctx.beginPath();
      ctx.ellipse(tx, ty + 4, 12 + rp * 58, 6 + rp * 29, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Estilhaços de pedra e poeira saltando para cima
    for (let i = 0; i < 12; i++) {
      const ang = rnd() * Math.PI * 2;
      const dist = p * (22 + rnd() * 34);
      const arcY = -Math.sin(p * Math.PI) * (20 + rnd() * 26);
      const sz = 3 + rnd() * 4;
      ctx.fillStyle = i % 2 === 0
        ? `rgba(175, 138, 95, ${fade})`
        : `rgba(105, 85, 68, ${fade * 0.92})`;
      ctx.fillRect(tx + Math.cos(ang) * dist - sz / 2, ty + 4 + Math.sin(ang) * dist * 0.5 + arcY - sz / 2, sz, sz);
    }
    return;
  }

  if (type === "perf") {
    const ang = Math.hypot(tx - fx0, ty - fy0) > 4 ? Math.atan2(ty - fy0, tx - fx0) : 0;
    const len = 36 + p * 22;
    ctx.strokeStyle = `rgba(255, 255, 255, ${fade})`;
    ctx.lineWidth = 4 * fade + 1;
    ctx.beginPath();
    ctx.moveTo(tx - Math.cos(ang) * len, ty - Math.sin(ang) * len);
    ctx.lineTo(tx + Math.cos(ang) * 18, ty + Math.sin(ang) * 18);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255, 160, 110, ${fade})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 6 + p * 18, 3 + p * 10, ang + Math.PI / 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}
