(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});

  Buragato.CONFIG = {
    // Resolução interna 240x135 (zoom 4x em 960x540)
    renderWidth: 240,
    renderHeight: 135,

    // Paleta lavada e cozy (céu nublado cinza-branco + detalhes chapados)
    colors: {
      sky: 0xd8dfe8,
      fog: 0xd4dce6,
      hemiSky: 0xf4f7fb,
      hemiGround: 0x8d95a0,
      dirLight: 0xffffff,
      lampLight: 0xffdf9e,

      // Chão e calçada (quase chapados, dither mínimo)
      asphaltA: '#8b93a0',
      asphaltB: '#828a97',
      sidewalk: 0xc8ccd4,
      curb: 0xb2b7c2,

      // Paredes do beco (chapadas e claras)
      wallLeft: 0xd2d6dc,
      wallRight: 0xcbd0d8,
      wallBack: 0xcfd4dc,
      wallTrim: 0x9aa2b0,
      hole: 0x16181f,
      holeFrame: 0x8b93a2,

      // Céu e nuvens
      cloudBright: 0xfafcff,
      cloudSoft: 0xe3e8f0,

      // Loja cozy
      shopWall: 0xe6dfd3,
      shopTrim: 0x5c534c,
      shopWindow: 0xffe8b5,
      shopWindowFrame: 0x6e6258,
      shopDoor: 0x8f735c,
      shopAwningA: '#c96f6b',
      shopAwningB: '#f2ece4',
      shopSign: 0xf5efe6,

      // Poste
      lampPole: 0x4b5361,
      lampBulb: 0xfff1c4,
      lampHalo: 0xffe29c,

      // Vaso e planta
      pot: 0xc47e5c,
      potRim: 0xb06b4a,
      soil: 0x594a42,
      leafA: 0x6fa173,
      leafB: 0x588a5d,

      // Caixas de madeira/papelão
      crateWood: 0xc99c6b,
      crateWoodDark: 0xa67c52,
      crateCardboard: 0xd6b88e,
      crateTape: 0xb89668,

      // Lojas extras e prédio
      shop2Wall: 0xd7e0dc,
      shop2Trim: 0x55605c,
      shop2AwningA: '#5f877e',
      shop2AwningB: '#eef2f0',
      shop2Window: 0xfff0c9,

      shop3Wall: 0xdfd7df,
      shop3Trim: 0x5c535e,
      shop3AwningA: '#7f6d8c',
      shop3AwningB: '#f2edf5',
      shop3Window: 0xffe6ba,

      buildingMain: 0xbec5d1,
      buildingSide: 0xb0b8c6,
      buildingTrim: 0x8f98a8,
      buildingWindow: 0x9aa6ba,
      buildingWindowLit: 0xf7e6be,
      balconyRail: 0x687282,

      // Rachadura / caverna
      crackEdge: 0x9ba2af,
      crackInner: 0x2f333d,
      crackDeep: 0x111318,

      // Guarda-chuva
      umbrellaTop: 0xcf6370,
      umbrellaPole: 0x3b404c,

      // Chuva e respingos
      rain: 0xf0f5fc,
      splash: 0xeaf0f8,

      // Gatos
      catBlack: 0x1b1e26,
      catOrange: 0xe59853,
      catOrangeBelly: 0xf7dfc4,
      eyeBlack: 0xf7f9fc,
      eyeOrange: 0xfff3c4,
      pupil: 0x14161c
    },

    // Limites do beco
    bounds: {
      minX: -3.55,
      maxX: 3.55,
      minZ: -9.0,
      maxZ: 9.5
    },

    // Física e movimento (unidades por segundo)
    player: {
      maxLives: 7,
      walkSpeed: 3.0,
      runSpeed: 5.2,
      jumpVelocity: 5.8,
      boxJumpVelocity: 7.8,
      gravity: 16.5,
      turnRate: 12.0,
      radius: 0.26,
      bounceMinImpact: 2.6,
      holeRadius: 1.15
    },

    // Chuva e respingos no chão
    rain: {
      count: 200,
      speedY: 10.5,
      driftX: 0.7,
      splashCount: 22
    },

    // Câmera
    camera: {
      fov: 42,
      near: 0.1,
      far: 60,
      followRate: 6.0,
      offsetY: 5.8,
      offsetZ: 5.6
    },

    // Posições principais
    holePos: { x: 0, y: 0.62, z: -9.05 },

    // Volumes do áudio ambiente, BGM e efeitos (fácil de ajustar depois de testar)
    audio: {
      titleVolume: 0.35,
      cutsceneVolume: 0.45,
      gameplayVolume: 0.65,
      bgmTitleVolume: 0.25,
      bgmCutsceneVolume: 0.35,
      bgmGameplayVolume: 0.45,
      sfx: {
        meow: 0.15,
        walk: 0.025,
        run: 0.035,
        jump: 0.35,
        jumpBox: 0.42,
        catOrangeJump: 0.42,
        laranjaAttack: 0.3
      }
    }
  };
})(window);
