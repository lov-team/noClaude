const templeAudio = (() => {
  let context;
  let volume;
  let muted = false;
  let lastKnock = -Infinity;

  function startAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;

    if (!context) {
      try {
        context = new Audio();
      } catch {
        return false;
      }
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -10;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.09;
      volume = context.createGain();
      volume.connect(compressor).connect(context.destination);
    }
    if (context.state !== "running") context.resume().catch(() => {});
    return true;
  }

  function tone(start, frequency, peak, duration, wave = "sine", endFrequency = frequency) {
    const oscillator = context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration * 0.45);

    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(peak, start + 0.002);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope).connect(volume);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function knock(now) {
    if (now - lastKnock < 0.03) return;
    lastKnock = now;
    const pitch = 555 * (0.98 + Math.random() * 0.04);
    // Inharmonic resonances of a hollow wooden shell.
    tone(now, pitch, 0.32, 0.31);
    tone(now, pitch * 1.68, 0.18, 0.16);
    tone(now, pitch * 2.77, 0.1, 0.075);
    tone(now, pitch * 4.13, 0.06, 0.029, "triangle");
  }

  function ban(now) {
    tone(now, 195, 0.5, 0.28, "triangle", 60);
    tone(now, 735, 0.21, 0.049, "triangle", 210);
    tone(now + 0.058, 165, 0.17, 0.14, "square", 90);
  }

  function reply(now) {
    tone(now, 784, 0.09, 0.075, "square");
    tone(now + 0.045, 1047, 0.13, 0.14, "triangle");
  }

  function finish(now) {
    [523, 659, 784, 1047, 1319, 1568].forEach((note, index) => {
      const start = now + index * 0.08;
      tone(start, note, 0.17, 0.28, "triangle");
      tone(start, note / 2, 0.06, 0.15, "square");
    });
    tone(now + 0.58, 1047, 0.19, 0.46, "triangle", 196);
  }

  const cues = { knock, ban, reply, finish };

  function play(cue) {
    if (muted || !Object.hasOwn(cues, cue) || !startAudio()) return;
    cues[cue](context.currentTime);
  }

  function setMuted(value) {
    muted = value;
    if (volume) volume.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.005);
  }

  return { play, setMuted };
})();
