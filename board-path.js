// board-path.js — Pathfinding ponderado com altura/LoS, células alcançáveis e cálculo de PA.

import { getMapCells, getNeighbors } from "./board-grid.js?v=20261229o";
import { isStepBlockedByLosWall } from "./board-fog.js?v=20261229o";

export function findCellPathPure(origin, target, cellSet, map, isBlockedFn) {
  const targetKey = `${target.q},${target.r}`;
  if (!cellSet.has(targetKey) || isBlockedFn(map, target.q, target.r)) {
    return null;
  }
  const startKey = `${origin.q},${origin.r}`;
  if (startKey === targetKey) {
    return [{ q: origin.q, r: origin.r }];
  }

  const queue = [{ q: origin.q, r: origin.r }];
  const cameFrom = new Map();
  cameFrom.set(startKey, null);

  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    const curKey = `${current.q},${current.r}`;
    if (curKey === targetKey) {
      const path = [];
      let node = current;
      while (node) {
        path.push(node);
        node = cameFrom.get(`${node.q},${node.r}`);
      }
      path.reverse();
      return path;
    }

    for (const next of getNeighbors(current.q, current.r, map)) {
      const nextKey = `${next.q},${next.r}`;
      if (!cellSet.has(nextKey) || cameFrom.has(nextKey)) continue;
      if (isBlockedFn(map, next.q, next.r)) continue;
      if (isStepBlockedByLosWall(map, current, next)) continue;
      cameFrom.set(nextKey, current);
      queue.push(next);
    }
  }

  return null;
}

export function computePathDistanceMetersPure(path, map, getHeightFn) {
  if (!Array.isArray(path) || path.length < 2) return { totalMeters: 0, climbMeters: 0 };
  const distPer = Math.max(0.01, Number(map?.distPerHex) || 1);
  let totalMeters = 0;
  let climbMeters = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const hA = getHeightFn(map, path[i].q, path[i].r);
    const hB = getHeightFn(map, path[i + 1].q, path[i + 1].r);
    const dh = Math.abs(hB - hA);
    totalMeters += distPer + dh;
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
      const nextDist = cur.d + distPer + Math.abs(nH - curH);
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
