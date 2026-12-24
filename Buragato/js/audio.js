(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});

  function createSound(src, volume = 0.35, loop = false) {
    const el = new Audio(src);
    el.preload = 'auto';
    el.loop = loop;
    el.volume = volume;
    return el;
  }

  function safePlay(el, restart = true) {
    if (!el) return;
    if (restart) {
      el.currentTime = 0;
    }
    const p = el.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {});
    }
  }

  const sfxCfg = () => (Buragato.CONFIG && Buragato.CONFIG.audio && Buragato.CONFIG.audio.sfx) || {};

  // Ambiente e música
  const ambientAudio = createSound('ambient.mp3', 0.35, true);
  const bgmAudio = createSound('bgm.flac', 0.25, true);

  // Efeitos sonoros reais
  const meowAudio = createSound('catMiau.mp3', 0.15, false);
  const walkAudio = createSound('walk.mp3', 0.25, false);
  const runAudio = createSound('run.mp3', 0.28, false);
  const jumpAudio = createSound('jump.mp3', 0.35, false);
  const jumpBoxAudio = createSound('jumpBox.mp3', 0.42, false);
  const orangeJumpAudio = createSound('catOrangeJump.mp3', 0.42, false);
  const orangeAttackAudio = createSound('Laranjaattack.mp3', 0.3, false);

  function syncVolumes() {
    const s = sfxCfg();
    if (typeof s.meow === 'number') meowAudio.volume = s.meow;
    if (typeof s.walk === 'number') walkAudio.volume = s.walk;
    if (typeof s.run === 'number') runAudio.volume = s.run;
    if (typeof s.jump === 'number') jumpAudio.volume = s.jump;
    if (typeof s.jumpBox === 'number') jumpBoxAudio.volume = s.jumpBox;
    if (typeof s.catOrangeJump === 'number') orangeJumpAudio.volume = s.catOrangeJump;
    if (typeof s.laranjaAttack === 'number') orangeAttackAudio.volume = s.laranjaAttack;
  }

  function playAmbient(volume, bgmVolume) {
    ambientAudio.volume = volume;
    if (ambientAudio.paused) {
      safePlay(ambientAudio, false);
    }

    if (typeof bgmVolume === 'number') {
      bgmAudio.volume = bgmVolume;
    }
    if (bgmAudio.paused) {
      safePlay(bgmAudio, false);
    }
  }

  function playMeow() {
    syncVolumes();
    safePlay(meowAudio, true);
  }

  function playStep(running = false) {
    syncVolumes();
    safePlay(running ? runAudio : walkAudio, true);
  }

  function playJump() {
    syncVolumes();
    safePlay(jumpAudio, true);
  }

  function playBoxJump() {
    syncVolumes();
    safePlay(jumpBoxAudio, true);
  }

  function playOrangeJump() {
    syncVolumes();
    safePlay(orangeJumpAudio, true);
  }

  function playOrangeAttack() {
    syncVolumes();
    safePlay(orangeAttackAudio, true);
  }

  Buragato.audio = {
    playAmbient,
    playMeow,
    playStep,
    playJump,
    playBoxJump,
    playOrangeJump,
    playOrangeAttack
  };
})(window);
