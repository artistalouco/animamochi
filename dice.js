const MAX_DICE_COUNT = 50;
const MAX_DICE_SIDES = 1000;
const MAX_TOTAL_DICE = 100;

function randomInt(min, max) {
  const range = max - min + 1;
  if (range <= 1) return min;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % range);
  const buffer = new Uint32Array(1);
  let value;
  do {
    crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return min + (value % range);
}

export function rollExpression(input) {
  const trimmed = input.trim();
  if (!trimmed) {
    return { error: "Informe uma expressão de dados. Ex.: /r 2d10+3 teste" };
  }

  const exprMatch = trimmed.match(/^([+-]?(?:\d*d\d+|\d+)(?:\s*[+-]\s*(?:\d*d\d+|\d+))*)(?:\s+([\s\S]+))?$/i);
  if (!exprMatch) {
    return { error: "Fórmula inválida. Use formatos como 2d10, 1d20+3 ou 1d20+1d4+2 motivo." };
  }

  const rawFormula = exprMatch[1].replace(/\s+/g, "");
  const reason = exprMatch[2] ? exprMatch[2].trim().slice(0, 120) : "";

  const tokenRegex = /([+-]?)(\d*d\d+|\d+)/gi;
  const tokens = [];
  let match;
  let totalDice = 0;

  while ((match = tokenRegex.exec(rawFormula)) !== null) {
    const sign = match[1] === "-" ? -1 : 1;
    const part = match[2].toLowerCase();

    if (part.includes("d")) {
      const [countStr, sidesStr] = part.split("d");
      const count = countStr === "" ? 1 : Number(countStr);
      const sides = Number(sidesStr);

      if (!Number.isInteger(count) || count < 1 || count > MAX_DICE_COUNT) {
        return { error: `Quantidade de dados por parcela deve ficar entre 1 e ${MAX_DICE_COUNT}.` };
      }
      if (!Number.isInteger(sides) || sides < 2 || sides > MAX_DICE_SIDES) {
        return { error: `Número de lados do dado deve ficar entre 2 e ${MAX_DICE_SIDES}.` };
      }

      totalDice += count;
      if (totalDice > MAX_TOTAL_DICE) {
        return { error: `Limite máximo de ${MAX_TOTAL_DICE} dados por rolagem.` };
      }

      tokens.push({ kind: "dice", sign, count, sides });
    } else {
      const value = Number(part);
      if (!Number.isInteger(value) || value < 0 || value > 100000) {
        return { error: "Modificador numérico inválido." };
      }
      tokens.push({ kind: "flat", sign, value });
    }
  }

  if (!tokens.some((t) => t.kind === "dice")) {
    return { error: "A expressão precisa conter pelo menos um dado (ex.: 1d20+2)." };
  }

  const rolls = [];
  let total = 0;

  for (const token of tokens) {
    if (token.kind === "dice") {
      for (let i = 0; i < token.count; i++) {
        const value = randomInt(1, token.sides);
        rolls.push({
          sides: token.sides,
          value,
          sign: token.sign
        });
        total += value * token.sign;
      }
    } else {
      total += token.value * token.sign;
    }
  }

  return {
    formula: rawFormula.toLowerCase(),
    reason,
    rolls,
    total
  };
}
