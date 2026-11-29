// Sound made from oscillators and noise: a punch, a clean hit, a block, a knockdown and the
// call bell. No audio files, so the game loads nothing at all from outside its own folder.

export function createAudio() {
  let ctx = null;

  function context() {
    if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
    return ctx;
  }

  function tone({ freq, to, type = 'sine', dur = 0.12, gain = 0.18, delay = 0 }) {
    const ac = context();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise({ dur = 0.1, gain = 0.16, cutoff = 1600, delay = 0 }) {
    const ac = context();
    if (!ac) return;
    const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, frames, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 12345;
    for (let i = 0; i < frames; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      data[i] = ((seed / 0x7fffffff) * 2 - 1) * (1 - i / frames);
    }
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, ac.currentTime + delay);
    const amp = ac.createGain();
    amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ac.destination);
    src.start(ac.currentTime + delay);
  }

  return {
    unlock() {
      const ac = context();
      if (ac && ac.state === 'suspended') ac.resume();
    },
    whoosh() {
      noise({ dur: 0.09, gain: 0.06, cutoff: 900 });
    },
    punch() {
      noise({ dur: 0.07, gain: 0.13, cutoff: 2600 });
      tone({ freq: 190, to: 90, type: 'triangle', dur: 0.08, gain: 0.1 });
    },
    hit() {
      noise({ dur: 0.12, gain: 0.22, cutoff: 1800 });
      tone({ freq: 130, to: 55, type: 'sawtooth', dur: 0.14, gain: 0.16 });
    },
    block() {
      noise({ dur: 0.06, gain: 0.14, cutoff: 4200 });
      tone({ freq: 520, to: 380, type: 'square', dur: 0.06, gain: 0.05 });
    },
    ko() {
      tone({ freq: 160, to: 42, type: 'sawtooth', dur: 0.55, gain: 0.2 });
      noise({ dur: 0.35, gain: 0.16, cutoff: 700 });
    },
    bell() {
      tone({ freq: 880, to: 870, type: 'sine', dur: 0.5, gain: 0.12 });
      tone({ freq: 1320, to: 1310, type: 'sine', dur: 0.4, gain: 0.06, delay: 0.02 });
    },
  };
}
