// 120 BPM, four beats per bar. Each cell below is a sixteenth note.
const beatSeconds = 60 / 120;

function createBand(context, output) {
  const mix = context.createGain();
  mix.connect(output);
  const echo = context.createDelay();
  echo.delayTime.value = beatSeconds * .75;
  const echoLevel = context.createGain();
  echoLevel.gain.value = .18;
  echo.connect(echoLevel).connect(mix);

  const noise = context.createBuffer(1, Math.ceil(context.sampleRate * .2), context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  function envelope(source, start, duration, level, send = false) {
    const amp = context.createGain();
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(level, start + .003);
    amp.gain.exponentialRampToValueAtTime(.0001, start + duration);
    source.connect(amp).connect(mix);
    if (send) amp.connect(echo);
  }

  function note(start, midi, duration, level, type = 'triangle', send = false) {
    const osc = context.createOscillator();
    osc.type = type;
    osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    envelope(osc, start, duration, level, send);
    osc.start(start);
    osc.stop(start + duration);
  }

  function kick(start, level) {
    const drum = context.createOscillator();
    drum.frequency.setValueAtTime(172, start);
    drum.frequency.exponentialRampToValueAtTime(58, start + .049);
    drum.frequency.exponentialRampToValueAtTime(42, start + .31);
    envelope(drum, start, .39, level);
    drum.start(start);
    drum.stop(start + .4);
    note(start, 53, .075, .075);
  }

  function hiss(start, cutoff, duration, level) {
    const source = context.createBufferSource();
    source.buffer = noise;
    const filter = context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    source.connect(filter);
    envelope(filter, start, duration, level);
    source.start(start, 0, duration);
  }

  // Am7, Fmaj7, C6, Gsus. The plucked lead answers the player's woodblock.
  const bass = [45, 41, 36, 43];
  const chords = [[60, 64, 67], [57, 60, 64], [55, 60, 64], [55, 62, 69]];
  const melody = [
    [76, 0, 81, 0, 0, 79, 0, 76, 0, 0, 72, 0, 74, 0, 76, 0],
    [72, 0, 0, 69, 0, 72, 0, 0, 76, 0, 79, 0, 0, 76, 0, 0],
    [67, 0, 72, 0, 0, 76, 0, 79, 0, 0, 81, 0, 79, 0, 76, 0],
    [74, 0, 0, 72, 0, 69, 0, 0, 67, 0, 69, 0, 0, 72, 74, 0],
    [81, 0, 0, 79, 0, 76, 0, 0, 72, 0, 76, 0, 79, 0, 81, 0],
    [84, 0, 81, 0, 0, 79, 0, 76, 0, 0, 72, 0, 0, 69, 0, 0],
    [72, 0, 0, 0, 67, 0, 69, 0, 72, 0, 0, 74, 0, 76, 0, 0],
    [79, 0, 0, 76, 0, 74, 0, 72, 0, 0, 67, 0, 69, 0, 0, 0],
  ];

  // Two moving vowel resonances give the ghost choir a little "wah" on each answer.
  function sing(start, midi) {
    const voice = context.createOscillator();
    voice.type = 'sawtooth';
    const pitch = 440 * 2 ** ((midi - 69) / 12);
    voice.frequency.setValueAtTime(pitch * .84, start);
    voice.frequency.exponentialRampToValueAtTime(pitch, start + .046);
    voice.frequency.exponentialRampToValueAtTime(pitch * .97, start + .25);
    for (const [closed, open, level] of [[350, 830, .38], [940, 1380, .22]]) {
      const formant = context.createBiquadFilter();
      formant.type = 'bandpass';
      formant.Q.value = 4;
      formant.frequency.setValueAtTime(closed, start);
      formant.frequency.linearRampToValueAtTime(open, start + .04);
      formant.frequency.linearRampToValueAtTime(closed, start + .22);
      voice.connect(formant);
      envelope(formant, start, .41, level, true);
    }
    voice.start(start);
    voice.stop(start + .41);
  }

  function step(index, start, arrangement) {
    const rave = arrangement !== 'temple';
    const bar = Math.floor(index / 16) % melody.length;
    const cell = index % 16;
    const chord = bar % 4;
    const root = bass[chord];
    const pitch = melody[bar][cell];
    if (cell % 4 === 0) kick(start, rave ? .47 : .34);
    if (cell % 8 === 4) {
      hiss(start, 1350, .06, .17);
      hiss(start + .014, 1050, .17, .125);
      note(start, 55, .14, .1, 'sine');
    }
    if (cell % 4 === 2) {
      hiss(start, 6900, rave ? .16 : .09, .085);
      note(start, root, .36, rave ? .23 : .16);
      for (const key of chords[chord]) note(start, key, .22, rave ? .045 : .022);
    }
    if (cell === 0 || cell === 8) note(start, root, .54, .14, 'sine');
    if (pitch) {
      note(start, pitch, .46, .094, 'triangle', true);
      note(start, pitch + 12, .11, .031, 'sine');
    }
    if (rave) {
      if (cell % 2 === 1) hiss(start, 8000, .044, .045);
      if (cell % 4 === 3) note(start, root + 12, .16, .062, 'square');
      if (pitch) note(start, pitch - 12, .24, .038, 'square');
      if (chord === 3 && cell >= 13) hiss(start, 1500, .12, .12);
    }
    if (arrangement === 'choir' && (cell === 6 || cell === 12 || cell === 14)) {
      sing(start, chords[chord][cell === 12 ? 1 : 0]);
    }
  }

  function setEnabled(enabled) {
    mix.gain.setTargetAtTime(enabled ? 1 : 0, context.currentTime, .012);
  }

  return { step, setEnabled };
}
