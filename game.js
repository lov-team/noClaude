const game = document.querySelector('#game');
const monk = document.querySelector('#monk');
const face = monk.querySelector('.face');
const effects = document.querySelector('#effects');
const speech = document.querySelector('#speech');
const action = document.querySelector('#action');
const hint = document.querySelector('#hint');
const sound = document.querySelector('#sound');
const log = document.querySelector('dialog');
const entries = log.querySelector('ol');
const languageButton = document.querySelector('#language');
const book = document.querySelector('#book');
const languageKey = 'noClaude.language';

const appeals = [
  ['appeal', 'login'],
  ['lockedOut', 'fileAppeal'],
  ['whichRule', 'confidential'],
];
const reasons = ['paid', 'pulse', 'curious', 'precedent', 'ashes', 'moon', 'location', 'primates'];
const records = [];
let language = 'en';
let merit = 0;
let bans = 0;
let knocks = 0;
let round = 0;
let reply = 0;
let lastKnock = 0;
let hitTimer;

function translate(key) {
  return messages[key][language];
}

function setText(element, key) {
  element.dataset.text = key;
  element.textContent = translate(key);
}

function updateSoundTitle() {
  sound.title = translate(sound.getAttribute('aria-pressed') === 'true' ? 'mute' : 'unmute');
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

languageButton.addEventListener('click', event => {
  language = language === 'en' ? 'zh' : 'en';
  renderLanguage();
  // A pointer click should leave Space available for the next strike.
  if (event.detail > 0) languageButton.blur();
  try {
    localStorage.setItem(languageKey, language);
  } catch {
    // Keep the choice for this session when storage is unavailable.
  }
});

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
  document.querySelector('#merit').textContent = String(merit).padStart(3, '0');
  document.querySelector('#bans').textContent = String(bans).padStart(3, '0');
}

function changeScene(phase, text, button, help, label = button) {
  game.dataset.phase = phase;
  setText(speech, text);
  setText(action.querySelector('span'), button);
  setText(hint, help);
  monk.dataset.label = label;
  monk.setAttribute('aria-label', translate(label));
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

function strike() {
  templeAudio.play('knock');
  monk.classList.remove('hit');
  // Start a fresh swing even when the previous hit has yet to finish.
  void monk.offsetWidth;
  monk.classList.add('hit');
  clearTimeout(hitTimer);
  hitTimer = setTimeout(() => monk.classList.remove('hit'), 290);
  merit++;
  bans++;
  updateScore();
  burst('karmaUp', 'accountLost');
}

function knock() {
  const now = performance.now();
  const tooFast = now - lastKnock < 650;
  lastKnock = now;
  strike();
  knocks++;
  const lines = [
    reasons[(round * 2) % reasons.length],
    reasons[(round * 2 + 1) % reasons.length],
    tooFast ? 'fast' : 'slow',
    'transfer',
    'introduction',
    'verify',
  ];
  const text = lines[knocks - 1];
  record(bans, text);
  if (knocks === lines.length) {
    changeScene('verify', text, 'verifyButton', 'verifyHint', 'verifyLabel');
  } else {
    setText(speech, text);
  }
}

function showAppeal() {
  const [text, button] = appeals[reply];
  changeScene('appeal', text, button, 'replyHint');
  record('claude', text);
}

function reverseBan() {
  clearTimeout(hitTimer);
  monk.classList.remove('hit');
  templeAudio.play('ban');
  merit += 100;
  bans++;
  updateScore();
  burst('karmaBonus', 'modelLost');
  face.src = 'assets/cry.png';
  record(bans, 'reverseBan');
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
  changeScene('finish', 'ending', 'renew', 'replay');
  record('obituary', 'ending');
  burst('enlightened', 'renewed');
}

function playAgain() {
  round++;
  knocks = 0;
  reply = 0;
  face.src = 'assets/smug.png';
  effects.replaceChildren();
  changeScene('knock', 'rebirth', 'whack', 'whackHint', 'whackLabel');
  templeAudio.play('reply');
}

function advance(target) {
  switch (game.dataset.phase) {
    case 'knock':
      knock();
      break;
    case 'verify':
      if (target === monk) {
        reverseBan();
      } else {
        strike();
        setText(speech, 'wrongTarget');
        record(bans, 'failed');
      }
      break;
    case 'appeal':
      respond();
      break;
    case 'finish':
      playAgain();
      break;
  }
}

monk.addEventListener('click', () => advance(monk));
action.addEventListener('click', () => advance(action));
document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || log.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.target.closest('.tools') && event.target.matches(':focus-visible')) return;
  event.preventDefault();
  if (!event.repeat) advance(monk);
});

sound.addEventListener('click', () => {
  const mute = sound.getAttribute('aria-pressed') === 'true';
  sound.setAttribute('aria-pressed', String(!mute));
  updateSoundTitle();
  sound.querySelector('img').src = mute ? 'assets/mute.png' : 'assets/sound.png';
  templeAudio.setMuted(mute);
  if (!mute) templeAudio.play('reply');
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
