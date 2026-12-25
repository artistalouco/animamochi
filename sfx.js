const MUTE_KEY = "mesarpg_muted_v1";

export function createSfx() {
  let ctx = null;
  let muted = localStorage.getItem(MUTE_KEY) === "1";

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", gainPeak = 0.045, delay = 0, endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
      if (!muted) tone(520, 0.07, "triangle", 0.03);
      return muted;
    },
    playDiceReveal() {
      tone(440, 0.07, "triangle", 0.035, 0, 620);
      tone(660, 0.12, "sine", 0.04, 0.055);
    },
    playDmTick() {
      tone(680, 0.05, "sine", 0.03, 0);
      tone(880, 0.06, "sine", 0.028, 0.07);
    },
    playTurnChime() {
      tone(523.25, 0.14, "triangle", 0.035, 0);
      tone(659.25, 0.18, "sine", 0.03, 0.08);
    },
    playTileToggle(blocked) {
      if (blocked) {
        tone(240, 0.055, "square", 0.02, 0, 150);
      } else {
        tone(340, 0.055, "triangle", 0.025, 0, 480);
      }
    }
  };
}
