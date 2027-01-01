// Synthesized Arcade SFX via Web Audio API (zero external audio files needed)
(function (global) {
  let ctx = null;
  let muted = false;
  let lastShootAt = 0;
  let lastTickAt = 0;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, dur, type, vol, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(dur, vol, filterFreq, delay = 0) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq || 1000, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  const SoundFX = {
    unlock() {
      ensureCtx();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playShoot(tier) {
      const now = performance.now();
      const minGap = tier === 3 ? 55 : tier === 4 ? 110 : 70;
      if (now - lastShootAt < minGap) return;
      lastShootAt = now;
      if (tier === 1) {
        tone(540, 170, 0.055, "square", 0.055);
        noiseBurst(0.035, 0.04, 1800);
      } else if (tier === 2) {
        tone(220, 68, 0.11, "sawtooth", 0.09);
        noiseBurst(0.08, 0.085, 850);
      } else if (tier === 3) {
        tone(680, 260, 0.045, "sawtooth", 0.05);
        noiseBurst(0.03, 0.045, 2200);
      } else {
        tone(920, 620, 0.095, "sine", 0.06);
        tone(460, 690, 0.095, "triangle", 0.04);
      }
    },
    playGateTick(val) {
      const now = performance.now();
      if (now - lastTickAt < 45) return;
      lastTickAt = now;
      const base = 420 + Math.min(20, Math.max(-6, val)) * 22;
      tone(base, base * 1.16, 0.05, "triangle", 0.075);
    },
    playGateFlip() {
      tone(523, 659, 0.09, "triangle", 0.12, 0);
      tone(659, 784, 0.11, "triangle", 0.12, 0.06);
      tone(784, 1046, 0.16, "sine", 0.14, 0.12);
    },
    playGatePass(positive) {
      if (positive) {
        tone(440, 660, 0.1, "triangle", 0.12, 0);
        tone(660, 880, 0.16, "sine", 0.13, 0.07);
      } else {
        tone(240, 110, 0.18, "sawtooth", 0.1);
      }
    },
    playCrateHit() {
      tone(210, 120, 0.045, "square", 0.045);
    },
    playCrateBreak() {
      noiseBurst(0.16, 0.12, 650);
      tone(392, 523, 0.1, "triangle", 0.12, 0);
      tone(523, 784, 0.12, "triangle", 0.13, 0.07);
      tone(784, 1175, 0.2, "sine", 0.14, 0.14);
    },
    playLightning() {
      noiseBurst(0.09, 0.08, 3200);
      tone(1280, 320, 0.11, "sawtooth", 0.065);
    },
    playBossWarning() {
      for (let i = 0; i < 3; i++) {
        tone(340, 560, 0.22, "sawtooth", 0.11, i * 0.34);
        tone(560, 340, 0.18, "sawtooth", 0.09, i * 0.34 + 0.18);
      }
    },
    playZombiePop() {
      tone(300, 120, 0.06, "triangle", 0.05);
    },
    playSquadHurt() {
      tone(180, 75, 0.12, "sawtooth", 0.09);
      noiseBurst(0.08, 0.07, 450);
    },
    playVictory() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => tone(n, n * 1.02, 0.22, "triangle", 0.13, idx * 0.11));
    },
    playDefeat() {
      const notes = [392, 330, 262, 196];
      notes.forEach((n, idx) => tone(n, n * 0.94, 0.24, "sawtooth", 0.09, idx * 0.13));
    },
  };

  global.SoundFX = SoundFX;
})(window);
