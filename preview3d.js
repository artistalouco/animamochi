// preview3d.js — Visualização 3D WebGL (Three.js) somente leitura para MesaRPG.
// Carregada sob demanda apenas quando o usuário ativa o botão "3D".

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const UNIT = 1; // 1 célula = 1 unidade no espaço 3D
const ELEV_UNIT = 0.28; // altura por metro de terreno/elevação
const SQRT3 = Math.sqrt(3);

function cellToXZ(q, r, map) {
  if (map.gridType === "square") {
    const cols = Math.max(1, Number(map.cols) || 12);
    const rows = Math.max(1, Number(map.rows) || 12);
    return {
      x: (q - (cols - 1) / 2) * UNIT,
      z: (r - (rows - 1) / 2) * UNIT
    };
  }
  const orientation = map.orientation === "flat-top" ? "flat-top" : "pointy-top";
  if (orientation === "pointy-top") {
    const x = SQRT3 * (q + r / 2) * 0.58;
    const z = (3 / 2) * r * 0.58;
    return { x, z };
  }
  const x = (3 / 2) * q * 0.58;
  const z = SQRT3 * (r + q / 2) * 0.58;
  return { x, z };
}

function encodeLocalPath(url) {
  const s = String(url || "").trim();
  if (!s) return "";
  return s.startsWith("./") ? encodeURI(s) : s;
}

export function createPreview3D(containerEl) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x14110f, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  containerEl.appendChild(renderer.domElement);

  const hintEl = document.createElement("div");
  hintEl.className = "preview3d-hint";
  hintEl.textContent = "Modo 3D (Visualização) · Esq: girar · Dir: mover · Scroll: zoom · R: resetar";
  containerEl.appendChild(hintEl);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14110f);
  scene.fog = new THREE.FogExp2(0x14110f, 0.014);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);

  // Iluminação quente estilo mesa
  const hemi = new THREE.HemisphereLight(0xf3e4d0, 0x2b221c, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 1.15);
  sun.position.set(14, 24, 16);
  scene.add(sun);
  const rim = new THREE.DirectionalLight(0x88a8c8, 0.35);
  rim.position.set(-16, 10, -14);
  scene.add(rim);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Estado orbital simples (sem depender de addons externos)
  const target = new THREE.Vector3(0, 0, 0);
  let radius = 18;
  let theta = Math.PI / 4; // azimute
  let phi = 0.85; // inclinação (0.12 = topo, 1.48 = quase chão)

  function updateCamera() {
    const safePhi = Math.max(0.12, Math.min(1.48, phi));
    const x = target.x + radius * Math.sin(safePhi) * Math.sin(theta);
    const y = target.y + radius * Math.cos(safePhi);
    const z = target.z + radius * Math.sin(safePhi) * Math.cos(theta);
    camera.position.set(x, y, z);
    camera.lookAt(target);
  }

  function resetCamera() {
    target.set(0, 0, 0);
    radius = 18;
    theta = Math.PI / 4;
    phi = 0.85;
    updateCamera();
  }

  let dragMode = null; // "orbit" | "pan"
  let lastX = 0;
  let lastY = 0;
  let rafId = 0;
  let active = false;

  const dom = renderer.domElement;
  dom.style.width = "100%";
  dom.style.height = "100%";
  dom.style.display = "block";
  dom.style.cursor = "grab";

  const onContextMenu = (e) => e.preventDefault();
  const onPointerDown = (e) => {
    if (e.button === 0) dragMode = "orbit";
    else if (e.button === 2 || e.button === 1) dragMode = "pan";
    else return;
    lastX = e.clientX;
    lastY = e.clientY;
    dom.style.cursor = "grabbing";
    dom.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragMode) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    if (dragMode === "orbit") {
      theta -= dx * 0.007;
      phi = Math.max(0.12, Math.min(1.48, phi - dy * 0.006));
      updateCamera();
    } else if (dragMode === "pan") {
      const panSpeed = radius * 0.0018;
      const right = new THREE.Vector3();
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
      right.crossVectors(forward, THREE.Object3D.DEFAULT_UP).normalize();
      target.addScaledVector(right, -dx * panSpeed);
      target.addScaledVector(forward, dy * panSpeed);
      updateCamera();
    }
  };
  const onPointerUp = (e) => {
    dragMode = null;
    dom.style.cursor = "grab";
    try { dom.releasePointerCapture(e.pointerId); } catch {}
  };
  const onWheel = (e) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.12 : 0.89;
    radius = Math.max(3, Math.min(90, radius * factor));
    updateCamera();
  };
  const onKeyDown = (e) => {
    if (!active) return;
    if (e.key === "r" || e.key === "R") resetCamera();
  };

  dom.addEventListener("contextmenu", onContextMenu);
  dom.addEventListener("pointerdown", onPointerDown);
  dom.addEventListener("pointermove", onPointerMove);
  dom.addEventListener("pointerup", onPointerUp);
  dom.addEventListener("pointercancel", onPointerUp);
  dom.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKeyDown);

  const imgCache = new Map();
  function loadHtmlImage(url) {
    const encoded = encodeLocalPath(url);
    if (!encoded) return Promise.resolve(null);
    if (imgCache.has(encoded)) return imgCache.get(encoded);
    const p = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.referrerPolicy = "no-referrer";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = encoded;
    });
    imgCache.set(encoded, p);
    return p;
  }

  function makeCroppedTexture(img, tx, ty, sz) {
    const c = document.createElement("canvas");
    c.width = sz;
    c.height = sz;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.drawImage(img, tx * sz, ty * sz, sz, sz, 0, 0, sz, sz);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  function clearWorld() {
    while (worldGroup.children.length > 0) {
      const obj = worldGroup.children[0];
      worldGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      } else if (obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    }
  }

  let buildVersion = 0;
  async function syncScene(snap) {
    if (!snap || !snap.map) return;
    const myVersion = ++buildVersion;
    clearWorld();

    const { map, cells, terrain, terrainProps, tokens, palette } = snap;
    const isSquare = map.gridType === "square";
    const cols = Math.max(1, Number(map.cols) || 12);
    const rows = Math.max(1, Number(map.rows) || 12);

    // Base do tabuleiro
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x221c18, roughness: 0.92, metalness: 0.02 });
    const floorGeo = isSquare
      ? new THREE.BoxGeometry(cols * UNIT, 0.12, rows * UNIT)
      : new THREE.BoxGeometry(cols * 1.15, 0.12, rows * 1.15);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.06;
    worldGroup.add(floorMesh);

    if (isSquare && map.showGrid !== false) {
      const gridHelper = new THREE.GridHelper(Math.max(cols, rows) * UNIT, Math.max(cols, rows), 0x4b3f36, 0x322923);
      gridHelper.position.y = 0.004;
      worldGroup.add(gridHelper);
    }

    // Imagem de fundo opcional
    if (map.bgUrl) {
      const bgImg = await loadHtmlImage(map.bgUrl);
      if (myVersion !== buildVersion) return;
      if (bgImg) {
        const bgTex = new THREE.Texture(bgImg);
        bgTex.colorSpace = THREE.SRGBColorSpace;
        bgTex.needsUpdate = true;
        const planeGeo = new THREE.PlaneGeometry(cols * UNIT, rows * UNIT);
        const planeMat = new THREE.MeshBasicMaterial({ map: bgTex, transparent: true, opacity: 0.92 });
        const bgMesh = new THREE.Mesh(planeGeo, planeMat);
        bgMesh.rotation.x = -Math.PI / 2;
        bgMesh.position.y = 0.002;
        worldGroup.add(bgMesh);
      }
    }

    // Pré-carrega folhas de tileset usadas
    const sheetUrls = new Set();
    for (const v of Object.values(terrain || {})) {
      if (v && v.ts) sheetUrls.add(v.ts);
      else if (v && Number.isInteger(Number(v.tx)) && map.tilesetUrl) sheetUrls.add(map.tilesetUrl);
    }
    for (const v of Object.values(terrainProps || {})) {
      if (v && v.ts) sheetUrls.add(v.ts);
    }
    for (const t of tokens || []) {
      if (t && t.imageUrl) sheetUrls.add(t.imageUrl);
    }
    const loadedImgs = new Map();
    await Promise.all(
      Array.from(sheetUrls).map(async (u) => {
        const im = await loadHtmlImage(u);
        if (im) loadedImgs.set(u, im);
      })
    );
    if (myVersion !== buildVersion) return;

    // Blocos de terreno 3D
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    const cellSet = new Set(cells.map((c) => `${c.q},${c.r}`));
    for (const [key, val] of Object.entries(terrain || {})) {
      if (!val || !cellSet.has(key)) continue;
      const [qs, rs] = key.split(",");
      const q = Number(qs) || 0;
      const r = Number(rs) || 0;
      const pos = cellToXZ(q, r, map);
      const h = Math.max(-10, Math.min(20, Math.round(Number(val.h) || 0)));
      const pal = palette[val.c] || { top: "#4f7d46", sideL: "#385b31", sideR: "#2c4927" };
      const topY = h * ELEV_UNIT;
      const thickness = Math.max(0.06, Math.abs(topY) + 0.06);
      const geo = isSquare
        ? new THREE.BoxGeometry(UNIT, thickness, UNIT)
        : new THREE.CylinderGeometry(0.56, 0.56, thickness, 6);
      const sideMat = new THREE.MeshStandardMaterial({ color: pal.sideL || pal.top, roughness: 0.9 });
      let topMat = new THREE.MeshStandardMaterial({ color: pal.top, roughness: 0.88 });

      const tsUrl = val.ts || (Number.isInteger(Number(val.tx)) ? map.tilesetUrl : "");
      const img = tsUrl ? loadedImgs.get(tsUrl) : null;
      if (isSquare && img && Number.isInteger(Number(val.tx)) && Number.isInteger(Number(val.ty))) {
        const sz = Number(val.tsSz) === 32 || Number(val.tsSz) === 48 ? Number(val.tsSz) : (Number(map.tilesetSize) || 16);
        const tex = makeCroppedTexture(img, Number(val.tx), Number(val.ty), sz);
        topMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
      }

      const mats = isSquare ? [sideMat, sideMat, topMat, sideMat, sideMat, sideMat] : [sideMat, topMat, sideMat];
      const mesh = new THREE.Mesh(geo, mats);
      mesh.position.set(pos.x, topY - thickness / 2, pos.z);
      worldGroup.add(mesh);

      if (pos.x < minX) minX = pos.x;
      if (pos.x > maxX) maxX = pos.x;
      if (pos.z < minZ) minZ = pos.z;
      if (pos.z > maxZ) maxZ = pos.z;
    }

    // Objetos Billboard (terrainProps)
    for (const [key, val] of Object.entries(terrainProps || {})) {
      if (!val || !val.ts || !cellSet.has(key)) continue;
      const img = loadedImgs.get(val.ts);
      if (!img) continue;
      const [qs, rs] = key.split(",");
      const q = Number(qs) || 0;
      const r = Number(rs) || 0;
      const pos = cellToXZ(q, r, map);
      const tEntry = terrain && terrain[key];
      const th = tEntry ? Math.max(-10, Math.min(20, Math.round(Number(tEntry.h) || 0))) : 0;
      const sz = Number(val.tsSz) === 32 || Number(val.tsSz) === 48 ? Number(val.tsSz) : 16;
      const tex = makeCroppedTexture(img, Number(val.tx) || 0, Number(val.ty) || 0, sz);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 });
      const sprite = new THREE.Sprite(mat);
      const s = 1.15;
      sprite.scale.set(s, s, 1);
      sprite.position.set(pos.x, th * ELEV_UNIT + s / 2, pos.z);
      worldGroup.add(sprite);
    }

    // Tokens Billboard
    for (const tk of tokens || []) {
      const q = Number(tk.q) || 0;
      const r = Number(tk.r) || 0;
      const key = `${q},${r}`;
      const pos = cellToXZ(q, r, map);
      const tEntry = terrain && terrain[key];
      const th = tEntry ? Math.max(-10, Math.min(20, Math.round(Number(tEntry.h) || 0))) : 0;
      const elev = Number(tk.elevation) || 0;
      const szTiles = Math.max(1, Math.min(4, Math.round(Number(tk.sizeTiles) || 1)));
      const s = szTiles * 0.92;
      const groundY = (th + elev) * ELEV_UNIT;

      const img = tk.imageUrl ? loadedImgs.get(tk.imageUrl) : null;
      if (img) {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(s, s, 1);
        sprite.position.set(pos.x, groundY + s / 2, pos.z);
        worldGroup.add(sprite);
      } else {
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(s * 0.42, s * 0.42, 0.14, 18),
          new THREE.MeshStandardMaterial({ color: tk.color || "#b87a4e", roughness: 0.55 })
        );
        disc.position.set(pos.x, groundY + 0.07, pos.z);
        worldGroup.add(disc);
      }
    }

    if (Number.isFinite(minX)) {
      target.set((minX + maxX) / 2, 0.5, (minZ + maxZ) / 2);
      radius = Math.max(12, Math.hypot(maxX - minX, maxZ - minZ) * 0.95);
    } else {
      target.set(0, 0, 0);
      radius = Math.max(cols, rows) * 1.1;
    }
    updateCamera();
  }

  function resize() {
    const w = Math.max(1, containerEl.clientWidth);
    const h = Math.max(1, containerEl.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function loop() {
    if (!active) return;
    rafId = requestAnimationFrame(loop);
    renderer.render(scene, camera);
  }

  const ro = new ResizeObserver(() => {
    if (active) resize();
  });
  ro.observe(containerEl);

  return {
    open(snap) {
      active = true;
      containerEl.hidden = false;
      resize();
      syncScene(snap);
      loop();
    },
    update(snap) {
      if (active) syncScene(snap);
    },
    close() {
      active = false;
      cancelAnimationFrame(rafId);
      containerEl.hidden = true;
    },
    dispose() {
      active = false;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      clearWorld();
      renderer.dispose();
      dom.removeEventListener("contextmenu", onContextMenu);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      containerEl.innerHTML = "";
    }
  };
}
