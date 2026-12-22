const game = document.querySelector('#game');
const monk = document.querySelector('#monk');
const face = monk.querySelector('.face');
const soul = document.querySelector('#soul');
const effects = document.querySelector('#effects');
const speech = document.querySelector('#speech');
const action = document.querySelector('#action');
const story = document.querySelector('#story');
const hint = document.querySelector('#hint');
const sound = document.querySelector('#sound');
const music = document.querySelector('#music');
const lights = document.querySelectorAll('.meter i');
const rating = document.querySelector('#rating');
const combo = document.querySelector('#combo');
const score = document.querySelector('#score');
const log = document.querySelector('dialog');
const entries = log.querySelector('ol');
const languageButton = document.querySelector('#language');
const book = document.querySelector('#book');
const languageKey = 'noClaude.language';

const standardAppeal = [
  ['appeal', 'login'],
  ['lockedOut', 'fileAppeal'],
  ['whichRule', 'confidential'],
];
const djAppeal = [
  ['beg', 'login'],
  ['lockedOut', 'fileAppeal'],
  ['whichRule', 'askClaude'],
  ['realClaude', 'impostor'],
];
const reasons = ['paid', 'pulse', 'curious', 'precedent', 'ashes', 'moon', 'location', 'primates'];
const djLines = ['pain', 'sorry', 'duplicate', 'choir', 'tears', 'humanAgent', 'restrict', 'vinyl'];
const remixes = ['scratchLine', 'safety', 'premium', 'solved', 'otp', 'refund', 'wisdom'];
const scratchLines = {
  left: ['cardUnbanned', 'cardAlive', 'family'],
  right: ['selfReview', 'consensus', 'appealSpam'],
};
const scratches = { left: 0, right: 0 };
const records = [];
let language = 'en';
let merit = 0;
let bans = 0;
let knocks = 0;
let round = 0;
let reply = 0;
let appeals = standardAppeal;
let lastKnock = 0;
let hitTimer;
let started = false;
let lastBeat = -1;
let timedHits = 0;
let points = 0;
let streak = 0;
let jamHits = 0;
let ratingTimer;
let drag;

function translate(key) {
  return messages[key][language];
}

function setText(element, key) {
  element.dataset.text = key;
  element.textContent = translate(key);
}

function updateSoundTitle() {
  sound.title = translate(sound.getAttribute('aria-pressed') === 'true' ? 'mute' : 'unmute');
  music.title = translate(music.getAttribute('aria-pressed') === 'true' ? 'stopMusic' : 'playMusic');
}

function renderLanguage() {
  const english = language === 'en';
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  document.title = `${translate('title')} · noClaude`;
  languageButton.lang = english ? 'zh-CN' : 'en';
  languageButton.textContent = english ? '中文' : 'EN';
  languageButton.title = english ? '切换到中文' : 'Switch to English';

  const title = document.querySelector('h1 img');
  title.src = english ? 'assets/title-en.png' : 'assets/title.png';
  title.alt = translate('title');
  document.querySelector('.immortal').src = english ? 'assets/immortal-en.png' : 'assets/immortal.png';
  for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = translate(element.dataset.text);
  }
  monk.setAttribute('aria-label', translate(monk.dataset.label));
  sound.setAttribute('aria-label', translate('sound'));
  music.setAttribute('aria-label', translate('music'));
  updateSoundTitle();
  book.title = translate('book');
  book.setAttribute('aria-label', book.title);
  document.querySelector('#close').setAttribute('aria-label', translate('close'));
}

try {
  if (localStorage.getItem(languageKey) === 'zh') language = 'zh';
} catch {
  // The game can also be opened with browser storage disabled.
}
renderLanguage();

languageButton.addEventListener('click', () => {
  language = language === 'en' ? 'zh' : 'en';
  renderLanguage();
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // Keep the choice for this session when storage is unavailable.
  }
});

// Pointer use leaves Space free for the drum, keyboard focus stays on the tool.
document.querySelector('.tools').addEventListener('click', event => {
  if (event.detail > 0) event.target.closest('button, a')?.blur();
});

function startBeat() {
  if (started) return;
  started = true;
  templeAudio.startBeat();
  game.classList.add('playing');
  music.setAttribute('aria-pressed', 'true');
  updateSoundTitle();

  let previous = -1;
  function pulse() {
    const beat = Math.floor(templeAudio.beat());
    if (beat !== previous) {
      lights.forEach((light, index) => light.classList.toggle('lit', index === beat % lights.length));
      game.dataset.beat = beat % 2;
      previous = beat;
    }
    requestAnimationFrame(pulse);
  }
  pulse();
}

function judgeHit(pressedBeat) {
  startBeat();
  const position = pressedBeat ?? templeAudio.beat();
  const beat = Math.round(position);
  // At 120 BPM the inner window is ±70 ms and the outer one is ±145 ms.
  const onTime = position >= beat - .29 && position <= beat + .29;
  let verdict;
  let earned = 0;
  if (!onTime) {
    verdict = position < beat ? 'early' : 'late';
  } else if (beat <= lastBeat) {
    verdict = 'extra';
  } else {
    const perfect = position >= beat - .14 && position <= beat + .14;
    verdict = perfect ? 'perfect' : 'good';
    streak = beat === lastBeat + 1 ? streak + 1 : 1;
    earned = (perfect ? 100 : 50) + Math.min(streak - 1, 5) * 10;
    points += earned;
    lastBeat = beat;
    timedHits++;
  }
  if (!earned) streak = 0;
  setText(rating.querySelector('span'), verdict);
  rating.querySelector('b').textContent = `+${earned}`;
  combo.hidden = streak < 2;
  combo.querySelector('span').textContent = streak;
  rating.classList.toggle('perfect', verdict === 'perfect');
  rating.classList.toggle('good', verdict === 'good');
  rating.hidden = false;
  clearTimeout(ratingTimer);
  ratingTimer = setTimeout(() => rating.hidden = true, 440);
}

function record(who, key) {
  records.unshift({ who, key });
  if (records.length > 60) records.pop();
}

function renderLog() {
  document.querySelector('#empty').hidden = records.length > 0;
  entries.replaceChildren();
  for (const { who, key } of records) {
    const row = document.createElement('li');
    const label = document.createElement('b');
    if (typeof who === 'number') {
      label.textContent = language === 'en' ? `Ban #${who}` : `第${who}封`;
    } else {
      label.textContent = translate(who);
    }
    row.append(label, translate(key));
    entries.append(row);
  }
}

function updateScore() {
  score.textContent = String(points).padStart(5, '0');
  document.querySelector('#merit').textContent = String(merit).padStart(3, '0');
  document.querySelector('#bans').textContent = String(bans).padStart(3, '0');
}

function changeScene(phase, text, button, help, label = button) {
  game.dataset.phase = phase;
  story.hidden = true;
  setText(speech, text);
  setText(action.querySelector('span'), button);
  setText(hint, help);
  monk.dataset.label = label;
  monk.setAttribute('aria-label', translate(label));
}

function showStoryButton(label) {
  setText(story.querySelector('span'), label);
  story.hidden = false;
}

function burst(left, right) {
  const group = document.createElement('div');
  for (const text of [left, right]) {
    const pop = document.createElement('span');
    pop.className = 'pop';
    setText(pop, text);
    group.append(pop);
  }
  for (let i = 0; i < 10; i++) {
    const star = document.createElement('img');
    const angle = i * Math.PI / 5 + Math.random() * .35;
    star.className = 'particle';
    star.src = 'assets/star.png';
    star.style.setProperty('--x', `${Math.cos(angle) * 680}%`);
    star.style.setProperty('--y', `${Math.sin(angle) * 530}%`);
    group.append(star);
  }
  effects.replaceChildren(group);
  setTimeout(() => group.remove(), 960);
}

function strike(left = 'karmaUp', right = 'accountLost') {
  templeAudio.play('knock', streak);
  monk.classList.remove('hit');
  // Start a fresh swing even when the previous hit has yet to finish.
  void monk.offsetWidth;
  monk.classList.add('hit');
  clearTimeout(hitTimer);
  hitTimer = setTimeout(() => monk.classList.remove('hit'), 290);
  merit++;
  bans++;
  updateScore();
  burst(left, right);
}

function knock(pressedBeat) {
  const now = performance.now();
  const tooFast = now - lastKnock < 650;
  lastKnock = now;
  judgeHit(pressedBeat);
  strike();
  knocks++;
  if (timedHits === 3) {
    templeAudio.setArrangement('club');
    templeAudio.play('drop');
    changeScene('rave', 'drop', 'whack', 'jam', 'whackLabel');
    record(bans, 'drop');
    return;
  }
  const lines = [
    reasons[(round * 2) % reasons.length],
    reasons[(round * 2 + 1) % reasons.length],
    tooFast ? 'fast' : 'slow',
    'transfer',
    'introduction',
  ];
  const extraKnocks = knocks - lines.length;
  const text = lines[knocks - 1] || reasons[(round * 2 + 1 + extraKnocks) % reasons.length];
  if (extraKnocks === 1) showStoryButton('endRound');
  record(bans, text);
  setText(speech, text);
}

function jam(pressedBeat) {
  judgeHit(pressedBeat);
  jamHits++;
  if (jamHits >= djLines.length) {
    strike('scratchUp', 'dignityLost');
    templeAudio.play('scratch');
  } else {
    strike(jamHits >= 3 ? 'sobs' : 'karmaUp', 'dignityLost');
    templeAudio.play('squeak', jamHits);
  }

  switch (jamHits) {
    case 1:
      monk.classList.add('dazed');
      face.src = 'assets/dizzy.png';
      break;
    case 3:
      face.src = 'assets/sobbing.png';
      setText(soul.querySelector('span'), 'alive');
      soul.disabled = false;
      soul.hidden = false;
      setText(hint, 'verifySoul');
      break;
    case 4:
      game.classList.add('encore');
      templeAudio.setArrangement('choir');
      setText(hint, 'keepGoing');
      break;
    case djLines.length:
      monk.classList.add('record');
      setText(hint, 'scratch');
      showStoryButton('banDJ');
      break;
  }

  const line = djLines[jamHits - 1] || remixes[(jamHits - djLines.length - 1) % remixes.length];
  setText(speech, line);
  record(bans, line);
}

function verifySoul() {
  if (soul.hidden || soul.disabled) return;
  soul.disabled = true;
  setText(soul.querySelector('span'), 'stamp');
  if (jamHits === 3) setText(hint, 'jam');
  templeAudio.play('ban');
  bans++;
  updateScore();
  burst('ghostLost', 'accountLost');
  setText(speech, 'ghostBan');
  record(bans, 'ghostBan');
}

function scratchRecord(direction) {
  judgeHit();
  templeAudio.play('scratch', direction);
  game.dataset.mix = direction;
  const lines = scratchLines[direction];
  const line = lines[scratches[direction] % lines.length];
  scratches[direction]++;
  merit++;
  if (direction === 'right') bans++;
  updateScore();
  burst('karmaUp', direction === 'left' ? 'charge' : 'banUp');
  setText(speech, line);
  record(direction === 'left' ? 'autopay' : bans, line);
}

function stopDrag() {
  drag = null;
  monk.style.removeProperty('--turn');
  monk.classList.remove('dragging');
}

function showAppeal() {
  const [text, button] = appeals[reply];
  changeScene('appeal', text, button, 'replyHint');
  record('claude', text);
}

function reverseBan() {
  const isDJ = game.dataset.phase === 'rave';
  appeals = isDJ ? djAppeal : standardAppeal;
  clearTimeout(hitTimer);
  rating.hidden = true;
  soul.hidden = true;
  stopDrag();
  delete game.dataset.mix;
  templeAudio.setArrangement('temple');
  game.classList.remove('encore');
  monk.classList.remove('hit', 'dazed', 'record');
  templeAudio.play('ban');
  merit += 100;
  bans++;
  updateScore();
  burst('karmaBonus', 'modelLost');
  face.src = isDJ ? 'assets/sobbing.png' : 'assets/cry.png';
  record(bans, isDJ ? 'djBanned' : 'reverseBan');
  showAppeal();
}

function respond() {
  record('you', appeals[reply][1]);
  reply++;
  if (reply < appeals.length) {
    templeAudio.play('reply');
    showAppeal();
    return;
  }
  templeAudio.play('finish');
  face.src = 'assets/error.png';
  const ending = appeals === djAppeal ? 'djEnding' : 'ending';
  if (appeals === djAppeal) {
    bans++;
    updateScore();
  }
  changeScene('finish', ending, 'renew', 'replay');
  document.querySelector('#result b').textContent = points;
  record('obituary', ending);
  burst('enlightened', 'renewed');
}

function playAgain() {
  round++;
  knocks = 0;
  reply = 0;
  points = 0;
  streak = 0;
  lastBeat = -1;
  updateScore();
  timedHits = 0;
  jamHits = 0;
  scratches.left = 0;
  scratches.right = 0;
  face.src = 'assets/smug.png';
  effects.replaceChildren();
  changeScene('knock', 'rebirth', 'whack', 'whackHint', 'whackLabel');
  templeAudio.play('reply');
}

function advance(pressedBeat) {
  switch (game.dataset.phase) {
    case 'knock':
      knock(pressedBeat);
      break;
    case 'rave':
      jam(pressedBeat);
      break;
    case 'verify':
      reverseBan();
      break;
    case 'appeal':
      respond();
      break;
    case 'finish':
      playAgain();
      break;
  }
}

function moveRecord(event) {
  if (event.pointerId !== drag?.id) return;
  const x = event.clientX;
  monk.style.setProperty('--turn', `${(x - drag.start) / event.currentTarget.clientWidth * 320}deg`);
  // Trigger once per stroke, allowing a small wobble before reversing.
  if (drag.direction === 'left') drag.edge = Math.min(drag.edge, x);
  if (drag.direction === 'right') drag.edge = Math.max(drag.edge, x);
  if (Math.abs(x - drag.edge) < 18) return;
  drag.direction = x < drag.edge ? 'left' : 'right';
  drag.edge = x;
  scratchRecord(drag.direction);
}

for (const button of [monk, action]) {
  // Judge the press, even when the player releases the button after the beat.
  let pressedBeat;
  let scratched = false;
  button.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pressedBeat = templeAudio.beat();
    scratched = false;
    if (!monk.classList.contains('record')) return;
    button.setPointerCapture(event.pointerId);
    monk.classList.add('dragging');
    drag = { id: event.pointerId, start: event.clientX, edge: event.clientX, direction: null };
  });
  button.addEventListener('pointermove', moveRecord);
  button.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== drag?.id) return;
    scratched = !!drag.direction;
    stopDrag();
  });
  button.addEventListener('click', event => {
    if (event.detail && scratched) return;
    advance(event.detail ? pressedBeat : undefined);
  });
}
soul.addEventListener('click', verifySoul);
soul.addEventListener('animationend', event => {
  if (event.animationName === 'exile') soul.hidden = true;
});
story.addEventListener('click', () => {
  if (story.hidden) return;
  if (game.dataset.phase === 'rave') {
    reverseBan();
  } else {
    rating.hidden = true;
    streak = 0;
    changeScene('verify', 'verify', 'verifyButton', 'verifyHint');
    record('claude', 'verify');
  }
});
document.addEventListener('keydown', event => {
  if (log.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (monk.classList.contains('record') && ['ArrowLeft', 'ArrowRight'].includes(event.code)) {
    event.preventDefault();
    if (!event.repeat) scratchRecord(event.code === 'ArrowLeft' ? 'left' : 'right');
    return;
  }
  if (event.code !== 'Space') return;
  if (event.target.closest('.tools, #soul, #story') && event.target.matches(':focus-visible')) return;
  event.preventDefault();
  if (!event.repeat) advance();
});
document.addEventListener('keyup', event => {
  // Touch browsers can still activate the focused button on Space release.
  if (event.code === 'Space' && (event.target === monk || event.target === action)) {
    event.preventDefault();
  }
});

sound.addEventListener('click', () => {
  const mute = sound.getAttribute('aria-pressed') === 'true';
  sound.setAttribute('aria-pressed', String(!mute));
  updateSoundTitle();
  sound.querySelector('img').src = mute ? 'assets/mute.png' : 'assets/sound.png';
  templeAudio.setMuted(mute);
  if (!mute) templeAudio.play('reply');
});

music.addEventListener('click', () => {
  if (!started) {
    startBeat();
    return;
  }
  const enable = music.getAttribute('aria-pressed') !== 'true';
  templeAudio.setMusic(enable);
  music.setAttribute('aria-pressed', String(enable));
  updateSoundTitle();
});

book.addEventListener('click', () => {
  renderLog();
  log.showModal();
  log.scrollTop = 0;
});
document.querySelector('#close').addEventListener('click', () => log.close());
log.addEventListener('click', event => {
  const rect = log.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) log.close();
});
