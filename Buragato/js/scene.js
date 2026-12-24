(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});

  // Gato mais fino, delgado e articulado (corpo, cabeça, 4 patas e cauda em 2 segmentos)
  function createCat(isOrange, geos) {
    const { colors } = Buragato.CONFIG;
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const bodyColor = isOrange ? colors.catOrange : colors.catBlack;
    const bodyMat = new THREE.MeshLambertMaterial({ color: bodyColor });

    // Corpo esguio e alongado
    const body = new THREE.Mesh(geos.body, bodyMat);
    body.position.set(0, 0.44, 0);
    body.castShadow = true;
    rig.add(body);

    if (isOrange) {
      const bellyMat = new THREE.MeshLambertMaterial({ color: colors.catOrangeBelly });
      const belly = new THREE.Mesh(geos.belly, bellyMat);
      belly.position.set(0, 0.34, 0.04);
      rig.add(belly);
    }

    // Pescoço fino
    const neck = new THREE.Mesh(geos.neck, bodyMat);
    neck.position.set(0, 0.62, 0.36);
    neck.rotation.x = 0.25;
    rig.add(neck);

    // Cabeça delicada
    const head = new THREE.Group();
    head.position.set(0, 0.72, 0.46);
    rig.add(head);

    const headMesh = new THREE.Mesh(geos.head, bodyMat);
    headMesh.castShadow = true;
    head.add(headMesh);

    // Orelhas altas e pontudas
    const earL = new THREE.Mesh(geos.ear, bodyMat);
    earL.position.set(-0.13, 0.26, -0.02);
    earL.rotation.z = 0.14;
    const earR = new THREE.Mesh(geos.ear, bodyMat);
    earR.position.set(0.13, 0.26, -0.02);
    earR.rotation.z = -0.14;
    head.add(earL, earR);

    // Olhos (agrupados para piscar)
    const eyes = new THREE.Group();
    eyes.position.set(0, 0.02, 0.2);
    head.add(eyes);

    const eyeMat = new THREE.MeshBasicMaterial({
      color: isOrange ? colors.eyeOrange : colors.eyeBlack
    });
    const pupilMat = new THREE.MeshBasicMaterial({ color: colors.pupil });
    const eyeGeo = isOrange ? geos.eyeOrange : geos.eyeBlack;
    const pupGeo = isOrange ? geos.pupilOrange : geos.pupilBlack;

    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.095, 0, 0);
    eyeR.position.set(0.095, 0, 0);
    eyes.add(eyeL, eyeR);

    const pupL = new THREE.Mesh(pupGeo, pupilMat);
    const pupR = new THREE.Mesh(pupGeo, pupilMat);
    pupL.position.set(isOrange ? -0.075 : -0.095, -0.005, 0.02);
    pupR.position.set(isOrange ? 0.115 : 0.095, -0.005, 0.02);
    eyes.add(pupL, pupR);

    // 4 Patas finas articuladas
    function makeLeg(x, z) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.36, z);
      const legMesh = new THREE.Mesh(geos.leg, bodyMat);
      legMesh.position.set(0, -0.18, 0);
      legMesh.castShadow = true;
      pivot.add(legMesh);
      rig.add(pivot);
      return pivot;
    }

    const legFL = makeLeg(-0.13, 0.3);
    const legFR = makeLeg(0.13, 0.3);
    const legBL = makeLeg(-0.13, -0.32);
    const legBR = makeLeg(0.13, -0.32);

    // Cauda fina e longa em 2 segmentos
    const tailBase = new THREE.Group();
    tailBase.position.set(0, 0.5, -0.44);
    tailBase.rotation.x = 0.55;
    rig.add(tailBase);

    const tailSeg1 = new THREE.Mesh(geos.tailSeg, bodyMat);
    tailSeg1.position.set(0, 0, -0.2);
    tailBase.add(tailSeg1);

    const tailTip = new THREE.Group();
    tailTip.position.set(0, 0, -0.4);
    tailTip.rotation.x = 0.55;
    tailBase.add(tailTip);

    const tailSeg2 = new THREE.Mesh(geos.tailSeg, bodyMat);
    tailSeg2.position.set(0, 0, -0.18);
    tailTip.add(tailSeg2);

    root.userData = {
      rig,
      bodyMat,
      head,
      eyes,
      earL,
      earR,
      legFL,
      legFR,
      legBL,
      legBR,
      tailBase,
      tailTip,
      blinkTimer: 1.5 + Math.random() * 2.5,
      blinkAmount: 0,
      walkPhase: 0,
      squash: 0
    };

    return root;
  }

  // Gato Buragato: metade preto, metade laranja (fusão cômica!)
  function createBuragatoCat(geos) {
    const { colors } = Buragato.CONFIG;
    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    const blackMat = new THREE.MeshLambertMaterial({ color: colors.catBlack });
    const orangeMat = new THREE.MeshLambertMaterial({ color: colors.catOrange });

    // Corpo dividido no meio (esquerda preta, direita laranja)
    const bodyHalfGeo = new THREE.BoxGeometry(0.21, 0.32, 0.88);
    const bodyL = new THREE.Mesh(bodyHalfGeo, blackMat);
    bodyL.position.set(-0.105, 0.44, 0);
    bodyL.castShadow = true;
    const bodyR = new THREE.Mesh(bodyHalfGeo, orangeMat);
    bodyR.position.set(0.105, 0.44, 0);
    bodyR.castShadow = true;
    rig.add(bodyL, bodyR);

    // Pescoço bipartido
    const neckHalfGeo = new THREE.BoxGeometry(0.12, 0.24, 0.22);
    const neckL = new THREE.Mesh(neckHalfGeo, blackMat);
    neckL.position.set(-0.06, 0.62, 0.36);
    neckL.rotation.x = 0.25;
    const neckR = new THREE.Mesh(neckHalfGeo, orangeMat);
    neckR.position.set(0.06, 0.62, 0.36);
    neckR.rotation.x = 0.25;
    rig.add(neckL, neckR);

    // Cabeça metade preta / metade laranja
    const head = new THREE.Group();
    head.position.set(0, 0.72, 0.46);
    rig.add(head);

    const headHalfGeo = new THREE.BoxGeometry(0.19, 0.34, 0.38);
    const headL = new THREE.Mesh(headHalfGeo, blackMat);
    headL.position.set(-0.095, 0, 0);
    headL.castShadow = true;
    const headR = new THREE.Mesh(headHalfGeo, orangeMat);
    headR.position.set(0.095, 0, 0);
    headR.castShadow = true;
    head.add(headL, headR);

    const earL = new THREE.Mesh(geos.ear, blackMat);
    earL.position.set(-0.13, 0.26, -0.02);
    earL.rotation.z = 0.14;
    const earR = new THREE.Mesh(geos.ear, orangeMat);
    earR.position.set(0.13, 0.26, -0.02);
    earR.rotation.z = -0.14;
    head.add(earL, earR);

    // Um olho branco (lado preto) e um olho amarelo semicerrado (lado laranja)
    const eyes = new THREE.Group();
    eyes.position.set(0, 0.02, 0.2);
    head.add(eyes);

    const pupilMat = new THREE.MeshBasicMaterial({ color: colors.pupil });
    const eyeL = new THREE.Mesh(
      geos.eyeBlack,
      new THREE.MeshBasicMaterial({ color: colors.eyeBlack })
    );
    eyeL.position.set(-0.095, 0, 0);
    const eyeR = new THREE.Mesh(
      geos.eyeOrange,
      new THREE.MeshBasicMaterial({ color: colors.eyeOrange })
    );
    eyeR.position.set(0.095, 0, 0);
    eyes.add(eyeL, eyeR);

    const pupL = new THREE.Mesh(geos.pupilBlack, pupilMat);
    pupL.position.set(-0.095, -0.005, 0.02);
    const pupR = new THREE.Mesh(geos.pupilOrange, pupilMat);
    pupR.position.set(0.115, -0.005, 0.02);
    eyes.add(pupL, pupR);

    function makeLeg(x, z, mat) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.36, z);
      const legMesh = new THREE.Mesh(geos.leg, mat);
      legMesh.position.set(0, -0.18, 0);
      legMesh.castShadow = true;
      pivot.add(legMesh);
      rig.add(pivot);
      return pivot;
    }

    const legFL = makeLeg(-0.13, 0.3, blackMat);
    const legFR = makeLeg(0.13, 0.3, orangeMat);
    const legBL = makeLeg(-0.13, -0.32, blackMat);
    const legBR = makeLeg(0.13, -0.32, orangeMat);

    // Cauda bicolor (base preta, ponta laranja!)
    const tailBase = new THREE.Group();
    tailBase.position.set(0, 0.5, -0.44);
    tailBase.rotation.x = 0.55;
    rig.add(tailBase);

    const tailSeg1 = new THREE.Mesh(geos.tailSeg, blackMat);
    tailSeg1.position.set(0, 0, -0.2);
    tailBase.add(tailSeg1);

    const tailTip = new THREE.Group();
    tailTip.position.set(0, 0, -0.4);
    tailTip.rotation.x = 0.55;
    tailBase.add(tailTip);

    const tailSeg2 = new THREE.Mesh(geos.tailSeg, orangeMat);
    tailSeg2.position.set(0, 0, -0.18);
    tailTip.add(tailSeg2);

    root.userData = {
      rig,
      bodyMat: blackMat,
      head,
      eyes,
      earL,
      earR,
      legFL,
      legFR,
      legBL,
      legBR,
      tailBase,
      tailTip,
      blinkTimer: 1.8,
      blinkAmount: 0,
      walkPhase: 0,
      squash: 0
    };

    return root;
  }

  // Fundo gráfico cômico (raios girando) para a cena da fusão
  function createComicBackdrop() {
    const g = new THREE.Group();
    const rayGeo = new THREE.BoxGeometry(0.95, 14, 0.15);
    const matA = new THREE.MeshBasicMaterial({ color: 0xffd166 });
    const matB = new THREE.MeshBasicMaterial({ color: 0xf4a261 });

    for (let i = 0; i < 12; i++) {
      const ray = new THREE.Mesh(rayGeo, i % 2 === 0 ? matA : matB);
      ray.rotation.z = (i / 12) * Math.PI * 2;
      g.add(ray);
    }

    const core = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
    );
    core.position.z = 0.12;
    g.add(core);

    g.visible = false;
    return g;
  }

  // Vaso de terracota com folhagem simples low-poly
  function createPottedPlant(scale = 1) {
    const { colors } = Buragato.CONFIG;
    const g = new THREE.Group();

    const potMat = new THREE.MeshLambertMaterial({ color: colors.pot });
    const rimMat = new THREE.MeshLambertMaterial({ color: colors.potRim });
    const soilMat = new THREE.MeshLambertMaterial({ color: colors.soil });
    const leafMatA = new THREE.MeshLambertMaterial({ color: colors.leafA });
    const leafMatB = new THREE.MeshLambertMaterial({ color: colors.leafB });

    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.42, 7), potMat);
    pot.position.y = 0.21;
    pot.castShadow = true;
    pot.receiveShadow = true;
    g.add(pot);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.08, 7), rimMat);
    rim.position.y = 0.41;
    g.add(rim);

    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 7), soilMat);
    soil.position.y = 0.42;
    g.add(soil);

    const leafOffsets = [
      { x: 0, y: 0.72, z: 0, sx: 0.32, sy: 0.42, sz: 0.32, mat: leafMatA },
      { x: -0.18, y: 0.62, z: 0.1, sx: 0.28, sy: 0.3, sz: 0.26, mat: leafMatB },
      { x: 0.18, y: 0.6, z: -0.08, sx: 0.26, sy: 0.32, sz: 0.28, mat: leafMatA },
      { x: 0.05, y: 0.9, z: 0.06, sx: 0.2, sy: 0.28, sz: 0.2, mat: leafMatB }
    ];
    for (let i = 0; i < leafOffsets.length; i++) {
      const l = leafOffsets[i];
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(l.sx, l.sy, l.sz), l.mat);
      mesh.position.set(l.x, l.y, l.z);
      mesh.rotation.y = i * 0.6;
      mesh.castShadow = true;
      g.add(mesh);
    }

    g.scale.setScalar(scale);
    return g;
  }

  // Caixa de madeira/papelão com colisão e bounce simples
  function createCrate(opts) {
    const { colors } = Buragato.CONFIG;
    const { x, z, w, d, h, type = 'wood', yaw = 0 } = opts;

    const g = new THREE.Group();
    const mainColor = type === 'cardboard' ? colors.crateCardboard : colors.crateWood;
    const trimColor = type === 'cardboard' ? colors.crateTape : colors.crateWoodDark;

    const bodyMat = new THREE.MeshLambertMaterial({ color: mainColor });
    const trimMat = new THREE.MeshLambertMaterial({ color: trimColor });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    if (type === 'cardboard') {
      // Fita adesiva simples no topo
      const tape = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, 0.02, d + 0.01), trimMat);
      tape.position.y = h + 0.005;
      g.add(tape);
    } else {
      // Molduras simples de madeira
      const rimTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), trimMat);
      rimTop.position.y = h - 0.04;
      const rimBot = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), trimMat);
      rimBot.position.y = 0.04;
      g.add(rimTop, rimBot);
    }

    g.position.set(x, 0, z);
    g.rotation.y = yaw;

    return {
      x,
      z,
      halfW: w / 2,
      halfD: d / 2,
      height: h,
      type,
      mesh: g,
      bounceTimer: 0
    };
  }

  // Fachada de lojinha cozy reutilizável com variações de cor e altura
  function createCozyShop(opts) {
    const {
      wallColor,
      trimColor,
      windowColor,
      awningA,
      awningB,
      signColor = 0xf5efe6,
      doorColor = 0x8f735c,
      height = 3.6,
      width = 5.0,
      hasSign = true,
      flipWindow = false
    } = opts;

    const g = new THREE.Group();
    const wallMat = new THREE.MeshLambertMaterial({ color: wallColor });
    const trimMat = new THREE.MeshLambertMaterial({ color: trimColor });
    const doorMat = new THREE.MeshLambertMaterial({ color: doorColor });
    const winGlowMat = new THREE.MeshBasicMaterial({ color: windowColor });
    const awningMat = new THREE.MeshLambertMaterial({
      map: Buragato.textures.makeStripeTexture(awningA, awningB, 6)
    });

    const facade = new THREE.Mesh(new THREE.BoxGeometry(0.35, height, width), wallMat);
    facade.position.set(0, height / 2, 0);
    facade.receiveShadow = true;
    g.add(facade);

    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, width + 0.25), trimMat);
    topTrim.position.set(-0.06, height + 0.05, 0);
    g.add(topTrim);

    const sideTrimGeo = new THREE.BoxGeometry(0.45, height + 0.05, 0.14);
    const leftTrim = new THREE.Mesh(sideTrimGeo, trimMat);
    leftTrim.position.set(-0.04, height / 2, -width / 2);
    const rightTrim = new THREE.Mesh(sideTrimGeo, trimMat);
    rightTrim.position.set(-0.04, height / 2, width / 2);
    g.add(leftTrim, rightTrim);

    const baseTrim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, width + 0.1), trimMat);
    baseTrim.position.set(-0.03, 0.14, 0);
    g.add(baseTrim);

    const awningY = Math.min(2.48, height - 0.85);
    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, width), awningMat);
    awning.position.set(-0.56, awningY, 0);
    awning.rotation.z = 0.28;
    awning.castShadow = true;
    g.add(awning);

    const dir = flipWindow ? -1 : 1;
    const doorZ = dir * (width * 0.26);
    const winZ = -dir * (width * 0.19);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.0, 1.12), trimMat);
    doorFrame.position.set(-0.18, 1.02, doorZ);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.86, 0.92), doorMat);
    door.position.set(-0.2, 1.0, doorZ);
    const doorWin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.54), winGlowMat);
    doorWin.position.set(-0.21, 1.4, doorZ);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), winGlowMat);
    handle.position.set(-0.24, 0.9, doorZ - dir * 0.34);
    g.add(doorFrame, door, doorWin, handle);

    const winW = width * 0.42;
    const winOuter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.36, winW), trimMat);
    winOuter.position.set(-0.18, 1.32, winZ);
    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.14, winW - 0.22), winGlowMat);
    winGlass.position.set(-0.22, 1.32, winZ);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.16, 0.08), trimMat);
    mullionV.position.set(-0.23, 1.32, winZ);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, winW - 0.2), trimMat);
    mullionH.position.set(-0.23, 1.32, winZ);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, winW + 0.14), trimMat);
    sill.position.set(-0.24, 0.64, winZ);
    g.add(winOuter, winGlass, mullionV, mullionH, sill);

    if (hasSign) {
      const signZ = dir * (width * 0.42);
      const signBracket = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.06), trimMat);
      signBracket.position.set(-0.45, awningY + 0.42, signZ);
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 0.34, 0.08),
        new THREE.MeshLambertMaterial({ color: signColor })
      );
      signBoard.position.set(-0.56, awningY + 0.22, signZ);
      g.add(signBracket, signBoard);
    }

    return g;
  }

  // Prédio mais alto ao fundo para variação vertical e profundidade cozy
  function createBuilding(width, height, depth, x, y, z) {
    const { colors } = Buragato.CONFIG;
    const g = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      new THREE.MeshLambertMaterial({ color: colors.buildingMain })
    );
    body.position.y = height / 2;
    g.add(body);

    const roofTrim = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.26, 0.24, depth + 0.26),
      new THREE.MeshLambertMaterial({ color: colors.buildingTrim })
    );
    roofTrim.position.y = height + 0.1;
    g.add(roofTrim);

    // Caixinha d'água / detalhe no terraço
    const tank = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.9),
      new THREE.MeshLambertMaterial({ color: colors.buildingSide })
    );
    tank.position.set(width * 0.22, height + 0.55, 0);
    g.add(tank);

    // Janelas chapadas (algumas acesas em amarelo quente)
    const winGeo = new THREE.BoxGeometry(0.72, 0.86, 0.08);
    const winDarkMat = new THREE.MeshBasicMaterial({ color: colors.buildingWindow });
    const winLitMat = new THREE.MeshBasicMaterial({ color: colors.buildingWindowLit });
    const railMat = new THREE.MeshLambertMaterial({ color: colors.balconyRail });

    const rows = Math.floor((height - 2.2) / 1.75);
    const cols = Math.max(2, Math.floor(width / 1.9));

    for (let r = 0; r < rows; r++) {
      const wy = 3.2 + r * 1.75;
      for (let c = 0; c < cols; c++) {
        const wx = ((c - (cols - 1) / 2) * (width / (cols + 0.4)));
        const isLit = (r + c * 2) % 3 === 0;
        const win = new THREE.Mesh(winGeo, isLit ? winLitMat : winDarkMat);
        win.position.set(wx, wy, depth / 2 + 0.02);
        g.add(win);

        // Pequena sacada em algumas fileiras
        if (r % 2 === 1 && c % 2 === 0) {
          const ledge = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 0.45), railMat);
          ledge.position.set(wx, wy - 0.5, depth / 2 + 0.22);
          g.add(ledge);
        }
      }
    }

    g.position.set(x, y, z);
    return g;
  }

  // Rachadura orgânica estilo caverna na parede do fundo (nada de quadrado!)
  function createCaveCrack(pos) {
    const { colors } = Buragato.CONFIG;
    const g = new THREE.Group();

    function makeJaggedExtrude(points, depth, color, basic = false) {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        shape.lineTo(points[i][0], points[i][1]);
      }
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
      const mat = basic
        ? new THREE.MeshBasicMaterial({ color })
        : new THREE.MeshLambertMaterial({ color });
      return new THREE.Mesh(geo, mat);
    }

    // Contorno externo de pedra/rachadura
    const outerPts = [
      [-1.08, 0],
      [-1.18, 0.45],
      [-0.86, 0.92],
      [-0.95, 1.24],
      [-0.45, 1.56],
      [-0.12, 1.85],
      [0.24, 1.62],
      [0.72, 1.48],
      [1.06, 1.05],
      [0.92, 0.62],
      [1.14, 0.25],
      [1.0, 0]
    ];
    const outer = makeJaggedExtrude(outerPts, 0.18, colors.crackEdge, false);
    outer.position.z = -0.02;
    g.add(outer);

    // Camada intermediária sombreada
    const midPts = [
      [-0.84, 0],
      [-0.9, 0.42],
      [-0.64, 0.85],
      [-0.72, 1.12],
      [-0.32, 1.38],
      [-0.08, 1.58],
      [0.22, 1.4],
      [0.58, 1.24],
      [0.82, 0.92],
      [0.7, 0.52],
      [0.86, 0.22],
      [0.76, 0]
    ];
    const mid = makeJaggedExtrude(midPts, 0.22, colors.crackInner, false);
    mid.position.z = 0.0;
    g.add(mid);

    // Cavidade escura profunda da caverna
    const deepPts = [
      [-0.64, 0],
      [-0.68, 0.36],
      [-0.46, 0.72],
      [-0.5, 0.96],
      [-0.18, 1.2],
      [0.0, 1.36],
      [0.2, 1.18],
      [0.44, 1.02],
      [0.62, 0.76],
      [0.52, 0.44],
      [0.66, 0.18],
      [0.58, 0]
    ];
    const deep = makeJaggedExtrude(deepPts, 0.26, colors.crackDeep, true);
    deep.position.z = 0.01;
    g.add(deep);

    // Fissuras finas subindo pela parede
    const fissureMat = new THREE.MeshBasicMaterial({ color: colors.crackInner });
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.08), fissureMat);
    f1.position.set(-0.22, 2.02, 0.18);
    f1.rotation.z = 0.28;
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.55, 0.08), fissureMat);
    f2.position.set(0.42, 1.72, 0.18);
    f2.rotation.z = -0.35;
    g.add(f1, f2);

    g.position.set(pos.x, 0, pos.z - 0.14);
    return g;
  }

  // Poste de luz cozy na calçada
  function createStreetLamp() {
    const { colors } = Buragato.CONFIG;
    const g = new THREE.Group();
    const poleMat = new THREE.MeshLambertMaterial({ color: colors.lampPole });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.35, 6), poleMat);
    base.position.y = 0.175;
    g.add(base);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 4.1, 6), poleMat);
    pole.position.y = 2.2;
    pole.castShadow = true;
    g.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.09, 0.09), poleMat);
    arm.position.set(0.38, 4.2, 0);
    g.add(arm);

    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 6), poleMat);
    hood.position.set(0.75, 4.1, 0);
    g.add(hood);

    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.2, 0.2),
      new THREE.MeshBasicMaterial({ color: colors.lampBulb })
    );
    bulb.position.set(0.75, 3.94, 0);
    g.add(bulb);

    const haloMat = new THREE.MeshBasicMaterial({
      color: colors.lampHalo,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.58, 8, 6), haloMat);
    halo.position.set(0.75, 3.92, 0);
    g.add(halo);

    const light = new THREE.PointLight(colors.lampLight, 1.4, 9.5, 1.6);
    light.position.set(0.75, 3.7, 0);
    g.add(light);

    g.userData = { light, halo };
    return g;
  }

  function createWorld(stageEl) {
    const cfg = Buragato.CONFIG;
    const { colors } = cfg;

    const renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.setSize(cfg.renderWidth, cfg.renderHeight, false);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;
    stageEl.insertBefore(renderer.domElement, stageEl.firstChild);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(colors.sky);
    scene.fog = new THREE.Fog(colors.fog, 15, 38);

    const camera = new THREE.PerspectiveCamera(
      cfg.camera.fov,
      cfg.renderWidth / cfg.renderHeight,
      cfg.camera.near,
      cfg.camera.far
    );

    // Iluminação difusa clara (dia nublado cinza-branco)
    const hemi = new THREE.HemisphereLight(colors.hemiSky, colors.hemiGround, 1.05);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight(colors.dirLight, 0.72);
    dir.position.set(5, 12, 7);
    dir.castShadow = true;
    dir.shadow.mapSize.set(256, 256);
    dir.shadow.camera.left = -7;
    dir.shadow.camera.right = 7;
    dir.shadow.camera.top = 12;
    dir.shadow.camera.bottom = -12;
    dir.shadow.camera.near = 2;
    dir.shadow.camera.far = 30;
    scene.add(dir);

    // Asfalto central (dither mínimo)
    const floorMat = new THREE.MeshLambertMaterial({
      map: Buragato.textures.makeLightDitherTexture(colors.asphaltA, colors.asphaltB, 2, 5, 12)
    });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 24), floorMat);
    floor.position.set(0, -0.2, 0);
    floor.receiveShadow = true;
    scene.add(floor);

    // Calçadas laterais e meio-fio
    const sidewalkMat = new THREE.MeshLambertMaterial({ color: colors.sidewalk });
    const curbMat = new THREE.MeshLambertMaterial({ color: colors.curb });
    const sidewalkGeo = new THREE.BoxGeometry(1.3, 0.16, 24);
    const curbGeo = new THREE.BoxGeometry(0.14, 0.18, 24);

    const leftSidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    leftSidewalk.position.set(-4.35, 0.08, 0);
    leftSidewalk.receiveShadow = true;
    const leftCurb = new THREE.Mesh(curbGeo, curbMat);
    leftCurb.position.set(-3.7, 0.08, 0);

    const rightSidewalk = new THREE.Mesh(sidewalkGeo, sidewalkMat);
    rightSidewalk.position.set(4.35, 0.08, 0);
    rightSidewalk.receiveShadow = true;
    const rightCurb = new THREE.Mesh(curbGeo, curbMat);
    rightCurb.position.set(3.7, 0.08, 0);
    scene.add(leftSidewalk, leftCurb, rightSidewalk, rightCurb);

    // Paredes com variações de altura (efeito de quarteirão/beco mais orgânico)
    const wallLeftMat = new THREE.MeshLambertMaterial({ color: colors.wallLeft });
    const wallRightMat = new THREE.MeshLambertMaterial({ color: colors.wallRight });
    const wallTrimMat = new THREE.MeshLambertMaterial({ color: colors.wallTrim });

    function addWallSegment(x, z, len, h, mat) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, h, len), mat);
      w.position.set(x, h / 2, z);
      w.receiveShadow = true;
      scene.add(w);
      const top = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, len + 0.06), wallTrimMat);
      top.position.set(x, h + 0.05, z);
      scene.add(top);
    }

    // Lado esquerdo em 3 alturas
    addWallSegment(-5.4, -6.5, 7, 4.4, wallLeftMat);
    addWallSegment(-5.4, 0.5, 7, 5.2, wallLeftMat);
    addWallSegment(-5.4, 7.5, 7, 4.1, wallLeftMat);

    // Lado direito em 3 alturas
    addWallSegment(5.4, -6.5, 7, 4.6, wallRightMat);
    addWallSegment(5.4, 0.5, 7, 5.8, wallRightMat);
    addWallSegment(5.4, 7.5, 7, 4.8, wallRightMat);

    // Parede do fundo
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 4.6, 0.8),
      new THREE.MeshLambertMaterial({ color: colors.wallBack })
    );
    backWall.position.set(0, 2.3, -9.5);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const backWallTop = new THREE.Mesh(new THREE.BoxGeometry(11.7, 0.16, 0.94), wallTrimMat);
    backWallTop.position.set(0, 4.65, -9.5);
    scene.add(backWallTop);

    // Rachadura estilo caverna no fundo (onde o gato laranja sai!)
    const holePos = new THREE.Vector3(cfg.holePos.x, cfg.holePos.y, cfg.holePos.z);
    const caveCrack = createCaveCrack(holePos);
    scene.add(caveCrack);

    // Prédios altos ao fundo para silhueta e variação de altura
    scene.add(createBuilding(6.8, 10.6, 4.2, -3.2, 0, -13.2));
    scene.add(createBuilding(6.2, 8.8, 3.8, 3.8, 0, -12.8));

    // Loja 1 (bege/salmão, direita)
    const shop1 = createCozyShop({
      wallColor: colors.shopWall,
      trimColor: colors.shopTrim,
      windowColor: colors.shopWindow,
      awningA: colors.shopAwningA,
      awningB: colors.shopAwningB,
      signColor: colors.shopSign,
      height: 3.7,
      width: 5.0
    });
    shop1.position.set(4.92, 0.16, -0.8);
    scene.add(shop1);

    const shopLight = new THREE.PointLight(colors.shopWindow, 0.72, 6.5, 1.8);
    shopLight.position.set(3.9, 1.6, -1.3);
    scene.add(shopLight);

    // Loja 2 (verde-menta lavado, esquerda)
    const shop2 = createCozyShop({
      wallColor: colors.shop2Wall,
      trimColor: colors.shop2Trim,
      windowColor: colors.shop2Window,
      awningA: colors.shop2AwningA,
      awningB: colors.shop2AwningB,
      doorColor: 0x62736d,
      height: 3.25,
      width: 4.4,
      hasSign: true,
      flipWindow: true
    });
    shop2.rotation.y = Math.PI;
    shop2.position.set(-4.92, 0.16, -3.6);
    scene.add(shop2);

    // Loja 3 (lilás acinzentado lavado, direita mais à frente)
    const shop3 = createCozyShop({
      wallColor: colors.shop3Wall,
      trimColor: colors.shop3Trim,
      windowColor: colors.shop3Window,
      awningA: colors.shop3AwningA,
      awningB: colors.shop3AwningB,
      doorColor: 0x76687a,
      height: 3.45,
      width: 4.2,
      hasSign: false,
      flipWindow: true
    });
    shop3.position.set(4.92, 0.16, 4.9);
    scene.add(shop3);

    // Vasos com plantas
    const plantRight1 = createPottedPlant(1.0);
    plantRight1.position.set(4.25, 0.16, 1.9);
    const plantRight2 = createPottedPlant(0.75);
    plantRight2.position.set(4.32, 0.16, -3.6);
    const plantLeft = createPottedPlant(0.85);
    plantLeft.position.set(-4.3, 0.16, -6.4);
    scene.add(plantRight1, plantRight2, plantLeft);

    // Poste de luz cozy na calçada esquerda
    const lamp = createStreetLamp();
    lamp.position.set(-4.1, 0.16, -0.2);
    scene.add(lamp);

    // Guarda-chuva no beco
    const umbrella = new THREE.Group();
    const uTop = new THREE.Mesh(
      new THREE.ConeGeometry(1.05, 0.5, 8),
      new THREE.MeshLambertMaterial({ color: colors.umbrellaTop })
    );
    uTop.position.y = 0.65;
    uTop.rotation.z = 0.32;
    uTop.castShadow = true;
    umbrella.add(uTop);

    const uPole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 0.95, 6),
      new THREE.MeshLambertMaterial({ color: colors.umbrellaPole })
    );
    uPole.position.set(0.14, 0.42, 0);
    uPole.rotation.z = 0.32;
    umbrella.add(uPole);

    umbrella.position.set(2.85, 0, -2.9);
    scene.add(umbrella);

    // Caixas puláveis com colisão e bounce simples
    const crateConfigs = [
      // Dupla em degrau perto da loja 1
      { x: 2.35, z: 2.4, w: 0.95, d: 0.95, h: 0.55, type: 'cardboard', yaw: 0.06 },
      { x: 2.4, z: 1.25, w: 1.0, d: 1.0, h: 0.98, type: 'wood', yaw: -0.04 },
      // Caixa baixa no meio-esquerda para brincar de pular
      { x: -1.85, z: -1.6, w: 1.05, d: 0.95, h: 0.62, type: 'wood', yaw: 0.05 },
      // Caixa alta encostada perto do fundo
      { x: -2.1, z: -5.2, w: 0.95, d: 0.95, h: 0.82, type: 'cardboard', yaw: -0.08 },
      // Caixa baixinha perto do início
      { x: 1.55, z: 4.5, w: 0.9, d: 0.85, h: 0.48, type: 'cardboard', yaw: 0.03 }
    ];

    const boxes = [];
    for (let i = 0; i < crateConfigs.length; i++) {
      const box = createCrate(crateConfigs[i]);
      scene.add(box.mesh);
      boxes.push(box);
    }

    // Nuvens brancas e cinza-claro no céu nublado
    const cloudMatBright = new THREE.MeshBasicMaterial({ color: colors.cloudBright });
    const cloudMatSoft = new THREE.MeshBasicMaterial({ color: colors.cloudSoft });
    const puffGeoWide = new THREE.BoxGeometry(2.8, 0.72, 1.9);
    const puffGeoTop = new THREE.BoxGeometry(1.8, 0.65, 1.5);
    const clouds = [];

    for (let i = 0; i < 8; i++) {
      const cg = new THREE.Group();
      const baseMat = i % 2 === 0 ? cloudMatBright : cloudMatSoft;
      const p1 = new THREE.Mesh(puffGeoWide, baseMat);
      const p2 = new THREE.Mesh(puffGeoTop, cloudMatBright);
      p2.position.set(-0.6, 0.42, 0.1);
      const p3 = new THREE.Mesh(puffGeoTop, baseMat);
      p3.position.set(0.75, 0.25, -0.15);
      cg.add(p1, p2, p3);
      cg.position.set(-8 + i * 2.6, 9.5 + (i % 3) * 0.9, -15 + (i % 4) * 4.5);
      scene.add(cg);
      clouds.push(cg);
    }

    // Geometrias compartilhadas para o gato fino e delgado
    const catGeos = {
      body: new THREE.BoxGeometry(0.4, 0.32, 0.88),
      belly: new THREE.BoxGeometry(0.32, 0.12, 0.62),
      neck: new THREE.BoxGeometry(0.24, 0.24, 0.22),
      head: new THREE.BoxGeometry(0.38, 0.34, 0.38),
      ear: new THREE.ConeGeometry(0.085, 0.24, 4),
      eyeBlack: new THREE.BoxGeometry(0.1, 0.1, 0.04),
      eyeOrange: new THREE.BoxGeometry(0.1, 0.065, 0.04),
      pupilBlack: new THREE.BoxGeometry(0.04, 0.065, 0.045),
      pupilOrange: new THREE.BoxGeometry(0.04, 0.05, 0.045),
      leg: new THREE.BoxGeometry(0.1, 0.36, 0.11),
      tailSeg: new THREE.BoxGeometry(0.075, 0.075, 0.42)
    };

    const blackCat = createCat(false, catGeos);
    blackCat.position.set(0, 0, 4);
    scene.add(blackCat);

    const orangeCat = createCat(true, catGeos);
    // Gato laranja ainda mais fino e esguio
    orangeCat.scale.set(0.72, 1.02, 0.96);
    orangeCat.position.set(0, 0, -9.2);
    orangeCat.visible = false;
    scene.add(orangeCat);

    const buragatoCat = createBuragatoCat(catGeos);
    buragatoCat.visible = false;
    scene.add(buragatoCat);

    const comicBackdrop = createComicBackdrop();
    scene.add(comicBackdrop);

    // Chuva leve e limpa
    const rainCount = cfg.rain.count;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 10;
      rainPos[i * 3 + 1] = Math.random() * 10;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: colors.rain,
      size: 0.09,
      transparent: true,
      opacity: 0.72
    });
    const rain = new THREE.Points(rainGeo, rainMat);
    scene.add(rain);

    // Pool de respingos de chuva no chão
    const splashGeo = new THREE.RingGeometry(0.04, 0.09, 6);
    splashGeo.rotateX(-Math.PI / 2);
    const splashes = [];
    for (let i = 0; i < cfg.rain.splashCount; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colors.splash,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(splashGeo, mat);
      mesh.position.set((Math.random() - 0.5) * 6.8, 0.02, (Math.random() - 0.5) * 18);
      scene.add(mesh);
      splashes.push({
        mesh,
        mat,
        age: Math.random(),
        duration: 0.45 + Math.random() * 0.35
      });
    }

    return {
      renderer,
      scene,
      camera,
      holePos,
      clouds,
      blackCat,
      orangeCat,
      buragatoCat,
      comicBackdrop,
      rain,
      splashes,
      lamp,
      umbrella,
      boxes
    };
  }

  // Cria um peixe low-poly com versão fresca e espinha/osso quando apodrece
  function createFishMesh() {
    const g = new THREE.Group();

    // Grupo do peixe inteiro (fresco / apodrecendo)
    const whole = new THREE.Group();
    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x7cb8d9 });
    const tailMat = new THREE.MeshLambertMaterial({ color: 0x629ec0 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161920 });

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.24), bodyMat);
    body.castShadow = true;
    whole.add(body);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.28), tailMat);
    tail.position.set(-0.28, 0, 0);
    whole.add(tail);

    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), eyeMat);
    eyeL.position.set(0.14, 0.02, 0.11);
    const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.04), eyeMat);
    eyeR.position.set(0.14, 0.02, -0.11);
    whole.add(eyeL, eyeR);
    g.add(whole);

    // Grupo da espinha/osso de peixe (quando apodrece demais)
    const bone = new THREE.Group();
    bone.visible = false;
    const boneMat = new THREE.MeshLambertMaterial({ color: 0xe9ecf2 });

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.05, 0.05), boneMat);
    bone.add(spine);
    const skull = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.14), boneMat);
    skull.position.set(0.22, 0, 0);
    bone.add(skull);
    const tailBone = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.05, 0.18), boneMat);
    tailBone.position.set(-0.24, 0, 0);
    bone.add(tailBone);

    const ribGeo = new THREE.BoxGeometry(0.04, 0.04, 0.22);
    for (let i = -1; i <= 1; i++) {
      const rib = new THREE.Mesh(ribGeo, boneMat);
      rib.position.set(i * 0.1, 0, 0);
      bone.add(rib);
    }
    g.add(bone);

    g.userData = { whole, bone, bodyMat, tailMat };
    return g;
  }

  // Poça de vômito quando o gato preto come peixe podre
  function createVomitMesh() {
    const g = new THREE.Group();
    const matA = new THREE.MeshBasicMaterial({
      color: 0x8fb85a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const matB = new THREE.MeshBasicMaterial({
      color: 0x729642,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });

    const main = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.03, 7), matA);
    main.position.y = 0.015;
    g.add(main);

    const drop1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 6), matB);
    drop1.position.set(0.24, 0.016, 0.14);
    const drop2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.03, 6), matB);
    drop2.position.set(-0.22, 0.016, -0.16);
    g.add(drop1, drop2);

    g.userData = { matA, matB };
    return g;
  }

  Buragato.scene = {
    createWorld,
    createFishMesh,
    createVomitMesh
  };
})(window);
