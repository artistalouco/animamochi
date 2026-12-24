(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});
  const cfg = Buragato.CONFIG;

  const ui = Buragato.ui.createUI();
  const world = Buragato.scene.createWorld(ui.stage);
  const {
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
  } = world;

  // Estado da pegadinha do guarda-chuva
  const umbrellaHome = { x: 2.85, y: 0, z: -2.9 };
  let umbrellaState = 'idle'; // 'idle' | 'flying' | 'gone'
  let umbrellaTime = 0;

  // Estado da patada e IA do gato laranja
  const orangeGuardPos = { x: 1.05, z: -8.15 };
  let orangeSide = 1; // 1 = direita, -1 = esquerda
  let orangeState = 'guard'; // 'guard' | 'toFish' | 'return' | 'dodge'
  let orangeSwipeTimer = 0;
  let orangeDodgeTimer = 0;
  let orangeDodgeStartX = 0;
  let orangeDodgeStartZ = 0;
  let orangeDodgeTargetX = 0;
  let orangeDodgeTargetZ = 0;

  let knockbackTimer = 0;
  let knockbackVx = 0;
  let knockbackVz = 0;
  let sickTimer = 0;
  let vomitTimer = 0;
  const blackCatBaseColor = new THREE.Color(cfg.colors.catBlack);
  const blackCatSickColor = new THREE.Color(0x6c8f52);
  const tempCatColor = new THREE.Color();

  // Lojas onde miar tem 50% de chance de jogar um peixe para o chão
  const shops = [
    { side: 1, x: 4.15, z: 0.5, minX: 1.3, maxX: 3.6, minZ: -3.4, maxZ: 2.0, cooldown: 0 },
    { side: -1, x: -4.15, z: -4.7, minX: -3.6, maxX: -1.3, minZ: -6.1, maxZ: -1.2, cooldown: 0 },
    { side: 1, x: 4.15, z: 3.8, minX: 1.3, maxX: 3.6, minZ: 2.6, maxZ: 7.2, cooldown: 0 }
  ];
  const activeFish = [];
  const activeVomits = [];

  // Estados: 'title' | 'cutscene' | 'play' | 'gameover' | 'endCutscene' | 'choice' | 'mergeCutscene' | 'playMerged' | 'ending1' | 'ending2'
  let mode = 'title';
  let csTime = 0;
  let endCsTime = 0;
  let mergeTime = 0;
  let ending2Time = 0;
  let mergeFlashDone = false;
  let orangeJumpPlayed = false;
  let lives = cfg.player.maxLives;
  const skyBaseColor = new THREE.Color(cfg.colors.sky);
  const comicBgColor = new THREE.Color(0xffe194);
  const defaultFog = scene.fog;

  // Estado de input e física do gato
  const keys = Object.create(null);
  let vy = 0;
  let onGround = true;
  let targetYaw = Math.PI;
  let stepTimer = 0;

  // Estado do salto mortal nas caixas
  let isFlipping = false;
  let flipTimer = 0;
  let flipDuration = 0.9;
  let flipStartX = 0;
  let flipStartZ = 0;
  let flipTargetX = 0;
  let flipTargetZ = 0;
  let lastGroundX = 0;
  let lastGroundZ = 5.5;

  // Vetores reutilizáveis (evita alocação por frame / GC)
  const camPos = new THREE.Vector3(0, cfg.camera.offsetY, 10.5);
  const desiredCam = new THREE.Vector3();
  const lookTarget = new THREE.Vector3();

  const PREVENT_SCROLL_KEYS = new Set([
    'Space',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight'
  ]);

  function spawnFishFromShop(shop) {
    const mesh = Buragato.scene.createFishMesh();
    const startX = shop.x;
    const startY = 1.05;
    const startZ = shop.z + (Math.random() - 0.5) * 0.6;
    const targetX = Math.max(
      cfg.bounds.minX + 0.5,
      Math.min(cfg.bounds.maxX - 0.5, shop.x - shop.side * (1.8 + Math.random() * 1.1))
    );
    const targetZ = Math.max(
      cfg.bounds.minZ + 2.2,
      Math.min(cfg.bounds.maxZ - 0.8, startZ + (Math.random() - 0.5) * 1.0)
    );

    mesh.position.set(startX, startY, startZ);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    scene.add(mesh);

    activeFish.push({
      mesh,
      state: 'flying', // 'flying' | 'fresh' | 'rotting' | 'bone'
      age: 0,
      startX,
      startY,
      startZ,
      targetX,
      targetZ,
      yaw: mesh.rotation.y
    });
  }

  function clearAllFish() {
    for (let i = 0; i < activeFish.length; i++) {
      scene.remove(activeFish[i].mesh);
    }
    activeFish.length = 0;
    for (let i = 0; i < activeVomits.length; i++) {
      scene.remove(activeVomits[i].mesh);
    }
    activeVomits.length = 0;
    for (let i = 0; i < shops.length; i++) {
      shops[i].cooldown = 0;
    }
  }

  function triggerBlackCatVomit() {
    vomitTimer = 0.65;
    blackCat.userData.squash = 1.0;
    ui.showMeowPop('Bleh!');
    Buragato.audio.playMeow();

    // Cria poça de vômito na frente do gato preto
    const mesh = Buragato.scene.createVomitMesh();
    const fx = Math.sin(blackCat.rotation.y) * 0.45;
    const fz = Math.cos(blackCat.rotation.y) * 0.45;
    mesh.position.set(blackCat.position.x + fx, 0, blackCat.position.z + fz);
    scene.add(mesh);
    activeVomits.push({ mesh, age: 0 });

    // Perde 1 vida ao comer peixe podre
    lives = Math.max(0, lives - 1);
    ui.setLives(lives, cfg.player.maxLives, true);
    if (lives <= 0) {
      triggerGameOver();
      return;
    }

    // Se vomitar perto do gato laranja, ele pula assustado pro outro lado!
    const distToOrange = Math.hypot(
      blackCat.position.x - orangeCat.position.x,
      blackCat.position.z - orangeCat.position.z
    );
    if (orangeCat.visible && distToOrange < 3.0 && orangeState !== 'dodge') {
      orangeSide *= -1;
      orangeGuardPos.x = orangeSide * 1.15;
      orangeState = 'dodge';
      orangeDodgeTimer = 0.55;
      orangeDodgeStartX = orangeCat.position.x;
      orangeDodgeStartZ = orangeCat.position.z;
      orangeDodgeTargetX = orangeGuardPos.x;
      orangeDodgeTargetZ = orangeGuardPos.z;
      Buragato.audio.playOrangeJump();
    }
  }

  function trySpawnFishOnMeow() {
    if (mode !== 'play') return;
    const px = blackCat.position.x;
    const pz = blackCat.position.z;

    for (let i = 0; i < shops.length; i++) {
      const s = shops[i];
      if (s.cooldown > 0) continue;
      if (px >= s.minX && px <= s.maxX && pz >= s.minZ && pz <= s.maxZ) {
        s.cooldown = 2.5;
        if (Math.random() < 0.5) {
          spawnFishFromShop(s);
        }
        break;
      }
    }
  }

  function triggerMeow() {
    Buragato.audio.playMeow();
    ui.showMeowPop('Miau!');
    trySpawnFishOnMeow();
  }

  // Animação procedural do gato fino e articulado
  function animateCat(cat, dt, t, speedRatio, isJumping, headPitch = 0, headYaw = 0) {
    const u = cat.userData;

    // Piscada periódica
    u.blinkTimer -= dt;
    if (u.blinkTimer <= 0) {
      u.blinkAmount = 0.14;
      u.blinkTimer = 2.6 + Math.random() * 2.8;
    }
    if (u.blinkAmount > 0) {
      u.blinkAmount = Math.max(0, u.blinkAmount - dt);
      const closed = Math.sin((u.blinkAmount / 0.14) * Math.PI);
      u.eyes.scale.y = Math.max(0.12, 1 - closed * 0.9);
    } else {
      u.eyes.scale.y = 1;
    }

    if (isJumping) {
      // Pose ágil de salto
      u.legFL.rotation.x = -0.65;
      u.legFR.rotation.x = -0.55;
      u.legBL.rotation.x = 0.7;
      u.legBR.rotation.x = 0.6;
      u.rig.position.y = 0.04;
      u.rig.rotation.x = -0.14;
      u.tailBase.rotation.x = 0.25;
      u.tailBase.rotation.y = Math.sin(t * 7) * 0.18;
      u.tailTip.rotation.y = Math.sin(t * 7 - 0.8) * 0.22;
    } else if (speedRatio > 0.05) {
      // Caminhada/corrida diagonal suave
      const freq = speedRatio > 1.2 ? 15 : 9.5;
      u.walkPhase += dt * freq;
      const p = u.walkPhase;
      const amp = speedRatio > 1.2 ? 0.62 : 0.44;

      u.legFL.rotation.x = Math.sin(p) * amp;
      u.legBR.rotation.x = Math.sin(p) * amp;
      u.legFR.rotation.x = Math.sin(p + Math.PI) * amp;
      u.legBL.rotation.x = Math.sin(p + Math.PI) * amp;

      u.rig.position.y = Math.abs(Math.sin(p)) * (speedRatio > 1.2 ? 0.065 : 0.035);
      u.rig.rotation.x = speedRatio > 1.2 ? 0.05 : 0.02;

      u.tailBase.rotation.x = 0.55 + Math.sin(p) * 0.08;
      u.tailBase.rotation.y = Math.sin(p * 0.7) * 0.26;
      u.tailTip.rotation.y = Math.sin(p * 0.7 - 0.7) * 0.36;
    } else {
      // Repouso: respiração leve e cauda balançando
      const damp = Math.min(1, dt * 10);
      u.legFL.rotation.x += (0 - u.legFL.rotation.x) * damp;
      u.legFR.rotation.x += (0 - u.legFR.rotation.x) * damp;
      u.legBL.rotation.x += (0 - u.legBL.rotation.x) * damp;
      u.legBR.rotation.x += (0 - u.legBR.rotation.x) * damp;

      u.rig.position.y = Math.sin(t * 2.2) * 0.015;
      u.rig.rotation.x += (0 - u.rig.rotation.x) * damp;

      u.tailBase.rotation.x = 0.62 + Math.sin(t * 1.4) * 0.05;
      u.tailBase.rotation.y = Math.sin(t * 2.1) * 0.22;
      u.tailTip.rotation.y = Math.sin(t * 2.1 - 0.9) * 0.38;
    }

    // Cabeça e leve tremor nas orelhas
    u.head.rotation.x = headPitch;
    u.head.rotation.y = headYaw;
    const earTwitch = Math.sin(t * 1.9) > 0.96 ? 0.16 : 0;
    u.earR.rotation.z = -0.14 - earTwitch;

    // Squash & stretch bem sutil ao aterrissar
    let sx = 1;
    let sy = 1;
    let sz = 1;
    if (u.squash > 0) {
      u.squash = Math.max(0, u.squash - dt * 5.0);
      const s = Math.sin(u.squash * Math.PI) * 0.14;
      sx = 1 + s * 0.6;
      sy = 1 - s;
      sz = 1 + s * 0.6;
    }

    // Efeito gordinho e verdinho antes de vomitar (só no gato preto)
    if (cat === blackCat && sickTimer > 0) {
      const n = 1 - sickTimer / 2.0; // 0 -> 1
      const wobble = Math.sin(t * 22) * 0.04 * n;
      sx *= 1 + n * 0.58 + wobble;
      sy *= 1 + n * 0.18 - wobble * 0.5;
      sz *= 1 + n * 0.16;
      tempCatColor.copy(blackCatBaseColor).lerp(blackCatSickColor, n * 0.92);
      u.bodyMat.color.copy(tempCatColor);
    } else if (cat === blackCat) {
      u.bodyMat.color.lerp(blackCatBaseColor, Math.min(1, dt * 6));
    }

    u.rig.scale.set(sx, sy, sz);
  }

  function resetUmbrella() {
    umbrellaState = 'idle';
    umbrellaTime = 0;
    umbrella.visible = true;
    umbrella.position.set(umbrellaHome.x, umbrellaHome.y, umbrellaHome.z);
    umbrella.rotation.set(0, 0, 0);
  }

  function startCutscene() {
    Buragato.audio.playAmbient(cfg.audio.cutsceneVolume, cfg.audio.bgmCutsceneVolume);
    mode = 'cutscene';
    csTime = 0;
    orangeJumpPlayed = false;
    comicBackdrop.visible = false;
    scene.background.copy(skyBaseColor);
    scene.fog = defaultFog;
    resetUmbrella();
    clearAllFish();
    ui.setModeUI(mode);
    ui.setSubtitle('');

    blackCat.visible = true;
    orangeCat.visible = false;
    buragatoCat.visible = false;
    blackCat.position.set(-1.1, 0, 2.5);
    blackCat.rotation.set(0, Math.PI / 2, 0);
    blackCat.userData.rig.rotation.set(0, 0, 0);
  }

  function startGameplay() {
    Buragato.audio.playAmbient(cfg.audio.gameplayVolume, cfg.audio.bgmGameplayVolume);
    mode = 'play';
    lives = cfg.player.maxLives;
    comicBackdrop.visible = false;
    scene.background.copy(skyBaseColor);
    scene.fog = defaultFog;
    resetUmbrella();
    clearAllFish();
    ui.setLives(lives, cfg.player.maxLives, false);
    ui.setModeUI(mode);

    blackCat.visible = true;
    buragatoCat.visible = false;
    blackCat.position.set(0, 0, 5.5);
    blackCat.rotation.set(0, Math.PI, 0);
    blackCat.userData.rig.rotation.set(0, 0, 0);

    // Gato laranja permanece próximo da rachadura observando o jogador
    orangeSide = 1;
    orangeGuardPos.x = 1.05;
    orangeGuardPos.z = -8.15;
    orangeState = 'guard';
    orangeDodgeTimer = 0;
    orangeCat.visible = true;
    orangeCat.position.set(orangeGuardPos.x, 0, orangeGuardPos.z);
    orangeCat.rotation.set(0, 0, 0);
    orangeSwipeTimer = 0;
    knockbackTimer = 0;
    sickTimer = 0;
    vomitTimer = 0;
    blackCat.userData.bodyMat.color.copy(blackCatBaseColor);

    vy = 0;
    onGround = true;
    targetYaw = Math.PI;
    isFlipping = false;
    flipTimer = 0;
    lastGroundX = 0;
    lastGroundZ = 5.5;
    camPos.set(0, cfg.camera.offsetY, 5.5 + cfg.camera.offsetZ);
  }

  function startEndCutscene() {
    mode = 'endCutscene';
    endCsTime = 0;
    clearAllFish();
    ui.setModeUI(mode);
    ui.setSubtitle('');

    // Gato preto está dentro do buraco (não visível)
    blackCat.visible = false;
    buragatoCat.visible = false;
    orangeCat.visible = true;
    orangeCat.userData.rig.rotation.set(0, 0, 0);
    orangeCat.position.set(orangeCat.position.x, 0, Math.max(-7.5, orangeCat.position.z));
  }

  function startEnding1() {
    mode = 'ending1';
    comicBackdrop.visible = false;
    scene.background.copy(skyBaseColor);
    scene.fog = defaultFog;
    blackCat.visible = false;
    orangeCat.visible = false;
    buragatoCat.visible = false;
    ui.setModeUI(mode);
    ui.showEndingText('O gato preto sobreviveu, o laranja virou sopa...');
  }

  function startMergeCutscene() {
    mode = 'mergeCutscene';
    mergeTime = 0;
    mergeFlashDone = false;
    orangeJumpPlayed = false;
    ui.setModeUI(mode);
    ui.setSubtitle('');

    blackCat.visible = true;
    orangeCat.visible = true;
    buragatoCat.visible = false;
    orangeCat.position.set(-0.2, 0, -7.2);
    orangeCat.rotation.set(0, Math.PI, 0);
    blackCat.position.set(0, 0, -8.8);
    blackCat.rotation.set(0, 0, 0);
  }

  function startPlayMerged() {
    mode = 'playMerged';
    comicBackdrop.visible = false;
    scene.background.copy(skyBaseColor);
    scene.fog = defaultFog;
    ui.setModeUI(mode);
    ui.setSubtitle('');

    blackCat.visible = false;
    orangeCat.visible = false;
    buragatoCat.visible = true;
    buragatoCat.position.set(0, 0, -6.1);
    buragatoCat.rotation.set(0, Math.PI, 0);
    buragatoCat.userData.rig.rotation.set(0, 0, 0);
    targetYaw = Math.PI;
    vy = 0;
    onGround = true;
  }

  function startEnding2() {
    mode = 'ending2';
    ending2Time = 0;
    buragatoCat.visible = false;
    blackCat.visible = false;
    orangeCat.visible = false;
    ui.setModeUI(mode);
    ui.showEndingText('Cabe mais um.');
  }

  function triggerWin() {
    startEndCutscene();
  }

  function triggerGameOver() {
    mode = 'gameover';
    ui.setModeUI(mode);
    blackCat.visible = false;
    orangeCat.visible = false;
  }

  // Controles de teclado
  global.addEventListener('keydown', (e) => {
    if (PREVENT_SCROLL_KEYS.has(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;

    if (mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      startCutscene();
    } else if (mode === 'cutscene' && (e.code === 'Space' || e.code === 'Enter')) {
      startGameplay();
    } else if (
      (mode === 'win' || mode === 'gameover' || mode === 'ending1' || mode === 'ending2') &&
      (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyR')
    ) {
      startGameplay();
    } else if (mode === 'play' || mode === 'playMerged') {
      if (e.code === 'Space' && onGround && !isFlipping) {
        lastGroundX = blackCat.position.x;
        lastGroundZ = blackCat.position.z;
        vy = cfg.player.jumpVelocity;
        onGround = false;
        Buragato.audio.playJump();
      }
      if (e.code === 'KeyE' || e.code === 'KeyF') {
        triggerMeow();
      }
    }
  });

  global.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  // Controles de clique (cutscene não pode ser pulada)
  ui.startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startCutscene();
  });
  ui.titleScreen.addEventListener('click', (e) => {
    e.stopPropagation();
    startCutscene();
  });
  ui.stage.addEventListener('click', () => {
    if (mode === 'cutscene' && csTime > 0.35) startGameplay();
  });
  ui.retryBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGameplay();
  });
  ui.gameOverRetryBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGameplay();
  });
  ui.choiceResolveBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startMergeCutscene();
  });
  ui.choiceSelfishBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startEnding1();
  });
  ui.endingRetryBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    startGameplay();
  });

  function isInsideAnyBoxFootprint(x, z, pad) {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (Math.abs(x - b.x) < b.halfW + pad && Math.abs(z - b.z) < b.halfD + pad) {
        return true;
      }
    }
    return false;
  }

  // Empurra o gato para a borda mais próxima caso acabe dentro de uma caixa abaixo do topo
  function resolveOutsideBoxes(pos, r) {
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (pos.y >= b.height - 0.12) continue;

      const dx = pos.x - b.x;
      const dz = pos.z - b.z;
      const overlapX = b.halfW + r - Math.abs(dx);
      const overlapZ = b.halfD + r - Math.abs(dz);

      if (overlapX > 0 && overlapZ > 0) {
        if (overlapX < overlapZ) {
          pos.x += dx >= 0 ? overlapX : -overlapX;
        } else {
          pos.z += dz >= 0 ? overlapZ : -overlapZ;
        }
      }
    }
    pos.x = Math.max(cfg.bounds.minX, Math.min(cfg.bounds.maxX, pos.x));
    pos.z = Math.max(cfg.bounds.minZ, Math.min(cfg.bounds.maxZ, pos.z));
  }

  function updateEnvironment(dt, t) {
    const showRain = mode !== 'title' && mode !== 'mergeCutscene';
    rain.visible = showRain;

    // Move nuvens lentamente
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i];
      c.position.x += dt * (0.22 + (i % 3) * 0.05);
      if (c.position.x > 10) c.position.x = -10;
    }

    if (showRain) {
      // Atualiza chuva diretamente no Float32Array
      const posAttr = rain.geometry.attributes.position;
      const arr = posAttr.array;
      const speedY = cfg.rain.speedY * dt;
      const driftX = cfg.rain.driftX * dt;

      for (let i = 0; i < arr.length; i += 3) {
        let x = arr[i] + driftX;
        let y = arr[i + 1] - speedY;
        if (x > 5) x = -5;
        if (y < 0) y = 9 + Math.random() * 2;
        arr[i] = x;
        arr[i + 1] = y;
      }
      posAttr.needsUpdate = true;
    }

    // Respingos leves no asfalto (ocultos na tela inicial)
    for (let i = 0; i < splashes.length; i++) {
      const s = splashes[i];
      s.mesh.visible = showRain;
      if (!showRain) continue;

      s.age += dt;
      if (s.age >= s.duration) {
        s.age = 0;
        s.duration = 0.42 + Math.random() * 0.35;
        s.mesh.position.set((Math.random() - 0.5) * 6.8, 0.02, (Math.random() - 0.5) * 18);
      }
      const p = s.age / s.duration;
      const scale = 0.45 + p * 1.65;
      s.mesh.scale.set(scale, 1, scale);
      s.mat.opacity = (1 - p) * 0.42;
    }

    // Oscilação bem suave e aconchegante do poste
    const glowPulse = 1 + Math.sin(t * 2.4) * 0.04;
    lamp.userData.light.intensity = 1.4 * glowPulse;
    lamp.userData.halo.scale.setScalar(glowPulse);

    // Animação simples de bounce nas caixas quando o gato aterrissa em cima
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (b.bounceTimer > 0) {
        b.bounceTimer = Math.max(0, b.bounceTimer - dt);
        const s = Math.sin((b.bounceTimer / 0.22) * Math.PI) * 0.1;
        b.mesh.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5);
      } else {
        b.mesh.scale.set(1, 1, 1);
      }
    }

    // Cooldown das lojas e ciclo de vida dos peixes (fresco -> podre -> osso -> some)
    for (let i = 0; i < shops.length; i++) {
      if (shops[i].cooldown > 0) {
        shops[i].cooldown = Math.max(0, shops[i].cooldown - dt);
      }
    }

    for (let i = activeFish.length - 1; i >= 0; i--) {
      const f = activeFish[i];
      f.age += dt;

      if (f.state === 'flying') {
        const p = Math.min(1, f.age / 0.55);
        f.mesh.position.x = f.startX + (f.targetX - f.startX) * p;
        f.mesh.position.z = f.startZ + (f.targetZ - f.startZ) * p;
        f.mesh.position.y = f.startY * (1 - p) + 0.11 + Math.sin(p * Math.PI) * 0.95;
        f.mesh.rotation.z = p * Math.PI * 2;
        if (p >= 1) {
          f.state = 'fresh';
          f.age = 0;
          f.mesh.position.y = 0.08;
          f.mesh.rotation.z = 0;
        }
        continue;
      }

      // Comer o peixe se estiver fresco ou apodrecendo (antes de virar osso)
      if (mode === 'play' && (f.state === 'fresh' || f.state === 'rotting')) {
        const d = Math.hypot(
          blackCat.position.x - f.mesh.position.x,
          blackCat.position.z - f.mesh.position.z
        );
        if (d < 0.95 && blackCat.position.y < 0.7) {
          const wasRotten = f.state === 'rotting';
          scene.remove(f.mesh);
          activeFish.splice(i, 1);
          if (wasRotten) {
            if (sickTimer <= 0 && vomitTimer <= 0) {
              sickTimer = 2.0;
              ui.showMeowPop('Urgh...');
              Buragato.audio.playStep(false);
            }
          } else {
            blackCat.userData.squash = 0.65;
            ui.showMeowPop('Nham!');
            Buragato.audio.playStep(false);
          }
          continue;
        }
      }

      if (f.state === 'fresh') {
        // Balança levemente no chão enquanto está fresco (apodrece rápido)
        f.mesh.rotation.y = f.yaw + Math.sin(t * 7 + i) * 0.12;
        if (f.age >= 3.2) {
          f.state = 'rotting';
          f.age = 0;
          f.mesh.userData.bodyMat.color.setHex(0x889c78);
          f.mesh.userData.tailMat.color.setHex(0x6c7d5e);
        }
      } else if (f.state === 'rotting') {
        // Fica esverdeado e parado antes de virar espinha/osso
        if (f.age >= 5.0) {
          f.state = 'bone';
          f.age = 0;
          f.mesh.userData.whole.visible = false;
          f.mesh.userData.bone.visible = true;
        }
      } else if (f.state === 'bone') {
        // Espera um pouco como osso, encolhe e desaparece
        if (f.age >= 4.0) {
          const fade = 1 - (f.age - 4.0) / 1.0;
          if (fade <= 0) {
            scene.remove(f.mesh);
            activeFish.splice(i, 1);
          } else {
            f.mesh.scale.setScalar(fade);
          }
        }
      }
    }

    // Poças de vômito somem devagar depois de alguns segundos
    for (let i = activeVomits.length - 1; i >= 0; i--) {
      const v = activeVomits[i];
      v.age += dt;
      if (v.age >= 8.0) {
        const fade = 1 - (v.age - 8.0) / 1.5;
        if (fade <= 0) {
          scene.remove(v.mesh);
          activeVomits.splice(i, 1);
        } else {
          v.mesh.userData.matA.opacity = 0.85 * fade;
          v.mesh.userData.matB.opacity = 0.85 * fade;
        }
      }
    }
  }

  function updateTitle(dt, t) {
    // Regra dos terços: gato preto inteiro no terço esquerdo, buraco livre no terço direito
    blackCat.visible = true;
    orangeCat.visible = false;
    blackCat.position.set(-2.75, 0, 2.4);
    blackCat.rotation.y = Math.PI / 2;
    animateCat(
      blackCat,
      dt,
      t,
      0,
      false,
      -0.32 + Math.sin(t * 1.1) * 0.05,
      Math.sin(t * 0.5) * 0.08
    );
    camera.position.set(-1.35, 1.12, 6.9);
    camera.lookAt(-2.15, 1.72, 0.0);
  }

  function updateCutscene(dt, t) {
    csTime += dt;

    if (csTime < 2.2) {
      // Shot 01: close nas nuvens, chuva acontece
      ui.setSubtitle('');
      blackCat.visible = true;
      orangeCat.visible = false;
      camera.position.set(0, 3.0, 2.0);
      camera.lookAt(Math.sin(t * 0.25) * 0.6, 11.2, -9.0);
    } else if (csTime < 4.6) {
      // Shot 02: vista alta mostrando o chão e o gato preto (sem céu)
      ui.setSubtitle('');
      blackCat.visible = true;
      orangeCat.visible = false;
      blackCat.position.set(-1.05, 0, 2.5);
      blackCat.rotation.set(0, Math.PI / 2, 0);
      animateCat(blackCat, dt, t, 0, false, -0.78 + Math.sin(t * 1.4) * 0.04, 0);
      camera.position.set(-0.35, 3.8, 3.9);
      camera.lookAt(-0.9, 0.15, 2.4);
    } else if (csTime < 7.0) {
      // Shot 03: ele anda pela rua e para
      ui.setSubtitle('');
      blackCat.visible = true;
      orangeCat.visible = false;
      const p = Math.min(1, (csTime - 4.6) / 1.75);
      const ease = 1 - Math.pow(1 - p, 2);
      const z = 4.2 - ease * 5.4;
      const walking = p < 0.96;
      blackCat.position.set(0, 0, z);
      blackCat.rotation.set(0, Math.PI, 0);
      animateCat(blackCat, dt, t, walking ? 1.0 : 0, false, walking ? 0 : -0.08, 0);
      camera.position.set(2.45, 1.85, z + 2.6);
      camera.lookAt(0, 0.65, z - 0.8);
    } else if (csTime < 9.3) {
      // Shot 04: close do buraco + texto "Um abrigo!!"
      ui.setSubtitle('Um abrigo!!');
      orangeCat.visible = false;
      camera.position.set(0.35, 1.05, -5.5);
      camera.lookAt(0, 0.82, -9.05);
    } else if (csTime < 14.0) {
      // Shot 05: vai até o buraco, pula, gato laranja joga ele pra fora e diz "Só cabe um."
      const st = csTime - 9.3;
      if (st < 1.3) {
        // Anda até o buraco
        ui.setSubtitle('');
        const p = st / 1.3;
        blackCat.visible = true;
        orangeCat.visible = false;
        blackCat.position.set(0, 0, -1.2 - p * 5.3);
        blackCat.rotation.set(0, Math.PI, 0);
        animateCat(blackCat, dt, t, 1.35, false, 0, 0);
        camera.position.set(2.4, 1.65, -4.4);
        camera.lookAt(0, 0.72, -8.1);
      } else if (st < 2.0) {
        // Pula em direção ao buraco
        ui.setSubtitle('');
        const p = (st - 1.3) / 0.7;
        blackCat.visible = true;
        orangeCat.visible = false;
        blackCat.position.set(0, Math.sin(p * Math.PI) * 0.78, -6.5 - p * 1.55);
        blackCat.rotation.set(0, Math.PI, 0);
        animateCat(blackCat, dt, t, 1.1, true, 0, 0);
        camera.position.set(2.1, 1.45, -4.8);
        camera.lookAt(0, 0.75, -8.3);
      } else {
        // Gato laranja sai do buraco e empurra o gato preto para fora de tela
        if (!orangeJumpPlayed) {
          orangeJumpPlayed = true;
          Buragato.audio.playOrangeJump();
        }
        const p = Math.min(1, (st - 2.0) / 0.7);
        const knock = Math.min(1, (st - 2.0) / 0.85);

        // Gato preto sendo jogado para fora pela esquerda
        blackCat.visible = knock < 1;
        blackCat.position.set(-knock * 5.6, Math.sin(knock * Math.PI) * 0.65, -8.05 + knock * 1.8);
        blackCat.rotation.set(0, Math.PI - knock * 1.8, knock * 0.9);
        animateCat(blackCat, dt, t, 0, true, 0, 0);

        // Gato laranja na frente do buraco
        orangeCat.visible = true;
        const hopY = p < 0.7 ? Math.sin((p / 0.7) * Math.PI) * 0.45 : 0;
        orangeCat.position.set(0, hopY, -9.0 + p * 1.1);
        orangeCat.rotation.set(0, 0, 0);
        animateCat(orangeCat, dt, t, 0, p < 0.7, -0.05, Math.sin(t * 1.6) * 0.1);

        if (st >= 2.6) {
          ui.setSubtitle('Só cabe um.');
        } else {
          ui.setSubtitle('');
        }

        camera.position.set(1.05, 1.05, -5.0);
        camera.lookAt(0, 0.68, -8.0);
      }
    } else if (csTime < 17.0) {
      // Shot 06: contraplano do gato preto (fundo é o beco de onde ele veio) + "É o que vamos ver..."
      ui.setSubtitle('É o que vamos ver...');
      blackCat.visible = true;
      blackCat.position.set(-0.35, 0, 2.6);
      blackCat.rotation.set(0, Math.PI, 0);
      blackCat.userData.rig.rotation.set(0, 0, 0);
      animateCat(blackCat, dt, t, 0, false, -0.05, 0.05);
      camera.position.set(0.5, 0.88, 0.45);
      camera.lookAt(-0.28, 0.62, 3.1);
    } else {
      ui.setSubtitle('');
      startGameplay();
    }
  }

  function updateGameplay(dt, t) {
    let dx = 0;
    let dz = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    const moving = dx !== 0 || dz !== 0;
    const running = moving && (keys['ShiftLeft'] || keys['ShiftRight']);
    const speed = running ? cfg.player.runSpeed : cfg.player.walkSpeed;
    const r = cfg.player.radius;

    // Recuo automático após a patada do gato laranja
    if (knockbackTimer > 0) {
      knockbackTimer = Math.max(0, knockbackTimer - dt);
      blackCat.position.x += knockbackVx * dt;
      blackCat.position.z += knockbackVz * dt;
      resolveOutsideBoxes(blackCat.position, r);
    }

    // Movimento horizontal com colisão AABB nas caixas (desliza nos cantos)
    if (moving && !isFlipping && knockbackTimer <= 0) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;

      let nextX = Math.max(
        cfg.bounds.minX,
        Math.min(cfg.bounds.maxX, blackCat.position.x + dx * speed * dt)
      );
      let nextZ = Math.max(
        cfg.bounds.minZ,
        Math.min(cfg.bounds.maxZ, blackCat.position.z + dz * speed * dt)
      );

      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (blackCat.position.y >= b.height - 0.1) continue;

        if (
          Math.abs(nextX - b.x) < b.halfW + r &&
          Math.abs(blackCat.position.z - b.z) < b.halfD + r
        ) {
          nextX = blackCat.position.x;
        }
        if (
          Math.abs(nextX - b.x) < b.halfW + r &&
          Math.abs(nextZ - b.z) < b.halfD + r
        ) {
          nextZ = blackCat.position.z;
        }
      }

      blackCat.position.x = nextX;
      blackCat.position.z = nextZ;
      targetYaw = Math.atan2(dx, dz);
    }

    // Garante que o gato nunca fique preso dentro de uma caixa
    resolveOutsideBoxes(blackCat.position, r);

    // Guarda a última posição firme fora das caixas para retornar no salto mortal
    if (
      onGround &&
      !isFlipping &&
      blackCat.position.y <= 0.02 &&
      !isInsideAnyBoxFootprint(blackCat.position.x, blackCat.position.z, r)
    ) {
      lastGroundX = blackCat.position.x;
      lastGroundZ = blackCat.position.z;
    }

    // Rotação suave na direção do movimento
    let diff = targetYaw - blackCat.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    blackCat.rotation.y += diff * Math.min(1, dt * cfg.player.turnRate);

    // Descobre a altura de apoio (chão ou topo de alguma caixa)
    let supportY = 0;
    let supportBox = null;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      if (
        Math.abs(blackCat.position.x - b.x) < b.halfW + r * 0.7 &&
        Math.abs(blackCat.position.z - b.z) < b.halfD + r * 0.7 &&
        blackCat.position.y >= b.height - 0.28 &&
        b.height > supportY
      ) {
        supportY = b.height;
        supportBox = b;
      }
    }

    // Pulo normal ou salto mortal de volta para a posição anterior
    if (isFlipping) {
      flipTimer += dt;
      const p = Math.min(1, flipTimer / flipDuration);
      blackCat.position.x = flipStartX + (flipTargetX - flipStartX) * p;
      blackCat.position.z = flipStartZ + (flipTargetZ - flipStartZ) * p;
      blackCat.position.y += vy * dt;
      vy -= cfg.player.gravity * dt;

      if (p >= 1 || (vy < 0 && blackCat.position.y <= supportY)) {
        blackCat.position.x = flipTargetX;
        blackCat.position.z = flipTargetZ;
        resolveOutsideBoxes(blackCat.position, r);
        blackCat.position.y = Math.max(0, supportY);
        vy = 0;
        isFlipping = false;
        onGround = true;
        blackCat.userData.rig.rotation.x = 0;
        blackCat.userData.squash = 0.85;
      }
    } else {
      const prevVy = vy;
      blackCat.position.y += vy * dt;
      vy -= cfg.player.gravity * dt;

      if (blackCat.position.y <= supportY) {
        blackCat.position.y = supportY;

        if (supportBox && prevVy < -cfg.player.bounceMinImpact) {
          // Salta mais alto e dá um salto mortal voltando à posição anterior fora das caixas
          vy = cfg.player.boxJumpVelocity;
          onGround = false;
          isFlipping = true;
          flipTimer = 0;
          flipDuration = Math.max(0.75, (2 * vy) / cfg.player.gravity);
          flipStartX = blackCat.position.x;
          flipStartZ = blackCat.position.z;
          flipTargetX = lastGroundX;
          flipTargetZ = lastGroundZ;
          supportBox.bounceTimer = 0.24;
          blackCat.userData.squash = 1.0;
          Buragato.audio.playBoxJump();
        } else {
          if (prevVy < -2.0) {
            blackCat.userData.squash = 0.75;
            Buragato.audio.playStep(false);
          }
          vy = 0;
          onGround = true;
        }
      } else {
        onGround = false;
      }
    }

    // Passos miúdos sincronizados com andar/correr
    if (moving && onGround && !isFlipping && knockbackTimer <= 0) {
      stepTimer -= dt;
      if (stepTimer <= 0) {
        Buragato.audio.playStep(running);
        stepTimer = running ? 0.22 : 0.34;
      }
    } else {
      stepTimer = 0.08;
    }

    // Contagem de enjoo antes de vomitar
    if (sickTimer > 0) {
      sickTimer = Math.max(0, sickTimer - dt);
      if (sickTimer <= 0) {
        triggerBlackCatVomit();
      }
    }

    // Animação engraçada de vômito do gato preto
    if (vomitTimer > 0) {
      vomitTimer = Math.max(0, vomitTimer - dt);
    }
    const vomitPitch = vomitTimer > 0 ? 0.52 * Math.sin((vomitTimer / 0.65) * Math.PI) : 0;

    const speedRatio = moving && !isFlipping && knockbackTimer <= 0 ? (running ? 1.7 : 1.0) : 0;
    animateCat(blackCat, dt, t, speedRatio, !onGround || isFlipping, vomitPitch, 0);

    // Rotação do salto mortal (360° limpo no ar)
    if (isFlipping) {
      const p = Math.min(1, flipTimer / flipDuration);
      blackCat.userData.rig.rotation.x = -p * Math.PI * 2;
    }

    // IA do gato laranja: anda lentamente até peixe fresco, corre de volta se apodrecer/sumir
    if (orangeCat.visible) {
      // Procura peixe fresco mais próximo
      let targetFishIdx = -1;
      let bestDist = Infinity;
      for (let i = 0; i < activeFish.length; i++) {
        const f = activeFish[i];
        if (f.state !== 'fresh') continue;
        const d = Math.hypot(
          f.mesh.position.x - orangeCat.position.x,
          f.mesh.position.z - orangeCat.position.z
        );
        if (d < bestDist) {
          bestDist = d;
          targetFishIdx = i;
        }
      }

      if (orangeState === 'dodge') {
        orangeDodgeTimer = Math.max(0, orangeDodgeTimer - dt);
        const p = 1 - orangeDodgeTimer / 0.55;
        orangeCat.position.x = orangeDodgeStartX + (orangeDodgeTargetX - orangeDodgeStartX) * p;
        orangeCat.position.z = orangeDodgeStartZ + (orangeDodgeTargetZ - orangeDodgeStartZ) * p;
        orangeCat.position.y = Math.sin(p * Math.PI) * 0.95;
        animateCat(orangeCat, dt, t, 0, true, 0, 0);
        if (orangeDodgeTimer <= 0) {
          orangeCat.position.y = 0;
          orangeState = targetFishIdx >= 0 ? 'toFish' : 'guard';
        }
      } else if (orangeSwipeTimer > 0) {
        orangeSwipeTimer = Math.max(0, orangeSwipeTimer - dt);
        const sp = 1 - orangeSwipeTimer / 0.45;
        const lunge = Math.sin(sp * Math.PI);
        orangeCat.position.x = orangeGuardPos.x + (holePos.x - orangeGuardPos.x) * lunge * 0.7;
        orangeCat.position.z = orangeGuardPos.z + lunge * 0.85;
        animateCat(orangeCat, dt, t, 0, false, -0.1, 0);
        orangeCat.userData.legFR.rotation.x = -1.45 * lunge;
        orangeCat.userData.legFL.rotation.x = -0.35 * lunge;
      } else if (targetFishIdx >= 0) {
        orangeState = 'toFish';
        const f = activeFish[targetFishIdx];
        const dxF = f.mesh.position.x - orangeCat.position.x;
        const dzF = f.mesh.position.z - orangeCat.position.z;
        const distF = Math.hypot(dxF, dzF);

        const targetYawF = Math.atan2(dxF, dzF);
        let fDiff = targetYawF - orangeCat.rotation.y;
        while (fDiff > Math.PI) fDiff -= Math.PI * 2;
        while (fDiff < -Math.PI) fDiff += Math.PI * 2;
        orangeCat.rotation.y += fDiff * Math.min(1, dt * 8.0);

        if (distF < 0.65) {
          scene.remove(f.mesh);
          activeFish.splice(targetFishIdx, 1);
          orangeState = 'return';
        } else {
          // Anda lentamente até o peixe fresco
          const walkSpeed = 1.15;
          orangeCat.position.x += (dxF / distF) * walkSpeed * dt;
          orangeCat.position.z += (dzF / distF) * walkSpeed * dt;
          animateCat(orangeCat, dt, t, 0.8, false, 0.12, 0);
        }
      } else {
        const dxG = orangeGuardPos.x - orangeCat.position.x;
        const dzG = orangeGuardPos.z - orangeCat.position.z;
        const distG = Math.hypot(dxG, dzG);

        if (distG > 0.18) {
          // Volta correndo se o peixe apodreceu ou foi comido!
          orangeState = 'return';
          const runYaw = Math.atan2(dxG, dzG);
          let rDiff = runYaw - orangeCat.rotation.y;
          while (rDiff > Math.PI) rDiff -= Math.PI * 2;
          while (rDiff < -Math.PI) rDiff += Math.PI * 2;
          orangeCat.rotation.y += rDiff * Math.min(1, dt * 12.0);

          const runSpeed = 4.2;
          orangeCat.position.x += (dxG / distG) * runSpeed * dt;
          orangeCat.position.z += (dzG / distG) * runSpeed * dt;
          animateCat(orangeCat, dt, t, 1.65, false, 0, 0);
        } else {
          orangeState = 'guard';
          orangeCat.position.x = orangeGuardPos.x;
          orangeCat.position.z = orangeGuardPos.z;
          const watchYaw = Math.atan2(
            blackCat.position.x - orangeCat.position.x,
            blackCat.position.z - orangeCat.position.z
          );
          let wDiff = watchYaw - orangeCat.rotation.y;
          while (wDiff > Math.PI) wDiff -= Math.PI * 2;
          while (wDiff < -Math.PI) wDiff += Math.PI * 2;
          orangeCat.rotation.y += wDiff * Math.min(1, dt * 10.0);
          animateCat(orangeCat, dt, t, 0, false, -0.05, 0);
        }
      }
    }

    // Câmera top-down suave acompanhando o gato preto
    desiredCam.set(
      blackCat.position.x * 0.7,
      cfg.camera.offsetY,
      blackCat.position.z + cfg.camera.offsetZ
    );
    camPos.lerp(desiredCam, Math.min(1, dt * cfg.camera.followRate));
    camera.position.copy(camPos);
    lookTarget.set(blackCat.position.x * 0.85, 0.55, blackCat.position.z - 0.6);
    camera.lookAt(lookTarget);

    // Pegadinha do guarda-chuva: sai voando com o vento quando o gato chega perto
    if (umbrellaState === 'idle') {
      const distUmbrella = Math.hypot(
        blackCat.position.x - umbrella.position.x,
        blackCat.position.z - umbrella.position.z
      );
      if (distUmbrella < 1.8) {
        umbrellaState = 'flying';
        umbrellaTime = 0;
      }
    } else if (umbrellaState === 'flying') {
      umbrellaTime += dt;
      umbrella.position.x += dt * (2.4 + umbrellaTime * 1.4);
      umbrella.position.y += dt * (4.2 + umbrellaTime * 2.5);
      umbrella.position.z -= dt * (2.8 + umbrellaTime * 1.1);
      umbrella.rotation.z -= dt * 3.8;
      umbrella.rotation.x += dt * 2.1;
      umbrella.rotation.y += dt * 4.5;
      if (umbrella.position.y > 14) {
        umbrellaState = 'gone';
        umbrella.visible = false;
      }
    }

    // Buraco: se o gato laranja saiu para ir atrás de peixe fresco, não há patada e dá para entrar!
    const distToHole = Math.hypot(
      blackCat.position.x - holePos.x,
      blackCat.position.z - holePos.z
    );
    const orangeDistToHole = Math.hypot(
      orangeCat.position.x - holePos.x,
      orangeCat.position.z - holePos.z
    );
    const orangeGuarding = orangeState === 'guard' && orangeDistToHole <= 1.65;

    if (!orangeGuarding) {
      if (distToHole < 1.1) {
        triggerWin();
      }
    } else if (distToHole < 1.38 && knockbackTimer <= 0) {
      orangeSwipeTimer = 0.45;
      knockbackTimer = 0.52;
      isFlipping = false;
      blackCat.userData.rig.rotation.x = 0;

      const awayX = blackCat.position.x - holePos.x;
      const awayZ = Math.max(0.85, blackCat.position.z - holePos.z);
      const len = Math.hypot(awayX, awayZ) || 1;
      knockbackVx = (awayX / len) * 2.2;
      knockbackVz = (awayZ / len) * 5.6;
      vy = 3.2;
      onGround = false;
      blackCat.userData.squash = 0.9;
      Buragato.audio.playOrangeAttack();

      lives = Math.max(0, lives - 1);
      ui.setLives(lives, cfg.player.maxLives, true);
      if (lives <= 0) {
        triggerGameOver();
      }
    }
  }

  function updateGameOver(t) {
    // Close do céu com as nuvens e a chuva caindo
    camera.position.set(0, 3.0, 2.0);
    camera.lookAt(Math.sin(t * 0.22) * 0.6, 11.2, -9.0);
  }

  function updateEndCutscene(dt, t) {
    endCsTime += dt;
    blackCat.visible = false;
    orangeCat.visible = true;

    if (endCsTime < 1.8) {
      // Laranja volta correndo e vê o buraco ocupado
      ui.setSubtitle('');
      const dx = -0.2 - orangeCat.position.x;
      const dz = -7.0 - orangeCat.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.15) {
        const yaw = Math.atan2(dx, dz);
        orangeCat.rotation.y = yaw;
        orangeCat.position.x += (dx / dist) * 4.0 * dt;
        orangeCat.position.z += (dz / dist) * 4.0 * dt;
        animateCat(orangeCat, dt, t, 1.6, false, 0, 0);
      } else {
        orangeCat.rotation.y = Math.PI;
        animateCat(orangeCat, dt, t, 0, false, -0.05, 0);
      }
      camera.position.set(0.25, 1.05, -5.3);
      camera.lookAt(0, 0.78, -9.05);
    } else if (endCsTime < 4.9) {
      // Shot 01: contraplano — fundo do beco, laranja no meio
      ui.setSubtitle('Hei, sai daí. Esse é meu canto.');
      orangeCat.position.set(0, 0, -6.5);
      orangeCat.rotation.set(0, Math.PI, 0);
      animateCat(orangeCat, dt, t, 0, false, -0.08, Math.sin(t * 1.8) * 0.08);
      camera.position.set(0.08, 0.92, -8.55);
      camera.lookAt(0, 0.68, -4.0);
    } else if (endCsTime < 8.0) {
      // Shot 02: over-the-shoulder do laranja olhando o buraco
      ui.setSubtitle('hehe, só cabe um.');
      orangeCat.position.set(-0.28, 0, -6.75);
      orangeCat.rotation.set(0, Math.PI, 0);
      animateCat(orangeCat, dt, t, 0, false, -0.02, 0);
      camera.position.set(-0.02, 1.08, -5.45);
      camera.lookAt(0, 0.72, -9.05);
    } else if (endCsTime < 11.4) {
      // Shot 03: profile view — buraco na direita, laranja de perfil na esquerda
      ui.setSubtitle('Eu vou morrer de frio e virar sopa...');
      orangeCat.position.set(-0.1, 0, -6.65);
      orangeCat.rotation.set(0, Math.PI, 0);
      animateCat(orangeCat, dt, t, 0, false, 0.14, 0);
      camera.position.set(2.95, 0.88, -7.85);
      camera.lookAt(0, 0.7, -7.85);
    } else {
      // Congela no profile view e mostra as duas escolhas
      camera.position.set(2.95, 0.88, -7.85);
      camera.lookAt(0, 0.7, -7.85);
      mode = 'choice';
      ui.setModeUI(mode);
    }
  }

  function updateMergeCutscene(dt, t) {
    mergeTime += dt;

    if (mergeTime < 1.8) {
      // Shot 04: gato preto pula do buraco em cima do gato laranja
      ui.setSubtitle('');
      comicBackdrop.visible = false;
      scene.background.copy(skyBaseColor);
      scene.fog = defaultFog;
      if (!orangeJumpPlayed) {
        orangeJumpPlayed = true;
        Buragato.audio.playJump();
      }
      const p = Math.min(1, mergeTime / 1.1);
      blackCat.visible = true;
      orangeCat.visible = true;
      buragatoCat.visible = false;
      orangeCat.position.set(0, 0, -6.8);
      orangeCat.rotation.set(0, Math.PI, 0);
      blackCat.position.set(0, Math.sin(p * Math.PI) * 1.15, -8.8 + p * 2.0);
      blackCat.rotation.set(0, 0, 0);
      animateCat(blackCat, dt, t, 0, true, 0, 0);
      animateCat(orangeCat, dt, t, 0, false, -0.3, 0);
      camera.position.set(2.6, 1.05, -7.6);
      camera.lookAt(0, 0.75, -7.6);
    } else if (mergeTime < 5.2) {
      // Shot 05: fundo gráfico cômico + fusão em um único gato Buragato!
      const st = mergeTime - 1.8;
      comicBackdrop.visible = true;
      comicBackdrop.position.set(0, 1.2, -10.0);
      comicBackdrop.rotation.z = t * 2.2;
      scene.background.copy(comicBgColor);
      scene.fog = null;

      camera.position.set(0, 1.0, -3.5);
      camera.lookAt(0, 0.75, -7.0);

      if (st < 1.55) {
        ui.setSubtitle('');
        const spin = st / 1.55;
        const radius = (1 - spin) * 1.05;
        const angle = spin * Math.PI * 7;
        blackCat.visible = true;
        orangeCat.visible = true;
        buragatoCat.visible = false;
        blackCat.position.set(Math.cos(angle) * radius, 0.25 + spin * 0.25, -7.0 + Math.sin(angle) * radius);
        orangeCat.position.set(-Math.cos(angle) * radius, 0.25 + spin * 0.25, -7.0 - Math.sin(angle) * radius);
        blackCat.rotation.y = angle;
        orangeCat.rotation.y = angle + Math.PI;
        animateCat(blackCat, dt, t, 0, true, 0, 0);
        animateCat(orangeCat, dt, t, 0, true, 0, 0);
      } else {
        if (!mergeFlashDone) {
          mergeFlashDone = true;
          ui.triggerFlash(180);
          Buragato.audio.playOrangeJump();
          Buragato.audio.playMeow();
        }
        ui.setSubtitle('BURAGATO!!');
        blackCat.visible = false;
        orangeCat.visible = false;
        buragatoCat.visible = true;
        buragatoCat.position.set(0, Math.abs(Math.sin(t * 6)) * 0.12, -7.0);
        buragatoCat.rotation.y = Math.sin(t * 3.0) * 0.55;
        animateCat(buragatoCat, dt, t, 0, false, 0, 0);
      }
    } else {
      startPlayMerged();
    }
  }

  function updatePlayMerged(dt, t) {
    let dx = 0;
    let dz = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dz -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dz += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    const moving = dx !== 0 || dz !== 0;
    const running = moving && (keys['ShiftLeft'] || keys['ShiftRight']);
    const speed = running ? cfg.player.runSpeed : cfg.player.walkSpeed;

    if (moving) {
      const len = Math.hypot(dx, dz);
      dx /= len;
      dz /= len;
      buragatoCat.position.x = Math.max(-2.6, Math.min(2.6, buragatoCat.position.x + dx * speed * dt));
      buragatoCat.position.z = Math.max(-9.0, Math.min(-4.5, buragatoCat.position.z + dz * speed * dt));
      targetYaw = Math.atan2(dx, dz);
    }

    let diff = targetYaw - buragatoCat.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    buragatoCat.rotation.y += diff * Math.min(1, dt * cfg.player.turnRate);

    animateCat(buragatoCat, dt, t, moving ? (running ? 1.5 : 1.0) : 0, false, 0, 0);

    // Câmera focada apenas na parede e no buraco
    camera.position.set(0, 1.55, -2.9);
    camera.lookAt(0, 0.95, -9.05);

    if (Math.hypot(buragatoCat.position.x - holePos.x, buragatoCat.position.z - holePos.z) < 1.15) {
      startEnding2();
    }
  }

  function updateEnding1(t) {
    camera.position.set(0, 3.0, 2.0);
    camera.lookAt(Math.sin(t * 0.2) * 0.5, 11.2, -9.0);
  }

  function updateEnding2(dt, t) {
    ending2Time += dt;
    const p = Math.min(1, ending2Time / 3.2);
    const ease = 1 - Math.pow(1 - p, 2);
    camera.position.set(0, 1.55 + ease * 1.65, -2.9 + ease * 4.5);
    camera.lookAt(Math.sin(t * 0.2) * 0.4, 0.95 + ease * 10.2, -9.05);
  }

  function updateWin(dt, t) {
    animateCat(orangeCat, dt, t, 0, false, -0.06, Math.sin(t * 1.8) * 0.25);
    camera.position.set(1.35, 1.2, -4.6);
    camera.lookAt(0, 0.68, orangeCat.position.z);
  }

  // Inicializa UI, áudio ambiente e BGM na tela inicial e loop
  ui.setModeUI(mode);
  Buragato.audio.playAmbient(cfg.audio.titleVolume, cfg.audio.bgmTitleVolume);

  // Fallback para navegadores que bloqueiam autoplay até a primeira interação
  function unlockAmbient() {
    if (mode === 'title') {
      Buragato.audio.playAmbient(cfg.audio.titleVolume, cfg.audio.bgmTitleVolume);
    }
    global.removeEventListener('pointerdown', unlockAmbient);
    global.removeEventListener('keydown', unlockAmbient);
  }
  global.addEventListener('pointerdown', unlockAmbient, { once: true });
  global.addEventListener('keydown', unlockAmbient, { once: true });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    updateEnvironment(dt, t);

    if (mode === 'title') {
      updateTitle(dt, t);
    } else if (mode === 'cutscene') {
      updateCutscene(dt, t);
    } else if (mode === 'play') {
      updateGameplay(dt, t);
    } else if (mode === 'gameover') {
      updateGameOver(t);
    } else if (mode === 'endCutscene') {
      updateEndCutscene(dt, t);
    } else if (mode === 'choice') {
      animateCat(orangeCat, dt, t, 0, false, 0.14, 0);
      camera.position.set(2.95, 0.88, -7.85);
      camera.lookAt(0, 0.7, -7.85);
    } else if (mode === 'mergeCutscene') {
      updateMergeCutscene(dt, t);
    } else if (mode === 'playMerged') {
      updatePlayMerged(dt, t);
    } else if (mode === 'ending1') {
      updateEnding1(t);
    } else if (mode === 'ending2') {
      updateEnding2(dt, t);
    } else if (mode === 'win') {
      updateWin(dt, t);
    }

    renderer.render(scene, camera);
  }

  animate();
})(window);
