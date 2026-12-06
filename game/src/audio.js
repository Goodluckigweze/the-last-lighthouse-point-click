// The Last Lighthouse — sounds: every sound is synthesized with WebAudio,
// so the game ships no audio files and makes no network request.
// One job: the noises.

export function makeSounds() {
  let ctx = null;
  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }
  function tone(freq, seconds, type, gainValue, when = 0) {
    try {
      const ac = audio();
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, ac.currentTime + when);
      gain.gain.exponentialRampToValueAtTime(gainValue, ac.currentTime + when + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + seconds);
      osc.connect(gain).connect(ac.destination);
      osc.start(ac.currentTime + when);
      osc.stop(ac.currentTime + when + seconds + 0.05);
    } catch {
      // Silence is better than a crash: the game plays on without sound.
    }
  }
  return {
    // A short click for looking, walking, and small refusals.
    blip() {
      tone(660, 0.09, 'sine', 0.08);
    },
    // A warm two-note chime for a puzzle step done right.
    chime() {
      tone(523.25, 0.35, 'triangle', 0.12);
      tone(783.99, 0.5, 'triangle', 0.1, 0.12);
    },
    // The Meridian's horn: three low blasts.
    horn() {
      for (let i = 0; i < 3; i++) {
        tone(98, 0.7, 'sawtooth', 0.07, i * 0.85);
        tone(147, 0.7, 'sawtooth', 0.05, i * 0.85);
      }
    },
  };
}
