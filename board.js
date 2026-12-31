import {
  ref,
  push,
  set,
  update,
  remove,
  onValue,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { createVfxController } from "./vfx.js?v=20261231j";
import {
  SQRT3,
  COS45,
  HEX_SIZE,
  SQUARE_SIZE,
  ISO_Y_SCALE,
  ELEV_STEP_PX,
  ELEV_MIN,
  ELEV_MAX,
  isValidHexColor,
  normalizeUrl,
  formatDistance,
  clampElevation,
  formatElevLabel,
  offsetToAxial,
  axialToPixel,
  pixelToAxial,
  axialRound,
  hexDistance,
  hexLine,
  traceHexPath,
  getInitials,
  isSquareGrid,
  cellToPlane,
  planeToCell,
  cellDistance,
  cellLine,
  getMapCells,
  getMapBounds,
  getAoeCells,
  getNeighbors,
  segOrient,
  segmentsIntersect,
  distPointToSegment
} from "./board-grid.js?v=20261229o";
import {
  normalizeTilesetUrl,
  getTilesetSize,
  drawAutotileA2Top,
  generateSeededTerrainData
} from "./board-terrain.js?v=20261229o";
import {
  raySegmentHitDist,
  buildVisibilityPolygonPlane,
  isVisionTokenForViewer,
  isStepBlockedByLosWall
} from "./board-fog.js?v=20261229o";
import {
  findCellPathPure,
  computePathDistanceMetersPure,
  computePaForMetersPure,
  computeReachableCellsPure
} from "./board-path.js?v=20261232d";
import {
  getRangePreviewCellsPure,
  getRollsArray,
  formatRollCostsSummary,
  isSheetLinkedToken
} from "./board-rolls.js?v=20261232f";
import {
  getActiveCombatPure,
  isTokenUnavailableInCombatPure,
  getActiveCombatTokenIdPure,
  decrementMapRollAoesPure
} from "./board-combat.js?v=20261228q";
import {
  DEFENSIVE_ACTIONS,
  calcCombatDamage,
  calcBlockDcLoss,
  skillAllowsNaturalDmg,
  calcRangedPrecisionPenalty,
  SKILL_GROUPS,
  sizeToTokenTiles
} from "./rules.js?v=20261233p";
import {
  TRAP_NO_DT_TYPES,
  formatTrapListEntryPure,
  findTrapAtCellPure,
  findAnyTrapAtCellPure,
  findFirstTrapOnPathPure,
  computePushDirectionPure,
  computeNextTrapStatePure,
  removeOnHitTrapsAtCellPure
} from "./board-traps.js?v=20261232c";
import {
  findFirstClimbOnPathPure,
  suggestClimbDtPure,
  computeClimbBonusPure
} from "./board-climb.js?v=20261232c";
import {
  GRAPPLE_BODY_PARTS,
  getGrappleStatsPure,
  computeGrappleContestBonusPure,
  computeGrappleReequilibratePure
} from "./board-grapple.js?v=20261232l";

export const BOARD_STATUSES = [
  { id: "poison", emoji: "🧪", label: "Veneno" },
  { id: "fire", emoji: "🔥", label: "Fogo" },
  { id: "shield", emoji: "🛡️", label: "Escudo" },
  { id: "stun", emoji: "💫", label: "Atordoado" },
  { id: "down", emoji: "💀", label: "Caído" },
  { id: "freeze", emoji: "❄️", label: "Congelado" },
  { id: "shock", emoji: "⚡", label: "Choque" },
  { id: "focus", emoji: "🎯", label: "Foco" },
  { id: "bleed", emoji: "🩸", label: "Sangramento" },
  { id: "ghost", emoji: "👻", label: "Invisível" }
];

export function createBoardController(getContext) {
  const mapsListEl = document.getElementById("board-maps-list");
  const mapsCountEl = document.getElementById("board-maps-count");
  const mapAddBtn = document.getElementById("board-map-add-btn");
  const mapEditBtn = document.getElementById("board-map-edit-btn");
  const editTilesBtn = document.getElementById("board-edit-tiles-btn");
  const canvas = document.getElementById("board-canvas");
  const canvasWrap = document.getElementById("board-canvas-wrap");
  const emptyHintEl = document.getElementById("board-empty-hint");
  const rulerBtn = document.getElementById("board-ruler-btn");
  const aoeBtn = document.getElementById("board-aoe-btn");
  const cameraBtn = document.getElementById("board-camera-btn");
  const preview3dBtn = document.getElementById("board-3d-btn");
  const preview3dOverlayEl = document.getElementById("board-3d-overlay");
  const terrainBtn = document.getElementById("board-terrain-btn");
  const trapsBtn = document.getElementById("board-traps-btn");
  const trapsPanelEl = document.getElementById("board-traps-panel");
  const trapCloseBtn = document.getElementById("trap-panel-close-btn");
  const trapTypeEl = document.getElementById("trap-type");
  const trapRadiusWrapEl = document.getElementById("trap-radius-wrap");
  const trapRadiusEl = document.getElementById("trap-radius");
  const trapDistWrapEl = document.getElementById("trap-dist-wrap");
  const trapDistEl = document.getElementById("trap-dist");
  const trapDtWrapEl = document.getElementById("trap-dt-wrap");
  const trapValWrapEl = document.getElementById("trap-val-wrap");
  const trapSkillWrapEl = document.getElementById("trap-skill-wrap");
  const trapNameEl = document.getElementById("trap-name");
  const trapShapeEl = document.getElementById("trap-shape");
  const trapShapeSizeWrapEl = document.getElementById("trap-shape-size-wrap");
  const trapShapeSizeEl = document.getElementById("trap-shape-size");
  const trapSkillEl = document.getElementById("trap-skill");
  const trapRevealTrapsEl = document.getElementById("trap-reveal-traps");
  const trapRevealTokensEl = document.getElementById("trap-reveal-tokens");
  const trapDtEl = document.getElementById("trap-dt");
  const trapValEl = document.getElementById("trap-val");
  const trapUsesEl = document.getElementById("trap-uses");
  const trapPlaceBtn = document.getElementById("trap-place-btn");
  const trapCancelPlaceBtn = document.getElementById("trap-cancel-place-btn");
  const trapPlaceHintEl = document.getElementById("trap-place-hint");
  const trapListEl = document.getElementById("trap-list");
  const terrainBarEl = document.getElementById("board-terrain-bar");
  const terrainHDecBtn = document.getElementById("terrain-h-dec");
  const terrainHValEl = document.getElementById("terrain-h-val");
  const terrainHIncBtn = document.getElementById("terrain-h-inc");
  const terrainDiffWaterBtn = document.getElementById("terrain-diff-water-btn");
  const terrainDiffSnowBtn = document.getElementById("terrain-diff-snow-btn");
  const terrainDiffCrackedBtn = document.getElementById("terrain-diff-cracked-btn");
  const floorsBarEl = document.getElementById("board-floors-bar");
  const terrainClearBtn = document.getElementById("terrain-clear-btn");
  const terrainGenOpenBtn = document.getElementById("terrain-gen-open-btn");
  const terrainGenBarEl = document.getElementById("board-terrain-gen-bar");
  const terrainGenSeedInput = document.getElementById("terrain-gen-seed");
  const terrainGenBiomeSelect = document.getElementById("terrain-gen-biome");
  const terrainGenRandomBtn = document.getElementById("terrain-gen-random-btn");
  const terrainGenApplyBtn = document.getElementById("terrain-gen-apply-btn");
  const terrainGenCloseBtn = document.getElementById("terrain-gen-close-btn");
  const terrainTilesetBtn = document.getElementById("terrain-tileset-btn");
  const terrainModeHeightBtn = document.getElementById("terrain-mode-height-btn");
  const terrainModePaintBtn = document.getElementById("terrain-mode-paint-btn");
  const terrainToolTileBtn = document.getElementById("terrain-tool-tile-btn");
  const terrainToolLineBtn = document.getElementById("terrain-tool-line-btn");
  const terrainToolRectBtn = document.getElementById("terrain-tool-rect-btn");
  const terrainToolEraseBtn = document.getElementById("terrain-tool-erase-btn");
  const terrainToolStairBtn = document.getElementById("terrain-tool-stair-btn");
  const terrainHeightControlsEl = document.getElementById("terrain-height-controls");
  const tilesetPanelEl = document.getElementById("board-tileset-panel");
  const tilesetCloseBtn = document.getElementById("tileset-panel-close");
  const tilesetUrlInput = document.getElementById("tileset-url-input");
  const tilesetLocalSelect = document.getElementById("tileset-local-select");
  const tilesetAutotileCheck = document.getElementById("tileset-autotile-check");
  const tilesetLayerGroundBtn = document.getElementById("tileset-layer-ground");
  const tilesetLayerPropBtn = document.getElementById("tileset-layer-prop");
  const tilesetSizeSelect = document.getElementById("tileset-size-select");
  const tilesetLoadBtn = document.getElementById("tileset-load-btn");
  const tilesetPickerCanvas = document.getElementById("tileset-picker-canvas");
  const tilesetPickerCtx = tilesetPickerCanvas ? tilesetPickerCanvas.getContext("2d") : null;
  const aoeBar = document.getElementById("board-aoe-bar");
  const aoePresetSelect = document.getElementById("board-aoe-preset");
  const aoePinBtn = document.getElementById("board-aoe-pin-btn");
  const aoeClearZonesBtn = document.getElementById("board-aoe-clear-zones-btn");
  const modeBannerEl = document.getElementById("board-mode-banner");
  const fogBarEl = document.getElementById("board-fog-bar");
  const fogToggleBtn = document.getElementById("board-fog-toggle-btn");
  const fogPaintBtn = document.getElementById("board-fog-paint-btn");
  const losWallBtn = document.getElementById("board-los-wall-btn");
  const fogCoverAllBtn = document.getElementById("board-fog-cover-all-btn");
  const fogClearBtn = document.getElementById("board-fog-clear-btn");
  const losClearBtn = document.getElementById("board-los-clear-btn");
  const rangeClearBtn = document.getElementById("board-range-clear-btn");
  const combatOpenBtn = document.getElementById("board-combat-open-btn");
  const combatPanel = document.getElementById("board-combat-panel");
  const combatRoundLabel = document.getElementById("combat-round-label");
  const combatPrevBtn = document.getElementById("combat-prev-btn");
  const combatNextBtn = document.getElementById("combat-next-btn");
  const combatEndBtn = document.getElementById("combat-end-btn");
  const combatOrderList = document.getElementById("combat-order-list");
  const zoomInBtn = document.getElementById("board-zoom-in");
  const zoomOutBtn = document.getElementById("board-zoom-out");
  const resetViewBtn = document.getElementById("board-reset-view");
  const tokenAddBtn = document.getElementById("board-token-add-btn");
  const folderAddBtn = document.getElementById("board-folder-add-btn");
  const tokensListEl = document.getElementById("board-tokens-list");
  const tokensCountEl = document.getElementById("board-tokens-count");

  const mapModal = document.getElementById("board-map-modal");
  const mapModalTitle = document.getElementById("board-map-modal-title");
  const mapCloseBtn = document.getElementById("board-map-close-btn");
  const mapForm = document.getElementById("board-map-form");
  const mapNameInput = document.getElementById("board-map-name");
  const mapGridTypeInput = document.getElementById("board-map-grid-type");
  const mapOrientInput = document.getElementById("board-map-orientation");
  const mapViewModeInput = document.getElementById("board-map-view-mode");
  const mapColsInput = document.getElementById("board-map-cols");
  const mapRowsInput = document.getElementById("board-map-rows");
  const mapDistInput = document.getElementById("board-map-dist");
  const mapUnitInput = document.getElementById("board-map-unit");
  const mapShowGridInput = document.getElementById("board-map-show-grid");
  const mapGridOpacityInput = document.getElementById("board-map-grid-opacity");
  const mapGridOpacityVal = document.getElementById("board-map-grid-opacity-val");
  const mapBgInput = document.getElementById("board-map-bg");
  const mapBgFlatInput = document.getElementById("board-map-bg-flat");
  const mapBgFlipXInput = document.getElementById("board-map-bg-flip-x");
  const mapBgFlipYInput = document.getElementById("board-map-bg-flip-y");
  const mapErrorEl = document.getElementById("board-map-error");
  const mapDeleteBtn = document.getElementById("board-map-delete-btn");

  const tokenModal = document.getElementById("board-token-modal");
  const tokenModalTitle = document.getElementById("board-token-modal-title");
  const tokenCloseBtn = document.getElementById("board-token-close-btn");
  const tokenForm = document.getElementById("board-token-form");
  const tokenNameInput = document.getElementById("board-token-name");
  const tokenKindInput = document.getElementById("board-token-kind");
  const tokenFolderInput = document.getElementById("board-token-folder");
  const tokenOwnerInput = document.getElementById("board-token-owner");
  const tokenColorInput = document.getElementById("board-token-color");
  const tokenUrlInput = document.getElementById("board-token-url");
  const tokenNoteField = document.getElementById("board-token-note-field");
  const tokenNoteInput = document.getElementById("board-token-note");
  const tokenVisibleInput = document.getElementById("board-token-visible");
  const tokenErrorEl = document.getElementById("board-token-error");
  const tokenDeleteBtn = document.getElementById("board-token-delete-btn");

  const infoModal = document.getElementById("board-info-modal");
  const infoTitleEl = document.getElementById("board-info-title");
  const infoTextEl = document.getElementById("board-info-text");
  const infoCloseBtn = document.getElementById("board-info-close-btn");

  const combatModal = document.getElementById("board-combat-modal");
  const combatCloseBtn = document.getElementById("board-combat-close-btn");
  const combatSetupList = document.getElementById("board-combat-setup-list");
  const combatErrorEl = document.getElementById("board-combat-error");
  const combatStartBtn = document.getElementById("board-combat-start-btn");

  const rollsModal = document.getElementById("board-rolls-modal");
  const rollsTitleEl = document.getElementById("board-rolls-title");
  const rollNewBtn = document.getElementById("board-roll-new-btn");
  const rollsCloseBtn = document.getElementById("board-rolls-close-btn");
  const rollsListEl = document.getElementById("board-rolls-list");

  const rollEditModal = document.getElementById("board-roll-edit-modal");
  const rollEditTitleEl = document.getElementById("board-roll-edit-title");
  const rollEditCloseBtn = document.getElementById("board-roll-edit-close-btn");
  const rollForm = document.getElementById("board-roll-form");
  const rollNameInput = document.getElementById("board-roll-name");
  const rollFormulaInput = document.getElementById("board-roll-formula");
  const rollRangeInput = document.getElementById("board-roll-range");
  const rollRangeTypeInput = document.getElementById("board-roll-range-type");
  const rollPmInput = document.getElementById("board-roll-pm");
  const rollPeInput = document.getElementById("board-roll-pe");
  const rollDcInput = document.getElementById("board-roll-dc");
  const rollPaInput = document.getElementById("board-roll-pa");
  const rollVfxInput = document.getElementById("board-roll-vfx");
  const rollVfxDurInput = document.getElementById("board-roll-vfx-dur");

  const rollConfirmModal = document.getElementById("roll-confirm-modal");
  const rollConfirmTitleEl = document.getElementById("roll-confirm-title");
  const rollConfirmSummaryEl = document.getElementById("roll-confirm-summary");
  const rollConfirmTargetsEl = document.getElementById("roll-confirm-targets");
  const rollConfirmCostsEl = document.getElementById("roll-confirm-costs");
  const rollConfirmBoostWrap = document.getElementById("roll-confirm-boost-wrap");
  const rollConfirmBoostCheck = document.getElementById("roll-confirm-boost-check");
  const rollConfirmBoostText = document.getElementById("roll-confirm-boost-text");
  const rollConfirmPartWrap = document.getElementById("roll-confirm-part-wrap");
  const rollConfirmPartsEl = document.getElementById("roll-confirm-parts");
  const rollConfirmOkBtn = document.getElementById("roll-confirm-ok-btn");
  const rollConfirmCancelBtn = document.getElementById("roll-confirm-cancel-btn");
  const rollConfirmCancelX = document.getElementById("roll-confirm-cancel-x");
  let activeRollConfirmHandler = null;
  let selectedRollConfirmPart = "body";
  const BODY_PART_LABELS = {
    head: "Cabeça",
    body: "Corpo",
    armLeft: "Braço E.",
    armRight: "Braço D.",
    legLeft: "Perna E.",
    legRight: "Perna D."
  };

  if (rollConfirmPartsEl) {
    rollConfirmPartsEl.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-part]");
      if (!btn) return;
      selectedRollConfirmPart = btn.dataset.part || "body";
      rollConfirmPartsEl.querySelectorAll("button[data-part]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
    });
  }

  const vfx = createVfxController();
  const tokenShakes = new Map();
  const tokenDodges = new Map();
  let lastSeenVfxId = "";

  function triggerTokenShake(ids, dur = 460) {
    if (!Array.isArray(ids) || ids.length === 0) return;
    const now = performance.now();
    for (const id of ids) {
      if (!id) continue;
      tokenShakes.set(id, { start: now, dur });
    }
    scheduleRender();
  }

  function triggerTokenDodge(tokenId, fromTok = null, targetTok = null, dur = 520) {
    if (!tokenId) return;
    let vx = 1;
    let vy = 0;
    const map = getActiveMap();
    if (map && fromTok && targetTok) {
      const fP = cellToPlane(Number(fromTok.q) || 0, Number(fromTok.r) || 0, map);
      const tP = cellToPlane(Number(targetTok.q) || 0, Number(targetTok.r) || 0, map);
      const fW = planeToWorld(fP.x, fP.y, map);
      const tW = planeToWorld(tP.x, tP.y, map);
      const dx = tW.x - fW.x;
      const dy = tW.y - fW.y;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        vx = -dy / len;
        vy = dx / len;
      }
    }
    tokenDodges.set(tokenId, { start: performance.now(), dur, vx, vy });
    scheduleRender();
  }

  function getTokenShakeOffset(tokenId) {
    let dx = 0;
    let dy = 0;
    const now = performance.now();
    if (tokenId && tokenShakes.has(tokenId)) {
      const st = tokenShakes.get(tokenId);
      const p = (now - st.start) / st.dur;
      if (p >= 1) {
        tokenShakes.delete(tokenId);
      } else {
        const amp = 6.5 * (1 - p);
        dx += Math.sin(p * Math.PI * 10) * amp;
        dy += Math.cos(p * Math.PI * 14) * amp * 0.35;
      }
    }
    if (tokenId && tokenDodges.has(tokenId)) {
      const dg = tokenDodges.get(tokenId);
      const p = (now - dg.start) / dg.dur;
      if (p >= 1) {
        tokenDodges.delete(tokenId);
      } else {
        const shift = Math.sin(p * Math.PI) * 18;
        dx += dg.vx * shift;
        dy += dg.vy * shift;
      }
    }
    return { dx, dy };
  }

  const tokenFalls = new Map();
  const tokenPopups = new Map();

  function triggerTokenPopup(tokenId, text, color = "#ff7b7b", dur = 2600) {
    if (!tokenId || !text) return;
    tokenPopups.set(tokenId, { text, color, start: performance.now(), dur });
    scheduleRender();
  }

  function isTokenVitalDown(tok) {
    if (!tok) return false;
    if (tok.sheetId && tok.kind !== "prop") {
      const { getSheetById } = getContext();
      const sh = typeof getSheetById === "function" ? getSheetById(tok.sheetId) : null;
      const parts = sh?.health?.parts;
      if (parts && typeof parts === "object") {
        const head = parts.head;
        const body = parts.body;
        const hasVitalMax = (Number(head?.pvMax) > 0) || (Number(body?.pvMax) > 0);
        if (hasVitalMax) {
          return (Number(head?.pvMax) > 0 && Number(head?.pvCur) <= 0) ||
                 (Number(body?.pvMax) > 0 && Number(body?.pvCur) <= 0);
        }
      }
    }
    const b = getNpcBars(tok);
    return b.pvMax > 0 && b.pvCur <= 0;
  }

  function pickRandomFallPart(tok) {
    const keys = ["head", "body", "armLeft", "armRight", "legLeft", "legRight"];
    if (tok && tok.sheetId) {
      const { getSheetById } = getContext();
      const sh = typeof getSheetById === "function" ? getSheetById(tok.sheetId) : null;
      const parts = sh?.health?.parts;
      if (parts && typeof parts === "object") {
        const valid = keys.filter((k) => Number(parts[k]?.pvMax) > 0);
        if (valid.length > 0) return valid[Math.floor(Math.random() * valid.length)];
      }
    }
    return keys[Math.floor(Math.random() * keys.length)];
  }

  function applyFallDamage(tokenId, dropMeters) {
    const dmg = Math.max(1, Math.round(Number(dropMeters) || 0));
    if (dmg < 2 || !tokenId) return;
    const tok = tokens[tokenId];
    if (!tok) return;
    const partKey = pickRandomFallPart(tok);
    const partLabel = BODY_PART_LABELS[partKey] || "Corpo";
    applySheetPartDamage(tok, partKey, dmg);
    const bars = getNpcBars(tok);
    const patch = {};
    let died = false;
    if (bars.pvMax > 0) {
      const nextPv = Math.max(0, bars.pvCur - dmg);
      const nextBars = { ...(tok.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
      tok.bars = nextBars;
      patch.bars = nextBars;
      if ((tok.sheetId && tok.kind !== "prop") ? isTokenVitalDown(tok) : (nextPv <= 0)) {
        died = true;
        const curSt = Array.isArray(tok.statuses) ? [...tok.statuses] : [];
        if (!curSt.includes("down")) {
          curSt.push("down");
          tok.statuses = curSt;
          patch.statuses = curSt;
        }
      }
      saveTokenPatch(tokenId, patch);
    } else if (tok.sheetId && tok.kind !== "prop" && isTokenVitalDown(tok)) {
      died = true;
      const curSt = Array.isArray(tok.statuses) ? [...tok.statuses] : [];
      if (!curSt.includes("down")) {
        curSt.push("down");
        tok.statuses = curSt;
        saveTokenPatch(tokenId, { statuses: curSt });
      }
    }
    const { onCombatLog } = getContext();
    if (typeof onCombatLog === "function") {
      onCombatLog(`💥 ${tok.name || "Token"} sofreu ${dmg} PV de queda em ${partLabel}${died ? " · CAÍDO (X)" : ""}!`);
    }
    if (died) {
      triggerTokenShake([tokenId], 650);
      triggerTokenPopup(tokenId, `-${dmg} PV · ${partLabel} · CAÍDO`, "#ff5252", 3200);
    } else {
      triggerTokenPopup(tokenId, `-${dmg} PV · ${partLabel} (Queda)`, "#ff8585", 2800);
    }
  }

  function triggerTokenFall(tokenId, fromYOff, dur = 480) {
    if (!tokenId) return;
    tokenFalls.set(tokenId, { start: performance.now(), dur, fromYOff });
    scheduleRender();
  }

  function getTokenFallOffset(tokenId) {
    if (!tokenId || !tokenFalls.has(tokenId)) return 0;
    const st = tokenFalls.get(tokenId);
    const p = (performance.now() - st.start) / st.dur;
    if (p >= 1) {
      tokenFalls.delete(tokenId);
      triggerTokenShake([tokenId], 520);
      return 0;
    }
    // Curva de gravidade (ease-in quadrático)
    return st.fromYOff * (1 - p * p);
  }

  const VFX_AOE_COLORS = {
    heal:     { fill: "rgba(95, 225, 145, 0.24)", stroke: "rgba(130, 250, 175, 0.80)" },
    bomb:     { fill: "rgba(255, 125, 45, 0.28)", stroke: "rgba(255, 190, 95, 0.85)" },
    shot:     { fill: "rgba(245, 215, 120, 0.22)", stroke: "rgba(255, 235, 160, 0.78)" },
    fire:     { fill: "rgba(255, 95, 30, 0.30)", stroke: "rgba(255, 170, 75, 0.88)" },
    water:    { fill: "rgba(70, 185, 245, 0.26)", stroke: "rgba(130, 220, 255, 0.85)" },
    wind:     { fill: "rgba(180, 240, 230, 0.22)", stroke: "rgba(210, 250, 242, 0.78)" },
    earth:    { fill: "rgba(145, 105, 65, 0.30)", stroke: "rgba(195, 155, 105, 0.82)" },
    holy:     { fill: "rgba(255, 235, 145, 0.26)", stroke: "rgba(255, 248, 200, 0.88)" },
    darkness: { fill: "rgba(105, 40, 165, 0.32)", stroke: "rgba(185, 115, 250, 0.85)" },
    electric: { fill: "rgba(120, 220, 255, 0.26)", stroke: "rgba(215, 245, 255, 0.90)" },
    ice:      { fill: "rgba(155, 225, 255, 0.28)", stroke: "rgba(215, 248, 255, 0.90)" },
    invoc:    { fill: "rgba(185, 115, 245, 0.26)", stroke: "rgba(240, 205, 140, 0.85)" },
    slash:    { fill: "rgba(235, 75, 70, 0.24)", stroke: "rgba(255, 175, 165, 0.82)" },
    slam:     { fill: "rgba(210, 165, 105, 0.28)", stroke: "rgba(245, 210, 155, 0.85)" },
    perf:     { fill: "rgba(245, 130, 90, 0.24)", stroke: "rgba(255, 200, 165, 0.82)" }
  };

  function decrementMapRollAoes(map) {
    if (!map) return;
    const { changed, next } = decrementMapRollAoesPure(map.activeRollAoes);
    if (!changed) return;
    map.activeRollAoes = next;
    if (maps[map.id]) maps[map.id].activeRollAoes = next;
    const { db } = getContext();
    if (db) {
      set(ref(db, getBoardPath(`maps/${map.id}/activeRollAoes`)), next).catch(() => {});
    }
  }
  const rollErrorEl = document.getElementById("board-roll-error");

  const ctxMenu = document.getElementById("board-context-menu");
  const actionMenuEl = document.getElementById("board-action-menu");
  const tokenBarsModal = document.getElementById("token-bars-modal");
  const tokenBarsTitle = document.getElementById("token-bars-title");
  const tokenBarsCloseBtn = document.getElementById("token-bars-close-btn");
  const tokenBarsForm = document.getElementById("token-bars-form");
  const npcPvCurInput = document.getElementById("npc-pv-cur");
  const npcPvMaxInput = document.getElementById("npc-pv-max");
  const npcPmCurInput = document.getElementById("npc-pm-cur");
  const npcPmMaxInput = document.getElementById("npc-pm-max");
  const npcPeCurInput = document.getElementById("npc-pe-cur");
  const npcPeMaxInput = document.getElementById("npc-pe-max");
  const npcDcCurInput = document.getElementById("npc-dc-cur");
  const npcDcMaxInput = document.getElementById("npc-dc-max");
  let editingBarsTokenId = null;
  const npcBarHitboxes = [];
  const npcBodyHitboxes = [];
  let tokenBodyPopoverEl = null;

  const ctx = canvas.getContext("2d");
  const fogCanvas = document.createElement("canvas");
  const fogCtx = fogCanvas.getContext("2d");
  const imageCache = new Map();

  let unsubscribeBoard = null;
  let activeMapId = null;
  let localViewedMapId = null;
  let maps = {};
  let tokens = {};
  let customFolders = {};
  const collapsedFolders = new Set();
  let editingMapId = null;
  let editingTokenId = null;
  let selectedTokenId = null;
  let hoveredTokenId = null;
  let copiedTokenTemplate = null;

  let camX = 0;
  let camY = 0;
  let zoom = 1;
  let isPanning = false;
  let panStartX = 0;
  let panStartY = 0;
  let panOriginX = 0;
  let panOriginY = 0;

  let draggingToken = null;
  let dragMoved = false;
  let dragTargetHex = null;
  let dragTrail = [];

  let isEditingTiles = false;
  let isPaintingTiles = false;
  let paintActionBlock = true;
  let paintedKeysDirty = false;
  let draftBlockedCells = null;

  let isRulerMode = false;
  let isMeasuring = false;
  let rulerOrigin = null;
  let rulerTarget = null;
  let rulerTrail = [];

  let isAoeMode = false;
  let aoeShape = "circle";
  let isAoePinMode = false;
  let aoePreset = "area";
  let isDrawingAoe = false;
  let aoeOrigin = null;
  let aoeTarget = null;

  const ZONE_PRESETS = {
    area:  { label: "Área",      emoji: "",   fill: "rgba(224, 110, 82, 0.28)", stroke: "rgba(240, 190, 150, 0.65)" },
    fire:  { label: "Fogo",      emoji: "🔥", fill: "rgba(230, 92, 42, 0.34)",  stroke: "rgba(255, 165, 92, 0.85)" },
    smoke: { label: "Fumaça",    emoji: "💨", fill: "rgba(155, 155, 155, 0.36)", stroke: "rgba(210, 210, 210, 0.72)" },
    trap:  { label: "Armadilha", emoji: "⚠",  fill: "rgba(215, 178, 52, 0.32)", stroke: "rgba(245, 215, 100, 0.85)" },
    acid:  { label: "Ácido",     emoji: "☠",  fill: "rgba(110, 196, 66, 0.30)", stroke: "rgba(162, 232, 114, 0.8)" },
    ice:   { label: "Gelo",      emoji: "❄",  fill: "rgba(96, 178, 224, 0.30)", stroke: "rgba(168, 220, 250, 0.82)" }
  };

  let isPaintingZoneTiles = false;
  let zonePaintActionAdd = true;
  let zonePaintDirty = false;
  let draftZoneTiles = null;

  let isFogPaintMode = false;
  let isPaintingFog = false;
  let fogPaintActionCover = true;
  let fogPaintDirty = false;
  let draftFogTiles = null;

  let isLosWallMode = false;
  let isDrawingLosWall = false;
  let losWallStart = null;
  let losWallEnd = null;

  const TERRAIN_PALETTE = {
    grass:  { top: "#4f7d46", sideL: "#3d6336", sideR: "#2c4927", stroke: "rgba(20, 32, 18, 0.55)" },
    meadow: { top: "#7ba65b", sideL: "#618546", sideR: "#486634", stroke: "rgba(32, 46, 22, 0.55)" },
    dirt:   { top: "#6e4f35", sideL: "#563d28", sideR: "#3e2c1d", stroke: "rgba(28, 20, 14, 0.55)" },
    sand:   { top: "#a98860", sideL: "#886d4c", sideR: "#675238", stroke: "rgba(42, 32, 20, 0.55)" },
    stone:  { top: "#6b6e70", sideL: "#525557", sideR: "#3b3e40", stroke: "rgba(22, 24, 26, 0.55)" },
    water:  { top: "#3e6e94", sideL: "#2f5675", sideR: "#213f57", stroke: "rgba(16, 32, 48, 0.55)" },
    none:   { top: "rgba(0,0,0,0)", sideL: "rgba(0,0,0,0)", sideR: "rgba(0,0,0,0)", stroke: "rgba(240, 190, 150, 0.48)" }
  };

  let isTerrainMode = false;
  let isTrapsMode = false;
  let trapPlaceStep = null; // null | "cell" | "origin"
  let pendingTrapCell = null;
  let pendingTrapMove = null;
  let trapBarEl = null;
  let terrainColor = "grass";
  let terrainDiffBrush = null; // null | "water" | "snow" | "cracked"
  let terrainHeight = 0;
  let isPaintingTerrain = false;
  let terrainPaintAdd = true;
  let terrainDirty = false;
  let draftTerrain = null;
  let useTilesetBrush = false;
  let useAutotileA2 = false;
  let tilesetLayerMode = "ground"; // "ground" | "prop"
  let terrainEditMode = "height"; // "height" | "paint"
  let terrainBrushTool = "tile"; // "tile" | "line" | "rect" | "stair"
  let terrainEraseMode = false;
  let stairPlaceCell = null;
  let stairHoverDir = 0; // 0:+q, 1:+r, 2:-q, 3:-r
  let terrainShapeStart = null;
  let terrainShapeEnd = null;
  let terrainHoverCell = null;
  const terrainUndoStack = []; // até 15 passos de Ctrl+Z
  const TERRAIN_UNDO_MAX = 15;

  function pushTerrainUndo(map) {
    if (!map) return;
    terrainUndoStack.push({
      mapId: map.id,
      terrain: JSON.parse(JSON.stringify(map.terrain || {})),
      terrainProps: JSON.parse(JSON.stringify(map.terrainProps || {}))
    });
    if (terrainUndoStack.length > TERRAIN_UNDO_MAX) {
      terrainUndoStack.shift();
    }
  }

  function undoTerrainEdit() {
    const { isGm } = getContext();
    const map = getActiveMap();
    if (!isGm || !map) return false;
    for (let i = terrainUndoStack.length - 1; i >= 0; i--) {
      if (terrainUndoStack[i].mapId === map.id) {
        const snap = terrainUndoStack.splice(i, 1)[0];
        if (maps[map.id]) {
          maps[map.id].terrain = snap.terrain;
          maps[map.id].terrainProps = snap.terrainProps;
        }
        commitTerrain(map.id, snap.terrain);
        commitTerrainProps(map.id, snap.terrainProps);
        scheduleRender();
        return true;
      }
    }
    return false;
  }
  let selectedTileX = 0;
  let selectedTileY = 0;
  let draftTerrainProps = null;

  let isCameraMode = false;
  let is3dPreview = false;
  let preview3dCtrl = null;
  let isOrbiting = false;
  let orbitMoved = false;
  let camYaw = Math.PI / 4;
  let camTilt = ISO_Y_SCALE;
  let orbitStartX = 0;
  let orbitStartY = 0;
  let orbitStartYaw = Math.PI / 4;
  let orbitStartTilt = ISO_Y_SCALE;
  let orbitPivotPlane = { x: 0, y: 0 };
  const CAM_STATE_KEY = "mesarpg_cam_state_v1";
  let savedCamStates = {};
  try {
    const rawCam = localStorage.getItem(CAM_STATE_KEY);
    if (rawCam) savedCamStates = JSON.parse(rawCam) || {};
  } catch {
    savedCamStates = {};
  }

  function saveCamStateForMap(mapId) {
    if (!mapId) return;
    savedCamStates[mapId] = { yaw: camYaw, tilt: camTilt };
    try {
      localStorage.setItem(CAM_STATE_KEY, JSON.stringify(savedCamStates));
    } catch {}
  }

  let pendingGrapplePick = null; // { kind: "move" | "throw", attackerId, defenderId, maxDist, reachable }
  let pendingMovingAttack = null; // { tokenId, mapId, maxDist, evalRes }
  let pendingMovingAttackRun = null; // { attackerId, targetId, map, destCell, passPath, bonus }
  const tokenDashTrails = []; // [{ color, points: [{x,y}], startedAt, dur }]
  let playerMoveTokenId = null;
  let playerMoveReachable = new Set();
  let playerMoveIsTactical = false;
  let enemyZocCells = new Set();
  const tacticalUsedRoundByToken = new Map();
  let playerPaRemaining = 3;
  let playerPaLocked = false;
  let playerMoveCombo = false;
  let movingAttackReady = false; // Liberado após 1 PA de Move; travado novamente ao usar Ataque em Movimento
  let lastPaTurnSig = "";
  let autoEndTurnTimer = null;

  let pathModeTokenId = null;
  let pathWaypoints = [];
  let pathPreview = [];
  let pathLayerSegments = [];
  let pathHoverCell = null;
  const tokenWalkAnims = new Map();

  const FOG_EXPLORED_KEY = "mesarpg_fog_explored_v1";
  let fogExploredAll = {};
  try {
    const raw = localStorage.getItem(FOG_EXPLORED_KEY);
    if (raw) fogExploredAll = JSON.parse(raw) || {};
  } catch {
    fogExploredAll = {};
  }
  let cachedVisSig = "";
  let cachedVisSet = new Set();

  let rafPending = false;
  const tilePulses = [];

  let combatDraftItems = [];
  let lastTurnSignature = "";
  let activeRollsTokenId = null;
  let editingRollId = null;
  let rangePreview = null;
  let pendingTargetRoll = null;
  let rangeHoverCell = null;

  let localState = {
    activeMapId: null,
    maps: {},
    tokens: {},
    folders: {}
  };

  function setViewingMapPresence(mapId) {
    const { db, roomKey, authorId } = getContext();
    if (!db || !roomKey || !authorId) return;
    update(ref(db, `rooms/${roomKey}/users/${authorId}`), {
      viewingMapId: mapId || ""
    }).catch(() => {});
  }

  function getActiveMap() {
    if (!activeMapId || !maps[activeMapId]) return null;
    return { id: activeMapId, ...maps[activeMapId] };
  }

  function getBoardPath(sub = "") {
    const { roomKey } = getContext();
    return sub ? `rooms/${roomKey}/board/${sub}` : `rooms/${roomKey}/board`;
  }

  function traceCellPath(cx, cy, sizePad, map) {
    if (isSquareGrid(map)) {
      const half = SQUARE_SIZE / 2 - sizePad;
      ctx.beginPath();
      ctx.rect(cx - half, cy - half, half * 2, half * 2);
      ctx.closePath();
      return;
    }
    const orientation = map?.orientation === "flat-top" ? "flat-top" : "pointy-top";
    traceHexPath(ctx, cx, cy, HEX_SIZE - sizePad, orientation);
  }

  function scheduleRender() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      render();
      if (tilePulses.length > 0 || tokenFalls.size > 0 || tokenShakes.size > 0 || tokenDodges.size > 0 || tokenPopups.size > 0) {
        scheduleRender();
      }
    });
  }

  function addTilePulse(q, r, blocked) {
    tilePulses.push({
      q,
      r,
      blocked,
      start: performance.now(),
      duration: 280
    });
    scheduleRender();
  }

  function loadImage(url) {
    const safeUrl = normalizeTilesetUrl(url);
    if (!safeUrl) return null;
    if (imageCache.has(safeUrl)) {
      const entry = imageCache.get(safeUrl);
      return entry.loaded ? entry.img : null;
    }
    const img = new Image();
    img.referrerPolicy = "no-referrer";
    const entry = { img, loaded: false, failed: false };
    imageCache.set(safeUrl, entry);
    img.addEventListener("load", () => {
      entry.loaded = true;
      scheduleRender();
      if (tilesetPanelEl && !tilesetPanelEl.hidden) renderTilesetPicker();
    });
    img.addEventListener("error", () => {
      entry.failed = true;
      if (tilesetPanelEl && !tilesetPanelEl.hidden) renderTilesetPicker();
    });
    img.src = safeUrl.startsWith("./") ? encodeURI(safeUrl) : safeUrl;
    return null;
  }

  function screenToWorld(sx, sy) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (sx - rect.width / 2) / zoom + camX,
      y: (sy - rect.height / 2) / zoom + camY
    };
  }

  function drawPixelFogLayer(map, cells, isIso, rect, dpr) {
    const { isGm, authorId } = getContext();
    const fogEnabled = Boolean(map.fogEnabled);
    if (!fogEnabled && !(isGm && isFogPaintMode)) return;

    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (fogCanvas.width !== targetW || fogCanvas.height !== targetH) {
      fogCanvas.width = targetW;
      fogCanvas.height = targetH;
    }

    const walls = map.losWalls && typeof map.losWalls === "object" ? Object.values(map.losWalls) : [];
    const tileSpacing = isSquareGrid(map) ? SQUARE_SIZE : HEX_SIZE * SQRT3;
    const fogObj = getFogTilesObj(map);

    // Fontes de luz: tokens visíveis + fogos fixados
    const lights = [];
    for (const [id, t] of Object.entries(tokens)) {
      if (!t || t.mapId !== map.id || t.onMap === false) continue;
      if (!isVisionTokenForViewer(t, isGm, authorId)) continue;
      const anim = tokenWalkAnims.get(id);
      let px = 0;
      let py = 0;
      if (anim && Array.isArray(anim.path) && anim.path.length >= 2) {
        const elapsed = performance.now() - anim.startedAt;
        const totalSegs = anim.path.length - 1;
        const posF = Math.max(0, Math.min(totalSegs, elapsed / anim.stepMs));
        const segIdx = Math.min(totalSegs - 1, Math.floor(posF));
        const frac = posF - segIdx;
        const pA = cellToPlane(anim.path[segIdx].q, anim.path[segIdx].r, map);
        const pB = cellToPlane(anim.path[segIdx + 1].q, anim.path[segIdx + 1].r, map);
        px = pA.x + (pB.x - pA.x) * frac;
        py = pA.y + (pB.y - pA.y) * frac;
      } else {
        const p = cellToPlane(Number(t.q) || 0, Number(t.r) || 0, map);
        px = p.x;
        py = p.y;
      }
      const rTiles = Math.max(0, Number(t.vision) || 0);
      const tH = getCellTerrainHeight(map, Number(t.q) || 0, Number(t.r) || 0);
      lights.push({ px, py, h: tH, radiusPlane: (rTiles + 0.55) * tileSpacing });
    }

    const zoneTiles = map.zoneTiles && typeof map.zoneTiles === "object" ? map.zoneTiles : {};
    for (const [k, preset] of Object.entries(zoneTiles)) {
      if (preset !== "fire") continue;
      const [qs, rs] = k.split(",");
      const fq = Number(qs) || 0;
      const fr = Number(rs) || 0;
      const p = cellToPlane(fq, fr, map);
      lights.push({ px: p.x, py: p.y, h: getCellTerrainHeight(map, fq, fr), radiusPlane: 1.65 * tileSpacing });
    }

    const liveVis = computeLiveVisibleSet(map, cells);
    if (!isGm && lights.length > 0 && liveVis.size > 0) {
      addFogExploredKeys(map, liveVis);
    }
    const exploredSet = getFogExploredForMap(map);

    fogCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fogCtx.clearRect(0, 0, rect.width, rect.height);
    fogCtx.globalCompositeOperation = "source-over";

    // Preenchimento base da escuridão (cobrindo mapa, grid e terreno inteiro)
    const baseAlpha = isGm ? (fogEnabled ? 0.5 : 0.0) : (fogEnabled ? 0.96 : 0);
    if (baseAlpha > 0) {
      fogCtx.fillStyle = `rgba(4, 3, 3, ${baseAlpha})`;
      fogCtx.fillRect(0, 0, rect.width, rect.height);
    }

    fogCtx.save();
    fogCtx.translate(rect.width / 2, rect.height / 2);
    fogCtx.scale(zoom, zoom);
    fogCtx.translate(-camX, -camY);

    // Áreas pintadas manualmente pelo GM (ex.: quando só usa Pintar névoa sem visão)
    if (isGm && isFogPaintMode) {
      fogCtx.save();
      if (isIso) applyPlaneTransform(fogCtx, map);
      fogCtx.fillStyle = "rgba(4, 3, 3, 0.55)";
      for (const cell of cells) {
        if (!fogObj[`${cell.q},${cell.r}`]) continue;
        const pos = cellToPlane(cell.q, cell.r, map);
        traceCellPath(pos.x, pos.y, -1.5, map);
        fogCtx.fill();
      }
      fogCtx.restore();
    }

    // Recorte uniforme de memória explorada usando os polígonos exatos dos tiles (zero bolinhas sobrepostas!) e altura do terreno
    if (!isGm && fogEnabled && lights.length > 0 && exploredSet.size > 0) {
      const effTiltExp = isIso ? getEffectiveCamAngles(map).tilt : 1;
      const elevProjExp = isIso ? Math.sqrt(Math.max(0, 1 - effTiltExp * effTiltExp)) / Math.sqrt(0.75) : 0;
      fogCtx.save();
      fogCtx.globalCompositeOperation = "destination-out";
      fogCtx.fillStyle = "rgba(0, 0, 0, 0.38)";
      for (const key of exploredSet) {
        if (fogObj[key]) continue;
        const [qs, rs] = key.split(",");
        const eq = Number(qs) || 0;
        const er = Number(rs) || 0;
        const th = getCellTerrainHeight(map, eq, er);
        const yOff = isIso ? -th * ELEV_STEP_PX * elevProjExp : 0;
        const pts = getCellCornerPlanePoints(eq, er, map).map((pt) => planeToWorld(pt.x, pt.y, map));
        fogCtx.beginPath();
        pts.forEach((pt, idx) => {
          if (idx === 0) fogCtx.moveTo(pt.x, pt.y + yOff);
          else fogCtx.lineTo(pt.x, pt.y + yOff);
        });
        fogCtx.closePath();
        fogCtx.fill();
      }
      fogCtx.restore();
    }

    // Recorte circular real em pixels com raycast contra paredes de LoS + altura do terreno!
    if (fogEnabled && lights.length > 0) {
      const effTiltFog = isIso ? getEffectiveCamAngles(map).tilt : 1;
      const elevProjFog = isIso ? Math.sqrt(Math.max(0, 1 - effTiltFog * effTiltFog)) / Math.sqrt(0.75) : 0;
      fogCtx.globalCompositeOperation = "destination-out";
      for (const l of lights) {
        const yOff = isIso ? -(l.h || 0) * ELEV_STEP_PX * elevProjFog : 0;
        const poly = buildVisibilityPolygonPlane(l.px, l.py, l.radiusPlane, walls, 96);
        fogCtx.save();
        fogCtx.translate(0, yOff);
        if (isIso) applyPlaneTransform(fogCtx, map);
        fogCtx.beginPath();
        poly.forEach((pt, idx) => {
          if (idx === 0) fogCtx.moveTo(pt.x, pt.y);
          else fogCtx.lineTo(pt.x, pt.y);
        });
        fogCtx.closePath();
        fogCtx.clip();

        const grad = fogCtx.createRadialGradient(l.px, l.py, 0, l.px, l.py, l.radiusPlane);
        grad.addColorStop(0, "rgba(0, 0, 0, 1)");
        grad.addColorStop(0.76, "rgba(0, 0, 0, 1)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        fogCtx.fillStyle = grad;
        fogCtx.beginPath();
        fogCtx.arc(l.px, l.py, l.radiusPlane, 0, Math.PI * 2);
        fogCtx.fill();
        fogCtx.restore();
      }
    }

    fogCtx.restore();

    // Desenha a camada inteira de névoa sobre o canvas principal
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(fogCanvas, 0, 0);
    ctx.restore();
  }

  function resizeCanvas() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.floor(rect.width * dpr);
    const height = Math.floor(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  function isIsoMode(map) {
    return Boolean(map && (map.viewMode === "iso" || map.viewMode === "iso34"));
  }

  function defaultCamAngles(map) {
    if (!map) return { yaw: 0, tilt: 1 };
    if (map.viewMode === "iso34") return { yaw: Math.PI / 4, tilt: ISO_Y_SCALE };
    if (map.viewMode === "iso") return { yaw: 0, tilt: ISO_Y_SCALE };
    return { yaw: 0, tilt: 1 };
  }

  function getEffectiveCamAngles(map) {
    if (isIsoMode(map)) {
      return { yaw: camYaw, tilt: camTilt };
    }
    return defaultCamAngles(map);
  }

  function loadCamAnglesForMap(map = getActiveMap()) {
    if (!map) return;
    const saved = savedCamStates[map.id];
    if (isIsoMode(map) && saved && Number.isFinite(saved.yaw) && Number.isFinite(saved.tilt)) {
      camYaw = saved.yaw;
      camTilt = Math.max(0.06, Math.min(1.0, saved.tilt));
    } else {
      resetCamAnglesToMap(map);
    }
  }

  function resetCamAnglesToMap(map = getActiveMap()) {
    const def = defaultCamAngles(map);
    camYaw = def.yaw;
    camTilt = def.tilt;
  }

  function applyPlaneTransform(context, map) {
    const { yaw, tilt } = getEffectiveCamAngles(map);
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    context.transform(c, tilt * s, -s, tilt * c, 0, 0);
  }

  function planeToWorld(px, py, map) {
    if (!map) return { x: px, y: py };
    if (isIsoMode(map)) {
      const { yaw, tilt } = getEffectiveCamAngles(map);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      return { x: px * c - py * s, y: (px * s + py * c) * tilt };
    }
    return { x: px, y: py };
  }

  function worldToPlane(wx, wy, map) {
    if (!map) return { x: wx, y: wy };
    if (isIsoMode(map)) {
      const { yaw, tilt } = getEffectiveCamAngles(map);
      const safeTilt = Math.max(0.04, tilt);
      const c = Math.cos(yaw);
      const s = Math.sin(yaw);
      const rx = wx;
      const ry = wy / safeTilt;
      return {
        x: rx * c + ry * s,
        y: -rx * s + ry * c
      };
    }
    return { x: wx, y: wy };
  }

  function getProjectedBounds(bounds, map) {
    const corners = [
      planeToWorld(bounds.minX, bounds.minY, map),
      planeToWorld(bounds.maxX, bounds.minY, map),
      planeToWorld(bounds.maxX, bounds.maxY, map),
      planeToWorld(bounds.minX, bounds.maxY, map)
    ];
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const c of corners) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2
    };
  }

  function getTokenSizeTiles(token) {
    const raw = Number(token?.sizeTiles);
    if (raw === 0.5) return 0.5;
    const n = Math.round(raw);
    if (n >= 1 && n <= 4) return n;
    return 1;
  }

  function getTokenFootprintCells(token, map, overrideQ = null, overrideR = null) {
    const q = overrideQ !== null ? Number(overrideQ) : (Number(token?.q) || 0);
    const r = overrideR !== null ? Number(overrideR) : (Number(token?.r) || 0);
    const size = getTokenSizeTiles(token);
    if (size <= 1) return [{ q, r }];
    const out = [];
    if (isSquareGrid(map)) {
      // Ímpares (3x3) ficam centrados em (q, r); pares (2x2, 4x4) usam (q, r) como canto sup-esq e o centro cai na interseção!
      const offset = size % 2 === 1 ? -Math.floor(size / 2) : 0;
      for (let dq = 0; dq < size; dq++) {
        for (let dr = 0; dr < size; dr++) {
          out.push({ q: q + offset + dq, r: r + offset + dr });
        }
      }
      return out;
    }
    const { cells } = getMapCells(map);
    const origin = { q, r };
    const radius = size >= 4 ? 2 : 1;
    for (const c of cells) {
      if (cellDistance(origin, c, map) <= radius) out.push(c);
    }
    return out.length > 0 ? out : [{ q, r }];
  }

  function tokenToCellDistance(tok, cell, map) {
    if (!tok || !cell || !map) return Infinity;
    const foot = getTokenFootprintCells(tok, map);
    let best = Infinity;
    for (const fc of foot) {
      const d = cellDistance(fc, cell, map);
      if (d < best) best = d;
    }
    return best;
  }

  function tokenToTokenDistance(tokA, tokB, map) {
    if (!tokA || !tokB || !map) return Infinity;
    const footA = getTokenFootprintCells(tokA, map);
    const footB = getTokenFootprintCells(tokB, map);
    let best = Infinity;
    for (const fa of footA) {
      for (const fb of footB) {
        const d = cellDistance(fa, fb, map);
        if (d < best) best = d;
      }
    }
    return best;
  }

  function snapPointerToTokenAnchor(worldX, worldY, token, map) {
    const plane = worldToPlane(worldX, worldY, map);
    const size = getTokenSizeTiles(token);
    if (isSquareGrid(map) && size >= 2 && size % 2 === 0) {
      const shift = ((size - 1) / 2) * SQUARE_SIZE;
      return planeToCell(plane.x - shift, plane.y - shift, map);
    }
    return planeToCell(plane.x, plane.y, map);
  }

  function canPlaceTokenAt(token, anchorQ, anchorR, map, ignoreTokenId = null) {
    if (!token || !map) return false;
    const { cellSet } = getMapCells(map);
    const foot = getTokenFootprintCells(token, map, anchorQ, anchorR);
    const exclId = ignoreTokenId !== null ? ignoreTokenId : token.id;
    for (const fc of foot) {
      if (!cellSet.has(`${fc.q},${fc.r}`)) return false;
      if (isCellBlocked(map, fc.q, fc.r)) return false;
      if (isHexOccupied(map.id, fc.q, fc.r, exclId)) return false;
    }
    return true;
  }

  function getTokenVisualPlaneOffset(token, map) {
    if (!token || !map || !isSquareGrid(map)) return { dx: 0, dy: 0 };
    const size = getTokenSizeTiles(token);
    if (size >= 2 && size % 2 === 0) {
      const shift = ((size - 1) / 2) * SQUARE_SIZE;
      return { dx: shift, dy: shift };
    }
    return { dx: 0, dy: 0 };
  }

  function getTokenAnchorWorld(token, map) {
    if (!map) return { x: 0, y: 0 };
    const anim = token && token.id ? tokenWalkAnims.get(token.id) : null;
    if (anim && Array.isArray(anim.path) && anim.path.length >= 2) {
      const elapsed = performance.now() - anim.startedAt;
      const totalSegs = anim.path.length - 1;
      const posF = Math.max(0, Math.min(totalSegs, elapsed / anim.stepMs));
      const segIdx = Math.min(totalSegs - 1, Math.floor(posF));
      const frac = posF - segIdx;
      const vOff = getTokenVisualPlaneOffset(token, map);
      const pA = cellToPlane(anim.path[segIdx].q, anim.path[segIdx].r, map);
      const pB = cellToPlane(anim.path[segIdx + 1].q, anim.path[segIdx + 1].r, map);
      const ix = pA.x + (pB.x - pA.x) * frac + vOff.dx;
      const iy = pA.y + (pB.y - pA.y) * frac + vOff.dy;
      if (posF >= totalSegs) {
        tokenWalkAnims.delete(token.id);
      }
      return planeToWorld(ix, iy, map);
    }
    const foot = getTokenFootprintCells(token, map);
    let sx = 0;
    let sy = 0;
    for (const c of foot) {
      const p = cellToPlane(c.q, c.r, map);
      sx += p.x;
      sy += p.y;
    }
    const cx = foot.length > 0 ? sx / foot.length : 0;
    const cy = foot.length > 0 ? sy / foot.length : 0;
    return planeToWorld(cx, cy, map);
  }

  function getTokenRadius(token, map) {
    const size = getTokenSizeTiles(token);
    if (size === 0.5) return isSquareGrid(map) ? SQUARE_SIZE * 0.25 : HEX_SIZE * 0.42;
    if (size <= 1) return HEX_SIZE * 0.72;
    if (isSquareGrid(map)) {
      return (size * SQUARE_SIZE) * 0.45;
    }
    return HEX_SIZE * (size >= 4 ? 2.45 : size === 3 ? 1.75 : 1.32);
  }

  function getNpcBars(token) {
    const b = token?.bars && typeof token.bars === "object" ? token.bars : {};
    return {
      pvCur: Number.isFinite(Number(b.pvCur)) ? Number(b.pvCur) : 0,
      pvMax: Math.max(0, Number.isFinite(Number(b.pvMax)) ? Number(b.pvMax) : 0),
      pmCur: Number.isFinite(Number(b.pmCur)) ? Number(b.pmCur) : 0,
      pmMax: Math.max(0, Number.isFinite(Number(b.pmMax)) ? Number(b.pmMax) : 0),
      peCur: Number.isFinite(Number(b.peCur)) ? Number(b.peCur) : 0,
      peMax: Math.max(0, Number.isFinite(Number(b.peMax)) ? Number(b.peMax) : 0),
      dcCur: Number.isFinite(Number(b.dcCur)) ? Number(b.dcCur) : 0,
      dcMax: Math.max(0, Number.isFinite(Number(b.dcMax)) ? Number(b.dcMax) : 0)
    };
  }

  let tokenBodyPopoverState = null;

  function buildTokenBodySvg(parts) {
    const partInfo = (key, label) => {
      const p = parts[key] || {};
      const cur = Number(p.pvCur) || 0;
      const max = Math.max(0, Number(p.pvMax) || 0);
      const rd = Number(p.rdBase) || 0;
      const pct = max > 0 ? Math.max(0, Math.min(1, cur / max)) : 1;
      const color = max <= 0 ? "#8a8078" : pct <= 0 ? "#5c5754" : pct < 0.35 ? "#ff6b6b" : pct < 0.7 ? "#f5c84c" : "#5ad484";
      return { key, label, cur, max, rd, color };
    };
    const head = partInfo("head", "Cabeça");
    const body = partInfo("body", "Corpo");
    const armL = partInfo("armLeft", "Braço E.");
    const armR = partInfo("armRight", "Braço D.");
    const legL = partInfo("legLeft", "Perna E.");
    const legR = partInfo("legRight", "Perna D.");

    return {
      list: [head, body, armL, armR, legL, legR],
      svg: `
      <svg viewBox="0 0 238 128" width="340" height="183" style="display:block;max-width:100%;height:auto;margin:4px auto 0;">
        <!-- Linhas guia coloridas -->
        <line x1="119" y1="21" x2="152" y2="14" stroke="${head.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <line x1="119" y1="54" x2="152" y2="48" stroke="${body.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <line x1="94" y1="50" x2="66" y2="44" stroke="${armL.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <line x1="144" y1="50" x2="156" y2="74" stroke="${armR.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <line x1="109" y1="98" x2="66" y2="96" stroke="${legL.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <line x1="129" y1="98" x2="156" y2="108" stroke="${legR.color}" stroke-width="1.3" stroke-dasharray="2,2"/>
        <!-- Silhueta do boneco -->
        <circle cx="119" cy="21" r="11" fill="${head.color}" fill-opacity="0.32" stroke="${head.color}" stroke-width="2"/>
        <rect x="105" y="35" width="28" height="38" rx="6" fill="${body.color}" fill-opacity="0.32" stroke="${body.color}" stroke-width="2"/>
        <rect x="90" y="38" width="12" height="34" rx="5" fill="${armL.color}" fill-opacity="0.32" stroke="${armL.color}" stroke-width="2"/>
        <rect x="136" y="38" width="12" height="34" rx="5" fill="${armR.color}" fill-opacity="0.32" stroke="${armR.color}" stroke-width="2"/>
        <rect x="104" y="76" width="13" height="44" rx="5" fill="${legL.color}" fill-opacity="0.32" stroke="${legL.color}" stroke-width="2"/>
        <rect x="121" y="76" width="13" height="44" rx="5" fill="${legR.color}" fill-opacity="0.32" stroke="${legR.color}" stroke-width="2"/>
        <!-- Textos -->
        <text x="156" y="13" fill="${head.color}" font-size="9" font-weight="800">${head.label}</text>
        <text x="156" y="23" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${head.cur}/${head.max}${head.rd ? ` RD${head.rd}` : ""}</text>
        <text x="156" y="47" fill="${body.color}" font-size="9" font-weight="800">${body.label}</text>
        <text x="156" y="57" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${body.cur}/${body.max}${body.rd ? ` RD${body.rd}` : ""}</text>
        <text x="4" y="43" fill="${armL.color}" font-size="9" font-weight="800">${armL.label}</text>
        <text x="4" y="53" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${armL.cur}/${armL.max}${armL.rd ? ` RD${armL.rd}` : ""}</text>
        <text x="160" y="75" fill="${armR.color}" font-size="9" font-weight="800">${armR.label}</text>
        <text x="160" y="85" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${armR.cur}/${armR.max}${armR.rd ? ` RD${armR.rd}` : ""}</text>
        <text x="4" y="95" fill="${legL.color}" font-size="9" font-weight="800">${legL.label}</text>
        <text x="4" y="105" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${legL.cur}/${legL.max}${legL.rd ? ` RD${legL.rd}` : ""}</text>
        <text x="160" y="109" fill="${legR.color}" font-size="9" font-weight="800">${legR.label}</text>
        <text x="160" y="119" fill="#fff" font-size="9.5" font-family="ui-monospace,monospace">${legR.cur}/${legR.max}${legR.rd ? ` RD${legR.rd}` : ""}</text>
      </svg>
    `
    };
  }

  function refreshTokenBodyPopoverFromSheet(sheetId, partsOverride = null) {
    if (!tokenBodyPopoverEl || tokenBodyPopoverEl.hidden || !tokenBodyPopoverState) return;
    if (tokenBodyPopoverState.sheetId !== sheetId) return;
    const { getSheetById: getShRef } = getContext();
    const sh = typeof getShRef === "function" ? getShRef(sheetId) : null;
    const parts = partsOverride || (sh?.health?.parts && typeof sh.health.parts === "object" ? sh.health.parts : {});
    const built = buildTokenBodySvg(parts);
    const svgWrap = tokenBodyPopoverEl.querySelector("#tbp-svg-wrap");
    if (svgWrap) svgWrap.innerHTML = built.svg;
    for (const p of built.list) {
      const curInp = tokenBodyPopoverEl.querySelector(`input[data-tbp-cur="${p.key}"]`);
      const maxInp = tokenBodyPopoverEl.querySelector(`input[data-tbp-max="${p.key}"]`);
      const dot = tokenBodyPopoverEl.querySelector(`[data-tbp-dot="${p.key}"]`);
      if (curInp && document.activeElement !== curInp) curInp.value = String(p.cur);
      if (maxInp && document.activeElement !== maxInp) maxInp.value = String(p.max);
      if (dot) dot.style.background = p.color;
    }
  }

  function openTokenBodyPopover(token, clientX, clientY) {
    if (!token || !token.sheetId) return;
    const { getSheetById: getShPop, canEditSheetById, onUpdateSheetHealthPart, isGm: gmNow } = getContext();
    const sh = typeof getShPop === "function" ? getShPop(token.sheetId) : null;
    const parts = sh?.health?.parts && typeof sh.health.parts === "object" ? sh.health.parts : {};
    const canEdit = Boolean(gmNow || (typeof canEditSheetById === "function" && canEditSheetById(token.sheetId)));

    if (!tokenBodyPopoverEl) {
      const pop = document.createElement("div");
      pop.id = "token-body-popover";
      pop.hidden = true;
      pop.style.cssText = [
        "position:fixed",
        "z-index:2700",
        "box-sizing:border-box",
        "width:500px",
        "max-width:calc(100vw - 20px)",
        "max-height:calc(100vh - 20px)",
        "overflow-x:hidden",
        "overflow-y:auto",
        "padding:14px 16px",
        "background:linear-gradient(180deg,rgba(28,22,18,0.98) 0%,rgba(16,13,10,0.99) 100%)",
        "border:1px solid rgba(218,156,96,0.62)",
        "border-radius:12px",
        "box-shadow:0 16px 40px rgba(0,0,0,0.8)",
        "color:#f4ebe1",
        "font-size:12px"
      ].join(";");
      document.body.appendChild(pop);
      document.addEventListener("pointerdown", (ev) => {
        if (!tokenBodyPopoverEl || tokenBodyPopoverEl.hidden) return;
        if (performance.now() - Number(tokenBodyPopoverEl.dataset.openedAt || 0) < 120) return;
        if (!tokenBodyPopoverEl.contains(ev.target)) {
          tokenBodyPopoverEl.hidden = true;
        }
      });
      tokenBodyPopoverEl = pop;
    }

    tokenBodyPopoverState = { tokenId: token.id, sheetId: token.sheetId };
    const built = buildTokenBodySvg(parts);

    const editRowsHtml = canEdit
      ? `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);">
          ${built.list.map((p) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;box-sizing:border-box;background:rgba(255,255,255,0.045);border:1px solid rgba(255,255,255,0.09);border-radius:7px;padding:6px 8px;">
              <span style="display:flex;align-items:center;gap:5px;min-width:0;flex:1;">
                <span data-tbp-dot="${p.key}" style="width:8px;height:8px;border-radius:50%;background:${p.color};flex-shrink:0;"></span>
                <span style="font-size:11.5px;font-weight:700;color:#e6d6c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.label}</span>
              </span>
              <div style="display:flex;align-items:center;gap:3px;flex-shrink:0;">
                <button type="button" data-tbp-step="-1" data-tbp-key="${p.key}" style="width:22px;height:24px;padding:0;line-height:1;font-size:14px;font-weight:700;border:1px solid rgba(255,255,255,0.18);background:#1b1512;color:#f3dfd0;border-radius:4px;cursor:pointer;">−</button>
                <input type="number" data-tbp-cur="${p.key}" value="${p.cur}" style="width:36px;height:24px;padding:0 2px;font-size:12px;font-weight:700;text-align:center;font-family:ui-monospace,monospace;background:#120e0c;color:#fff;border:1px solid rgba(218,156,96,0.45);border-radius:4px;">
                <span style="font-size:11px;opacity:0.6;">/</span>
                <input type="number" min="0" data-tbp-max="${p.key}" value="${p.max}" style="width:36px;height:24px;padding:0 2px;font-size:12px;text-align:center;font-family:ui-monospace,monospace;background:#120e0c;color:#c9b8aa;border:1px solid rgba(255,255,255,0.16);border-radius:4px;">
                <button type="button" data-tbp-step="1" data-tbp-key="${p.key}" style="width:22px;height:24px;padding:0;line-height:1;font-size:14px;font-weight:700;border:1px solid rgba(255,255,255,0.18);background:#1b1512;color:#f3dfd0;border-radius:4px;cursor:pointer;">+</button>
              </div>
            </div>
          `).join("")}
        </div>`
      : "";

    tokenBodyPopoverEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:7px;margin-bottom:6px;">
        <strong style="font-size:14px;color:#f6cfa8;text-transform:uppercase;letter-spacing:0.04em;">${token.name || "Token"} · Saúde</strong>
        <button type="button" id="tbp-close" class="btn btn-ghost sheets-mini-btn" style="font-size:15px;padding:2px 8px;">×</button>
      </div>
      <div id="tbp-svg-wrap">${built.svg}</div>
      ${editRowsHtml}
    `;
    const closeBtn = tokenBodyPopoverEl.querySelector("#tbp-close");
    if (closeBtn) closeBtn.addEventListener("click", () => { tokenBodyPopoverEl.hidden = true; });

    if (canEdit && typeof onUpdateSheetHealthPart === "function") {
      const applyPartEdit = (partKey) => {
        const curEl = tokenBodyPopoverEl.querySelector(`input[data-tbp-cur="${partKey}"]`);
        const maxEl = tokenBodyPopoverEl.querySelector(`input[data-tbp-max="${partKey}"]`);
        const nextCur = Math.round(Number(curEl?.value) || 0);
        const nextMax = Math.max(0, Math.round(Number(maxEl?.value) || 0));
        onUpdateSheetHealthPart(token.sheetId, partKey, nextCur, nextMax);
        const liveSh = typeof getShPop === "function" ? getShPop(token.sheetId) : null;
        const liveParts = liveSh?.health?.parts && typeof liveSh.health.parts === "object" ? { ...liveSh.health.parts } : { ...parts };
        liveParts[partKey] = { ...(liveParts[partKey] || {}), pvCur: nextCur, pvMax: nextMax };
        refreshTokenBodyPopoverFromSheet(token.sheetId, liveParts);
        scheduleRender();
      };
      tokenBodyPopoverEl.querySelectorAll("input[data-tbp-cur], input[data-tbp-max]").forEach((inp) => {
        const partKey = inp.dataset.tbpCur || inp.dataset.tbpMax;
        inp.addEventListener("input", () => applyPartEdit(partKey));
        inp.addEventListener("change", () => applyPartEdit(partKey));
      });
      tokenBodyPopoverEl.querySelectorAll("button[data-tbp-step]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const partKey = btn.dataset.tbpKey;
          const delta = Number(btn.dataset.tbpStep) || 0;
          const curEl = tokenBodyPopoverEl.querySelector(`input[data-tbp-cur="${partKey}"]`);
          if (!curEl) return;
          curEl.value = String((Math.round(Number(curEl.value) || 0)) + delta);
          applyPartEdit(partKey);
        });
      });
    }

    const left = Math.max(10, Math.min(window.innerWidth - 514, (Number(clientX) || 200) + 12));
    const top = Math.max(10, Math.min(window.innerHeight - (canEdit ? 380 : 265), (Number(clientY) || 200) - 60));
    tokenBodyPopoverEl.style.left = `${left}px`;
    tokenBodyPopoverEl.style.top = `${top}px`;
    tokenBodyPopoverEl.dataset.openedAt = String(performance.now());
    tokenBodyPopoverEl.hidden = false;
  }

  function openTokenBarsModal(token) {
    if (!token || !tokenBarsModal || (token.kind !== "npc" && token.kind !== "prop")) return;
    editingBarsTokenId = token.id;
    const bars = getNpcBars(token);
    const isPropTok = token.kind === "prop";
    const pvRowEl = document.getElementById("token-bars-pv-row");
    if (pvRowEl) pvRowEl.hidden = !isPropTok;
    tokenBarsTitle.textContent = isPropTok ? `PV — ${token.name || "Objeto"}` : `Barras (PM/PE/DC) — ${token.name || "NPC"}`;
    npcPvCurInput.value = String(bars.pvCur);
    npcPvMaxInput.value = String(bars.pvMax);
    npcPmCurInput.value = String(bars.pmCur);
    npcPmMaxInput.value = String(bars.pmMax);
    npcPeCurInput.value = String(bars.peCur);
    npcPeMaxInput.value = String(bars.peMax);
    if (npcDcCurInput) npcDcCurInput.value = String(bars.dcCur);
    if (npcDcMaxInput) npcDcMaxInput.value = String(bars.dcMax);
    tokenBarsModal.hidden = false;
    (isPropTok ? npcPvCurInput : npcPmCurInput).focus();
  }

  function getTokenScale(token) {
    const sz = getTokenSizeTiles(token);
    if (sz === 0.5) return 0.5;
    if (sz > 1) return sz === 2 ? 1.85 : sz === 3 ? 2.7 : 3.55;
    return 1;
  }

  function centerView() {
    const map = getActiveMap();
    if (!map) return;
    const { cells, cellSet, orientation } = getMapCells(map);
    const bounds = getMapBounds(cells, orientation, map);
    const proj = getProjectedBounds(bounds, map);
    camX = proj.centerX;
    camY = proj.centerY;
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const fitX = (rect.width - 24) / proj.width;
      const fitY = (rect.height - 24) / proj.height;
      zoom = Math.max(0.35, Math.min(1.6, Math.min(fitX, fitY)));
    } else {
      zoom = 1;
    }
    render();
  }

  function isFolderHiddenById(folderId) {
    if (!folderId) return false;
    const allById = new Map(getAllFolders().map((f) => [f.id, f]));
    let cur = allById.get(folderId);
    let guard = 0;
    while (cur && guard < 12) {
      if (cur.hidden) return true;
      cur = cur.parentId ? allById.get(cur.parentId) : null;
      guard++;
    }
    return false;
  }

  function isTokenHiddenForPlayers(token) {
    if (!token) return false;
    if (token.visible === false) return true;
    const tpl = token.isClone && token.templateId ? tokens[token.templateId] : null;
    if (tpl && tpl.visible === false) return true;
    const folderId = getTokenFolderId(tpl || token);
    return isFolderHiddenById(folderId);
  }

  function getMapLibraryTokens() {
    const { isGm } = getContext();
    const map = getActiveMap();
    return Object.entries(tokens)
      .filter(([, t]) => t && t.isClone !== true)
      .filter(([, t]) => isGm || (!isTokenHiddenForPlayers(t) && map && t.mapId === map.id && t.onMap !== false))
      .map(([id, t]) => ({ id, ...t }));
  }

  function getTokenInstancesOnMap(templateToken, map = getActiveMap()) {
    if (!templateToken || !map) return [];
    const list = [];
    if (templateToken.onMap !== false && templateToken.mapId === map.id) {
      list.push(templateToken.id);
    }
    for (const [id, t] of Object.entries(tokens)) {
      if (t && t.isClone === true && t.templateId === templateToken.id && t.mapId === map.id && t.onMap !== false) {
        list.push(id);
      }
    }
    return list;
  }

  function isTokenOnActiveMap(token, map = getActiveMap()) {
    return getTokenInstancesOnMap(token, map).length > 0;
  }

  function saveFogExplored() {
    try {
      localStorage.setItem(FOG_EXPLORED_KEY, JSON.stringify(fogExploredAll));
    } catch {
      /* ignore quota */
    }
  }

  function getFogExploredForMap(map) {
    if (!map) return new Set();
    const version = Number(map.fogVersion) || 0;
    const entry = fogExploredAll[map.id];
    if (!entry || entry.version !== version) {
      fogExploredAll[map.id] = { version, keys: [] };
      return new Set();
    }
    return new Set(Array.isArray(entry.keys) ? entry.keys : []);
  }

  function addFogExploredKeys(map, keys) {
    if (!map || !keys || keys.size === 0) return;
    const version = Number(map.fogVersion) || 0;
    const entry = fogExploredAll[map.id];
    const set = entry && entry.version === version ? new Set(entry.keys || []) : new Set();
    let changed = false;
    for (const k of keys) {
      if (!set.has(k)) {
        set.add(k);
        changed = true;
      }
    }
    if (changed) {
      fogExploredAll[map.id] = { version, keys: Array.from(set) };
      saveFogExplored();
    }
  }

  function getFogTilesObj(map) {
    if (!map) return {};
    if (isPaintingFog && draftFogTiles) return draftFogTiles;
    return map.fog && typeof map.fog === "object" ? map.fog : {};
  }

  function commitFogTiles(mapId, nextObj) {
    const clean = {};
    for (const [k, v] of Object.entries(nextObj || {})) {
      if (v) clean[k] = true;
    }
    const { db } = getContext();
    if (db) {
      set(ref(db, getBoardPath(`maps/${mapId}/fog`)), Object.keys(clean).length ? clean : null).catch(() => {});
    } else if (maps[mapId]) {
      maps[mapId].fog = clean;
      scheduleRender();
    }
  }

  function computeLiveVisibleSet(map, cells) {
    const { isGm, authorId } = getContext();
    const viewers = Object.entries(tokens)
      .filter(([, t]) => t && t.mapId === map.id && t.onMap !== false && isVisionTokenForViewer(t, isGm, authorId))
      .map(([id, t]) => ({ id, q: Number(t.q) || 0, r: Number(t.r) || 0, vision: Math.round(Number(t.vision) || 0) }));

    const walls = map.losWalls && typeof map.losWalls === "object" ? Object.values(map.losWalls) : [];
    const zoneTiles = map.zoneTiles && typeof map.zoneTiles === "object" ? map.zoneTiles : {};
    const fireLights = [];
    for (const [k, preset] of Object.entries(zoneTiles)) {
      if (preset !== "fire") continue;
      const [qs, rs] = k.split(",");
      fireLights.push({ q: Number(qs) || 0, r: Number(rs) || 0, vision: 1 });
    }
    const allViewers = [...viewers, ...fireLights];
    const sig = `${map.id}|${isGm ? "gm" : authorId}|${allViewers.map((v) => `${v.id || "f"}:${v.q},${v.r}:${v.vision}`).join(";")}|${walls.length}`;
    if (sig === cachedVisSig) return cachedVisSet;

    const vis = new Set();
    for (const v of allViewers) {
      const vPos = cellToPlane(v.q, v.r, map);
      for (const cell of cells) {
        const key = `${cell.q},${cell.r}`;
        if (vis.has(key)) continue;
        if (cellDistance(v, cell, map) > v.vision) continue;
        if (cell.q === v.q && cell.r === v.r) {
          vis.add(key);
          continue;
        }
        const cPos = cellToPlane(cell.q, cell.r, map);
        let blocked = false;
        for (const w of walls) {
          if (!w) continue;
          if (segmentsIntersect(vPos.x, vPos.y, cPos.x, cPos.y, Number(w.x1), Number(w.y1), Number(w.x2), Number(w.y2))) {
            blocked = true;
            break;
          }
        }
        if (!blocked) vis.add(key);
      }
    }

    cachedVisSig = sig;
    cachedVisSet = vis;
    return vis;
  }

  function getVisibleMapTokens() {
    const map = getActiveMap();
    if (!map) return [];
    const { isGm, authorId } = getContext();
    const fogActive = !isGm && Boolean(map.fogEnabled);
    const fogObj = fogActive ? getFogTilesObj(map) : null;
    const liveVis = fogActive ? computeLiveVisibleSet(map, getMapCells(map).cells) : null;
    const hasVisionTokens = fogActive && Object.values(tokens).some((t) => t && t.mapId === map.id && t.onMap !== false && isVisionTokenForViewer(t, false, authorId));

    return Object.entries(tokens)
      .filter(([, t]) => t && t.mapId === map.id && t.onMap !== false)
      .filter(([, t]) => {
        if (isGm) return true;
        if (isTokenHiddenForPlayers(t)) return false;
        if (!fogActive) return true;
        if ((t.ownerId && t.ownerId === authorId) || t.kind === "player") return true;
        const key = `${Number(t.q) || 0},${Number(t.r) || 0}`;
        if (hasVisionTokens) return liveVis.has(key);
        return !fogObj[key];
      })
      .map(([id, t]) => ({ id, ...t }));
  }

  function isHexOccupied(mapId, q, r, ignoreTokenId = null) {
    const map = maps[mapId] ? { id: mapId, ...maps[mapId] } : null;
    return Object.entries(tokens).some(([id, t]) => {
      if (!t || id === ignoreTokenId || t.mapId !== mapId || t.onMap === false) return false;
      if (getTokenSizeTiles(t) <= 1 || !map) {
        return Number(t.q) === q && Number(t.r) === r;
      }
      return getTokenFootprintCells(t, map).some((fc) => fc.q === q && fc.r === r);
    });
  }

  function getBlockedCellsObj(map) {
    if (!map) return {};
    if (isPaintingTiles && draftBlockedCells) return draftBlockedCells;
    return map.blockedCells && typeof map.blockedCells === "object" ? map.blockedCells : {};
  }

  function isCellBlocked(map, q, r) {
    const obj = getBlockedCellsObj(map);
    return Boolean(obj[`${q},${r}`]);
  }

  function findCellPath(origin, target, cellSet, map) {
    const tokElev = pathModeTokenId && tokens[pathModeTokenId] ? (Number(tokens[pathModeTokenId].elevation) || 0) : 0;
    return findCellPathPure(origin, target, cellSet, map, isCellBlocked, getCellTerrainHeight, tokElev);
  }

  function commitBlockedCells(mapId, blockedObj) {
    const cleaned = {};
    for (const [k, v] of Object.entries(blockedObj || {})) {
      if (v) cleaned[k] = true;
    }
    const { db } = getContext();
    if (maps[mapId]) {
      maps[mapId].blockedCells = Object.keys(cleaned).length > 0 ? cleaned : null;
    }
    if (db) {
      set(
        ref(db, getBoardPath(`maps/${mapId}/blockedCells`)),
        Object.keys(cleaned).length > 0 ? cleaned : null
      ).catch(() => {});
    } else if (localState.maps[mapId]) {
      localState.maps[mapId].blockedCells = Object.keys(cleaned).length > 0 ? cleaned : null;
    }
  }

  function findFreeHex(map) {
    const { cells, cols, rows, orientation } = getMapCells(map);
    const center = isSquareGrid(map)
      ? { q: Math.floor(cols / 2), r: Math.floor(rows / 2) }
      : offsetToAxial(Math.floor(cols / 2), Math.floor(rows / 2), orientation);
    const sorted = [...cells].sort((a, b) => cellDistance(center, a, map) - cellDistance(center, b, map));
    for (const cell of sorted) {
      if (!isCellBlocked(map, cell.q, cell.r) && !isHexOccupied(map.id, cell.q, cell.r)) {
        return cell;
      }
    }
    return center;
  }

  function canMoveToken(token) {
    const { isGm, authorId } = getContext();
    if (!token) return false;
    return isGm || (token.ownerId && token.ownerId === authorId);
  }

  function getFloorGroupId(map) {
    if (!map) return "";
    return String(map.floorGroupId || map.id);
  }

  function getSingleLayerGap(layerMap, floors) {
    if (!layerMap || Number(layerMap.floorIndex) <= 0) return 0;
    if (Number.isFinite(Number(layerMap.layerGap))) {
      return Math.max(0, Math.min(20, Math.round(Number(layerMap.layerGap))));
    }
    try {
      const saved = localStorage.getItem(`mesarpg_layer_gap_${layerMap.id}`);
      if (saved !== null && Number.isFinite(Number(saved))) {
        return Math.max(0, Math.min(20, Math.round(Number(saved))));
      }
    } catch {
      // ignore
    }
    // Fallback legado: usa layerGap do mapa base se existir
    const baseMap = Array.isArray(floors) ? floors[0] : null;
    if (baseMap && Number.isFinite(Number(baseMap.layerGap))) {
      return Math.max(0, Math.min(20, Math.round(Number(baseMap.layerGap))));
    }
    return 3;
  }

  function getLayerViewGap(map) {
    if (!map) return 3;
    const floors = getFloorsForMap(map);
    if (Number(map.floorIndex) > 0) return getSingleLayerGap(map, floors);
    // Se estiver em L1, retorna o gap de L2 como referência visual padrão
    const nextFl = floors.find((f) => f.floorIndex > 0);
    return nextFl ? getSingleLayerGap(nextFl, floors) : 3;
  }

  function getLayerAbsOffset(targetMap, floors) {
    if (!targetMap || Number(targetMap.floorIndex) <= 0) return 0;
    const tIdx = Number(targetMap.floorIndex);
    let total = 0;
    for (const fl of floors) {
      if (fl.floorIndex > 0 && fl.floorIndex <= tIdx) {
        total += getSingleLayerGap(fl, floors);
      }
    }
    return total;
  }

  function setLayerViewGap(map, nextVal) {
    if (!map || !map.id || Number(map.floorIndex) <= 0) return;
    const targetId = map.id;
    const clamped = Math.max(0, Math.min(20, Math.round(Number(nextVal) || 0)));
    localViewedMapId = targetId;
    activeMapId = targetId;
    if (maps[targetId]) maps[targetId].layerGap = clamped;
    try {
      localStorage.setItem(`mesarpg_layer_gap_${targetId}`, String(clamped));
    } catch {
      // ignore
    }
    const { db } = getContext();
    if (db) {
      update(ref(db, getBoardPath(`maps/${targetId}`)), { layerGap: clamped }).catch(() => {});
    }
    renderFloorsBar();
    scheduleRender();
  }

  function getFloorsForMap(map) {
    if (!map) return [];
    const gid = getFloorGroupId(map);
    return Object.entries(maps)
      .filter(([, m]) => m && getFloorGroupId({ id: "", ...m }) === gid)
      .map(([id, m]) => {
        const idx = Number.isFinite(Number(m.floorIndex)) ? Number(m.floorIndex) : 0;
        return {
          id,
          ...m,
          floorIndex: idx,
          floorLabel: `L${idx + 1}`
        };
      })
      .sort((a, b) => a.floorIndex - b.floorIndex || (a.createdAt || 0) - (b.createdAt || 0));
  }

  function switchToMapFloor(targetMapId) {
    if (!targetMapId || !maps[targetMapId] || targetMapId === activeMapId) return;
    localViewedMapId = targetMapId;
    activeMapId = targetMapId;
    setViewingMapPresence(targetMapId);
    renderMapsList();
    renderFloorsBar();
    renderTokensList();
    renderCombatPanel(false);
    syncTerrainControls();
    scheduleRender(); // mantém câmera/zoom/ângulo exatos!
  }

  function resolveAutoLayerMove(currentMap, q, r, token = null) {
    if (!currentMap) return { mapId: null, isHoleDrop: false, dropLevels: 0 };
    const floors = getFloorsForMap(currentMap);
    if (floors.length <= 1) return { mapId: currentMap.id, isHoleDrop: false, dropLevels: 0 };
    const curOff = getLayerAbsOffset(currentMap, floors);
    const key = `${q},${r}`;
    const curIdx = Number.isFinite(Number(currentMap.floorIndex)) ? Number(currentMap.floorIndex) : 0;
    const curHasTile = Boolean(currentMap.terrain && typeof currentMap.terrain === "object" && currentMap.terrain[key]);
    const curH = getCellTerrainHeight(currentMap, q, r);

    // 1. Subida: se o tile atual está elevado (curH > 0) e coincide com tile na layer superior
    // (exatamente em cima em (q,r) OU adjacente como topo de escada ligado ao piso da Layer 2)
    if (curHasTile && curH > 0) {
      for (const fl of floors) {
        if (fl.floorIndex <= curIdx) continue;
        const flTerr = fl.terrain && typeof fl.terrain === "object" ? fl.terrain : null;
        if (!flTerr) continue;
        const gapBetween = Math.max(0, getLayerAbsOffset(fl, floors) - curOff);
        const matchesHeight = (entry) => {
          if (!entry) return false;
          const tH = clampElevation(entry.h);
          const tAbsH = gapBetween + tH;
          return curH === tH || curH === tAbsH;
        };
        if (matchesHeight(flTerr[key])) {
          return { mapId: fl.id, isHoleDrop: false, dropLevels: 0 };
        }
        // Checa também vizinhos diretos (topo de escada encostado na borda da Layer superior)
        for (const nb of getNeighbors(q, r, currentMap)) {
          if (matchesHeight(flTerr[`${nb.q},${nb.r}`])) {
            return { mapId: fl.id, isHoleDrop: false, dropLevels: 0 };
          }
        }
      }
    }

    // 2. Descida por escada/rampa: só desce se a layer inferior tiver tile elevado (lowerH > 0) na mesma altura
    if (curHasTile) {
      for (const fl of floors) {
        if (fl.floorIndex >= curIdx) continue;
        const lowerEntry = fl.terrain && typeof fl.terrain === "object" ? fl.terrain[key] : null;
        if (!lowerEntry) continue;
        const lowerH = clampElevation(lowerEntry.h);
        if (lowerH <= 0) continue;
        const gapBetween = Math.max(0, curOff - getLayerAbsOffset(fl, floors));
        const curAbsH = gapBetween + curH;
        if (lowerH === curH || lowerH === curAbsH) {
          return { mapId: fl.id, isHoleDrop: false, dropLevels: 0 };
        }
      }
    }

    // 3. Buraco (Layer 2+): se não há tile colocado em (q,r) e o token não está voando, cai na layer abaixo que tiver chão/tile
    if (curIdx > 0 && !curHasTile) {
      const isFlying = token && clampElevation(token.elevation) > 0;
      if (!isFlying) {
        const lowerFloors = floors.filter((f) => f.floorIndex < curIdx).sort((a, b) => b.floorIndex - a.floorIndex);
        for (const fl of lowerFloors) {
          const hasTile = Boolean(fl.terrain && typeof fl.terrain === "object" && fl.terrain[key]);
          if (hasTile || fl.floorIndex === 0) {
            return { mapId: fl.id, isHoleDrop: true, dropLevels: curIdx - fl.floorIndex };
          }
        }
      }
    }

    return { mapId: currentMap.id, isHoleDrop: false, dropLevels: 0 };
  }

  function applyTokenMoveWithLayer(tokenId, tokenObj, currentMap, q, r, remainingPaOverride = null) {
    const prevQ = tokenObj ? (Number(tokenObj.q) || 0) : (tokens[tokenId] ? (Number(tokens[tokenId].q) || 0) : q);
    const prevR = tokenObj ? (Number(tokenObj.r) || 0) : (tokens[tokenId] ? (Number(tokens[tokenId].r) || 0) : r);
    const prevTileH = getCellTerrainHeight(currentMap, prevQ, prevR);
    const moveRes = resolveAutoLayerMove(currentMap, q, r, tokenObj);
    const combatNow = getActiveCombat(currentMap);
    const gapPx = Math.max(36, getLayerViewGap(currentMap) * ELEV_STEP_PX);
    if (tokenObj) {
      tokenObj.q = q;
      tokenObj.r = r;
    }

    if (moveRes.isHoleDrop && moveRes.mapId && moveRes.mapId !== currentMap.id) {
      const landMap = maps[moveRes.mapId];
      const landH = landMap ? getCellTerrainHeight(landMap, q, r) : 0;
      const upperGapH = (moveRes.dropLevels || 1) * getLayerViewGap(currentMap);
      const upperRefH = Math.max(upperGapH, prevTileH);
      const dropMeters = Math.max(0, upperRefH - landH);
      const isRealFall = dropMeters >= 2;
      const paLeft = remainingPaOverride !== null
        ? Math.max(0, remainingPaOverride)
        : (combatNow ? getMyTurnPa(combatNow) : 3);
      if (combatNow && isRealFall && paLeft <= 0) {
        // Sem PA em iniciativa (queda >= 2m): congela no ar pela metade e mostra "Caindo" até o próximo turno
        const fallingTo = { mapId: moveRes.mapId, q, r, dropLevels: moveRes.dropLevels || 1, dropMeters };
        if (tokenObj) tokenObj.fallingTo = fallingTo;
        if (tokens[tokenId]) tokens[tokenId].fallingTo = fallingTo;
        saveTokenPatch(tokenId, { q, r, fallingTo });
        scheduleRender();
      } else if (isRealFall) {
        // Ainda tem PA (ou fora da iniciativa): cai direto até o chão com animação de gravidade + dano de queda
        const dropPx = gapPx * (moveRes.dropLevels || 1);
        if (tokenObj) {
          tokenObj.mapId = moveRes.mapId;
          tokenObj.fallingTo = null;
        }
        if (tokens[tokenId]) {
          tokens[tokenId].mapId = moveRes.mapId;
          tokens[tokenId].fallingTo = null;
        }
        saveTokenPatch(tokenId, { q, r, mapId: moveRes.mapId, fallingTo: null });
        switchToMapFloor(moveRes.mapId);
        triggerTokenFall(tokenId, -dropPx, 480);
        applyFallDamage(tokenId, dropMeters);
      } else {
        // Desnível de 0m ou 1m: apenas desce naturalmente sem "Caindo"
        if (tokenObj) {
          tokenObj.mapId = moveRes.mapId;
          tokenObj.fallingTo = null;
        }
        if (tokens[tokenId]) {
          tokens[tokenId].mapId = moveRes.mapId;
          tokens[tokenId].fallingTo = null;
        }
        saveTokenPatch(tokenId, { q, r, mapId: moveRes.mapId, fallingTo: null });
        switchToMapFloor(moveRes.mapId);
      }
      return;
    }

    const patch = { q, r };
    if (tokenObj?.fallingTo || tokens[tokenId]?.fallingTo) {
      patch.fallingTo = null;
      if (tokenObj) tokenObj.fallingTo = null;
      if (tokens[tokenId]) tokens[tokenId].fallingTo = null;
    }
    const targetMapId = moveRes.mapId || currentMap.id;
    const prevMapId = tokenObj?.mapId || tokens[tokenId]?.mapId;
    if (targetMapId !== prevMapId) {
      patch.mapId = targetMapId;
      if (tokenObj) tokenObj.mapId = targetMapId;
      if (tokens[tokenId]) tokens[tokenId].mapId = targetMapId;
    }
    if (targetMapId !== currentMap.id) {
      saveTokenPatch(tokenId, patch);
      switchToMapFloor(targetMapId);
      // Mantém o modo de movimento ativo na nova layer para continuar andando com o Mov restante
      if (maps[targetMapId]) {
        pathModeTokenId = tokenId;
        pathWaypoints = [];
        pathPreview = [];
        pathHoverCell = null;
        scheduleRender();
      }
    } else {
      saveTokenPatch(tokenId, patch);
    }
  }

  function deleteFloorLayer(layerMap) {
    const { isGm, db } = getContext();
    if (!isGm || !layerMap || Number(layerMap.floorIndex) <= 0) return;
    const floors = getFloorsForMap(layerMap);
    const baseMap = floors[0];
    if (!baseMap || baseMap.id === layerMap.id) return;
    if (!window.confirm(`Remover ${layerMap.floorLabel}? Tokens nesta layer voltam para Layer 1.`)) return;

    // Move tokens que estavam nessa layer de volta para Layer 1
    for (const [tid, tok] of Object.entries(tokens)) {
      if (tok && tok.mapId === layerMap.id) {
        tok.mapId = baseMap.id;
        saveTokenPatch(tid, { mapId: baseMap.id });
      }
    }

    const delId = layerMap.id;
    delete maps[delId];
    if (db) {
      remove(ref(db, getBoardPath(`maps/${delId}`))).catch(() => {});
    }
    if (activeMapId === delId) {
      localViewedMapId = baseMap.id;
      activeMapId = baseMap.id;
      setViewingMapPresence(baseMap.id);
    }
    renderMapsList();
    renderFloorsBar();
    renderTokensList();
    renderCombatPanel(false);
    syncTerrainControls();
    scheduleRender();
  }

  async function addFloorToActiveMap() {
    const { isGm, db } = getContext();
    const cur = getActiveMap();
    if (!isGm || !cur) return;
    const gid = getFloorGroupId(cur);
    const floors = getFloorsForMap(cur);
    if (floors.length >= 5) return;
    const nextIdx = floors.length > 0 ? Math.max(...floors.map((f) => f.floorIndex)) + 1 : 1;
    const baseMap = floors[0] || cur;
    const baseName = String(baseMap.name || "Mapa").replace(/\s*·\s*(Layer \d+|\d+º Andar)$/i, "");
    const floorLabel = `L${nextIdx + 1}`;
    const payload = {
      name: `${baseName} · ${floorLabel}`.slice(0, 40),
      floorGroupId: gid,
      floorIndex: nextIdx,
      floorLabel,
      layerGap: 3,
      cols: baseMap.cols || 18,
      rows: baseMap.rows || 12,
      gridType: baseMap.gridType || "square",
      orientation: baseMap.orientation || "pointy-top",
      viewMode: baseMap.viewMode || "topdown",
      distPerHex: Number(baseMap.distPerHex) || 1,
      distUnit: String(baseMap.distUnit || "m").slice(0, 8),
      showGrid: baseMap.showGrid !== false,
      gridOpacity: Number.isFinite(Number(baseMap.gridOpacity)) ? Number(baseMap.gridOpacity) : 0.35,
      bgUrl: "",
      bgColor: baseMap.bgColor || "#1f1a16",
      tilesetUrl: baseMap.tilesetUrl || "",
      tilesetSize: baseMap.tilesetSize || 16,
      createdAt: Date.now()
    };
    if (db) {
      try {
        const pushed = await push(ref(db, getBoardPath("maps")), payload);
        if (pushed && pushed.key) {
          maps[pushed.key] = { id: pushed.key, ...payload };
          if (!baseMap.floorGroupId) {
            maps[baseMap.id].floorGroupId = gid;
            maps[baseMap.id].floorIndex = 0;
            maps[baseMap.id].floorLabel = "Layer 1";
            update(ref(db, getBoardPath(`maps/${baseMap.id}`)), {
              floorGroupId: gid,
              floorIndex: 0,
              floorLabel: "Layer 1"
            }).catch(() => {});
          }
          switchToMapFloor(pushed.key);
        }
      } catch {
        // falha silenciosa
      }
    } else {
      const fid = `map_${Date.now().toString(36)}`;
      maps[fid] = { id: fid, ...payload };
      if (!baseMap.floorGroupId) {
        maps[baseMap.id].floorGroupId = gid;
        maps[baseMap.id].floorIndex = 0;
        maps[baseMap.id].floorLabel = "Layer 1";
      }
      switchToMapFloor(fid);
    }
  }

  function renderFloorsBar() {
    if (!floorsBarEl) return;
    const { isGm } = getContext();
    const map = getActiveMap();
    if (!map) {
      floorsBarEl.hidden = true;
      return;
    }
    const floors = getFloorsForMap(map);
    if (floors.length <= 1 && !isGm) {
      floorsBarEl.hidden = true;
      return;
    }
    floorsBarEl.hidden = false;
    floorsBarEl.textContent = "";
    for (const fl of floors) {
      const wrap = document.createElement("span");
      wrap.className = "board-floor-tab-wrap";
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = `board-floor-tab${fl.id === activeMapId ? " is-active" : ""}`;
      tab.textContent = fl.floorLabel;
      tab.title = `Ir para ${fl.floorLabel} (mantém câmera e zoom)`;
      tab.addEventListener("click", () => switchToMapFloor(fl.id));
      wrap.appendChild(tab);
      if (isGm && fl.floorIndex > 0) {
        const del = document.createElement("button");
        del.type = "button";
        del.className = "board-floor-del";
        del.textContent = "×";
        del.title = `Remover ${fl.floorLabel}`;
        del.addEventListener("click", (ev) => {
          ev.stopPropagation();
          deleteFloorLayer(fl);
        });
        wrap.appendChild(del);
      }
      floorsBarEl.appendChild(wrap);
    }
    if (isGm && floors.length < 5) {
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "board-floor-tab board-floor-add";
      addBtn.textContent = "+";
      addBtn.title = "Criar nova layer neste mapa";
      addBtn.addEventListener("click", () => addFloorToActiveMap());
      floorsBarEl.appendChild(addBtn);
    }
    if (floors.length > 1 && Number(map.floorIndex) > 0) {
      const curGap = getSingleLayerGap(map, floors);
      const distWrap = document.createElement("span");
      distWrap.className = "board-floor-dist";
      const dLbl = document.createElement("span");
      dLbl.textContent = "D";
      dLbl.title = `Altura de ${map.floorLabel} acima da layer anterior`;
      const dDec = document.createElement("button");
      dDec.type = "button";
      dDec.className = "board-floor-del";
      dDec.textContent = "−";
      dDec.title = `Diminuir distância de ${map.floorLabel}`;
      dDec.addEventListener("click", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        const liveMap = getActiveMap() || map;
        const liveFloors = getFloorsForMap(liveMap);
        setLayerViewGap(liveMap, getSingleLayerGap(liveMap, liveFloors) - 1);
      });
      const dVal = document.createElement("span");
      dVal.className = "board-floor-dist-val";
      dVal.textContent = `${curGap}m`;
      const dInc = document.createElement("button");
      dInc.type = "button";
      dInc.className = "board-floor-del";
      dInc.textContent = "+";
      dInc.title = `Aumentar distância de ${map.floorLabel}`;
      dInc.addEventListener("click", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        const liveMap = getActiveMap() || map;
        const liveFloors = getFloorsForMap(liveMap);
        setLayerViewGap(liveMap, getSingleLayerGap(liveMap, liveFloors) + 1);
      });
      distWrap.append(dLbl, dDec, dVal, dInc);
      floorsBarEl.appendChild(distWrap);
    }
  }

  function getTerrainObj(map) {
    if (!map) return {};
    if (isPaintingTerrain && draftTerrain) return draftTerrain;
    return map.terrain && typeof map.terrain === "object" ? map.terrain : {};
  }

  function getCellTerrainHeight(map, q, r) {
    if (!map) return 0;
    const obj = getTerrainObj(map);
    const entry = obj[`${q},${r}`];
    if (!entry) return 0;
    return clampElevation(entry.h);
  }

  function isAutotileA2Active(map) {
    if (useAutotileA2) return true;
    const url = String(map?.tilesetUrl || "");
    return /\/A2\.png$/i.test(url);
  }

  function renderTilesetPicker() {
    if (!tilesetPickerCanvas || !tilesetPickerCtx) return;
    const map = getActiveMap();
    const url = map?.tilesetUrl || "";
    const tileSize = getTilesetSize(map);
    const img = url ? loadImage(url) : null;
    if (!img) {
      const safeUrl = normalizeTilesetUrl(url);
      const failed = Boolean(safeUrl && imageCache.get(safeUrl)?.failed);
      tilesetPickerCanvas.width = 240;
      tilesetPickerCanvas.height = 80;
      tilesetPickerCtx.clearRect(0, 0, 240, 80);
      tilesetPickerCtx.fillStyle = failed ? "#e07a6b" : "#8b8580";
      tilesetPickerCtx.font = "11px system-ui, sans-serif";
      tilesetPickerCtx.textAlign = "center";
      tilesetPickerCtx.textBaseline = "middle";
      tilesetPickerCtx.fillText(
        !url ? "Cole a URL do tileset e clique OK" : failed ? "Falha ao carregar imagem (404)" : "Carregando tileset...",
        120,
        40
      );
      return;
    }

    const scale = tileSize === 16 ? 2 : 1;
    const cw = img.width * scale;
    const ch = img.height * scale;
    tilesetPickerCanvas.width = cw;
    tilesetPickerCanvas.height = ch;
    tilesetPickerCtx.imageSmoothingEnabled = false;
    tilesetPickerCtx.clearRect(0, 0, cw, ch);
    tilesetPickerCtx.drawImage(img, 0, 0, cw, ch);

    const step = tileSize * scale;
    tilesetPickerCtx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    tilesetPickerCtx.lineWidth = 1;
    for (let x = 0; x <= cw; x += step) {
      tilesetPickerCtx.beginPath();
      tilesetPickerCtx.moveTo(x + 0.5, 0);
      tilesetPickerCtx.lineTo(x + 0.5, ch);
      tilesetPickerCtx.stroke();
    }
    for (let y = 0; y <= ch; y += step) {
      tilesetPickerCtx.beginPath();
      tilesetPickerCtx.moveTo(0, y + 0.5);
      tilesetPickerCtx.lineTo(cw, y + 0.5);
      tilesetPickerCtx.stroke();
    }

    tilesetPickerCtx.strokeStyle = "#f0be96";
    tilesetPickerCtx.lineWidth = 2;
    if (isAutotileA2Active(map)) {
      const bx = Math.floor(selectedTileX / 2) * 2 * step;
      const by = Math.floor(selectedTileY / 3) * 3 * step;
      tilesetPickerCtx.strokeRect(bx + 1, by + 1, step * 2 - 2, step * 3 - 2);
    } else {
      tilesetPickerCtx.strokeRect(selectedTileX * step + 1, selectedTileY * step + 1, step - 2, step - 2);
    }
  }

  function getTerrainPropsObj(map) {
    if (!map) return {};
    if (isPaintingTerrain && tilesetLayerMode === "prop" && draftTerrainProps) return draftTerrainProps;
    return map.terrainProps && typeof map.terrainProps === "object" ? map.terrainProps : {};
  }

  function commitTerrainProps(mapId, nextObj) {
    const clean = {};
    for (const [k, v] of Object.entries(nextObj || {})) {
      if (v && v.ts && Number.isInteger(Number(v.tx)) && Number.isInteger(Number(v.ty))) {
        clean[k] = {
          ts: normalizeTilesetUrl(v.ts),
          tsSz: Number(v.tsSz) === 32 || Number(v.tsSz) === 48 ? Number(v.tsSz) : 16,
          tx: Math.max(0, Number(v.tx)),
          ty: Math.max(0, Number(v.ty))
        };
      }
    }
    const { db } = getContext();
    if (db) {
      set(ref(db, getBoardPath(`maps/${mapId}/terrainProps`)), Object.keys(clean).length ? clean : null).catch(() => {});
    } else if (maps[mapId]) {
      maps[mapId].terrainProps = clean;
      scheduleRender();
    }
  }

  function generateSeededTerrain(map, seedStr, biome) {
    if (!map) return;
    const next = generateSeededTerrainData(map, seedStr, biome);
    pushTerrainUndo(map);
    if (maps[map.id]) maps[map.id].terrain = next;
    commitTerrain(map.id, next);
    scheduleRender();
  }

  function getTerrainShapeCells(start, end, tool, cellSet, map) {
    if (!start || !end) return [];
    if (tool === "line") {
      return cellLine(start, end, map).filter((c) => cellSet.has(`${c.q},${c.r}`));
    }
    if (tool === "rect") {
      const minQ = Math.min(start.q, end.q);
      const maxQ = Math.max(start.q, end.q);
      const minR = Math.min(start.r, end.r);
      const maxR = Math.max(start.r, end.r);
      const out = [];
      for (let r = minR; r <= maxR; r++) {
        for (let q = minQ; q <= maxQ; q++) {
          if (cellSet.has(`${q},${r}`)) out.push({ q, r });
        }
      }
      return out;
    }
    return cellSet.has(`${end.q},${end.r}`) ? [{ q: end.q, r: end.r }] : [];
  }

  function applyTerrainBrush(cur, add) {
    if (terrainEraseMode) return null;
    const map = getActiveMap();
    if (terrainEditMode === "height") {
      if (terrainDiffBrush) {
        if (!add) {
          if (!cur) return null;
          const copy = { ...cur };
          delete copy.diff;
          return copy;
        }
        const base = cur && TERRAIN_PALETTE[cur.c] ? { ...cur } : { c: terrainColor, h: terrainHeight };
        base.diff = terrainDiffBrush;
        return base;
      }
      if (!add) return null;
      if (cur && TERRAIN_PALETTE[cur.c]) {
        return { ...cur, c: terrainColor, h: terrainHeight };
      }
      return { c: terrainColor, h: terrainHeight };
    }
    // terrainEditMode === "paint" (ground sprite layer)
    if (!add) {
      if (!cur || !TERRAIN_PALETTE[cur.c]) return null;
      const copy = { c: cur.c, h: cur.h };
      return copy;
    }
    const base = cur && TERRAIN_PALETTE[cur.c] ? { ...cur } : { c: terrainColor, h: 0 };
    if (isSquareGrid(map) && map?.tilesetUrl) {
      base.tx = selectedTileX;
      base.ty = selectedTileY;
      base.ts = normalizeTilesetUrl(map.tilesetUrl);
      base.tsSz = getTilesetSize(map);
      if (isAutotileA2Active(map)) base.auto = true;
      else delete base.auto;
    }
    return base;
  }

  function makeTerrainEntry() {
    const map = getActiveMap();
    const entry = { c: terrainColor, h: terrainHeight };
    if (useTilesetBrush && isSquareGrid(map) && map?.tilesetUrl) {
      entry.tx = selectedTileX;
      entry.ty = selectedTileY;
      entry.ts = normalizeTilesetUrl(map.tilesetUrl);
      entry.tsSz = getTilesetSize(map);
      if (isAutotileA2Active(map)) entry.auto = true;
    }
    return entry;
  }

  function commitTerrain(mapId, nextObj) {
    const clean = {};
    for (const [k, v] of Object.entries(nextObj || {})) {
      if (v && TERRAIN_PALETTE[v.c]) {
        const h = clampElevation(v.h);
        const item = { c: v.c, h };
        if (Number.isInteger(Number(v.stair)) && Number(v.stair) >= 0 && Number(v.stair) <= 3) {
          item.stair = Number(v.stair);
        }
        if (v.diff === "water" || v.diff === "snow" || v.diff === "cracked") {
          item.diff = v.diff;
        }
        if (Number.isInteger(Number(v.tx)) && Number.isInteger(Number(v.ty)) && Number(v.tx) >= 0 && Number(v.ty) >= 0) {
          item.tx = Number(v.tx);
          item.ty = Number(v.ty);
          if (v.ts) item.ts = normalizeTilesetUrl(v.ts);
          if (Number(v.tsSz) === 32 || Number(v.tsSz) === 48 || Number(v.tsSz) === 16) item.tsSz = Number(v.tsSz);
          if (v.auto === true) item.auto = true;
        }
        clean[k] = item;
      }
    }
    const { db } = getContext();
    if (db) {
      set(ref(db, getBoardPath(`maps/${mapId}/terrain`)), Object.keys(clean).length ? clean : null).catch(() => {});
    } else if (maps[mapId]) {
      maps[mapId].terrain = clean;
      scheduleRender();
    }
  }

  function getCellCornerPlanePoints(q, r, map) {
    const center = cellToPlane(q, r, map);
    const pts = [];
    if (isSquareGrid(map)) {
      const half = SQUARE_SIZE / 2;
      pts.push(
        { x: center.x - half, y: center.y - half },
        { x: center.x + half, y: center.y - half },
        { x: center.x + half, y: center.y + half },
        { x: center.x - half, y: center.y + half }
      );
      return pts;
    }
    const orientation = map?.orientation === "flat-top" ? "flat-top" : "pointy-top";
    const startAngle = orientation === "flat-top" ? 0 : Math.PI / 6;
    for (let i = 0; i < 6; i++) {
      const a = startAngle + (i * Math.PI) / 3;
      pts.push({ x: center.x + Math.cos(a) * HEX_SIZE, y: center.y + Math.sin(a) * HEX_SIZE });
    }
    return pts;
  }

  function pointInPolygon(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i].x, yi = pts[i].y;
      const xj = pts[j].x, yj = pts[j].y;
      const intersect = ((yi > py) !== (yj > py)) && (px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pickCellAtWorld(wx, wy, map) {
    if (!map) return { q: 0, r: 0 };
    const isIso = isIsoMode(map);
    if (isIso) {
      const terrainObj = getTerrainObj(map);
      const { cellSet } = getMapCells(map);
      const effTilt = getEffectiveCamAngles(map).tilt;
      const elevProj = Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75);
      const candidates = [];
      for (const [key, val] of Object.entries(terrainObj)) {
        if (!val || !cellSet.has(key)) continue;
        const h = clampElevation(val.h);
        if (h === 0) continue;
        const [qs, rs] = key.split(",");
        const q = Number(qs);
        const r = Number(rs);
        const pPos = cellToPlane(q, r, map);
        const wPos = planeToWorld(pPos.x, pPos.y, map);
        candidates.push({ q, r, h, wy: wPos.y });
      }
      // Ordena priorizando os tiles mais altos (visíveis por cima) e da frente para trás (maior Y)
      candidates.sort((a, b) => b.h - a.h || b.wy - a.wy);
      for (const c of candidates) {
        const yOff = -c.h * ELEV_STEP_PX * elevProj;
        const topPts = getCellCornerPlanePoints(c.q, c.r, map).map((pt) => {
          const w = planeToWorld(pt.x, pt.y, map);
          return { x: w.x, y: w.y + yOff };
        });
        if (pointInPolygon(wx, wy, topPts)) {
          return { q: c.q, r: c.r };
        }
      }
    }
    const plane = worldToPlane(wx, wy, map);
    return planeToCell(plane.x, plane.y, map);
  }

  function drawGhostLayerTerrain(targetMap, refMap, cellSet, isIso, yShiftPx, alpha) {
    if (!targetMap || !targetMap.terrain || typeof targetMap.terrain !== "object") return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(0, yShiftPx);
    const effTilt = isIso ? getEffectiveCamAngles(refMap).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    for (const [k, v] of Object.entries(targetMap.terrain)) {
      if (!v || !TERRAIN_PALETTE[v.c] || !cellSet.has(k)) continue;
      const [qs, rs] = k.split(",");
      const q = Number(qs);
      const r = Number(rs);
      const h = clampElevation(v.h);
      const yOff = isIso ? -h * ELEV_STEP_PX * elevProj : 0;
      const planePts = getCellCornerPlanePoints(q, r, refMap);
      const basePts = planePts.map((pt) => planeToWorld(pt.x, pt.y, refMap));
      const topPts = basePts.map((pt) => ({ x: pt.x, y: pt.y + yOff }));
      ctx.beginPath();
      topPts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.closePath();
      ctx.fillStyle = TERRAIN_PALETTE[v.c].top;
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGhostLayerTokens(targetMap, refMap, isIso, yShiftPx, alpha) {
    if (!targetMap) return;
    const { isGm } = getContext();
    const tList = Object.entries(tokens)
      .filter(([, t]) => t && t.mapId === targetMap.id && t.onMap !== false && (isGm || !isTokenHiddenForPlayers(t)))
      .map(([id, t]) => ({ id, ...t }));
    if (tList.length === 0) return;
    const effTilt = isIso ? getEffectiveCamAngles(refMap).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    const tTerrain = targetMap.terrain && typeof targetMap.terrain === "object" ? targetMap.terrain : {};
    for (const tok of tList) {
      const q = Number(tok.q) || 0;
      const r = Number(tok.r) || 0;
      const tEntry = tTerrain[`${q},${r}`];
      const th = tEntry ? clampElevation(tEntry.h) : 0;
      const tElev = isIso ? clampElevation(tok.elevation) + th : 0;
      const isGhostFalling = Boolean(tok.fallingTo && tok.fallingTo.mapId);
      const ghostHalfDrop = isGhostFalling ? Math.max(18, getLayerViewGap(targetMap) * ELEV_STEP_PX * 0.45) : 0;
      const pPos = cellToPlane(q, r, refMap);
      const wPos = planeToWorld(pPos.x, pPos.y, refMap);
      const rad = getTokenRadius(tok, refMap) * 0.88;
      const drawY = wPos.y + yShiftPx + ghostHalfDrop - (isIso ? rad * 0.72 * elevProj + tElev * ELEV_STEP_PX * elevProj : 0);
      const col = isValidHexColor(tok.color) ? tok.color : "#b87a4e";
      ctx.save();
      ctx.globalAlpha = Math.max(alpha, isGhostFalling ? 0.8 : alpha);
      ctx.beginPath();
      ctx.arc(wPos.x, drawY, rad, 0, Math.PI * 2);
      ctx.fillStyle = "#1b1714";
      ctx.fill();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.stroke();
      const safeImg = normalizeUrl(tok.imageUrl);
      const img = safeImg ? loadImage(safeImg) : null;
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(wPos.x, drawY, rad - 1.5, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, wPos.x - rad, drawY - rad, rad * 2, rad * 2);
        ctx.restore();
      } else {
        ctx.fillStyle = "#f2ebe3";
        ctx.font = `700 ${Math.max(9, Math.round(rad * 0.75))}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(getInitials(tok.name), wPos.x, drawY + 0.5);
      }
      // Exibe emojis de status/condições também nos tokens de outras layers
      if (Array.isArray(tok.statuses) && tok.statuses.length > 0) {
        const emojis = tok.statuses
          .map((sid) => BOARD_STATUSES.find((s) => s.id === sid)?.emoji)
          .filter(Boolean)
          .slice(0, 4);
        if (emojis.length > 0) {
          ctx.font = "11px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          ctx.fillText(emojis.join(""), wPos.x, drawY + rad + 2);
        }
      }
      // Exibe aviso "Caindo" mesmo quando o usuário está olhando outra layer
      if (isGhostFalling) {
        const badgeText = "Caindo";
        ctx.font = "700 10px system-ui, sans-serif";
        const bw = Math.max(44, ctx.measureText(badgeText).width + 12);
        const bx = wPos.x - bw / 2;
        const by = drawY - rad - 20;
        ctx.fillStyle = "rgba(185, 90, 20, 0.94)";
        ctx.strokeStyle = "#ffd08a";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, 16, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, wPos.x, by + 8.5);
      }
      ctx.restore();
    }
  }

  function getStairDirFromMouse(cell, worldPos, map) {
    const cP = cellToPlane(cell.q, cell.r, map);
    const mP = worldToPlane(worldPos.x, worldPos.y, map);
    const dx = mP.x - cP.x;
    const dy = mP.y - cP.y;
    if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
    return dy >= 0 ? 1 : 3;
  }

  function drawStairBlock(q, r, h, dir, pal, isIso, elevProj, map) {
    const steps = 3;
    const pC = cellToPlane(q, r, map);
    const half = isSquareGrid(map) ? SQUARE_SIZE / 2 : HEX_SIZE * 0.78;
    const baseH = h - 1;
    const solidBotH = h > 0 ? 0 : h - 1;
    // Vetor que aponta do pé da escada até o topo (dir: 0:+x, 1:+y, 2:-x, 3:-y)
    const dirVec = dir === 0 ? [1, 0] : dir === 1 ? [0, 1] : dir === 2 ? [-1, 0] : [0, -1];
    const perpVec = [-dirVec[1], dirVec[0]];

    const makePt = (along, perp) => ({
      x: pC.x + (dirVec[0] * along + perpVec[0] * perp) * half,
      y: pC.y + (dirVec[1] * along + perpVec[1] * perp) * half
    });
    const wp = (pt) => planeToWorld(pt.x, pt.y, map);

    // Monta os 3 prismas e ordena de trás para frente (painter's algorithm)
    const prisms = [];
    for (let i = 0; i < steps; i++) {
      const f0 = -1 + (i * 2) / steps;
      const f1 = -1 + ((i + 1) * 2) / steps;
      const stepTopH = baseH + ((i + 1) / steps);
      const topOff = isIso ? -stepTopH * ELEV_STEP_PX * elevProj : 0;
      const botOff = isIso ? -solidBotH * ELEV_STEP_PX * elevProj : 0;
      const c00 = wp(makePt(f0, -1));
      const c10 = wp(makePt(f1, -1));
      const c11 = wp(makePt(f1, 1));
      const c01 = wp(makePt(f0, 1));
      const centerY = (c00.y + c10.y + c11.y + c01.y) / 4;
      prisms.push({ c00, c10, c11, c01, topOff, botOff, centerY, stepTopH });
    }
    prisms.sort((a, b) => a.centerY - b.centerY);

    for (const pr of prisms) {
      const { c00, c10, c11, c01, topOff, botOff, stepTopH } = pr;
      if (isIso) {
        const faces = [
          { a: c00, b: c01, fill: pal.sideL },
          { a: c10, b: c11, fill: pal.sideR },
          { a: c01, b: c11, fill: pal.sideR },
          { a: c00, b: c10, fill: pal.sideL }
        ].map((f) => ({ ...f, my: (f.a.y + f.b.y) / 2 }))
         .sort((x, y) => x.my - y.my);

        for (const f of faces) {
          ctx.beginPath();
          ctx.moveTo(f.a.x, f.a.y + topOff);
          ctx.lineTo(f.b.x, f.b.y + topOff);
          ctx.lineTo(f.b.x, f.b.y + botOff);
          ctx.lineTo(f.a.x, f.a.y + botOff);
          ctx.closePath();
          ctx.fillStyle = f.fill;
          ctx.fill();
          ctx.strokeStyle = pal.stroke;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Topo do degrau (piso) sempre desenhado por último
      ctx.beginPath();
      ctx.moveTo(c00.x, c00.y + topOff);
      ctx.lineTo(c10.x, c10.y + topOff);
      ctx.lineTo(c11.x, c11.y + topOff);
      ctx.lineTo(c01.x, c01.y + topOff);
      ctx.closePath();
      ctx.fillStyle = pal.top;
      ctx.fill();
      if (stepTopH > 0) {
        ctx.fillStyle = `rgba(255, 248, 232, ${Math.min(0.48, stepTopH * 0.06).toFixed(3)})`;
        ctx.fill();
      } else if (stepTopH < 0) {
        ctx.fillStyle = `rgba(10, 12, 18, ${Math.min(0.42, -stepTopH * 0.06).toFixed(3)})`;
        ctx.fill();
      }
      ctx.strokeStyle = pal.stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawTerrainBlocks(map, cells, cellSet, isIso, bgImg, bgFlat, bounds) {
    const terrainObj = getTerrainObj(map);
    const entries = [];
    for (const [key, val] of Object.entries(terrainObj)) {
      if (!val || !TERRAIN_PALETTE[val.c] || !cellSet.has(key)) continue;
      const [qs, rs] = key.split(",");
      const q = Number(qs);
      const r = Number(rs);
      const pPos = cellToPlane(q, r, map);
      const wPos = planeToWorld(pPos.x, pPos.y, map);
      const tx = Number.isInteger(Number(val.tx)) && Number(val.tx) >= 0 ? Number(val.tx) : null;
      const ty = Number.isInteger(Number(val.ty)) && Number(val.ty) >= 0 ? Number(val.ty) : null;
      entries.push({
        key,
        q,
        r,
        c: val.c,
        h: clampElevation(val.h),
        stair: Number.isInteger(Number(val.stair)) && Number(val.stair) >= 0 && Number(val.stair) <= 3 ? Number(val.stair) : null,
        diff: (val.diff === "water" || val.diff === "snow" || val.diff === "cracked") ? val.diff : null,
        tx,
        ty,
        ts: val.ts || "",
        tsSz: Number(val.tsSz) === 32 || Number(val.tsSz) === 48 ? Number(val.tsSz) : 16,
        auto: val.auto === true,
        wPos
      });
    }
    if (entries.length === 0) return;

    entries.sort((a, b) => a.wPos.y - b.wPos.y);
    const effTilt = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    const tilesetImg = isSquareGrid(map) && map.tilesetUrl ? loadImage(map.tilesetUrl) : null;
    const tilesetSz = getTilesetSize(map);

    // Coleta bounding boxes de billboards (objetos de terreno + tokens) para deixar blocos altos que os ocultam semi-transparentes
    const occludeeBoxes = [];
    if (isIso) {
      const propsObj = getTerrainPropsObj(map);
      for (const [pkey, pval] of Object.entries(propsObj)) {
        if (!pval || !pval.ts || !cellSet.has(pkey)) continue;
        const [pqs, prs] = pkey.split(",");
        const pq = Number(pqs) || 0;
        const pr = Number(prs) || 0;
        const ph = getCellTerrainHeight(map, pq, pr);
        const ppPos = cellToPlane(pq, pr, map);
        const pwPos = planeToWorld(ppPos.x, ppPos.y, map);
        const groundY = pwPos.y - ph * ELEV_STEP_PX * elevProj + 8;
        const drawSz = SQUARE_SIZE * 1.15;
        occludeeBoxes.push({
          baseY: pwPos.y,
          h: ph,
          minX: pwPos.x - drawSz * 0.45,
          maxX: pwPos.x + drawSz * 0.45,
          minY: groundY - drawSz,
          maxY: groundY
        });
      }
      const visTokens = getVisibleMapTokens();
      for (const tk of visTokens) {
        const tq = Number(tk.q) || 0;
        const tr = Number(tk.r) || 0;
        const th = getCellTerrainHeight(map, tq, tr);
        const totalElev = clampElevation(tk.elevation) + th;
        const tpPos = cellToPlane(tq, tr, map);
        const twBase = planeToWorld(tpPos.x, tpPos.y, map);
        const twAnchor = getTokenAnchorWorld(tk, map);
        const radius = getTokenRadius(tk, map);
        const topY = twAnchor.y - totalElev * ELEV_STEP_PX * elevProj - radius * 2.0;
        const botY = twAnchor.y - totalElev * ELEV_STEP_PX * elevProj + radius * 0.25;
        occludeeBoxes.push({
          baseY: twBase.y,
          h: th + Math.max(0, Math.round(clampElevation(tk.elevation))),
          minX: twAnchor.x - radius * 0.9,
          maxX: twAnchor.x + radius * 0.9,
          minY: topY,
          maxY: botY
        });
      }
    }

    for (const e of entries) {
      const pal = TERRAIN_PALETTE[e.c];
      const planePts = getCellCornerPlanePoints(e.q, e.r, map);
      const basePts = planePts.map((pt) => planeToWorld(pt.x, pt.y, map));
      const yOff = isIso ? -e.h * ELEV_STEP_PX * elevProj : 0;
      const topPts = basePts.map((pt) => ({ x: pt.x, y: pt.y + yOff }));

      let occludesBillboard = false;
      if (isIso && occludeeBoxes.length > 0 && e.h > 0) {
        let bMinX = Infinity;
        let bMaxX = -Infinity;
        let bMinY = Infinity;
        let bMaxY = -Infinity;
        for (const pt of basePts) {
          if (pt.x < bMinX) bMinX = pt.x;
          if (pt.x > bMaxX) bMaxX = pt.x;
          if (pt.y < bMinY) bMinY = pt.y;
          if (pt.y > bMaxY) bMaxY = pt.y;
        }
        for (const pt of topPts) {
          if (pt.x < bMinX) bMinX = pt.x;
          if (pt.x > bMaxX) bMaxX = pt.x;
          if (pt.y < bMinY) bMinY = pt.y;
          if (pt.y > bMaxY) bMaxY = pt.y;
        }
        for (const ob of occludeeBoxes) {
          if (e.wPos.y <= ob.baseY + 2) continue;
          if (e.h <= ob.h) continue;
          if (bMaxX < ob.minX || bMinX > ob.maxX || bMaxY < ob.minY || bMinY > ob.maxY) continue;
          occludesBillboard = true;
          break;
        }
      }

      if (occludesBillboard) {
        ctx.save();
        ctx.globalAlpha = 0.42;
      }

      // Faces laterais 2.5D (quando em iso/iso34 e altura != 0, exceto escada que desenha os 3 degraus)
      if (isIso && e.stair === null && Math.abs(yOff) > 0.5) {
        const n = basePts.length;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const b1 = basePts[i];
          const b2 = basePts[j];
          const t1 = topPts[i];
          const t2 = topPts[j];
          const midX = (b1.x + b2.x) / 2;
          const midY = (b1.y + b2.y) / 2;
          // Checa altura do vizinho para fundir tiles adjacentes na mesma altura (sem paredes internas!)
          const edgeMidP = { x: (planePts[i].x + planePts[j].x) / 2, y: (planePts[i].y + planePts[j].y) / 2 };
          const cellCenterP = cellToPlane(e.q, e.r, map);
          const probeP = {
            x: cellCenterP.x + (edgeMidP.x - cellCenterP.x) * 1.45,
            y: cellCenterP.y + (edgeMidP.y - cellCenterP.y) * 1.45
          };
          const nb = planeToCell(probeP.x, probeP.y, map);
          const nbH = getCellTerrainHeight(map, nb.q, nb.r);
          if (e.h > 0 && nbH >= e.h) continue;
          if (e.h < 0 && nbH <= e.h) continue;
          if (e.h > 0 && midY < e.wPos.y - 0.5) continue;
          if (e.h < 0 && midY > e.wPos.y + 0.5) continue;
          ctx.beginPath();
          ctx.moveTo(t1.x, t1.y);
          ctx.lineTo(t2.x, t2.y);
          ctx.lineTo(b2.x, b2.y);
          ctx.lineTo(b1.x, b1.y);
          ctx.closePath();
          if (e.c !== "none") {
            ctx.fillStyle = midX < e.wPos.x ? pal.sideL : pal.sideR;
            ctx.fill();
            ctx.strokeStyle = pal.stroke;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          } else {
            ctx.fillStyle = midX < e.wPos.x ? "#1c1815" : "#110e0c";
            ctx.fill();
            ctx.strokeStyle = "rgba(0, 0, 0, 0.65)";
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (e.stair !== null && e.c !== "none") {
        drawStairBlock(e.q, e.r, e.h, e.stair, pal, isIso, elevProj, map);
        if (isTerrainMode && e.h !== 0) {
          ctx.save();
          ctx.font = "700 10px ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = "rgba(0,0,0,0.72)";
          ctx.fillText(e.h > 0 ? `+${e.h}` : String(e.h), e.wPos.x + 1, e.wPos.y + yOff + 1);
          ctx.fillStyle = "#ffe5a8";
          ctx.fillText(e.h > 0 ? `+${e.h}` : String(e.h), e.wPos.x, e.wPos.y + yOff);
          ctx.restore();
        }
        if (occludesBillboard) ctx.restore();
        continue;
      }

      // Face superior (usa o tileset salvo no próprio tile — trocar tileset não altera os já pintados!)
      const tileUrl = e.ts || map.tilesetUrl || "";
      const tileImg = tileUrl ? loadImage(tileUrl) : null;
      const tileSz = e.ts ? e.tsSz : tilesetSz;
      const tileIsA2 = e.ts ? (e.auto || /\/A2\.png$/i.test(e.ts)) : isAutotileA2Active(map);

      if (tileImg && e.tx !== null && e.ty !== null && isSquareGrid(map)) {
        const pCenter = cellToPlane(e.q, e.r, map);
        ctx.save();
        ctx.translate(0, yOff);
        if (isIso) applyPlaneTransform(ctx, map);
        ctx.imageSmoothingEnabled = false;
        if (tileIsA2) {
          const blockX = Math.floor(e.tx / 2);
          const blockY = Math.floor(e.ty / 3);
          drawAutotileA2Top(ctx, tileImg, tileSz, blockX, blockY, e.q, e.r, e.h, terrainObj, pCenter);
        } else {
          const sx = e.tx * tileSz;
          const sy = e.ty * tileSz;
          ctx.drawImage(
            tileImg,
            sx,
            sy,
            tileSz,
            tileSz,
            pCenter.x - SQUARE_SIZE / 2,
            pCenter.y - SQUARE_SIZE / 2,
            SQUARE_SIZE + 0.5,
            SQUARE_SIZE + 0.5
          );
        }
        ctx.restore();
      } else if (e.c !== "none") {
        ctx.beginPath();
        topPts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = pal.top;
        ctx.fill();
        if (e.h > 0) {
          ctx.fillStyle = `rgba(255, 248, 232, ${Math.min(0.48, e.h * 0.06).toFixed(3)})`;
          ctx.fill();
        } else if (e.h < 0) {
          ctx.fillStyle = `rgba(10, 12, 18, ${Math.min(0.42, -e.h * 0.06).toFixed(3)})`;
          ctx.fill();
        }
        ctx.strokeStyle = pal.stroke;
        ctx.lineWidth = 1;
        ctx.stroke();
        if (e.diff === "water") {
          ctx.save();
          ctx.beginPath();
          topPts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y + 5);
            else ctx.lineTo(pt.x, pt.y + 5);
          });
          ctx.closePath();
          ctx.fillStyle = "rgba(42, 138, 212, 0.50)";
          ctx.fill();
          ctx.strokeStyle = "rgba(150, 220, 255, 0.55)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();
        } else if (e.diff === "snow") {
          ctx.save();
          ctx.beginPath();
          topPts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y - 5);
            else ctx.lineTo(pt.x, pt.y - 5);
          });
          ctx.closePath();
          ctx.fillStyle = "rgba(240, 248, 255, 0.90)";
          ctx.fill();
          ctx.strokeStyle = "rgba(190, 215, 238, 0.78)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        } else if (e.diff === "cracked") {
          const cx = topPts.reduce((s, p) => s + p.x, 0) / topPts.length;
          const cy = topPts.reduce((s, p) => s + p.y, 0) / topPts.length;
          ctx.save();
          ctx.strokeStyle = "rgba(18, 14, 10, 0.65)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - 5);
          ctx.lineTo(cx - 2, cy + 1);
          ctx.lineTo(cx + 8, cy - 4);
          ctx.moveTo(cx - 2, cy + 1);
          ctx.lineTo(cx + 5, cy + 7);
          ctx.moveTo(cx + 2, cy - 1);
          ctx.lineTo(cx - 6, cy + 6);
          ctx.stroke();
          ctx.restore();
        }
      } else if (e.c === "none" && bgImg && !bgFlat && bounds) {
        // Puxa o recorte da imagem de fundo do mapa para o topo do bloco elevado
        ctx.save();
        ctx.beginPath();
        topPts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.clip();
        ctx.translate(0, yOff);
        if (isIso) applyPlaneTransform(ctx, map);
        ctx.drawImage(bgImg, bounds.minX, bounds.minY, bounds.width, bounds.height);
        ctx.restore();
        if (isTerrainMode) {
          ctx.save();
          ctx.beginPath();
          topPts.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = "rgba(240, 190, 150, 0.58)";
          ctx.lineWidth = 1.1;
          ctx.stroke();
          ctx.restore();
        }
      } else if (isTerrainMode) {
        ctx.save();
        ctx.beginPath();
        topPts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.closePath();
        ctx.fillStyle = "rgba(240, 190, 150, 0.08)";
        ctx.fill();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = "rgba(240, 190, 150, 0.58)";
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      // Mostra altura apenas durante o modo editar terreno
      if (isTerrainMode && e.h !== 0) {
        const lbl = e.h > 0 ? `+${e.h}` : String(e.h);
        ctx.save();
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(0,0,0,0.72)";
        ctx.fillText(lbl, e.wPos.x + 1, e.wPos.y + yOff + 1);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(lbl, e.wPos.x, e.wPos.y + yOff);
        ctx.restore();
      }

      if (occludesBillboard) {
        ctx.restore();
      }
    }
  }

  function findTokenAtWorld(wx, wy, orientation, map) {
    const list = getVisibleMapTokens();
    const isIso = isIsoMode(map);
    const effTilt = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    let best = null;
    let bestScore = Infinity;
    for (let i = list.length - 1; i >= 0; i--) {
      const t = list[i];
      const terrainH = getCellTerrainHeight(map, Number(t.q) || 0, Number(t.r) || 0);
      const elev = isIso ? clampElevation(t.elevation) + terrainH : 0;
      const wPos = getTokenAnchorWorld(t, map);
      const baseR = getTokenRadius(t, map);
      const hitR = baseR * 1.18;
      const yLiftIso = isIso ? baseR * 0.72 * elevProj : 0;
      const halfDropY = (t.fallingTo && t.fallingTo.mapId) ? Math.max(18, getLayerViewGap(map) * ELEV_STEP_PX * 0.45) : 0;
      const drawY = isIso ? wPos.y - yLiftIso - elev * ELEV_STEP_PX * elevProj + halfDropY : wPos.y + halfDropY;
      const dist = Math.hypot(wx - wPos.x, wy - drawY);
      if (dist <= hitR && dist < bestScore) {
        bestScore = dist;
        best = t;
      }
    }
    return best;
  }

  function traceTokenShape(kind, cx, cy, radius) {
    ctx.beginPath();
    if (kind === "npc") {
      const s = radius * 0.92;
      ctx.rect(cx - s, cy - s, s * 2, s * 2);
    } else if (kind === "prop") {
      const r = radius * 1.1;
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.95, cy + r * 0.78);
      ctx.lineTo(cx - r * 0.95, cy + r * 0.78);
      ctx.closePath();
    } else {
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    }
  }

  function setRangePreview(token, rangeTiles, rangeType = "circle") {
    const map = getActiveMap();
    const safeType = ["line", "cone", "self", "wall"].includes(rangeType) ? rangeType : "circle";
    const r = safeType === "self" ? 0 : Math.max(0, Math.round(Number(rangeTiles) || 0));
    if (!token || !map || (safeType !== "self" && r <= 0)) {
      rangePreview = null;
      rangeClearBtn.hidden = true;
      render();
      return;
    }
    rangePreview = {
      tokenId: token.id,
      mapId: map.id,
      range: r,
      rangeType: safeType
    };
    const typeNames = { circle: "Circular", line: "Linha", cone: "Cone", self: "Self", wall: "Wall Line" };
    rangeClearBtn.textContent = safeType === "self"
      ? `Alcance: Self · ×`
      : `Alcance ${typeNames[safeType]}: ${r} (${formatDistance(r, map)}) · ×`;
    rangeClearBtn.hidden = false;
    render();
  }

  function clearRangePreview() {
    pendingTargetRoll = null;
    rangeHoverCell = null;
    if (!rangePreview) return;
    rangePreview = null;
    rangeClearBtn.hidden = true;
    render();
  }

  function getRangePreviewCells(origin, range, rangeType, hoverCell, cells, map) {
    return getRangePreviewCellsPure(origin, range, rangeType, hoverCell, cells, map, isCellBlocked);
  }

  function closeRollConfirmModal() {
    if (rollConfirmModal) rollConfirmModal.hidden = true;
    activeRollConfirmHandler = null;
  }

  function openRollConfirmModal({ title, summary, targetsText, costsText, canBoost, dcCur, dcMax, showPartPicker = false, defaultPart = "body", onConfirm }) {
    if (!rollConfirmModal) {
      if (typeof onConfirm === "function") onConfirm(false, defaultPart);
      return;
    }
    if (rollConfirmTitleEl) rollConfirmTitleEl.textContent = title || "Confirmar ataque";
    if (rollConfirmSummaryEl) rollConfirmSummaryEl.textContent = summary || "";
    if (rollConfirmTargetsEl) rollConfirmTargetsEl.textContent = targetsText || "";
    if (rollConfirmCostsEl) {
      rollConfirmCostsEl.textContent = costsText || "";
      rollConfirmCostsEl.hidden = !costsText;
    }
    selectedRollConfirmPart = BODY_PART_LABELS[defaultPart] ? defaultPart : "body";
    if (rollConfirmPartWrap) {
      rollConfirmPartWrap.hidden = !showPartPicker;
      if (rollConfirmPartsEl) {
        rollConfirmPartsEl.querySelectorAll("button[data-part]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.part === selectedRollConfirmPart);
        });
      }
    }
    if (rollConfirmBoostWrap) {
      rollConfirmBoostWrap.hidden = !canBoost;
      if (rollConfirmBoostCheck) rollConfirmBoostCheck.checked = false;
      if (rollConfirmBoostText && canBoost) {
        rollConfirmBoostText.textContent = `Gastar +1 DC para rolar +1d10 no Teste (DC atual: ${dcCur}/${dcMax})`;
      }
    }
    activeRollConfirmHandler = onConfirm;
    rollConfirmModal.hidden = false;
    if (rollConfirmOkBtn) rollConfirmOkBtn.focus();
  }

  function renderRollsList() {
    const token = activeRollsTokenId && tokens[activeRollsTokenId]
      ? { id: activeRollsTokenId, ...tokens[activeRollsTokenId] }
      : null;
    rollsListEl.textContent = "";
    if (!token) return;
    const fromSheet = isSheetLinkedToken(token);
    rollsTitleEl.textContent = fromSheet ? `Rolagens · ${token.name} (Ficha)` : `Rolagens · ${token.name}`;
    if (rollNewBtn) rollNewBtn.hidden = fromSheet;

    const list = getRollsArray(token);
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "handouts-empty";
      empty.textContent = fromSheet
        ? "Nenhum roll cadastrado na ficha. Crie e edite rolls na aba Ficha."
        : "Nenhuma rolagem salva neste token.";
      rollsListEl.appendChild(empty);
      return;
    }

    for (const r of list) {
      const row = document.createElement("div");
      row.className = "board-roll-item";

      const meta = document.createElement("div");
      meta.className = "board-roll-meta";

      const title = document.createElement("span");
      title.className = "board-roll-title";
      title.textContent = r.title;
      if (!fromSheet) {
        title.title = "Clique para editar";
        title.addEventListener("click", () => openRollEditModal(r));
      }

      const details = [r.formula];
      const rType = ["line", "cone", "self", "wall"].includes(r.rangeType) ? r.rangeType : "circle";
      const typeNames = { circle: "Circ.", line: "Linha", cone: "Cone", self: "Self", wall: "Wall" };
      if (rType === "self") details.push("Self");
      else if (Number(r.range) > 0) details.push(`${r.range}t ${typeNames[rType]}`);
      const costStr = formatRollCostsSummary(r);
      if (costStr) details.push(costStr);

      const sub = document.createElement("span");
      sub.className = "board-roll-sub";
      sub.textContent = details.join(" · ");
      meta.append(title, sub);

      row.appendChild(meta);
      if (!fromSheet) {
        const actions = document.createElement("div");
        actions.className = "board-roll-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-ghost";
        editBtn.textContent = "✎";
        editBtn.title = "Editar rolagem";
        editBtn.addEventListener("click", () => openRollEditModal(r));
        actions.appendChild(editBtn);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "btn btn-ghost ctx-danger";
        delBtn.textContent = "×";
        delBtn.title = "Remover rolagem";
        delBtn.addEventListener("click", () => {
          const { db } = getContext();
          if (db) {
            remove(ref(db, getBoardPath(`tokens/${token.id}/rolls/${r.id}`))).catch(() => {});
          } else if (localState.tokens[token.id]?.rolls) {
            delete localState.tokens[token.id].rolls[r.id];
            tokens = localState.tokens;
            renderRollsList();
          }
        });
        actions.appendChild(delBtn);

        row.appendChild(actions);
      }

      rollsListEl.appendChild(row);
    }
  }

  function openRollsModal(token) {
    if (!token) return;
    activeRollsTokenId = token.id;
    renderRollsList();
    rollsModal.hidden = false;
  }

  function openRollEditModal(existingRoll = null) {
    rollErrorEl.hidden = true;
    editingRollId = existingRoll ? existingRoll.id : null;
    rollEditTitleEl.textContent = existingRoll ? "Editar rolagem" : "Nova rolagem";
    rollNameInput.value = existingRoll?.title || "";
    rollFormulaInput.value = existingRoll?.formula || "2d10";
    rollRangeInput.value = String(existingRoll?.range ?? 1);
    if (rollRangeTypeInput) {
      rollRangeTypeInput.value = ["line", "cone", "self", "wall"].includes(existingRoll?.rangeType)
        ? existingRoll.rangeType
        : "circle";
    }
    if (rollVfxInput) {
      rollVfxInput.value = String(existingRoll?.vfx || "");
    }
    if (rollVfxDurInput) {
      rollVfxDurInput.value = String(Math.max(0, Math.round(Number(existingRoll?.vfxDur) || 0)));
    }
    rollPmInput.value = String(existingRoll?.costPm ?? 0);
    rollPeInput.value = String(existingRoll?.costPe ?? 0);
    rollDcInput.value = String(existingRoll?.costDc ?? 0);
    if (rollPaInput) rollPaInput.value = String(existingRoll?.costPa ?? 1);
    rollEditModal.hidden = false;
    rollNameInput.focus();
  }

  function getCombatOwnerMap(map = getActiveMap()) {
    if (!map || !map.id) return null;
    const floors = getFloorsForMap(map);
    return floors[0] || map;
  }

  function getActiveCombat(map = getActiveMap()) {
    const owner = getCombatOwnerMap(map);
    return getActiveCombatPure(owner || map);
  }

  function isTokenUnavailableInCombat(tokenId, combat, map = getActiveMap()) {
    const t = tokens[tokenId];
    if (!t || !map || t.onMap === false) return true;
    const floors = getFloorsForMap(map);
    const sameGroup = floors.length > 1
      ? floors.some((f) => f.id === t.mapId)
      : t.mapId === map.id;
    if (!sameGroup) return true;
    if (combat && combat.skipped && combat.skipped[tokenId]) return true;
    if (Array.isArray(t.statuses) && t.statuses.includes("down")) return true;
    return false;
  }

  function getActiveCombatTokenId(map = getActiveMap()) {
    const owner = getCombatOwnerMap(map);
    return getActiveCombatTokenIdPure(owner || map, tokens);
  }

  function focusOnToken(token, map = getActiveMap()) {
    if (!token || !map) return;
    if (token.mapId && token.mapId !== map.id && maps[token.mapId]) {
      const sameFloors = getFloorsForMap(map);
      if (sameFloors.some((f) => f.id === token.mapId)) {
        switchToMapFloor(token.mapId);
        map = maps[token.mapId];
      }
    }
    const pPos = cellToPlane(Number(token.q) || 0, Number(token.r) || 0, map);
    const wPos = planeToWorld(pPos.x, pPos.y, map);
    const isIso = isIsoMode(map);
    const terrainH = getCellTerrainHeight(map, Number(token.q) || 0, Number(token.r) || 0);
    const elev = isIso ? clampElevation(token.elevation) + terrainH : 0;
    const yLift = isIso ? HEX_SIZE * 0.72 * 0.45 : 0;
    camX = wPos.x;
    camY = wPos.y - yLift - elev * ELEV_STEP_PX;
    render();
  }

  function saveCombatState(mapId, combatObj) {
    const { db } = getContext();
    const rawM = mapId && maps[mapId] ? { id: mapId, ...maps[mapId] } : getActiveMap();
    const ownerMap = getCombatOwnerMap(rawM);
    const targetId = (ownerMap && ownerMap.id) ? ownerMap.id : (rawM && rawM.id ? rawM.id : mapId);
    if (!targetId) return;
    if (maps[targetId]) {
      maps[targetId].combat = combatObj;
    }
    if (db) {
      set(ref(db, getBoardPath(`maps/${targetId}/combat`)), combatObj).catch(() => {});
    } else if (localState.maps[targetId]) {
      localState.maps[targetId].combat = combatObj;
      renderCombatPanel(true);
    const curMapVfx = getActiveMap();
    const evVfx = curMapVfx?.lastVfx;
    if (evVfx && evVfx.id && evVfx.id !== lastSeenVfxId) {
      const wasEmpty = !lastSeenVfxId;
      lastSeenVfxId = evVfx.id;
      if (!wasEmpty) {
        if (evVfx.type && Array.isArray(evVfx.targets)) {
          const effTiltV = isIsoMode(curMapVfx) ? getEffectiveCamAngles(curMapVfx).tilt : 1;
          const elevProjV = isIsoMode(curMapVfx) ? Math.sqrt(Math.max(0, 1 - effTiltV * effTiltV)) / Math.sqrt(0.75) : 0;
          const coordWorld = (q, r, e) => {
            const p = cellToPlane(Number(q) || 0, Number(r) || 0, curMapVfx);
            const w = planeToWorld(p.x, p.y, curMapVfx);
            const th = getCellTerrainHeight(curMapVfx, Number(q) || 0, Number(r) || 0);
            const el = isIsoMode(curMapVfx) ? clampElevation(e) + th : 0;
            return { x: w.x, y: w.y - el * ELEV_STEP_PX * elevProjV - (isIsoMode(curMapVfx) ? 14 : 0) };
          };
          const fW = coordWorld(evVfx.fromQ, evVfx.fromR, evVfx.fromE);
          for (const t of evVfx.targets) {
            vfx.spawn(evVfx.type, fW, coordWorld(t.q, t.r, t.e));
          }
        }
        if (Array.isArray(evVfx.shakeIds) && evVfx.shakeIds.length > 0) {
          triggerTokenShake(evVfx.shakeIds);
        }
        scheduleRender();
      }
    }
      render();
    }
  }

  let turnStepTimer = null;

  function stepCombatTurn(direction) {
    const map = getActiveMap();
    const combat = getActiveCombat(map);
    if (!map || !combat || combat.order.length === 0) return;

    if (direction > 0) {
      if (turnStepTimer) return;
      turnStepTimer = window.setTimeout(() => {
        turnStepTimer = null;
        executeStepCombatTurn(direction);
      }, 400);
      return;
    }
    executeStepCombatTurn(direction);
  }

  function executeStepCombatTurn(direction) {
    const map = getActiveMap();
    const combat = getActiveCombat(map);
    if (!map || !combat || combat.order.length === 0) return;

    const len = combat.order.length;
    let round = combat.round;
    let idx = combat.turnIndex;

    for (let i = 0; i < len; i++) {
      let nextIdx = idx + direction;
      let nextRound = round;
      if (nextIdx >= len) {
        nextIdx = 0;
        nextRound += 1;
      } else if (nextIdx < 0) {
        if (round <= 1) {
          return;
        }
        nextIdx = len - 1;
        nextRound -= 1;
      }
      idx = nextIdx;
      round = nextRound;
      const candidateId = combat.order[idx];
      if (!isTokenUnavailableInCombat(candidateId, combat, map)) {
        if (direction > 0) {
          decrementTokenStatusDurations(candidateId);
          if (round > combat.round) decrementMapRollAoes(map);
          const fallTok = tokens[candidateId];
          if (fallTok && fallTok.fallingTo && fallTok.fallingTo.mapId && maps[fallTok.fallingTo.mapId]) {
            const ft = fallTok.fallingTo;
            const dropPx = Math.max(36, getLayerViewGap(map) * ELEV_STEP_PX) * (Number(ft.dropLevels) || 1) * 0.6;
            fallTok.mapId = ft.mapId;
            fallTok.q = ft.q;
            fallTok.r = ft.r;
            fallTok.fallingTo = null;
            saveTokenPatch(candidateId, { mapId: ft.mapId, q: ft.q, r: ft.r, fallingTo: null });
            switchToMapFloor(ft.mapId);
            triggerTokenFall(candidateId, -dropPx, 420);
            const fallMeters = Number(ft.dropMeters) || (getLayerViewGap(map) * (Number(ft.dropLevels) || 1));
            applyFallDamage(candidateId, fallMeters);
          }
        }
        saveCombatState(map.id, {
          active: true,
          round,
          turnIndex: idx,
          order: combat.order,
          skipped: combat.skipped,
          pa: 3
        });
        const { onTurnChange } = getContext();
        const nextTok = tokens[candidateId];
        if (typeof onTurnChange === "function" && nextTok?.name) {
          onTurnChange(nextTok.name);
        }
        return;
      }
    }
  }

  function renderCombatPanel(allowFocus = false) {
    const { isGm } = getContext();
    const map = getActiveMap();
    combatOpenBtn.hidden = !isGm || !map;

    const combat = getActiveCombat(map);
    if (!combat || !map) {
      combatPanel.hidden = true;
      return;
    }

    combatPanel.hidden = false;
    combatRoundLabel.textContent = `Rodada ${combat.round}`;
    combatPrevBtn.hidden = !isGm;
    combatNextBtn.hidden = !isGm;
    combatEndBtn.hidden = !isGm;

    const activeTokenId = combat.order[combat.turnIndex];
    const activeToken = activeTokenId && tokens[activeTokenId] ? { id: activeTokenId, ...tokens[activeTokenId] } : null;

    combatOrderList.textContent = "";
    combat.order.forEach((tokenId, idx) => {
      const t = tokens[tokenId];
      if (!t) return;
      if (!isGm && t.visible === false) return;

      const li = document.createElement("li");
      li.className = "combat-order-item";
      if (idx === combat.turnIndex) {
        li.classList.add("is-current");
        const arrow = document.createElement("span");
        arrow.className = "combat-turn-arrow";
        arrow.setAttribute("aria-hidden", "true");
        li.appendChild(arrow);
      }
      const isSkipped = Boolean(combat.skipped[tokenId]) || (Array.isArray(t.statuses) && t.statuses.includes("down"));
      if (isSkipped) li.classList.add("is-skipped");

      const nameSpan = document.createElement("span");
      nameSpan.className = "combat-item-name";
      nameSpan.textContent = t.name;
      nameSpan.style.color = isValidHexColor(t.color) ? t.color : "#e8e2dc";
      nameSpan.title = t.name;
      nameSpan.addEventListener("click", () => {
        selectedTokenId = tokenId;
        focusOnToken({ id: tokenId, ...t }, map);
        renderTokensList();
      });
      li.appendChild(nameSpan);

      if (isGm) {
        const skipBtn = document.createElement("button");
        skipBtn.type = "button";
        skipBtn.className = "combat-skip-btn";
        skipBtn.textContent = "×";
        skipBtn.title = combat.skipped[tokenId] ? "Reativar no combate" : "Pular/marcar caído";
        skipBtn.addEventListener("click", () => {
          const nextSkipped = { ...(combat.skipped || {}) };
          if (nextSkipped[tokenId]) delete nextSkipped[tokenId];
          else nextSkipped[tokenId] = true;
          saveCombatState(map.id, {
            active: true,
            round: combat.round,
            turnIndex: combat.turnIndex,
            order: combat.order,
            skipped: nextSkipped
          });
        });
        li.appendChild(skipBtn);
      }

      combatOrderList.appendChild(li);
    });

    if (allowFocus && activeToken) {
      const combatOwner = getCombatOwnerMap(map) || map;
      const sig = `${combatOwner.id}|${combat.round}|${combat.turnIndex}|${activeToken.id}`;
      if (sig !== lastTurnSignature) {
        const hadPrev = Boolean(lastTurnSignature);
        lastTurnSignature = sig;
        if (isGm || activeToken.visible !== false) {
          focusOnToken(activeToken, map);
          if (hadPrev) {
            const { sfx } = getContext();
            if (sfx) sfx.playTurnChime();
          }
        }
      }
    }
  }

  function renderCombatSetupList() {
    combatSetupList.textContent = "";
    if (combatDraftItems.length === 0) {
      const empty = document.createElement("div");
      empty.className = "handouts-empty";
      empty.textContent = "Coloque tokens no mapa antes de iniciar o combate.";
      combatSetupList.appendChild(empty);
      return;
    }

    combatDraftItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "combat-setup-row";

      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = item.enabled;
      check.addEventListener("change", () => {
        item.enabled = check.checked;
      });

      const name = document.createElement("span");
      name.className = "combat-setup-name";
      name.textContent = item.name;
      name.style.color = isValidHexColor(item.color) ? item.color : "#e8e2dc";

      const upBtn = document.createElement("button");
      upBtn.type = "button";
      upBtn.className = "combat-icon-btn";
      upBtn.textContent = "↑";
      upBtn.disabled = idx === 0;
      upBtn.addEventListener("click", () => {
        if (idx === 0) return;
        const [moved] = combatDraftItems.splice(idx, 1);
        combatDraftItems.splice(idx - 1, 0, moved);
        renderCombatSetupList();
      });

      const downBtn = document.createElement("button");
      downBtn.type = "button";
      downBtn.className = "combat-icon-btn";
      downBtn.textContent = "↓";
      downBtn.disabled = idx === combatDraftItems.length - 1;
      downBtn.addEventListener("click", () => {
        if (idx === combatDraftItems.length - 1) return;
        const [moved] = combatDraftItems.splice(idx, 1);
        combatDraftItems.splice(idx + 1, 0, moved);
        renderCombatSetupList();
      });

      row.append(check, name, upBtn, downBtn);
      combatSetupList.appendChild(row);
    });
  }

  function openCombatModal() {
    const map = getActiveMap();
    if (!map) return;
    combatErrorEl.hidden = true;
    const existing = getActiveCombat(map);
    const floorIdSet = new Set(getFloorsForMap(map).map((f) => f.id));
    if (floorIdSet.size === 0) floorIdSet.add(map.id);
    const onMapTokens = Object.entries(tokens)
      .filter(([, t]) => t && floorIdSet.has(t.mapId) && t.onMap !== false && t.kind !== "info" && t.kind !== "prop")
      .map(([id, t]) => ({ id, ...t }));

    const orderMap = new Map();
    if (existing) {
      existing.order.forEach((id, i) => orderMap.set(id, i));
    }

    onMapTokens.sort((a, b) => {
      const ia = orderMap.has(a.id) ? orderMap.get(a.id) : 9999;
      const ib = orderMap.has(b.id) ? orderMap.get(b.id) : 9999;
      if (ia !== ib) return ia - ib;
      return String(a.name).localeCompare(String(b.name), "pt-BR");
    });

    combatDraftItems = onMapTokens.map((t) => ({
      id: t.id,
      name: t.name,
      color: t.color,
      enabled: existing ? orderMap.has(t.id) : true
    }));

    renderCombatSetupList();
    combatModal.hidden = false;
  }

  function drawToken(token, x, y, alphaOverride = 1, isIso = false) {
    const { isGm } = getContext();
    const hiddenForPlayers = isTokenHiddenForPlayers(token);
    const alpha = hiddenForPlayers && isGm
      ? Math.min(alphaOverride, token.kind === "info" ? 0.38 : 0.5)
      : alphaOverride;
    const curMapForSize = getActiveMap();
    const radius = getTokenRadius(token, curMapForSize);
    const baseRadius = HEX_SIZE * 0.72;
    const borderColor = isValidHexColor(token.color) ? token.color : "#b87a4e";
    const tokenElev = isIso ? clampElevation(token.elevation) : 0;
    const terrainH = isIso ? getCellTerrainHeight(curMapForSize, Number(token.q) || 0, Number(token.r) || 0) : 0;
    const elev = tokenElev + terrainH;
    const effTilt = isIso ? getEffectiveCamAngles(curMapForSize).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    const groundY = isIso ? y - terrainH * ELEV_STEP_PX * elevProj : y;
    const yLiftIso = radius * 0.72 * elevProj;
    const drawY = isIso ? y - yLiftIso - elev * ELEV_STEP_PX * elevProj : y;

    ctx.save();
    ctx.globalAlpha = alpha;
    const isFallingPending = Boolean(token.fallingTo && token.fallingTo.mapId);
    const fallAnimY = token.id ? getTokenFallOffset(token.id) : 0;
    const curCellDiff = curMapForSize?.terrain?.[`${Number(token.q) || 0},${Number(token.r) || 0}`]?.diff || null;
    const diffSinkY = (Number(token.elevation) || 0) > 0 ? 0 : (curCellDiff === "snow" ? 5 : (curCellDiff === "water" ? 3 : 0));
    const halfDropY = isFallingPending ? Math.max(18, getLayerViewGap(curMapForSize) * ELEV_STEP_PX * 0.45) : 0;
    const shake = token.id ? getTokenShakeOffset(token.id) : { dx: 0, dy: 0 };
    if (shake.dx !== 0 || shake.dy !== 0 || fallAnimY !== 0 || halfDropY !== 0 || diffSinkY !== 0) {
      ctx.translate(shake.dx, shake.dy + fallAnimY + halfDropY + diffSinkY);
    }

    if (isIso && token.kind !== "info" && tokenElev > 0) {
      const heightRatio = Math.max(0, Math.min(1, tokenElev / ELEV_MAX));
      const shadowScale = Math.max(0.2, 1 - heightRatio * 0.8);
      const shadowYScale = Math.max(0.18, effTilt / ISO_Y_SCALE);

      ctx.beginPath();
      ctx.ellipse(x, groundY + 2, baseRadius * 0.82 * shadowScale, baseRadius * 0.34 * shadowScale * shadowYScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#000000";
      ctx.fill();

      if (elevProj > 0.05) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(x, groundY + 2);
        ctx.lineTo(x, drawY + radius);
        ctx.strokeStyle = "rgba(0, 0, 0, 0.78)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#f0be96";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (token.kind === "info") {
      ctx.save();
      ctx.font = `900 ${Math.round(radius * 1.45)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(18, 16, 14, 0.9)";
      ctx.strokeText("!", x, drawY + 1);
      ctx.fillStyle = token.id === selectedTokenId ? "#f0be96" : "#e8e2dc";
      ctx.fillText("!", x, drawY + 1);
      ctx.restore();
    } else {
      const img = loadImage(token.imageUrl);
      if (img) {
        const ratio = Math.min((radius * 2) / img.width, (radius * 2) / img.height);
        const dw = img.width * ratio;
        const dh = img.height * ratio;
        const imgY = isIso ? (y + baseRadius * 0.25 - elev * ELEV_STEP_PX * elevProj) - dh : y - dh / 2;
        ctx.drawImage(img, x - dw / 2, imgY, dw, dh);
      } else {
        traceTokenShape(token.kind, x, drawY, radius);
        ctx.fillStyle = "#191614";
        ctx.fill();

        ctx.fillStyle = borderColor;
        ctx.font = `700 ${Math.round(radius * 0.6)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(getInitials(token.name), x, token.kind === "prop" ? drawY + radius * 0.22 : drawY + 1);

        traceTokenShape(token.kind, x, drawY, radius);
        ctx.lineWidth = token.id === selectedTokenId ? 3.5 : 2.5;
        ctx.strokeStyle = borderColor;
        ctx.stroke();
      }

      if (token.id === getActiveCombatTokenId()) {
        ctx.save();
        traceTokenShape(token.kind, x, drawY, radius + 5);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#f0be96";
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.restore();
      }

      const activeCombat = getActiveCombat();
      const isPvZero = isTokenVitalDown(token);
      const isMarkedDown =
        isPvZero ||
        Boolean(activeCombat && activeCombat.skipped && activeCombat.skipped[token.id]) ||
        (Array.isArray(token.statuses) && token.statuses.includes("down"));
      if (isMarkedDown) {
        ctx.save();
        ctx.globalAlpha = alpha;
        const xs = radius * 0.78;
        ctx.lineCap = "square";
        ctx.beginPath();
        ctx.moveTo(x - xs, drawY - xs);
        ctx.lineTo(x + xs, drawY + xs);
        ctx.moveTo(x + xs, drawY - xs);
        ctx.lineTo(x - xs, drawY + xs);
        ctx.lineWidth = 6;
        ctx.strokeStyle = "rgba(18, 16, 14, 0.75)";
        ctx.stroke();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = "#e05252";
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.restore();

    if (isIso && elev !== 0) {
      ctx.save();
      ctx.font = "700 10px ui-monospace, monospace";
      const elevText = String(elev);
      const tw = Math.max(16, ctx.measureText(elevText).width + 6);
      const bx = x - radius - tw + 4;
      const by = drawY - 8;
      ctx.fillStyle = "rgba(18, 16, 14, 0.92)";
      ctx.fillRect(bx, by, tw, 16);
      ctx.fillStyle = elev > 0 ? "#f0be96" : "#9ec5e6";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(elevText, bx + tw / 2, by + 8);
      ctx.restore();
    }

    const isFlankedNow = token.kind !== "info" && token.kind !== "prop" && isTokenFlanked(token, getActiveMap()).flanked;
    if (isFlankedNow) {
      ctx.save();
      traceTokenShape(token.kind, x, drawY, radius + 6);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#ff9638";
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      const flLabel = "⚔ FLANQUEADO";
      ctx.font = "800 9.5px ui-monospace, monospace";
      const flW = ctx.measureText(flLabel).width + 10;
      const flH = 15;
      const flX = x - flW / 2;
      const flY = drawY + radius + 3;
      ctx.fillStyle = "rgba(44, 18, 8, 0.94)";
      ctx.strokeStyle = "#ff9638";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(flX, flY, flW, flH, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd6a0";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(flLabel, x, flY + flH / 2 + 0.5);
      ctx.restore();
    }

    const badgeItems = [];
    if (hiddenForPlayers && isGm) badgeItems.push({ emoji: "🙈", dur: "" });
    const statusList = Array.isArray(token.statuses) ? token.statuses : [];
    const statusDurations = token.statusDurations && typeof token.statusDurations === "object" ? token.statusDurations : {};
    for (const statusId of statusList) {
      const def = BOARD_STATUSES.find((s) => s.id === statusId);
      if (def) {
        const dur = Number(statusDurations[statusId]);
        badgeItems.push({ emoji: def.emoji, dur: Number.isFinite(dur) && dur > 0 ? String(Math.round(dur)) : "" });
      }
    }

    if (badgeItems.length > 0) {
      ctx.save();
      const emojiFont = "12px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
      const durFont = "800 11px ui-monospace, monospace";
      let totalW = 6;
      for (const b of badgeItems) {
        ctx.font = emojiFont;
        b.ew = ctx.measureText(b.emoji).width;
        totalW += b.ew;
        if (b.dur) {
          ctx.font = durFont;
          b.dw = ctx.measureText(b.dur).width + 2;
          totalW += b.dw;
        } else {
          b.dw = 0;
        }
      }
      const rightEdge = x + radius + 6;
      const topY = drawY - radius - 18;
      ctx.fillStyle = "rgba(18, 16, 14, 0.88)";
      ctx.fillRect(rightEdge - totalW, topY, totalW, 16);
      let cursorX = rightEdge - totalW + 3;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const midY = topY + 8;
      for (const b of badgeItems) {
        ctx.font = emojiFont;
        ctx.fillText(b.emoji, cursorX, midY);
        cursorX += b.ew;
        if (b.dur) {
          ctx.font = durFont;
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#000000";
          ctx.strokeText(b.dur, cursorX + 1, midY + 0.5);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(b.dur, cursorX + 1, midY + 0.5);
          cursorX += b.dw;
        }
      }
      ctx.restore();
    }

    // Barras compactas acima dos tokens: PM / PE / DC para NPCs e Jogadores (sem PV, que fica na silhueta); apenas PV para props
    let barsExtraY = 0;
    if (token.kind === "npc" || token.kind === "player" || token.kind === "prop") {
      const b = getNpcBars(token);
      const activeBars = [];
      if (token.kind === "prop") {
        if (b.pvMax > 0) activeBars.push({ cur: b.pvCur, max: b.pvMax, color: "#c95a5a" });
      } else {
        const { getSheetById: getShBar, getSheetStatsById: getStBar } = getContext();
        const shBar = token.sheetId && typeof getShBar === "function" ? getShBar(token.sheetId) : null;
        const stBar = token.sheetId && typeof getStBar === "function" ? getStBar(token.sheetId) : null;
        const curBars = shBar?.currentBars || {};
        const pmMax = b.pmMax > 0 ? b.pmMax : Math.max(0, Number(curBars.pmMax) || Number(stBar?.pmMax) || 0);
        const pmCur = b.pmMax > 0 ? b.pmCur : (curBars.pmMax > 0 ? Number(curBars.pmCur) || 0 : pmMax);
        const peMax = b.peMax > 0 ? b.peMax : Math.max(0, Number(curBars.peMax) || Number(stBar?.peMax) || 0);
        const peCur = b.peMax > 0 ? b.peCur : (curBars.peMax > 0 ? Number(curBars.peCur) || 0 : peMax);
        const dcMax = b.dcMax > 0 ? b.dcMax : Math.max(0, Number(stBar?.dcMax) || 0);
        const dcCur = b.dcMax > 0 ? b.dcCur : (token.dcCur !== undefined ? Math.max(0, Number(token.dcCur) || 0) : dcMax);
        if (pmMax > 0) activeBars.push({ cur: pmCur, max: pmMax, color: "#5a8ec9" });
        if (peMax > 0) activeBars.push({ cur: peCur, max: peMax, color: "#c9ab4f" });
        if (dcMax > 0) activeBars.push({ cur: dcCur, max: dcMax, color: "#e6b94c" });
      }

      if (activeBars.length > 0) {
        const bw = Math.max(46, Math.min(88, radius * 1.8));
        const bh = 5;
        const gap = 2;
        const totalH = activeBars.length * bh + (activeBars.length - 1) * gap;
        const bx = x - bw / 2;
        const by = drawY - radius - (badgeItems.length > 0 ? 22 : 6) - totalH;

        ctx.save();
        activeBars.forEach((bar, idx) => {
          const yRow = by + idx * (bh + gap);
          const pct = Math.max(0, Math.min(1, bar.max > 0 ? bar.cur / bar.max : 0));
          ctx.fillStyle = "rgba(10, 8, 6, 0.9)";
          ctx.fillRect(bx - 1, yRow - 1, bw + 2, bh + 2);
          ctx.fillStyle = bar.color;
          ctx.fillRect(bx, yRow, bw * pct, bh);
        });
        ctx.restore();

        if (token.kind === "npc" || token.kind === "prop") {
          npcBarHitboxes.push({
            tokenId: token.id,
            x1: bx - 3,
            y1: by - 3,
            x2: bx + bw + 3,
            y2: by + totalH + 3
          });
        }
        barsExtraY = totalH + 4;
      }
    }

    // Mini-botão de Silhueta (Cabeça, Corpo, Braços, Pernas) para todo token com ficha vinculada
    if (token.sheetId && token.kind !== "info" && token.kind !== "prop") {
      const { getSheetById: getShMini } = getContext();
      const shMini = typeof getShMini === "function" ? getShMini(token.sheetId) : null;
      const partsObj = shMini?.health?.parts || {};
      let worstPct = 1;
      let hasAnyMax = false;
      for (const pk of ["head", "body", "armLeft", "armRight", "legLeft", "legRight"]) {
        const p = partsObj[pk];
        if (p && Number(p.pvMax) > 0) {
          hasAnyMax = true;
          worstPct = Math.min(worstPct, Math.max(0, Number(p.pvCur) || 0) / Number(p.pvMax));
        }
      }
      if (!hasAnyMax && token.kind === "npc") {
        const nb = getNpcBars(token);
        if (nb.pvMax > 0) worstPct = Math.max(0, nb.pvCur) / nb.pvMax;
      }
      const badgeCol = worstPct <= 0 ? "#66615d" : worstPct < 0.35 ? "#ff6b6b" : worstPct < 0.7 ? "#f5c84c" : "#5ad484";
      const bs = 14;
      const mbx = x + Math.max(23, Math.min(44, radius * 0.9)) + 4;
      const mby = drawY - radius - (badgeItems.length > 0 ? 22 : 6) - bs;
      ctx.save();
      ctx.fillStyle = "rgba(18, 14, 12, 0.92)";
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(mbx, mby, bs, bs, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = badgeCol;
      ctx.beginPath();
      ctx.arc(mbx + 7, mby + 4, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = badgeCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mbx + 7, mby + 6);
      ctx.lineTo(mbx + 7, mby + 10);
      ctx.moveTo(mbx + 4, mby + 7.5);
      ctx.lineTo(mbx + 10, mby + 7.5);
      ctx.moveTo(mbx + 7, mby + 10);
      ctx.lineTo(mbx + 5, mby + 12.5);
      ctx.moveTo(mbx + 7, mby + 10);
      ctx.lineTo(mbx + 9, mby + 12.5);
      ctx.stroke();
      ctx.restore();
      npcBodyHitboxes.push({
        tokenId: token.id,
        x1: mbx - 6,
        y1: mby - 6,
        x2: mbx + bs + 6,
        y2: mby + bs + 6
      });
    }

    const activeTurnCombat = getActiveCombat();
    const isActiveTurnTok = Boolean(activeTurnCombat && activeTurnCombat.order[activeTurnCombat.turnIndex] === token.id);
    if (isActiveTurnTok && token.kind !== "info") {
      const paNum = getMyTurnPa(activeTurnCombat);
      const paLabel = `${paNum} PA`;
      ctx.save();
      ctx.font = "800 11px ui-monospace, monospace";
      const tw = ctx.measureText(paLabel).width + 10;
      const py = drawY - radius - (badgeItems.length > 0 ? 37 : 21) - barsExtraY;
      ctx.fillStyle = "rgba(18, 15, 13, 0.94)";
      ctx.fillRect(x - tw / 2, py, tw, 17);
      ctx.strokeStyle = paNum > 0 ? "#f0be96" : "#c94b4b";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - tw / 2 + 0.5, py + 0.5, tw - 1, 16);
      ctx.fillStyle = paNum > 0 ? "#f0be96" : "#ff8a8a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(paLabel, x, py + 8.5);
      ctx.restore();
    }

    if (hoveredTokenId === token.id && !draggingToken) {
      const offsetY = (badgeItems.length > 0 ? 22 : 6) + barsExtraY + (isActiveTurnTok && token.kind !== "info" ? 20 : 0);
      ctx.save();
      ctx.font = "600 12px system-ui, sans-serif";
      const label = String(token.name || "Token");
      const tw = ctx.measureText(label).width + 12;
      const ly = drawY - radius - offsetY - 16;
      ctx.fillStyle = "rgba(18, 16, 14, 0.92)";
      ctx.fillRect(x - tw / 2, ly, tw, 18);
      ctx.fillStyle = "#f0be96";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x, ly + 9);
      ctx.restore();
    }

    const turnCombat = getActiveCombat();
    const isMyActiveTurn = Boolean(turnCombat && turnCombat.order[turnCombat.turnIndex] === token.id);
    if (isMyActiveTurn) {
      const tLabel = "SUA VEZ";
      ctx.save();
      ctx.font = "800 9px system-ui, sans-serif";
      const tw = ctx.measureText(tLabel).width + 10;
      const barTopOffset = token.kind === "npc" ? (radius + 56) : (radius + 44);
      const ty = drawY + halfDropY - barTopOffset - 16;
      ctx.fillStyle = "rgba(24, 18, 12, 0.92)";
      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(x - tw / 2, ty, tw, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd07a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tLabel, x, ty + 7.5);
      ctx.restore();
    }

    if (isFallingPending) {
      const badgeText = "Caindo";
      ctx.save();
      ctx.font = "700 10px system-ui, sans-serif";
      const bw = Math.max(44, ctx.measureText(badgeText).width + 12);
      const bx = x - bw / 2;
      const by = drawY + halfDropY - radius - 22;
      ctx.fillStyle = "rgba(185, 90, 20, 0.92)";
      ctx.strokeStyle = "#ffd08a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 16, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, x, by + 8.5);
      ctx.restore();
    }

    if (token.id && tokenPopups.has(token.id)) {
      const pop = tokenPopups.get(token.id);
      const pp = (performance.now() - pop.start) / pop.dur;
      if (pp >= 1) {
        tokenPopups.delete(token.id);
      } else {
        const popAlpha = pp < 0.6 ? 1 : Math.max(0, 1 - (pp - 0.6) / 0.4);
        ctx.save();
        ctx.globalAlpha = popAlpha;
        ctx.font = "800 13px system-ui, sans-serif";
        const pw = ctx.measureText(pop.text).width + 16;
        const py = drawY - radius - 28 - pp * 22;
        ctx.fillStyle = "rgba(18, 12, 12, 0.88)";
        ctx.strokeStyle = pop.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(x - pw / 2, py - 10, pw, 20, 5);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, x, py + 0.5);
        ctx.restore();
      }
    }
  }

  function render() {
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    ctx.clearRect(0, 0, rect.width, rect.height);
    const map = getActiveMap();

    if (!map) {
      emptyHintEl.hidden = false;
      return;
    }
    emptyHintEl.hidden = true;

    const { cells, cellSet, orientation } = getMapCells(map);
    const bounds = getMapBounds(cells, orientation, map);
    const proj = getProjectedBounds(bounds, map);
    const isIso = isIsoMode(map);
    const bgFlat = Boolean(map.bgFlat);
    const bgFlipX = Boolean(map.bgFlipX);
    const bgFlipY = Boolean(map.bgFlipY);
    const bgImg = isCameraMode ? null : loadImage(map.bgUrl);

    const drawBg = (img, x, y, w, h) => {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.scale(bgFlipX ? -1 : 1, bgFlipY ? -1 : 1);
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    };

    ctx.save();
    ctx.translate(rect.width / 2, rect.height / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    if (isIso && !bgFlat) {
      const thickness = map.viewMode === "iso34" ? 14 : 12;
      const bl = planeToWorld(bounds.minX, bounds.maxY, map);
      const br = planeToWorld(bounds.maxX, bounds.maxY, map);
      const tr = planeToWorld(bounds.maxX, bounds.minY, map);

      ctx.fillStyle = "#26201c";
      ctx.beginPath();
      ctx.moveTo(bl.x, bl.y);
      ctx.lineTo(br.x, br.y);
      ctx.lineTo(br.x, br.y + thickness);
      ctx.lineTo(bl.x, bl.y + thickness);
      ctx.closePath();
      ctx.fill();

      if (map.viewMode === "iso34") {
        ctx.fillStyle = "#1d1815";
        ctx.beginPath();
        ctx.moveTo(br.x, br.y);
        ctx.lineTo(tr.x, tr.y);
        ctx.lineTo(tr.x, tr.y + thickness);
        ctx.lineTo(br.x, br.y + thickness);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (bgImg && bgFlat) {
      const scale = Math.max(proj.width / bgImg.width, proj.height / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      drawBg(bgImg, proj.centerX - dw / 2, proj.centerY - dh / 2, dw, dh);
    }

    ctx.save();
    if (isIso) {
      applyPlaneTransform(ctx, map);
    }

    const isUpperLayer = Number(map.floorIndex) > 0;
    if (!bgFlat && !isUpperLayer) {
      ctx.fillStyle = "#14110f";
      ctx.fillRect(bounds.minX, bounds.minY, bounds.width, bounds.height);
      if (bgImg) {
        drawBg(bgImg, bounds.minX, bounds.minY, bounds.width, bounds.height);
      }
    } else if (!bgFlat && isUpperLayer && bgImg) {
      drawBg(bgImg, bounds.minX, bounds.minY, bounds.width, bounds.height);
    }

    const showGrid = map.showGrid !== false;
    const opacity = Number.isFinite(Number(map.gridOpacity))
      ? Math.max(0, Math.min(1, Number(map.gridOpacity)))
      : 0.35;

    const { isGm } = getContext();
    if (isGm && isEditingTiles) {
      ctx.fillStyle = "rgba(212, 106, 106, 0.28)";
      for (const cell of cells) {
        if (!isCellBlocked(map, cell.q, cell.r)) continue;
        const pos = cellToPlane(cell.q, cell.r, map);
        traceCellPath(pos.x, pos.y, 1, map);
        ctx.fill();
      }
    }

    if (showGrid && opacity > 0) {
      ctx.strokeStyle = `rgba(232, 226, 220, ${opacity})`;
      ctx.lineWidth = 1;
      for (const cell of cells) {
        if (isCellBlocked(map, cell.q, cell.r)) continue;
        const pos = cellToPlane(cell.q, cell.r, map);
        traceCellPath(pos.x, pos.y, 0, map);
        ctx.stroke();
      }
    }

    if (tilePulses.length > 0) {
      const now = performance.now();
      for (let i = tilePulses.length - 1; i >= 0; i--) {
        const p = tilePulses[i];
        const t = (now - p.start) / p.duration;
        if (t >= 1) {
          tilePulses.splice(i, 1);
          continue;
        }
        const pos = cellToPlane(p.q, p.r, map);
        const alpha = (1 - t) * 0.55;
        ctx.fillStyle = p.blocked
          ? `rgba(212, 106, 106, ${alpha.toFixed(3)})`
          : `rgba(184, 122, 78, ${alpha.toFixed(3)})`;
        traceCellPath(pos.x, pos.y, t * 6, map);
        ctx.fill();
      }
    }

    // (zoneTiles e AoE preview agora são desenhados acima do terreno 2.5D)
    const zoneCenters = [];

    // Destaque do(s) tile(s) ocupado(s) pelo token selecionado
    if (selectedTokenId && tokens[selectedTokenId] && tokens[selectedTokenId].mapId === map.id && tokens[selectedTokenId].onMap !== false) {
      const selTok = { id: selectedTokenId, ...tokens[selectedTokenId] };
      const foot = getTokenFootprintCells(selTok, map);
      ctx.fillStyle = "rgba(240, 190, 150, 0.2)";
      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 2;
      for (const c of foot) {
        const pos = cellToPlane(c.q, c.r, map);
        traceCellPath(pos.x, pos.y, 0.5, map);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (draggingToken && dragTargetHex) {
      const destFoot = getTokenFootprintCells({ ...draggingToken, q: dragTargetHex.q, r: dragTargetHex.r }, map);
      ctx.fillStyle = "rgba(240, 190, 150, 0.28)";
      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 2;
      for (const c of destFoot) {
        const pos = cellToPlane(c.q, c.r, map);
        traceCellPath(pos.x, pos.y, 0.5, map);
        ctx.fill();
        ctx.stroke();
      }
    }

    if (draggingToken && dragTargetHex && dragTrail.length > 0) {
      ctx.fillStyle = "rgba(184, 122, 78, 0.18)";
      for (const step of dragTrail) {
        const pos = cellToPlane(step.q, step.r, map);
        traceCellPath(pos.x, pos.y, 1, map);
        ctx.fill();
      }

      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 3;
      ctx.beginPath();
      dragTrail.forEach((step, idx) => {
        const pos = cellToPlane(step.q, step.r, map);
        if (idx === 0) ctx.moveTo(pos.x, pos.y);
        else ctx.lineTo(pos.x, pos.y);
      });
      ctx.stroke();
    }

    ctx.restore();

    // Layers inferiores semi-transparentes (sempre visíveis abaixo da layer atual)
    const layerFloors = getFloorsForMap(map);
    const curFloorIdx = Number.isFinite(Number(map.floorIndex)) ? Number(map.floorIndex) : 0;
    const effTiltL = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProjL = isIso ? Math.sqrt(Math.max(0, 1 - effTiltL * effTiltL)) / Math.sqrt(0.75) : 0;
    const curAbsOffRender = getLayerAbsOffset(map, layerFloors);
    if (layerFloors.length > 1) {
      for (const fl of layerFloors) {
        if (fl.floorIndex >= curFloorIdx) continue;
        const meterDiff = Math.max(0, curAbsOffRender - getLayerAbsOffset(fl, layerFloors));
        const yShift = isIso ? meterDiff * ELEV_STEP_PX * elevProjL : 0;
        drawGhostLayerTerrain(fl, map, cellSet, isIso, yShift, 0.36);
        drawGhostLayerTokens(fl, map, isIso, yShift, 0.45);
      }
    }

    // Terreno 2.5D colorido com blocos extrudados (compatível com iso, iso34 e Câmera)
    drawTerrainBlocks(map, cells, cellSet, isIso, bgImg, bgFlat, bounds);

    // Layers superiores semi-transparentes (visão sutil acima da layer atual)
    if (layerFloors.length > 1) {
      for (const fl of layerFloors) {
        if (fl.floorIndex <= curFloorIdx) continue;
        const meterDiff = Math.max(0, getLayerAbsOffset(fl, layerFloors) - curAbsOffRender);
        const yShift = isIso ? -meterDiff * ELEV_STEP_PX * elevProjL : 0;
        drawGhostLayerTerrain(fl, map, cellSet, isIso, yShift, 0.22);
        drawGhostLayerTokens(fl, map, isIso, yShift, 0.30);
      }
    }

    // Helper para desenhar face de tile no topo da altura do terreno
    const effTiltAoe = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProjAoe = isIso ? Math.sqrt(Math.max(0, 1 - effTiltAoe * effTiltAoe)) / Math.sqrt(0.75) : 0;
    const drawElevatedTilePoly = (q, r, fill, stroke, lineW = 1.25) => {
      const th = getCellTerrainHeight(map, q, r);
      const yOff = isIso ? -th * ELEV_STEP_PX * elevProjAoe : 0;
      const pts = getCellCornerPlanePoints(q, r, map).map((pt) => planeToWorld(pt.x, pt.y, map));
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y + yOff);
        else ctx.lineTo(pt.x, pt.y + yOff);
      });
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineW;
      ctx.stroke();
      return yOff;
    };

    // Traps / Gatilhos de Tile (ocultos visíveis só pro GM; revelados visíveis para todos)
    if (map.triggers && typeof map.triggers === "object") {
      const { isGm: isGmRender } = getContext();
      for (const [, tr] of Object.entries(map.triggers)) {
        if (!tr || !tr.cell) continue;
        if (!isGmRender && !tr.revealed) continue;
        const cq = Number(tr.cell.q) || 0;
        const cr = Number(tr.cell.r) || 0;
        if (!cellSet.has(`${cq},${cr}`)) continue;
        const isHeal = tr.type === "heal";
        const isArrow = tr.type === "arrow_trap";
        const isFire = tr.type === "on_hit_fire";
        const isTele = tr.type === "teleport";
        const isDoor = tr.type === "trapdoor";
        const isPush = tr.type === "push";
        const isSlide = tr.type === "slide";
        const isLava = tr.type === "lava";
        const isCheck = tr.type === "skill_check";
        if (isCheck) {
          if (!isGmRender) continue;
          const tCells = Array.isArray(tr.cells) && tr.cells.length > 0 ? tr.cells : [tr.cell];
          for (const tc of tCells) {
            const tq = Number(tc.q) || 0;
            const trr = Number(tc.r) || 0;
            if (!cellSet.has(`${tq},${trr}`)) continue;
            drawElevatedTilePoly(tq, trr, "rgba(136, 114, 240, 0.22)", "rgba(174, 156, 255, 0.78)", 1.4);
          }
          const cp = cellToPlane(cq, cr, map);
          const cw = planeToWorld(cp.x, cp.y, map);
          const isI = isIsoMode(map);
          const effT = isI ? getEffectiveCamAngles(map).tilt : 1;
          const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
          const cH = isI ? getCellTerrainHeight(map, cq, cr) : 0;
          const cy = cw.y - cH * ELEV_STEP_PX * eP;
          ctx.save();
          ctx.font = "700 12px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("🔎", cw.x, cy - 3);
          ctx.font = "700 8px ui-monospace, monospace";
          ctx.fillStyle = "#e0d6ff";
          ctx.fillText(String(tr.name || "Teste").slice(0, 18), cw.x, cy + 9);
          ctx.restore();
          continue;
        }
        const fillCol = isHeal
          ? "rgba(72, 214, 134, 0.30)"
          : isTele
            ? "rgba(155, 108, 255, 0.34)"
            : isSlide
              ? "rgba(116, 214, 255, 0.34)"
              : isPush
                ? "rgba(196, 240, 255, 0.28)"
                : isLava
                  ? "rgba(255, 82, 20, 0.44)"
                  : isDoor
                    ? "rgba(92, 62, 36, 0.45)"
                    : isFire
                      ? "rgba(255, 108, 48, 0.34)"
                      : isArrow
                        ? "rgba(245, 162, 66, 0.30)"
                        : "rgba(232, 86, 72, 0.30)";
        const strokeCol = isHeal ? "#7ce89d"
          : isTele ? "#c29cff"
            : isSlide ? "#96e6ff"
              : isPush ? "#e0f7ff"
                : isLava ? "#ff7733"
                  : isDoor ? "#d49b5a"
                    : isFire ? "#ff944d"
                      : isArrow ? "#f7be45"
                        : "#ff8575";
        if (isFire && (isGmRender || tr.revealed) && isTrapsMode) {
          const rad = Math.max(1, Math.min(8, Number(tr.radius) || 2));
          for (const rc of cells) {
            if (rc.q === cq && rc.r === cr) continue;
            if (cellDistance({ q: cq, r: cr }, rc, map) <= rad) {
              drawElevatedTilePoly(rc.q, rc.r, "rgba(255, 112, 52, 0.10)", "rgba(255, 148, 77, 0.35)", 0.8);
            }
          }
        }
        drawElevatedTilePoly(cq, cr, fillCol, strokeCol, tr.revealed ? 1.8 : 1.2);
        const cp = cellToPlane(cq, cr, map);
        const cw = planeToWorld(cp.x, cp.y, map);
        const isI = isIsoMode(map);
        const effT = isI ? getEffectiveCamAngles(map).tilt : 1;
        const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
        const cH = isI ? getCellTerrainHeight(map, cq, cr) : 0;
        const cy = cw.y - cH * ELEV_STEP_PX * eP;
        if (isArrow && tr.origin) {
          const oq = Number(tr.origin.q) || 0;
          const or = Number(tr.origin.r) || 0;
          const op = cellToPlane(oq, or, map);
          const ow = planeToWorld(op.x, op.y, map);
          const oH = isI ? getCellTerrainHeight(map, oq, or) : 0;
          const oy = ow.y - oH * ELEV_STEP_PX * eP;
          ctx.save();
          ctx.strokeStyle = "rgba(247, 190, 69, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.moveTo(ow.x, oy);
          ctx.lineTo(cw.x, cy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#f7be45";
          ctx.beginPath();
          ctx.arc(ow.x, oy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (isTele && tr.dest && (!tr.dest.mapId || tr.dest.mapId === map.id)) {
          const dq = Number(tr.dest.q) || 0;
          const dr = Number(tr.dest.r) || 0;
          const dp = cellToPlane(dq, dr, map);
          const dw = planeToWorld(dp.x, dp.y, map);
          const dH = isI ? getCellTerrainHeight(map, dq, dr) : 0;
          const dy = dw.y - dH * ELEV_STEP_PX * eP;
          ctx.save();
          ctx.strokeStyle = "rgba(194, 156, 255, 0.8)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(cw.x, cy);
          ctx.lineTo(dw.x, dy);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#c29cff";
          ctx.beginPath();
          ctx.arc(dw.x, dy, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (isPush && tr.dir) {
          const dq = cq + (Number(tr.dir.dq) || 0) * (Number(tr.dist) || 2);
          const dr = cr + (Number(tr.dir.dr) || 0) * (Number(tr.dist) || 2);
          const dp = cellToPlane(dq, dr, map);
          const dw = planeToWorld(dp.x, dp.y, map);
          const dH = isI ? getCellTerrainHeight(map, dq, dr) : 0;
          const dy = dw.y - dH * ELEV_STEP_PX * eP;
          ctx.save();
          ctx.strokeStyle = "rgba(224, 247, 255, 0.85)";
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(cw.x, cy);
          ctx.lineTo(dw.x, dy);
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.font = "700 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const trIcon = isHeal ? "💚" : isTele ? "🌀" : isDoor ? "🕳" : isPush ? "💨" : isSlide ? "❄" : isLava ? "🌋" : isFire ? "🔥" : isArrow ? "🏹" : "⚠";
        ctx.fillText(trIcon, cw.x, cy);
        if (!tr.revealed && isGmRender) {
          ctx.font = "700 8px ui-monospace, monospace";
          ctx.fillStyle = "rgba(255, 240, 210, 0.85)";
          ctx.fillText("OCULTO", cw.x, cy + 12);
        }
        ctx.restore();
      }
      if (isTrapsMode && trapPlaceStep === "origin" && pendingTrapCell) {
        drawElevatedTilePoly(pendingTrapCell.q, pendingTrapCell.r, "rgba(247, 190, 69, 0.42)", "#ffe28a", 2.4);
      }
    }

    // Zona de Controle dos inimigos (1m ao redor) exibida antes de mover / Passo Tático
    if (playerMoveTokenId && enemyZocCells.size > 0) {
      for (const key of enemyZocCells) {
        if (!cellSet.has(key)) continue;
        const [qs, rs] = key.split(",");
        drawElevatedTilePoly(Number(qs) || 0, Number(rs) || 0, "rgba(224, 82, 82, 0.22)", "rgba(244, 112, 112, 0.78)", 1.5);
      }
    }

    // Alcance de Movimento (azul normal / verde-água no Passo Tático) acima dos blocos de terreno
    if (pendingGrapplePick && pendingGrapplePick.reachable && pendingGrapplePick.reachable.size > 0) {
      const isThrowPick = pendingGrapplePick.kind === "throw";
      const gFill = isThrowPick ? "rgba(255, 138, 72, 0.34)" : "rgba(166, 118, 255, 0.34)";
      const gStroke = isThrowPick ? "#ffba88" : "#d0b0ff";
      for (const key of pendingGrapplePick.reachable) {
        if (!cellSet.has(key)) continue;
        const [qs, rs] = key.split(",");
        drawElevatedTilePoly(Number(qs) || 0, Number(rs) || 0, gFill, gStroke, 1.8);
      }
    }

    if (playerMoveTokenId && playerMoveReachable.size > 0) {
      const mvTokDraw = tokens[playerMoveTokenId] || null;
      const expandedKeys = new Set();
      for (const key of playerMoveReachable) {
        if (!cellSet.has(key)) continue;
        const [qs, rs] = key.split(",");
        const aq = Number(qs) || 0;
        const ar = Number(rs) || 0;
        const foot = (mvTokDraw && getTokenSizeTiles(mvTokDraw) > 1)
          ? getTokenFootprintCells(mvTokDraw, map, aq, ar)
          : [{ q: aq, r: ar }];
        for (const fc of foot) {
          const fk = `${fc.q},${fc.r}`;
          if (cellSet.has(fk)) expandedKeys.add(fk);
        }
      }
      for (const key of expandedKeys) {
        const [qs, rs] = key.split(",");
        if (playerMoveIsTactical) {
          drawElevatedTilePoly(Number(qs) || 0, Number(rs) || 0, "rgba(62, 204, 170, 0.36)", "rgba(128, 240, 212, 0.92)", 1.8);
        } else {
          drawElevatedTilePoly(Number(qs) || 0, Number(rs) || 0, "rgba(72, 148, 240, 0.36)", "rgba(140, 196, 255, 0.9)", 1.5);
        }
      }
    }

    // Alcance de Roll (Circular, Linha, Cone, Self, Wall Line) acima dos blocos de terreno e respeitando altura
    let validRollTargetCells = null;
    if (rangePreview && rangePreview.mapId === map.id && tokens[rangePreview.tokenId]) {
      const src = tokens[rangePreview.tokenId];
      const origin = { q: Number(src.q) || 0, r: Number(src.r) || 0 };
      const rCells = getRangePreviewCells(origin, rangePreview.range, rangePreview.rangeType, rangeHoverCell, cells, map);
      validRollTargetCells = new Set(rCells.map((c) => `${c.q},${c.r}`));
      for (const cell of rCells) {
        const isSelf = cell.q === origin.q && cell.r === origin.r;
        drawElevatedTilePoly(
          cell.q,
          cell.r,
          isSelf ? "rgba(240, 190, 150, 0.34)" : "rgba(224, 110, 82, 0.30)",
          isSelf ? "#ffdcb8" : "rgba(240, 190, 150, 0.72)",
          isSelf ? 1.8 : 1.15
        );
      }
    }

    // Áreas persistentes por tile respeitando altura do terreno
    const zoneTilesObj = getZoneTilesObj(map);
    for (const [key, presetKey] of Object.entries(zoneTilesObj)) {
      if (!cellSet.has(key)) continue;
      const [qs, rs] = key.split(",");
      const q = Number(qs);
      const r = Number(rs);
      const preset = ZONE_PRESETS[presetKey] || ZONE_PRESETS.area;
      const yOff = drawElevatedTilePoly(q, r, preset.fill, preset.stroke, 1.25);
      if (preset.emoji) {
        const pos = cellToPlane(q, r, map);
        const w = planeToWorld(pos.x, pos.y, map);
        zoneCenters.push({ wPos: { x: w.x, y: w.y + yOff }, emoji: preset.emoji });
      }
    }

    // Áreas temporárias criadas por rolls com VFX + Duração (decrementam por rodada)
    const rollAoesObj = map.activeRollAoes && typeof map.activeRollAoes === "object" ? map.activeRollAoes : {};
    for (const entry of Object.values(rollAoesObj)) {
      if (!entry || !Array.isArray(entry.cells) || entry.cells.length === 0) continue;
      const sty = VFX_AOE_COLORS[entry.vfx] || VFX_AOE_COLORS.fire;
      for (const c of entry.cells) {
        const key = `${Number(c.q) || 0},${Number(c.r) || 0}`;
        if (!cellSet.has(key)) continue;
        drawElevatedTilePoly(Number(c.q) || 0, Number(c.r) || 0, sty.fill, sty.stroke, 1.35);
      }
      const center = entry.cells[0];
      if (center) {
        const cq = Number(center.q) || 0;
        const cr = Number(center.r) || 0;
        const cp = cellToPlane(cq, cr, map);
        const cw = planeToWorld(cp.x, cp.y, map);
        const cYOff = isIso ? -getCellTerrainHeight(map, cq, cr) * ELEV_STEP_PX * elevProjAoe : 0;
        const lbl = `${Math.max(1, Math.round(Number(entry.rounds) || 1))}r`;
        ctx.save();
        ctx.font = "800 10px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(0,0,0,0.9)";
        ctx.strokeText(lbl, cw.x, cw.y + cYOff);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(lbl, cw.x, cw.y + cYOff);
        ctx.restore();
      }
    }

    // Zonas legadas origem/alvo respeitando altura do terreno
    const zonesObj = map.zones && typeof map.zones === "object" ? map.zones : {};
    for (const z of Object.values(zonesObj)) {
      if (!z || !z.origin || !z.target) continue;
      const preset = ZONE_PRESETS[z.preset] || ZONE_PRESETS.area;
      const zShape = z.shape === "cone" || z.shape === "line" ? z.shape : "circle";
      const zCells = getAoeCells(z.origin, z.target, zShape, cells, map);
      for (const cell of zCells) {
        drawElevatedTilePoly(cell.q, cell.r, preset.fill, preset.stroke, 1.25);
      }
      if (preset.emoji) {
        const oq = Number(z.origin.q) || 0;
        const or = Number(z.origin.r) || 0;
        const oPos = cellToPlane(oq, or, map);
        const ow = planeToWorld(oPos.x, oPos.y, map);
        const oYOff = isIso ? -getCellTerrainHeight(map, oq, or) * ELEV_STEP_PX * elevProjAoe : 0;
        zoneCenters.push({ wPos: { x: ow.x, y: ow.y + oYOff }, emoji: preset.emoji });
      }
    }

    // Prévia de AoE (Círculo, Cone, Linha) respeitando altura do terreno
    if (isDrawingAoe && aoeOrigin && aoeTarget) {
      const previewPreset = isAoePinMode ? (ZONE_PRESETS[aoePreset] || ZONE_PRESETS.area) : ZONE_PRESETS.area;
      const aoeCells = getAoeCells(aoeOrigin, aoeTarget, aoeShape, cells, map);
      for (const cell of aoeCells) {
        drawElevatedTilePoly(cell.q, cell.r, previewPreset.fill, previewPreset.stroke, 1.25);
      }
    }

    // Preview ao vivo da Escada (3 degraus apontando para o mouse)
    if (isTerrainMode && terrainBrushTool === "stair" && stairPlaceCell && !terrainEraseMode) {
      const sp = stairPlaceCell;
      const sPal = TERRAIN_PALETTE[terrainColor] || TERRAIN_PALETTE.stone;
      ctx.save();
      ctx.globalAlpha = 0.85;
      drawStairBlock(sp.q, sp.r, terrainHeight, stairHoverDir, sPal, isIso, elevProjAoe, map);
      ctx.restore();
    }

    // Preview ao vivo da Linha ou Retângulo de terreno
    if (isTerrainMode && isPaintingTerrain && terrainBrushTool !== "tile" && terrainShapeStart && terrainShapeEnd) {
      const previewCells = getTerrainShapeCells(terrainShapeStart, terrainShapeEnd, terrainBrushTool, cellSet, map);
      const pFill = terrainPaintAdd ? "rgba(110, 225, 255, 0.28)" : "rgba(255, 110, 110, 0.28)";
      const pStroke = terrainPaintAdd ? "#7ae8ff" : "#ff8b80";
      for (const pc of previewCells) {
        drawElevatedTilePoly(pc.q, pc.r, pFill, pStroke, 1.8);
      }
      if (previewCells.length > 0) {
        const ep = cellToPlane(terrainShapeEnd.q, terrainShapeEnd.r, map);
        const ew = planeToWorld(ep.x, ep.y, map);
        const ey = isIso ? -getCellTerrainHeight(map, terrainShapeEnd.q, terrainShapeEnd.r) * ELEV_STEP_PX * elevProjAoe : 0;
        ctx.save();
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(0,0,0,0.85)";
        ctx.fillRect(ew.x - 16, ew.y + ey - 24, 32, 15);
        ctx.fillStyle = pStroke;
        ctx.fillText(`${previewCells.length}t`, ew.x, ew.y + ey - 16);
        ctx.restore();
      }
    }

    // Highlight do tile sob o cursor nos modos Alturas / Pintar
    if (isTerrainMode && terrainHoverCell && cellSet.has(`${terrainHoverCell.q},${terrainHoverCell.r}`)) {
      const hq = terrainHoverCell.q;
      const hr = terrainHoverCell.r;
      const isPaintGround = terrainEditMode === "paint" && tilesetLayerMode === "ground";
      const isPaintProp = terrainEditMode === "paint" && tilesetLayerMode === "prop";
      const hFill = terrainEraseMode
        ? "rgba(255, 110, 110, 0.28)"
        : isPaintProp
          ? "rgba(124, 232, 157, 0.22)"
          : isPaintGround
            ? "rgba(122, 215, 255, 0.22)"
            : "rgba(240, 190, 150, 0.24)";
      const hStroke = terrainEraseMode ? "#ff8b80" : isPaintProp ? "#7ce89d" : isPaintGround ? "#7ad7ff" : "#f0be96";
      const hYOff = drawElevatedTilePoly(hq, hr, hFill, hStroke, 2.4);
      if (terrainEditMode === "height") {
        const hp = cellToPlane(hq, hr, map);
        const hw = planeToWorld(hp.x, hp.y, map);
        const hLabel = formatElevLabel(terrainHeight);
        ctx.save();
        ctx.font = "700 10px ui-monospace, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "rgba(0,0,0,0.82)";
        ctx.fillText(hLabel, hw.x + 1, hw.y + hYOff - 10 + 1);
        ctx.fillStyle = "#f0be96";
        ctx.fillText(hLabel, hw.x, hw.y + hYOff - 10);
        ctx.restore();
      }
    }

    npcBarHitboxes.length = 0;
    npcBodyHitboxes.length = 0;
    const list = getVisibleMapTokens()
      .map((token) => ({
        token,
        wPos: getTokenAnchorWorld(token, map)
      }))
      .sort((a, b) => a.wPos.y - b.wPos.y);

    // Marcadores de emoji das áreas persistentes (abaixo do fog)
    for (const zc of zoneCenters) {
      ctx.save();
      ctx.font = "16px system-ui, Apple Color Emoji, Segoe UI Emoji, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(zc.emoji, zc.wPos.x, zc.wPos.y);
      ctx.restore();
    }

    // 1. Camada abaixo do fog: tokens sem visão (vision <= 0)
    for (const { token, wPos } of list) {
      if ((Number(token.vision) || 0) >= 1) continue;
      if (draggingToken && token.id === draggingToken.id) {
        drawToken(token, wPos.x, wPos.y, 0.35, isIso);
      } else {
        drawToken(token, wPos.x, wPos.y, 1, isIso);
      }
    }

    // 2. Camada Fog of War em pixels (círculos suaves com raycast contra paredes LoS)
    drawPixelFogLayer(map, cells, isIso, rect, Math.min(window.devicePixelRatio || 1, 2));

    // 3. Camada acima do fog: tokens com visão (vision >= 1) + objetos billboard de terreno ordenados por profundidade (wPos.y)
    const propsObj = getTerrainPropsObj(map);
    const drawables = [];
    for (const { token, wPos } of list) {
      if ((Number(token.vision) || 0) < 1) continue;
      drawables.push({ kind: "token", sortY: wPos.y, token, wPos });
    }
    for (const [key, val] of Object.entries(propsObj)) {
      if (!val || !val.ts || !cellSet.has(key)) continue;
      const [qs, rs] = key.split(",");
      const pq = Number(qs) || 0;
      const pr = Number(rs) || 0;
      const pPos = cellToPlane(pq, pr, map);
      const wPos = planeToWorld(pPos.x, pPos.y, map);
      drawables.push({ kind: "prop", sortY: wPos.y, pq, pr, val, wPos });
    }
    drawables.sort((a, b) => a.sortY - b.sortY);
    const effTiltPr = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProjPr = isIso ? Math.sqrt(Math.max(0, 1 - effTiltPr * effTiltPr)) / Math.sqrt(0.75) : 0;
    for (const d of drawables) {
      if (d.kind === "token") {
        if (draggingToken && d.token.id === draggingToken.id) {
          drawToken(d.token, d.wPos.x, d.wPos.y, 0.35, isIso);
        } else {
          drawToken(d.token, d.wPos.x, d.wPos.y, 1, isIso);
        }
      } else {
        const img = loadImage(d.val.ts);
        if (!img) continue;
        const sz = Number(d.val.tsSz) === 32 || Number(d.val.tsSz) === 48 ? Number(d.val.tsSz) : 16;
        const th = getCellTerrainHeight(map, d.pq, d.pr);
        const groundY = isIso ? d.wPos.y - th * ELEV_STEP_PX * elevProjPr + 8 : d.wPos.y + SQUARE_SIZE / 2;
        const drawSz = SQUARE_SIZE * 1.15;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          img,
          Number(d.val.tx) * sz,
          Number(d.val.ty) * sz,
          sz,
          sz,
          d.wPos.x - drawSz / 2,
          groundY - drawSz,
          drawSz,
          drawSz
        );
        ctx.restore();
      }
    }

    if (draggingToken && dragTargetHex) {
      const destPlane = cellToPlane(dragTargetHex.q, dragTargetHex.r, map);
      const destPos = planeToWorld(destPlane.x, destPlane.y, map);
      drawToken(draggingToken, destPos.x, destPos.y, 0.92, isIso);

      const steps = dragTrail.length > 0 ? dragTrail.length - 1 : 0;
      const distLabel = `${steps} · ${formatDistance(steps, map)}`;
      ctx.save();
      ctx.font = "700 12px ui-monospace, monospace";
      const tw = ctx.measureText(distLabel).width + 12;
      const ly = destPos.y - HEX_SIZE - (isIso ? 28 : 20);
      ctx.fillStyle = "rgba(18, 16, 14, 0.94)";
      ctx.fillRect(destPos.x - tw / 2, ly, tw, 20);
      ctx.fillStyle = "#f0be96";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(distLabel, destPos.x, ly + 10);
      ctx.restore();
    }

    if (isDrawingAoe && aoeOrigin && aoeTarget) {
      const destPlane = cellToPlane(aoeTarget.q, aoeTarget.r, map);
      const destPos = planeToWorld(destPlane.x, destPlane.y, map);
      const dist = cellDistance(aoeOrigin, aoeTarget, map);
      const shapeLabel = aoeShape === "cone" ? "Cone" : aoeShape === "line" ? "Linha" : "Raio";
      const label = `${shapeLabel}: ${dist} · ${formatDistance(dist, map)}`;
      ctx.save();
      ctx.font = "700 12px ui-monospace, monospace";
      const tw = ctx.measureText(label).width + 12;
      const ly = destPos.y - (isIso ? 28 : 24);
      ctx.fillStyle = "rgba(18, 16, 14, 0.96)";
      ctx.fillRect(destPos.x - tw / 2, ly, tw, 20);
      ctx.fillStyle = "#f0be96";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, destPos.x, ly + 10);
      ctx.restore();
    }

    if (isMeasuring && rulerOrigin && rulerTarget && rulerTrail.length > 0) {
      ctx.save();
      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      rulerTrail.forEach((step, idx) => {
        const pPos = cellToPlane(step.q, step.r, map);
        const wPos = planeToWorld(pPos.x, pPos.y, map);
        if (idx === 0) ctx.moveTo(wPos.x, wPos.y);
        else ctx.lineTo(wPos.x, wPos.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      const startPlane = cellToPlane(rulerOrigin.q, rulerOrigin.r, map);
      const startPos = planeToWorld(startPlane.x, startPlane.y, map);
      ctx.fillStyle = "#f0be96";
      ctx.beginPath();
      ctx.arc(startPos.x, startPos.y, 4, 0, Math.PI * 2);
      ctx.fill();

      const destPlane = cellToPlane(rulerTarget.q, rulerTarget.r, map);
      const destPos = planeToWorld(destPlane.x, destPlane.y, map);
      ctx.beginPath();
      ctx.arc(destPos.x, destPos.y, 4, 0, Math.PI * 2);
      ctx.fill();

      const steps = cellDistance(rulerOrigin, rulerTarget, map);
      const distLabel = `${steps} · ${formatDistance(steps, map)}`;
      ctx.font = "700 12px ui-monospace, monospace";
      const tw = ctx.measureText(distLabel).width + 12;
      const ly = destPos.y - (isIso ? 28 : 24);
      ctx.fillStyle = "rgba(18, 16, 14, 0.96)";
      ctx.fillRect(destPos.x - tw / 2, ly, tw, 20);
      ctx.fillStyle = "#f0be96";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(distLabel, destPos.x, ly + 10);
      ctx.restore();
    }

    // Destaque elevado do tile onde o token está / destino do caminho (respeita altura do terreno!)
    const effTiltHi = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProjHi = isIso ? Math.sqrt(Math.max(0, 1 - effTiltHi * effTiltHi)) / Math.sqrt(0.75) : 0;

    if (selectedTokenId && tokens[selectedTokenId] && tokens[selectedTokenId].mapId === map.id && tokens[selectedTokenId].onMap !== false) {
      const selTok = { id: selectedTokenId, ...tokens[selectedTokenId] };
      const foot = getTokenFootprintCells(selTok, map);
      ctx.save();
      ctx.fillStyle = "rgba(240, 190, 150, 0.2)";
      ctx.strokeStyle = "#f0be96";
      ctx.lineWidth = 2;
      for (const c of foot) {
        const th = getCellTerrainHeight(map, c.q, c.r);
        const yOff = isIso ? -th * ELEV_STEP_PX * elevProjHi : 0;
        const pts = getCellCornerPlanePoints(c.q, c.r, map).map((p) => planeToWorld(p.x, p.y, map));
        ctx.beginPath();
        pts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y + yOff);
          else ctx.lineTo(pt.x, pt.y + yOff);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Guias fixas das layers anteriores (ex.: caminho percorrido em L1 enquanto planeja em L2)
    if (pathModeTokenId && pathLayerSegments.length > 0) {
      const curFloorIdx = Number(map.floorIndex) || 0;
      const curFloors = getFloorsForMap(map);
      for (const seg of pathLayerSegments) {
        if (!seg || !Array.isArray(seg.cells) || seg.cells.length < 2) continue;
        const segMap = maps[seg.mapId] ? { id: seg.mapId, ...maps[seg.mapId] } : null;
        if (!segMap) continue;
        const segFloorIdx = Number(segMap.floorIndex) || 0;
        let layerYOff = 0;
        if (isIso && segFloorIdx !== curFloorIdx) {
          const gap = segFloorIdx < curFloorIdx
            ? getSingleLayerGap(map, curFloors)
            : getSingleLayerGap(segMap, curFloors);
          layerYOff = (curFloorIdx - segFloorIdx) * gap * ELEV_STEP_PX * elevProjHi;
        }
        ctx.save();
        ctx.globalAlpha = segFloorIdx === curFloorIdx ? 0.8 : 0.58;
        ctx.strokeStyle = "#f0be96";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        seg.cells.forEach((step, idx) => {
          const pPos = cellToPlane(step.q, step.r, segMap);
          const wPos = planeToWorld(pPos.x, pPos.y, segMap);
          const th = getCellTerrainHeight(segMap, step.q, step.r);
          const py = wPos.y + (isIso ? -th * ELEV_STEP_PX * elevProjHi : 0) + layerYOff;
          if (idx === 0) ctx.moveTo(wPos.x, py);
          else ctx.lineTo(wPos.x, py);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
    }

    // Linha de caminho animada (sempre contorna paredes e sobe junto do terreno) + custo de PA
    if (pathModeTokenId && pathPreview.length > 1) {
      const { isGm } = getContext();
      const combat = getActiveCombat(map);
      const steps = pathPreview.length - 1;
      const { totalMeters, climbMeters } = computePathDistanceMeters(pathPreview, map);
      const paCost = computePaForMeters(totalMeters, map);
      const availPa = combat ? getMyTurnPa(combat) : 3;
      const overPa = !isGm && Boolean(combat) && paCost > availPa;
      const lineColor = overPa ? "#ff6b6b" : "#8cc4ff";

      const pathTok = tokens[pathModeTokenId] || null;
      const pathOff = getTokenVisualPlaneOffset(pathTok, map);
      const cellTopWorld = (cell) => {
        const pPos = cellToPlane(cell.q, cell.r, map);
        const wPos = planeToWorld(pPos.x + pathOff.dx, pPos.y + pathOff.dy, map);
        const th = getCellTerrainHeight(map, cell.q, cell.r);
        return { x: wPos.x, y: wPos.y + (isIso ? -th * ELEV_STEP_PX * elevProjHi : 0) };
      };

      // Highlight do footprint completo do token no destino
      const end = pathPreview[pathPreview.length - 1];
      const destFoot = pathTok ? getTokenFootprintCells(pathTok, map, end.q, end.r) : [end];
      ctx.save();
      ctx.fillStyle = overPa ? "rgba(255, 107, 107, 0.25)" : "rgba(140, 196, 255, 0.28)";
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      for (const fc of destFoot) {
        const fcTh = getCellTerrainHeight(map, fc.q, fc.r);
        const fcYOff = isIso ? -fcTh * ELEV_STEP_PX * elevProjHi : 0;
        const fcPts = getCellCornerPlanePoints(fc.q, fc.r, map).map((p) => planeToWorld(p.x, p.y, map));
        ctx.beginPath();
        fcPts.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y + fcYOff);
          else ctx.lineTo(pt.x, pt.y + fcYOff);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      pathPreview.forEach((step, idx) => {
        const wPos = cellTopWorld(step);
        if (idx === 0) ctx.moveTo(wPos.x, wPos.y);
        else ctx.lineTo(wPos.x, wPos.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      for (const wp of pathWaypoints) {
        const wpW = cellTopWorld(wp);
        ctx.fillStyle = "#f0be96";
        ctx.beginPath();
        ctx.arc(wpW.x, wpW.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const ePos = cellTopWorld(end);
      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(ePos.x, ePos.y, 5, 0, Math.PI * 2);
      ctx.fill();

      const unit = String(map?.distUnit || "m");
      const distStr = Number.isInteger(totalMeters) ? `${totalMeters}${unit}` : `${totalMeters.toFixed(1)}${unit}`;
      const climbStr = climbMeters > 0 ? ` ↑${climbMeters}${unit}` : "";
      const distLabel = `${steps} · ${distStr}${climbStr} · ${paCost} PA`;
      ctx.font = "800 11px ui-monospace, monospace";
      const tw = ctx.measureText(distLabel).width + 12;
      const ly = ePos.y - (isIso ? 28 : 24);
      ctx.fillStyle = "rgba(18, 15, 13, 0.96)";
      ctx.fillRect(ePos.x - tw / 2, ly, tw, 19);
      ctx.fillStyle = lineColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(distLabel, ePos.x, ly + 9.5);
      ctx.restore();
    }

    if (tokenDashTrails.length > 0) {
      const nowTr = performance.now();
      for (let ti = tokenDashTrails.length - 1; ti >= 0; ti--) {
        const tr = tokenDashTrails[ti];
        const age = (nowTr - tr.startedAt) / tr.dur;
        if (age >= 1) {
          tokenDashTrails.splice(ti, 1);
          continue;
        }
        const alphaTr = Math.max(0, 1 - age);
        if (tr.points.length >= 2) {
          ctx.save();
          // Faixa luminosa de velocidade (rastro)
          ctx.strokeStyle = tr.color;
          ctx.globalAlpha = alphaTr * 0.55;
          ctx.lineWidth = 10 * (1 - age * 0.5);
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          tr.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();

          ctx.strokeStyle = "#fff5d6";
          ctx.globalAlpha = alphaTr * 0.72;
          ctx.lineWidth = 3 * (1 - age * 0.4);
          ctx.stroke();

          // Silhuetas fantasma (afterimages) ao longo do trajeto
          for (let pi = 0; pi < tr.points.length - 1; pi++) {
            const pt = tr.points[pi];
            const frac = (pi + 1) / tr.points.length;
            ctx.globalAlpha = alphaTr * 0.38 * frac;
            ctx.fillStyle = tr.color;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, Math.max(6, (tr.radius || 16) * (0.55 + 0.3 * frac)), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      if (tokenDashTrails.length > 0) scheduleRender();
    }

    if (pendingMovingAttack && pendingMovingAttack.mapId === map.id && tokens[pendingMovingAttack.tokenId]) {
      const maEv = pendingMovingAttack.evalRes;
      if (maEv && Array.isArray(maEv.line) && maEv.line.length >= 2) {
        const maAtk = tokens[pendingMovingAttack.tokenId];
        const maOff = getTokenVisualPlaneOffset(maAtk, map);
        const maPt = (c) => {
          const pp = cellToPlane(c.q, c.r, map);
          const ww = planeToWorld(pp.x + maOff.dx, pp.y + maOff.dy, map);
          const th = getCellTerrainHeight(map, c.q, c.r);
          return { x: ww.x, y: ww.y + (isIso ? -th * ELEV_STEP_PX * elevProjHi : 0) };
        };
        ctx.save();
        const maColor = maEv.valid ? "#ffb84d" : "#ff6b6b";
        ctx.strokeStyle = maColor;
        ctx.lineWidth = 4;
        ctx.setLineDash(maEv.valid ? [10, 5] : [5, 5]);
        ctx.beginPath();
        maEv.line.forEach((step, idx) => {
          const wp = maPt(step);
          if (idx === 0) ctx.moveTo(wp.x, wp.y);
          else ctx.lineTo(wp.x, wp.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);

        const endMa = maEv.line[maEv.line.length - 1];
        const endPt = maPt(endMa);
        if (maEv.valid && maEv.targetTok) {
          drawElevatedTilePoly(Number(maEv.targetTok.q) || 0, Number(maEv.targetTok.r) || 0, "rgba(255, 110, 72, 0.36)", "#ffb84d", 2.2);
          drawElevatedTilePoly(endMa.q, endMa.r, "rgba(255, 184, 77, 0.28)", "#ffe0a3", 2);
        } else {
          drawElevatedTilePoly(endMa.q, endMa.r, "rgba(255, 107, 107, 0.22)", "#ff8a8a", 1.5);
        }

        const maLbl = maEv.valid
          ? `⚡ Ataque em Mov (${maEv.straightDist}m) · +${maEv.bonus} Dano / −${maEv.bonus} Acerto`
          : `⚡ ${maEv.reason || "Sem alvo no caminho"}`;
        ctx.font = "800 11px ui-monospace, monospace";
        const mtw = ctx.measureText(maLbl).width + 14;
        const mly = endPt.y - (isIso ? 30 : 26);
        ctx.fillStyle = "rgba(18, 14, 10, 0.96)";
        ctx.fillRect(endPt.x - mtw / 2, mly, mtw, 20);
        ctx.strokeStyle = maColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(endPt.x - mtw / 2 + 0.5, mly + 0.5, mtw - 1, 19);
        ctx.fillStyle = maColor;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(maLbl, endPt.x, mly + 10);
        ctx.restore();
      }
    }

    if (tokenWalkAnims.size > 0 || tokenShakes.size > 0 || tokenDodges.size > 0) {
      scheduleRender();
    }

    if (defensePromptBar && !defensePromptBar.hidden && activeDefenseCtx) {
      positionDefensePrompt(activeDefenseCtx.attackerTok, activeDefenseCtx.targetTok);
    }

    if (vfx.drawAll(ctx)) {
      scheduleRender();
    }

    // Seta (▼) pulsante acima dos tokens atingidos/válidos no alcance do Roll
    if (pendingTargetRoll && validRollTargetCells && validRollTargetCells.size > 0) {
      const pulse = Math.sin(performance.now() * 0.008) * 4;
      for (const { token, wPos } of list) {
        const tKey = `${Number(token.q) || 0},${Number(token.r) || 0}`;
        if (!validRollTargetCells.has(tKey)) continue;
        const th = getCellTerrainHeight(map, Number(token.q) || 0, Number(token.r) || 0);
        const totalElev = isIso ? clampElevation(token.elevation) + th : 0;
        const rTok = getTokenRadius(token, map);
        const ax = wPos.x;
        const ay = wPos.y - totalElev * ELEV_STEP_PX * elevProjHi - rTok * (isIso ? 2.15 : 1.75) + pulse;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay + 9);
        ctx.lineTo(ax - 7, ay - 2);
        ctx.lineTo(ax + 7, ay - 2);
        ctx.closePath();
        ctx.fillStyle = token.id === pendingTargetRoll.tokenId ? "#ffe08a" : "#ff6b57";
        ctx.fill();
        ctx.strokeStyle = "#120f0d";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();
      }
      scheduleRender();
    }

    // Desenhar linhas de parede de LoS (visíveis para o GM)
    if (isGm) {
      const wallsObj = map.losWalls && typeof map.losWalls === "object" ? map.losWalls : {};
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = "rgba(255, 92, 92, 0.85)";
      ctx.lineWidth = isLosWallMode ? 3.5 : 2;
      for (const w of Object.values(wallsObj)) {
        if (!w) continue;
        const p1 = planeToWorld(Number(w.x1), Number(w.y1), map);
        const p2 = planeToWorld(Number(w.x2), Number(w.y2), map);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      if (isDrawingLosWall && losWallStart && losWallEnd) {
        const p1 = planeToWorld(losWallStart.x, losWallStart.y, map);
        const p2 = planeToWorld(losWallEnd.x, losWallEnd.y, map);
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = "#f0be96";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  function renderMapsList() {
    const { isGm, users } = getContext();
    const list = Object.entries(maps)
      .map(([id, val]) => ({ id, ...val }))
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

    mapsCountEl.textContent = String(list.length);
    mapAddBtn.hidden = !isGm;
    mapEditBtn.hidden = !isGm || !getActiveMap();
    editTilesBtn.hidden = !isGm || !getActiveMap();
    if (!isGm || !getActiveMap()) {
      isEditingTiles = false;
      editTilesBtn.classList.remove("is-active");
    }
    mapsListEl.textContent = "";

    if (list.length === 0) {
      const empty = document.createElement("li");
      empty.className = "handouts-empty";
      empty.textContent = isGm ? "Crie um mapa para iniciar." : "Nenhum mapa ativo.";
      mapsListEl.appendChild(empty);
      return;
    }

    renderFloorsBar();
    for (const map of list) {
      if (map.floorGroupId && Number(map.floorIndex) > 0) continue;
      const groupFloors = getFloorsForMap(map);
      const isAnyFloorActive = groupFloors.some((f) => f.id === activeMapId);
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "board-list-btn board-map-item-btn";
      if (isAnyFloorActive) btn.classList.add("is-selected");
      btn.title = `${map.name} (${map.orientation === "flat-top" ? "topo reto" : "ponta cima"})`;

      const nameSpan = document.createElement("span");
      nameSpan.className = "board-map-name";
      nameSpan.textContent = String(map.name || "").replace(/\s*·\s*(Layer \d+|\d+º Andar)$/i, "");
      btn.appendChild(nameSpan);
      if (groupFloors.length > 1) {
        const fBadge = document.createElement("span");
        fBadge.className = "board-map-floors-badge";
        fBadge.textContent = `${groupFloors.length} layers`;
        btn.appendChild(fBadge);
      }

      const viewers = (users || []).filter((u) => u && u.viewingMapId === map.id);
      if (viewers.length > 0) {
        const viewersWrap = document.createElement("span");
        viewersWrap.className = "board-map-viewers";
        for (const v of viewers) {
          const av = document.createElement("span");
          av.className = "board-viewer-avatar";
          const safeColor = isValidHexColor(v.color) ? v.color : "#b87a4e";
          av.style.backgroundColor = `${safeColor}26`;
          av.style.color = safeColor;
          av.title = v.name || "Jogador";
          const safeUrl = normalizeUrl(v.avatarUrl);
          if (safeUrl) {
            const img = document.createElement("img");
            img.className = "board-viewer-avatar-img";
            img.src = safeUrl;
            img.alt = v.name || "";
            img.referrerPolicy = "no-referrer";
            img.addEventListener("error", () => {
              av.textContent = getInitials(v.name);
            });
            av.appendChild(img);
          } else {
            av.textContent = getInitials(v.name);
          }
          viewersWrap.appendChild(av);
        }
        btn.appendChild(viewersWrap);
      }

      btn.addEventListener("click", () => {
        localViewedMapId = map.id;
        activeMapId = map.id;
        lastTurnSignature = "";
        setViewingMapPresence(map.id);
        const curCombat = getActiveCombat(getActiveMap());
    const turnSig = curCombat ? `${activeMapId}|${curCombat.round}|${curCombat.turnIndex}` : "";
    if (turnSig !== lastPaTurnSig) {
      lastPaTurnSig = turnSig;
      playerPaRemaining = curCombat ? curCombat.pa : 3;
      playerPaLocked = false;
      playerMoveCombo = false;
      movingAttackReady = false;
      clearPlayerMoveMode();
      clearRangePreview();
      closeActionMenu();
    } else if (curCombat) {
      playerPaRemaining = curCombat.pa;
      if (playerPaRemaining <= 0) playerPaLocked = true;
    }

    renderMapsList();
        renderTokensList();
        renderCombatPanel(false);
        centerView();
      });
      li.appendChild(btn);
      mapsListEl.appendChild(li);
    }
  }

  const DEFAULT_FOLDERS = [
    { id: "npcs", name: "NPCs", builtin: true },
    { id: "players", name: "Jogadores", builtin: true },
    { id: "props", name: "Props", builtin: true }
  ];

  function getAllFolders() {
    const defaultIds = new Set(DEFAULT_FOLDERS.map((f) => f.id));
    const extras = Object.entries(customFolders || {})
      .filter(([id, f]) => f && f.name && !defaultIds.has(id))
      .map(([id, f]) => ({
        id,
        name: String(f.name),
        parentId: f.parentId ? String(f.parentId) : "",
        hidden: Boolean(f.hidden),
        builtin: false
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    return [...DEFAULT_FOLDERS.map((f) => ({ ...f, parentId: "", hidden: Boolean(customFolders[f.id]?.hidden) })), ...extras];
  }

  function getFolderPathLabel(folder, allById) {
    const parts = [folder.name];
    let cur = folder.parentId ? allById.get(folder.parentId) : null;
    let guard = 0;
    while (cur && guard < 10) {
      parts.unshift(cur.name);
      cur = cur.parentId ? allById.get(cur.parentId) : null;
      guard++;
    }
    return parts.join(" / ");
  }

  function promptCreateFolder(parentId = "") {
    const label = parentId ? "Nome da subpasta (máx. 24 caracteres):" : "Nome da nova pasta (máx. 24 caracteres):";
    const name = window.prompt(label, "");
    if (!name) return;
    const clean = name.trim().slice(0, 24);
    if (!clean) return;
    const { db } = getContext();
    if (db) {
      push(ref(db, getBoardPath("folders")), { name: clean, parentId }).catch(() => {});
    } else {
      const id = `fld_${Date.now()}`;
      localState.folders[id] = { name: clean, parentId };
      customFolders = localState.folders;
      renderTokensList();
    }
  }

  function countTokensRecursive(folderId, tokensByFolder, childrenByParent) {
    let total = (tokensByFolder.get(folderId) || []).length;
    for (const child of childrenByParent.get(folderId) || []) {
      total += countTokensRecursive(child.id, tokensByFolder, childrenByParent);
    }
    return total;
  }

  function renderFolderNode(folder, tokensByFolder, childrenByParent, isGm, parentHidden = false) {
    const effectiveHidden = parentHidden || folder.hidden;
    if (!isGm && effectiveHidden) return null;

    const wrap = document.createElement("div");
    wrap.className = "board-folder";

    const head = document.createElement("div");
    head.className = effectiveHidden && isGm ? "board-folder-head is-hidden-folder" : "board-folder-head";

    const isCollapsed = collapsedFolders.has(folder.id);
    const totalCount = countTokensRecursive(folder.id, tokensByFolder, childrenByParent);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "board-folder-toggle";
    toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));

    const labelSpan = document.createElement("span");
    labelSpan.className = "board-folder-label";
    labelSpan.textContent = `${isCollapsed ? "📁" : "📂"} ${folder.name}`;

    const countSpan = document.createElement("span");
    countSpan.className = "board-folder-count";
    countSpan.textContent = `(${totalCount})`;

    toggleBtn.append(labelSpan, countSpan);
    toggleBtn.addEventListener("click", () => {
      if (collapsedFolders.has(folder.id)) collapsedFolders.delete(folder.id);
      else collapsedFolders.add(folder.id);
      renderTokensList();
    });
    head.appendChild(toggleBtn);

    if (isGm) {
      const visFolderBtn = document.createElement("button");
      visFolderBtn.type = "button";
      visFolderBtn.className = "board-folder-mini-btn";
      visFolderBtn.textContent = folder.hidden ? "🙈" : "👁";
      visFolderBtn.title = folder.hidden ? "Mostrar pasta para jogadores" : "Ocultar pasta dos jogadores";
      visFolderBtn.addEventListener("click", () => {
        const nextHidden = !folder.hidden;
        const { db } = getContext();
        if (db) {
          update(ref(db, getBoardPath(`folders/${folder.id}`)), {
            name: folder.name,
            parentId: folder.parentId || "",
            hidden: nextHidden
          }).catch(() => {});
        } else {
          localState.folders[folder.id] = { ...(localState.folders[folder.id] || { name: folder.name, parentId: "" }), hidden: nextHidden };
          customFolders = localState.folders;
          renderTokensList();
          render();
        }
      });
      head.appendChild(visFolderBtn);

      const addSubBtn = document.createElement("button");
      addSubBtn.type = "button";
      addSubBtn.className = "board-folder-mini-btn";
      addSubBtn.textContent = "+";
      addSubBtn.title = `Criar subpasta em "${folder.name}"`;
      addSubBtn.addEventListener("click", () => promptCreateFolder(folder.id));
      head.appendChild(addSubBtn);
    }

    if (isGm && !folder.builtin) {
      const delFolderBtn = document.createElement("button");
      delFolderBtn.type = "button";
      delFolderBtn.className = "board-folder-mini-btn board-folder-del-btn";
      delFolderBtn.textContent = "×";
      delFolderBtn.title = `Remover pasta "${folder.name}"`;
      delFolderBtn.addEventListener("click", () => {
        const { db } = getContext();
        if (db) {
          remove(ref(db, getBoardPath(`folders/${folder.id}`))).catch(() => {});
        } else {
          delete localState.folders[folder.id];
          customFolders = localState.folders;
          renderTokensList();
        }
      });
      head.appendChild(delFolderBtn);
    }

    const body = document.createElement("div");
    body.className = isCollapsed ? "board-folder-children is-collapsed" : "board-folder-children";

    const subFolders = childrenByParent.get(folder.id) || [];
    for (const sub of subFolders) {
      const subNode = renderFolderNode(sub, tokensByFolder, childrenByParent, isGm, effectiveHidden);
      if (subNode) body.appendChild(subNode);
    }

    const items = tokensByFolder.get(folder.id) || [];
    if (items.length > 0) {
      const ul = document.createElement("ul");
      ul.className = "board-folder-list";
      for (const token of items) {
        const li = document.createElement("li");
        li.className = "board-tree-row";
        const isOnMap = isTokenOnActiveMap(token);
        const isTokenHidden = token.visible === false || effectiveHidden;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "board-tree-token";
        if (token.id === selectedTokenId) btn.classList.add("is-selected");
        if (isTokenHidden && isGm) btn.classList.add("is-hidden-token");
        if (!isOnMap) btn.classList.add("is-off-map");
        btn.textContent = isTokenHidden && isGm ? `🙈 ${token.name}` : token.name;
        btn.title = isGm
          ? (isOnMap ? `${token.name} (arraste para o mapa para adicionar outra cópia)` : `${token.name} (arraste para o mapa para adicionar)`)
          : (isOnMap ? token.name : `${token.name} (fora do mapa atual)`);
        if (isGm) {
          btn.draggable = true;
          btn.addEventListener("dragstart", (event) => {
            event.dataTransfer.setData("text/mesarpg-token", token.id);
            event.dataTransfer.effectAllowed = "copy";
          });
        }
        btn.addEventListener("click", () => {
          const map = getActiveMap();
          if (map && isOnMap) {
            const instIds = getTokenInstancesOnMap(token, map);
            const targetToken = (instIds.length > 0 && tokens[instIds[0]]) ? { id: instIds[0], ...tokens[instIds[0]] } : token;
            selectedTokenId = targetToken.id;
            const orientation = map.orientation === "flat-top" ? "flat-top" : "pointy-top";
            const pPos = cellToPlane(Number(targetToken.q) || 0, Number(targetToken.r) || 0, map);
            const wPos = planeToWorld(pPos.x, pPos.y, map);
            camX = wPos.x;
            camY = wPos.y;
          } else {
            selectedTokenId = token.id;
          }
          renderTokensList();
          render();
        });
        btn.addEventListener("contextmenu", (event) => {
          event.preventDefault();
          openContextMenu(token, event.clientX, event.clientY);
        });
        li.appendChild(btn);

        if (isGm) {
          const visBtn = document.createElement("button");
          visBtn.type = "button";
          visBtn.className = "board-folder-mini-btn";
          visBtn.textContent = token.visible === false ? "🙈" : "👁";
          visBtn.title = token.visible === false ? "Mostrar token para jogadores" : "Ocultar token dos jogadores";
          visBtn.addEventListener("click", () => {
            const nextVis = token.visible === false;
            saveTokenPatch(token.id, { visible: nextVis });
            for (const [cid, ct] of Object.entries(tokens)) {
              if (ct && ct.isClone === true && ct.templateId === token.id) {
                saveTokenPatch(cid, { visible: nextVis });
              }
            }
          });
          li.appendChild(visBtn);
        }

        ul.appendChild(li);
      }
      body.appendChild(ul);
    } else if (subFolders.length === 0) {
      const empty = document.createElement("div");
      empty.className = "board-tree-empty";
      empty.textContent = "(vazia)";
      body.appendChild(empty);
    }

    wrap.append(head, body);
    return wrap;
  }

  function defaultFolderForKind(kind) {
    if (kind === "player") return "players";
    if (kind === "prop" || kind === "info") return "props";
    return "npcs";
  }

  function openInfoNoteModal(token) {
    if (!token) return;
    infoTitleEl.textContent = `! ${token.name || "Nota"}`;
    infoTextEl.textContent = String(token.note || "").trim() || "(Sem anotação)";
    infoModal.hidden = false;
  }

  function getTokenFolderId(token) {
    const allIds = new Set(getAllFolders().map((f) => f.id));
    if (token.folder && allIds.has(token.folder)) return token.folder;
    return defaultFolderForKind(token.kind);
  }

  function renderTokensList() {
    const { isGm } = getContext();
    const list = getMapLibraryTokens().sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"));
    tokensCountEl.textContent = String(list.length);
    tokenAddBtn.hidden = !isGm || !getActiveMap();
    folderAddBtn.hidden = !isGm;
    tokensListEl.textContent = "";

    const folders = getAllFolders();
    const allIds = new Set(folders.map((f) => f.id));
    const childrenByParent = new Map();
    const rootFolders = [];

    for (const f of folders) {
      const pid = f.parentId && allIds.has(f.parentId) && f.parentId !== f.id ? f.parentId : "";
      if (!pid) {
        rootFolders.push(f);
      } else {
        if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
        childrenByParent.get(pid).push(f);
      }
    }

    const tokensByFolder = new Map();
    for (const token of list) {
      const fid = getTokenFolderId(token);
      if (!tokensByFolder.has(fid)) tokensByFolder.set(fid, []);
      tokensByFolder.get(fid).push(token);
    }

    for (const root of rootFolders) {
      const node = renderFolderNode(root, tokensByFolder, childrenByParent, isGm);
      if (node) tokensListEl.appendChild(node);
    }
  }

  function closeActionMenu() {
    if (actionMenuEl) actionMenuEl.hidden = true;
  }

  function isTokenEnemyOf(tokA, tokB) {
    if (!tokA || !tokB || tokA === tokB) return false;
    if (tokA.id && tokB.id && String(tokA.id) === String(tokB.id)) return false;
    if (Array.isArray(tokB.statuses) && tokB.statuses.includes("down")) return false;
    const mA = tokA.mapId || activeMapId;
    const mB = tokB.mapId || activeMapId;
    if (mA && mB && mA !== mB) return false;
    if (tokA.kind === "player") return tokB.kind === "npc";
    if (tokB.kind === "player") return true;
    return tokA.kind === "npc" && tokB.kind === "npc";
  }

  function getTokenEffectiveDc(tok) {
    if (!tok || tok.kind === "info" || tok.kind === "prop") return { dcCur: 0, dcMax: 0, hasZoc: false };
    if ((Array.isArray(tok.statuses) && tok.statuses.includes("down")) || isTokenVitalDown(tok)) {
      return { dcCur: 0, dcMax: 0, hasZoc: false };
    }
    const { getSheetStatsById } = getContext();
    const st = tok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(tok.sheetId) : null;
    if (tok.kind === "npc") {
      const b = getNpcBars(tok);
      const max = b.dcMax > 0 ? b.dcMax : Math.max(0, Math.round(Number(st?.dcMax) || 0));
      const cur = b.dcMax > 0 ? Math.max(0, b.dcCur) : max;
      if (max > 0 && cur <= 0) return { dcCur: 0, dcMax: max, hasZoc: false };
      return { dcCur: cur, dcMax: max, hasZoc: true };
    }
    const max = Math.max(0, Math.round(Number(st?.dcMax) || 0));
    const cur = tok.dcCur !== undefined ? Math.max(0, Math.round(Number(tok.dcCur) || 0)) : max;
    if (max > 0 && cur <= 0) return { dcCur: 0, dcMax: max, hasZoc: false };
    return { dcCur: cur, dcMax: max, hasZoc: true };
  }

  function getTokenZocReach(tok) {
    return getTokenSizeTiles(tok) >= 3 ? 2 : 1;
  }

  function getEffectiveRollRange(token, baseRange, rangeType = "circle") {
    const r = Math.max(0, Number(baseRange) || 0);
    if (rangeType === "self" || r <= 0) return 0;
    // A partir de 3x3, dobra o alcance dos ataques/manobras (escala de criatura grande/enorme)
    return getTokenSizeTiles(token) >= 3 ? Math.min(40, r * 2) : r;
  }

  function computeEnemyZocInfo(moverTok, map) {
    const zocCells = new Set();
    const adjacentEnemies = [];
    if (!moverTok || !map) return { cells: zocCells, adjacentEnemies };
    const { cells: mapCells } = getMapCells(map);
    const allTokens = getVisibleMapTokens();
    for (const t of allTokens) {
      if (!isTokenEnemyOf(moverTok, t)) continue;
      // Personagem com 0 DC (ou caído) não tem Zona de Controle!
      if (!getTokenEffectiveDc(t).hasZoc) continue;
      const zReach = getTokenZocReach(t);
      if (tokenToTokenDistance(moverTok, t, map) <= zReach) {
        adjacentEnemies.push(t);
      }
      for (const c of mapCells) {
        if (tokenToCellDistance(t, c, map) <= zReach) {
          zocCells.add(`${c.q},${c.r}`);
        }
      }
    }
    return { cells: zocCells, adjacentEnemies };
  }

  function isTokenFlanked(targetTok, map = getActiveMap()) {
    if (!targetTok || !map || targetTok.kind === "info" || targetTok.kind === "prop") {
      return { flanked: false, flankers: [] };
    }
    if ((Array.isArray(targetTok.statuses) && targetTok.statuses.includes("down")) || isTokenVitalDown(targetTok)) {
      return { flanked: false, flankers: [] };
    }
    const allTokens = getVisibleMapTokens();
    const adjEnemies = allTokens.filter((e) => {
      if (!e || String(e.id) === String(targetTok.id)) return false;
      if (!isTokenEnemyOf(targetTok, e)) return false;
      if (!getTokenEffectiveDc(e).hasZoc) return false;
      return tokenToTokenDistance(targetTok, e, map) <= getTokenZocReach(e);
    });
    if (adjEnemies.length < 2) return { flanked: false, flankers: [] };
    for (let i = 0; i < adjEnemies.length; i++) {
      for (let j = i + 1; j < adjEnemies.length; j++) {
        const a = adjEnemies[i];
        const b = adjEnemies[j];
        if (tokenToTokenDistance(a, b, map) > 1) {
          return { flanked: true, flankers: [a, b] };
        }
      }
    }
    return { flanked: false, flankers: [] };
  }

  function findFirstZocPassThrough(walkPath, moverTok, map, excludeEnemyIds = []) {
    if (!Array.isArray(walkPath) || walkPath.length < 3 || !moverTok || !map) return null;
    const excl = new Set((excludeEnemyIds || []).map(String));
    const finalCell = walkPath[walkPath.length - 1];
    const startCell = walkPath[0];
    const allTokens = getVisibleMapTokens();
    const eligibleEnemies = allTokens.filter((t) => {
      if (!isTokenEnemyOf(moverTok, t)) return false;
      if (String(t.id) === String(moverTok.id) || excl.has(String(t.id))) return false;
      const dcInfo = getTokenEffectiveDc(t);
      if (!dcInfo.hasZoc) return false;
      const zReach = getTokenZocReach(t);
      // Só conta como "passar pela ZoC" se NÃO começou já dentro da ZoC e NÃO terminou parado dentro dela
      if (tokenToCellDistance(t, startCell, map) <= zReach) return false;
      if (tokenToCellDistance(t, finalCell, map) <= zReach) return false;
      return true;
    });
    if (eligibleEnemies.length === 0) return null;
    for (let i = 1; i < walkPath.length - 1; i++) {
      const pt = walkPath[i];
      const hitting = eligibleEnemies.filter((e) => tokenToCellDistance(e, pt, map) <= getTokenZocReach(e));
      if (hitting.length > 0) {
        return { index: i, entryCell: pt, enemies: hitting };
      }
    }
    return null;
  }

  function clearPlayerMoveMode() {
    playerMoveTokenId = null;
    playerMoveReachable = new Set();
    playerMoveIsTactical = false;
    enemyZocCells = new Set();
    pathModeTokenId = null;
    pathWaypoints = [];
    pathPreview = [];
    pathLayerSegments = [];
    pathHoverCell = null;
    scheduleRender();
  }

  function spawnDashTrail(token, pathCells, map, dur = 720) {
    if (!token || !map || !Array.isArray(pathCells) || pathCells.length < 2) return;
    const isIso = isIsoMode(map);
    const effTilt = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    const vOff = getTokenVisualPlaneOffset(token, map);
    const pts = pathCells.map((c) => {
      const pp = cellToPlane(Number(c.q) || 0, Number(c.r) || 0, map);
      const ww = planeToWorld(pp.x + vOff.dx, pp.y + vOff.dy, map);
      const th = getCellTerrainHeight(map, Number(c.q) || 0, Number(c.r) || 0);
      return { x: ww.x, y: ww.y - (isIso ? th * ELEV_STEP_PX * elevProj + 12 : 0) };
    });
    tokenDashTrails.push({
      color: token.color || "#ffb84d",
      radius: getTokenRadius(token, map),
      points: pts,
      startedAt: performance.now(),
      dur
    });
    scheduleRender();
  }

  function hasSheetTalent(tok, talentId) {
    if (!tok || !tok.sheetId || !talentId) return false;
    const { getSheetById } = getContext();
    const sh = typeof getSheetById === "function" ? getSheetById(tok.sheetId) : null;
    const list = sh?.talents;
    if (!list) return false;
    if (Array.isArray(list)) return list.some((t) => t && (t.id === talentId || t === talentId));
    if (typeof list === "object") return Object.values(list).some((t) => t && (t.id === talentId || t === talentId));
    return false;
  }

  function evaluateMovingAttackLine(attackerTok, destCell, maxDist, map) {
    if (!attackerTok || !destCell || !map) return { valid: false, line: [], reason: "Inválido" };
    const origin = { q: Number(attackerTok.q) || 0, r: Number(attackerTok.r) || 0 };
    const line = cellLine(origin, destCell, map);
    const canPassThrough = hasSheetTalent(attackerTok, "hab_assalto_m_vel");
    if (line.length < 2) return { valid: false, line, reason: "Escolha um alvo em linha reta" };
    const { cellSet } = getMapCells(map);
    const dist = Math.max(0, line.length - 1);
    if (dist > maxDist) return { valid: false, line, reason: `Fora do Mov (${dist}/${maxDist}m)` };
    for (let i = 1; i < line.length; i++) {
      const c = line[i];
      if (!cellSet.has(`${c.q},${c.r}`) || isCellBlocked(map, c.q, c.r)) {
        return { valid: false, line, reason: "Caminho bloqueado" };
      }
      if (i > 0 && isStepBlockedByLosWall(map, line[i - 1], c)) {
        return { valid: false, line, reason: "Parede no caminho" };
      }
    }
    const visTokens = getVisibleMapTokens();
    const scanEnd = canPassThrough ? line.length - 1 : line.length;
    let hitTarget = null;
    let hitIdx = -1;
    for (let i = 1; i < scanEnd; i++) {
      const pt = line[i];
      const found = visTokens.find((t) => {
        if (!t || String(t.id) === String(attackerTok.id)) return false;
        if (t.kind !== "npc" && t.kind !== "player" && t.kind !== "prop") return false;
        if (Array.isArray(t.statuses) && t.statuses.includes("down")) return false;
        return getTokenFootprintCells(t, map).some((fc) => fc.q === pt.q && fc.r === pt.r);
      });
      if (found) {
        hitTarget = found;
        hitIdx = i;
        break;
      }
    }
    if (!hitTarget) return { valid: false, line, reason: "Sem alvo no caminho" };
    if (canPassThrough && !canPlaceTokenAt(attackerTok, destCell.q, destCell.r, map, attackerTok.id)) {
      return { valid: false, line, reason: "Destino ocupado" };
    }
    const stopCell = line[hitIdx - 1];
    const straightDist = hitIdx;
    const bonus = Math.floor(straightDist / 2);
    return {
      valid: true,
      canPassThrough,
      line,
      targetTok: hitTarget,
      stopCell,
      destCell: canPassThrough ? { q: destCell.q, r: destCell.r } : { q: stopCell.q, r: stopCell.r },
      straightDist,
      bonus,
      approachPath: line.slice(0, hitIdx),
      passPath: canPassThrough ? line.slice(hitIdx - 1) : []
    };
  }

  function recoverTokenDc(tokId, tokRef, customGain = null) {
    if (!tokId || !tokRef) return { gained: 0, nextDc: 0, dcMax: 0 };
    const { isGm, getSheetStatsById, getMyDc, recoverMyDcOnMove } = getContext();
    if (tokRef.kind === "npc") {
      const nb = getNpcBars(tokRef);
      if (nb.dcMax > 0 && nb.dcCur < nb.dcMax) {
        const rec = customGain !== null ? Math.max(0, customGain) : Math.ceil(nb.dcMax / 2);
        const nextDc = Math.min(nb.dcMax, nb.dcCur + rec);
        const gained = nextDc - nb.dcCur;
        const nextBars = { ...(tokRef.bars || {}), dcCur: nextDc, dcMax: nb.dcMax };
        tokRef.bars = nextBars;
        saveTokenPatch(tokId, { bars: nextBars });
        if (gained > 0) triggerTokenPopup(tokId, `+${gained} DC`, "#e6b94c", 1600);
        return { gained, nextDc, dcMax: nb.dcMax };
      }
      return { gained: 0, nextDc: nb.dcCur, dcMax: nb.dcMax };
    }
    if (tokRef.kind === "player") {
      const st = tokRef.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(tokRef.sheetId) : null;
      const myDcObj = (!isGm && typeof getMyDc === "function") ? getMyDc() : { cur: 0, max: 0 };
      const dcMax = Math.max(0, Number(st?.dcMax) || Number(myDcObj.max) || 0);
      const curDc = tokRef.dcCur !== undefined ? Math.max(0, Number(tokRef.dcCur) || 0) : (myDcObj.max > 0 ? myDcObj.cur : dcMax);
      let gained = 0;
      let nextDc = curDc;
      if (dcMax > 0 && curDc < dcMax) {
        const rec = customGain !== null ? Math.max(0, customGain) : Math.ceil(dcMax / 2);
        nextDc = Math.min(dcMax, curDc + rec);
        gained = nextDc - curDc;
        tokRef.dcCur = nextDc;
        saveTokenPatch(tokId, { dcCur: nextDc });
        triggerTokenPopup(tokId, `+${gained} DC`, "#e6b94c", 1600);
      }
      if (!isGm && typeof recoverMyDcOnMove === "function") {
        recoverMyDcOnMove();
      }
      return { gained, nextDc, dcMax };
    }
    return { gained: 0, nextDc: 0, dcMax: 0 };
  }

  function completeMovingAttackAfterDefense(hitLanded, targetId, stoppedByBar = false) {
    if (!pendingMovingAttackRun) return;
    if (String(pendingMovingAttackRun.targetId) !== String(targetId)) return;
    const run = pendingMovingAttackRun;
    pendingMovingAttackRun = null;
    const atkRef = tokens[run.attackerId];
    const tgtRef = tokens[run.targetId];
    if (!atkRef || !run.map) return;

    if (stoppedByBar) {
      triggerTokenPopup(run.attackerId, "BARRADO!", "#ff9c92", 1800);
      scheduleRender();
      return;
    }

    if (hitLanded && tgtRef) {
      // Splash VFX no alvo quando causa dano
      const isIso = isIsoMode(run.map);
      const effTilt = isIso ? getEffectiveCamAngles(run.map).tilt : 1;
      const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
      const pp = cellToPlane(Number(tgtRef.q) || 0, Number(tgtRef.r) || 0, run.map);
      const ww = planeToWorld(pp.x, pp.y, run.map);
      const th = getCellTerrainHeight(run.map, Number(tgtRef.q) || 0, Number(tgtRef.r) || 0);
      const tp = { x: ww.x, y: ww.y - (isIso ? th * ELEV_STEP_PX * elevProj + 14 : 0) };
      vfx.spawn("slam", tp, tp);
    }

    // Só prossegue após o alvo se tiver o talento Assalto Móvel (hab_assalto_m_vel) e não for Barrado!
    if (run.canPassThrough && Array.isArray(run.passPath) && run.passPath.length >= 2) {
      spawnDashTrail(atkRef, run.passPath, run.map, 760);
      startTokenWalk(run.attackerId, run.passPath);
      applyTokenMoveWithLayer(run.attackerId, atkRef, run.map, run.destCell.q, run.destCell.r, null);
    }
    scheduleRender();
  }

  function startTokenWalk(tokenId, path) {
    if (!tokenId || !Array.isArray(path) || path.length < 2) return;
    tokenWalkAnims.set(tokenId, {
      path: path.map((c) => ({ q: Number(c.q) || 0, r: Number(c.r) || 0 })),
      startedAt: performance.now(),
      stepMs: 110
    });
    scheduleRender();
  }

  function computePathDistanceMeters(path, map) {
    const tokElev = pathModeTokenId && tokens[pathModeTokenId] ? (Number(tokens[pathModeTokenId].elevation) || 0) : 0;
    return computePathDistanceMetersPure(path, map, getCellTerrainHeight, tokElev);
  }

  function computePaForMeters(totalMeters, map) {
    const { getMyMov } = getContext();
    const baseMov = typeof getMyMov === "function" ? Math.max(0.5, Number(getMyMov()) || 4) : 4;
    return computePaForMetersPure(totalMeters, baseMov, playerMoveCombo);
  }

  function computePaForPath(steps, map) {
    const distPer = Math.max(0.01, Number(map?.distPerHex) || 1);
    return computePaForMeters(steps * distPer, map);
  }

  function rebuildPathPreview(hoverCell, map) {
    pathPreview = [];
    if (!pathModeTokenId || !tokens[pathModeTokenId] || !map || !hoverCell) return;
    const tok = tokens[pathModeTokenId];
    const { cellSet } = getMapCells(map);
    const onOtherLayer = pathLayerSegments.length > 0 && pathWaypoints.length > 0;
    const points = onOtherLayer
      ? [...pathWaypoints, hoverCell]
      : [
          { q: Number(tok.q) || 0, r: Number(tok.r) || 0 },
          ...pathWaypoints,
          hoverCell
        ];
    const full = [];
    for (let i = 0; i < points.length - 1; i++) {
      const seg = findCellPath(points[i], points[i + 1], cellSet, map);
      if (!seg || seg.length === 0) break;
      if (i === 0) full.push(...seg);
      else full.push(...seg.slice(1));
    }
    pathPreview = full;
  }

  function getMyTurnPa(combat) {
    if (!combat) return 3;
    return combat.pa !== undefined ? combat.pa : playerPaRemaining;
  }

  function computeReachableCells(token, map, maxSteps) {
    return computeReachableCellsPure(token, map, maxSteps, {
      isBlockedFn: isCellBlocked,
      isOccupiedFn: isHexOccupied,
      getHeightFn: getCellTerrainHeight
    });
  }

  function spendPlayerActionPoint(map, amount = 1) {
    const combat = getActiveCombat(map);
    if (!combat) return;
    const cost = Math.max(1, Math.round(Number(amount) || 1));
    const nextPa = Math.max(0, getMyTurnPa(combat) - cost);
    playerPaRemaining = nextPa;
    if (maps[map.id]?.combat) maps[map.id].combat.pa = nextPa;
    const paTokId = combat.order[combat.turnIndex] || activeRollsTokenId;
    if (paTokId && tokens[paTokId]) {
      triggerTokenPopup(paTokId, `-${cost} PA`, "#ffd07a", 1400);
    }
    saveCombatState(map.id, {
      active: true,
      round: combat.round,
      turnIndex: combat.turnIndex,
      order: combat.order,
      skipped: combat.skipped,
      pa: nextPa
    });
    if (nextPa <= 0) {
      playerPaLocked = true;
      closeActionMenu();
      clearPlayerMoveMode();
      clearRangePreview();
      clearTimeout(autoEndTurnTimer);
      autoEndTurnTimer = setTimeout(() => {
        stepCombatTurn(1);
      }, 500);
    }
  }

  function onPlayerTokenRollSent(costPa = 1) {
    const { isGm } = getContext();
    const map = getActiveMap();
    if (!map) return;
    const combat = getActiveCombat(map);
    if (!combat) return;
    const activeTokenId = combat.order[combat.turnIndex];
    if (activeTokenId && activeTokenId === activeRollsTokenId && tokens[activeTokenId] && (isGm || canMoveToken({ id: activeTokenId, ...tokens[activeTokenId] }))) {
      playerMoveCombo = false;
      movingAttackReady = false;
      const amt = Math.max(0, Math.round(Number(costPa) || 0));
      if (amt > 0) spendPlayerActionPoint(map, amt);
    }
  }

  function openActionMenu(token, clientX, clientY) {
    const map = getActiveMap();
    const combat = getActiveCombat(map);
    if (!actionMenuEl || !map || !combat) return;
    const pa = getMyTurnPa(combat);
    const locked = playerPaLocked || pa <= 0;

    actionMenuEl.textContent = "";

    const head = document.createElement("div");
    head.className = "action-menu-head";
    const nameEl = document.createElement("span");
    nameEl.className = "action-menu-tokname";
    nameEl.textContent = token.name || "Token";
    const paEl = document.createElement("span");
    paEl.className = "action-menu-pa";
    paEl.textContent = `${pa} PA`;
    head.append(nameEl, paEl);
    actionMenuEl.appendChild(head);

    const isGrappledDef = Boolean(token.grapple && token.grapple.role === "defender" && token.grapple.partnerId && tokens[token.grapple.partnerId]);

    const moveBtn = document.createElement("button");
    moveBtn.type = "button";
    moveBtn.className = "action-menu-btn is-move";
    moveBtn.textContent = isGrappledDef ? "Move (Agarrado)" : (playerMoveCombo ? "Move ×1.5" : "Move");
    moveBtn.title = isGrappledDef
      ? "Você está agarrado — use Outros → Quebrar Agarramento para escapar."
      : (playerMoveCombo ? "Bônus de corrida: deslocamento ×1.5" : "Mover token");
    moveBtn.disabled = locked || isGrappledDef;
    moveBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      closeActionMenu();
      const { getMyMov, getSheetStatsById } = getContext();
      const tokStats = token.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(token.sheetId) : null;
      const baseMov = tokStats && Number(tokStats.mo) > 0
        ? Number(tokStats.mo)
        : (typeof getMyMov === "function" && Number(getMyMov()) > 0 ? Number(getMyMov()) : 4);
      const movDist = playerMoveCombo ? baseMov * 1.5 : baseMov;
      const distPer = Math.max(0.01, Number(map.distPerHex) || 1);
      const maxSteps = Math.max(0, Math.floor(movDist / distPer));
      if (maxSteps <= 0) {
        return;
      }
      playerMoveTokenId = token.id;
      playerMoveIsTactical = false;
      enemyZocCells = computeEnemyZocInfo(token, map).cells;
      pathModeTokenId = token.id;
      pathWaypoints = [];
      pathPreview = [];
      pathHoverCell = null;
      playerMoveReachable = computeReachableCells(token, map, maxSteps);
      clearRangePreview();
      scheduleRender();
    });

    const curRound = Number(combat.round) || 1;
    const tacticalUsed = tacticalUsedRoundByToken.get(token.id) === curRound;
    const tacticalBtn = document.createElement("button");
    tacticalBtn.type = "button";
    tacticalBtn.className = "action-menu-btn is-tactical";
    tacticalBtn.textContent = isGrappledDef
      ? "Passo Tático (Agarrado)"
      : (tacticalUsed ? "Passo Tático (Usado)" : "Passo Tático (Livre)");
    tacticalBtn.title = isGrappledDef
      ? "Você está agarrado — use Outros → Quebrar Agarramento para escapar."
      : tacticalUsed
        ? "Já usado nesta rodada (limite: 1× por rodada)"
        : "Ação livre (0 PA, 1× por rodada): anda 1m ignorando Zona de Controle (não recupera DC)";
    tacticalBtn.disabled = playerPaLocked || tacticalUsed || isGrappledDef;
    tacticalBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      closeActionMenu();
      const distPer = Math.max(0.01, Number(map.distPerHex) || 1);
      const maxSteps = Math.max(1, Math.floor(1 / distPer));
      playerMoveTokenId = token.id;
      playerMoveIsTactical = true;
      const zocInfo = computeEnemyZocInfo(token, map);
      enemyZocCells = zocInfo.cells;
      pathModeTokenId = null;
      pathWaypoints = [];
      pathPreview = [];
      pathHoverCell = null;
      playerMoveReachable = computeReachableCells(token, map, maxSteps);
      clearRangePreview();
      rangeClearBtn.hidden = false;
      rangeClearBtn.textContent = zocInfo.cells.size > 0
        ? "Passo Tático (Livre · 0 PA · 1m) · Zona de Controle em vermelho · Cancelar"
        : "Passo Tático (Livre · 0 PA · 1m) · Sem inimigos próximos · Cancelar";
      scheduleRender();
    });

    const { isGm, getMyDc } = getContext();
    const myDc = typeof getMyDc === "function" ? getMyDc() : { cur: 1, max: 0 };
    const npcBars = token.kind === "npc" ? getNpcBars(token) : null;
    const noDc = token.kind === "npc"
      ? Boolean(npcBars && npcBars.dcMax > 0 && npcBars.dcCur <= 0)
      : (!isGm && myDc.max > 0 && myDc.cur <= 0);

    const rollBtn = document.createElement("button");
    rollBtn.type = "button";
    rollBtn.className = "action-menu-btn is-attack";
    rollBtn.textContent = isGrappledDef ? "Acerto (Agarrado)" : (noDc ? "Acerto (0 DC)" : "Acerto");
    rollBtn.disabled = locked || noDc || isGrappledDef;
    if (isGrappledDef) rollBtn.title = "Você está agarrado — use Outros → Quebrar Agarramento para escapar.";
    else if (noDc) rollBtn.title = "Sem Dados de Combate (DC: 0) — mova o token para recuperar metade dos DCs.";
    rollBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      clearPlayerMoveMode();
      const savedRolls = getRollsArray(token);
      if (savedRolls.length === 0) {
        closeActionMenu();
        return;
      }
      actionMenuEl.textContent = "";

      const rHead = document.createElement("div");
      rHead.className = "action-menu-head";
      const rName = document.createElement("span");
      rName.className = "action-menu-tokname";
      rName.textContent = "ACERTO";
      const rPaEl = document.createElement("span");
      rPaEl.className = "action-menu-pa";
      rPaEl.textContent = `${pa} PA`;
      rHead.append(rName, rPaEl);
      actionMenuEl.appendChild(rHead);

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "action-menu-btn is-back";
      backBtn.textContent = "← Voltar";
      backBtn.addEventListener("click", (e2) => {
        e2.stopPropagation();
        openActionMenu(token, clientX, clientY);
      });
      actionMenuEl.appendChild(backBtn);

      for (const r of savedRolls) {
        const rb = document.createElement("button");
        rb.type = "button";
        rb.className = "action-menu-btn is-attack is-roll";
        const rRange = Math.max(0, Math.round(Number(r.range) || 0));
        const rType = ["line", "cone", "self", "wall"].includes(r.rangeType) ? r.rangeType : "circle";
        const rPa = r.costPa !== undefined ? Math.max(0, Math.round(Number(r.costPa) || 0)) : 1;
        const typeShort = rType === "self" ? "Self" : rRange > 0 ? `${rRange}t` : "";
        const nSpan = document.createElement("span");
        nSpan.className = "action-menu-roll-name";
        nSpan.textContent = r.title;
        const mSpan = document.createElement("span");
        mSpan.className = "action-menu-roll-meta";
        mSpan.textContent = [r.formula || "2d10", typeShort].filter(Boolean).join(" · ");
        rb.append(nSpan, mSpan);
        rb.title = `${r.formula}${rType === "self" ? " · Self" : rRange > 0 ? ` · ${rType} ${formatDistance(rRange, map)}` : ""} · Custo: ${rPa} PA`;
        rb.disabled = rPa > pa;
        rb.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          if (rType === "self" || rRange > 0) {
            const effRange = getEffectiveRollRange(token, rRange, rType);
            pendingTargetRoll = { tokenId: token.id, roll: r, range: effRange, rangeType: rType };
            activeRollsTokenId = token.id;
            setRangePreview(token, effRange, rType);
            rangeClearBtn.textContent = rType === "self"
              ? `Alvo: ${r.title} (Self) — clique no próprio token · ×`
              : `Alvo: ${r.title} (${formatDistance(rRange, map)}) — clique no alvo · ×`;
          } else {
            activeRollsTokenId = token.id;
            const { onExecuteTokenRoll } = getContext();
            if (typeof onExecuteTokenRoll === "function") {
              onExecuteTokenRoll({
                tokenName: token.name,
                title: r.title,
                formula: r.formula,
                costPm: Math.max(0, Number(r.costPm) || 0),
                costPe: Math.max(0, Number(r.costPe) || 0),
                costDc: Math.max(0, Number(r.costDc) || 0),
                costPa: r.costPa !== undefined ? Math.max(0, Number(r.costPa) || 0) : 1
              });
            }
          }
        });
        actionMenuEl.appendChild(rb);
      }
    });

    const endBtn = document.createElement("button");
    endBtn.type = "button";
    endBtn.className = "action-menu-btn action-menu-end";
    endBtn.textContent = "EndTurn";
    endBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      closeActionMenu();
      clearPlayerMoveMode();
      clearRangePreview();
      playerMoveCombo = false;
      movingAttackReady = false;
      playerPaLocked = true;
      stepCombatTurn(1);
    });

    const outrosBtn = document.createElement("button");
    outrosBtn.type = "button";
    outrosBtn.className = "action-menu-btn is-maneuver";
    outrosBtn.textContent = "Outros";
    outrosBtn.disabled = locked;
    outrosBtn.title = "Manobras e outras ações de combate";
    outrosBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      clearPlayerMoveMode();
      actionMenuEl.textContent = "";

      const oHead = document.createElement("div");
      oHead.className = "action-menu-head";
      const oName = document.createElement("span");
      oName.className = "action-menu-tokname";
      oName.textContent = "OUTROS";
      const oPaEl = document.createElement("span");
      oPaEl.className = "action-menu-pa";
      oPaEl.textContent = `${pa} PA`;
      oHead.append(oName, oPaEl);
      actionMenuEl.appendChild(oHead);

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "action-menu-btn is-back";
      backBtn.textContent = "← Voltar";
      backBtn.addEventListener("click", (e2) => {
        e2.stopPropagation();
        openActionMenu(token, clientX, clientY);
      });
      actionMenuEl.appendChild(backBtn);

      const { getSheetById: getShOut, onCombatLog: onLogOut } = getContext();
      const shOut = token.sheetId && typeof getShOut === "function" ? getShOut(token.sheetId) : null;
      const gState = token.grapple && typeof token.grapple === "object" ? token.grapple : null;
      const gOppId = gState ? gState.partnerId : null;
      const gOppTok = gOppId && tokens[gOppId] ? { id: gOppId, ...tokens[gOppId] } : null;

      if (gState && gOppTok) {
        oName.textContent = gState.role === "attacker"
          ? `AGARRANDO ${gOppTok.name || "ALVO"}`
          : `AGARRADO POR ${gOppTok.name || "ALVO"}`;
      }

      const desRow = shOut?.skills?.desarmado;
      const desBonus = desRow ? Math.max(0, (Number(desRow.base) || 0) + (Number(desRow.mod) || 0)) : 0;
      const pushFormula = desBonus > 0 ? `2d10+${desBonus}` : "2d10";

      if (gState && gState.role === "attacker" && gOppTok) {
        const partKey = gState.part || "body";
        const partLabel = (GRAPPLE_BODY_PARTS.find((p) => p.key === partKey) || { label: "Corpo" }).label;

        // Atacante agarrando: Mover alvo (1 PA, Teste Resistido)
        const moveGrabBtn = document.createElement("button");
        moveGrabBtn.type = "button";
        moveGrabBtn.className = "action-menu-btn is-move is-roll";
        moveGrabBtn.innerHTML = `<span class="action-menu-roll-name">🏃 Mover Alvo</span><span class="action-menu-roll-meta">1PA · Resistido</span>`;
        moveGrabBtn.title = "Teste resistido (Desarmado + Força ± Tamanho): desloca o alvo 1m por ponto na margem de sucesso, mantendo o agarramento.";
        moveGrabBtn.disabled = pa < 1;
        moveGrabBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          openGrappleContestModal(token, gOppTok, "move");
        });
        actionMenuEl.appendChild(moveGrabBtn);

        // Sufocar (Cabeça) — sempre visível; habilitado quando parte === "head"
        const chokeBtn = document.createElement("button");
        chokeBtn.type = "button";
        chokeBtn.className = "action-menu-btn is-attack is-roll";
        chokeBtn.innerHTML = `<span class="action-menu-roll-name">😵 Sufocar (Cabeça)</span><span class="action-menu-roll-meta">1PA · +1</span>`;
        const canChoke = partKey === "head";
        chokeBtn.disabled = pa < 1 || !canChoke;
        chokeBtn.title = canChoke
          ? "Causa +1 de Sufocamento na cabeça do alvo sem rolar Acerto."
          : "Requer agarrar a Cabeça (use Trocar Membro ou escolha Cabeça ao agarrar).";
        chokeBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          const oppRef = tokens[gOppTok.id];
          if (oppRef) {
            const nextSuf = (Number(oppRef.sufocamento) || 0) + 1;
            oppRef.sufocamento = nextSuf;
            saveTokenPatch(gOppTok.id, { sufocamento: nextSuf });
            triggerTokenShake([gOppTok.id], 420);
            triggerTokenPopup(gOppTok.id, `SUFOCANDO +${nextSuf}`, "#c9baff", 2400);
            if (typeof onLogOut === "function") {
              onLogOut(`😵 ${token.name || "Token"} está sufocando ${oppRef.name || "alvo"} (Sufocamento ${nextSuf})!`);
            }
          }
        });
        actionMenuEl.appendChild(chokeBtn);

        // Dano Direto (Braços/Pernas) — sempre visível; habilitado quando parte específica != "body" && != "head"
        const canDirectDmg = partKey !== "body" && partKey !== "head";
        const dirDmgBtn = document.createElement("button");
        dirDmgBtn.type = "button";
        dirDmgBtn.className = "action-menu-btn is-attack is-roll";
        dirDmgBtn.innerHTML = `<span class="action-menu-roll-name">🩸 Dano Direto (${canDirectDmg ? partLabel : "Parte"})</span><span class="action-menu-roll-meta">1PA · sem Acerto</span>`;
        dirDmgBtn.disabled = pa < 1 || !canDirectDmg;
        dirDmgBtn.title = canDirectDmg
          ? `Causa dano direto (DN − RD) em ${partLabel} sem rolar Acerto.`
          : "Requer agarrar Braços ou Pernas (use Trocar Membro ou escolha a parte ao agarrar).";
        dirDmgBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          const { getSheetStatsById: getShDD } = getContext();
          const atkSt = token.sheetId && typeof getShDD === "function" ? getShDD(token.sheetId) : null;
          const defSt = gOppTok.sheetId && typeof getShDD === "function" ? getShDD(gOppTok.sheetId) : null;
          const rawDmg = atkSt ? Math.max(1, Number(atkSt.dn) || 1) : 4;
          const rd = defSt ? Math.max(0, Number(defSt.rd) || 0) : 0;
          const effDmg = Math.max(0, rawDmg - rd);
          const oppRef = tokens[gOppTok.id];
          let died = false;
          if (oppRef && effDmg > 0) {
            const bars = getNpcBars(oppRef);
            if (bars.pvMax > 0) {
              const nextPv = Math.max(0, bars.pvCur - effDmg);
              const nextBars = { ...(oppRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
              const patch = { bars: nextBars };
              oppRef.bars = nextBars;
              if (nextPv <= 0) {
                died = true;
                const curSt = Array.isArray(oppRef.statuses) ? [...oppRef.statuses] : [];
                if (!curSt.includes("down")) { curSt.push("down"); oppRef.statuses = curSt; patch.statuses = curSt; }
              }
              saveTokenPatch(gOppTok.id, patch);
            }
          }
          if (died) clearGrapplePair(token.id, gOppTok.id);
          triggerTokenShake([gOppTok.id], died ? 620 : 440);
          triggerTokenPopup(gOppTok.id, died ? `-${effDmg} PV · CAÍDO` : `-${effDmg} PV (${partLabel})`, died ? "#ff5252" : "#ff8585", 2600);
          if (typeof onLogOut === "function") {
            onLogOut(`🩸 ${token.name || "Token"} causou dano direto em ${partLabel} de ${gOppTok.name || "alvo"}: ${rawDmg} − RD ${rd} = ${effDmg} PV${died ? " · CAÍDO (X)" : ""}!`);
          }
        });
        actionMenuEl.appendChild(dirDmgBtn);

        // Atacante agarrando: Empurrar sem teste de Acerto + Soltar (0 PA)
        const freePushBtn = document.createElement("button");
        freePushBtn.type = "button";
        freePushBtn.className = "action-menu-btn is-tactical is-roll";
        freePushBtn.innerHTML = `<span class="action-menu-roll-name">💨 Empurrar (Livre)</span><span class="action-menu-roll-meta">1PA · sem Acerto</span>`;
        freePushBtn.disabled = pa < 1;
        freePushBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          clearGrapplePair(token.id, gOppTok.id);
          applyPushManeuverEffect(token, gOppTok);
        });
        actionMenuEl.appendChild(freePushBtn);

        // Derrubada (1 PA, sem Acerto — mantém o agarramento no chão!)
        const takedownBtn = document.createElement("button");
        takedownBtn.type = "button";
        takedownBtn.className = "action-menu-btn is-tactical is-roll";
        takedownBtn.innerHTML = `<span class="action-menu-roll-name">🦵 Derrubar (Livre)</span><span class="action-menu-roll-meta">1PA · mantém agarrão</span>`;
        takedownBtn.title = "Derruba o alvo sem rolar Acerto, levando a luta para o chão e mantendo o agarramento.";
        takedownBtn.disabled = pa < 1;
        takedownBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          const oppRef = tokens[gOppTok.id];
          const atkRef = tokens[token.id];
          if (oppRef) {
            const nextG = { ...(oppRef.grapple || { role: "defender", partnerId: token.id, part: partKey }), grounded: true };
            oppRef.grapple = nextG;
            saveTokenPatch(gOppTok.id, { grapple: nextG });
          }
          if (atkRef) {
            const nextG = { ...(atkRef.grapple || { role: "attacker", partnerId: gOppTok.id, part: partKey }), grounded: true };
            atkRef.grapple = nextG;
            saveTokenPatch(token.id, { grapple: nextG });
          }
          triggerTokenShake([gOppTok.id], 460);
          triggerTokenPopup(gOppTok.id, "DERRUBADO! (no chão)", "#f5b841", 2400);
          if (typeof onLogOut === "function") {
            onLogOut(`🦵 ${token.name || "Token"} derrubou ${gOppTok.name || "alvo"} — a luta foi para o chão (agarramento mantido)!`);
          }
        });
        actionMenuEl.appendChild(takedownBtn);

        // Arremesso (1 PA, sem Acerto — solta e arremessa com impacto!)
        const throwBtn = document.createElement("button");
        throwBtn.type = "button";
        throwBtn.className = "action-menu-btn is-tactical is-roll";
        throwBtn.innerHTML = `<span class="action-menu-roll-name">🪃 Arremessar (Livre)</span><span class="action-menu-roll-meta">1PA · sem Acerto</span>`;
        throwBtn.title = "Solta e arremessa o alvo para longe conforme a diferença de Força, causando dano de impacto.";
        throwBtn.disabled = pa < 1;
        throwBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          const atkShT = token.sheetId && typeof getShOut === "function" ? getShOut(token.sheetId) : null;
          const defShT = gOppTok.sheetId && typeof getShOut === "function" ? getShOut(gOppTok.sheetId) : null;
          const forAtk = getGrappleStatsPure(atkShT).forVal;
          const forDef = getGrappleStatsPure(defShT).forVal;
          const throwDist = Math.max(1, Math.round(forAtk - forDef) + 1);
          const oppRef = tokens[gOppTok.id];
          if (oppRef) {
            const { cells: mapCells } = getMapCells(map);
            const originP = { q: Number(token.q) || 0, r: Number(token.r) || 0 };
            const reachable = new Set();
            for (const c of mapCells) {
              const d = cellDistance(originP, c, map);
              if (d < 1 || d > throwDist) continue;
              if (isCellBlocked(map, c.q, c.r) || isHexOccupied(map.id, c.q, c.r, gOppTok.id)) continue;
              reachable.add(`${c.q},${c.r}`);
            }
            if (reachable.size > 0) {
              pendingGrapplePick = {
                kind: "throw",
                attackerId: token.id,
                defenderId: gOppTok.id,
                maxDist: throwDist,
                forAtk,
                forDef,
                reachable
              };
              rangeClearBtn.hidden = false;
              rangeClearBtn.textContent = `Arremessar ${oppRef.name || "alvo"} (até ${throwDist}m) — clique no tile destino · Cancelar`;
              scheduleRender();
            }
          }
        });
        actionMenuEl.appendChild(throwBtn);

        // Trocar Membro (1 PA + 1 DC — Teste Resistido Desarmado + Força)
        const switchBtn = document.createElement("button");
        switchBtn.type = "button";
        switchBtn.className = "action-menu-btn is-move is-roll";
        switchBtn.innerHTML = `<span class="action-menu-roll-name">🔄 Trocar Membro</span><span class="action-menu-roll-meta">1PA · 1DC</span>`;
        switchBtn.title = "Gasta 1 PA e 1 DC para tentar trocar a parte/membro do agarramento (oponente resiste por 1 DC).";
        switchBtn.disabled = pa < 1 || noDc;
        switchBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          const atkRef = tokens[token.id];
          if (atkRef && atkRef.kind === "npc") {
            const nb = getNpcBars(atkRef);
            if (nb.dcMax > 0 && nb.dcCur > 0) {
              const nextBars = { ...(atkRef.bars || {}), dcCur: Math.max(0, nb.dcCur - 1), dcMax: nb.dcMax };
              atkRef.bars = nextBars;
              saveTokenPatch(token.id, { bars: nextBars });
            }
          }
          openGrappleContestModal(token, gOppTok, "switch");
        });
        actionMenuEl.appendChild(switchBtn);

        const releaseBtn = document.createElement("button");
        releaseBtn.type = "button";
        releaseBtn.className = "action-menu-btn is-attack is-roll";
        releaseBtn.innerHTML = `<span class="action-menu-roll-name">✋ Soltar</span><span class="action-menu-roll-meta">0 PA</span>`;
        releaseBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          clearGrapplePair(token.id, gOppTok.id);
          triggerTokenPopup(token.id, "SOLTOU", "#c9baff", 1600);
          triggerTokenPopup(gOppTok.id, "LIBERADO!", "#7ce89d", 1800);
          if (typeof onLogOut === "function") onLogOut(`✋ ${token.name || "Token"} soltou ${gOppTok.name || "alvo"}.`);
        });
        actionMenuEl.appendChild(releaseBtn);
      } else if (gState && gState.role === "defender" && gOppTok) {
        // Defensor agarrado: Quebrar Agarramento (1 PA)
        const breakBtn = document.createElement("button");
        breakBtn.type = "button";
        breakBtn.className = "action-menu-btn is-tactical is-roll";
        breakBtn.innerHTML = `<span class="action-menu-roll-name">💪 Quebrar Agarramento</span><span class="action-menu-roll-meta">1PA</span>`;
        breakBtn.disabled = pa < 1;
        breakBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          spendPlayerActionPoint(map, 1);
          openGrappleContestModal(gOppTok, token, "break");
        });
        actionMenuEl.appendChild(breakBtn);
      } else {
        const pushBtn = document.createElement("button");
        pushBtn.type = "button";
        pushBtn.className = "action-menu-btn is-tactical is-roll";
        const pn = document.createElement("span");
        pn.className = "action-menu-roll-name";
        pn.textContent = "💨 Empurrar";
        const pm = document.createElement("span");
        pm.className = "action-menu-roll-meta";
        pm.textContent = `${pushFormula} · 1t`;
        pushBtn.append(pn, pm);
        pushBtn.title = "Não causa dano. Se acertar, empurra 1m para trás por ponto de Força acima do alvo (mín. 1m).";
        pushBtn.disabled = pa < 1 || noDc;
        pushBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          const pushRoll = {
            title: "Empurrar",
            combatSkillKey: "desarmado",
            formula: pushFormula,
            db: 0,
            dmgWeapon: 0,
            dmgTal: 0,
            dmgMod: 0,
            useNaturalDmg: false,
            isPushManeuver: true,
            range: 1,
            rangeType: "circle",
            vfx: "",
            vfxDur: 0,
            costPm: 0,
            costPe: 0,
            costDc: 1,
            costPa: 1
          };
          const effPushR = getEffectiveRollRange(token, 1, "circle");
      pendingTargetRoll = { tokenId: token.id, roll: pushRoll, range: effPushR, rangeType: "circle" };
          activeRollsTokenId = token.id;
          setRangePreview(token, 1, "circle");
          rangeClearBtn.textContent = "Alvo: Empurrar (1m · sem dano) — clique no alvo · ×";
        });
        actionMenuEl.appendChild(pushBtn);

        const grabBtn = document.createElement("button");
        grabBtn.type = "button";
        grabBtn.className = "action-menu-btn is-attack is-roll";
        grabBtn.innerHTML = `<span class="action-menu-roll-name">🤼 Agarrar</span><span class="action-menu-roll-meta">${pushFormula} · 1t</span>`;
        grabBtn.title = "Ataque desarmado sem dano. Se acertar, disputa Teste Resistido (Desarmado + Força ± 3/Tamanho).";
        grabBtn.disabled = pa < 1 || noDc;
        grabBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          const grabRoll = {
            title: "Agarrar",
            combatSkillKey: "desarmado",
            formula: pushFormula,
            db: 0,
            dmgWeapon: 0,
            dmgTal: 0,
            dmgMod: 0,
            useNaturalDmg: false,
            isGrappleAttempt: true,
            range: 1,
            rangeType: "circle",
            vfx: "",
            vfxDur: 0,
            costPm: 0,
            costPe: 0,
            costDc: 1,
            costPa: 1
          };
          const effGrabR = getEffectiveRollRange(token, 1, "circle");
      pendingTargetRoll = { tokenId: token.id, roll: grabRoll, range: effGrabR, rangeType: "circle" };
          activeRollsTokenId = token.id;
          setRangePreview(token, 1, "circle");
          rangeClearBtn.textContent = "Alvo: Agarrar (1m · sem dano) — clique no alvo · ×";
        });
        actionMenuEl.appendChild(grabBtn);

        const movAtkBtn = document.createElement("button");
        movAtkBtn.type = "button";
        movAtkBtn.className = "action-menu-btn is-attack is-roll";
        const maBaseMov = typeof getMyMov === "function" ? Math.max(1, Number(getMyMov()) || 4) : 4;
        const maMaxDist = Math.max(2, Math.round(playerMoveCombo ? maBaseMov * 1.5 : maBaseMov));
        movAtkBtn.innerHTML = `<span class="action-menu-roll-name">⚡ Ataque em Movimento</span><span class="action-menu-roll-meta">${maMaxDist}m${playerMoveCombo ? " (1.5×)" : ""} · 1PA</span>`;
        movAtkBtn.title = "Dispara em linha reta através de um alvo: +½ dist. reta no Dano e −½ dist. reta no Acerto. Se acertar, trespassa até o destino!";
        const MOV_ATK_VALID_SKILLS = new Set(["arquearia", "desarmado", "armas_brancas"]);
        const savedMaCheck = getRollsArray(token);
        const hasValidMaRoll = savedMaCheck.some((rr) => rr && MOV_ATK_VALID_SKILLS.has(String(rr.combatSkillKey || "").trim()));
        movAtkBtn.disabled = pa < 1 || noDc || Boolean(gState && gState.role === "defender") || !hasValidMaRoll || !movingAttackReady;
        if (!hasValidMaRoll) {
          movAtkBtn.title = "Inválido: a ficha precisa de um roll com Desarmado, Armas Brancas ou Arquearia.";
        } else if (!movingAttackReady) {
          movAtkBtn.title = "Bloqueado: mova-se primeiro (1 PA de Move) para liberar o Ataque em Movimento.";
        }
        movAtkBtn.addEventListener("click", (e2) => {
          e2.stopPropagation();
          closeActionMenu();
          clearPlayerMoveMode();
          clearRangePreview();
          pendingMovingAttack = {
            tokenId: token.id,
            mapId: map.id,
            maxDist: maMaxDist,
            evalRes: null
          };
          activeRollsTokenId = token.id;
          rangeClearBtn.textContent = `Ataque em Movimento (${maMaxDist}m) — aponte em linha reta passando por um alvo · ×`;
          rangeClearBtn.hidden = false;
          scheduleRender();
        });
        actionMenuEl.appendChild(movAtkBtn);
      }

      const reeqNpcBars = token.kind === "npc" ? getNpcBars(token) : null;
      const reeqDcMax = token.kind === "npc"
        ? (reeqNpcBars ? reeqNpcBars.dcMax : 0)
        : myDc.max;
      const reeqDcCur = token.kind === "npc"
        ? (reeqNpcBars ? reeqNpcBars.dcCur : 0)
        : myDc.cur;
      const reeqFull = reeqDcMax > 0 && reeqDcCur >= reeqDcMax;
      const grabberDes = (gState && gState.role === "defender" && gOppTok)
        ? getGrappleStatsPure(gOppTok.sheetId && typeof getShOut === "function" ? getShOut(gOppTok.sheetId) : null).des
        : 0;
      const reeqGain = (gState && gState.role === "defender")
        ? computeGrappleReequilibratePure(reeqDcMax, grabberDes)
        : Math.ceil(reeqDcMax / 2);
      const reeqBtn = document.createElement("button");
      reeqBtn.type = "button";
      reeqBtn.className = "action-menu-btn is-move is-roll";
      const rn = document.createElement("span");
      rn.className = "action-menu-roll-name";
      rn.textContent = "⚖ Reequilibrar";
      const rm = document.createElement("span");
      rm.className = "action-menu-roll-meta";
      rm.textContent = reeqDcMax > 0 ? `+${reeqGain} DC · 1PA` : "1PA";
      reeqBtn.append(rn, rm);
      reeqBtn.title = reeqFull
        ? "DC já está no máximo."
        : "Gasta 1 PA sem se mover para recuperar metade do DC máximo (reduzido se estiver agarrado).";
      reeqBtn.disabled = pa < 1 || reeqFull;
      reeqBtn.addEventListener("click", (e2) => {
        e2.stopPropagation();
        closeActionMenu();
        spendPlayerActionPoint(map, 1);
        const { onCombatLog } = getContext();
        const tokRef = tokens[token.id];
        if (tokRef) {
          const rec = recoverTokenDc(token.id, tokRef, reeqGain);
          if (typeof onCombatLog === "function") {
            const detail = rec.dcMax > 0 ? `+${rec.gained} DC (${rec.nextDc}/${rec.dcMax})` : "DC";
            onCombatLog(`⚖ ${tokRef.name || "Token"} usou Reequilibrar (-1 PA) e recuperou ${detail}${gState?.role === "defender" ? " [Agarrado]" : ""}!`);
          }
        }
        scheduleRender();
      });
      actionMenuEl.appendChild(reeqBtn);
    });

    actionMenuEl.append(moveBtn, tacticalBtn, rollBtn, outrosBtn, endBtn);
    actionMenuEl.hidden = false;

    const rect = actionMenuEl.getBoundingClientRect();
    const sideOffset = 76;
    const fitsLeft = clientX - sideOffset - rect.width >= 8;
    const rawX = fitsLeft ? clientX - sideOffset - rect.width : clientX + sideOffset;
    const x = Math.max(8, Math.min(rawX, window.innerWidth - rect.width - 8));
    const y = Math.max(8, Math.min(clientY - rect.height / 2, window.innerHeight - rect.height - 8));
    actionMenuEl.style.left = `${x}px`;
    actionMenuEl.style.top = `${y}px`;
  }

  function closeContextMenu() {
    ctxMenu.hidden = true;
  }

  function toggleTokenStatus(token, statusId) {
    const current = Array.isArray(token.statuses) ? [...token.statuses] : [];
    const durs = token.statusDurations && typeof token.statusDurations === "object" ? { ...token.statusDurations } : {};
    const idx = current.indexOf(statusId);
    if (idx >= 0) {
      current.splice(idx, 1);
      delete durs[statusId];
    } else {
      current.push(statusId);
    }
    token.statuses = current;
    token.statusDurations = durs;
    if (tokens[token.id]) {
      tokens[token.id].statuses = current;
      tokens[token.id].statusDurations = durs;
    }
    saveTokenPatch(token.id, { statuses: current, statusDurations: durs });
    render();
  }

  function setTokenStatusDuration(token, statusId, nextRounds) {
    const durs = token.statusDurations && typeof token.statusDurations === "object" ? { ...token.statusDurations } : {};
    const n = Math.max(0, Math.min(99, Math.round(Number(nextRounds) || 0)));
    if (n > 0) durs[statusId] = n;
    else delete durs[statusId];
    token.statusDurations = durs;
    if (tokens[token.id]) tokens[token.id].statusDurations = durs;
    saveTokenPatch(token.id, { statusDurations: durs });
    render();
  }

  function decrementTokenStatusDurations(tokenId) {
    const tok = tokens[tokenId];
    if (!tok || !tok.statusDurations || typeof tok.statusDurations !== "object") return;
    const currentStatuses = Array.isArray(tok.statuses) ? [...tok.statuses] : [];
    const nextDurs = { ...tok.statusDurations };
    let changed = false;
    for (const [statusId, val] of Object.entries(nextDurs)) {
      const n = Math.round(Number(val));
      if (!Number.isFinite(n) || n <= 0) continue;
      changed = true;
      if (n - 1 <= 0) {
        delete nextDurs[statusId];
        const idx = currentStatuses.indexOf(statusId);
        if (idx >= 0) currentStatuses.splice(idx, 1);
      } else {
        nextDurs[statusId] = n - 1;
      }
    }
    if (changed) {
      tok.statuses = currentStatuses;
      tok.statusDurations = nextDurs;
      saveTokenPatch(tokenId, { statuses: currentStatuses, statusDurations: nextDurs });
      render();
    }
  }

  function getZoneTilesObj(map) {
    if (!map) return {};
    if (isPaintingZoneTiles && draftZoneTiles) return draftZoneTiles;
    return map.zoneTiles && typeof map.zoneTiles === "object" ? map.zoneTiles : {};
  }

  function commitZoneTiles(mapId, nextObj) {
    const clean = {};
    for (const [k, v] of Object.entries(nextObj || {})) {
      if (v) clean[k] = ZONE_PRESETS[v] ? v : "area";
    }
    const { db } = getContext();
    if (db) {
      set(ref(db, getBoardPath(`maps/${mapId}/zoneTiles`)), Object.keys(clean).length ? clean : null).catch(() => {});
    } else if (maps[mapId]) {
      maps[mapId].zoneTiles = clean;
      syncAoeControls();
      scheduleRender();
    }
  }

  function syncModeBanner() {
    if (!modeBannerEl) return;
    if (isCameraMode) {
      const deg = Math.round(((camYaw * 180) / Math.PI) % 360 + 360) % 360;
      modeBannerEl.textContent = `🎥 MODO CÂMERA — ${deg}° · incl. ${camTilt.toFixed(2)} · Esq.: mover · Dir.: rotacionar`;
      modeBannerEl.hidden = false;
    } else if (isTerrainMode) {
      const modeLbl = terrainEditMode === "paint"
        ? (tilesetLayerMode === "prop" ? "PINTAR OBJETO" : "PINTAR CHÃO")
        : `ALTURAS (${terrainHeight >= 0 ? `+${terrainHeight}` : terrainHeight}m)`;
      modeBannerEl.textContent = `▦ ${modeLbl} — Esq.: pintar/remover · Dir.: girar câmera · Ctrl+Z: desfazer`;
      modeBannerEl.hidden = false;
    } else if (isEditingTiles) {
      modeBannerEl.textContent = "✎ EDITANDO TILES — Clique ou arraste para remover/restaurar";
      modeBannerEl.hidden = false;
    } else if (isFogPaintMode) {
      modeBannerEl.textContent = "☁ PINTANDO NÉVOA — Botão esq.: cobrir · dir.: revelar";
      modeBannerEl.hidden = false;
    } else if (isLosWallMode) {
      modeBannerEl.textContent = "╱ PAREDES LoS — Esq.: arrastar linha · dir.: apagar linha";
      modeBannerEl.hidden = false;
    } else if (isAoeMode && isAoePinMode) {
      const label = (ZONE_PRESETS[aoePreset] || ZONE_PRESETS.area).label;
      modeBannerEl.textContent = `◉ AoE FIXAR (${label}) — Botão esq.: pintar · dir.: apagar`;
      modeBannerEl.hidden = false;
    } else if (isAoeMode) {
      modeBannerEl.textContent = "◉ MODO AoE — Arraste no mapa para prever a área";
      modeBannerEl.hidden = false;
    } else {
      modeBannerEl.hidden = true;
    }
  }

  function syncCameraButton() {
    if (!cameraBtn) return;
    const map = getActiveMap();
    const canCam = isIsoMode(map);
    cameraBtn.hidden = !canCam;
    if (!canCam && isCameraMode) {
      isCameraMode = false;
      isOrbiting = false;
    }
    cameraBtn.classList.toggle("is-active", isCameraMode && canCam);
  }

  function syncTerrainControls() {
    const { isGm } = getContext();
    const map = getActiveMap();
    const canTileset = isGm && isSquareGrid(map);
    if (!canTileset) terrainEditMode = "height";
    if (terrainBtn) {
      terrainBtn.hidden = !isGm || !map;
      terrainBtn.classList.toggle("is-active", isTerrainMode && isGm && Boolean(map));
    }
    if (trapsBtn) {
      trapsBtn.hidden = !isGm || !map;
      trapsBtn.classList.toggle("is-active", isTrapsMode && isGm && Boolean(map));
    }
    if (trapsPanelEl) {
      trapsPanelEl.hidden = !isTrapsMode || !isGm || !map;
      if (!trapsPanelEl.hidden) renderTrapList();
    }
    if (terrainBarEl) terrainBarEl.hidden = !isTerrainMode || !isGm || !map;
    if (terrainGenBarEl && (!isTerrainMode || !isGm || !map)) {
      terrainGenBarEl.hidden = true;
    }
    if (terrainModeHeightBtn) {
      terrainModeHeightBtn.classList.toggle("is-active", terrainEditMode === "height");
    }
    if (terrainModePaintBtn) {
      terrainModePaintBtn.hidden = !canTileset;
      terrainModePaintBtn.classList.toggle("is-active", terrainEditMode === "paint" && canTileset);
    }
    if (terrainToolTileBtn) terrainToolTileBtn.classList.toggle("is-active", terrainBrushTool === "tile");
    if (terrainDiffWaterBtn) terrainDiffWaterBtn.classList.toggle("is-active", terrainDiffBrush === "water");
    if (terrainDiffSnowBtn) terrainDiffSnowBtn.classList.toggle("is-active", terrainDiffBrush === "snow");
    if (terrainDiffCrackedBtn) terrainDiffCrackedBtn.classList.toggle("is-active", terrainDiffBrush === "cracked");
    if (terrainToolLineBtn) terrainToolLineBtn.classList.toggle("is-active", terrainBrushTool === "line");
    if (terrainToolRectBtn) terrainToolRectBtn.classList.toggle("is-active", terrainBrushTool === "rect");
    if (terrainToolStairBtn) terrainToolStairBtn.classList.toggle("is-active", terrainBrushTool === "stair" && !terrainEraseMode);
    if (terrainToolEraseBtn) terrainToolEraseBtn.classList.toggle("is-active", terrainEraseMode);
    if (terrainHeightControlsEl) {
      terrainHeightControlsEl.hidden = terrainEditMode !== "height";
      terrainHeightControlsEl.style.display = terrainEditMode === "height" ? "inline-flex" : "none";
    }
    if (terrainTilesetBtn) {
      terrainTilesetBtn.hidden = true;
    }
    if (tilesetPanelEl) {
      tilesetPanelEl.hidden = !(isTerrainMode && canTileset && terrainEditMode === "paint");
    }
    if (tilesetUrlInput && map && document.activeElement !== tilesetUrlInput) {
      tilesetUrlInput.value = map.tilesetUrl || "";
    }
    if (tilesetSizeSelect && map) {
      tilesetSizeSelect.value = String(getTilesetSize(map));
    }
    if (tilesetPanelEl && !tilesetPanelEl.hidden) renderTilesetPicker();
    if (terrainHValEl) terrainHValEl.textContent = formatElevLabel(terrainHeight);
    renderFloorsBar();
  }

  function syncFogControls() {
    const { isGm } = getContext();
    const map = getActiveMap();
    syncCameraButton();
    syncTerrainControls();
    if (!fogBarEl) return;
    fogBarEl.hidden = !isGm || !map;
    if (!isGm || !map) return;
    const enabled = Boolean(map.fogEnabled);
    fogToggleBtn.textContent = enabled ? "Névoa: ON" : "Névoa: OFF";
    fogToggleBtn.classList.toggle("is-active", enabled);
    fogPaintBtn.classList.toggle("is-active", isFogPaintMode);
    losWallBtn.classList.toggle("is-active", isLosWallMode);
    syncModeBanner();
  }

  function syncAoeControls() {
    const { isGm } = getContext();
    const map = getActiveMap();
    const hasZoneTiles = Boolean(map && map.zoneTiles && Object.keys(map.zoneTiles).length > 0);
    const hasLegacyZones = Boolean(map && map.zones && Object.keys(map.zones).length > 0);
    if (aoePresetSelect) aoePresetSelect.hidden = !isGm;
    if (aoePinBtn) {
      aoePinBtn.hidden = !isGm;
      aoePinBtn.classList.toggle("is-active", isAoePinMode && isGm);
    }
    if (aoeClearZonesBtn) aoeClearZonesBtn.hidden = !isGm || (!hasZoneTiles && !hasLegacyZones);
    syncModeBanner();
  }

  async function duplicateToken(sourceToken, targetCell = null) {
    const map = getActiveMap();
    if (!map || !sourceToken) return;
    let freeHex = null;
    if (targetCell) {
      const { cellSet } = getMapCells(map);
      const q = Number(targetCell.q) || 0;
      const r = Number(targetCell.r) || 0;
      if (cellSet.has(`${q},${r}`) && !isCellBlocked(map, q, r) && !isHexOccupied(map.id, q, r)) {
        freeHex = { q, r };
      }
    }
    if (!freeHex) freeHex = findFreeHex(map);
    const kind = ["player", "prop", "info"].includes(sourceToken.kind) ? sourceToken.kind : "npc";
    const payload = {
      mapId: map.id,
      name: String(sourceToken.name || "Token").slice(0, 32),
      kind,
      folder: getTokenFolderId(sourceToken),
      ownerId: sourceToken.ownerId || "",
      color: isValidHexColor(sourceToken.color) ? sourceToken.color : "#b87a4e",
      imageUrl: normalizeUrl(sourceToken.imageUrl) || "",
      note: String(sourceToken.note || "").slice(0, 1000),
      rolls: sourceToken.rolls ? JSON.parse(JSON.stringify(sourceToken.rolls)) : null,
      q: freeHex.q,
      r: freeHex.r,
      onMap: true,
      isClone: true,
      templateId: sourceToken.isClone ? (sourceToken.templateId || sourceToken.id) : sourceToken.id,
      visible: sourceToken.visible !== false,
      elevation: clampElevation(sourceToken.elevation),
      scale: getTokenScale(sourceToken),
      statuses: Array.isArray(sourceToken.statuses) ? [...sourceToken.statuses] : [],
      ...(sourceToken.bars ? { bars: JSON.parse(JSON.stringify(sourceToken.bars)) } : {}),
      ...(sourceToken.sheetId ? { sheetId: sourceToken.sheetId } : {})
    };
    const appendToCombatIfActive = (newTokenId) => {
      if (!newTokenId || (kind !== "player" && kind !== "npc")) return;
      const combat = getActiveCombat(map);
      if (!combat || combat.order.includes(newTokenId)) return;
      const nextOrder = [...combat.order, newTokenId];
      saveCombatState(map.id, {
        active: true,
        round: combat.round,
        turnIndex: combat.turnIndex,
        order: nextOrder,
        skipped: combat.skipped,
        pa: combat.pa
      });
    };

    const { db } = getContext();
    if (db) {
      try {
        const pushedRef = await push(ref(db, getBoardPath("tokens")), {
          ...payload,
          updatedAt: serverTimestamp()
        });
        if (pushedRef && pushedRef.key) {
          tokens[pushedRef.key] = { ...payload, id: pushedRef.key };
          appendToCombatIfActive(pushedRef.key);
        }
      } catch {}
    } else {
      const id = `tok_${Date.now()}`;
      localState.tokens[id] = { ...payload, id, updatedAt: Date.now() };
      tokens = localState.tokens;
      appendToCombatIfActive(id);
      renderTokensList();
      render();
    }
  }

  function openContextMenu(token, clientX, clientY) {
    const { isGm } = getContext();
    const canMove = canMoveToken(token);
    if (!isGm && !canMove) return;

    ctxMenu.textContent = "";
    const title = document.createElement("div");
    title.className = "ctx-title";
    title.textContent = token.name;
    ctxMenu.appendChild(title);

    if (isGm) {
      const visBtn = document.createElement("button");
      visBtn.type = "button";
      visBtn.className = "ctx-item";
      visBtn.textContent = token.visible === false ? "Mostrar para jogadores" : "Ocultar dos jogadores";
      visBtn.addEventListener("click", () => {
        saveTokenPatch(token.id, { visible: token.visible === false });
        closeContextMenu();
      });
      ctxMenu.appendChild(visBtn);
    }

    const statusLabel = document.createElement("div");
    statusLabel.className = "ctx-subtitle";
    statusLabel.textContent = "Estados";
    ctxMenu.appendChild(statusLabel);

    const statusGrid = document.createElement("div");
    statusGrid.className = "ctx-status-grid";
    const activeStatuses = Array.isArray(token.statuses) ? token.statuses : [];
    const durBox = document.createElement("div");
    durBox.className = "ctx-status-durations";

    const renderDurations = () => {
      durBox.textContent = "";
      const list = Array.isArray(token.statuses) ? token.statuses : [];
      const durs = token.statusDurations && typeof token.statusDurations === "object" ? token.statusDurations : {};
      durBox.hidden = list.length === 0;
      for (const statusId of list) {
        const stDef = BOARD_STATUSES.find((s) => s.id === statusId);
        if (!stDef) continue;
        const row = document.createElement("div");
        row.className = "ctx-dur-row";
        const nameEl = document.createElement("span");
        nameEl.textContent = `${stDef.emoji} ${stDef.label}`;
        const ctrls = document.createElement("div");
        ctrls.className = "ctx-dur-controls";
        const minus = document.createElement("button");
        minus.type = "button";
        minus.className = "ctx-dur-btn";
        minus.textContent = "−";
        const valEl = document.createElement("span");
        valEl.className = "ctx-dur-val";
        const curDur = Math.max(0, Math.round(Number(durs[statusId]) || 0));
        valEl.textContent = curDur > 0 ? `${curDur}r` : "∞";
        const plus = document.createElement("button");
        plus.type = "button";
        plus.className = "ctx-dur-btn";
        plus.textContent = "+";
        minus.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const next = Math.max(0, (Math.round(Number((token.statusDurations || {})[statusId]) || 0)) - 1);
          setTokenStatusDuration(token, statusId, next);
          renderDurations();
        });
        plus.addEventListener("click", (ev) => {
          ev.stopPropagation();
          const next = Math.min(99, (Math.round(Number((token.statusDurations || {})[statusId]) || 0)) + 1);
          setTokenStatusDuration(token, statusId, next);
          renderDurations();
        });
        ctrls.append(minus, valEl, plus);
        row.append(nameEl, ctrls);
        durBox.appendChild(row);
      }
    };

    for (const st of BOARD_STATUSES) {
      const sBtn = document.createElement("button");
      sBtn.type = "button";
      sBtn.className = "ctx-status-btn";
      if (activeStatuses.includes(st.id)) sBtn.classList.add("is-active");
      sBtn.textContent = st.emoji;
      sBtn.title = st.label;
      sBtn.addEventListener("click", () => {
        toggleTokenStatus(token, st.id);
        sBtn.classList.toggle("is-active");
        renderDurations();
      });
      statusGrid.appendChild(sBtn);
    }
    ctxMenu.appendChild(statusGrid);
    renderDurations();
    ctxMenu.appendChild(durBox);

    const { authorId: meFloorId } = getContext();
    const curMapForFloors = getActiveMap();
    const canMoveFloor = isGm || Boolean(token.ownerId && token.ownerId === meFloorId);
    if (canMoveFloor && curMapForFloors) {
      const floors = getFloorsForMap(curMapForFloors);
      if (floors.length > 1) {
        const flLabel = document.createElement("div");
        flLabel.className = "ctx-subtitle";
        flLabel.textContent = "Mover p/ Layer";
        ctxMenu.appendChild(flLabel);
        const flRow = document.createElement("div");
        flRow.style.display = "flex";
        flRow.style.flexWrap = "wrap";
        flRow.style.gap = "4px";
        flRow.style.padding = "2px 6px 6px";
        for (const fl of floors) {
          const fb = document.createElement("button");
          fb.type = "button";
          fb.className = `ctx-dur-btn${fl.id === token.mapId ? " is-active" : ""}`;
          fb.style.padding = "2px 6px";
          fb.style.width = "auto";
          fb.textContent = fl.floorLabel;
          fb.addEventListener("click", (ev) => {
            ev.stopPropagation();
            if (fl.id === token.mapId) return;
            token.mapId = fl.id;
            if (tokens[token.id]) tokens[token.id].mapId = fl.id;
            saveTokenPatch(token.id, { mapId: fl.id });
            closeContextMenu();
            switchToMapFloor(fl.id);
          });
          flRow.appendChild(fb);
        }
        ctxMenu.appendChild(flRow);
      }
    }

    if (isGm) {
      const visRowLabel = document.createElement("div");
      visRowLabel.className = "ctx-subtitle";
      visRowLabel.textContent = "Visão (tiles)";
      ctxMenu.appendChild(visRowLabel);

      const visRow = document.createElement("div");
      visRow.className = "ctx-dur-row";
      visRow.style.padding = "2px 6px 6px";
      const visTitle = document.createElement("span");
      visTitle.textContent = "Alcance";
      const visCtrls = document.createElement("div");
      visCtrls.className = "ctx-dur-controls";
      const vMinus = document.createElement("button");
      vMinus.type = "button";
      vMinus.className = "ctx-dur-btn";
      vMinus.textContent = "−";
      const vVal = document.createElement("span");
      vVal.className = "ctx-dur-val";
      const setVLabel = (v) => {
        vVal.textContent = v > 0 ? `${v}t` : "OFF";
      };
      setVLabel(Math.max(0, Math.round(Number(token.vision) || 0)));
      const vPlus = document.createElement("button");
      vPlus.type = "button";
      vPlus.className = "ctx-dur-btn";
      vPlus.textContent = "+";
      const applyVision = (nextV) => {
        const clamped = Math.max(0, Math.min(30, Math.round(nextV)));
        token.vision = clamped;
        if (tokens[token.id]) tokens[token.id].vision = clamped;
        setVLabel(clamped);
        cachedVisSig = "";
        saveTokenPatch(token.id, { vision: clamped });
        scheduleRender();
      };
      vMinus.addEventListener("click", (ev) => {
        ev.stopPropagation();
        applyVision((Number(token.vision) || 0) - 1);
      });
      vPlus.addEventListener("click", (ev) => {
        ev.stopPropagation();
        applyVision((Number(token.vision) || 0) + 1);
      });
      visCtrls.append(vMinus, vVal, vPlus);
      visRow.append(visTitle, visCtrls);
      ctxMenu.appendChild(visRow);
    }

    if (isGm && (token.kind === "npc" || token.kind === "prop")) {
      const barsBtn = document.createElement("button");
      barsBtn.type = "button";
      barsBtn.className = "ctx-item";
      barsBtn.textContent = token.kind === "prop" ? "Barras (PV)" : "Barras (PM/PE/DC)";
      barsBtn.addEventListener("click", () => {
        closeContextMenu();
        openTokenBarsModal(token);
      });
      ctxMenu.appendChild(barsBtn);
    }

    const sizeLabel = document.createElement("div");
    sizeLabel.className = "ctx-subtitle";
    sizeLabel.textContent = "Tamanho (tiles)";
    ctxMenu.appendChild(sizeLabel);

    const sizeRow = document.createElement("div");
    sizeRow.className = "ctx-size-row";
    const curSize = getTokenSizeTiles(token);
    for (const [val, label] of [
      [0.5, "0.5×"],
      [1, "1×1"],
      [2, "2×2"],
      [3, "3×3"],
      [4, "4×4"]
    ]) {
      const szBtn = document.createElement("button");
      szBtn.type = "button";
      szBtn.className = curSize === val ? "ctx-size-btn is-active" : "ctx-size-btn";
      szBtn.textContent = label;
      szBtn.addEventListener("click", () => {
        token.sizeTiles = val;
        if (tokens[token.id]) tokens[token.id].sizeTiles = val;
        for (const el of sizeRow.querySelectorAll(".ctx-size-btn")) el.classList.remove("is-active");
        szBtn.classList.add("is-active");
        render();
        saveTokenPatch(token.id, { sizeTiles: val });
      });
      sizeRow.appendChild(szBtn);
    }
    ctxMenu.appendChild(sizeRow);

    const activeMap = getActiveMap();
    if (isIsoMode(activeMap)) {
      const elevLabel = document.createElement("div");
      elevLabel.className = "ctx-subtitle";
      elevLabel.textContent = "Altura";
      ctxMenu.appendChild(elevLabel);

      const elevBox = document.createElement("div");
      elevBox.className = "ctx-elevation-box";

      const slider = document.createElement("input");
      slider.type = "range";
      slider.min = String(ELEV_MIN);
      slider.max = String(ELEV_MAX);
      slider.step = "1";
      slider.value = String(clampElevation(token.elevation));
      slider.className = "ctx-elevation-slider";
      slider.setAttribute("aria-label", "Altura do token");

      const info = document.createElement("div");
      info.className = "ctx-elevation-info";

      const valEl = document.createElement("div");
      valEl.className = "ctx-elevation-val";
      valEl.textContent = String(clampElevation(token.elevation));

      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "ctx-item";
      resetBtn.textContent = "Zerar (0)";

      const applyElev = (nextVal) => {
        const clamped = clampElevation(nextVal);
        valEl.textContent = String(clamped);
        slider.value = String(clamped);
        token.elevation = clamped;
        if (tokens[token.id]) tokens[token.id].elevation = clamped;
        render();
        saveTokenPatch(token.id, { elevation: clamped });
      };

      slider.addEventListener("input", () => applyElev(slider.value));
      resetBtn.addEventListener("click", () => applyElev(0));

      info.append(valEl, resetBtn);
      elevBox.append(slider, info);
      ctxMenu.appendChild(elevBox);
    }

    if (isGm || canMove) {
      if (token.kind !== "info") {
        const rollItemBtn = document.createElement("button");
        rollItemBtn.type = "button";
        rollItemBtn.className = "ctx-item";
        rollItemBtn.textContent = "Rolagem";
        rollItemBtn.addEventListener("click", () => {
          closeContextMenu();
          openRollsModal(token);
        });
        ctxMenu.appendChild(rollItemBtn);
      }

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "ctx-item";
      editBtn.textContent = "Editar token";
      editBtn.addEventListener("click", () => {
        closeContextMenu();
        openTokenModal(token);
      });
      ctxMenu.appendChild(editBtn);
    }

    if (isGm) {
      const dupBtn = document.createElement("button");
      dupBtn.type = "button";
      dupBtn.className = "ctx-item";
      dupBtn.textContent = "Duplicar no mapa";
      dupBtn.addEventListener("click", () => {
        closeContextMenu();
        duplicateToken(token);
      });

      ctxMenu.appendChild(dupBtn);

      if (token.onMap !== false) {
        const recallBtn = document.createElement("button");
        recallBtn.type = "button";
        recallBtn.className = "ctx-item";
        recallBtn.textContent = "Recolher do mapa";
        recallBtn.addEventListener("click", () => {
          closeContextMenu();
          if (token.isClone) {
            deleteToken(token.id);
          } else {
            saveTokenPatch(token.id, { onMap: false });
          }
        });
        ctxMenu.appendChild(recallBtn);
      }

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "ctx-item ctx-danger";
      delBtn.textContent = token.isClone ? "Remover cópia do mapa" : "Remover token";
      delBtn.addEventListener("click", () => {
        closeContextMenu();
        deleteToken(token.id);
      });

      ctxMenu.appendChild(delBtn);
    }

    ctxMenu.hidden = false;
    const menuRect = ctxMenu.getBoundingClientRect();
    const sideOffset = 76;
    const fitsRight = clientX + sideOffset + menuRect.width <= window.innerWidth - 8;
    const rawX = fitsRight ? clientX + sideOffset : clientX - menuRect.width - sideOffset;
    const x = Math.max(8, Math.min(rawX, window.innerWidth - menuRect.width - 8));
    const y = Math.max(8, Math.min(clientY - menuRect.height / 2, window.innerHeight - menuRect.height - 8));
    ctxMenu.style.left = `${x}px`;
    ctxMenu.style.top = `${y}px`;
  }

  function saveTokenPatch(tokenId, patch) {
    const { db } = getContext();
    if (db) {
      update(ref(db, getBoardPath(`tokens/${tokenId}`)), {
        ...patch,
        updatedAt: serverTimestamp()
      }).catch(() => {});
    } else if (localState.tokens[tokenId]) {
      localState.tokens[tokenId] = { ...localState.tokens[tokenId], ...patch, updatedAt: Date.now() };
      tokens = localState.tokens;
      renderTokensList();
      render();
    }
  }

  function deleteToken(tokenId) {
    const { db } = getContext();
    if (selectedTokenId === tokenId) selectedTokenId = null;
    if (db) {
      remove(ref(db, getBoardPath(`tokens/${tokenId}`))).catch(() => {});
    } else {
      delete localState.tokens[tokenId];
      tokens = localState.tokens;
      renderTokensList();
      render();
    }
  }

  function openMapModal(existingMap = null) {
    mapErrorEl.hidden = true;
    editingMapId = existingMap ? existingMap.id : null;
    mapModalTitle.textContent = existingMap ? "Configurar mapa" : "Novo mapa";
    mapDeleteBtn.hidden = !existingMap;

    mapNameInput.value = existingMap?.name || "";
    mapGridTypeInput.value = existingMap?.gridType === "square" ? "square" : "hex";
    mapOrientInput.value = existingMap?.orientation === "flat-top" ? "flat-top" : "pointy-top";
    mapViewModeInput.value = existingMap?.viewMode === "iso" || existingMap?.viewMode === "iso34" ? existingMap.viewMode : "topdown";
    mapColsInput.value = String(existingMap?.cols || 18);
    mapRowsInput.value = String(existingMap?.rows || 12);
    mapDistInput.value = String(existingMap?.distPerHex || 1);
    mapUnitInput.value = existingMap?.distUnit || "m";
    mapShowGridInput.checked = existingMap?.showGrid !== false;
    const opacity = Number.isFinite(Number(existingMap?.gridOpacity)) ? Number(existingMap.gridOpacity) : 0.35;
    mapGridOpacityInput.value = String(opacity);
    mapGridOpacityVal.textContent = `${Math.round(opacity * 100)}%`;
    mapBgInput.value = existingMap?.bgUrl || "";
    mapBgFlatInput.checked = Boolean(existingMap?.bgFlat);
    mapBgFlipXInput.checked = Boolean(existingMap?.bgFlipX);
    mapBgFlipYInput.checked = Boolean(existingMap?.bgFlipY);

    mapModal.hidden = false;
    mapNameInput.focus();
  }

  function populateOwnerOptions(selectedOwnerId) {
    const { users } = getContext();
    tokenOwnerInput.textContent = "";
    const noneOpt = document.createElement("option");
    noneOpt.value = "";
    noneOpt.textContent = "Somente GM";
    tokenOwnerInput.appendChild(noneOpt);

    for (const u of users || []) {
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = u.name;
      tokenOwnerInput.appendChild(opt);
    }
    tokenOwnerInput.value = selectedOwnerId || "";
  }

  function populateFolderOptions(selectedFolderId) {
    tokenFolderInput.textContent = "";
    const all = getAllFolders();
    const byId = new Map(all.map((f) => [f.id, f]));
    for (const f of all) {
      const opt = document.createElement("option");
      opt.value = f.id;
      opt.textContent = getFolderPathLabel(f, byId);
      tokenFolderInput.appendChild(opt);
    }
    tokenFolderInput.value = selectedFolderId || "npcs";
  }

  function syncTokenFormFields(kind) {
    const { isGm } = getContext();
    const isInfo = kind === "info";
    tokenNoteField.hidden = !isInfo;
    const urlField = tokenUrlInput.closest(".field");
    if (urlField) urlField.hidden = isInfo;
    const colorField = tokenColorInput.closest(".field");
    if (colorField) colorField.hidden = isInfo;
    const ownerField = tokenOwnerInput.closest(".field");
    if (ownerField) ownerField.hidden = !isGm || isInfo;
  }

  function openTokenModal(existingToken = null) {
    const { isGm } = getContext();
    tokenErrorEl.hidden = true;
    editingTokenId = existingToken ? existingToken.id : null;
    tokenModalTitle.textContent = existingToken ? "Editar token" : "Novo token";
    tokenDeleteBtn.hidden = !existingToken || !isGm;

    const visField = tokenVisibleInput.closest("label");
    if (visField) visField.hidden = !isGm;

    tokenNameInput.value = existingToken?.name || "";
    const kind = ["player", "prop", "info"].includes(existingToken?.kind) ? existingToken.kind : (existingToken ? "npc" : "prop");
    for (const opt of tokenKindInput.options) {
      const restricted = !existingToken && (opt.value === "npc" || opt.value === "player");
      opt.hidden = restricted;
      opt.disabled = restricted;
    }
    tokenKindInput.value = kind;
    tokenModalTitle.textContent = existingToken ? "Editar token" : "Novo token (Prop / ! — NPC/PJ via Ficha)";
    tokenNoteInput.value = existingToken?.note || "";
    syncTokenFormFields(kind);
    populateFolderOptions(existingToken ? getTokenFolderId(existingToken) : defaultFolderForKind(kind));
    populateOwnerOptions(existingToken?.ownerId || "");
    tokenColorInput.value = isValidHexColor(existingToken?.color) ? existingToken.color : "#b87a4e";
    tokenUrlInput.value = existingToken?.imageUrl || "";
    tokenVisibleInput.checked = existingToken?.visible !== false;

    tokenModal.hidden = false;
    tokenNameInput.focus();
  }

  function syncFromSnapshot(data) {
    const prevMapId = activeMapId;
    const rawMaps = data?.maps || {};
    // Ignora stubs fantasmas/órfãos sem nome e layers filhas cujo mapa base foi deletado
    const validMaps = {};
    for (const [mid, mval] of Object.entries(rawMaps)) {
      if (mval && typeof mval === "object" && mval.name) {
        validMaps[mid] = mval;
      }
    }
    maps = {};
    const { isGm: gmClean, db: dbClean } = getContext();
    for (const [mid, mval] of Object.entries(validMaps)) {
      if (mval.floorGroupId && mval.floorGroupId !== mid && !validMaps[mval.floorGroupId]) {
        if (gmClean && dbClean) {
          remove(ref(dbClean, getBoardPath(`maps/${mid}`))).catch(() => {});
        }
        continue;
      }
      maps[mid] = mval;
    }
    tokens = data?.tokens || {};
    customFolders = data?.folders || {};
    cachedVisSig = "";
    if (localViewedMapId && maps[localViewedMapId]) {
      activeMapId = localViewedMapId;
    } else if (prevMapId && maps[prevMapId]) {
      activeMapId = prevMapId;
      localViewedMapId = prevMapId;
    } else if (data?.activeMapId && maps[data.activeMapId]) {
      activeMapId = data.activeMapId;
      localViewedMapId = activeMapId;
    } else {
      activeMapId = Object.keys(maps)[0] || null;
      localViewedMapId = activeMapId;
    }

    const curCombat = getActiveCombat(getActiveMap());
    const turnSig = curCombat ? `${activeMapId}|${curCombat.round}|${curCombat.turnIndex}` : "";
    if (turnSig !== lastPaTurnSig) {
      lastPaTurnSig = turnSig;
      playerPaRemaining = curCombat ? curCombat.pa : 3;
      playerPaLocked = false;
      playerMoveCombo = false;
      movingAttackReady = false;
      clearPlayerMoveMode();
      clearRangePreview();
      closeActionMenu();
    } else if (curCombat) {
      playerPaRemaining = curCombat.pa;
      if (playerPaRemaining <= 0) playerPaLocked = true;
    }

    renderMapsList();
    renderTokensList();
    renderCombatPanel(!(isTerrainMode || isEditingTiles || isTrapsMode));
    const curMapVfx = getActiveMap();
    const evVfx = curMapVfx?.lastVfx;
    if (evVfx && evVfx.id && evVfx.id !== lastSeenVfxId) {
      const wasEmpty = !lastSeenVfxId;
      lastSeenVfxId = evVfx.id;
      if (!wasEmpty) {
        if (evVfx.type && Array.isArray(evVfx.targets)) {
          const effTiltV = isIsoMode(curMapVfx) ? getEffectiveCamAngles(curMapVfx).tilt : 1;
          const elevProjV = isIsoMode(curMapVfx) ? Math.sqrt(Math.max(0, 1 - effTiltV * effTiltV)) / Math.sqrt(0.75) : 0;
          const coordWorld = (q, r, e) => {
            const p = cellToPlane(Number(q) || 0, Number(r) || 0, curMapVfx);
            const w = planeToWorld(p.x, p.y, curMapVfx);
            const th = getCellTerrainHeight(curMapVfx, Number(q) || 0, Number(r) || 0);
            const el = isIsoMode(curMapVfx) ? clampElevation(e) + th : 0;
            return { x: w.x, y: w.y - el * ELEV_STEP_PX * elevProjV - (isIsoMode(curMapVfx) ? 14 : 0) };
          };
          const fW = coordWorld(evVfx.fromQ, evVfx.fromR, evVfx.fromE);
          for (const t of evVfx.targets) {
            vfx.spawn(evVfx.type, fW, coordWorld(t.q, t.r, t.e));
          }
        }
        if (Array.isArray(evVfx.shakeIds) && evVfx.shakeIds.length > 0) {
          triggerTokenShake(evVfx.shakeIds);
        }
        scheduleRender();
      }
    }
    syncAoeControls();
    syncFogControls();
    renderFloorsBar();

    if (!rollsModal.hidden && activeRollsTokenId) renderRollsList();
    if (prevMapId !== activeMapId) {
      const prevFloors = prevMapId && maps[prevMapId] ? getFloorsForMap({ id: prevMapId, ...maps[prevMapId] }) : [];
      const sameGroup = prevFloors.some((f) => f.id === activeMapId);
      if (!sameGroup) lastTurnSignature = "";
      loadCamAnglesForMap(getActiveMap());
      setViewingMapPresence(activeMapId);
      centerView();
    } else {
      render();
    }
  }

  function connect() {
    disconnect();
    const { db, isGm } = getContext();
    mapAddBtn.hidden = !isGm;
    tokenAddBtn.hidden = !isGm;
    editTilesBtn.hidden = !isGm;
    if (!db) {
      syncFromSnapshot(localState);
      resizeCanvas();
      return;
    }

    const boardRef = ref(db, getBoardPath());
    unsubscribeBoard = onValue(
      boardRef,
      (snapshot) => {
        syncFromSnapshot(snapshot.val() || {});
      },
      (err) => {
        console.warn("Erro ao ler tabuleiro:", err);
      }
    );
    resizeCanvas();
  }

  function disconnect() {
    if (typeof unsubscribeBoard === "function") {
      unsubscribeBoard();
      unsubscribeBoard = null;
    }
    maps = {};
    tokens = {};
    activeMapId = null;
    localViewedMapId = null;
    selectedTokenId = null;
    hoveredTokenId = null;
    draggingToken = null;
    dragTargetHex = null;
    dragTrail = [];
    isEditingTiles = false;
    isPaintingTiles = false;
    isRulerMode = false;
    isMeasuring = false;
    rulerOrigin = null;
    rulerTarget = null;
    rulerTrail = [];
    isAoeMode = false;
    isDrawingAoe = false;
    aoeOrigin = null;
    aoeTarget = null;
    aoeBtn.classList.remove("is-active");
    aoeBar.hidden = true;
    tilePulses.length = 0;
    lastTurnSignature = "";
    rangePreview = null;
    rangeClearBtn.hidden = true;
    combatPanel.hidden = true;
    combatOpenBtn.hidden = true;
    rulerBtn.classList.remove("is-active");
    draftBlockedCells = null;
    editTilesBtn.classList.remove("is-active");
    closeContextMenu();
  }

  mapGridOpacityInput.addEventListener("input", () => {
    mapGridOpacityVal.textContent = `${Math.round(Number(mapGridOpacityInput.value) * 100)}%`;
  });

  mapAddBtn.addEventListener("click", () => openMapModal(null));
  mapEditBtn.addEventListener("click", () => {
    const map = getActiveMap();
    if (map) openMapModal(map);
  });
  editTilesBtn.addEventListener("click", () => {
    if (!getActiveMap()) return;
    isEditingTiles = !isEditingTiles;
    if (isEditingTiles) {
      isRulerMode = false;
      isAoeMode = false;
      isFogPaintMode = false;
      isLosWallMode = false;
      rulerBtn.classList.remove("is-active");
      aoeBtn.classList.remove("is-active");
      aoeBar.hidden = true;
      syncFogControls();
    }
    editTilesBtn.classList.toggle("is-active", isEditingTiles);
    canvas.style.cursor = isEditingTiles ? "crosshair" : "default";
    syncModeBanner();
    scheduleRender();
  });

  rulerBtn.addEventListener("click", () => {
    isRulerMode = !isRulerMode;
    if (isRulerMode) {
      isEditingTiles = false;
      isAoeMode = false;
      editTilesBtn.classList.remove("is-active");
      aoeBtn.classList.remove("is-active");
      aoeBar.hidden = true;
    }
    isMeasuring = false;
    rulerOrigin = null;
    rulerTarget = null;
    rulerTrail = [];
    rulerBtn.classList.toggle("is-active", isRulerMode);
    canvas.style.cursor = isRulerMode ? "crosshair" : "default";
    scheduleRender();
  });

  aoeBtn.addEventListener("click", () => {
    isAoeMode = !isAoeMode;
    if (isAoeMode) {
      isEditingTiles = false;
      isRulerMode = false;
      isFogPaintMode = false;
      isLosWallMode = false;
      editTilesBtn.classList.remove("is-active");
      rulerBtn.classList.remove("is-active");
      syncFogControls();
    }
    isDrawingAoe = false;
    aoeOrigin = null;
    aoeTarget = null;
    aoeBtn.classList.toggle("is-active", isAoeMode);
    aoeBar.hidden = !isAoeMode;
    canvas.style.cursor = isAoeMode ? "crosshair" : "default";
    syncModeBanner();
    scheduleRender();
  });

  document.querySelectorAll(".board-aoe-shape[data-aoe-shape]").forEach((btn) => {
    btn.addEventListener("click", () => {
      aoeShape = btn.dataset.aoeShape || "circle";
      document.querySelectorAll(".board-aoe-shape[data-aoe-shape]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      scheduleRender();
    });
  });

  if (aoePresetSelect) {
    aoePresetSelect.addEventListener("change", () => {
      aoePreset = aoePresetSelect.value || "area";
      syncModeBanner();
    });
  }

  if (aoePinBtn) {
    aoePinBtn.addEventListener("click", () => {
      isAoePinMode = !isAoePinMode;
      syncAoeControls();
    });
  }

  function populateTrapSkillSelect() {
    if (!trapSkillEl || trapSkillEl.options.length > 0) return;
    for (const grp of SKILL_GROUPS) {
      const og = document.createElement("optgroup");
      og.label = grp.cat;
      for (const sk of grp.items) {
        const o = document.createElement("option");
        o.value = sk.key;
        o.textContent = sk.name;
        if (sk.key === "investigacao") o.selected = true;
        og.appendChild(o);
      }
      trapSkillEl.appendChild(og);
    }
  }

  function refreshTrapRevealLists() {
    const map = getActiveMap();
    if (trapRevealTrapsEl) {
      const prev = new Set([...trapRevealTrapsEl.querySelectorAll("input:checked")].map((i) => i.value));
      trapRevealTrapsEl.textContent = "";
      const trObj = map && map.triggers && typeof map.triggers === "object" ? map.triggers : {};
      const entries = Object.entries(trObj).filter(([, tr]) => tr && tr.cell && tr.type !== "skill_check");
      if (entries.length === 0) {
        const s = document.createElement("span");
        s.className = "btp-empty";
        s.textContent = "Nenhuma outra trap no mapa.";
        trapRevealTrapsEl.appendChild(s);
      } else {
        for (const [tid, tr] of entries) {
          const lbl = document.createElement("label");
          lbl.className = "btp-check-row";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.value = tid;
          cb.checked = prev.has(tid);
          const txt = document.createElement("span");
          txt.textContent = `${tr.type} (${tr.cell.q},${tr.cell.r})${tr.revealed ? "" : " · oculta"}`;
          lbl.append(cb, txt);
          trapRevealTrapsEl.appendChild(lbl);
        }
      }
    }
    if (trapRevealTokensEl) {
      const prev = new Set([...trapRevealTokensEl.querySelectorAll("input:checked")].map((i) => i.value));
      trapRevealTokensEl.textContent = "";
      const tokEntries = map ? Object.entries(tokens).filter(([, t]) => t && (t.mapId || activeMapId) === map.id) : [];
      if (tokEntries.length === 0) {
        const s = document.createElement("span");
        s.className = "btp-empty";
        s.textContent = "Nenhum token neste mapa.";
        trapRevealTokensEl.appendChild(s);
      } else {
        for (const [id, t] of tokEntries) {
          const lbl = document.createElement("label");
          lbl.className = "btp-check-row";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.value = id;
          cb.checked = prev.has(id);
          const txt = document.createElement("span");
          txt.textContent = `${t.name || "Token"}${t.visible === false ? " · oculto" : ""}`;
          lbl.append(cb, txt);
          trapRevealTokensEl.appendChild(lbl);
        }
      }
    }
  }

  function getSkillLabelByKey(key) {
    for (const grp of SKILL_GROUPS) {
      const f = grp.items.find((i) => i.key === key);
      if (f) return f.name;
    }
    return key || "Perícia";
  }

  function syncTrapFormUi() {
    populateTrapSkillSelect();
    const tType = trapTypeEl ? trapTypeEl.value : "arrow_trap";
    const isCheck = tType === "skill_check";
    const noDt = TRAP_NO_DT_TYPES.has(tType);
    if (trapDtWrapEl) trapDtWrapEl.hidden = noDt;
    if (trapValWrapEl) trapValWrapEl.hidden = isCheck;
    if (trapSkillWrapEl) trapSkillWrapEl.hidden = !isCheck;
    if (trapShapeSizeWrapEl) trapShapeSizeWrapEl.hidden = !isCheck || (trapShapeEl?.value !== "circle");
    if (isCheck) refreshTrapRevealLists();
    if (trapRadiusWrapEl) trapRadiusWrapEl.hidden = tType !== "on_hit_fire";
    if (trapDistWrapEl) trapDistWrapEl.hidden = tType !== "push";
    if (trapCancelPlaceBtn) trapCancelPlaceBtn.hidden = !trapPlaceStep;
    if (trapPlaceBtn) trapPlaceBtn.hidden = Boolean(trapPlaceStep);
    if (trapPlaceHintEl) {
      if (trapPlaceStep === "cell") {
        trapPlaceHintEl.hidden = false;
        if (isCheck) {
          const sh = trapShapeEl?.value || "tile";
          trapPlaceHintEl.textContent = sh === "line"
            ? "Passo 1/2: Clique no início da linha de teste."
            : sh === "circle"
              ? "Clique no centro do círculo de teste."
              : "Clique no tile do gatilho de teste.";
        } else if (tType === "on_hit_fire") trapPlaceHintEl.textContent = "Clique no tile da estátua/token que vai disparar Bola de Fogo ao ser atingido.";
        else if (tType === "teleport") trapPlaceHintEl.textContent = "Passo 1/2: Clique no tile do portal de entrada (A).";
        else if (tType === "push") trapPlaceHintEl.textContent = "Passo 1/2: Clique no tile onde o vento atinge (A).";
        else if (tType === "trapdoor") trapPlaceHintEl.textContent = "Clique no tile do alçapão (em L2+ derruba para a layer abaixo).";
        else if (tType === "slide") trapPlaceHintEl.textContent = "Clique no tile para criar gelo escorregadio (visível).";
        else if (tType === "lava") trapPlaceHintEl.textContent = "Clique no tile para criar chão de lava (dano direto, visível).";
        else trapPlaceHintEl.textContent = "Clique no tile gatilho no mapa (onde o token vai pisar).";
      } else if (trapPlaceStep === "origin") {
        trapPlaceHintEl.hidden = false;
        if (isCheck) trapPlaceHintEl.textContent = "Passo 2/2: Clique no fim da linha de teste.";
        else if (tType === "teleport") trapPlaceHintEl.textContent = "Passo 2/2: Clique no tile de destino (B) — pode trocar de layer L1/L2 antes!";
        else if (tType === "push") trapPlaceHintEl.textContent = "Passo 2/2: Clique em um tile na direção para onde o vento empurra.";
        else trapPlaceHintEl.textContent = "Agora clique no tile da parede (origem de onde a flecha voa).";
      } else {
        trapPlaceHintEl.hidden = true;
      }
    }
  }

  function saveMapTriggers(map, nextTriggers) {
    if (!map || !map.id) return;
    map.triggers = nextTriggers;
    if (maps[map.id]) maps[map.id].triggers = nextTriggers;
    const { db } = getContext();
    if (db) {
      const payload = nextTriggers && Object.keys(nextTriggers).length > 0 ? nextTriggers : null;
      set(ref(db, getBoardPath(`maps/${map.id}/triggers`)), payload).catch(() => {});
    }
    renderTrapList();
    scheduleRender();
  }

  function renderTrapList() {
    if (!trapListEl) return;
    trapListEl.textContent = "";
    const map = getActiveMap();
    const trObj = map && map.triggers && typeof map.triggers === "object" ? map.triggers : {};
    const entries = Object.entries(trObj).filter(([, tr]) => tr && tr.cell);
    if (entries.length === 0) {
      const empty = document.createElement("span");
      empty.className = "btp-empty";
      empty.textContent = "Nenhuma trap neste mapa.";
      trapListEl.appendChild(empty);
      return;
    }
    for (const [tid, tr] of entries) {
      const row = document.createElement("div");
      row.className = "btp-item";
      const main = document.createElement("div");
      main.className = "btp-item-main";
      const ttl = document.createElement("span");
      ttl.className = "btp-item-title";
      const { title: tTitle, meta: tMeta } = formatTrapListEntryPure(tr);
      ttl.textContent = tTitle;
      const meta = document.createElement("span");
      meta.className = "btp-item-meta";
      meta.textContent = tMeta;
      main.append(ttl, meta);
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-ghost sheets-mini-btn ctx-danger";
      delBtn.textContent = "×";
      delBtn.title = "Remover trap";
      delBtn.addEventListener("click", () => {
        const next = { ...(map.triggers || {}) };
        delete next[tid];
        saveMapTriggers(map, next);
      });
      row.append(main, delBtn);
      trapListEl.appendChild(row);
    }
  }

  if (trapsBtn) {
    trapsBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      isTrapsMode = !isTrapsMode;
      trapPlaceStep = null;
      pendingTrapCell = null;
      if (isTrapsMode) {
        isTerrainMode = false;
        isEditingTiles = false;
        isRulerMode = false;
        isAoeMode = false;
        isFogPaintMode = false;
        isLosWallMode = false;
        isCameraMode = false;
        editTilesBtn.classList.remove("is-active");
        rulerBtn.classList.remove("is-active");
        aoeBtn.classList.remove("is-active");
        aoeBar.hidden = true;
        clearPlayerMoveMode();
      }
      canvas.style.cursor = "default";
      syncTrapFormUi();
      syncFogControls();
      syncModeBanner();
      scheduleRender();
    });
  }
  if (trapCloseBtn) {
    trapCloseBtn.addEventListener("click", () => {
      isTrapsMode = false;
      trapPlaceStep = null;
      pendingTrapCell = null;
      syncTrapFormUi();
      syncFogControls();
      scheduleRender();
    });
  }
  if (trapTypeEl) trapTypeEl.addEventListener("change", syncTrapFormUi);
  if (trapShapeEl) trapShapeEl.addEventListener("change", syncTrapFormUi);
  if (trapPlaceBtn) {
    trapPlaceBtn.addEventListener("click", () => {
      trapPlaceStep = "cell";
      pendingTrapCell = null;
      canvas.style.cursor = "crosshair";
      syncTrapFormUi();
      scheduleRender();
    });
  }
  if (trapCancelPlaceBtn) {
    trapCancelPlaceBtn.addEventListener("click", () => {
      trapPlaceStep = null;
      pendingTrapCell = null;
      canvas.style.cursor = "default";
      syncTrapFormUi();
      scheduleRender();
    });
  }

  if (terrainBtn) {
    terrainBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      isTerrainMode = !isTerrainMode;
      if (isTerrainMode) {
        isTrapsMode = false;
        trapPlaceStep = null;
        pendingTrapCell = null;
        isEditingTiles = false;
        isRulerMode = false;
        isAoeMode = false;
        isFogPaintMode = false;
        isLosWallMode = false;
        isCameraMode = false;
        editTilesBtn.classList.remove("is-active");
        rulerBtn.classList.remove("is-active");
        aoeBtn.classList.remove("is-active");
        aoeBar.hidden = true;
        clearPlayerMoveMode();
      }
      canvas.style.cursor = isTerrainMode ? "crosshair" : "default";
      syncFogControls();
      syncModeBanner();
      scheduleRender();
    });
  }

  for (const [btn, kind] of [
    [terrainDiffWaterBtn, "water"],
    [terrainDiffSnowBtn, "snow"],
    [terrainDiffCrackedBtn, "cracked"]
  ]) {
    if (!btn) continue;
    btn.addEventListener("click", () => {
      terrainDiffBrush = terrainDiffBrush === kind ? null : kind;
      if (terrainDiffBrush) {
        terrainEraseMode = false;
        stairPlaceCell = null;
      }
      syncTerrainControls();
      scheduleRender();
    });
  }

  document.querySelectorAll(".terrain-swatch[data-terrain]").forEach((btn) => {
    btn.addEventListener("click", () => {
      terrainDiffBrush = null;
      terrainColor = btn.dataset.terrain || "grass";
      useTilesetBrush = false;
      document.querySelectorAll(".terrain-swatch[data-terrain]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
    });
  });

  if (terrainModeHeightBtn) {
    terrainModeHeightBtn.addEventListener("click", () => {
      terrainEditMode = "height";
      syncTerrainControls();
      syncModeBanner();
    });
  }

  if (terrainModePaintBtn) {
    terrainModePaintBtn.addEventListener("click", () => {
      terrainEditMode = "paint";
      syncTerrainControls();
      if (tilesetPanelEl && !tilesetPanelEl.hidden) renderTilesetPicker();
      syncModeBanner();
    });
  }

  for (const [btnEl, toolName] of [
    [terrainToolTileBtn, "tile"],
    [terrainToolLineBtn, "line"],
    [terrainToolRectBtn, "rect"]
  ]) {
    if (btnEl) {
      btnEl.addEventListener("click", () => {
        terrainBrushTool = toolName;
        terrainShapeStart = null;
        terrainShapeEnd = null;
        syncTerrainControls();
        scheduleRender();
      });
    }
  }

  if (terrainToolStairBtn) {
    terrainToolStairBtn.addEventListener("click", () => {
      terrainBrushTool = "stair";
      terrainEraseMode = false;
      stairPlaceCell = null;
      syncTerrainControls();
      scheduleRender();
    });
  }

  if (terrainToolEraseBtn) {
    terrainToolEraseBtn.addEventListener("click", () => {
      terrainEraseMode = !terrainEraseMode;
      syncTerrainControls();
      scheduleRender();
    });
  }

  if (terrainTilesetBtn && tilesetPanelEl) {
    terrainTilesetBtn.addEventListener("click", () => {
      terrainEditMode = terrainEditMode === "paint" ? "height" : "paint";
      syncTerrainControls();
      if (!tilesetPanelEl.hidden) renderTilesetPicker();
    });
  }

  if (tilesetLayerGroundBtn && tilesetLayerPropBtn) {
    const setLayer = (mode) => {
      tilesetLayerMode = mode;
      tilesetLayerGroundBtn.classList.toggle("is-active", mode === "ground");
      tilesetLayerPropBtn.classList.toggle("is-active", mode === "prop");
      syncModeBanner();
    };
    tilesetLayerGroundBtn.addEventListener("click", () => setLayer("ground"));
    tilesetLayerPropBtn.addEventListener("click", () => setLayer("prop"));
  }

  if (tilesetCloseBtn && tilesetPanelEl) {
    tilesetCloseBtn.addEventListener("click", () => {
      terrainEditMode = "height";
      syncTerrainControls();
      syncModeBanner();
    });
  }

    if (tilesetLocalSelect) {
      tilesetLocalSelect.addEventListener("change", () => {
        if (!tilesetLocalSelect.value) return;
        if (tilesetUrlInput) tilesetUrlInput.value = tilesetLocalSelect.value;
        const isA2 = /\/A2\.png$/i.test(tilesetLocalSelect.value);
        useAutotileA2 = isA2;
        if (tilesetAutotileCheck) tilesetAutotileCheck.checked = isA2;
        tilesetLoadBtn.click();
      });
    }

  if (tilesetAutotileCheck) {
    tilesetAutotileCheck.addEventListener("change", () => {
      useAutotileA2 = tilesetAutotileCheck.checked;
      renderTilesetPicker();
      scheduleRender();
    });
  }

  if (tilesetLoadBtn) {
    tilesetLoadBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const prevUrl = map.tilesetUrl || "";
      const prevSize = getTilesetSize(map);
      const url = normalizeTilesetUrl(tilesetUrlInput.value);
      const size = Number(tilesetSizeSelect.value);
      const safeSize = size === 32 || size === 48 ? size : 16;

      // Carimba o tileset anterior em tiles antigos que ainda não tinham `ts` salvo
      let migratedTerrain = null;
      if (prevUrl && prevUrl !== url && map.terrain && typeof map.terrain === "object") {
        let anyMigrated = false;
        const copy = {};
        for (const [k, v] of Object.entries(map.terrain)) {
          if (v && Number.isInteger(Number(v.tx)) && !v.ts) {
            copy[k] = {
              ...v,
              ts: normalizeTilesetUrl(prevUrl),
              tsSz: prevSize,
              ...( /\/A2\.png$/i.test(prevUrl) ? { auto: true } : {} )
            };
            anyMigrated = true;
          } else {
            copy[k] = v;
          }
        }
        if (anyMigrated) {
          migratedTerrain = copy;
          map.terrain = copy;
        }
      }

      maps[map.id].tilesetUrl = url;
      maps[map.id].tilesetSize = safeSize;
      if (migratedTerrain) maps[map.id].terrain = migratedTerrain;
      const { db } = getContext();
      if (db) {
        const patch = { tilesetUrl: url, tilesetSize: safeSize };
        if (migratedTerrain) patch.terrain = migratedTerrain;
        update(ref(db, getBoardPath(`maps/${map.id}`)), patch).catch(() => {});
      }
      renderTilesetPicker();
      scheduleRender();
      if (url) {
        const img = loadImage(url);
        if (!img) {
          setTimeout(() => {
            renderTilesetPicker();
            scheduleRender();
          }, 350);
        } else {
          renderTilesetPicker();
        }
      } else {
        renderTilesetPicker();
      }
    });
  }

  if (tilesetPickerCanvas) {
    tilesetPickerCanvas.addEventListener("click", (ev) => {
      const map = getActiveMap();
      if (!map || !map.tilesetUrl) return;
      const tileSize = getTilesetSize(map);
      const scale = tileSize === 16 ? 2 : 1;
      const step = tileSize * scale;
      const rect = tilesetPickerCanvas.getBoundingClientRect();
      const x = ev.clientX - rect.left;
      const y = ev.clientY - rect.top;
      const rawTx = Math.max(0, Math.floor(x / step));
      const rawTy = Math.max(0, Math.floor(y / step));
      if (isAutotileA2Active(map)) {
        selectedTileX = Math.floor(rawTx / 2) * 2;
        selectedTileY = Math.floor(rawTy / 3) * 3;
      } else {
        selectedTileX = rawTx;
        selectedTileY = rawTy;
      }
      useTilesetBrush = true;
      renderTilesetPicker();
    });
  }

  if (terrainHDecBtn) {
    terrainHDecBtn.addEventListener("click", () => {
      terrainHeight = Math.max(ELEV_MIN, terrainHeight - 1);
      syncTerrainControls();
      syncModeBanner();
    });
  }

  if (terrainHIncBtn) {
    terrainHIncBtn.addEventListener("click", () => {
      terrainHeight = Math.min(ELEV_MAX, terrainHeight + 1);
      syncTerrainControls();
      syncModeBanner();
    });
  }

  if (terrainGenOpenBtn && terrainGenBarEl) {
    terrainGenOpenBtn.addEventListener("click", () => {
      terrainGenBarEl.hidden = !terrainGenBarEl.hidden;
      terrainGenOpenBtn.classList.toggle("is-active", !terrainGenBarEl.hidden);
      if (!terrainGenBarEl.hidden && terrainGenSeedInput && !terrainGenSeedInput.value.trim()) {
        terrainGenSeedInput.value = `mapa-${Math.floor(Math.random() * 9000 + 1000)}`;
      }
    });
  }

  if (terrainGenCloseBtn && terrainGenBarEl) {
    terrainGenCloseBtn.addEventListener("click", () => {
      terrainGenBarEl.hidden = true;
      if (terrainGenOpenBtn) terrainGenOpenBtn.classList.remove("is-active");
    });
  }

  if (terrainGenRandomBtn) {
    terrainGenRandomBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const words = ["bosque", "vale", "serra", "lago", "ruina", "ilha", "pico", "pantano"];
      const seed = `${words[Math.floor(Math.random() * words.length)]}-${Math.floor(Math.random() * 900 + 100)}`;
      if (terrainGenSeedInput) terrainGenSeedInput.value = seed;
      const biome = terrainGenBiomeSelect ? terrainGenBiomeSelect.value : "island";
      generateSeededTerrain(map, seed, biome);
    });
  }

  if (terrainGenApplyBtn) {
    terrainGenApplyBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const seed = (terrainGenSeedInput?.value || "").trim() || `mapa-${Math.floor(Math.random() * 9000 + 1000)}`;
      if (terrainGenSeedInput) terrainGenSeedInput.value = seed;
      const biome = terrainGenBiomeSelect ? terrainGenBiomeSelect.value : "island";
      generateSeededTerrain(map, seed, biome);
    });
  }

  if (terrainClearBtn) {
    terrainClearBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const { db } = getContext();
      if (db) {
        remove(ref(db, getBoardPath(`maps/${map.id}/terrain`))).catch(() => {});
        remove(ref(db, getBoardPath(`maps/${map.id}/terrainLayers`))).catch(() => {});
        remove(ref(db, getBoardPath(`maps/${map.id}/terrainProps`))).catch(() => {});
      } else {
        delete maps[map.id].terrain;
        delete maps[map.id].terrainLayers;
        delete maps[map.id].terrainProps;
        scheduleRender();
      }
    });
  }

  if (preview3dBtn && preview3dOverlayEl) {
    preview3dBtn.addEventListener("click", async () => {
      const map = getActiveMap();
      if (!map) return;
      is3dPreview = !is3dPreview;
      preview3dBtn.classList.toggle("is-active", is3dPreview);
      if (is3dPreview) {
        if (!preview3dCtrl) {
          try {
            const mod = await import("./preview3d.js?v=20261226zr");
            preview3dCtrl = mod.createPreview3D(preview3dOverlayEl);
          } catch (err) {
            is3dPreview = false;
            preview3dBtn.classList.remove("is-active");
            return;
          }
        }
        const { cells } = getMapCells(map);
        preview3dCtrl.open({
          map,
          cells,
          terrain: getTerrainObj(map),
          terrainProps: getTerrainPropsObj(map),
          tokens: getVisibleMapTokens(),
          palette: TERRAIN_PALETTE
        });
      } else if (preview3dCtrl) {
        preview3dCtrl.close();
      }
    });
  }

  if (cameraBtn) {
    cameraBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!isIsoMode(map)) return;
      isCameraMode = !isCameraMode;
      isOrbiting = false;
      if (isCameraMode) {
        loadCamAnglesForMap(map);
        const { cells, orientation } = getMapCells(map);
        const bounds = getMapBounds(cells, orientation, map);
        const proj = getProjectedBounds(bounds, map);
        camX = proj.centerX;
        camY = proj.centerY;
        isEditingTiles = false;
        isRulerMode = false;
        isAoeMode = false;
        isFogPaintMode = false;
        isLosWallMode = false;
        isTerrainMode = false;
        editTilesBtn.classList.remove("is-active");
        rulerBtn.classList.remove("is-active");
        aoeBtn.classList.remove("is-active");
        aoeBar.hidden = true;
        closeContextMenu();
        canvas.style.cursor = "grab";
      } else {
        canvas.style.cursor = "default";
      }
      syncFogControls();
      syncModeBanner();
      scheduleRender();
    });
  }

  if (fogToggleBtn) {
    fogToggleBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const next = !Boolean(map.fogEnabled);
      const { db } = getContext();
      if (db) {
        update(ref(db, getBoardPath(`maps/${map.id}`)), { fogEnabled: next }).catch(() => {});
      } else {
        maps[map.id].fogEnabled = next;
        syncFogControls();
        scheduleRender();
      }
    });
  }

  if (fogPaintBtn) {
    fogPaintBtn.addEventListener("click", () => {
      isFogPaintMode = !isFogPaintMode;
      if (isIsoMode(map) && event.button === 2 && !isFogPaintMode && !isLosWallMode && !(isAoeMode && isAoePinMode)) {
      isOrbiting = true;
      orbitMoved = false;
      orbitStartX = event.clientX;
      orbitStartY = event.clientY;
      orbitStartYaw = camYaw;
      orbitStartTilt = camTilt;
      orbitPivotPlane = worldToPlane(camX, camY, map);
      canvas.setPointerCapture(event.pointerId);
      return;
    }

    if (isCameraMode && isIsoMode(map)) {
      if (event.button === 2) {
        isOrbiting = true;
        orbitMoved = false;
        orbitStartX = event.clientX;
        orbitStartY = event.clientY;
        orbitStartYaw = camYaw;
        orbitStartTilt = camTilt;
        orbitPivotPlane = worldToPlane(camX, camY, map);
        canvas.style.cursor = "grabbing";
        canvas.setPointerCapture(event.pointerId);
      } else if (event.button === 0) {
        isPanning = true;
        panStartX = event.clientX;
        panStartY = event.clientY;
        panOriginX = camX;
        panOriginY = camY;
        canvas.style.cursor = "grabbing";
        canvas.setPointerCapture(event.pointerId);
      }
      return;
    }

    if (isTrapsMode && trapPlaceStep) {
      const { isGm } = getContext();
      if (isGm && event.button === 0) {
        const { cellSet } = getMapCells(map);
        const cell = pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        if (cellSet.has(key)) {
          const tType = trapTypeEl ? trapTypeEl.value : "arrow_trap";
          const dt = Math.max(1, Number(trapDtEl?.value) || 15);
          const value = Math.max(1, Math.min(999, Math.round(Number(trapValEl?.value) || 8)));
          const usesRaw = trapUsesEl ? trapUsesEl.value : "1";
          const uses = usesRaw === "infinite" ? "infinite" : Math.max(1, Number(usesRaw) || 1);
          if (trapPlaceStep === "cell") {
            const isCheckPlace = tType === "skill_check";
            const checkShape = isCheckPlace ? (trapShapeEl?.value || "tile") : "tile";
            if (!isCheckPlace && findAnyTrapAtCell(map, cell.q, cell.r)) {
              if (trapPlaceHintEl) {
                trapPlaceHintEl.hidden = false;
                trapPlaceHintEl.textContent = "Já existe uma trap neste tile! Remova-a antes de colocar outra.";
              }
              return;
            }
            if (tType === "arrow_trap" || tType === "teleport" || tType === "push" || (isCheckPlace && checkShape === "line")) {
              pendingTrapCell = { q: cell.q, r: cell.r, mapId: map.id };
              trapPlaceStep = "origin";
              syncTrapFormUi();
              scheduleRender();
              return;
            }
            const tid = `trp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            const next = { ...(map.triggers || {}) };
            if (isCheckPlace) {
              const { cells: mapCells } = getMapCells(map);
              const rad = Math.max(1, Math.min(10, Math.round(Number(trapShapeSizeEl?.value) || 2)));
              const checkCells = checkShape === "circle"
                ? mapCells.filter((c) => cellDistance({ q: cell.q, r: cell.r }, c, map) <= rad).map((c) => ({ q: c.q, r: c.r }))
                : [{ q: cell.q, r: cell.r }];
              const revealTrapIds = trapRevealTrapsEl ? [...trapRevealTrapsEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              const revealTokenIds = trapRevealTokensEl ? [...trapRevealTokensEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "skill_check",
                name: String(trapNameEl?.value || "Teste Secreto").trim().slice(0, 40),
                skillKey: String(trapSkillEl?.value || "investigacao"),
                cell: { q: cell.q, r: cell.r },
                cells: checkCells,
                revealTrapIds,
                revealTokenIds,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
              saveMapTriggers(map, next);
              trapPlaceStep = null;
              canvas.style.cursor = "default";
              syncTrapFormUi();
              return;
            }
            const isFire = tType === "on_hit_fire";
            const radius = Math.max(1, Math.min(8, Math.round(Number(trapRadiusEl?.value) || 2)));
            const alwaysVis = tType === "lava" || tType === "slide";
            const effUses = (tType === "lava" || tType === "slide") ? "infinite" : uses;
            next[tid] = {
              id: tid,
              scope: "tile",
              triggerOn: isFire ? "on_hit" : "enter",
              type: tType,
              cell: { q: cell.q, r: cell.r },
              ...(isFire ? { radius } : {}),
              dt,
              value,
              uses: effUses,
              usesLeft: effUses === "infinite" ? -1 : effUses,
              revealed: alwaysVis
            };
            saveMapTriggers(map, next);
            trapPlaceStep = null;
            canvas.style.cursor = "default";
            syncTrapFormUi();
            return;
          }
          if (trapPlaceStep === "origin" && pendingTrapCell) {
            const srcMapId = pendingTrapCell.mapId || map.id;
            const srcMap = maps[srcMapId] ? { id: srcMapId, ...maps[srcMapId] } : map;
            const tid = `trp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            const next = { ...(srcMap.triggers || {}) };
            if (tType === "skill_check") {
              const { cellSet: lCellSet } = getMapCells(srcMap);
              const lineCells = getTerrainShapeCells({ q: pendingTrapCell.q, r: pendingTrapCell.r }, { q: cell.q, r: cell.r }, "line", lCellSet, srcMap)
                .map((c) => ({ q: c.q, r: c.r }));
              const revealTrapIds = trapRevealTrapsEl ? [...trapRevealTrapsEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              const revealTokenIds = trapRevealTokensEl ? [...trapRevealTokensEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "skill_check",
                name: String(trapNameEl?.value || "Teste Secreto").trim().slice(0, 40),
                skillKey: String(trapSkillEl?.value || "investigacao"),
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                cells: lineCells.length > 0 ? lineCells : [{ q: pendingTrapCell.q, r: pendingTrapCell.r }, { q: cell.q, r: cell.r }],
                revealTrapIds,
                revealTokenIds,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            } else if (tType === "teleport") {
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "teleport",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                dest: { mapId: map.id, q: cell.q, r: cell.r },
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: true
              };
            } else if (tType === "push") {
              const { dq, dr } = computePushDirectionPure(pendingTrapCell, cell);
              const dist = Math.max(1, Math.min(8, Math.round(Number(trapDistEl?.value) || 2)));
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "push",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                dir: { dq, dr },
                target: { q: cell.q, r: cell.r },
                dist,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            } else {
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "arrow_trap",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                origin: { q: cell.q, r: cell.r },
                dt,
                value,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            }
            saveMapTriggers(srcMap, next);
            pendingTrapCell = null;
            trapPlaceStep = null;
            canvas.style.cursor = "default";
            syncTrapFormUi();
            return;
          }
        }
      }
      return;
    }

    if (isTerrainMode) {
      const { isGm } = getContext();
      // Botão direito gira a câmera livremente durante edição de terreno
      if (isGm && event.button === 0) {
        const { cellSet } = getMapCells(map);
        const cell = pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        if (cellSet.has(key)) {
          if (terrainBrushTool === "stair" && !terrainEraseMode) {
            if (!stairPlaceCell) {
              stairPlaceCell = { q: cell.q, r: cell.r };
              stairHoverDir = getStairDirFromMouse(stairPlaceCell, world, map);
              scheduleRender();
            } else {
              pushTerrainUndo(map);
              const nextTerr = { ...(map.terrain || {}) };
              nextTerr[`${stairPlaceCell.q},${stairPlaceCell.r}`] = {
                c: terrainColor,
                h: terrainHeight,
                stair: stairHoverDir
              };
              stairPlaceCell = null;
              commitTerrain(map.id, nextTerr);
              scheduleRender();
            }
            return;
          }
          if (terrainBrushTool !== "tile") {
            isPaintingTerrain = true;
            terrainShapeStart = { q: cell.q, r: cell.r };
            terrainShapeEnd = { q: cell.q, r: cell.r };
            if (terrainEraseMode) {
              terrainPaintAdd = false;
            } else if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && isSquareGrid(map) && map.tilesetUrl) {
              const curProp = (map.terrainProps || {})[key];
              const nextTs = normalizeTilesetUrl(map.tilesetUrl);
              terrainPaintAdd = !(curProp && curProp.ts === nextTs && Number(curProp.tx) === selectedTileX && Number(curProp.ty) === selectedTileY);
            } else {
              const cur = (map.terrain || {})[key];
              if (terrainEditMode === "height") {
                terrainPaintAdd = !(cur && cur.c === terrainColor && Number(cur.h) === terrainHeight);
              } else {
                const nextTs = normalizeTilesetUrl(map.tilesetUrl);
                terrainPaintAdd = !(cur && cur.ts === nextTs && Number(cur.tx) === selectedTileX && Number(cur.ty) === selectedTileY);
              }
            }
            canvas.setPointerCapture(event.pointerId);
            scheduleRender();
            return;
          }
          pushTerrainUndo(map);
          isPaintingTerrain = true;
          terrainDirty = true;
          if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && isSquareGrid(map) && map.tilesetUrl) {
            draftTerrainProps = { ...(map.terrainProps || {}) };
            const curProp = draftTerrainProps[key];
            const nextTs = normalizeTilesetUrl(map.tilesetUrl);
            const isSameProp = curProp && curProp.ts === nextTs && Number(curProp.tx) === selectedTileX && Number(curProp.ty) === selectedTileY;
            terrainPaintAdd = !isSameProp;
            if (terrainPaintAdd) {
              draftTerrainProps[key] = {
                ts: nextTs,
                tsSz: getTilesetSize(map),
                tx: selectedTileX,
                ty: selectedTileY
              };
            } else {
              delete draftTerrainProps[key];
            }
          } else {
            draftTerrain = { ...(map.terrain || {}) };
            const cur = draftTerrain[key];
            if (terrainEditMode === "height") {
              const isSameHeightBlock = cur && cur.c === terrainColor && Number(cur.h) === terrainHeight;
              terrainPaintAdd = !isSameHeightBlock;
            } else {
              const nextTs = normalizeTilesetUrl(map.tilesetUrl);
              const isSameSprite = cur && cur.ts === nextTs && Number(cur.tx) === selectedTileX && Number(cur.ty) === selectedTileY;
              terrainPaintAdd = !isSameSprite;
            }
            const nextVal = terrainEraseMode ? null : applyTerrainBrush(cur, terrainPaintAdd);
            if (nextVal) draftTerrain[key] = nextVal;
            else delete draftTerrain[key];
          }
          canvas.setPointerCapture(event.pointerId);
          scheduleRender();
        }
        return;
      }
    }

    if (isFogPaintMode) {
        isLosWallMode = false;
        isEditingTiles = false;
        isAoeMode = false;
        isRulerMode = false;
        editTilesBtn.classList.remove("is-active");
        aoeBtn.classList.remove("is-active");
        aoeBar.hidden = true;
        rulerBtn.classList.remove("is-active");
      }
      canvas.style.cursor = isFogPaintMode ? "crosshair" : "default";
      syncFogControls();
      scheduleRender();
    });
  }

  if (losWallBtn) {
    losWallBtn.addEventListener("click", () => {
      isLosWallMode = !isLosWallMode;
      if (isLosWallMode) {
        isFogPaintMode = false;
        isEditingTiles = false;
        isAoeMode = false;
        isRulerMode = false;
        editTilesBtn.classList.remove("is-active");
        aoeBtn.classList.remove("is-active");
        aoeBar.hidden = true;
        rulerBtn.classList.remove("is-active");
      }
      canvas.style.cursor = isLosWallMode ? "crosshair" : "default";
      syncFogControls();
      scheduleRender();
    });
  }

  if (fogCoverAllBtn) {
    fogCoverAllBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const { cells } = getMapCells(map);
      const all = {};
      for (const c of cells) all[`${c.q},${c.r}`] = true;
      commitFogTiles(map.id, all);
    });
  }

  if (fogClearBtn) {
    fogClearBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const nextVer = Date.now();
      delete fogExploredAll[map.id];
      saveFogExplored();
      cachedVisSig = "";
      const { db } = getContext();
      if (db) {
        update(ref(db, getBoardPath(`maps/${map.id}`)), { fog: null, fogVersion: nextVer }).catch(() => {});
      } else {
        delete maps[map.id].fog;
        maps[map.id].fogVersion = nextVer;
        scheduleRender();
      }
    });
  }

  if (losClearBtn) {
    losClearBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      cachedVisSig = "";
      const { db } = getContext();
      if (db) {
        remove(ref(db, getBoardPath(`maps/${map.id}/losWalls`))).catch(() => {});
      } else {
        delete maps[map.id].losWalls;
        scheduleRender();
      }
    });
  }

  if (aoeClearZonesBtn) {
    aoeClearZonesBtn.addEventListener("click", () => {
      const map = getActiveMap();
      if (!map) return;
      const { db } = getContext();
      if (db) {
        remove(ref(db, getBoardPath(`maps/${map.id}/zoneTiles`))).catch(() => {});
        remove(ref(db, getBoardPath(`maps/${map.id}/zones`))).catch(() => {});
      } else {
        delete maps[map.id].zoneTiles;
        delete maps[map.id].zones;
        syncAoeControls();
        scheduleRender();
      }
    });
  }

  combatOpenBtn.addEventListener("click", openCombatModal);
  combatCloseBtn.addEventListener("click", () => {
    combatModal.hidden = true;
  });
  combatModal.addEventListener("click", (event) => {
    if (event.target === combatModal) combatModal.hidden = true;
  });

  combatStartBtn.addEventListener("click", () => {
    combatErrorEl.hidden = true;
    const map = getActiveMap();
    if (!map) return;
    const order = combatDraftItems.filter((item) => item.enabled).map((item) => item.id);
    if (order.length === 0) {
      combatErrorEl.textContent = "Selecione pelo menos um token para o combate.";
      combatErrorEl.hidden = false;
      return;
    }
    lastTurnSignature = "";
    combatModal.hidden = true;
    saveCombatState(map.id, {
      active: true,
      round: 1,
      turnIndex: 0,
      order,
      skipped: {}
    });
  });

  combatNextBtn.addEventListener("click", () => stepCombatTurn(1));
  combatPrevBtn.addEventListener("click", () => stepCombatTurn(-1));
  combatEndBtn.addEventListener("click", () => {
    const map = getActiveMap();
    if (!map) return;
    lastTurnSignature = "";
    saveCombatState(map.id, null);
    if (map.activeRollAoes) {
      map.activeRollAoes = null;
      if (maps[map.id]) maps[map.id].activeRollAoes = null;
      const { db } = getContext();
      if (db) remove(ref(db, getBoardPath(`maps/${map.id}/activeRollAoes`))).catch(() => {});
      scheduleRender();
    }
  });
  mapCloseBtn.addEventListener("click", () => {
    mapModal.hidden = true;
    centerView();
  });
  mapModal.addEventListener("click", (event) => {
    if (event.target === mapModal) mapModal.hidden = true;
  });

  mapDeleteBtn.addEventListener("click", async () => {
    if (!editingMapId) return;
    const { db } = getContext();
    const toRemove = editingMapId;
    const targetMap = maps[toRemove] ? { id: toRemove, ...maps[toRemove] } : null;
    const removeIds = new Set([toRemove]);
    if (targetMap && !targetMap.floorGroupId) {
      // Se for mapa base, remove também todas as layers filhas vinculadas a ele
      for (const [mid, m] of Object.entries(maps)) {
        if (m && m.floorGroupId === toRemove) removeIds.add(mid);
      }
    }
    try {
      localStorage.removeItem(`mesarpg_layer_gap_${toRemove}`);
    } catch {
      // ignore
    }
    mapModal.hidden = true;
    if (db) {
      for (const rid of removeIds) {
        delete maps[rid];
        await remove(ref(db, getBoardPath(`maps/${rid}`))).catch(() => {});
      }
      for (const [tid, t] of Object.entries(tokens)) {
        if (t && removeIds.has(t.mapId)) {
          if (t.isClone) {
            remove(ref(db, getBoardPath(`tokens/${tid}`))).catch(() => {});
          } else {
            update(ref(db, getBoardPath(`tokens/${tid}`)), { onMap: false }).catch(() => {});
          }
        }
      }
      if (removeIds.has(activeMapId)) {
        localViewedMapId = null;
        activeMapId = Object.keys(maps)[0] || null;
        update(ref(db, getBoardPath()), { activeMapId: activeMapId || "" }).catch(() => {});
      }
      renderMapsList();
      renderFloorsBar();
      renderTokensList();
      scheduleRender();
    } else {
      for (const rid of removeIds) delete localState.maps[rid];
      for (const [tid, t] of Object.entries(localState.tokens)) {
        if (t && removeIds.has(t.mapId)) {
          if (t.isClone) delete localState.tokens[tid];
          else localState.tokens[tid].onMap = false;
        }
      }
      if (removeIds.has(localState.activeMapId)) localState.activeMapId = null;
      syncFromSnapshot(localState);
    }
  });

  mapForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    mapErrorEl.hidden = true;

    const name = mapNameInput.value.trim().slice(0, 40);
    const gridType = mapGridTypeInput.value === "square" ? "square" : "hex";
    const orientation = mapOrientInput.value === "flat-top" ? "flat-top" : "pointy-top";
    const viewMode = mapViewModeInput.value === "iso" || mapViewModeInput.value === "iso34" ? mapViewModeInput.value : "topdown";
    const cols = Math.max(4, Math.min(60, Math.round(Number(mapColsInput.value) || 18)));
    const rows = Math.max(4, Math.min(60, Math.round(Number(mapRowsInput.value) || 12)));
    const distPerHex = Math.max(0.1, Math.min(10000, Number(mapDistInput.value) || 1));
    const distUnit = mapUnitInput.value.trim().slice(0, 8) || "m";
    const showGrid = mapShowGridInput.checked;
    const gridOpacity = Math.max(0, Math.min(1, Number(mapGridOpacityInput.value)));
    const bgUrl = normalizeUrl(mapBgInput.value);
    const bgFlat = mapBgFlatInput.checked;
    const bgFlipX = mapBgFlipXInput.checked;
    const bgFlipY = mapBgFlipYInput.checked;

    if (!name) {
      mapErrorEl.textContent = "Informe o nome do mapa.";
      mapErrorEl.hidden = false;
      return;
    }
    if (bgUrl === null) {
      mapErrorEl.textContent = "Link de imagem inválido (use http:// ou https://).";
      mapErrorEl.hidden = false;
      return;
    }

    const payload = {
      name,
      gridType,
      orientation,
      viewMode,
      cols,
      rows,
      distPerHex,
      distUnit,
      showGrid,
      gridOpacity,
      bgUrl,
      bgFlat,
      bgFlipX,
      bgFlipY
    };

    const { db } = getContext();
    if (db) {
      try {
        if (editingMapId) {
          await update(ref(db, getBoardPath(`maps/${editingMapId}`)), payload);
        } else {
          const newRef = push(ref(db, getBoardPath("maps")));
          await set(newRef, { ...payload, createdAt: serverTimestamp() });
          await update(ref(db, getBoardPath()), { activeMapId: newRef.key });
        }
      } catch {
        mapErrorEl.textContent = "Não foi possível salvar o mapa. Verifique as regras do Firebase.";
        mapErrorEl.hidden = false;
        return;
      }
    } else {
      const id = editingMapId || `map_${Date.now()}`;
      localState.maps[id] = {
        ...payload,
        createdAt: localState.maps[id]?.createdAt || Date.now()
      };
      localState.activeMapId = id;
      syncFromSnapshot(localState);
    }

    mapModal.hidden = true;
    centerView();
  });

  tokenKindInput.addEventListener("change", () => {
    syncTokenFormFields(tokenKindInput.value);
    if (!editingTokenId) {
      tokenFolderInput.value = defaultFolderForKind(tokenKindInput.value);
    }
  });

  infoCloseBtn.addEventListener("click", () => {
    infoModal.hidden = true;
  });
  infoModal.addEventListener("click", (event) => {
    if (event.target === infoModal) infoModal.hidden = true;
  });

  folderAddBtn.addEventListener("click", () => promptCreateFolder(""));

  tokenAddBtn.addEventListener("click", () => {
    if (!getActiveMap()) return;
    openTokenModal(null);
  });
  tokenCloseBtn.addEventListener("click", () => {
    tokenModal.hidden = true;
  });
  tokenModal.addEventListener("click", (event) => {
    if (event.target === tokenModal) tokenModal.hidden = true;
  });
  tokenDeleteBtn.addEventListener("click", () => {
    if (!editingTokenId) return;
    deleteToken(editingTokenId);
    tokenModal.hidden = true;
  });

  tokenForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    tokenErrorEl.hidden = true;
    const map = getActiveMap();
    if (!map) return;

    const name = tokenNameInput.value.trim().slice(0, 32);
    const kind = ["player", "prop", "info"].includes(tokenKindInput.value) ? tokenKindInput.value : "npc";
    const folder = tokenFolderInput.value || defaultFolderForKind(kind);
    const ownerId = tokenOwnerInput.value || "";
    const color = isValidHexColor(tokenColorInput.value) ? tokenColorInput.value : "#b87a4e";
    const imageUrl = normalizeUrl(tokenUrlInput.value);
    const note = kind === "info" ? tokenNoteInput.value.trim().slice(0, 1000) : "";
    const visible = tokenVisibleInput.checked;

    if (!name) {
      tokenErrorEl.textContent = "Informe o nome do token.";
      tokenErrorEl.hidden = false;
      return;
    }
    if (imageUrl === null) {
      tokenErrorEl.textContent = "Link de imagem inválido (use http:// ou https://).";
      tokenErrorEl.hidden = false;
      return;
    }

    const { db, isGm } = getContext();
    if (db) {
      try {
        if (editingTokenId) {
          const patch = {
            name,
            kind,
            folder,
            color,
            imageUrl,
            note,
            updatedAt: serverTimestamp()
          };
          if (isGm) {
            patch.ownerId = ownerId;
            patch.visible = visible;
          }
          await update(ref(db, getBoardPath(`tokens/${editingTokenId}`)), patch);
        } else {
          const freeHex = findFreeHex(map);
          const newRef = push(ref(db, getBoardPath("tokens")));
          await set(newRef, {
            mapId: map.id,
            name,
            kind,
            folder,
            ownerId,
            color,
            imageUrl,
            note,
            q: freeHex.q,
            r: freeHex.r,
            onMap: false,
            visible,
            statuses: [],
            updatedAt: serverTimestamp()
          });
        }
      } catch {
        tokenErrorEl.textContent = "Não foi possível salvar o token. Verifique as regras do Firebase.";
        tokenErrorEl.hidden = false;
        return;
      }
    } else {
      const id = editingTokenId || `tok_${Date.now()}`;
      const existing = localState.tokens[id];
      const freeHex = existing ? { q: existing.q, r: existing.r } : findFreeHex(map);
      localState.tokens[id] = {
        mapId: map.id,
        name,
        kind,
        folder,
        ownerId: isGm ? ownerId : existing?.ownerId || "",
        color,
        imageUrl,
        note,
        q: freeHex.q,
        r: freeHex.r,
        onMap: existing ? existing.onMap !== false : false,
        visible: isGm ? visible : existing?.visible !== false,
        statuses: existing?.statuses || [],
        updatedAt: Date.now()
      };
      tokens = localState.tokens;
      renderTokensList();
      render();
    }

    tokenModal.hidden = true;
  });

  canvas.addEventListener("pointerdown", (event) => {
    closeContextMenu();
    if (rangePreview && !(pendingTargetRoll && event.button === 0)) clearRangePreview();
    const map = getActiveMap();
    if (!map) return;

    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const world = screenToWorld(sx, sy);
    const { orientation } = getMapCells(map);

    if (isIsoMode(map) && event.button === 2 && !isFogPaintMode && !isLosWallMode && !(isAoeMode && isAoePinMode)) {
      isOrbiting = true;
      orbitMoved = false;
      orbitStartX = event.clientX;
      orbitStartY = event.clientY;
      orbitStartYaw = camYaw;
      orbitStartTilt = camTilt;
      orbitPivotPlane = worldToPlane(camX, camY, map);
      canvas.setPointerCapture(event.pointerId);
      return;
    }

    if (isCameraMode && isIsoMode(map)) {
      if (event.button === 2) {
        isOrbiting = true;
        orbitMoved = false;
        orbitStartX = event.clientX;
        orbitStartY = event.clientY;
        orbitStartYaw = camYaw;
        orbitStartTilt = camTilt;
        orbitPivotPlane = worldToPlane(camX, camY, map);
        canvas.style.cursor = "grabbing";
        canvas.setPointerCapture(event.pointerId);
      } else if (event.button === 0) {
        isPanning = true;
        panStartX = event.clientX;
        panStartY = event.clientY;
        panOriginX = camX;
        panOriginY = camY;
        canvas.style.cursor = "grabbing";
        canvas.setPointerCapture(event.pointerId);
      }
      return;
    }

    if (isTrapsMode && trapPlaceStep) {
      const { isGm } = getContext();
      if (isGm && event.button === 0) {
        const { cellSet } = getMapCells(map);
        const cell = pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        if (cellSet.has(key)) {
          const tType = trapTypeEl ? trapTypeEl.value : "arrow_trap";
          const dt = Math.max(1, Number(trapDtEl?.value) || 15);
          const value = Math.max(1, Math.min(999, Math.round(Number(trapValEl?.value) || 8)));
          const usesRaw = trapUsesEl ? trapUsesEl.value : "1";
          const uses = usesRaw === "infinite" ? "infinite" : Math.max(1, Number(usesRaw) || 1);
          if (trapPlaceStep === "cell") {
            const isCheckPlace = tType === "skill_check";
            const checkShape = isCheckPlace ? (trapShapeEl?.value || "tile") : "tile";
            if (!isCheckPlace && findAnyTrapAtCell(map, cell.q, cell.r)) {
              if (trapPlaceHintEl) {
                trapPlaceHintEl.hidden = false;
                trapPlaceHintEl.textContent = "Já existe uma trap neste tile! Remova-a antes de colocar outra.";
              }
              return;
            }
            if (tType === "arrow_trap" || tType === "teleport" || tType === "push" || (isCheckPlace && checkShape === "line")) {
              pendingTrapCell = { q: cell.q, r: cell.r, mapId: map.id };
              trapPlaceStep = "origin";
              syncTrapFormUi();
              scheduleRender();
              return;
            }
            const tid = `trp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            const next = { ...(map.triggers || {}) };
            if (isCheckPlace) {
              const { cells: mapCells } = getMapCells(map);
              const rad = Math.max(1, Math.min(10, Math.round(Number(trapShapeSizeEl?.value) || 2)));
              const checkCells = checkShape === "circle"
                ? mapCells.filter((c) => cellDistance({ q: cell.q, r: cell.r }, c, map) <= rad).map((c) => ({ q: c.q, r: c.r }))
                : [{ q: cell.q, r: cell.r }];
              const revealTrapIds = trapRevealTrapsEl ? [...trapRevealTrapsEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              const revealTokenIds = trapRevealTokensEl ? [...trapRevealTokensEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "skill_check",
                name: String(trapNameEl?.value || "Teste Secreto").trim().slice(0, 40),
                skillKey: String(trapSkillEl?.value || "investigacao"),
                cell: { q: cell.q, r: cell.r },
                cells: checkCells,
                revealTrapIds,
                revealTokenIds,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
              saveMapTriggers(map, next);
              trapPlaceStep = null;
              canvas.style.cursor = "default";
              syncTrapFormUi();
              return;
            }
            const isFire = tType === "on_hit_fire";
            const radius = Math.max(1, Math.min(8, Math.round(Number(trapRadiusEl?.value) || 2)));
            const alwaysVis = tType === "lava" || tType === "slide";
            const effUses = (tType === "lava" || tType === "slide") ? "infinite" : uses;
            next[tid] = {
              id: tid,
              scope: "tile",
              triggerOn: isFire ? "on_hit" : "enter",
              type: tType,
              cell: { q: cell.q, r: cell.r },
              ...(isFire ? { radius } : {}),
              dt,
              value,
              uses: effUses,
              usesLeft: effUses === "infinite" ? -1 : effUses,
              revealed: alwaysVis
            };
            saveMapTriggers(map, next);
            trapPlaceStep = null;
            canvas.style.cursor = "default";
            syncTrapFormUi();
            return;
          }
          if (trapPlaceStep === "origin" && pendingTrapCell) {
            const srcMapId = pendingTrapCell.mapId || map.id;
            const srcMap = maps[srcMapId] ? { id: srcMapId, ...maps[srcMapId] } : map;
            const tid = `trp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
            const next = { ...(srcMap.triggers || {}) };
            if (tType === "skill_check") {
              const { cellSet: lCellSet } = getMapCells(srcMap);
              const lineCells = getTerrainShapeCells({ q: pendingTrapCell.q, r: pendingTrapCell.r }, { q: cell.q, r: cell.r }, "line", lCellSet, srcMap)
                .map((c) => ({ q: c.q, r: c.r }));
              const revealTrapIds = trapRevealTrapsEl ? [...trapRevealTrapsEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              const revealTokenIds = trapRevealTokensEl ? [...trapRevealTokensEl.querySelectorAll("input:checked")].map((i) => i.value) : [];
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "skill_check",
                name: String(trapNameEl?.value || "Teste Secreto").trim().slice(0, 40),
                skillKey: String(trapSkillEl?.value || "investigacao"),
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                cells: lineCells.length > 0 ? lineCells : [{ q: pendingTrapCell.q, r: pendingTrapCell.r }, { q: cell.q, r: cell.r }],
                revealTrapIds,
                revealTokenIds,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            } else if (tType === "teleport") {
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "teleport",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                dest: { mapId: map.id, q: cell.q, r: cell.r },
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: true
              };
            } else if (tType === "push") {
              const { dq, dr } = computePushDirectionPure(pendingTrapCell, cell);
              const dist = Math.max(1, Math.min(8, Math.round(Number(trapDistEl?.value) || 2)));
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "push",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                dir: { dq, dr },
                target: { q: cell.q, r: cell.r },
                dist,
                dt,
                value: 0,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            } else {
              next[tid] = {
                id: tid,
                scope: "tile",
                triggerOn: "enter",
                type: "arrow_trap",
                cell: { q: pendingTrapCell.q, r: pendingTrapCell.r },
                origin: { q: cell.q, r: cell.r },
                dt,
                value,
                uses,
                usesLeft: uses === "infinite" ? -1 : uses,
                revealed: false
              };
            }
            saveMapTriggers(srcMap, next);
            pendingTrapCell = null;
            trapPlaceStep = null;
            canvas.style.cursor = "default";
            syncTrapFormUi();
            return;
          }
        }
      }
      return;
    }

    if (isTerrainMode) {
      const { isGm } = getContext();
      // Botão direito gira a câmera livremente durante edição de terreno
      if (isGm && event.button === 0) {
        const { cellSet } = getMapCells(map);
        const cell = pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        if (cellSet.has(key)) {
          if (terrainBrushTool === "stair" && !terrainEraseMode) {
            if (!stairPlaceCell) {
              stairPlaceCell = { q: cell.q, r: cell.r };
              stairHoverDir = getStairDirFromMouse(stairPlaceCell, world, map);
              scheduleRender();
            } else {
              pushTerrainUndo(map);
              const nextTerr = { ...(map.terrain || {}) };
              nextTerr[`${stairPlaceCell.q},${stairPlaceCell.r}`] = {
                c: terrainColor,
                h: terrainHeight,
                stair: stairHoverDir
              };
              stairPlaceCell = null;
              commitTerrain(map.id, nextTerr);
              scheduleRender();
            }
            return;
          }
          if (terrainBrushTool !== "tile") {
            isPaintingTerrain = true;
            terrainShapeStart = { q: cell.q, r: cell.r };
            terrainShapeEnd = { q: cell.q, r: cell.r };
            if (terrainEraseMode) {
              terrainPaintAdd = false;
            } else if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && isSquareGrid(map) && map.tilesetUrl) {
              const curProp = (map.terrainProps || {})[key];
              const nextTs = normalizeTilesetUrl(map.tilesetUrl);
              terrainPaintAdd = !(curProp && curProp.ts === nextTs && Number(curProp.tx) === selectedTileX && Number(curProp.ty) === selectedTileY);
            } else {
              const cur = (map.terrain || {})[key];
              if (terrainEditMode === "height") {
                terrainPaintAdd = !(cur && cur.c === terrainColor && Number(cur.h) === terrainHeight);
              } else {
                const nextTs = normalizeTilesetUrl(map.tilesetUrl);
                terrainPaintAdd = !(cur && cur.ts === nextTs && Number(cur.tx) === selectedTileX && Number(cur.ty) === selectedTileY);
              }
            }
            canvas.setPointerCapture(event.pointerId);
            scheduleRender();
            return;
          }
          pushTerrainUndo(map);
          isPaintingTerrain = true;
          terrainDirty = true;
          if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && isSquareGrid(map) && map.tilesetUrl) {
            draftTerrainProps = { ...(map.terrainProps || {}) };
            const curProp = draftTerrainProps[key];
            const nextTs = normalizeTilesetUrl(map.tilesetUrl);
            const isSameProp = curProp && curProp.ts === nextTs && Number(curProp.tx) === selectedTileX && Number(curProp.ty) === selectedTileY;
            terrainPaintAdd = !isSameProp;
            if (terrainPaintAdd) {
              draftTerrainProps[key] = {
                ts: nextTs,
                tsSz: getTilesetSize(map),
                tx: selectedTileX,
                ty: selectedTileY
              };
            } else {
              delete draftTerrainProps[key];
            }
          } else {
            draftTerrain = { ...(map.terrain || {}) };
            const cur = draftTerrain[key];
            if (terrainEditMode === "height") {
              const isSameHeightBlock = cur && cur.c === terrainColor && Number(cur.h) === terrainHeight;
              terrainPaintAdd = !isSameHeightBlock;
            } else {
              const nextTs = normalizeTilesetUrl(map.tilesetUrl);
              const isSameSprite = cur && cur.ts === nextTs && Number(cur.tx) === selectedTileX && Number(cur.ty) === selectedTileY;
              terrainPaintAdd = !isSameSprite;
            }
            const nextVal = terrainEraseMode ? null : applyTerrainBrush(cur, terrainPaintAdd);
            if (nextVal) draftTerrain[key] = nextVal;
            else delete draftTerrain[key];
          }
          canvas.setPointerCapture(event.pointerId);
          scheduleRender();
        }
        return;
      }
    }

    if (isFogPaintMode) {
      const { isGm } = getContext();
      if (isGm && (event.button === 0 || event.button === 2)) {
        const { cellSet } = getMapCells(map);
        const plane = worldToPlane(world.x, world.y, map);
        const cell = planeToCell(plane.x, plane.y, map);
        const key = `${cell.q},${cell.r}`;
        if (cellSet.has(key)) {
          isPaintingFog = true;
          fogPaintActionCover = event.button === 0;
          fogPaintDirty = true;
          draftFogTiles = { ...(map.fog || {}) };
          if (fogPaintActionCover) draftFogTiles[key] = true;
          else delete draftFogTiles[key];
          canvas.setPointerCapture(event.pointerId);
          scheduleRender();
        }
        return;
      }
    }

    if (isLosWallMode) {
      const { isGm } = getContext();
      if (isGm && event.button === 0) {
        const plane = worldToPlane(world.x, world.y, map);
        isDrawingLosWall = true;
        losWallStart = { x: Math.round(plane.x), y: Math.round(plane.y) };
        losWallEnd = { ...losWallStart };
        canvas.setPointerCapture(event.pointerId);
        scheduleRender();
        return;
      }
      if (isGm && event.button === 2) {
        const plane = worldToPlane(world.x, world.y, map);
        const wallsObj = map.losWalls && typeof map.losWalls === "object" ? map.losWalls : {};
        let bestId = null;
        let bestDist = 18;
        for (const [id, w] of Object.entries(wallsObj)) {
          if (!w) continue;
          const d = distPointToSegment(plane.x, plane.y, Number(w.x1), Number(w.y1), Number(w.x2), Number(w.y2));
          if (d < bestDist) {
            bestDist = d;
            bestId = id;
          }
        }
        if (bestId) {
          cachedVisSig = "";
          const { db } = getContext();
          if (db) {
            remove(ref(db, getBoardPath(`maps/${map.id}/losWalls/${bestId}`))).catch(() => {});
          } else {
            delete maps[map.id].losWalls[bestId];
            scheduleRender();
          }
        }
        return;
      }
    }

    if (isAoeMode) {
      const { isGm } = getContext();
      const { cellSet } = getMapCells(map);
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      const key = `${cell.q},${cell.r}`;

      if (isGm && isAoePinMode && (event.button === 0 || event.button === 2)) {
        const cellP = pickCellAtWorld(world.x, world.y, map);
        const keyP = `${cellP.q},${cellP.r}`;
        if (cellSet.has(keyP)) {
          isPaintingZoneTiles = true;
          zonePaintActionAdd = event.button === 0;
          zonePaintDirty = true;
          draftZoneTiles = { ...(map.zoneTiles || {}) };
          if (zonePaintActionAdd) {
            if (draftZoneTiles[keyP] !== aoePreset) draftZoneTiles[keyP] = aoePreset;
          } else {
            delete draftZoneTiles[keyP];
          }
          canvas.setPointerCapture(event.pointerId);
          scheduleRender();
        }
        return;
      }

      if (event.button === 0) {
        const cellA = pickCellAtWorld(world.x, world.y, map);
        if (cellSet.has(`${cellA.q},${cellA.r}`)) {
          isDrawingAoe = true;
          aoeOrigin = cellA;
          aoeTarget = cellA;
          canvas.setPointerCapture(event.pointerId);
          scheduleRender();
        }
      }
      return;
    }

    if (event.button === 0 && isRulerMode) {
      const { cellSet } = getMapCells(map);
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      if (cellSet.has(`${cell.q},${cell.r}`)) {
        isMeasuring = true;
        rulerOrigin = cell;
        rulerTarget = cell;
        rulerTrail = [cell];
        canvas.setPointerCapture(event.pointerId);
        render();
      }
      return;
    }

    if (event.button === 0 && isEditingTiles && getContext().isGm) {
      const { cellSet } = getMapCells(map);
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      const key = `${cell.q},${cell.r}`;
      if (cellSet.has(key)) {
        isPaintingTiles = true;
        paintedKeysDirty = true;
        draftBlockedCells = { ...(map.blockedCells || {}) };
        paintActionBlock = !draftBlockedCells[key];
        if (paintActionBlock) draftBlockedCells[key] = true;
        else delete draftBlockedCells[key];
        addTilePulse(cell.q, cell.r, paintActionBlock);
        const { sfx } = getContext();
        if (sfx) sfx.playTileToggle(paintActionBlock);
        canvas.setPointerCapture(event.pointerId);
        scheduleRender();
      }
      return;
    }

    if (event.button === 1 || event.button === 0) {
      const { isGm } = getContext();
      const combat = getActiveCombat(map);

      if (event.button === 0 && pendingTargetRoll) {
        const casterId = pendingTargetRoll.tokenId;
        const casterTok = tokens[casterId];
        if (casterTok) {
          const { cells: mapCells } = getMapCells(map);
          const origin = { q: Number(casterTok.q) || 0, r: Number(casterTok.r) || 0 };
          const validCells = getRangePreviewCells(origin, pendingTargetRoll.range, pendingTargetRoll.rangeType, rangeHoverCell, mapCells, map);
          const validSet = new Set(validCells.map((c) => `${c.q},${c.r}`));
          const clickedCell = pickCellAtWorld(world.x, world.y, map);
          const targetTok = findTokenAtWorld(world.x, world.y, orientation, map) ||
            getVisibleMapTokens().find((t) => (Number(t.q) || 0) === clickedCell.q && (Number(t.r) || 0) === clickedCell.r) ||
            null;
          const isAreaShape = pendingTargetRoll.rangeType === "line" || pendingTargetRoll.rangeType === "cone" || pendingTargetRoll.rangeType === "wall";

          let hitTargets = [];
          if (isAreaShape) {
            if (targetTok && validSet.has(`${Number(targetTok.q) || 0},${Number(targetTok.r) || 0}`)) {
              hitTargets = getVisibleMapTokens().filter((t) => String(t.id) !== String(casterId) && validSet.has(`${Number(t.q) || 0},${Number(t.r) || 0}`));
            }
          } else if (pendingTargetRoll.rangeType === "self") {
            if (clickedCell.q === origin.q && clickedCell.r === origin.r) {
              hitTargets = [{ id: casterId, ...casterTok }];
            }
          } else if (targetTok && String(targetTok.id) !== String(casterId) && validSet.has(`${Number(targetTok.q) || 0},${Number(targetTok.r) || 0}`)) {
            hitTargets = [targetTok];
          }

          if (hitTargets.length > 0) {
            const r = pendingTargetRoll.roll;
            const frozenHitTargets = hitTargets.slice();
            const frozenValidCells = validCells.slice();
            const frozenCasterTok = { id: casterId, ...casterTok };
            const frozenMap = map;
            const names = frozenHitTargets.map((t) => t.name || "token").join(", ");
            const { isGm: gmNow, getMyDc, onExecuteTokenRoll } = getContext();
            const myDc = typeof getMyDc === "function" ? getMyDc() : { cur: 0, max: 0 };

            if (!gmNow && myDc.max > 0 && myDc.cur <= 0) {
              openRollConfirmModal({
                title: "Sem Dados de Combate",
                summary: `DC atual: 0/${myDc.max}`,
                targetsText: "Mova o token para recuperar metade dos DCs.",
                costsText: "",
                canBoost: false,
                dcCur: 0,
                dcMax: myDc.max,
                onConfirm: () => {}
              });
              pendingTargetRoll = null;
              clearRangePreview();
              return;
            }

            const costParts = formatRollCostsSummary(r);
            const cNpcBars = frozenCasterTok.kind === "npc" ? getNpcBars(frozenCasterTok) : null;
            const { getSheetStatsById: getShStatsModal } = getContext();
            const cShDcMax = frozenCasterTok.sheetId && typeof getShStatsModal === "function"
              ? Math.max(0, Math.round(Number(getShStatsModal(frozenCasterTok.sheetId)?.dcMax) || 0))
              : 0;
            const cDcMax = cNpcBars && cNpcBars.dcMax > 0 ? cNpcBars.dcMax : (cShDcMax > 0 ? cShDcMax : myDc.max);
            const cDcCur = cNpcBars && cNpcBars.dcMax > 0 ? cNpcBars.dcCur : (cShDcMax > 0 ? cShDcMax : myDc.cur);
            const canBoost = cDcMax > 0 ? cDcCur >= 2 : (!gmNow && myDc.cur >= 2);
            // Regra de Precisão para ataques à distância: -1 no Acerto a cada múltiplo de Precisão
            const { getSheetById: getShPre } = getContext();
            const atkShPre = frozenCasterTok.sheetId && typeof getShPre === "function" ? getShPre(frozenCasterTok.sheetId) : null;
            let preVal = Math.max(0, Number(r.pre) || 0);
            if (preVal <= 0 && atkShPre?.equipment?.items) {
              const eqList = Array.isArray(atkShPre.equipment.items) ? atkShPre.equipment.items : Object.values(atkShPre.equipment.items);
              const eqMatch = r.weaponId
                ? eqList.find((it) => it && String(it.id) === String(r.weaponId))
                : eqList.find((it) => it && it.cat === "weapon" && it.name && String(r.title || "").toLowerCase().includes(String(it.name).toLowerCase()));
              if (eqMatch && Number(eqMatch.pre) > 0) preVal = Number(eqMatch.pre);
            }
            const firstTarget = frozenHitTargets[0];
            const distTiles = firstTarget
              ? cellDistance(origin, { q: Number(firstTarget.q) || 0, r: Number(firstTarget.r) || 0 }, frozenMap)
              : 0;
            const distMeters = distTiles * (Number(frozenMap.distPerHex) || 1);
            const prePenalty = calcRangedPrecisionPenalty(distMeters, preVal);
            // Penalidade de Agarrado: -Força do atacante nos Testes de Acerto
            const atkGrapple = frozenCasterTok.grapple;
            const atkGrabberTok = (atkGrapple && atkGrapple.role === "defender" && atkGrapple.partnerId)
              ? tokens[atkGrapple.partnerId]
              : null;
            const grappleHitPen = atkGrabberTok
              ? Math.max(0, getGrappleStatsPure(atkGrabberTok.sheetId && typeof getShPre === "function" ? getShPre(atkGrabberTok.sheetId) : null).forVal)
              : 0;
            const totalHitPen = prePenalty + grappleHitPen;
            const preLabel = prePenalty > 0 ? ` · Pre ${preVal} (${distMeters}m → -${prePenalty})` : (preVal > 0 ? ` · Pre ${preVal} (${distMeters}m)` : "");
            const grapLabel = grappleHitPen > 0 ? ` · Agarrado (-${grappleHitPen})` : "";
            const baseFormulaDisplay = totalHitPen > 0 ? `${r.formula}-${totalHitPen}` : String(r.formula || "");
            openRollConfirmModal({
              title: r.title || "Confirmar ataque",
              summary: `Fórmula: ${baseFormulaDisplay}${preLabel}${grapLabel}`,
              targetsText: `Alvo(s): ${names}`,
              costsText: costParts ? `Custos: ${costParts}` : "",
              canBoost,
              dcCur: cDcCur,
              dcMax: cDcMax,
              showPartPicker: !r.isPushManeuver && !r.isGrappleAttempt,
              defaultPart: "body",
              onConfirm: (wantBoost, targetPart = "body") => {
                const effTargetPart = (!r.isPushManeuver && !r.isGrappleAttempt && BODY_PART_LABELS[targetPart]) ? targetPart : "body";
                const partTag = (!r.isPushManeuver && !r.isGrappleAttempt) ? ` [${BODY_PART_LABELS[effTargetPart]}]` : "";
                let formulaFinal = String(r.formula || "");
                if (totalHitPen > 0) formulaFinal = `${formulaFinal}-${totalHitPen}`;
                let dcCost = Math.max(0, Number(r.costDc) || 0);
                let boostedLabel = `${prePenalty > 0 ? ` [Pre -${prePenalty}]` : ""}${grappleHitPen > 0 ? ` [Agarrado -${grappleHitPen}]` : ""}`;

                const casterHasDcPool = Boolean(cNpcBars && cNpcBars.dcMax > 0) || (!gmNow && myDc.max > 0);
                if (canBoost && wantBoost) {
                  if (/(\d+)d10/i.test(formulaFinal)) {
                    formulaFinal = formulaFinal.replace(/(\d+)d10/i, (_m, n) => `${Number(n) + 1}d10`);
                  } else {
                    formulaFinal = `${formulaFinal}+1d10`;
                  }
                  dcCost = Math.max(1, dcCost) + 1;
                  boostedLabel = " [+1d10]";
                } else if (casterHasDcPool) {
                  dcCost = Math.max(1, dcCost);
                }

                // Fecha alcance imediatamente e aguarda 0.5s antes do efeito, tremor e roll no chat
                pendingTargetRoll = null;
                clearRangePreview();
                activeRollsTokenId = casterId;
                const shakeIds = frozenHitTargets.map((t) => t.id).filter(Boolean);

                window.setTimeout(() => {
                  const { db } = getContext();
                  const mapPatch = {};
                  let vfxTargets = [];

                  if (r.vfx) {
                    const livePtWorld = (q, rr, elev = 0) => {
                      const lm = getActiveMap() || frozenMap;
                      const isI = isIsoMode(lm);
                      const effT = isI ? getEffectiveCamAngles(lm).tilt : 1;
                      const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
                      const p = cellToPlane(Number(q) || 0, Number(rr) || 0, lm);
                      const w = planeToWorld(p.x, p.y, lm);
                      const th = getCellTerrainHeight(lm, Number(q) || 0, Number(rr) || 0);
                      const el = isI ? clampElevation(elev) + th : 0;
                      return { x: w.x, y: w.y - el * ELEV_STEP_PX * eP - (isI ? 14 : 0) };
                    };
                    const fq = frozenCasterTok.q;
                    const fr = frozenCasterTok.r;
                    const fe = frozenCasterTok.elevation;
                    const vfxCells = (() => {
                      const maxVfx = 96;
                      if (frozenValidCells.length <= maxVfx) return frozenValidCells;
                      const out = [];
                      const step = frozenValidCells.length / maxVfx;
                      for (let i = 0; i < maxVfx; i++) {
                        out.push(frozenValidCells[Math.floor(i * step)]);
                      }
                      return out;
                    })();
                    vfxTargets = r.vfx === "shot"
                      ? frozenHitTargets.map((ht) => ({ q: Number(ht.q) || 0, r: Number(ht.r) || 0, e: clampElevation(ht.elevation) }))
                      : vfxCells.map((c) => ({ q: Number(c.q) || 0, r: Number(c.r) || 0, e: 0 }));
                    const hasDefTargets = shakeIds.some((id) => {
                      const tk = tokens[id];
                      if (!tk || String(id) === String(frozenCasterTok.id)) return false;
                      if (tk.kind !== "npc" && tk.kind !== "player") return false;
                      if (tk.kind === "npc") {
                        const nb = getNpcBars(tk);
                        if (nb.dcMax > 0 && nb.dcCur <= 0) return false;
                      }
                      return true;
                    });
                    for (const vt of vfxTargets) {
                      const vq = vt.q; const vr = vt.r; const ve = vt.e;
                      vfx.spawn(r.vfx, livePtWorld(fq, fr, fe), livePtWorld(vq, vr, ve), {
                        freezeAt: hasDefTargets ? 0.48 : null,
                        getFrom: () => livePtWorld(fq, fr, fe),
                        getTo: () => livePtWorld(vq, vr, ve)
                      });
                    }

                    const vfxDur = Math.max(0, Math.min(20, Math.round(Number(r.vfxDur) || 0)));
                    if (vfxDur > 0 && frozenValidCells.length > 0) {
                      const aoeId = `aoe_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
                      const aoeEntry = {
                        id: aoeId,
                        vfx: r.vfx,
                        title: String(r.title || "AoE").slice(0, 32),
                        rounds: vfxDur,
                        cells: frozenValidCells.slice(0, 400).map((c) => ({ q: Number(c.q) || 0, r: Number(c.r) || 0 }))
                      };
                      const nextAoes = { ...(frozenMap.activeRollAoes || {}), [aoeId]: aoeEntry };
                      frozenMap.activeRollAoes = nextAoes;
                      if (maps[frozenMap.id]) maps[frozenMap.id].activeRollAoes = nextAoes;
                      mapPatch.activeRollAoes = nextAoes;
                    }
                  }

                  const immediateShakeIds = shakeIds.filter((id) => id === frozenCasterTok.id || !tokens[id] || (tokens[id].kind !== "npc" && tokens[id].kind !== "player"));
                  if (immediateShakeIds.length > 0) {
                    triggerTokenShake(immediateShakeIds);
                  }
                  scheduleRender();

                  if (db && (r.vfx || immediateShakeIds.length > 0)) {
                    const vfxEvent = {
                      id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                      type: r.vfx || "",
                      fromQ: Number(frozenCasterTok.q) || 0,
                      fromR: Number(frozenCasterTok.r) || 0,
                      fromE: clampElevation(frozenCasterTok.elevation),
                      targets: vfxTargets,
                      shakeIds: immediateShakeIds
                    };
                    lastSeenVfxId = vfxEvent.id;
                    mapPatch.lastVfx = vfxEvent;
                  }

                  if (db && Object.keys(mapPatch).length > 0) {
                    update(ref(db, getBoardPath(`maps/${frozenMap.id}`)), mapPatch).catch(() => {});
                  }

                  // Atualiza DC do token NPC em memória/Firebase ao gastar no Acerto
                  const liveCaster = tokens[casterId];
                  if (liveCaster && liveCaster.kind === "npc") {
                    const cb = getNpcBars(liveCaster);
                    const { getSheetStatsById } = getContext();
                    const shDcMax = liveCaster.sheetId && typeof getSheetStatsById === "function"
                      ? Math.max(0, Math.round(Number(getSheetStatsById(liveCaster.sheetId)?.dcMax) || 0))
                      : 0;
                    const effDcMax = cb.dcMax > 0 ? cb.dcMax : shDcMax;
                    const effDcCur = cb.dcMax > 0 ? cb.dcCur : effDcMax;
                    const spendAmt = Math.max(1, dcCost);
                    if (effDcMax > 0) {
                      const nextDc = Math.max(0, effDcCur - spendAmt);
                      const nextBars = { ...(liveCaster.bars || {}), dcCur: nextDc, dcMax: effDcMax };
                      liveCaster.bars = nextBars;
                      saveTokenPatch(casterId, { bars: nextBars });
                      triggerTokenPopup(casterId, `-${spendAmt} DC`, "#e6b94c", 1400);
                    }
                  }

                  if (typeof onExecuteTokenRoll === "function") {
                    const rollPromise = onExecuteTokenRoll({
                      tokenName: frozenCasterTok.name,
                      title: `${r.title}${boostedLabel}${partTag} → ${names}`,
                      formula: formulaFinal,
                      costPm: Math.max(0, Number(r.costPm) || 0),
                      costPe: Math.max(0, Number(r.costPe) || 0),
                      costDc: dcCost,
                      costPa: r.costPa !== undefined ? Math.max(0, Number(r.costPa) || 0) : 1
                    });
                    // Dispara prompt de Defesa para os alvos atingidos (deduplicado e nunca contra o próprio atacante)
                    const seenDef = new Set();
                    const hitTargetTokens = shakeIds
                      .filter((id) => {
                        if (!id || id === casterId || seenDef.has(id)) return false;
                        seenDef.add(id);
                        return true;
                      })
                      .map((id) => (tokens[id] ? { id, ...tokens[id] } : null))
                      .filter((t) => t && (t.kind === "npc" || t.kind === "player" || t.kind === "prop"));
                    if (hitTargetTokens.length > 0 && rollPromise && typeof rollPromise.then === "function") {
                      rollPromise.then((res) => {
                        if (res && Number.isFinite(Number(res.total))) {
                          const acVal = Number(res.total);
                          const critHit = isRollCritical(res);
                          // Aguarda 0.55s para o efeito congelar no meio do caminho antes do modal de Defesa
                          window.setTimeout(() => {
                            openDefenseQueue(frozenCasterTok, hitTargetTokens, r, acVal, effTargetPart, critHit);
                          }, 550);
                        }
                      }).catch(() => {});
                    }
                  }
                }, 500);
              }
            });
            return;
          }
        }
      }

      if (event.button === 0 && npcBodyHitboxes.length > 0) {
        for (let i = npcBodyHitboxes.length - 1; i >= 0; i--) {
          const hb = npcBodyHitboxes[i];
          if (world.x >= hb.x1 && world.x <= hb.x2 && world.y >= hb.y1 && world.y <= hb.y2) {
            const t = tokens[hb.tokenId];
            if (t) {
              event.stopPropagation();
              event.preventDefault();
              openTokenBodyPopover({ id: hb.tokenId, ...t }, event.clientX, event.clientY);
              return;
            }
          }
        }
      }

      if (event.button === 0 && isGm && npcBarHitboxes.length > 0) {
        for (let i = npcBarHitboxes.length - 1; i >= 0; i--) {
          const hb = npcBarHitboxes[i];
          if (world.x >= hb.x1 && world.x <= hb.x2 && world.y >= hb.y1 && world.y <= hb.y2) {
            const t = tokens[hb.tokenId];
            if (t) {
              openTokenBarsModal({ id: hb.tokenId, ...t });
              return;
            }
          }
        }
      }

      if (event.button === 0 && pathModeTokenId && tokens[pathModeTokenId] && !isEditingTiles && !isRulerMode && !isAoeMode && !isFogPaintMode && !isLosWallMode && !isCameraMode && !isTerrainMode) {
        const pathTokClick = { id: pathModeTokenId, ...tokens[pathModeTokenId] };
        const cell = getTokenSizeTiles(pathTokClick) >= 2 && getTokenSizeTiles(pathTokClick) % 2 === 0 && isSquareGrid(map)
          ? snapPointerToTokenAnchor(world.x, world.y, pathTokClick, map)
          : pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        const { cellSet } = getMapCells(map);

        if ((event.shiftKey || event.ctrlKey) && cellSet.has(key) && !isCellBlocked(map, cell.q, cell.r)) {
          const wpProbe = resolveAutoLayerMove(map, cell.q, cell.r, tokens[pathModeTokenId]);
          if (wpProbe.mapId && wpProbe.mapId !== map.id) {
            // Fixa o caminho desenhado na layer atual como guia visual antes de trocar de layer!
            if (pathPreview.length > 0) {
              pathLayerSegments.push({ mapId: map.id, cells: [...pathPreview] });
            }
            pathWaypoints = [{ q: cell.q, r: cell.r, mapId: wpProbe.mapId }];
            pathPreview = [{ q: cell.q, r: cell.r }];
            pathHoverCell = cell;
            switchToMapFloor(wpProbe.mapId);
          } else {
            const lastWp = pathWaypoints.length > 0 ? pathWaypoints[pathWaypoints.length - 1] : null;
            if (!lastWp || lastWp.q !== cell.q || lastWp.r !== cell.r || lastWp.mapId !== map.id) {
              pathWaypoints.push({ q: cell.q, r: cell.r, mapId: map.id });
            }
            if (pathPreview.length === 0) {
              rebuildPathPreview(cell, map);
            } else {
              const tail = pathPreview[pathPreview.length - 1];
              if (tail.q !== cell.q || tail.r !== cell.r) {
                const seg = findCellPath(tail, cell, cellSet, map);
                if (seg && seg.length > 1) {
                  const merged = [...pathPreview];
                  for (let si = 1; si < seg.length; si++) {
                    merged.push(seg[si]);
                  }
                  pathPreview = merged;
                }
              }
            }
            pathHoverCell = cell;
          }
          scheduleRender();
          return;
        }

        const movingId = pathModeTokenId;
        const movingTok = tokens[movingId];
        if (cellSet.has(key) && !isCellBlocked(map, cell.q, cell.r) && !isHexOccupied(map.id, cell.q, cell.r, movingId)) {
          const tail = pathPreview.length > 0 ? pathPreview[pathPreview.length - 1] : null;
          if (!tail || tail.q !== cell.q || tail.r !== cell.r) {
            rebuildPathPreview(cell, map);
          }
          if (pathPreview.length > 1) {
            const { totalMeters } = computePathDistanceMeters(pathPreview, map);
            const paCost = computePaForMeters(totalMeters, map);
            const enforcePa = Boolean(combat) && movingId === combat.order[combat.turnIndex];
            const availPa = combat ? getMyTurnPa(combat) : 3;
            if (!enforcePa || paCost <= availPa) {
              const walkPath = [...pathPreview];
              const movingTokWithId = { id: movingId, ...movingTok };
              const startAdjEnemies = enforcePa && !playerMoveIsTactical
                ? computeEnemyZocInfo(movingTokWithId, map).adjacentEnemies.filter((e) => String(e.id) !== String(movingId))
                : [];
              const wasTactical = playerMoveIsTactical;
              const paAfterMove = enforcePa ? Math.max(0, availPa - paCost) : null;
              clearPlayerMoveMode();

              const leftEnemies = (enforcePa && !wasTactical)
                ? startAdjEnemies.filter((e) => cellDistance({ q: cell.q, r: cell.r }, { q: Number(e.q) || 0, r: Number(e.r) || 0 }, map) > 1)
                : [];

              if (leftEnemies.length > 0) {
                // Pausa o token no último tile ainda a 1m do inimigo para receber a Oportunidade primeiro
                let pauseIdx = 0;
                for (let i = 0; i < walkPath.length; i++) {
                  const pt = walkPath[i];
                  if (leftEnemies.some((e) => cellDistance(pt, { q: Number(e.q) || 0, r: Number(e.r) || 0 }, map) <= 1)) {
                    pauseIdx = i;
                  } else {
                    break;
                  }
                }
                const pauseCell = walkPath[pauseIdx] || { q: Number(movingTok.q) || 0, r: Number(movingTok.r) || 0 };
                const remainingPath = walkPath.slice(pauseIdx);
                if (pauseIdx > 0) {
                  startTokenWalk(movingId, walkPath.slice(0, pauseIdx + 1));
                  applyTokenMoveWithLayer(movingId, movingTok, map, pauseCell.q, pauseCell.r, paAfterMove);
                }
                spendPlayerActionPoint(map, paCost);
                playerMoveCombo = true;
                movingAttackReady = true;
                recoverTokenDc(movingId, movingTok);
                pendingOppMove = {
                  tokenId: movingId,
                  map,
                  finalQ: cell.q,
                  finalR: cell.r,
                  paAfterMove,
                  remainingPath
                };
                const eNames = leftEnemies.map((e) => e.name || "inimigo").join(", ");
                for (const le of leftEnemies) {
                  triggerTokenPopup(le.id, "Oportunidade!", "#f5b841", 2400);
                }
                const { onCombatLog } = getContext();
                if (typeof onCombatLog === "function") {
                  onCombatLog(`⚡ ${movingTok.name || "Token"} parou a 1m — ${eNames} ganhou Ataque de Oportunidade!`);
                }
                const pausedMover = { id: movingId, ...movingTok, q: pauseCell.q, r: pauseCell.r };
                window.setTimeout(() => openOpportunityQueue(leftEnemies, pausedMover, map), 260);
                render();
                return;
              }

              const zocPassHit = (enforcePa && !wasTactical)
                ? findFirstZocPassThrough(walkPath, movingTokWithId, map)
                : null;
              const trapHit = (Number(movingTok?.elevation) || 0) > 0 ? null : findFirstTrapOnPath(walkPath, map, movingId);
              const climbHit = findFirstClimbOnPath(walkPath, map);

              if (zocPassHit && (!trapHit || zocPassHit.index <= trapHit.index) && (!climbHit || zocPassHit.index <= climbHit.index)) {
                const { index: zIdx, entryCell, enemies: zEnemies } = zocPassHit;
                startTokenWalk(movingId, walkPath.slice(0, zIdx + 1));
                applyTokenMoveWithLayer(movingId, movingTok, map, entryCell.q, entryCell.r, paAfterMove);
                if (enforcePa) spendPlayerActionPoint(map, paCost);
                playerMoveCombo = true;
                pendingZocStopMove = {
                  tokenId: movingId,
                  map,
                  finalQ: cell.q,
                  finalR: cell.r,
                  paAfterMove,
                  remainingPath: walkPath.slice(zIdx),
                  entryCell
                };
                const eNames = zEnemies.map((e) => e.name || "inimigo").join(", ");
                for (const ze of zEnemies) {
                  triggerTokenPopup(ze.id, "Parar? (1 DC)", "#f5b841", 2400);
                }
                const { onCombatLog } = getContext();
                if (typeof onCombatLog === "function") {
                  onCombatLog(`🛑 ${movingTok.name || "Token"} entrou na Zona de Controle de ${eNames} tentando passar direto — escolha se tenta Parar (1 DC)!`);
                }
                const pausedMover = { id: movingId, ...movingTok, q: entryCell.q, r: entryCell.r };
                window.setTimeout(() => openZocStopQueue(zEnemies, pausedMover, map), 260);
                render();
                return;
              }

              if (climbHit && (!trapHit || climbHit.index < trapHit.index)) {
                const { index: cIdx, fromCell } = climbHit;
                if (cIdx > 0) {
                  startTokenWalk(movingId, walkPath.slice(0, cIdx + 1));
                  applyTokenMoveWithLayer(movingId, movingTok, map, fromCell.q, fromCell.r, paAfterMove);
                }
                if (enforcePa) spendPlayerActionPoint(map, paCost);
                pendingClimbMove = {
                  tokenId: movingId,
                  map,
                  remainingPath: walkPath.slice(cIdx + 1),
                  paAfterMove
                };
                window.setTimeout(() => openClimbModal(movingId, climbHit, map), cIdx > 0 ? 280 : 120);
                render();
                return;
              }

              if (trapHit) {
                const { trapId, trap, index: tIdx } = trapHit;
                const tCell = walkPath[tIdx];
                const remPath = walkPath.slice(tIdx);
                startTokenWalk(movingId, walkPath.slice(0, tIdx + 1));
                applyTokenMoveWithLayer(movingId, movingTok, map, tCell.q, tCell.r, paAfterMove);
                if (enforcePa) spendPlayerActionPoint(map, paCost);
                pendingTrapMove = {
                  tokenId: movingId,
                  map,
                  finalQ: cell.q,
                  finalR: cell.r,
                  paAfterMove,
                  remainingPath: remPath
                };
                const pausedTok = { id: movingId, ...movingTok, q: tCell.q, r: tCell.r };
                window.setTimeout(() => executeTrapTrigger(trapId, trap, pausedTok, map), 260);
                render();
                return;
              }

              startTokenWalk(movingId, walkPath);
              applyTokenMoveWithLayer(movingId, movingTok, map, cell.q, cell.r, paAfterMove);
              if (enforcePa) {
                spendPlayerActionPoint(map, paCost);
                if (!wasTactical) {
                  playerMoveCombo = true;
                  movingAttackReady = true;
                  recoverTokenDc(movingId, movingTok);
                } else {
                  triggerTokenPopup(movingId, "Passo Tático", "#4dd4b0", 1400);
                }
              }
              render();
              return;
            }
          }
        }
        clearPlayerMoveMode();
        if (!isGm && combat) return;
      }

      // Se estiver escolhendo linha do Ataque em Movimento
      if (event.button === 0 && pendingMovingAttack && tokens[pendingMovingAttack.tokenId]) {
        const ma = pendingMovingAttack;
        const atkTok = { id: ma.tokenId, ...tokens[ma.tokenId] };
        const cell = (getTokenSizeTiles(atkTok) >= 2 && getTokenSizeTiles(atkTok) % 2 === 0 && isSquareGrid(map))
          ? snapPointerToTokenAnchor(world.x, world.y, atkTok, map)
          : pickCellAtWorld(world.x, world.y, map);
        const ev = evaluateMovingAttackLine(atkTok, cell, ma.maxDist, map);
        if (!ev.valid) {
          triggerTokenPopup(ma.tokenId, ev.reason || "Sem alvo no caminho", "#ff8a8a", 1600);
          return;
        }
        const MOV_ATK_VALID_SKILLS = new Set(["arquearia", "desarmado", "armas_brancas"]);
        const savedMaRolls = getRollsArray(atkTok);
        const baseMaRoll = savedMaRolls.find((rr) => rr && MOV_ATK_VALID_SKILLS.has(String(rr.combatSkillKey || "").trim())) || null;
        if (!baseMaRoll) {
          triggerTokenPopup(ma.tokenId, "Inválido: sem roll de Desarmado/Armas Brancas/Arquearia", "#ff8a8a", 2400);
          pendingMovingAttack = null;
          rangeClearBtn.hidden = true;
          render();
          return;
        }

        pendingMovingAttack = null;
        rangeClearBtn.hidden = true;
        spendPlayerActionPoint(map, 1);
        playerMoveCombo = true;
        movingAttackReady = false; // Bloqueia Ataque em Movimento em sequência até um novo Move

        // Gasta 1 DC do atacante
        if (atkTok.kind === "npc") {
          const cb = getNpcBars(atkTok);
          if (cb.dcMax > 0) {
            const nextBars = { ...(atkTok.bars || {}), dcCur: Math.max(0, cb.dcCur - 1), dcMax: cb.dcMax };
            if (tokens[ma.tokenId]) tokens[ma.tokenId].bars = nextBars;
            saveTokenPatch(ma.tokenId, { bars: nextBars });
            triggerTokenPopup(ma.tokenId, "-1 DC", "#e6b94c", 1200);
          }
        }

        // Move até o tile antes do alvo com trail luminoso!
        if (ev.approachPath.length >= 2) {
          spawnDashTrail(atkTok, ev.approachPath, map, 760);
          startTokenWalk(ma.tokenId, ev.approachPath);
        } else {
          spawnDashTrail(atkTok, [ { q: Number(atkTok.q) || 0, r: Number(atkTok.r) || 0 }, { q: Number(ev.targetTok.q) || 0, r: Number(ev.targetTok.r) || 0 } ], map, 600);
        }
        applyTokenMoveWithLayer(ma.tokenId, tokens[ma.tokenId] || atkTok, map, ev.stopCell.q, ev.stopCell.r, null);

        const bonus = ev.bonus;
        const { onCombatLog: onLogMa, onExecuteTokenRoll: onExecMa, rollExpr: rollExprMa } = getContext();
        const baseFormulaStr = String(baseMaRoll.formula || "2d10").trim() || "2d10";
        const hitFormula = bonus > 0 ? `${baseFormulaStr}-${bonus}` : baseFormulaStr;

        if (typeof onLogMa === "function") {
          onLogMa(`⚡ ${atkTok.name || "Atacante"} iniciou Ataque em Movimento com ${baseMaRoll.title || "Roll"} (${ev.straightDist}m em linha reta → ${hitFormula} | +${bonus} Dano) contra ${ev.targetTok.name || "alvo"}!`);
        }

        const maRoll = {
          ...baseMaRoll,
          title: `Ataque em Movimento (${baseMaRoll.title || "Roll"})`,
          formula: hitFormula,
          dmgMod: (Number(baseMaRoll.dmgMod) || 0) + bonus,
          vfx: baseMaRoll.vfx || "slam",
          costPm: 0,
          costPe: 0,
          costPa: 0,
          costDc: 1
        };

        pendingMovingAttackRun = {
          attackerId: ma.tokenId,
          targetId: ev.targetTok.id,
          map,
          canPassThrough: Boolean(ev.canPassThrough),
          destCell: ev.destCell,
          passPath: ev.passPath,
          bonus
        };

        const stoppedAtk = { ...atkTok, q: ev.stopCell.q, r: ev.stopCell.r };
        window.setTimeout(() => {
          if (typeof onExecMa === "function") {
            const rp = onExecMa({
              tokenName: atkTok.name,
              title: `${maRoll.title} [−${bonus} Acerto / +${bonus} Dano] → ${ev.targetTok.name}`,
              formula: hitFormula,
              costPm: 0,
              costPe: 0,
              costDc: atkTok.kind === "player" ? 1 : 0,
              costPa: 0
            });
            if (rp && typeof rp.then === "function") {
              rp.then((res) => {
                const acVal = Number(res?.total);
                if (Number.isFinite(acVal)) {
                  const critHit = isRollCritical(res);
                  window.setTimeout(() => openDefenseQueue(stoppedAtk, [ev.targetTok], maRoll, acVal, "body", critHit), 520);
                }
              }).catch(() => { pendingMovingAttackRun = null; });
            }
          } else if (typeof rollExprMa === "function") {
            const rrMa = rollExprMa(hitFormula);
            const acVal = Number(rrMa?.total) || 10;
            openDefenseQueue(stoppedAtk, [ev.targetTok], maRoll, acVal, "body", isRollCritical(rrMa));
          }
        }, 420);
        render();
        return;
      }

      // Se estiver escolhendo tile destino de Mover Alvo / Arremessar (Agarramento)
      if (event.button === 0 && pendingGrapplePick) {
        const cell = pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        const gp = pendingGrapplePick;
        if (gp.reachable.has(key) && tokens[gp.defenderId]) {
          pendingGrapplePick = null;
          rangeClearBtn.hidden = true;
          const defRef = tokens[gp.defenderId];
          const atkRef = tokens[gp.attackerId];
          const startPos = { q: Number(defRef.q) || 0, r: Number(defRef.r) || 0 };
          const dist = Math.max(1, cellDistance(startPos, cell, map));
          const { onCombatLog: onLogGp, getSheetStatsById: getShGp } = getContext();
          if (gp.kind === "move") {
            startTokenWalk(gp.defenderId, [startPos, { q: cell.q, r: cell.r }]);
            applyTokenMoveWithLayer(gp.defenderId, defRef, map, cell.q, cell.r, null);
            // Move o atacante para o tile adjacente livre mais próximo do destino (mantendo o agarrão)
            if (atkRef) {
              const { cells: mapCells } = getMapCells(map);
              const atkPos = { q: Number(atkRef.q) || 0, r: Number(atkRef.r) || 0 };
              const adjFree = mapCells
                .filter((c) => cellDistance(cell, c, map) === 1 && !isCellBlocked(map, c.q, c.r) && !isHexOccupied(map.id, c.q, c.r, gp.attackerId))
                .sort((a, b) => cellDistance(atkPos, a, map) - cellDistance(atkPos, b, map));
              if (adjFree.length > 0) {
                startTokenWalk(gp.attackerId, [atkPos, adjFree[0]]);
                applyTokenMoveWithLayer(gp.attackerId, atkRef, map, adjFree[0].q, adjFree[0].r, null);
              }
            }
            triggerTokenPopup(gp.defenderId, `ARRASTADO ${dist}m!`, "#c9baff", 2200);
            if (typeof onLogGp === "function") {
              onLogGp(`🏃 ${atkRef?.name || "Atacante"} moveu ${defRef.name || "alvo"} por ${dist}m mantendo o agarramento!`);
            }
          } else {
            // Arremessar: solta o vínculo e lança no tile escolhido com dano de impacto
            const atkOrigin = atkRef ? { q: Number(atkRef.q) || 0, r: Number(atkRef.r) || 0 } : startPos;
            const throwDistActual = Math.max(1, cellDistance(atkOrigin, cell, map));
            clearGrapplePair(gp.attackerId, gp.defenderId);
            startTokenWalk(gp.defenderId, [atkOrigin, { q: cell.q, r: cell.r }]);
            applyTokenMoveWithLayer(gp.defenderId, defRef, map, cell.q, cell.r, null);
            const defSt = defRef.sheetId && typeof getShGp === "function" ? getShGp(defRef.sheetId) : null;
            const rd = defSt ? Math.max(0, Number(defSt.rd) || 0) : 0;
            const rawImpact = Math.max(1, Math.floor(throwDistActual / 2) + 1);
            const effDmg = Math.max(0, rawImpact - rd);
            let died = false;
            if (effDmg > 0) {
              const bars = getNpcBars(defRef);
              if (bars.pvMax > 0) {
                const nextPv = Math.max(0, bars.pvCur - effDmg);
                const nextBars = { ...(defRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
                const patch = { bars: nextBars };
                defRef.bars = nextBars;
                if (nextPv <= 0) {
                  died = true;
                  const curSt = Array.isArray(defRef.statuses) ? [...defRef.statuses] : [];
                  if (!curSt.includes("down")) { curSt.push("down"); defRef.statuses = curSt; patch.statuses = curSt; }
                }
                saveTokenPatch(gp.defenderId, patch);
              }
            }
            triggerTokenShake([gp.defenderId], died ? 620 : 480);
            triggerTokenPopup(gp.defenderId, died ? `-${effDmg} PV · CAÍDO` : `ARREMESSADO ${dist}m! (-${effDmg} PV)`, died ? "#ff5252" : "#ff9d5c", 2600);
            if (typeof onLogGp === "function") {
              onLogGp(`🪃 ${atkRef?.name || "Atacante"} arremessou ${defRef.name || "alvo"} por ${dist}m (Força ${gp.forAtk} vs ${gp.forDef}) · Impacto ${rawImpact} − RD ${rd} = ${effDmg} PV${died ? " · CAÍDO (X)" : ""}!`);
            }
          }
          scheduleRender();
          return;
        }
        pendingGrapplePick = null;
        rangeClearBtn.hidden = true;
        scheduleRender();
      }

      // Se jogador (ou GM no turno do NPC) estiver no modo Move (tiles azuis), clicar em um tile azul move o token e gasta 1 PA
      if (event.button === 0 && playerMoveTokenId && combat) {
        const mvTokProbe = tokens[playerMoveTokenId] ? { id: playerMoveTokenId, ...tokens[playerMoveTokenId] } : null;
        const cell = (mvTokProbe && getTokenSizeTiles(mvTokProbe) >= 2 && getTokenSizeTiles(mvTokProbe) % 2 === 0 && isSquareGrid(map))
          ? snapPointerToTokenAnchor(world.x, world.y, mvTokProbe, map)
          : pickCellAtWorld(world.x, world.y, map);
        const key = `${cell.q},${cell.r}`;
        if (playerMoveReachable.has(key) && tokens[playerMoveTokenId]) {
          const mvId = playerMoveTokenId;
          const mvTok = tokens[mvId];
          const wasTactical = playerMoveIsTactical;
          const mvTokWithId = { id: mvId, ...mvTok };
          const startAdjEnemies = !wasTactical
            ? computeEnemyZocInfo(mvTokWithId, map).adjacentEnemies.filter((e) => String(e.id) !== String(mvId))
            : [];
          const curPa = combat ? getMyTurnPa(combat) : null;
          const paAfterBlueMove = wasTactical ? curPa : (combat ? Math.max(0, curPa - 1) : null);
          clearPlayerMoveMode();
          rangeClearBtn.hidden = true;
          const leftEnemies = !wasTactical
            ? startAdjEnemies.filter((e) => tokenToTokenDistance({ ...mvTokWithId, q: cell.q, r: cell.r }, e, map) > getTokenZocReach(e))
            : [];
          if (leftEnemies.length > 0) {
            // Pausa o token no tile inicial (1m do inimigo) para receber a Oportunidade primeiro
            spendPlayerActionPoint(map);
            playerMoveCombo = true;
            movingAttackReady = true;
            recoverTokenDc(mvId, mvTok);
            pendingOppMove = {
              tokenId: mvId,
              map,
              finalQ: cell.q,
              finalR: cell.r,
              paAfterMove: paAfterBlueMove,
              remainingPath: [{ q: Number(mvTok.q) || 0, r: Number(mvTok.r) || 0 }, { q: cell.q, r: cell.r }]
            };
            const eNames = leftEnemies.map((e) => e.name || "inimigo").join(", ");
            for (const le of leftEnemies) {
              triggerTokenPopup(le.id, "Oportunidade!", "#f5b841", 2400);
            }
            const { onCombatLog } = getContext();
            if (typeof onCombatLog === "function") {
              onCombatLog(`⚡ ${mvTok?.name || "Token"} parou a 1m — ${eNames} ganhou Ataque de Oportunidade!`);
            }
            const pausedMover = { id: mvId, ...mvTok, q: Number(mvTok.q) || 0, r: Number(mvTok.r) || 0 };
            window.setTimeout(() => openOpportunityQueue(leftEnemies, pausedMover, map), 260);
            render();
            return;
          }
          const blueTrapHit = (Number(mvTok?.elevation) || 0) > 0 ? null : findTrapAtCell(map, cell.q, cell.r, "enter", mvId);
          if (blueTrapHit) {
            const { trapId, trap } = blueTrapHit;
            applyTokenMoveWithLayer(mvId, mvTok, map, cell.q, cell.r, paAfterBlueMove);
            if (wasTactical) {
              tacticalUsedRoundByToken.set(mvId, Number(combat?.round) || 1);
            } else {
              spendPlayerActionPoint(map);
              playerMoveCombo = true;
            }
            const pausedTok = { id: mvId, ...mvTok, q: cell.q, r: cell.r };
            window.setTimeout(() => executeTrapTrigger(trapId, trap, pausedTok, map), 240);
            render();
            return;
          }
          applyTokenMoveWithLayer(mvId, mvTok, map, cell.q, cell.r, paAfterBlueMove);
          if (wasTactical) {
            tacticalUsedRoundByToken.set(mvId, Number(combat?.round) || 1);
            triggerTokenPopup(mvId, "Passo Tático (0 PA)", "#4dd4b0", 1400);
          } else {
            spendPlayerActionPoint(map);
            playerMoveCombo = true;
            movingAttackReady = true;
            recoverTokenDc(mvId, mvTok);
          }
          render();
          return;
        }
        clearPlayerMoveMode();
        rangeClearBtn.hidden = true;
      }

      const token = event.button === 0 ? findTokenAtWorld(world.x, world.y, orientation, map) : null;
      if (token && combat && !isEditingTiles && !isRulerMode && !isAoeMode && !isFogPaintMode && !isLosWallMode && !isCameraMode && !isTerrainMode) {
        selectedTokenId = token.id;
        renderTokensList();
        if (token.kind === "info") {
          openInfoNoteModal(token);
          return;
        }
        const activeTurnId = combat.order[combat.turnIndex];
        const canAct = token.id === activeTurnId && (isGm || canMoveToken(token)) && !playerPaLocked && getMyTurnPa(combat) > 0;
        if (canAct) {
          openActionMenu(token, event.clientX, event.clientY);
          return;
        }
        if (!isGm) {
          closeActionMenu();
          return;
        }
      }

      closeActionMenu();
      if (token && canMoveToken(token)) {
        selectedTokenId = token.id;
        draggingToken = token;
        dragMoved = false;
        dragTargetHex = { q: Number(token.q) || 0, r: Number(token.r) || 0 };
        dragTrail = [dragTargetHex];
        canvas.setPointerCapture(event.pointerId);
        renderTokensList();
        render();
        return;
      }
      if (token) {
        selectedTokenId = token.id;
        renderTokensList();
        if (token.kind === "info") {
          openInfoNoteModal(token);
          return;
        }
      }
      isPanning = true;
      panStartX = event.clientX;
      panStartY = event.clientY;
      panOriginX = camX;
      panOriginY = camY;
      canvas.setPointerCapture(event.pointerId);
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const map = getActiveMap();
    if (!map) return;
    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const world = screenToWorld(sx, sy);
    const { cellSet, orientation } = getMapCells(map);

    if (isOrbiting && isIsoMode(map)) {
      const dx = event.clientX - orbitStartX;
      const dy = event.clientY - orbitStartY;
      if (Math.hypot(dx, dy) > 4) orbitMoved = true;
      camYaw = orbitStartYaw - dx * 0.008;
      camTilt = Math.max(0.06, Math.min(1.0, orbitStartTilt + dy * 0.004));
      const pivotW = planeToWorld(orbitPivotPlane.x, orbitPivotPlane.y, map);
      camX = pivotW.x;
      camY = pivotW.y;
      if (isCameraMode) syncModeBanner();
      scheduleRender();
      return;
    }

    if (rangePreview && !isPanning && !draggingToken && !isCameraMode && !isTerrainMode) {
      const hoverC = pickCellAtWorld(world.x, world.y, map);
      if (!rangeHoverCell || rangeHoverCell.q !== hoverC.q || rangeHoverCell.r !== hoverC.r) {
        rangeHoverCell = hoverC;
        if (rangePreview.rangeType !== "circle" && rangePreview.rangeType !== "self") {
          scheduleRender();
        }
      }
    }

    if (pathModeTokenId && tokens[pathModeTokenId] && !isPanning && !draggingToken && !isCameraMode && !isTerrainMode) {
      const pathTokHov = { id: pathModeTokenId, ...tokens[pathModeTokenId] };
      const cell = getTokenSizeTiles(pathTokHov) >= 2 && getTokenSizeTiles(pathTokHov) % 2 === 0 && isSquareGrid(map)
        ? snapPointerToTokenAnchor(world.x, world.y, pathTokHov, map)
        : pickCellAtWorld(world.x, world.y, map);
      if (!pathHoverCell || pathHoverCell.q !== cell.q || pathHoverCell.r !== cell.r) {
        pathHoverCell = cell;
        const { cellSet: hCellSet } = getMapCells(map);
        const hKey = `${cell.q},${cell.r}`;
        const tok = tokens[pathModeTokenId];
        if (tok && hCellSet.has(hKey) && !isCellBlocked(map, cell.q, cell.r)) {
          const anchor = pathWaypoints.length > 0
            ? pathWaypoints[pathWaypoints.length - 1]
            : { q: Number(tok.q) || 0, r: Number(tok.r) || 0 };
          // Encontra onde começa o trecho livre (última ocorrência do waypoint fixado com Ctrl)
          let anchorIdx = 0;
          if (pathWaypoints.length > 0) {
            anchorIdx = -1;
            for (let pi = pathPreview.length - 1; pi >= 0; pi--) {
              if (pathPreview[pi].q === anchor.q && pathPreview[pi].r === anchor.r) {
                anchorIdx = pi;
                break;
              }
            }
          }
          if (pathPreview.length === 0 || anchorIdx < 0) {
            rebuildPathPreview(cell, map);
          } else {
            const backIdx = pathPreview.findIndex((p, idx) => idx >= anchorIdx && p.q === cell.q && p.r === cell.r);
            if (backIdx >= 0) {
              pathPreview = pathPreview.slice(0, backIdx + 1);
            } else {
              const last = pathPreview[pathPreview.length - 1];
              const neighs = getNeighbors(last.q, last.r, map);
              const isAdj = neighs.some((n) => n.q === cell.q && n.r === cell.r);
              const stepDh = Math.abs(getCellTerrainHeight(map, cell.q, cell.r) - getCellTerrainHeight(map, last.q, last.r));
              if (isAdj && stepDh <= 1 && !isStepBlockedByLosWall(map, last, cell) && !isHexOccupied(map.id, cell.q, cell.r, pathModeTokenId)) {
                pathPreview = [...pathPreview, { q: cell.q, r: cell.r }];
              } else {
                const seg = findCellPath(last, cell, hCellSet, map);
                if (seg && seg.length > 1) {
                  // Mantém a curva desenhada intacta e evita ciclos caso o segmento cruze a própria linha
                  const merged = [...pathPreview];
                  for (let si = 1; si < seg.length; si++) {
                    const st = seg[si];
                    const dup = merged.findIndex((p, idx) => idx >= anchorIdx && p.q === st.q && p.r === st.r);
                    if (dup >= 0) {
                      merged.length = dup + 1;
                    } else {
                      merged.push(st);
                    }
                  }
                  pathPreview = merged;
                }
              }
            }
          }
        } else if (pathPreview.length === 0) {
          rebuildPathPreview(cell, map);
        }
        scheduleRender();
      }
    }

    if (isTerrainMode && !isCameraMode && !isPanning) {
      const hoverCell = pickCellAtWorld(world.x, world.y, map);
      const validHover = cellSet.has(`${hoverCell.q},${hoverCell.r}`) ? hoverCell : null;
      const changed =
        (!terrainHoverCell && validHover) ||
        (terrainHoverCell && !validHover) ||
        (terrainHoverCell && validHover && (terrainHoverCell.q !== validHover.q || terrainHoverCell.r !== validHover.r));
      if (changed) {
        terrainHoverCell = validHover;
        scheduleRender();
      }
    } else if (terrainHoverCell) {
      terrainHoverCell = null;
      scheduleRender();
    }

    if (isTerrainMode && terrainBrushTool === "stair" && stairPlaceCell && !terrainEraseMode) {
      const nextDir = getStairDirFromMouse(stairPlaceCell, world, map);
      if (nextDir !== stairHoverDir) {
        stairHoverDir = nextDir;
        scheduleRender();
      }
      return;
    }

    if (isPaintingTerrain && terrainBrushTool !== "tile" && terrainShapeStart) {
      const cell = pickCellAtWorld(world.x, world.y, map);
      if (cellSet.has(`${cell.q},${cell.r}`)) {
        if (!terrainShapeEnd || terrainShapeEnd.q !== cell.q || terrainShapeEnd.r !== cell.r) {
          terrainShapeEnd = { q: cell.q, r: cell.r };
          scheduleRender();
        }
      }
      return;
    }

    if (isPaintingTerrain && (draftTerrain || draftTerrainProps)) {
      const cell = pickCellAtWorld(world.x, world.y, map);
      const key = `${cell.q},${cell.r}`;
      if (cellSet.has(key)) {
        if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && draftTerrainProps) {
          if (terrainPaintAdd) {
            draftTerrainProps[key] = {
              ts: normalizeTilesetUrl(map.tilesetUrl),
              tsSz: getTilesetSize(map),
              tx: selectedTileX,
              ty: selectedTileY
            };
            terrainDirty = true;
            scheduleRender();
          } else if (draftTerrainProps[key]) {
            delete draftTerrainProps[key];
            terrainDirty = true;
            scheduleRender();
          }
        } else if (draftTerrain) {
          const cur = draftTerrain[key];
          const nextEntry = applyTerrainBrush(cur, terrainPaintAdd);
          if (nextEntry) {
            if (!cur || cur.c !== nextEntry.c || cur.h !== nextEntry.h || cur.tx !== nextEntry.tx || cur.ty !== nextEntry.ty || cur.ts !== nextEntry.ts || cur.auto !== nextEntry.auto) {
              draftTerrain[key] = nextEntry;
              terrainDirty = true;
              scheduleRender();
            }
          } else if (cur) {
            delete draftTerrain[key];
            terrainDirty = true;
            scheduleRender();
          }
        }
      }
      return;
    }

    if (isPaintingFog && draftFogTiles) {
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      const key = `${cell.q},${cell.r}`;
      if (cellSet.has(key)) {
        if (fogPaintActionCover && !draftFogTiles[key]) {
          draftFogTiles[key] = true;
          fogPaintDirty = true;
          scheduleRender();
        } else if (!fogPaintActionCover && draftFogTiles[key]) {
          delete draftFogTiles[key];
          fogPaintDirty = true;
          scheduleRender();
        }
      }
      return;
    }

    if (isDrawingLosWall && losWallStart) {
      const plane = worldToPlane(world.x, world.y, map);
      losWallEnd = { x: Math.round(plane.x), y: Math.round(plane.y) };
      scheduleRender();
      return;
    }

    if (isPaintingZoneTiles && draftZoneTiles) {
      const cell = pickCellAtWorld(world.x, world.y, map);
      const key = `${cell.q},${cell.r}`;
      if (cellSet.has(key)) {
        if (zonePaintActionAdd) {
          if (draftZoneTiles[key] !== aoePreset) {
            draftZoneTiles[key] = aoePreset;
            zonePaintDirty = true;
            scheduleRender();
          }
        } else if (draftZoneTiles[key]) {
          delete draftZoneTiles[key];
          zonePaintDirty = true;
          scheduleRender();
        }
      }
      return;
    }

    if (isDrawingAoe && aoeOrigin) {
      const cell = pickCellAtWorld(world.x, world.y, map);
      if (cellSet.has(`${cell.q},${cell.r}`)) {
        aoeTarget = cell;
        scheduleRender();
      }
      return;
    }

    if (isMeasuring && rulerOrigin) {
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      if (cellSet.has(`${cell.q},${cell.r}`)) {
        rulerTarget = cell;
        rulerTrail = cellLine(rulerOrigin, cell, map);
        scheduleRender();
      }
      return;
    }

    if (isPaintingTiles && draftBlockedCells) {
      const plane = worldToPlane(world.x, world.y, map);
      const cell = planeToCell(plane.x, plane.y, map);
      const key = `${cell.q},${cell.r}`;
      if (cellSet.has(key)) {
        const currentlyBlocked = Boolean(draftBlockedCells[key]);
        if (paintActionBlock && !currentlyBlocked) {
          draftBlockedCells[key] = true;
          paintedKeysDirty = true;
          addTilePulse(cell.q, cell.r, true);
          const { sfx } = getContext();
          if (sfx) sfx.playTileToggle(true);
          scheduleRender();
        } else if (!paintActionBlock && currentlyBlocked) {
          delete draftBlockedCells[key];
          paintedKeysDirty = true;
          addTilePulse(cell.q, cell.r, false);
          const { sfx } = getContext();
          if (sfx) sfx.playTileToggle(false);
          scheduleRender();
        }
      }
      return;
    }

    if (draggingToken) {
      const cell = snapPointerToTokenAnchor(world.x, world.y, draggingToken, map);
      if (canPlaceTokenAt(draggingToken, cell.q, cell.r, map, draggingToken.id)) {
        const origin = { q: Number(draggingToken.q) || 0, r: Number(draggingToken.r) || 0 };
        const path = findCellPath(origin, cell, cellSet, map);
        if (path) {
          if (path.length > 1) dragMoved = true;
          dragTargetHex = cell;
          dragTrail = path;
          scheduleRender();
        }
      }
      return;
    }

    if (isPanning) {
      const dx = (event.clientX - panStartX) / zoom;
      const dy = (event.clientY - panStartY) / zoom;
      camX = panOriginX - dx;
      camY = panOriginY - dy;
      scheduleRender();
      return;
    }

    if (pendingMovingAttack && pendingMovingAttack.mapId === map.id && tokens[pendingMovingAttack.tokenId] && !draggingToken) {
      const atkTokH = { id: pendingMovingAttack.tokenId, ...tokens[pendingMovingAttack.tokenId] };
      const cell = (getTokenSizeTiles(atkTokH) >= 2 && getTokenSizeTiles(atkTokH) % 2 === 0 && isSquareGrid(map))
        ? snapPointerToTokenAnchor(world.x, world.y, atkTokH, map)
        : pickCellAtWorld(world.x, world.y, map);
      pendingMovingAttack.evalRes = evaluateMovingAttackLine(atkTokH, cell, pendingMovingAttack.maxDist, map);
      scheduleRender();
      return;
    }

    const token = findTokenAtWorld(world.x, world.y, orientation, map);
    const nextHover = token ? token.id : null;
    if (nextHover !== hoveredTokenId) {
      hoveredTokenId = nextHover;
      canvas.style.cursor = token ? (canMoveToken(token) ? "grab" : "pointer") : "default";
      render();
    }
  });

  canvas.addEventListener("pointerup", () => {
    const map = getActiveMap();
    if (isOrbiting) {
      isOrbiting = false;
      if (orbitMoved && map) {
        saveCamStateForMap(map.id);
      }
      canvas.style.cursor = isCameraMode ? "grab" : "default";
      return;
    }
    if (isPaintingTerrain && map) {
      if (terrainBrushTool !== "tile" && terrainShapeStart && terrainShapeEnd) {
        const { cellSet: upCellSet } = getMapCells(map);
        const shapeCells = getTerrainShapeCells(terrainShapeStart, terrainShapeEnd, terrainBrushTool, upCellSet, map);
        terrainShapeStart = null;
        terrainShapeEnd = null;
        isPaintingTerrain = false;
        if (shapeCells.length > 0) {
          pushTerrainUndo(map);
          if (terrainEditMode === "paint" && tilesetLayerMode === "prop" && isSquareGrid(map) && map.tilesetUrl) {
            const nextProps = { ...(map.terrainProps || {}) };
            const nextTs = normalizeTilesetUrl(map.tilesetUrl);
            for (const sc of shapeCells) {
              const sk = `${sc.q},${sc.r}`;
              if (terrainPaintAdd) {
                nextProps[sk] = { ts: nextTs, tsSz: getTilesetSize(map), tx: selectedTileX, ty: selectedTileY };
              } else {
                delete nextProps[sk];
              }
            }
            commitTerrainProps(map.id, nextProps);
          } else {
            const nextTerr = { ...(map.terrain || {}) };
            for (const sc of shapeCells) {
              const sk = `${sc.q},${sc.r}`;
              const nextVal = applyTerrainBrush(nextTerr[sk], terrainPaintAdd);
              if (nextVal) nextTerr[sk] = nextVal;
              else delete nextTerr[sk];
            }
            commitTerrain(map.id, nextTerr);
          }
          scheduleRender();
        }
        draftTerrain = null;
        draftTerrainProps = null;
        terrainDirty = false;
        return;
      }
      const toCommitT = draftTerrain;
      const toCommitP = draftTerrainProps;
      isPaintingTerrain = false;
      draftTerrain = null;
      draftTerrainProps = null;
      if (terrainDirty) {
        terrainDirty = false;
        if (toCommitP) commitTerrainProps(map.id, toCommitP);
        if (toCommitT) commitTerrain(map.id, toCommitT);
      }
      return;
    }
    if (isPaintingFog && map) {
      const toCommit = draftFogTiles;
      isPaintingFog = false;
      draftFogTiles = null;
      if (fogPaintDirty && toCommit) {
        fogPaintDirty = false;
        commitFogTiles(map.id, toCommit);
      }
      return;
    }
    if (isDrawingLosWall && map && losWallStart && losWallEnd) {
      const len = Math.hypot(losWallEnd.x - losWallStart.x, losWallEnd.y - losWallStart.y);
      const wall = { x1: losWallStart.x, y1: losWallStart.y, x2: losWallEnd.x, y2: losWallEnd.y };
      isDrawingLosWall = false;
      losWallStart = null;
      losWallEnd = null;
      if (len >= 8) {
        cachedVisSig = "";
        const { db } = getContext();
        if (db) {
          push(ref(db, getBoardPath(`maps/${map.id}/losWalls`)), wall).catch(() => {});
        } else {
          if (!maps[map.id].losWalls) maps[map.id].losWalls = {};
          maps[map.id].losWalls[`w_${Date.now()}`] = wall;
        }
      }
      scheduleRender();
      return;
    }
    if (isPaintingZoneTiles && map) {
      const toCommit = draftZoneTiles;
      isPaintingZoneTiles = false;
      draftZoneTiles = null;
      if (zonePaintDirty && toCommit) {
        zonePaintDirty = false;
        commitZoneTiles(map.id, toCommit);
      }
      return;
    }
    if (isDrawingAoe) {
      isDrawingAoe = false;
      aoeOrigin = null;
      aoeTarget = null;
      scheduleRender();
      return;
    }
    if (isMeasuring) {
      isMeasuring = false;
      rulerOrigin = null;
      rulerTarget = null;
      rulerTrail = [];
      render();
      return;
    }
    if (isPaintingTiles && map) {
      const toCommit = draftBlockedCells;
      isPaintingTiles = false;
      draftBlockedCells = null;
      if (paintedKeysDirty && toCommit) {
        paintedKeysDirty = false;
        commitBlockedCells(map.id, toCommit);
      }
      render();
      return;
    }
    if (draggingToken && dragTargetHex && map) {
      const moved =
        dragTargetHex.q !== (Number(draggingToken.q) || 0) ||
        dragTargetHex.r !== (Number(draggingToken.r) || 0);
      if (
        moved &&
        canPlaceTokenAt(draggingToken, dragTargetHex.q, dragTargetHex.r, map, draggingToken.id)
      ) {
        if (dragTrail.length > 1) startTokenWalk(draggingToken.id, dragTrail);
        applyTokenMoveWithLayer(draggingToken.id, tokens[draggingToken.id] || draggingToken, map, dragTargetHex.q, dragTargetHex.r);
      } else if (!dragMoved && draggingToken.kind === "info") {
        openInfoNoteModal(draggingToken);
      } else if (!dragMoved && canMoveToken(draggingToken)) {
        if (pathModeTokenId === draggingToken.id) {
          clearPlayerMoveMode();
        } else {
          pathModeTokenId = draggingToken.id;
          pathWaypoints = [];
          pathPreview = [];
          pathHoverCell = null;
          scheduleRender();
        }
      }
    }
    draggingToken = null;
    dragMoved = false;
    dragTargetHex = null;
    dragTrail = [];
    isPanning = false;
    render();
  });

  canvas.addEventListener("wheel", (event) => {
    if (!getActiveMap()) return;
    event.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;
    const before = screenToWorld(sx, sy);

    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    zoom = Math.max(0.35, Math.min(2.5, zoom * factor));

    const after = screenToWorld(sx, sy);
    camX += before.x - after.x;
    camY += before.y - after.y;
    scheduleRender();
  }, { passive: false });

  canvas.addEventListener("dragover", (event) => {
    const { isGm } = getContext();
    if (!isGm || !getActiveMap()) return;
    if (event.dataTransfer && event.dataTransfer.types.includes("text/mesarpg-token")) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    }
  });

  canvas.addEventListener("drop", (event) => {
    const { isGm } = getContext();
    const map = getActiveMap();
    if (!isGm || !map || !event.dataTransfer) return;
    const tokenId = event.dataTransfer.getData("text/mesarpg-token");
    if (!tokenId) return;
    event.preventDefault();
    const source = tokens[tokenId];
    if (!source) return;
    const rect = canvas.getBoundingClientRect();
    const world = screenToWorld(event.clientX - rect.left, event.clientY - rect.top);
    const plane = worldToPlane(world.x, world.y, map);
    const cell = planeToCell(plane.x, plane.y, map);
    duplicateToken({ id: tokenId, ...source }, cell);
  });

  canvas.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    if (orbitMoved) {
      orbitMoved = false;
      return;
    }
    if (pendingMovingAttack) {
      pendingMovingAttack = null;
      rangeClearBtn.hidden = true;
      scheduleRender();
      return;
    }
    if (pathModeTokenId) {
      clearPlayerMoveMode();
      return;
    }
    if (isTerrainMode || isCameraMode || (isAoeMode && isAoePinMode) || isFogPaintMode || isLosWallMode) return;
    const map = getActiveMap();
    if (!map) return;
    const rect = canvas.getBoundingClientRect();
    const world = screenToWorld(event.clientX - rect.left, event.clientY - rect.top);
    const { orientation } = getMapCells(map);
    const token = findTokenAtWorld(world.x, world.y, orientation, map);
    if (token) {
      selectedTokenId = token.id;
      renderTokensList();
      render();
      openContextMenu(token, event.clientX, event.clientY);
    } else {
      closeContextMenu();
    }
  });

  zoomInBtn.addEventListener("click", () => {
    zoom = Math.min(2.5, zoom * 1.18);
    render();
  });
  zoomOutBtn.addEventListener("click", () => {
    zoom = Math.max(0.35, zoom * 0.85);
    render();
  });
  resetViewBtn.addEventListener("click", () => {
    const map = getActiveMap();
    resetCamAnglesToMap(map);
    if (map) saveCamStateForMap(map.id);
    syncModeBanner();
    centerView();
  });

  document.addEventListener("click", (event) => {
    if (!ctxMenu.hidden && !ctxMenu.contains(event.target)) {
      closeContextMenu();
    }
  });
  rangeClearBtn.addEventListener("click", () => {
    pendingGrapplePick = null;
    pendingMovingAttack = null;
    clearPlayerMoveMode();
    clearRangePreview();
  });

  rollNewBtn.addEventListener("click", () => openRollEditModal(null));
  rollsCloseBtn.addEventListener("click", () => {
    rollsModal.hidden = true;
  });
  rollsModal.addEventListener("click", (event) => {
    if (event.target === rollsModal) rollsModal.hidden = true;
  });

  rollEditCloseBtn.addEventListener("click", () => {
    rollEditModal.hidden = true;
  });
  rollEditModal.addEventListener("click", (event) => {
    if (event.target === rollEditModal) rollEditModal.hidden = true;
  });

  rollForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    rollErrorEl.hidden = true;
    if (!activeRollsTokenId || !tokens[activeRollsTokenId]) return;

    const title = rollNameInput.value.trim().slice(0, 40);
    const formula = rollFormulaInput.value.trim().slice(0, 40);
    const range = Math.max(0, Math.min(40, Math.round(Number(rollRangeInput.value) || 0)));
    const costPm = Math.max(0, Math.min(999, Math.round(Number(rollPmInput.value) || 0)));
    const costPe = Math.max(0, Math.min(999, Math.round(Number(rollPeInput.value) || 0)));
    const costDc = Math.max(0, Math.min(999, Math.round(Number(rollDcInput.value) || 0)));
    const costPa = rollPaInput ? Math.max(0, Math.min(10, Math.round(Number(rollPaInput.value) || 0))) : 1;
    const rangeType = rollRangeTypeInput && ["line", "cone", "self", "wall"].includes(rollRangeTypeInput.value)
      ? rollRangeTypeInput.value
      : "circle";
    const vfxType = rollVfxInput ? String(rollVfxInput.value || "") : "";
    const vfxDur = rollVfxDurInput ? Math.max(0, Math.min(20, Math.round(Number(rollVfxDurInput.value) || 0))) : 0;

    if (!title || !formula) {
      rollErrorEl.textContent = "Informe título e fórmula de dados.";
      rollErrorEl.hidden = false;
      return;
    }

    const payload = { title, formula, range, rangeType, vfx: vfxType, vfxDur, costPm, costPe, costDc, costPa };
    const { db } = getContext();
    if (db) {
      try {
        if (editingRollId) {
          await set(ref(db, getBoardPath(`tokens/${activeRollsTokenId}/rolls/${editingRollId}`)), payload);
        } else {
          await push(ref(db, getBoardPath(`tokens/${activeRollsTokenId}/rolls`)), payload);
        }
      } catch {
        rollErrorEl.textContent = "Não foi possível salvar. Verifique as regras do Firebase.";
        rollErrorEl.hidden = false;
        return;
      }
    } else {
      if (!localState.tokens[activeRollsTokenId].rolls) {
        localState.tokens[activeRollsTokenId].rolls = {};
      }
      const rid = editingRollId || `rol_${Date.now()}`;
      localState.tokens[activeRollsTokenId].rolls[rid] = payload;
      tokens = localState.tokens;
      renderRollsList();
    }

    rollEditModal.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const isTyping = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);
    const { isGm } = getContext();

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z" && !event.shiftKey && !isTyping && isTerrainMode && isGm) {
      if (undoTerrainEdit()) {
        event.preventDefault();
        return;
      }
    }

    if (event.key === "Escape") {
      closeContextMenu();
      pendingMovingAttack = null;
      pendingGrapplePick = null;
      clearPlayerMoveMode();
      clearRangePreview();
      closeRollConfirmModal();
      mapModal.hidden = true;
      tokenModal.hidden = true;
      infoModal.hidden = true;
      combatModal.hidden = true;
      rollsModal.hidden = true;
      rollEditModal.hidden = true;
      return;
    }

    if (isGm && !isTyping && (event.ctrlKey || event.metaKey)) {
      const k = event.key.toLowerCase();
      if (k === "c" && selectedTokenId && tokens[selectedTokenId]) {
        copiedTokenTemplate = { ...tokens[selectedTokenId] };
      } else if (k === "v" && copiedTokenTemplate) {
        event.preventDefault();
        duplicateToken(copiedTokenTemplate);
      }
    }
  });

  window.addEventListener("resize", resizeCanvas);

  function getNpcSpeakers() {
    const seen = new Set();
    const list = [];
    for (const [id, t] of Object.entries(tokens || {})) {
      if (!t || t.isClone === true || t.kind !== "npc" || !t.name) continue;
      const key = String(t.name).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push({
        id,
        name: String(t.name).slice(0, 32),
        color: isValidHexColor(t.color) ? t.color : "#b87a4e"
      });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  if (tokenBarsCloseBtn) {
    tokenBarsCloseBtn.addEventListener("click", () => {
      tokenBarsModal.hidden = true;
    });
  }
  if (tokenBarsModal) {
    tokenBarsModal.addEventListener("click", (event) => {
      if (event.target === tokenBarsModal) tokenBarsModal.hidden = true;
    });
  }
  if (tokenBarsForm) {
    tokenBarsForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!editingBarsTokenId || !tokens[editingBarsTokenId]) {
        tokenBarsModal.hidden = true;
        return;
      }
      const clampCur = (cur, max) => {
        const c = Math.round(Number(cur) || 0);
        const m = Math.max(0, Math.round(Number(max) || 0));
        return m > 0 ? Math.min(c, m) : c;
      };
      const pvMax = Math.max(0, Math.round(Number(npcPvMaxInput.value) || 0));
      const pmMax = Math.max(0, Math.round(Number(npcPmMaxInput.value) || 0));
      const peMax = Math.max(0, Math.round(Number(npcPeMaxInput.value) || 0));
      const dcMax = npcDcMaxInput ? Math.max(0, Math.round(Number(npcDcMaxInput.value) || 0)) : 0;
      const bars = {
        pvCur: clampCur(npcPvCurInput.value, pvMax),
        pvMax,
        pmCur: clampCur(npcPmCurInput.value, pmMax),
        pmMax,
        peCur: clampCur(npcPeCurInput.value, peMax),
        peMax,
        dcCur: npcDcCurInput ? clampCur(npcDcCurInput.value, dcMax) : 0,
        dcMax
      };
      const tokRef = tokens[editingBarsTokenId];
      tokRef.bars = bars;
      saveTokenPatch(editingBarsTokenId, { bars });
      const rawTplId = tokRef.templateId || "";
      const linkedSheetId =
        tokRef.sheetId ||
        (rawTplId ? tokens[rawTplId]?.sheetId : "") ||
        (rawTplId.startsWith("sh_") ? rawTplId.slice(3) : "") ||
        (editingBarsTokenId.startsWith("sh_") ? editingBarsTokenId.slice(3) : "");
      const { onSyncTokenBarsToSheet } = getContext();
      if (linkedSheetId && typeof onSyncTokenBarsToSheet === "function") {
        onSyncTokenBarsToSheet(linkedSheetId, bars);
      }
      tokenBarsModal.hidden = true;
      render();
    });
  }

  if (rollConfirmOkBtn) {
    rollConfirmOkBtn.addEventListener("click", () => {
      const fn = activeRollConfirmHandler;
      const wantBoost = Boolean(rollConfirmBoostCheck && rollConfirmBoostCheck.checked);
      const chosenPart = selectedRollConfirmPart || "body";
      closeRollConfirmModal();
      if (typeof fn === "function") fn(wantBoost, chosenPart);
    });
  }
  if (rollConfirmCancelBtn) rollConfirmCancelBtn.addEventListener("click", closeRollConfirmModal);
  if (rollConfirmCancelX) rollConfirmCancelX.addEventListener("click", closeRollConfirmModal);
  if (rollConfirmModal) {
    rollConfirmModal.addEventListener("click", (event) => {
      if (event.target === rollConfirmModal) closeRollConfirmModal();
    });
  }

  function syncTokenFromSheet(sheetId, sheetData, stats, isInitialLoad = false) {
    if (!sheetId || !sheetData) return;
    if (sheetData.health && typeof sheetData.health.parts === "object") {
      refreshTokenBodyPopoverFromSheet(sheetId, sheetData.health.parts);
    }
    const { db } = getContext();
    if (isInitialLoad && db && Object.keys(tokens).length === 0) return;
    const tokenId = `sh_${sheetId}`;
    const isPlayerMain = sheetData.type === "player" && sheetData.isMain === true;
    const kind = isPlayerMain ? "player" : "npc";
    const defaultColor = isPlayerMain ? "#5cb874" : sheetData.type === "enemy" ? "#c95a5a" : "#c99a5a";
    const name = String(sheetData.name || "Nova Ficha").trim().slice(0, 32) || "Nova Ficha";
    const pvMax = Math.max(0, Math.round(Number(stats?.pvMax) || 0));
    const pmMax = Math.max(0, Math.round(Number(stats?.pmMax) || 0));
    const peMax = Math.max(0, Math.round(Number(stats?.peMax) || 0));
    const dcMax = Math.max(0, Math.round(Number(stats?.dcMax) || 0));
    const syncedSizeTiles = stats?.sizeTiles !== undefined ? Number(stats.sizeTiles) : sizeToTokenTiles(sheetData?.size);
    const sheetRolls = sheetData.rolls && typeof sheetData.rolls === "object"
      ? JSON.parse(JSON.stringify(sheetData.rolls))
      : null;
    const existing = tokens[tokenId];

    if (!existing) {
      const next = {
        id: tokenId,
        sheetId,
        name,
        kind,
        color: defaultColor,
        folderId: sheetData.type === "player" ? "players" : "npcs",
        ownerId: sheetData.type === "player" ? String(sheetData.ownerId || "") : "",
        visible: true,
        onMap: false,
        mapId: "",
        q: 0,
        r: 0,
        sizeTiles: syncedSizeTiles,
        rolls: sheetRolls
      };
      if (kind === "npc") {
        next.bars = { pvCur: pvMax, pvMax, pmCur: pmMax, pmMax, peCur: peMax, peMax, dcCur: dcMax, dcMax };
      }
      tokens[tokenId] = next;
      if (db) {
        set(ref(db, getBoardPath(`tokens/${tokenId}`)), next).catch(() => {});
      }
    } else {
      const patch = {
        name,
        kind,
        sheetId,
        sizeTiles: syncedSizeTiles,
        ownerId: sheetData.type === "player" ? String(sheetData.ownerId || "") : (existing.ownerId || ""),
        rolls: sheetRolls
      };
      if (kind === "npc") {
        const curB = getNpcBars(existing);
        const nextBars = {
          pvMax,
          pmMax,
          peMax,
          dcMax,
          pvCur: curB.pvMax <= 0 ? pvMax : Math.min(curB.pvCur, pvMax),
          pmCur: curB.pmMax <= 0 ? pmMax : Math.min(curB.pmCur, pmMax),
          peCur: curB.peMax <= 0 ? peMax : Math.min(curB.peCur, peMax),
          dcCur: curB.dcMax <= 0 ? dcMax : Math.min(curB.dcCur, dcMax)
        };
        patch.bars = nextBars;
      }
      Object.assign(existing, patch);
      if (db) {
        update(ref(db, getBoardPath(`tokens/${tokenId}`)), patch).catch(() => {});
      }
      // Propaga barras máximas, nome e rolls para clones já no mapa
      for (const [cid, ct] of Object.entries(tokens)) {
        if (!ct || ct.isClone !== true || ct.templateId !== tokenId) continue;
        const cPatch = { name, kind, sheetId, rolls: sheetRolls };
        if (kind === "npc") {
          const cb = getNpcBars(ct);
          cPatch.bars = {
            pvMax,
            pmMax,
            peMax,
            dcMax,
            pvCur: cb.pvMax <= 0 ? pvMax : Math.min(cb.pvCur, pvMax),
            pmCur: cb.pmMax <= 0 ? pmMax : Math.min(cb.pmCur, pmMax),
            peCur: cb.peMax <= 0 ? peMax : Math.min(cb.peCur, peMax),
            dcCur: cb.dcMax <= 0 ? dcMax : Math.min(cb.dcCur, dcMax)
          };
        }
        Object.assign(ct, cPatch);
        if (db) update(ref(db, getBoardPath(`tokens/${cid}`)), cPatch).catch(() => {});
      }
    }
    renderTokensList();
    scheduleRender();
  }

  function removeTokenForSheet(sheetId) {
    if (!sheetId) return;
    const { db } = getContext();
    const tokenId = `sh_${sheetId}`;
    if (tokens[tokenId]) {
      delete tokens[tokenId];
      if (db) remove(ref(db, getBoardPath(`tokens/${tokenId}`))).catch(() => {});
      renderTokensList();
      scheduleRender();
    }
  }

  function findTrapAtCell(map, q, r, triggerOn = "enter", tokenId = null) {
    return findTrapAtCellPure(map, q, r, triggerOn, tokenId);
  }

  function findAnyTrapAtCell(map, q, r) {
    return findAnyTrapAtCellPure(map, q, r);
  }

  let onHitFireQueue = [];

  function runNextOnHitFireTest(trap, centerTok, map) {
    if (onHitFireQueue.length === 0) return;
    const victimTok = onHitFireQueue.shift();
    if (!victimTok || !tokens[victimTok.id]) {
      runNextOnHitFireTest(trap, centerTok, map);
      return;
    }
    const { onCombatLog, onExecuteTokenRoll, getSheetById, getSheetStatsById } = getContext();
    const val = Math.max(1, Math.round(Number(trap.value) || 8));
    const dt = Math.max(1, Number(trap.dt) || 15);
    const sh = victimTok.sheetId && typeof getSheetById === "function" ? getSheetById(victimTok.sheetId) : null;
    const invRow = sh?.skills?.investigacao;
    const invBonus = invRow ? Math.max(0, (Number(invRow.base) || 0) + (Number(invRow.mod) || 0)) : 0;
    const formula = invBonus > 0 ? `2d10+${invBonus}` : "2d10";
    const tStats = victimTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(victimTok.sheetId) : null;
    const rd = tStats ? Math.max(0, Number(tStats.rd) || 0) : 0;

    const bar = ensureTrapBar();
    bar.textContent = "";
    const ttl = document.createElement("strong");
    ttl.style.cssText = "color:#ff944d;font-size:13px;";
    ttl.textContent = "🔥 BOLA DE FOGO!";
    const sub = document.createElement("div");
    sub.style.cssText = "color:#d9cbbd;font-size:11px;";
    sub.textContent = `${victimTok.name || "Token"} — Investigação (${formula}) vs DT ${dt} · Dano ${val} (RD ${rd})`;
    const rollBtn = document.createElement("button");
    rollBtn.type = "button";
    rollBtn.className = "btn btn-primary sheets-mini-btn";
    rollBtn.textContent = `Rolar Investigação (${formula})`;
    rollBtn.addEventListener("click", () => {
      bar.hidden = true;
      const runVerdict = (total) => {
        const success = Number(total) >= dt;
        window.setTimeout(() => {
          if (success) {
            triggerTokenDodge(victimTok.id, centerTok, victimTok, 480);
            triggerTokenPopup(victimTok.id, "EVITOU!", "#7ce89d", 2200);
            if (typeof onCombatLog === "function") {
              onCombatLog(`✅ ${victimTok.name || "Token"} [Investigação ${total} vs DT ${dt}] → SUCESSO! Evitou a Bola de Fogo!`);
            }
          } else {
            const effDmg = Math.max(0, val - rd);
            let died = false;
            const tokRef = tokens[victimTok.id];
            if (effDmg > 0 && tokRef) {
              const bars = getNpcBars(tokRef);
              const patch = {};
              if (bars.pvMax > 0) {
                const nextPv = Math.max(0, bars.pvCur - effDmg);
                const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
                tokRef.bars = nextBars;
                patch.bars = nextBars;
                if (nextPv <= 0) {
                  died = true;
                  const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
                  if (!curSt.includes("down")) {
                    curSt.push("down");
                    tokRef.statuses = curSt;
                    patch.statuses = curSt;
                  }
                }
              }
              if (Object.keys(patch).length > 0) saveTokenPatch(victimTok.id, patch);
            }
            triggerTokenShake([victimTok.id], died ? 650 : 480);
            triggerTokenPopup(victimTok.id, died ? `-${effDmg} PV · CAÍDO` : `-${effDmg} PV`, died ? "#ff5252" : "#ff8585", died ? 3400 : 2600);
            if (typeof onCombatLog === "function") {
              onCombatLog(`❌ ${victimTok.name || "Token"} [Investigação ${total} vs DT ${dt}] → FALHOU! Bola de Fogo: ${val} − Redução de Dano ${rd} = ${effDmg} PV${died ? " · CAÍDO (X)" : ""}`);
            }
          }
          if (onHitFireQueue.length > 0) {
            window.setTimeout(() => runNextOnHitFireTest(trap, centerTok, map), 650);
          }
        }, 1100);
      };
      if (typeof onExecuteTokenRoll === "function") {
        const p = onExecuteTokenRoll({
          tokenName: victimTok.name,
          title: `Investigação (Bola de Fogo · DT ${dt})`,
          formula
        });
        if (p && typeof p.then === "function") {
          p.then((res) => {
            const total = typeof res === "number" ? res : Number(res?.total);
            runVerdict(Number.isFinite(total) ? total : 0);
          }).catch(() => runVerdict(0));
        } else {
          runVerdict(0);
        }
      } else {
        runVerdict(0);
      }
    });
    bar.append(ttl, sub, rollBtn);
    bar.hidden = false;
  }

  function removeOnHitTrapsAtCell(map, q, r) {
    const res = removeOnHitTrapsAtCellPure(map?.triggers, q, r);
    if (res.changed) saveMapTriggers(map, res.next);
    return res.changed;
  }

  function maybeTriggerOnHitTrap(hitTok, attackerTok) {
    if (!hitTok || !attackerTok) return;
    if (Array.isArray(hitTok.statuses) && hitTok.statuses.includes("down")) return;
    if (String(hitTok.id) === String(attackerTok.id)) return;
    const map = getActiveMap();
    if (!map) return;
    const hit = findTrapAtCell(map, Number(hitTok.q) || 0, Number(hitTok.r) || 0, "on_hit");
    if (!hit) return;
    const { trapId, trap } = hit;
    const radius = Math.max(1, Math.min(8, Number(trap.radius) || 2));
    const center = { q: Number(hitTok.q) || 0, r: Number(hitTok.r) || 0 };
    const atkLive = tokens[attackerTok.id] ? { id: attackerTok.id, ...tokens[attackerTok.id] } : attackerTok;
    const atkPos = { q: Number(atkLive.q) || 0, r: Number(atkLive.r) || 0 };
    const inRange = cellDistance(center, atkPos, map) <= radius;
    const { onCombatLog } = getContext();

    if (!inRange) {
      if (typeof onCombatLog === "function") {
        onCombatLog(`🔥 ${hitTok.name || "Estátua"} reagiu, mas ${atkLive.name || "atacante"} estava fora do alcance (${radius}t).`);
      }
      return;
    }

    consumeOrRevealTrap(map, trapId, trap);
    const val = Math.max(1, Math.round(Number(trap.value) || 8));
    const dt = Math.max(1, Number(trap.dt) || 15);
    const livePtWorld = (q, rr, elev = 0) => {
      const lm = getActiveMap() || map;
      const isI = isIsoMode(lm);
      const effT = isI ? getEffectiveCamAngles(lm).tilt : 1;
      const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
      const p = cellToPlane(Number(q) || 0, Number(rr) || 0, lm);
      const w = planeToWorld(p.x, p.y, lm);
      const th = getCellTerrainHeight(lm, Number(q) || 0, Number(rr) || 0);
      const el = isI ? clampElevation(elev) + th : 0;
      return { x: w.x, y: w.y - el * ELEV_STEP_PX * eP - (isI ? 14 : 0) };
    };

    const sq = center.q; const sr = center.r; const se = hitTok.elevation;
    const aq = atkPos.q; const ar = atkPos.r; const ae = atkLive.elevation;
    triggerTokenPopup(hitTok.id, "BOLA DE FOGO!", "#ff944d", 2000);
    if (typeof onCombatLog === "function") {
      onCombatLog(`🔥 ${hitTok.name || "Estátua"} disparou Bola de Fogo contra ${atkLive.name || "atacante"} (Acerto ${dt} · Dano Base ${val})!`);
    }
    vfx.spawn("fireball", livePtWorld(sq, sr, se), livePtWorld(aq, ar, ae), {
      freezeAt: 0.48,
      getFrom: () => livePtWorld(sq, sr, se),
      getTo: () => livePtWorld(aq, ar, ae)
    });
    const fakeAttacker = {
      id: `trap_${trapId}`,
      name: `${hitTok.name || "Estátua"} (Bola de Fogo)`,
      kind: "prop",
      q: sq,
      r: sr,
      elevation: se
    };
    const fakeRoll = {
      title: "Bola de Fogo",
      combatSkillKey: "armas_fogo",
      dmgWeapon: val,
      dmgTal: 0,
      dmgMod: 0,
      useNaturalDmg: false,
      db: val
    };
    window.setTimeout(() => openDefenseQueue(fakeAttacker, [atkLive], fakeRoll, dt), 420);
  }

  function findFirstTrapOnPath(walkPath, map, tokenId = null) {
    return findFirstTrapOnPathPure(walkPath, map, tokenId);
  }

  function ensureTrapBar() {
    if (trapBarEl) return trapBarEl;
    const host = canvas?.parentElement || document.body;
    const el = document.createElement("div");
    el.id = "trap-test-bar";
    el.hidden = true;
    el.style.cssText = [
      "position:absolute",
      "bottom:18px",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:2620",
      "display:flex",
      "flex-direction:column",
      "gap:6px",
      "min-width:260px",
      "max-width:92%",
      "padding:10px 14px",
      "background:linear-gradient(180deg,#2a1f16 0%,#1a130e 100%)",
      "border:1px solid #f0a448",
      "border-radius:8px",
      "box-shadow:0 8px 28px rgba(0,0,0,0.68)",
      "color:#f7ece0",
      "font-size:12px"
    ].join(";");
    host.appendChild(el);
    trapBarEl = el;
    return el;
  }

  function resumePendingTrapMove(targetDied = false) {
    if (!pendingTrapMove) return;
    const mv = pendingTrapMove;
    pendingTrapMove = null;
    if (targetDied) return;
    const tok = tokens[mv.tokenId];
    if (!tok || (Array.isArray(tok.statuses) && tok.statuses.includes("down"))) return;
    if (mv.finalQ === Number(tok.q) && mv.finalR === Number(tok.r)) return;
    if (Array.isArray(mv.remainingPath) && mv.remainingPath.length >= 2) {
      startTokenWalk(mv.tokenId, mv.remainingPath);
    }
    applyTokenMoveWithLayer(mv.tokenId, tok, mv.map, mv.finalQ, mv.finalR, mv.paAfterMove);
    scheduleRender();
  }

  function consumeOrRevealTrap(map, trapId, trap) {
    if (!map || !trapId || !trap) return;
    saveMapTriggers(map, computeNextTrapStatePure(map.triggers, trapId, trap));
  }

  function executeTrapTrigger(trapId, trap, targetTok, map) {
    if (!trap || !targetTok || !map) {
      resumePendingTrapMove(false);
      return;
    }
    const { onCombatLog, onExecuteTokenRoll, getSheetById, getSheetStatsById } = getContext();
    const livePtWorld = (q, rr, elev = 0) => {
      const lm = getActiveMap() || map;
      const isI = isIsoMode(lm);
      const effT = isI ? getEffectiveCamAngles(lm).tilt : 1;
      const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
      const p = cellToPlane(Number(q) || 0, Number(rr) || 0, lm);
      const w = planeToWorld(p.x, p.y, lm);
      const th = getCellTerrainHeight(lm, Number(q) || 0, Number(rr) || 0);
      const el = isI ? clampElevation(elev) + th : 0;
      return { x: w.x, y: w.y - el * ELEV_STEP_PX * eP - (isI ? 14 : 0) };
    };
    // 🔎 TESTE DE PERÍCIA SECRETO (se falhar: silencioso; se passar: revela traps e tokens!)
    if (trap.type === "skill_check") {
      const nextTested = { ...(trap.testedBy || {}), [targetTok.id]: true };
      const nextAll = { ...(map.triggers || {}) };
      nextAll[trapId] = { ...trap, testedBy: nextTested, revealed: false };
      saveMapTriggers(map, nextAll);

      const skillKey = String(trap.skillKey || "investigacao");
      const skillName = getSkillLabelByKey(skillKey);
      const sh = targetTok.sheetId && typeof getSheetById === "function" ? getSheetById(targetTok.sheetId) : null;
      const skRow = sh?.skills?.[skillKey];
      const skBonus = skRow ? Math.max(0, (Number(skRow.base) || 0) + (Number(skRow.mod) || 0)) : 0;
      const formula = skBonus > 0 ? `2d10+${skBonus}` : "2d10";
      const dt = Math.max(1, Number(trap.dt) || 15);

      const bar = ensureTrapBar();
      bar.textContent = "";
      const ttl = document.createElement("strong");
      ttl.style.cssText = "color:#c9baff;font-size:13px;";
      ttl.textContent = "🔎 TESTE DE PERÍCIA";
      const sub = document.createElement("div");
      sub.style.cssText = "color:#d9cbbd;font-size:11px;";
      sub.textContent = `${targetTok.name || "Token"} — ${skillName} (${formula}) vs DT ${dt}`;
      const rollBtn = document.createElement("button");
      rollBtn.type = "button";
      rollBtn.className = "btn btn-primary sheets-mini-btn";
      rollBtn.textContent = `Rolar ${skillName} (${formula})`;
      rollBtn.addEventListener("click", () => {
        bar.hidden = true;
        const finishCheck = (total) => {
          window.setTimeout(() => {
            if (Number(total) >= dt) {
              const revealedThings = [];
              const trNext = { ...(map.triggers || {}) };
              let trChanged = false;
              for (const rid of (Array.isArray(trap.revealTrapIds) ? trap.revealTrapIds : [])) {
                if (trNext[rid]) {
                  trNext[rid] = { ...trNext[rid], revealed: true };
                  trChanged = true;
                  revealedThings.push(trNext[rid].type);
                }
              }
              if (trChanged) saveMapTriggers(map, trNext);
              for (const tid of (Array.isArray(trap.revealTokenIds) ? trap.revealTokenIds : [])) {
                const tk = tokens[tid];
                if (tk) {
                  tk.visible = true;
                  saveTokenPatch(tid, { visible: true });
                  revealedThings.push(tk.name || "Token");
                }
              }
              triggerTokenPopup(targetTok.id, "PERCEBEU!", "#7ce89d", 2400);
              if (typeof onCombatLog === "function") {
                onCombatLog(`✅ ${targetTok.name || "Token"} [${skillName} ${total} vs DT ${dt}] → SUCESSO!${revealedThings.length ? ` Revelado: ${revealedThings.join(", ")}.` : ""}`);
              }
            } else if (typeof onCombatLog === "function") {
              onCombatLog(`🔎 ${targetTok.name || "Token"} [${skillName} ${total} vs DT ${dt}] → Nada notado.`);
            }
            window.setTimeout(() => resumePendingTrapMove(false), 500);
          }, 1100);
        };
        if (typeof onExecuteTokenRoll === "function") {
          const p = onExecuteTokenRoll({
            tokenName: targetTok.name,
            title: `${skillName} (DT ${dt})`,
            formula
          });
          if (p && typeof p.then === "function") {
            p.then((res) => finishCheck(typeof res === "number" ? res : Number(res?.total) || 0)).catch(() => finishCheck(0));
          } else {
            finishCheck(0);
          }
        } else {
          finishCheck(0);
        }
      });
      bar.append(ttl, sub, rollBtn);
      bar.hidden = false;
      return;
    }

    const wasHiddenTrap = !trap.revealed;
    const val = Math.max(1, Math.round(Number(trap.value) || 8));
    consumeOrRevealTrap(map, trapId, trap);

    if (trap.type === "heal") {
      const tPos = livePtWorld(targetTok.q, targetTok.r, targetTok.elevation);
      vfx.spawn("heal", tPos, tPos);
      const tokRef = tokens[targetTok.id];
      if (tokRef) {
        const bars = getNpcBars(tokRef);
        if (bars.pvMax > 0) {
          const nextPv = Math.min(bars.pvMax, bars.pvCur + val);
          const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
          tokRef.bars = nextBars;
          saveTokenPatch(targetTok.id, { bars: nextBars });
        }
      }
      triggerTokenPopup(targetTok.id, `+${val} PV`, "#7ce89d", 2200);
      if (typeof onCombatLog === "function") {
        onCombatLog(`💚 ${targetTok.name || "Token"} pisou em um gatilho de Cura (+${val} PV)!`);
      }
      window.setTimeout(() => resumePendingTrapMove(false), 850);
      return;
    }

    // 🌀 TELEPORTE / PORTAL
    if (trap.type === "teleport" && trap.dest) {
      pendingTrapMove = null;
      const tPos = livePtWorld(targetTok.q, targetTok.r, targetTok.elevation);
      vfx.spawn("holy", tPos, tPos);
      triggerTokenPopup(targetTok.id, "TELEPORTE!", "#c29cff", 1800);
      const destMapId = trap.dest.mapId || map.id;
      const destMap = maps[destMapId] ? { id: destMapId, ...maps[destMapId] } : map;
      const dq = Number(trap.dest.q) || 0;
      const dr = Number(trap.dest.r) || 0;
      window.setTimeout(() => {
        const tokRef = tokens[targetTok.id];
        if (!tokRef) return;
        tokRef.q = dq;
        tokRef.r = dr;
        tokRef.mapId = destMapId;
        saveTokenPatch(targetTok.id, { q: dq, r: dr, mapId: destMapId });
        if (destMapId !== map.id) switchToMapFloor(destMapId);
        const destW = livePtWorld(dq, dr, tokRef.elevation);
        vfx.spawn("holy", destW, destW);
        if (typeof onCombatLog === "function") {
          onCombatLog(`🌀 ${targetTok.name || "Token"} atravessou um Portal${destMapId !== map.id ? ` para ${destMap.name || "outra layer"}` : ""} (${dq},${dr})!`);
        }
        scheduleRender();
      }, 340);
      return;
    }

    // 🕳 ALÇAPÃO / CHÃO FALSO (se oculto: teste de esquiva 2d10 vs DT; se já visível: cai direto)
    if (trap.type === "trapdoor") {
      pendingTrapMove = null;
      const dropThroughTrapdoor = () => {
        const floors = getFloorsForMap(map);
        const curIdx = Number(map.floorIndex) || 0;
        const lowerMap = curIdx > 0 ? floors.find((f) => (Number(f.floorIndex) || 0) === curIdx - 1) : null;
        triggerTokenPopup(targetTok.id, "ALÇAPÃO!", "#f0a448", 2200);
        if (lowerMap) {
          const gap = Math.max(1, getSingleLayerGap(map, floors));
          const curH = getCellTerrainHeight(map, Number(targetTok.q) || 0, Number(targetTok.r) || 0);
          const lowH = getCellTerrainHeight(lowerMap, Number(targetTok.q) || 0, Number(targetTok.r) || 0);
          const dropMeters = Math.max(1, Math.round(gap + curH - lowH));
          const tokRef = tokens[targetTok.id];
          if (tokRef) {
            tokRef.mapId = lowerMap.id;
            saveTokenPatch(targetTok.id, { mapId: lowerMap.id });
            triggerTokenFall(targetTok.id, Math.max(24, dropMeters * ELEV_STEP_PX * 0.65), 480);
            window.setTimeout(() => {
              if (dropMeters >= 2) {
                const bars = getNpcBars(tokRef);
                if (bars.pvMax > 0) {
                  const nextPv = Math.max(0, bars.pvCur - dropMeters);
                  const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
                  const patch = { bars: nextBars };
                  tokRef.bars = nextBars;
                  if (nextPv <= 0) {
                    const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
                    if (!curSt.includes("down")) { curSt.push("down"); tokRef.statuses = curSt; patch.statuses = curSt; }
                  }
                  saveTokenPatch(targetTok.id, patch);
                  triggerTokenPopup(targetTok.id, `-${dropMeters} PV (QUEDA)`, "#ff8585", 2600);
                }
                triggerTokenShake([targetTok.id], 460);
              }
            }, 480);
          }
          if (typeof onCombatLog === "function") {
            onCombatLog(`🕳 ${targetTok.name || "Token"} caiu num Alçapão (${dropMeters}m → ${lowerMap.name || "layer inferior"})!`);
          }
          scheduleRender();
        } else {
          const tStats = targetTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(targetTok.sheetId) : null;
          const rd = tStats ? Math.max(0, Number(tStats.rd) || 0) : 0;
          const effDmg = Math.max(0, val - rd);
          const tokRef = tokens[targetTok.id];
          if (effDmg > 0 && tokRef) {
            const bars = getNpcBars(tokRef);
            if (bars.pvMax > 0) {
              const nextPv = Math.max(0, bars.pvCur - effDmg);
              const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
              const patch = { bars: nextBars };
              tokRef.bars = nextBars;
              if (nextPv <= 0) {
                const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
                if (!curSt.includes("down")) { curSt.push("down"); tokRef.statuses = curSt; patch.statuses = curSt; }
              }
              saveTokenPatch(targetTok.id, patch);
            }
          }
          triggerTokenShake([targetTok.id], 480);
          triggerTokenPopup(targetTok.id, `-${effDmg} PV`, "#ff8585", 2400);
          if (typeof onCombatLog === "function") {
            onCombatLog(`🕳 ${targetTok.name || "Token"} caiu num Alçapão! Dano ${val} − RD ${rd} = ${effDmg} PV.`);
          }
        }
      };

      if (!wasHiddenTrap) {
        dropThroughTrapdoor();
        return;
      }

      const dt = Math.max(1, Number(trap.dt) || 15);
      const bar = ensureTrapBar();
      bar.textContent = "";
      const ttl = document.createElement("strong");
      ttl.style.cssText = "color:#f7be45;font-size:13px;";
      ttl.textContent = "🕳 ALÇAPÃO!";
      const sub = document.createElement("div");
      sub.style.cssText = "color:#d9cbbd;font-size:11px;";
      sub.textContent = `${targetTok.name || "Token"} pisou em um chão falso! Role Esquiva (2d10 vs DT ${dt}) para saltar pro lado.`;
      const rollBtn = document.createElement("button");
      rollBtn.type = "button";
      rollBtn.className = "btn btn-primary sheets-mini-btn";
      rollBtn.textContent = "Rolar Esquiva (2d10)";
      rollBtn.addEventListener("click", () => {
        bar.hidden = true;
        const finishDodge = (total) => {
          window.setTimeout(() => {
            if (Number(total) >= dt) {
              const { cells: mapCells } = getMapCells(map);
              const tPos = { q: Number(targetTok.q) || 0, r: Number(targetTok.r) || 0 };
              const safeSide = mapCells.find((c) => {
                if (cellDistance(tPos, c, map) !== 1) return false;
                if (isCellBlocked(map, c.q, c.r)) return false;
                if (isHexOccupied(map.id, c.q, c.r, targetTok.id)) return false;
                const ot = findTrapAtCell(map, c.q, c.r, "enter");
                return !ot || ot.trap.type !== "trapdoor";
              });
              triggerTokenDodge(targetTok.id, tPos, safeSide || { q: tPos.q + 1, r: tPos.r }, 480);
              if (safeSide) {
                startTokenWalk(targetTok.id, [tPos, safeSide]);
                applyTokenMoveWithLayer(targetTok.id, tokens[targetTok.id] || targetTok, map, safeSide.q, safeSide.r, null);
              }
              triggerTokenPopup(targetTok.id, "ESQUIVOU!", "#7ce89d", 2400);
              if (typeof onCombatLog === "function") {
                onCombatLog(`✅ ${targetTok.name || "Token"} [Esquiva ${total} vs DT ${dt}] → SUCESSO! Saltou para o lado do alçapão!`);
              }
            } else {
              if (typeof onCombatLog === "function") {
                onCombatLog(`❌ ${targetTok.name || "Token"} [Esquiva ${total} vs DT ${dt}] → FALHOU!`);
              }
              dropThroughTrapdoor();
            }
          }, 1100);
        };
        if (typeof onExecuteTokenRoll === "function") {
          const p = onExecuteTokenRoll({
            tokenName: targetTok.name,
            title: `Esquiva (Alçapão · DT ${dt})`,
            formula: "2d10"
          });
          if (p && typeof p.then === "function") {
            p.then((res) => finishDodge(typeof res === "number" ? res : Number(res?.total) || 0)).catch(() => finishDodge(0));
          } else {
            finishDodge(0);
          }
        } else {
          finishDodge(0);
        }
      });
      bar.append(ttl, sub, rollBtn);
      bar.hidden = false;
      return;
    }

    // 💨 VENTO / EMPURRÃO
    if (trap.type === "push" && trap.dir) {
      pendingTrapMove = null;
      const dq = Number(trap.dir.dq) || 0;
      const dr = Number(trap.dir.dr) || 0;
      const dist = Math.max(1, Math.min(8, Number(trap.dist) || 2));
      const { cellSet } = getMapCells(map);
      const slidePath = [{ q: Number(targetTok.q) || 0, r: Number(targetTok.r) || 0 }];
      let cq = slidePath[0].q;
      let cr = slidePath[0].r;
      for (let i = 0; i < dist; i++) {
        const nq = cq + dq;
        const nr = cr + dr;
        if (!cellSet.has(`${nq},${nr}`)) break;
        if (isCellBlocked(map, nq, nr)) break;
        if (isHexOccupied(map.id, nq, nr, targetTok.id)) break;
        cq = nq;
        cr = nr;
        slidePath.push({ q: cq, r: cr });
      }
      const pFrom = livePtWorld(slidePath[0].q, slidePath[0].r, targetTok.elevation);
      const pTo = livePtWorld(cq, cr, targetTok.elevation);
      vfx.spawn("wind", pFrom, pTo);
      triggerTokenPopup(targetTok.id, "EMPURRADO!", "#c9f0ff", 1800);
      if (slidePath.length >= 2) {
        startTokenWalk(targetTok.id, slidePath);
        applyTokenMoveWithLayer(targetTok.id, tokens[targetTok.id] || targetTok, map, cq, cr, null);
      }
      if (typeof onCombatLog === "function") {
        onCombatLog(`💨 Uma rajada de vento empurrou ${targetTok.name || "Token"} (${slidePath.length - 1}t)!`);
      }
      return;
    }

    // ❄ GELO ESCORREGADIO
    if (trap.type === "slide") {
      const rem = pendingTrapMove?.remainingPath;
      const mvInfo = pendingTrapMove;
      pendingTrapMove = null;
      const startQ = Number(targetTok.q) || 0;
      const startR = Number(targetTok.r) || 0;
      const nextHint = Array.isArray(rem) && rem.length >= 2 ? rem[1] : null;
      let dq = nextHint ? Math.sign(nextHint.q - startQ) : (mvInfo ? Math.sign(mvInfo.finalQ - startQ) : 1);
      let dr = nextHint ? Math.sign(nextHint.r - startR) : (mvInfo ? Math.sign(mvInfo.finalR - startR) : 0);
      if (dq === 0 && dr === 0) dq = 1;
      const { cellSet } = getMapCells(map);
      const slidePath = [{ q: startQ, r: startR }];
      let cq = startQ;
      let cr = startR;
      for (let i = 0; i < 20; i++) {
        const nq = cq + dq;
        const nr = cr + dr;
        if (!cellSet.has(`${nq},${nr}`) || isCellBlocked(map, nq, nr) || isHexOccupied(map.id, nq, nr, targetTok.id)) break;
        cq = nq;
        cr = nr;
        slidePath.push({ q: cq, r: cr });
        const nextTr = findTrapAtCell(map, cq, cr, "enter");
        if (!nextTr || nextTr.trap.type !== "slide") break;
      }
      const pPos = livePtWorld(startQ, startR, targetTok.elevation);
      vfx.spawn("ice", pPos, pPos);
      triggerTokenPopup(targetTok.id, "ESCORREGOU!", "#96e6ff", 1800);
      if (slidePath.length >= 2) {
        startTokenWalk(targetTok.id, slidePath);
        applyTokenMoveWithLayer(targetTok.id, tokens[targetTok.id] || targetTok, map, cq, cr, null);
      }
      if (typeof onCombatLog === "function") {
        onCombatLog(`❄ ${targetTok.name || "Token"} escorregou no gelo (${slidePath.length - 1}t)!`);
      }
      return;
    }

    // 🌋 CHÃO DE LAVA (dano direto − RD, sem defesa)
    if (trap.type === "lava") {
      const tPos = livePtWorld(targetTok.q, targetTok.r, targetTok.elevation);
      vfx.spawn("fire", tPos, tPos);
      const tStats = targetTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(targetTok.sheetId) : null;
      const rd = tStats ? Math.max(0, Number(tStats.rd) || 0) : 0;
      const effDmg = Math.max(0, val - rd);
      let died = false;
      const tokRef = tokens[targetTok.id];
      if (effDmg > 0 && tokRef) {
        const bars = getNpcBars(tokRef);
        if (bars.pvMax > 0) {
          const nextPv = Math.max(0, bars.pvCur - effDmg);
          const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
          const patch = { bars: nextBars };
          tokRef.bars = nextBars;
          if (nextPv <= 0) {
            died = true;
            const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
            if (!curSt.includes("down")) { curSt.push("down"); tokRef.statuses = curSt; patch.statuses = curSt; }
          }
          saveTokenPatch(targetTok.id, patch);
        }
      }
      triggerTokenShake([targetTok.id], died ? 650 : 480);
      triggerTokenPopup(targetTok.id, died ? `-${effDmg} PV · LAVA` : `-${effDmg} PV · LAVA`, died ? "#ff5252" : "#ff8844", died ? 3200 : 2400);
      if (typeof onCombatLog === "function") {
        onCombatLog(`🌋 ${targetTok.name || "Token"} pisou na Lava! Dano ${val} − Redução de Dano ${rd} = ${effDmg} PV${died ? " · CAÍDO (X)" : ""}`);
      }
      window.setTimeout(() => resumePendingTrapMove(died), 700);
      return;
    }

    const isArrow = trap.type === "arrow_trap" && trap.origin;
    const dt = Math.max(1, Number(trap.dt) || 15);
    const oq = isArrow ? (Number(trap.origin.q) || 0) : (Number(targetTok.q) || 0);
    const or = isArrow ? (Number(trap.origin.r) || 0) : (Number(targetTok.r) || 0);
    const tq = Number(targetTok.q) || 0;
    const tr = Number(targetTok.r) || 0;
    const te = targetTok.elevation;

    if (isArrow) {
      vfx.spawn("shot", livePtWorld(oq, or, te), livePtWorld(tq, tr, te), {
        freezeAt: 0.48,
        getFrom: () => livePtWorld(oq, or, te),
        getTo: () => livePtWorld(tq, tr, te)
      });
    } else {
      const tPos = livePtWorld(tq, tr, te);
      vfx.spawn("bomb", tPos, tPos, { freezeAt: 0.48 });
    }

    if (typeof onCombatLog === "function") {
      onCombatLog(`${isArrow ? "🏹 Flecha na Parede" : "⚠ Armadilha"} disparou contra ${targetTok.name || "Token"} (Acerto ${dt} · Dano Base ${val})!`);
    }
    const fakeAttacker = {
      id: `trap_${trapId}`,
      name: isArrow ? "Flecha na Parede" : "Armadilha",
      kind: "prop",
      q: oq,
      r: or,
      elevation: te
    };
    const fakeRoll = {
      title: isArrow ? "Flecha na Parede" : "Armadilha",
      combatSkillKey: isArrow ? "arquearia" : "armas_fogo",
      dmgWeapon: val,
      dmgTal: 0,
      dmgMod: 0,
      useNaturalDmg: false,
      db: val
    };
    window.setTimeout(() => openDefenseQueue(fakeAttacker, [targetTok], fakeRoll, dt), isArrow ? 360 : 200);
  }

  // ===== Teste de Escalada (subida direta >= 3m) =====
  let pendingClimbMove = null;
  let climbModalEl = null;

  function findFirstClimbOnPath(walkPath, map) {
    return findFirstClimbOnPathPure(walkPath, map, getCellTerrainHeight);
  }

  function openClimbModal(tokenId, climbHit, map) {
    const tok = tokens[tokenId];
    if (!tok || !climbHit) {
      pendingClimbMove = null;
      return;
    }
    const { getSheetById, onExecuteTokenRoll, onCombatLog } = getContext();
    const sh = tok.sheetId && typeof getSheetById === "function" ? getSheetById(tok.sheetId) : null;
    const { atlVal, forVal, formula } = computeClimbBonusPure(sh);
    const suggestedDt = suggestClimbDtPure(climbHit.rise);

    if (!climbModalEl) {
      const bd = document.createElement("div");
      bd.id = "climb-modal";
      bd.hidden = true;
      bd.style.cssText = [
        "position:fixed",
        "inset:0",
        "z-index:3010",
        "display:flex",
        "align-items:center",
        "justify-content:center",
        "background:rgba(0,0,0,0.52)",
        "backdrop-filter:blur(4px)"
      ].join(";");
      document.body.appendChild(bd);
      climbModalEl = bd;
    }

    climbModalEl.textContent = "";
    const card = document.createElement("div");
    card.style.cssText = [
      "width:min(420px,94vw)",
      "display:flex",
      "flex-direction:column",
      "gap:11px",
      "padding:16px 18px",
      "background:linear-gradient(180deg,rgba(30,23,18,0.98) 0%,rgba(17,13,10,0.99) 100%)",
      "border:1px solid rgba(224,160,96,0.65)",
      "border-radius:12px",
      "box-shadow:0 20px 54px rgba(0,0,0,0.8)",
      "color:#f4ebe1",
      "font-size:13px"
    ].join(";");

    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:8px;";
    const ttl = document.createElement("h3");
    ttl.style.cssText = "margin:0;font-size:16px;font-weight:800;letter-spacing:0.03em;text-transform:uppercase;color:#fff1df;";
    ttl.textContent = "🧗 Teste de Escalada";
    const closeX = document.createElement("button");
    closeX.type = "button";
    closeX.className = "btn btn-ghost";
    closeX.textContent = "×";
    closeX.addEventListener("click", () => {
      climbModalEl.hidden = true;
      pendingClimbMove = null;
    });
    head.append(ttl, closeX);

    const summary = document.createElement("div");
    summary.style.cssText = "font-size:12.5px;font-weight:600;color:#fce2a6;background:rgba(245,182,66,0.09);border:1px solid rgba(245,182,66,0.25);border-left:3px solid #f5b642;border-radius:6px;padding:8px 11px;";
    summary.textContent = `${tok.name || "Token"} precisa escalar +${climbHit.rise}m (de ${climbHit.hA}m para ${climbHit.hB}m). Se falhar, cai e sofre ${climbHit.rise} PV de dano (1 PV/m).`;

    const formulaBox = document.createElement("div");
    formulaBox.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:7px;font-size:12px;";
    const fLbl = document.createElement("span");
    fLbl.style.color = "#d6c8b8";
    fLbl.textContent = `Atletismo (+${atlVal}) + Força (+${forVal})`;
    const fVal = document.createElement("strong");
    fVal.style.cssText = "font-family:ui-monospace,monospace;font-size:15px;color:#f7be45;";
    fVal.textContent = formula;
    formulaBox.append(fLbl, fVal);

    const dtWrap = document.createElement("div");
    dtWrap.style.cssText = "display:flex;flex-direction:column;gap:6px;";
    const dtLabel = document.createElement("span");
    dtLabel.style.cssText = "font-size:10px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#bcae9f;";
    dtLabel.textContent = "Dificuldade (DT definida pelo Mestre)";
    const dtRow = document.createElement("div");
    dtRow.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:6px;";
    const dtInput = document.createElement("input");
    dtInput.type = "number";
    dtInput.min = "1";
    dtInput.max = "99";
    dtInput.value = String(suggestedDt);
    dtInput.style.cssText = "height:30px;text-align:center;font-size:14px;font-weight:800;font-family:ui-monospace,monospace;background:#120e0b;color:#fff2e0;border:1px solid rgba(247,190,69,0.45);border-radius:6px;";
    const presetBtns = [];
    const syncDtBtns = () => {
      const cur = Number(dtInput.value) || 0;
      for (const pb of presetBtns) {
        pb.btn.style.background = cur === pb.val ? "linear-gradient(180deg,#cf8a4a 0%,#a56430 100%)" : "rgba(255,255,255,0.06)";
        pb.btn.style.borderColor = cur === pb.val ? "#ffd3a3" : "rgba(255,255,255,0.16)";
      }
    };
    for (const [lbl, val] of [["Fácil", 10], ["Média", 15], ["Difícil", 20], ["Extrema", 25]]) {
      const b = document.createElement("button");
      b.type = "button";
      b.style.cssText = "padding:6px 4px;border:1px solid rgba(255,255,255,0.16);border-radius:6px;background:rgba(255,255,255,0.06);color:#fff;font-size:11px;font-weight:700;cursor:pointer;";
      b.textContent = `${lbl} (${val})`;
      b.addEventListener("click", () => {
        dtInput.value = String(val);
        syncDtBtns();
      });
      presetBtns.push({ btn: b, val });
      dtRow.appendChild(b);
    }
    dtInput.addEventListener("input", syncDtBtns);
    syncDtBtns();
    dtWrap.append(dtLabel, dtRow, dtInput);

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;gap:8px;margin-top:2px;";
    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-ghost";
    cancelBtn.textContent = "Cancelar";
    cancelBtn.addEventListener("click", () => {
      climbModalEl.hidden = true;
      pendingClimbMove = null;
    });
    const okBtn = document.createElement("button");
    okBtn.type = "button";
    okBtn.className = "btn btn-primary";
    okBtn.style.cssText = "flex:1;padding:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;border-radius:8px;box-shadow:0 4px 16px rgba(214,134,64,0.45);";
    okBtn.textContent = `OK · Rolar Escalada (${formula})`;
    okBtn.addEventListener("click", () => {
      const dt = Math.max(1, Math.round(Number(dtInput.value) || suggestedDt));
      climbModalEl.hidden = true;
      const finishClimb = (total) => {
        window.setTimeout(() => {
          const liveTok = tokens[tokenId];
          if (!liveTok) { pendingClimbMove = null; return; }
          if (Number(total) >= dt) {
            // Sucesso! Sobe para toCell e continua o restante da rota (se houver outro paredão >= 3m, dispara novamente)
            const mv = pendingClimbMove;
            pendingClimbMove = null;
            triggerTokenPopup(tokenId, "ESCALOU!", "#7ce89d", 2200);
            if (typeof onCombatLog === "function") {
              onCombatLog(`🧗 ✅ ${liveTok.name || "Token"} [Escalada ${total} vs DT ${dt}] → SUCESSO! Subiu +${climbHit.rise}m!`);
            }
            const rem = mv?.remainingPath || [climbHit.toCell];
            startTokenWalk(tokenId, [climbHit.fromCell, climbHit.toCell]);
            applyTokenMoveWithLayer(tokenId, liveTok, map, climbHit.toCell.q, climbHit.toCell.r, mv?.paAfterMove ?? null);
            if (rem.length > 1) {
              const nextClimb = findFirstClimbOnPath(rem, map);
              if (nextClimb) {
                window.setTimeout(() => {
                  const subIdx = nextClimb.index;
                  const subFrom = rem[subIdx];
                  if (subIdx > 0) {
                    startTokenWalk(tokenId, rem.slice(0, subIdx + 1));
                    applyTokenMoveWithLayer(tokenId, tokens[tokenId] || liveTok, map, subFrom.q, subFrom.r, mv?.paAfterMove ?? null);
                  }
                  pendingClimbMove = {
                    tokenId,
                    map,
                    remainingPath: rem.slice(subIdx + 1),
                    paAfterMove: mv?.paAfterMove ?? null
                  };
                  openClimbModal(tokenId, nextClimb, map);
                }, 420);
              } else {
                const dest = rem[rem.length - 1];
                window.setTimeout(() => {
                  startTokenWalk(tokenId, rem);
                  applyTokenMoveWithLayer(tokenId, tokens[tokenId] || liveTok, map, dest.q, dest.r, mv?.paAfterMove ?? null);
                }, 380);
              }
            }
          } else {
            // Falha! Cai de volta pro chão e toma 1 PV/m de dano de queda
            pendingClimbMove = null;
            const dmg = Math.max(1, climbHit.rise);
            triggerTokenFall(tokenId, Math.max(24, dmg * ELEV_STEP_PX * 0.65), 480);
            window.setTimeout(() => {
              const partKey = pickRandomFallPart(liveTok);
              const partLabel = BODY_PART_LABELS[partKey] || "Corpo";
              applySheetPartDamage(liveTok, partKey, dmg);
              const bars = getNpcBars(liveTok);
              let died = false;
              if (bars.pvMax > 0) {
                const nextPv = Math.max(0, bars.pvCur - dmg);
                const nextBars = { ...(liveTok.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
                const patch = { bars: nextBars };
                liveTok.bars = nextBars;
                if ((liveTok.sheetId && liveTok.kind !== "prop") ? isTokenVitalDown(liveTok) : (nextPv <= 0)) {
                  died = true;
                  const curSt = Array.isArray(liveTok.statuses) ? [...liveTok.statuses] : [];
                  if (!curSt.includes("down")) { curSt.push("down"); liveTok.statuses = curSt; patch.statuses = curSt; }
                }
                saveTokenPatch(tokenId, patch);
              } else if (liveTok.sheetId && liveTok.kind !== "prop" && isTokenVitalDown(liveTok)) {
                died = true;
                const curSt = Array.isArray(liveTok.statuses) ? [...liveTok.statuses] : [];
                if (!curSt.includes("down")) { curSt.push("down"); liveTok.statuses = curSt; saveTokenPatch(tokenId, { statuses: curSt }); }
              }
              triggerTokenShake([tokenId], died ? 650 : 480);
              triggerTokenPopup(tokenId, died ? `-${dmg} PV · ${partLabel} · CAÍDO` : `-${dmg} PV · ${partLabel} (QUEDA)`, died ? "#ff5252" : "#ff8585", died ? 3400 : 2800);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🧗 ❌ ${liveTok.name || "Token"} [Escalada ${total} vs DT ${dt}] → FALHOU! Caiu ${dmg}m e sofreu ${dmg} PV de dano em ${partLabel}${died ? " · CAÍDO (X)" : ""}!`);
              }
            }, 480);
          }
          scheduleRender();
        }, 1100);
      };
      if (typeof onExecuteTokenRoll === "function") {
        const p = onExecuteTokenRoll({
          tokenName: tok.name,
          title: `Escalada (+${climbHit.rise}m · DT ${dt})`,
          formula
        });
        if (p && typeof p.then === "function") {
          p.then((res) => finishClimb(typeof res === "number" ? res : Number(res?.total) || 0)).catch(() => finishClimb(0));
        } else {
          finishClimb(0);
        }
      } else {
        finishClimb(0);
      }
    });
    actions.append(cancelBtn, okBtn);

    card.append(head, summary, formulaBox, dtWrap, actions);
    climbModalEl.appendChild(card);
    climbModalEl.hidden = false;
  }

  // ===== Parar Movimento na Zona de Controle (passar direto por inimigo com >= 1 DC) =====
  let zocStopQueue = [];
  let zocStopBarEl = null;
  let pendingZocStopMove = null;

  function resumePendingZocStopMove() {
    if (!pendingZocStopMove) return;
    if (zocStopQueue.length > 0) return;
    const mv = pendingZocStopMove;
    pendingZocStopMove = null;
    const tok = tokens[mv.tokenId];
    if (!tok || (Array.isArray(tok.statuses) && tok.statuses.includes("down"))) return;
    if (Array.isArray(mv.remainingPath) && mv.remainingPath.length >= 2) {
      startTokenWalk(mv.tokenId, mv.remainingPath);
    } else {
      startTokenWalk(mv.tokenId, [{ q: Number(tok.q) || 0, r: Number(tok.r) || 0 }, { q: mv.finalQ, r: mv.finalR }]);
    }
    applyTokenMoveWithLayer(mv.tokenId, tok, mv.map, mv.finalQ, mv.finalR, mv.paAfterMove);
    scheduleRender();
  }

  function ensureZocStopBar() {
    if (zocStopBarEl) return zocStopBarEl;
    const host = canvas?.parentElement || document.body;
    const el = document.createElement("div");
    el.id = "zoc-stop-bar";
    el.hidden = true;
    el.style.cssText = [
      "position:absolute",
      "bottom:18px",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:2610",
      "display:flex",
      "flex-direction:column",
      "gap:6px",
      "min-width:290px",
      "max-width:92%",
      "padding:10px 14px",
      "background:linear-gradient(180deg,#2d1f18 0%,#19120e 100%)",
      "border:1px solid #e6a944",
      "border-radius:8px",
      "box-shadow:0 8px 28px rgba(0,0,0,0.7)",
      "color:#f7ece0",
      "font-size:12px"
    ].join(";");
    host.appendChild(el);
    zocStopBarEl = el;
    return el;
  }

  function closeZocStopBar() {
    if (zocStopBarEl) zocStopBarEl.hidden = true;
  }

  function openZocStopQueue(enemies, moverTok, map) {
    if (!Array.isArray(enemies) || enemies.length === 0 || !moverTok) return;
    const filtered = enemies.filter((e) => e && String(e.id) !== String(moverTok.id) && getTokenEffectiveDc(e).hasZoc);
    if (filtered.length === 0) {
      resumePendingZocStopMove();
      return;
    }
    zocStopQueue = filtered.map((e) => ({ enemyTok: e, moverTok, map }));
    showNextZocStop();
  }

  function showNextZocStop() {
    if (zocStopQueue.length === 0) {
      closeZocStopBar();
      resumePendingZocStopMove();
      return;
    }
    const { enemyTok, moverTok } = zocStopQueue.shift();
    const liveEnemy = tokens[enemyTok.id] ? { id: enemyTok.id, ...tokens[enemyTok.id] } : enemyTok;
    const liveMover = tokens[moverTok.id] ? { id: moverTok.id, ...tokens[moverTok.id] } : moverTok;
    if (!liveEnemy || !liveMover || !getTokenEffectiveDc(liveEnemy).hasZoc) {
      showNextZocStop();
      return;
    }

    const { getSheetById, onExecuteTokenRoll, onCombatLog, rollExpr } = getContext();
    const readSkill = (sh, k) => {
      const s = sh?.skills?.[k];
      return s ? (Number(s.base) || 0) + (Number(s.mod) || 0) : 0;
    };
    const readAttr = (sh, k) => {
      const a = sh?.attrs?.[k];
      return a ? (Number(a.base) || 0) + (Number(a.mod) || 0) : 0;
    };
    const enemySh = liveEnemy.sheetId && typeof getSheetById === "function" ? getSheetById(liveEnemy.sheetId) : null;
    const moverSh = liveMover.sheetId && typeof getSheetById === "function" ? getSheetById(liveMover.sheetId) : null;
    const desBonus = readSkill(enemySh, "desarmado");
    const enemyAtlAgi = readSkill(enemySh, "atletismo") + readAttr(enemySh, "agi");
    const moverAtlAgi = readSkill(moverSh, "atletismo") + readAttr(moverSh, "agi");

    const fmtBonus = (n) => (n >= 0 ? `+${n}` : String(n));
    const bar = ensureZocStopBar();
    bar.textContent = "";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    const title = document.createElement("strong");
    title.style.cssText = "color:#f7be45;font-size:13px;letter-spacing:0.03em;";
    title.textContent = "🛑 PARAR MOVIMENTO (1 DC)";
    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "btn btn-ghost sheets-mini-btn";
    skipBtn.textContent = "× Deixar passar";
    skipBtn.addEventListener("click", () => {
      closeZocStopBar();
      if (zocStopQueue.length > 0) window.setTimeout(() => showNextZocStop(), 120);
      else resumePendingZocStopMove();
    });
    head.append(title, skipBtn);

    const sub = document.createElement("div");
    sub.style.cssText = "color:#d9cbbd;font-size:11px;";
    sub.textContent = `${liveEnemy.name || "Inimigo"} pode gastar 1 DC para tentar interromper ${liveMover.name || "alvo"} na entrada da Zona de Controle (vs Atletismo+Agi ${fmtBonus(moverAtlAgi)}).`;

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;";

    const runContest = async (mode) => {
      closeZocStopBar();
      // Desconta 1 DC do personagem que tenta parar
      const dcInfo = getTokenEffectiveDc(liveEnemy);
      if (dcInfo.dcMax > 0) {
        const nextDc = Math.max(0, dcInfo.dcCur - 1);
        if (liveEnemy.kind === "npc") {
          const nextBars = { ...(liveEnemy.bars || {}), dcCur: nextDc, dcMax: dcInfo.dcMax };
          if (tokens[liveEnemy.id]) tokens[liveEnemy.id].bars = nextBars;
          saveTokenPatch(liveEnemy.id, { bars: nextBars });
        } else if (tokens[liveEnemy.id]) {
          tokens[liveEnemy.id].dcCur = nextDc;
          saveTokenPatch(liveEnemy.id, { dcCur: nextDc });
        }
        triggerTokenPopup(liveEnemy.id, "-1 DC", "#e6b94c", 1400);
      }

      const bBonus = mode === "desarmado" ? desBonus : enemyAtlAgi;
      const bLabel = mode === "desarmado" ? "Acerto Desarmado" : "Atletismo + Agi";
      const bExpr = bBonus !== 0 ? `2d10${fmtBonus(bBonus)}` : "2d10";
      const mExpr = moverAtlAgi !== 0 ? `2d10${fmtBonus(moverAtlAgi)}` : "2d10";

      let bTotal = null;
      let mTotal = null;
      if (typeof onExecuteTokenRoll === "function") {
        const pB = onExecuteTokenRoll({
          tokenName: liveEnemy.name,
          title: `Parar Movimento (${bLabel}) → ${liveMover.name}`,
          formula: bExpr,
          costPm: 0,
          costPe: 0,
          costDc: liveEnemy.kind === "player" ? 1 : 0,
          costPa: 0
        });
        const pM = onExecuteTokenRoll({
          tokenName: liveMover.name,
          title: `Resistir Parada (Atletismo + Agi) vs ${liveEnemy.name}`,
          formula: mExpr,
          costPm: 0,
          costPe: 0,
          costDc: 0,
          costPa: 0
        });
        const [resB, resM] = await Promise.all([
          pB && typeof pB.then === "function" ? pB.catch(() => null) : null,
          pM && typeof pM.then === "function" ? pM.catch(() => null) : null
        ]);
        if (resB && Number.isFinite(Number(resB.total))) bTotal = Number(resB.total);
        if (resM && Number.isFinite(Number(resM.total))) mTotal = Number(resM.total);
      }
      if (bTotal === null && typeof rollExpr === "function") bTotal = Number(rollExpr(bExpr)?.total);
      if (mTotal === null && typeof rollExpr === "function") mTotal = Number(rollExpr(mExpr)?.total);
      if (!Number.isFinite(bTotal)) bTotal = 10 + bBonus;
      if (!Number.isFinite(mTotal)) mTotal = 10 + moverAtlAgi;

      window.setTimeout(() => {
        if (bTotal > mTotal) {
          // Interrompe o movimento exatamente no ponto de entrada da ZoC!
          zocStopQueue = [];
          pendingZocStopMove = null;
          triggerTokenShake([liveMover.id], 460);
          triggerTokenPopup(liveMover.id, "🛑 PARADO!", "#ff8a65", 2600);
          if (typeof onCombatLog === "function") {
            onCombatLog(`🛑 ${liveEnemy.name || "Inimigo"} [${bLabel}: ${bTotal}] superou ${liveMover.name || "alvo"} [Atletismo+Agi: ${mTotal}] e PAROU o movimento na Zona de Controle!`);
          }
        } else {
          triggerTokenPopup(liveMover.id, "💨 PASSOU!", "#7ce89d", 2000);
          if (typeof onCombatLog === "function") {
            onCombatLog(`💨 ${liveMover.name || "Alvo"} [Atletismo+Agi: ${mTotal}] superou ${liveEnemy.name || "inimigo"} [${bLabel}: ${bTotal}] e seguiu movimento!`);
          }
          if (zocStopQueue.length > 0) window.setTimeout(() => showNextZocStop(), 180);
          else resumePendingZocStopMove();
        }
        scheduleRender();
      }, 950);
    };

    const desBtn = document.createElement("button");
    desBtn.type = "button";
    desBtn.className = "btn btn-primary sheets-mini-btn";
    desBtn.style.cssText = "font-size:11px;padding:4px 9px;";
    desBtn.textContent = `👊 Desarmado (${fmtBonus(desBonus)}) · 1 DC`;
    desBtn.addEventListener("click", () => runContest("desarmado"));

    const atlBtn = document.createElement("button");
    atlBtn.type = "button";
    atlBtn.className = "btn btn-primary sheets-mini-btn";
    atlBtn.style.cssText = "font-size:11px;padding:4px 9px;background:#2f6c8a;border-color:#5bb5de;";
    atlBtn.textContent = `🏃 Atletismo+Agi (${fmtBonus(enemyAtlAgi)}) · 1 DC`;
    atlBtn.addEventListener("click", () => runContest("atletismo"));

    actions.append(desBtn, atlBtn);
    bar.append(head, sub, actions);
    bar.hidden = false;
  }

  // ===== Ataque de Oportunidade (quando um token sai de 1m com Move normal) =====
  let oppQueue = [];
  let oppBarEl = null;
  let pendingOppMove = null;

  function resumePendingOppMove(targetDied = false) {
    if (!pendingOppMove) return;
    if (oppQueue.length > 0 && !targetDied) return;
    const mv = pendingOppMove;
    pendingOppMove = null;
    if (targetDied) return;
    const tok = tokens[mv.tokenId];
    if (!tok || (Array.isArray(tok.statuses) && tok.statuses.includes("down"))) return;
    if (Array.isArray(mv.remainingPath) && mv.remainingPath.length >= 2) {
      startTokenWalk(mv.tokenId, mv.remainingPath);
    } else {
      startTokenWalk(mv.tokenId, [{ q: Number(tok.q) || 0, r: Number(tok.r) || 0 }, { q: mv.finalQ, r: mv.finalR }]);
    }
    applyTokenMoveWithLayer(mv.tokenId, tok, mv.map, mv.finalQ, mv.finalR, mv.paAfterMove);
    scheduleRender();
  }

  function ensureOppBar() {
    if (oppBarEl) return oppBarEl;
    const host = canvas?.parentElement || document.body;
    const el = document.createElement("div");
    el.id = "opp-prompt-bar";
    el.hidden = true;
    el.style.cssText = [
      "position:absolute",
      "bottom:18px",
      "left:50%",
      "transform:translateX(-50%)",
      "z-index:2600",
      "display:flex",
      "flex-direction:column",
      "gap:6px",
      "min-width:260px",
      "max-width:92%",
      "padding:10px 14px",
      "background:linear-gradient(180deg,#2a1f16 0%,#1a130e 100%)",
      "border:1px solid #e6a944",
      "border-radius:8px",
      "box-shadow:0 8px 28px rgba(0,0,0,0.68)",
      "color:#f7ece0",
      "font-size:12px"
    ].join(";");
    host.appendChild(el);
    oppBarEl = el;
    return el;
  }

  function closeOppBar() {
    if (oppBarEl) oppBarEl.hidden = true;
  }

  function openOpportunityQueue(enemies, moverTok, map) {
    if (!Array.isArray(enemies) || enemies.length === 0 || !moverTok) return;
    const filtered = enemies.filter((e) => e && String(e.id) !== String(moverTok.id));
    if (filtered.length === 0) return;
    oppQueue = filtered.map((e) => ({ enemyTok: e, moverTok, map }));
    showNextOpportunity();
  }

  function showNextOpportunity() {
    if (oppQueue.length === 0) {
      closeOppBar();
      return;
    }
    const { enemyTok, moverTok, map } = oppQueue.shift();
    const liveEnemy = tokens[enemyTok.id] ? { id: enemyTok.id, ...tokens[enemyTok.id] } : enemyTok;
    const liveMover = tokens[moverTok.id] ? { id: moverTok.id, ...tokens[moverTok.id] } : moverTok;
    if (!liveEnemy || !liveMover) {
      showNextOpportunity();
      return;
    }

    const bar = ensureOppBar();
    bar.textContent = "";

    const head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;";
    const title = document.createElement("strong");
    title.style.cssText = "color:#f7be45;font-size:13px;letter-spacing:0.03em;";
    title.textContent = "⚡ ATAQUE DE OPORTUNIDADE";
    const skipBtn = document.createElement("button");
    skipBtn.type = "button";
    skipBtn.className = "btn btn-ghost sheets-mini-btn";
    skipBtn.textContent = "× Pular";
    skipBtn.addEventListener("click", () => {
      closeOppBar();
      if (oppQueue.length > 0) window.setTimeout(() => showNextOpportunity(), 120);
      else resumePendingOppMove(false);
    });
    head.append(title, skipBtn);

    const sub = document.createElement("div");
    sub.style.cssText = "color:#d9cbbd;font-size:11px;";
    sub.textContent = `${liveEnemy.name || "Inimigo"} pode realizar um Acerto livre (0 PA) contra ${liveMover.name || "alvo"}.`;

    const actions = document.createElement("div");
    actions.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:2px;";

    const savedRolls = getRollsArray(liveEnemy);
    const oppRolls = savedRolls.length > 0
      ? savedRolls
      : [{ title: "Golpe Básico", formula: "2d10", useNaturalDmg: true, combatSkillKey: "desarmado", vfx: "slam", costDc: 1, costPa: 0 }];

    for (const r of oppRolls) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary sheets-mini-btn";
      btn.textContent = `${r.title} · ${r.formula}`;
      btn.addEventListener("click", () => {
        closeOppBar();
        const { onExecuteTokenRoll } = getContext();
        const livePtWorld = (q, rr, elev = 0) => {
          const lm = getActiveMap() || map;
          const isI = isIsoMode(lm);
          const effT = isI ? getEffectiveCamAngles(lm).tilt : 1;
          const eP = isI ? Math.sqrt(Math.max(0, 1 - effT * effT)) / Math.sqrt(0.75) : 0;
          const p = cellToPlane(Number(q) || 0, Number(rr) || 0, lm);
          const w = planeToWorld(p.x, p.y, lm);
          const th = getCellTerrainHeight(lm, Number(q) || 0, Number(rr) || 0);
          const el = isI ? clampElevation(elev) + th : 0;
          return { x: w.x, y: w.y - el * ELEV_STEP_PX * eP - (isI ? 14 : 0) };
        };
        const fq = liveEnemy.q; const fr = liveEnemy.r; const fe = liveEnemy.elevation;
        const tq = liveMover.q; const tr = liveMover.r; const te = liveMover.elevation;
        if (r.vfx) {
          vfx.spawn(r.vfx, livePtWorld(fq, fr, fe), livePtWorld(tq, tr, te), {
            freezeAt: 0.48,
            getFrom: () => livePtWorld(fq, fr, fe),
            getTo: () => livePtWorld(tq, tr, te)
          });
        }
        // Oportunidade gasta 1 DC se o atacante tiver pool de DC (não gasta PA)
        const eRef = tokens[liveEnemy.id];
        if (eRef && eRef.kind === "npc") {
          const nb = getNpcBars(eRef);
          if (nb.dcMax > 0 && nb.dcCur > 0) {
            const nextBars = { ...(eRef.bars || {}), dcCur: Math.max(0, nb.dcCur - 1), dcMax: nb.dcMax };
            eRef.bars = nextBars;
            saveTokenPatch(liveEnemy.id, { bars: nextBars });
            triggerTokenPopup(liveEnemy.id, "-1 DC", "#e6b94c", 1400);
          }
        }
        if (typeof onExecuteTokenRoll === "function") {
          const rollPromise = onExecuteTokenRoll({
            tokenName: liveEnemy.name,
            title: `[Oportunidade] ${r.title} → ${liveMover.name}`,
            formula: r.formula
          });
          if (rollPromise && typeof rollPromise.then === "function") {
            rollPromise.then((res) => {
              const acVal = typeof res === "number" ? res : Number(res?.total);
              if (Number.isFinite(acVal)) {
                const critHit = isRollCritical(res);
                window.setTimeout(() => {
                  openDefenseQueue(liveEnemy, [liveMover], r, acVal, "body", critHit);
                }, 550);
              }
            }).catch(() => {});
          }
        }
      });
      actions.appendChild(btn);
    }

    bar.append(head, sub, actions);
    bar.hidden = false;
  }

  // ===== Loop de Defesa (Acerto → Defesa → MS / DE → PV / DC / X) =====
  const defensePromptBar = document.getElementById("defense-prompt-bar");
  const defensePromptYesBtn = document.getElementById("defense-prompt-yes-btn");
  const defensePromptNoBtn = document.getElementById("defense-prompt-no-btn");
  const defenseModal = document.getElementById("defense-modal");
  const defenseTitleEl = document.getElementById("defense-modal-title");
  const defenseSummaryEl = document.getElementById("defense-summary");
  const defenseSkipBtn = document.getElementById("defense-skip-btn");
  const defDbInput = document.getElementById("def-db-input");
  const defRdInput = document.getElementById("def-rd-input");
  const defEqInput = document.getElementById("def-eq-input");
  const defFormulaInput = document.getElementById("def-formula-input");
  const defenseActionsGrid = document.getElementById("defense-actions-grid");
  const defenseActionNote = document.getElementById("defense-action-note");
  const defenseBoostWrap = document.getElementById("defense-boost-wrap");
  const defenseBoostCheck = document.getElementById("defense-boost-check");
  const defenseBoostText = document.getElementById("defense-boost-text");
  const defenseRollBtn = document.getElementById("defense-roll-btn");

  let defenseQueue = [];
  let activeDefenseCtx = null;
  let selectedDefAction = "dodge";

  function applySheetPartDamage(targetTok, partKey, dmgAmt) {
    const amt = Math.max(0, Math.round(Number(dmgAmt) || 0));
    if (!targetTok || !targetTok.sheetId || amt <= 0) return;
    const effPart = BODY_PART_LABELS[partKey] ? partKey : "body";
    const { getSheetById, onUpdateSheetHealthPart } = getContext();
    if (typeof getSheetById !== "function" || typeof onUpdateSheetHealthPart !== "function") return;
    const sh = getSheetById(targetTok.sheetId);
    const curPart = sh?.health?.parts?.[effPart] || {};
    const curMax = Math.max(0, Math.round(Number(curPart.pvMax) || 0));
    if (curMax <= 0) return;
    const nextCur = Math.max(0, Math.round(Number(curPart.pvCur) || 0) - amt);
    onUpdateSheetHealthPart(targetTok.sheetId, effPart, nextCur, curMax, true);
    refreshTokenBodyPopoverFromSheet(targetTok.sheetId);
  }

  function isRollCritical(rollRes) {
    const rolls = Array.isArray(rollRes?.rolls) ? rollRes.rolls : [];
    return rolls.length > 0 && rolls.every((d) => d && Number(d.sides) >= 2 && Number(d.value) === Number(d.sides));
  }

  function openDefenseQueue(attackerTok, targetList, rollDef, acTotal, targetPart = "body", isCrit = false) {
    if (!defenseModal || !Array.isArray(targetList) || targetList.length === 0) return;
    const effPart = BODY_PART_LABELS[targetPart] ? targetPart : (BODY_PART_LABELS[rollDef?.targetPart] ? rollDef.targetPart : "body");
    defenseQueue = targetList.map((t) => ({ attackerTok, targetTok: t, rollDef, acTotal, targetPart: effPart, isCrit: Boolean(isCrit) }));
    showNextDefensePrompt();
  }

  function positionDefensePrompt(attackerTok, targetTok) {
    if (!defensePromptBar) return;
    const map = getActiveMap();
    const wrapRect = canvasWrap ? canvasWrap.getBoundingClientRect() : null;
    if (!map || !wrapRect) {
      defensePromptBar.style.left = `${window.innerWidth / 2}px`;
      defensePromptBar.style.top = `${window.innerHeight / 2 - 20}px`;
      return;
    }
    const isIso = isIsoMode(map);
    const effTilt = isIso ? getEffectiveCamAngles(map).tilt : 1;
    const elevProj = isIso ? Math.sqrt(Math.max(0, 1 - effTilt * effTilt)) / Math.sqrt(0.75) : 0;
    const toScreen = (tk) => {
      const p = cellToPlane(Number(tk.q) || 0, Number(tk.r) || 0, map);
      const w = planeToWorld(p.x, p.y, map);
      const th = getCellTerrainHeight(map, Number(tk.q) || 0, Number(tk.r) || 0);
      const el = isIso ? clampElevation(tk.elevation) + th : 0;
      const wy = w.y - el * ELEV_STEP_PX * elevProj - (isIso ? 14 : 0);
      return {
        x: wrapRect.left + wrapRect.width / 2 + (w.x - camX) * zoom,
        y: wrapRect.top + wrapRect.height / 2 + (wy - camY) * zoom
      };
    };
    const sA = toScreen(attackerTok);
    const sB = toScreen(targetTok);
    const mx = Math.max(80, Math.min(window.innerWidth - 80, (sA.x + sB.x) / 2));
    const my = Math.max(60, Math.min(window.innerHeight - 60, (sA.y + sB.y) / 2 - 18));
    defensePromptBar.style.left = `${mx}px`;
    defensePromptBar.style.top = `${my}px`;
  }

  function showNextDefensePrompt() {
    if (!defenseModal) return;
    if (defenseQueue.length === 0) {
      defenseModal.hidden = true;
      if (defensePromptBar) defensePromptBar.hidden = true;
      activeDefenseCtx = null;
      return;
    }
    const ctxDef = defenseQueue.shift();
    activeDefenseCtx = ctxDef;
    const { attackerTok, targetTok, rollDef, acTotal, targetPart = "body", isCrit = false } = ctxDef;
    const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
    const flankInfo = isTokenFlanked(targetTok, getActiveMap());
    const isFlanked = Boolean(flankInfo.flanked);
    ctxDef.isFlanked = isFlanked;
    const baseDefDc = isFlanked ? 2 : 1;
    const { getSheetById, getSheetStatsById } = getContext();
    const atkSheet = attackerTok.sheetId && typeof getSheetById === "function" ? getSheetById(attackerTok.sheetId) : null;
    const atkStats = attackerTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(attackerTok.sheetId) : null;
    const defSheet = targetTok.sheetId && typeof getSheetById === "function" ? getSheetById(targetTok.sheetId) : null;
    const defStats = targetTok.sheetId && typeof getSheetStatsById === "function" ? getSheetStatsById(targetTok.sheetId) : null;

    // Resolve DB real do roll: Arma + DN (se permitido pela perícia e marcado) + Tal/Sob + Extra (retrocompatível com lookup de arma na ficha)
    let estDb = 0;
    const allowDn = skillAllowsNaturalDmg(rollDef?.combatSkillKey);
    const hasSplitDmg = rollDef && (rollDef.dmgWeapon !== undefined || rollDef.dmgTal !== undefined || rollDef.dmgMod !== undefined || rollDef.useNaturalDmg !== undefined);
    if (hasSplitDmg) {
      const dnVal = (allowDn && rollDef.useNaturalDmg && atkStats) ? Math.max(0, Number(atkStats.dn) || 0) : 0;
      const weaponVal = Math.max(0, Number(rollDef.dmgWeapon) || 0);
      estDb = Math.max(0, weaponVal + dnVal + (Number(rollDef.dmgTal) || 0) + (Number(rollDef.dmgMod) || 0));
    } else {
      estDb = Number(rollDef?.db) || 0;
    }
    if (estDb <= 0 && rollDef?.dmgRaw) {
      const m = String(rollDef.dmgRaw).match(/\d+/);
      if (m) estDb = parseInt(m[0], 10) || 0;
    }
    if (estDb <= 0 && !rollDef?.useNaturalDmg && atkSheet?.equipment?.items && rollDef?.title) {
      const rName = String(rollDef.title).toLowerCase().trim();
      const eqArr = Object.values(atkSheet.equipment.items);
      const matched = eqArr.find((it) => it && it.cat === "weapon" && it.name && (rName === String(it.name).toLowerCase().trim() || rName.includes(String(it.name).toLowerCase().trim())));
      if (matched && matched.dmg) {
        const m = String(matched.dmg).match(/\d+/);
        if (m) estDb = parseInt(m[0], 10) || 0;
      }
    }
    if (rollDef?.isPushManeuver || rollDef?.isGrappleAttempt) {
      estDb = 0;
    } else if (estDb <= 0 && allowDn) {
      estDb = atkStats ? Math.max(0, Number(atkStats.dn) || 0) : 6;
    }
    let critNote = "";
    if (isCrit && !rollDef?.isPushManeuver && !rollDef?.isGrappleAttempt && estDb > 0) {
      const bonusOnly = hasSplitDmg ? ((Number(rollDef.dmgTal) || 0) + (Number(rollDef.dmgMod) || 0)) : 0;
      const pureBase = Math.max(0, estDb - bonusOnly);
      const critBase = Math.round(pureBase * 1.5);
      estDb = Math.max(0, critBase + bonusOnly);
      critNote = ` · 💥 CRÍTICO! (Base ${pureBase}×1.5=${critBase}${bonusOnly ? `${bonusOnly >= 0 ? `+${bonusOnly}` : bonusOnly}` : ""})`;
    }
    const partObjRd = defSheet?.health?.parts?.[targetPart];
    const estRd = partObjRd && partObjRd.rdBase !== undefined
      ? Math.max(0, (Number(partObjRd.rdBase) || 0) + (Number(defSheet?.health?.rdMod) || 0))
      : (defStats ? Math.max(0, Number(defStats.rd) || 0) : 0);
    const estEq = defSheet?.health ? Math.max(0, Number(defSheet.health.eqBase) || 0) + (Number(defSheet.health.eqMod) || 0) : 0;
    const defBars = (targetTok.kind === "npc" || targetTok.kind === "prop") ? getNpcBars(targetTok) : null;
    const dcCur = targetTok.kind === "prop"
      ? 0
      : (defBars && defBars.dcMax > 0
        ? Math.max(0, defBars.dcCur)
        : (targetTok.dcCur !== undefined ? Math.max(0, Number(targetTok.dcCur) || 0) : (defStats ? Number(defStats.dcMax) || 1 : 1)));
    const hasDc = targetTok.kind === "prop" ? false : dcCur > 0;

    const flankTag = isFlanked ? " · FLANQUEADO (+1 DC)" : "";
    defenseTitleEl.textContent = (!rollDef?.isPushManeuver && !rollDef?.isGrappleAttempt)
      ? `Defesa · ${targetTok.name} [${partLabel}]${isCrit ? " 💥" : ""}${isFlanked ? " ⚔" : ""}`
      : `Defesa · ${targetTok.name}${isFlanked ? " ⚔" : ""}`;
    defenseSummaryEl.textContent = rollDef?.isGrappleAttempt
      ? `${attackerTok.name} tentou Agarrar — Acerto: ${acTotal} (sem dano · se acertar, Teste Resistido Desarmado + Força ± Tamanho)${flankTag}`
      : rollDef?.isPushManeuver
        ? `${attackerTok.name} tentou Empurrar — Acerto: ${acTotal} (sem dano · empurra pela diferença de Força, mín. 1m)${flankTag}`
        : `${attackerTok.name} usou ${rollDef?.title || "Acerto"} [${partLabel}] — Acerto: ${acTotal} · Dano Base ${estDb} − Redução de Dano ${estRd} = ${Math.max(0, estDb - estRd)}${critNote}${flankTag}`;
    if (defDbInput) defDbInput.value = String(estDb);
    if (defRdInput) defRdInput.value = String(estRd);
    if (defEqInput) defEqInput.value = String(estEq);
    if (defFormulaInput) defFormulaInput.value = "2d10";

    selectedDefAction = "dodge";
    if (defenseActionsGrid) {
      defenseActionsGrid.innerHTML = "";
      const buttons = [];
      for (const act of DEFENSIVE_ACTIONS) {
        if (act.key === "bare") continue;
        const b = document.createElement("button");
        b.type = "button";
        b.className = `defense-act-btn${act.key === selectedDefAction ? " is-active" : ""}`;
        b.textContent = act.label;
        b.title = act.note;
        b.addEventListener("click", () => {
          selectedDefAction = act.key;
          for (const x of buttons) x.el.classList.toggle("is-active", x.key === selectedDefAction);
          if (defenseActionNote) {
            const bNote = act.note || "";
            defenseActionNote.textContent = isFlanked
              ? `${bNote}${bNote ? " · " : ""}⚔ Flanqueado: Defesa Ativa consome +1 DC (${baseDefDc} DC no total).`
              : bNote;
          }
        });
        buttons.push({ key: act.key, el: b });
        defenseActionsGrid.appendChild(b);
      }
      const curDefAct = DEFENSIVE_ACTIONS.find((a) => a.key === selectedDefAction);
      if (defenseActionNote) {
        const baseNote = curDefAct ? curDefAct.note : "";
        defenseActionNote.textContent = isFlanked
          ? `${baseNote}${baseNote ? " · " : ""}⚔ Flanqueado: Defesa Ativa consome +1 DC (${baseDefDc} DC no total).`
          : baseNote;
      }
    }

    if (defenseBoostWrap) {
      const canBoost = hasDc && dcCur >= (baseDefDc + 1) && selectedDefAction !== "bare";
      defenseBoostWrap.hidden = !canBoost;
      if (defenseBoostCheck) defenseBoostCheck.checked = false;
      if (defenseBoostText && canBoost) defenseBoostText.textContent = `Gastar +1 DC para +1d10 na Defesa (DC: ${dcCur})`;
    }

    // Defesa Nua (0 DC): não abre janela nem pergunta "Defender?", recebe Dano Base − Redução de Dano direto!
    if (!hasDc) {
      if (defensePromptBar) defensePromptBar.hidden = true;
      defenseModal.hidden = true;
      acceptDirectHit(true);
      return;
    }

    // Primeiro exibe apenas o botão flutuante "Defender?" + "×" acima do efeito paralisado
    defenseModal.hidden = true;
    if (defensePromptYesBtn) {
      defensePromptYesBtn.textContent = isFlanked ? "⚔ Defender? (+1 DC)" : "Defender?";
    }
    if (defensePromptBar) {
      positionDefensePrompt(attackerTok, targetTok);
      defensePromptBar.hidden = false;
    } else {
      defenseModal.hidden = false;
    }
  }

  let grappleContestModalEl = null;

  function clearGrapplePair(idA, idB) {
    if (idA && tokens[idA]) {
      delete tokens[idA].grapple;
      saveTokenPatch(idA, { grapple: null });
    }
    if (idB && tokens[idB]) {
      delete tokens[idB].grapple;
      saveTokenPatch(idB, { grapple: null });
    }
    scheduleRender();
  }

  function setGrapplePair(attackerId, defenderId, part = "body") {
    if (!attackerId || !defenderId) return;
    const safePart = GRAPPLE_BODY_PARTS.some((p) => p.key === part) ? part : "body";
    if (tokens[attackerId]) {
      tokens[attackerId].grapple = { role: "attacker", partnerId: defenderId, part: safePart };
      saveTokenPatch(attackerId, { grapple: { role: "attacker", partnerId: defenderId, part: safePart } });
    }
    if (tokens[defenderId]) {
      tokens[defenderId].grapple = { role: "defender", partnerId: attackerId, part: safePart };
      saveTokenPatch(defenderId, { grapple: { role: "defender", partnerId: attackerId, part: safePart } });
    }
    scheduleRender();
  }

  function openGrappleContestModal(attackerTok, defenderTok, mode = "initiate") {
    const atkLive = tokens[attackerTok.id] ? { id: attackerTok.id, ...tokens[attackerTok.id] } : attackerTok;
    const defLive = tokens[defenderTok.id] ? { id: defenderTok.id, ...tokens[defenderTok.id] } : defenderTok;
    const { getSheetById: getShG, onExecuteTokenRoll, onCombatLog } = getContext();
    const atkSh = atkLive.sheetId && typeof getShG === "function" ? getShG(atkLive.sheetId) : null;
    const defSh = defLive.sheetId && typeof getShG === "function" ? getShG(defLive.sheetId) : null;
    let chosenPart = "body";

    if (!grappleContestModalEl) {
      const bd = document.createElement("div");
      bd.id = "grapple-modal";
      bd.hidden = true;
      bd.style.cssText = "position:fixed;inset:0;z-index:3015;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.45);";
      document.body.appendChild(bd);
      grappleContestModalEl = bd;
    }

    const renderCard = () => {
      const isPart = mode === "initiate" && chosenPart !== "body";
      const aStat = computeGrappleContestBonusPure(atkSh, defSh, { isAttackerWithPart: isPart });
      const dStat = computeGrappleContestBonusPure(defSh, atkSh, { isDefenderWithPart: isPart });

      grappleContestModalEl.textContent = "";
      const card = document.createElement("div");
      card.style.cssText = "width:min(440px,94vw);display:flex;flex-direction:column;gap:11px;padding:16px 18px;background:linear-gradient(180deg,rgba(30,23,18,0.98) 0%,rgba(17,13,10,0.99) 100%);border:1px solid rgba(199,156,247,0.65);border-radius:12px;box-shadow:0 20px 54px rgba(0,0,0,0.8);color:#f4ebe1;font-size:12.5px;";

      const head = document.createElement("div");
      head.style.cssText = "display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:8px;";
      const ttl = document.createElement("h3");
      ttl.style.cssText = "margin:0;font-size:15px;font-weight:800;letter-spacing:0.03em;text-transform:uppercase;color:#e6d6ff;";
      ttl.textContent = mode === "break"
        ? "💪 Quebrar Agarramento"
        : mode === "move"
          ? "🏃 Mover Alvo Agarrado"
          : mode === "switch"
            ? "🔄 Trocar Membro / Parte"
            : "🤼 Teste Resistido · Agarrar";
      head.appendChild(ttl);
      card.appendChild(head);

      if (mode === "initiate" || mode === "switch") {
        const partWrap = document.createElement("div");
        partWrap.style.cssText = "display:flex;flex-direction:column;gap:4px;";
        const pLbl = document.createElement("span");
        pLbl.style.cssText = "font-size:9.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#b8a5d9;";
        pLbl.textContent = "Parte do Corpo (específica reduz Tamanho do alvo)";
        const pRow = document.createElement("div");
        pRow.style.cssText = "display:grid;grid-template-columns:repeat(4,1fr);gap:5px;";
        for (const pt of GRAPPLE_BODY_PARTS) {
          const b = document.createElement("button");
          b.type = "button";
          b.textContent = pt.label;
          const active = chosenPart === pt.key;
          b.style.cssText = `padding:5px 4px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;border:1px solid ${active ? "#d9b8ff" : "rgba(255,255,255,0.16)"};background:${active ? "rgba(154,114,224,0.38)" : "rgba(255,255,255,0.05)"};color:#fff;`;
          b.addEventListener("click", () => {
            chosenPart = pt.key;
            renderCard();
          });
          pRow.appendChild(b);
        }
        partWrap.append(pLbl, pRow);
        card.appendChild(partWrap);
      }

      const vsBox = document.createElement("div");
      vsBox.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:8px;";
      const mkSide = (tok, st, roleLbl) => {
        const box = document.createElement("div");
        box.style.cssText = "padding:8px 10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:7px;";
        box.innerHTML = `<div style="font-size:9.5px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:#b8a5d9">${roleLbl}</div>
          <div style="font-weight:800;font-size:13px;color:#fff;margin:2px 0">${tok.name || "Token"}</div>
          <div style="font-family:ui-monospace,monospace;font-size:14px;font-weight:800;color:#f7be45">${st.formula}</div>
          <div style="font-size:10px;color:#cbbcae">Des ${st.des} · For ${st.forVal}${st.sizeBonus > 0 ? ` · Tam +${st.sizeBonus}` : ""}</div>`;
        return box;
      };
      vsBox.append(mkSide(atkLive, aStat, "Atacante"), mkSide(defLive, dStat, "Defensor"));

      const statusLine = document.createElement("div");
      statusLine.style.cssText = "font-size:12px;color:#d6c8b8;text-align:center;min-height:18px;";
      statusLine.textContent = mode === "move"
        ? "Cada ponto de margem de sucesso permite mover 1m mantendo o agarramento."
        : "Clique para rolar o Teste Resistido no chat!";

      const rollBtn = document.createElement("button");
      rollBtn.type = "button";
      rollBtn.className = "btn btn-primary";
      rollBtn.style.cssText = "width:100%;padding:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;border-radius:8px;";
      rollBtn.textContent = "Rolar Teste Resistido";
      rollBtn.addEventListener("click", async () => {
        rollBtn.disabled = true;
        // Fecha o modal imediatamente para assistir a rolagem no chat sem blur!
        grappleContestModalEl.hidden = true;
        const doRoll = async (tok, title, formula) => {
          if (typeof onExecuteTokenRoll !== "function") return 0;
          try {
            const res = await onExecuteTokenRoll({ tokenName: tok.name, title, formula });
            return typeof res === "number" ? res : (Number(res?.total) || 0);
          } catch {
            return 0;
          }
        };
        const aTotal = await doRoll(atkLive, `Agarrar · Atacante (${atkLive.name})`, aStat.formula);
        const dTotal = await doRoll(defLive, `Agarrar · Defensor (${defLive.name})`, dStat.formula);
        window.setTimeout(() => {
          grappleContestModalEl.hidden = true;
          const atkWins = aTotal > dTotal;
          if (mode === "move") {
            if (atkWins) {
              const margin = Math.max(1, aTotal - dTotal);
              const curMap = getActiveMap();
              if (curMap) {
                const { cells: mapCells } = getMapCells(curMap);
                const defPos = { q: Number(defLive.q) || 0, r: Number(defLive.r) || 0 };
                const reachable = new Set();
                for (const c of mapCells) {
                  const d = cellDistance(defPos, c, curMap);
                  if (d < 1 || d > margin) continue;
                  if (isCellBlocked(curMap, c.q, c.r) || isHexOccupied(curMap.id, c.q, c.r, defLive.id)) continue;
                  reachable.add(`${c.q},${c.r}`);
                }
                if (reachable.size > 0) {
                  pendingGrapplePick = {
                    kind: "move",
                    attackerId: atkLive.id,
                    defenderId: defLive.id,
                    maxDist: margin,
                    reachable
                  };
                  rangeClearBtn.hidden = false;
                  rangeClearBtn.textContent = `Mover ${defLive.name || "alvo"} (até ${margin}m) — clique no tile destino · Cancelar`;
                  scheduleRender();
                }
                if (typeof onCombatLog === "function") {
                  onCombatLog(`🏃 ✅ ${atkLive.name} (${aTotal}) venceu ${defLive.name} (${dTotal}) · Margem ${margin} → escolha até ${margin}m para mover o alvo!`);
                }
              }
            } else {
              triggerTokenPopup(defLive.id, "RESISTIU!", "#7ce89d", 2000);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🏃 ❌ ${atkLive.name} (${aTotal}) não conseguiu mover ${defLive.name} (${dTotal}).`);
              }
            }
          } else if (mode === "switch") {
            const defRef = tokens[defLive.id];
            if (defRef && defRef.kind === "npc") {
              const db = getNpcBars(defRef);
              if (db.dcMax > 0 && db.dcCur > 0) {
                const nextBars = { ...(defRef.bars || {}), dcCur: Math.max(0, db.dcCur - 1), dcMax: db.dcMax };
                defRef.bars = nextBars;
                saveTokenPatch(defLive.id, { bars: nextBars });
              }
            }
            if (atkWins) {
              const partLabel = (GRAPPLE_BODY_PARTS.find((p) => p.key === chosenPart) || { label: "Corpo" }).label;
              setGrapplePair(atkLive.id, defLive.id, chosenPart);
              triggerTokenPopup(defLive.id, `TROCOU: ${partLabel}!`, "#c9baff", 2200);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🔄 ✅ ${atkLive.name} (${aTotal}) venceu ${defLive.name} (${dTotal}) e trocou o agarramento para ${partLabel}!`);
              }
            } else {
              triggerTokenPopup(defLive.id, "RESISTIU!", "#7ce89d", 2000);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🔄 ❌ ${atkLive.name} (${aTotal}) falhou ao trocar membro contra ${defLive.name} (${dTotal}) — manteve o agarramento atual.`);
              }
            }
          } else if (mode === "break") {
            if (!atkWins) {
              clearGrapplePair(atkLive.id, defLive.id);
              triggerTokenPopup(defLive.id, "ESCAPOU!", "#7ce89d", 2400);
              if (typeof onCombatLog === "function") {
                onCombatLog(`💪 ✅ ${defLive.name} (${dTotal}) venceu ${atkLive.name} (${aTotal}) e QUEBROU o agarramento!`);
              }
            } else {
              triggerTokenPopup(defLive.id, "PRESO!", "#c9baff", 2000);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🤼 ❌ ${defLive.name} (${dTotal}) falhou contra ${atkLive.name} (${aTotal}) — continua agarrado!`);
              }
            }
          } else {
            if (atkWins) {
              const partLabel = (GRAPPLE_BODY_PARTS.find((p) => p.key === chosenPart) || { label: "Corpo" }).label;
              setGrapplePair(atkLive.id, defLive.id, chosenPart);
              triggerTokenPopup(defLive.id, chosenPart === "body" ? "AGARRADO!" : `AGARRADO (${partLabel})!`, "#c9baff", 2600);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🤼 ✅ ${atkLive.name} (${aTotal}) venceu ${defLive.name} (${dTotal}) e AGARROU (${partLabel})!`);
              }
            } else {
              triggerTokenPopup(defLive.id, "ESCAPOU!", "#7ce89d", 2400);
              if (typeof onCombatLog === "function") {
                onCombatLog(`🤼 ❌ ${defLive.name} (${dTotal}) resistiu a ${atkLive.name} (${aTotal}) e escapou!`);
              }
            }
          }
        }, 1100);
      });

      card.append(vsBox, statusLine, rollBtn);
      grappleContestModalEl.appendChild(card);
    };

    renderCard();
    grappleContestModalEl.hidden = false;
  }

  function applyPushManeuverEffect(attackerTok, targetTok) {
    const map = getActiveMap();
    if (!map || !attackerTok || !targetTok) return;
    const tokRef = tokens[targetTok.id];
    if (!tokRef) return;
    const { getSheetById: getShPush, onCombatLog } = getContext();
    const readFor = (tk) => {
      const sh = tk?.sheetId && typeof getShPush === "function" ? getShPush(tk.sheetId) : null;
      const fr = sh?.attrs?.for;
      return fr ? (Number(fr.base) || 0) + (Number(fr.mod) || 0) : 0;
    };
    const forAtk = readFor(attackerTok);
    const forDef = readFor(tokRef);
    const pushDist = Math.max(1, Math.round(forAtk - forDef));
    const { dq, dr } = computePushDirectionPure(attackerTok, tokRef);
    const { cellSet } = getMapCells(map);
    const startQ = Number(tokRef.q) || 0;
    const startR = Number(tokRef.r) || 0;
    const slidePath = [{ q: startQ, r: startR }];
    let cq = startQ;
    let cr = startR;
    for (let i = 0; i < pushDist; i++) {
      const nq = cq + dq;
      const nr = cr + dr;
      if (!cellSet.has(`${nq},${nr}`) || isCellBlocked(map, nq, nr) || isHexOccupied(map.id, nq, nr, targetTok.id)) break;
      cq = nq;
      cr = nr;
      slidePath.push({ q: cq, r: cr });
    }
    if (slidePath.length >= 2) {
      startTokenWalk(targetTok.id, slidePath);
      applyTokenMoveWithLayer(targetTok.id, tokRef, map, cq, cr, null);
    }
    const moved = slidePath.length - 1;
    triggerTokenPopup(targetTok.id, moved > 0 ? `EMPURRADO ${moved}m!` : "EMPURRADO!", "#7ae8ca", 2400);
    if (typeof onCombatLog === "function") {
      onCombatLog(`💨 ${tokRef.name || "Alvo"} foi empurrado ${moved}m (Força ${forAtk} vs ${forDef} · mín. 1m${moved < pushDist ? ", bloqueado" : ""})!`);
    }
  }

  function acceptDirectHit(isBareDefense = false) {
    if (!activeDefenseCtx) {
      vfx.releaseAll();
      scheduleRender();
      return;
    }
    const { attackerTok, targetTok, acTotal, rollDef, targetPart = "body" } = activeDefenseCtx;
    const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
    const isPush = Boolean(rollDef?.isPushManeuver);
    const isGrab = Boolean(rollDef?.isGrappleAttempt);
    const { onCombatLog } = getContext();
    const db = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defDbInput?.value) || 0));
    const rd = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defRdInput?.value) || 0));
    const dbAdj = (isPush || isGrab) ? 0 : Math.max(0, db - rd);
    if (defensePromptBar) defensePromptBar.hidden = true;
    defenseModal.hidden = true;
    activeDefenseCtx = null;
    vfx.releaseAll();
    scheduleRender();

    const tokRef = tokens[targetTok.id];
    const patch = {};
    let died = false;
    if (dbAdj > 0 && tokRef) {
      if (!isPush && !isGrab) applySheetPartDamage(targetTok, targetPart, dbAdj);
      const bars = getNpcBars(tokRef);
      if (bars.pvMax > 0) {
        const nextPv = Math.max(0, bars.pvCur - dbAdj);
        const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
        tokRef.bars = nextBars;
        patch.bars = nextBars;
        if ((tokRef.sheetId && tokRef.kind !== "prop") ? isTokenVitalDown(tokRef) : (nextPv <= 0)) {
          died = true;
          const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
          if (!curSt.includes("down")) {
            curSt.push("down");
            tokRef.statuses = curSt;
            patch.statuses = curSt;
          }
        }
      } else if (tokRef.sheetId && tokRef.kind !== "prop" && isTokenVitalDown(tokRef)) {
        died = true;
        const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
        if (!curSt.includes("down")) {
          curSt.push("down");
          tokRef.statuses = curSt;
          patch.statuses = curSt;
        }
      }
    }
    if (Object.keys(patch).length > 0) saveTokenPatch(targetTok.id, patch);

    if (typeof onCombatLog === "function") {
      if (isGrab) {
        onCombatLog(`🤼 ${attackerTok.name} acertou Agarrar em ${targetTok.name} — iniciando Teste Resistido!`);
      } else if (isPush) {
        onCombatLog(`💨 ${attackerTok.name} acertou Empurrar em ${targetTok.name} (sem dano)!`);
      } else {
        const reasonTag = isBareDefense ? "Defesa Nua · 0 DC" : "sem defesa";
        onCombatLog(`${targetTok.name} [${reasonTag} · ${partLabel}] · Acerto ${acTotal} · Dano Base ${db} − Redução de Dano ${rd} = Dano Efetivo ${dbAdj} PV${died ? " · CAÍDO (X)" : ""}`);
      }
    }

    vfx.releaseAll();
    scheduleRender();
    window.setTimeout(() => {
      if (isGrab) {
        openGrappleContestModal(attackerTok, targetTok, "initiate");
      } else if (isPush) {
        applyPushManeuverEffect(attackerTok, targetTok);
      } else if (dbAdj > 0) {
        triggerTokenShake([targetTok.id], died ? 650 : 480);
        triggerTokenPopup(targetTok.id, died ? `-${dbAdj} PV · CAÍDO` : `-${dbAdj} PV`, died ? "#ff5252" : "#ff8585", died ? 3600 : 3000);
      }
      if (defenseQueue.length > 0) {
        window.setTimeout(() => showNextDefensePrompt(), 900);
      } else if (oppQueue.length > 0 && !died) {
        window.setTimeout(() => showNextOpportunity(), 900);
      } else if (pendingOppMove && String(pendingOppMove.tokenId) === String(targetTok.id)) {
        window.setTimeout(() => resumePendingOppMove(died), 550);
      } else if (pendingTrapMove && String(pendingTrapMove.tokenId) === String(targetTok.id)) {
        window.setTimeout(() => resumePendingTrapMove(died), 550);
      } else if (pendingMovingAttackRun && String(pendingMovingAttackRun.targetId) === String(targetTok.id)) {
        window.setTimeout(() => completeMovingAttackAfterDefense(true, targetTok.id), 320);
      }
      if (died) {
        const curM = getActiveMap();
        if (curM && removeOnHitTrapsAtCell(curM, targetTok.q, targetTok.r)) {
          if (typeof onCombatLog === "function") onCombatLog(`💥 ${targetTok.name || "Estátua"} foi quebrada — a trap foi desativada!`);
        }
      } else if (dbAdj > 0 || !isBareDefense) {
        window.setTimeout(() => maybeTriggerOnHitTrap(targetTok, attackerTok), 800);
      }
    }, 260);
  }

  if (defensePromptYesBtn) {
    defensePromptYesBtn.addEventListener("click", () => {
      if (defensePromptBar) defensePromptBar.hidden = true;
      if (activeDefenseCtx) defenseModal.hidden = false;
    });
  }

  if (defensePromptNoBtn) {
    defensePromptNoBtn.addEventListener("click", () => acceptDirectHit());
  }

  if (defenseSkipBtn) {
    defenseSkipBtn.addEventListener("click", () => acceptDirectHit());
  }

  if (defenseRollBtn) {
    defenseRollBtn.addEventListener("click", () => {
      if (!activeDefenseCtx) return;
      const { attackerTok, targetTok, acTotal, rollDef, targetPart = "body", isFlanked = false, isCrit = false } = activeDefenseCtx;
      const partLabel = BODY_PART_LABELS[targetPart] || "Corpo";
      const baseDefDc = isFlanked ? 2 : 1;
      const isPush = Boolean(rollDef?.isPushManeuver);
      const isGrab = Boolean(rollDef?.isGrappleAttempt);
      const { rollExpr, onCombatLog, onExecuteTokenRoll } = getContext();
      const actDef = DEFENSIVE_ACTIONS.find((a) => a.key === selectedDefAction) || DEFENSIVE_ACTIONS[0];
      const baseFormula = String(defFormulaInput?.value || "1d10").trim() || "1d10";
      const boostDc = Boolean(defenseBoostWrap && !defenseBoostWrap.hidden && defenseBoostCheck?.checked);
      // Penalidade de Agarrado: -Força do atacante na Defesa Ativa
      const defTokLive = tokens[targetTok.id];
      const defGrabberTok = (defTokLive?.grapple?.role === "defender" && defTokLive.grapple.partnerId)
        ? tokens[defTokLive.grapple.partnerId]
        : null;
      const { getSheetById: getShDefPen } = getContext();
      const grappleDefPen = defGrabberTok
        ? Math.max(0, getGrappleStatsPure(defGrabberTok.sheetId && typeof getShDefPen === "function" ? getShDefPen(defGrabberTok.sheetId) : null).forVal)
        : 0;
      const pen = (actDef.pen || 0) - grappleDefPen;
      const exprWithBoost = boostDc ? `${baseFormula}+1d10` : baseFormula;
      const exprFinal = pen !== 0 ? `${exprWithBoost}${pen}` : exprWithBoost;
      const db = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defDbInput?.value) || 0));
      const rd = (isPush || isGrab) ? 0 : Math.max(0, Math.round(Number(defRdInput?.value) || 0));
      const eq = Math.max(0, Math.round(Number(defEqInput?.value) || 0));

      // Fecha a janela imediatamente para o usuário assistir a rolagem de Defesa no chat
      defenseModal.hidden = true;
      activeDefenseCtx = null;

      const finishDefense = (dfTotal) => {
        const dmg = calcCombatDamage({ ac: acTotal, df: dfTotal, db, rd });
        const success = dmg.ms <= 0;
        const defWordMap = {
          dodge: "DESVIOU!",
          block: "BLOQUEOU!",
          parry: "APAROU!",
          bar: "BARROU!",
          defend: "DEFENDEU!",
          bare: "EVITOU!"
        };
        const extras = [];
        if (isCrit) extras.push("💥 CRÍTICO (Base ×1.5)");
        if (isFlanked && actDef.key !== "bare") extras.push("Flanqueado: +1 DC");
        if (actDef.key === "dodge" && success) extras.push("Recua 1m");
        if (actDef.key === "parry" && success) extras.push("Contra-ataque livre (1 PA)");
        if (actDef.key === "block") {
          const blkLoss = calcBlockDcLoss(db, eq);
          if (blkLoss > 0) extras.push(`Quebra de Equilíbrio: -${blkLoss} DC`);
        }

        // Após a rolagem no chat (1.1s), posta o veredito e solta o efeito congelado!
        window.setTimeout(() => {
          const tokRef = tokens[targetTok.id];
          const patch = {};
          let died = false;
          if (dmg.de > 0 && tokRef) {
            if (!isPush && !isGrab) applySheetPartDamage(targetTok, targetPart, dmg.de);
            const bars = getNpcBars(tokRef);
            if (bars.pvMax > 0) {
              const nextPv = Math.max(0, bars.pvCur - dmg.de);
              const nextBars = { ...(tokRef.bars || {}), pvCur: nextPv, pvMax: bars.pvMax };
              tokRef.bars = nextBars;
              patch.bars = nextBars;
              if ((tokRef.sheetId && tokRef.kind !== "prop") ? isTokenVitalDown(tokRef) : (nextPv <= 0)) {
                died = true;
                const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
                if (!curSt.includes("down")) {
                  curSt.push("down");
                  tokRef.statuses = curSt;
                  patch.statuses = curSt;
                }
              }
            } else if (tokRef.sheetId && tokRef.kind !== "prop" && isTokenVitalDown(tokRef)) {
              died = true;
              const curSt = Array.isArray(tokRef.statuses) ? [...tokRef.statuses] : [];
              if (!curSt.includes("down")) {
                curSt.push("down");
                tokRef.statuses = curSt;
                patch.statuses = curSt;
              }
            }
          }
          if (died) extras.push("CAÍDO (X)");
          // Desconta DC do token NPC/Jogador ao defender (não desconta em Defesa Nua; +1 DC se Flanqueado)
          if (tokRef && tokRef.kind === "npc") {
            const dbars = getNpcBars(tokRef);
            if (dbars.dcMax > 0) {
              let dcLoss = actDef.key === "bare" ? 0 : baseDefDc;
              if (boostDc) dcLoss += 1;
              if (actDef.key === "block") dcLoss += calcBlockDcLoss(db, eq);
              if (dcLoss > 0) {
                const nextDc = Math.max(0, dbars.dcCur - dcLoss);
                const baseBars = patch.bars || tokRef.bars || {};
                const nextBars = { ...baseBars, dcCur: nextDc, dcMax: dbars.dcMax };
                tokRef.bars = nextBars;
                patch.bars = nextBars;
                triggerTokenPopup(targetTok.id, isFlanked ? `-${dcLoss} DC (Flanqueado)` : `-${dcLoss} DC`, "#e6b94c", 1600);
              }
            }
          } else if (tokRef && tokRef.kind === "player" && actDef.key !== "bare") {
            const pdc = getTokenEffectiveDc(tokRef);
            if (pdc.dcMax > 0) {
              let dcLoss = baseDefDc + (boostDc ? 1 : 0);
              if (actDef.key === "block") dcLoss += calcBlockDcLoss(db, eq);
              const nextDc = Math.max(0, pdc.dcCur - dcLoss);
              tokRef.dcCur = nextDc;
              patch.dcCur = nextDc;
              triggerTokenPopup(targetTok.id, isFlanked ? `-${dcLoss} DC (Flanqueado)` : `-${dcLoss} DC`, "#e6b94c", 1600);
            }
          }
          if (Object.keys(patch).length > 0) saveTokenPatch(targetTok.id, patch);

          const verdict = success ? `SUCESSO! (${defWordMap[actDef.key] || "DEFENDEU!"})` : `FALHOU! (Dano Efetivo ${dmg.de} PV)`;
          const summary = `${targetTok.name} [${actDef.label} · ${partLabel}] · Defesa ${dfTotal} vs Acerto ${acTotal} · Margem de Sucesso ${dmg.ms >= 0 ? `+${dmg.ms}` : dmg.ms} · Dano Base ${db} − Redução de Dano ${rd} = ${dmg.dbAdj} → ${verdict}${extras.length ? ` · ${extras.join(" · ")}` : ""}`;
          if (typeof onCombatLog === "function") onCombatLog(summary);

          // Libera o efeito visual congelado para terminar de chegar no alvo!
          vfx.releaseAll();
          scheduleRender();

          // Aguarda o impacto (260ms) para tremer o token e mostrar o popup
          window.setTimeout(() => {
            if (isGrab && !success) {
              openGrappleContestModal(attackerTok, targetTok, "initiate");
            } else if (isPush && !success) {
              applyPushManeuverEffect(attackerTok, targetTok);
            } else if (dmg.de > 0) {
              triggerTokenShake([targetTok.id], died ? 650 : 480);
              triggerTokenPopup(targetTok.id, died ? `-${dmg.de} PV · CAÍDO` : `-${dmg.de} PV`, died ? "#ff5252" : "#ff8585", died ? 3600 : 3000);
            } else {
              if (actDef.key === "dodge" && success) {
                triggerTokenDodge(targetTok.id, attackerTok, targetTok, 520);
              }
              triggerTokenPopup(targetTok.id, defWordMap[actDef.key] || "DEFENDEU!", "#7ce89d", 3000);
            }
            if (defenseQueue.length > 0) {
              window.setTimeout(() => showNextDefensePrompt(), 900);
            } else if (oppQueue.length > 0 && !died) {
              window.setTimeout(() => showNextOpportunity(), 900);
            } else if (pendingOppMove && String(pendingOppMove.tokenId) === String(targetTok.id)) {
              window.setTimeout(() => resumePendingOppMove(died), 550);
            } else if (pendingTrapMove && String(pendingTrapMove.tokenId) === String(targetTok.id)) {
              window.setTimeout(() => resumePendingTrapMove(died), 550);
            } else if (pendingMovingAttackRun && String(pendingMovingAttackRun.targetId) === String(targetTok.id)) {
              const stoppedByBar = success && actDef.key === "bar";
              window.setTimeout(() => completeMovingAttackAfterDefense(!success, targetTok.id, stoppedByBar), 320);
            }
            if (died) {
              if (tokens[targetTok.id]?.grapple?.partnerId) {
                clearGrapplePair(targetTok.id, tokens[targetTok.id].grapple.partnerId);
              }
              const curM = getActiveMap();
              if (curM && removeOnHitTrapsAtCell(curM, targetTok.q, targetTok.r)) {
                if (typeof onCombatLog === "function") onCombatLog(`💥 ${targetTok.name || "Estátua"} foi quebrada — a trap foi desativada!`);
              }
            } else if (dmg.de > 0) {
              window.setTimeout(() => maybeTriggerOnHitTrap(targetTok, attackerTok), 800);
            }
          }, 260);
        }, 1100);
      };

      if (typeof onExecuteTokenRoll === "function") {
        const defPromise = onExecuteTokenRoll({
          tokenName: targetTok.name,
          title: `Defesa (${actDef.label})${isFlanked ? " [Flanqueado +1 DC]" : ""}${boostDc ? " [+1d10 DC]" : ""}`,
          formula: exprFinal,
          costPm: 0,
          costPe: 0,
          costDc: (targetTok.kind === "player" && actDef.key !== "bare") ? (baseDefDc + (boostDc ? 1 : 0)) : 0,
          costPa: 0
        });
        if (defPromise && typeof defPromise.then === "function") {
          defPromise.then((res) => {
            if (res && Number.isFinite(Number(res.total))) finishDefense(Math.round(Number(res.total)));
            else finishDefense(0);
          }).catch(() => finishDefense(0));
        } else {
          finishDefense(0);
        }
      } else {
        const res = typeof rollExpr === "function" ? rollExpr(exprFinal) : { total: Math.floor(Math.random() * 10) + 1 };
        finishDefense(Math.round(Number(res?.total) || 0));
      }
    });
  }

  return {
    connect,
    disconnect,
    resize: resizeCanvas,
    refreshUsers: renderMapsList,
    getNpcSpeakers,
    onPlayerTokenRollSent,
    syncTokenFromSheet,
    removeTokenForSheet
  };
}
