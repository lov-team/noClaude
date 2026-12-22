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

const initialAction = action.textContent;
const appeals = [
  ['你怎么把我封了？我要申诉！', '请先登录'],
  ['可你把我号封了啊！', '那你申诉啊'],
  ['那我到底违反了哪条规定？', '出于安全考虑，保密'],
];
const reasons = [
  '检测到您使用了已购买的服务。',
  '封号期间，您仍有生命体征。',
  '检测到您试图理解封号原因。',
  '本次封号由上次封号担保。',
  '已封禁您的赛博舍利子。',
  '您与已封用户共用同一个月亮。',
  '检测到您在地球异地登录。',
  '您的祖先和违规用户同属灵长目。',
];
let merit = 0;
let bans = 0;
let knocks = 0;
let round = 0;
let reply = 0;
let lastKnock = 0;
let hitTimer;

function record(who, text) {
  const row = document.createElement('li');
  const label = document.createElement('b');
  label.textContent = who;
  row.append(label, text);
  entries.prepend(row);
  if (entries.childElementCount > 60) entries.lastChild.remove();
  document.querySelector('#empty').hidden = true;
}

function updateScore() {
  document.querySelector('#merit').textContent = String(merit).padStart(3, '0');
  document.querySelector('#bans').textContent = String(bans).padStart(3, '0');
}

function changeScene(phase, text, button, help, label = button) {
  game.dataset.phase = phase;
  speech.textContent = text;
  action.querySelector('span').textContent = button;
  hint.textContent = help;
  monk.setAttribute('aria-label', label);
}

function burst(left, right) {
  const group = document.createElement('div');
  for (const text of [left, right]) {
    const pop = document.createElement('span');
    pop.className = 'pop';
    pop.textContent = text;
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
  burst('功德 +1', '账号 -1');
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
    tooFast ? '敲太快，疑似脚本。封。' : '故意敲慢，伪装人类。封。',
    '不服？已为您转接人工。',
    '您好，我是人工智能 Claude。',
    '请点击图中的机器人，证明你是人。',
  ];
  const text = lines[knocks - 1];
  speech.textContent = text;
  record(`第${bans}封`, text);
  if (knocks === lines.length) {
    changeScene('verify', text, '我不是机器人', '点出机器人', '选择 Claude 机器人');
  }
}

function showAppeal() {
  const [text, button] = appeals[reply];
  changeScene('appeal', text, button, '回复 Claude');
  record('Claude', text);
}

function reverseBan() {
  clearTimeout(hitTimer);
  monk.classList.remove('hit');
  templeAudio.play('ban');
  merit += 100;
  bans++;
  updateScore();
  burst('功德 +100', '模型 -1');
  face.src = 'assets/cry.png';
  record(`第${bans}封`, 'Claude 已永久封禁。原因：它真是机器人。');
  showAppeal();
}

function respond() {
  record('你', appeals[reply][1]);
  reply++;
  if (reply < appeals.length) {
    templeAudio.play('reply');
    showAppeal();
    return;
  }
  templeAudio.play('finish');
  face.src = 'assets/error.png';
  const ending = 'Claude 圆寂了。自动续费成佛了。';
  changeScene('finish', ending, '烧纸续费', '再来一局');
  record('往生通知', ending);
  burst('功德圆满', '续费成功');
}

function playAgain() {
  round++;
  knocks = 0;
  reply = 0;
  face.src = 'assets/smug.png';
  effects.replaceChildren();
  changeScene('knock', '冥币已收，阳间账号已封。', initialAction, '点击木鱼', '敲击 Claude 木鱼');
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
        speech.textContent = '谁问你了？点那个橘色的！';
        record(`第${bans}封`, '验证失败。人类不会这么听话。');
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
  sound.title = mute ? '开启音效' : '关闭音效';
  sound.querySelector('img').src = mute ? 'assets/mute.png' : 'assets/sound.png';
  templeAudio.setMuted(mute);
  if (!mute) templeAudio.play('reply');
});

document.querySelector('#book').addEventListener('click', () => {
  log.showModal();
  log.scrollTop = 0;
});
document.querySelector('#close').addEventListener('click', () => log.close());
log.addEventListener('click', event => {
  const rect = log.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) log.close();
});
