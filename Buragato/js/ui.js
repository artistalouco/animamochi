(function (global) {
  const Buragato = (global.Buragato = global.Buragato || {});

  function createUI() {
    const stage = document.getElementById('stage');
    const ui = document.getElementById('ui');
    const titleScreen = document.getElementById('titleScreen');
    const startBtn = document.getElementById('startBtn');
    const skipHint = document.getElementById('skipHint');
    const subtitle = document.getElementById('subtitle');
    const hud = document.getElementById('hud');
    const livesHud = document.getElementById('livesHud');
    const meowPop = document.getElementById('meowPop');
    const gameOverScreen = document.getElementById('gameOverScreen');
    const gameOverRetryBtn = document.getElementById('gameOverRetryBtn');
    const choiceScreen = document.getElementById('choiceScreen');
    const choiceResolveBtn = document.getElementById('choiceResolveBtn');
    const choiceSelfishBtn = document.getElementById('choiceSelfishBtn');
    const endingScreen = document.getElementById('endingScreen');
    const endingText = document.getElementById('endingText');
    const endingRetryBtn = document.getElementById('endingRetryBtn');
    const comicFlash = document.getElementById('comicFlash');
    const winScreen = document.getElementById('winScreen');
    const retryBtn = document.getElementById('retryBtn');

    let meowTimer = null;
    let hitTimer = null;
    let flashTimer = null;

    function setModeUI(mode) {
      const inCinema =
        mode === 'cutscene' || mode === 'endCutscene' || mode === 'choice' || mode === 'mergeCutscene';
      const inPlay = mode === 'play' || mode === 'playMerged';
      const inEnding = mode === 'ending1' || mode === 'ending2';

      titleScreen.classList.toggle('hidden', mode !== 'title');
      skipHint.classList.toggle('hidden', mode !== 'cutscene');

      if (!inCinema) {
        subtitle.classList.add('hidden');
        subtitle.textContent = '';
      }

      hud.classList.toggle('hidden', !inPlay);
      livesHud.classList.toggle('hidden', mode !== 'play');
      gameOverScreen.classList.toggle('hidden', mode !== 'gameover');
      choiceScreen.classList.toggle('hidden', mode !== 'choice');
      endingScreen.classList.toggle('hidden', !inEnding);
      if (!inEnding) {
        endingScreen.classList.remove('visible');
      }
      winScreen.classList.toggle('hidden', mode !== 'win');
      ui.classList.toggle('cinema', inCinema);
    }

    function showEndingText(text) {
      endingText.textContent = text;
      endingScreen.classList.remove('hidden');
      endingScreen.classList.remove('visible');
      // Força reflow para o fade in sempre tocar suavemente
      void endingScreen.offsetWidth;
      endingScreen.classList.add('visible');
    }

    function triggerFlash(duration = 180) {
      comicFlash.classList.remove('hidden');
      comicFlash.classList.add('flash');
      clearTimeout(flashTimer);
      flashTimer = setTimeout(() => {
        comicFlash.classList.remove('flash');
        setTimeout(() => {
          comicFlash.classList.add('hidden');
        }, 260);
      }, duration);
    }

    function setSubtitle(text) {
      if (!text) {
        subtitle.classList.add('hidden');
        subtitle.textContent = '';
        return;
      }
      if (subtitle.textContent !== text) {
        subtitle.textContent = text;
      }
      subtitle.classList.remove('hidden');
    }

    function setLives(current, _max, pulse = false) {
      livesHud.textContent = String(current);

      if (pulse) {
        livesHud.classList.add('hit');
        clearTimeout(hitTimer);
        hitTimer = setTimeout(() => {
          livesHud.classList.remove('hit');
        }, 180);
      }
    }

    function showMeowPop(text = 'Miau!') {
      meowPop.textContent = text;
      meowPop.classList.add('active');
      clearTimeout(meowTimer);
      meowTimer = setTimeout(() => {
        meowPop.classList.remove('active');
      }, 450);
    }

    return {
      stage,
      titleScreen,
      startBtn,
      gameOverRetryBtn,
      choiceResolveBtn,
      choiceSelfishBtn,
      endingRetryBtn,
      retryBtn,
      setModeUI,
      showEndingText,
      triggerFlash,
      setSubtitle,
      setLives,
      showMeowPop
    };
  }

  Buragato.ui = {
    createUI
  };
})(window);
