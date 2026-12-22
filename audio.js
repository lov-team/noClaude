const templeAudio = (() => {
  let context;
  let volume;
  let muted = false;
  let lastKnock = -Infinity;
  let lastReaction = -Infinity;
  let band;
  let startTime;
  let nextStep = 0;
  let scheduler;
  let musicOn = true;
  let arrangement = 'temple';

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
      // Leave headroom for a scratch and a drum hit on the same downbeat.
      const master = context.createGain();
      master.gain.value = .75;
      volume = context.createGain();
      volume.gain.value = muted ? 0 : 1;
      volume.connect(compressor).connect(master).connect(context.destination);
      band = createBand(context, volume);
    }
    if (context.state !== "running") context.resume().catch(() => {});
    return true;
  }

  function clock() {
    return context ? context.currentTime : performance.now() / 1000;
  }

  function beat() {
    if (startTime === undefined) return 0;
    const latency = Math.min(context?.outputLatency || 0, .12);
    return Math.max(0, (clock() - startTime - latency) / beatSeconds);
  }

  function schedule() {
    const now = clock();
    const stepLength = beatSeconds / 4;
    // Skip elapsed notes after a stalled tab instead of playing them all at once.
    nextStep = Math.max(nextStep, Math.ceil((now - startTime) / stepLength));
    while (startTime + nextStep * stepLength < now + .12) {
      band.step(nextStep, startTime + nextStep * stepLength, arrangement);
      nextStep++;
    }
  }

  function syncMusic() {
    clearInterval(scheduler);
    if (!band || startTime === undefined) return;
    const playing = musicOn && !muted && !document.hidden;
    band.setEnabled(playing);
    if (playing) {
      schedule();
      scheduler = setInterval(schedule, 30);
    }
  }

  function startBeat() {
    if (startTime !== undefined) return;
    startAudio();
    startTime = clock() + .02;
    syncMusic();
  }

  function setMusic(enabled) {
    musicOn = enabled;
    if (enabled) startAudio();
    syncMusic();
  }

  document.addEventListener('visibilitychange', () => {
    if (!context) return;
    if (document.hidden) context.suspend().catch(() => {});
    else context.resume().catch(() => {});
    syncMusic();
  });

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

  function knock(now, streak) {
    if (now - lastKnock < 0.03) return;
    lastKnock = now;
    const notes = [523.25, 587.33, 659.26, 784, 880, 784, 659.26, 587.33];
    const pitch = streak ? notes[(streak - 1) % notes.length] : 555 * (0.98 + Math.random() * 0.04);
    // Inharmonic resonances of a hollow wooden shell.
    tone(now, pitch, 0.32, 0.31);
    tone(now, pitch * 1.68, 0.18, 0.16);
    tone(now, pitch * 2.77, 0.1, 0.075);
    tone(now, pitch * 4.13, 0.06, 0.029, "triangle");
    if (streak) tone(now, pitch / 2, .13, .42, "triangle");
  }

  function drop(now) {
    for (let i = 0; i < 3; i++) {
      tone(now + i * .075, 165 * (i + 1), .12, .15, "square", 330 * (i + 1));
    }
    tone(now + .225, 220, .48, .52, "triangle", 55);
  }

  function squeak(now, hit) {
    if (now - lastReaction < .085) return;
    lastReaction = now;
    const pitch = [440, 523, 659, 784][(hit - 1) % 4];
    tone(now + .035, pitch, .14, .12, "triangle", pitch * 1.9);
    tone(now + .105, pitch * 1.9, .13, .26, "triangle", pitch * .45);
    tone(now + .04, 130, .21, .17, "sine", 55);
  }

  function scratch(now, direction) {
    if (now - lastReaction < .08) return;
    lastReaction = now;
    const [from, to] = direction === 'left' ? [110, 830] : [830, 110];
    for (const factor of [1, 1.06]) {
      tone(now, from * factor, .068, .17, "sawtooth", to);
      tone(now + .1, to * factor, .048, .14, "sawtooth", from * .82);
    }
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

  const cues = { knock, ban, reply, finish, drop, squeak, scratch };

  function play(cue, detail) {
    if (muted || !Object.hasOwn(cues, cue) || !startAudio()) return;
    cues[cue](context.currentTime, detail);
  }

  function setMuted(value) {
    muted = value;
    if (volume) volume.gain.setTargetAtTime(muted ? 0 : 1, context.currentTime, 0.005);
    syncMusic();
  }

  function setArrangement(name) {
    arrangement = name;
  }

  return { play, setMuted, startBeat, beat, setMusic, setArrangement };
})();
