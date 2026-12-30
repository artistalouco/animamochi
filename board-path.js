// board-path.js — Pathfinding ponderado com altura/LoS, células alcançáveis e cálculo de PA.

import { getMapCells, getNeighbors } from "./board-grid.js?v=20261229o";
import { isStepBlockedByLosWall } from "./board-fog.js?v=20261229o";

export function getTerrainMoveMult(map, q, r, tokenElev = 0) {
  if (Number(tokenElev) > 0) return 1;
  const diff = map?.terrain?.[`${q},${r}`]?.diff;
  if (diff === "water" || diff === "snow") return 2;
  if (diff === "cracked") return 1.5;
  return 1;
}

export function findCellPathPure(origin, target, cellSet, map, isBlockedFn, getHeightFn = null, tokenElev = 0) {
  const targetKey = `${target.q},${target.r}`;
  if (!cellSet.has(targetKey) || isBlockedFn(map, target.q, target.r)) {
    return null;
  }
  const startKey = `${origin.q},${origin.r}`;
  if (startKey === targetKey) {
    return [{ q: origin.q, r: origin.r }];
  }

  const heightOf = (q, r) => (typeof getHeightFn === "function" ? Number(getHeightFn(map, q, r)) || 0 : 0);
  const isStairCell = (q, r) => {
    const t = map?.terrain?.[`${q},${r}`];
    return Boolean(t && t.stair);
  };

  // Min-heap Dijkstra que prioriza caminho lógico (escadas e degraus de 1m) e evita penhascos verticais (|dh| >= 2)
  const cameFrom = new Map([[startKey, null]]);
  const best = new Map([[startKey, 0]]);
  const heap = [{ q: origin.q, r: origin.r, d: 0 }];

  const pushHeap = (node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].d <= heap[i].d) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp;
      i = p;
    }
  };
  const popHeap = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let sm = i;
        if (l < heap.length && heap[l].d < heap[sm].d) sm = l;
        if (r < heap.length && heap[r].d < heap[sm].d) sm = r;
        if (sm === i) break;
        const tmp = heap[sm]; heap[sm] = heap[i]; heap[i] = tmp;
        i = sm;
      }
    }
    return top;
  };

  while (heap.length > 0) {
    const current = popHeap();
    const curKey = `${current.q},${current.r}`;
    if (current.d > (best.get(curKey) ?? Infinity)) continue;
    if (curKey === targetKey) {
      const path = [];
      let node = current;
      while (node) {
        path.push({ q: node.q, r: node.r });
        node = cameFrom.get(`${node.q},${node.r}`);
      }
      path.reverse();
      return path;
    }

    const curH = heightOf(current.q, current.r);
    for (const next of getNeighbors(current.q, current.r, map)) {
      const nextKey = `${next.q},${next.r}`;
      if (!cellSet.has(nextKey)) continue;
      if (isBlockedFn(map, next.q, next.r)) continue;
      if (isStepBlockedByLosWall(map, current, next)) continue;

      const nextH = heightOf(next.q, next.r);
      const dh = Math.abs(nextH - curH);
      let stepCost = 1;
      if (dh === 1) {
        stepCost = isStairCell(next.q, next.r) || isStairCell(current.q, current.r) ? 1.1 : 1.35;
      } else if (dh >= 2) {
        // Penalidade forte para subir/descer paredão: incentiva contornar pelas escadas/rampas
        stepCost = 1 + dh * 6;
      } else if (isStairCell(next.q, next.r)) {
        stepCost = 0.9;
      }

      const nextDist = current.d + stepCost * getTerrainMoveMult(map, next.q, next.r, tokenElev);
      if (nextDist < (best.get(nextKey) ?? Infinity)) {
        best.set(nextKey, nextDist);
        cameFrom.set(nextKey, current);
        pushHeap({ q: next.q, r: next.r, d: nextDist });
      }
    }
  }

  return null;
}

export function computePathDistanceMetersPure(path, map, getHeightFn, tokenElev = 0) {
  if (!Array.isArray(path) || path.length < 2) return { totalMeters: 0, climbMeters: 0 };
  const distPer = Math.max(0.01, Number(map?.distPerHex) || 1);
  let totalMeters = 0;
  let climbMeters = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const hA = getHeightFn(map, path[i].q, path[i].r);
    const hB = getHeightFn(map, path[i + 1].q, path[i + 1].r);
    const dh = Math.abs(hB - hA);
    totalMeters += distPer * getTerrainMoveMult(map, path[i + 1].q, path[i + 1].r, tokenElev) + dh;
    climbMeters += dh;
  }
  return { totalMeters, climbMeters };
}

export function computePaForMetersPure(totalMeters, baseMov, playerMoveCombo) {
  if (totalMeters <= 0) return 0;
  const safeMov = Math.max(0.5, Number(baseMov) || 4);
  let rem = totalMeters;
  let usedPa = 0;
  let combo = Boolean(playerMoveCombo);
  while (rem > 0 && usedPa < 12) {
    const cap = Math.max(0.5, combo ? safeMov * 1.5 : safeMov);
    rem -= cap;
    usedPa += 1;
    combo = true;
  }
  return usedPa;
}

// Min-heap simples para Dijkstra rápido de alcance de movimento (evita queue.sort() por iteração)
export function computeReachableCellsPure(token, map, maxSteps, { isBlockedFn, isOccupiedFn, getHeightFn }) {
  const out = new Set();
  if (!token || !map || maxSteps <= 0) return out;
  const { cellSet } = getMapCells(map);
  const distPer = Math.max(0.01, Number(map?.distPerHex) || 1);
  const maxDist = maxSteps * distPer;
  const startQ = Number(token.q) || 0;
  const startR = Number(token.r) || 0;
  const startKey = `${startQ},${startR}`;
  const best = new Map([[startKey, 0]]);
  const heap = [{ q: startQ, r: startR, d: 0 }];

  const pushHeap = (node) => {
    heap.push(node);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p].d <= heap[i].d) break;
      const tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp;
      i = p;
    }
  };
  const popHeap = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      let i = 0;
      while (true) {
        const l = i * 2 + 1;
        const r = l + 1;
        let sm = i;
        if (l < heap.length && heap[l].d < heap[sm].d) sm = l;
        if (r < heap.length && heap[r].d < heap[sm].d) sm = r;
        if (sm === i) break;
        const tmp = heap[sm]; heap[sm] = heap[i]; heap[i] = tmp;
        i = sm;
      }
    }
    return top;
  };

  while (heap.length > 0) {
    const cur = popHeap();
    const curKey = `${cur.q},${cur.r}`;
    if (cur.d > (best.get(curKey) ?? Infinity)) continue;
    const curH = getHeightFn(map, cur.q, cur.r);
    for (const n of getNeighbors(cur.q, cur.r, map)) {
      const key = `${n.q},${n.r}`;
      if (!cellSet.has(key)) continue;
      if (isBlockedFn(map, n.q, n.r)) continue;
      if (isOccupiedFn(map.id, n.q, n.r, token.id)) continue;
      if (isStepBlockedByLosWall(map, cur, n)) continue;
      const nH = getHeightFn(map, n.q, n.r);
      const tokElev = Number(token?.elevation) || 0;
      const nextDist = cur.d + distPer * getTerrainMoveMult(map, n.q, n.r, tokElev) + Math.abs(nH - curH);
      if (nextDist > maxDist + 1e-6) continue;
      if (nextDist < (best.get(key) ?? Infinity)) {
        best.set(key, nextDist);
        out.add(key);
        pushHeap({ q: n.q, r: n.r, d: nextDist });
      }
    }
  }
  return out;
}
