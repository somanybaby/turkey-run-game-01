// Synthesized sounds, no audio files: every gobble, blip and thud is
// built live with WebAudio, so the game stays offline and file-free.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ac() {
    if (ctx === null) {
      try {
        const Ctor = window.AudioContext ?? window.webkitAudioContext;
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx !== null && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const c = ac();
    if (c === null) return;
    const t0 = c.currentTime + when;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    /** The turkey's war-cry: three quick descending gobbles. */
    gobble() {
      tone(520, 0.09, 'sawtooth', 0.12, 0, 300);
      tone(460, 0.09, 'sawtooth', 0.12, 0.11, 260);
      tone(620, 0.14, 'sawtooth', 0.14, 0.22, 340);
    },
    /** Corn pickup: a bright two-note blip. */
    blip() {
      tone(880, 0.07, 'sine', 0.14);
      tone(1318, 0.1, 'sine', 0.12, 0.06);
    },
    /** Golden feather: a little rising arpeggio. */
    chime() {
      tone(1046, 0.09, 'triangle', 0.14);
      tone(1318, 0.09, 'triangle', 0.14, 0.08);
      tone(1568, 0.16, 'triangle', 0.14, 0.16);
    },
    /** Getting caught or burned: a low thud. */
    thud() {
      tone(140, 0.25, 'sine', 0.25, 0, 55);
      tone(90, 0.2, 'square', 0.1, 0.02, 45);
    },
    /** Escaped: a short fanfare. */
    fanfare() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, i * 0.13));
      tone(1318, 0.4, 'triangle', 0.16, 0.55);
    },
    /** Caught for good: a sad descending sting. */
    sting() {
      tone(392, 0.3, 'sawtooth', 0.1, 0, 370);
      tone(311, 0.3, 'sawtooth', 0.1, 0.28, 294);
      tone(233, 0.55, 'sawtooth', 0.12, 0.56, 196);
    },
    click() {
      tone(700, 0.05, 'sine', 0.1);
    },
  };
}
