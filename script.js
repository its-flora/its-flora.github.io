document.body.classList.add('tab-mode');
// Google Apps Script를 웹 앱으로 배포한 뒤 생성된 URL을 아래에 붙여 넣으세요.
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz-tRPYatIAAiey-HEy8OjCbXj-V4DwFDNwurhNUTcAjTgzq2OiaRj8a3SDYLrq_tuk/exec';
const header = document.querySelector('.site-header');
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.menu-toggle');
const navLinks = [...document.querySelectorAll('.nav a')];

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
const sections = [...document.querySelectorAll('[data-section]')];
function showSection(id, updateUrl = true) {
  const target = sections.find(section => section.id === id) || sections[0];
  sections.forEach(section => section.hidden = section !== target);
  navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${target.id}`));
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  if (updateUrl) history.replaceState(null, '', `#${target.id}`);
}
navLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showSection(link.hash.slice(1));
}));
document.querySelector('.brand').addEventListener('click', event => {
  event.preventDefault();
  showSection('home');
});
showSection(location.hash.slice(1) || 'home', false);
window.addEventListener('hashchange', () => showSection(location.hash.slice(1), false));

const modal = document.querySelector('#modal');
const form = document.querySelector('#trial-form');
const formStatus = form.querySelector('.form-status');
const submitButton = form.querySelector('.submit-btn');
const content = {
  trial: ['FREE TRIAL', '첫 대화를 시작해요.', '관심 언어와 현재 레벨을 알려주시면 무료 체험 수업을 안내해 드립니다.'],
  login: ['MEMBER LOGIN', '다시 만나 반가워요.', '이메일을 입력하면 학습자 전용 페이지로 안내해 드립니다.']
};
document.querySelectorAll('[data-modal]').forEach(button => button.addEventListener('click', () => {
  const [, title, copy] = content[button.dataset.modal];
  const mode = button.dataset.modal;
  modal.dataset.mode = mode;
  modal.querySelector('.modal-title').textContent = title;
  modal.querySelector('.modal-copy').textContent = copy;
  submitButton.firstChild.textContent = mode === 'trial' ? '신청하기 ' : '로그인 ';
  form.querySelectorAll('.trial-only input, .trial-only select').forEach(field => field.disabled = mode !== 'trial');
  formStatus.textContent = '';
  formStatus.className = 'form-status';
  modal.showModal();
}));
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (modal.dataset.mode !== 'trial') {
    formStatus.textContent = '로그인 기능은 준비 중입니다.';
    return;
  }
  if (!GOOGLE_SCRIPT_URL) {
    formStatus.className = 'form-status error';
    formStatus.textContent = 'Google Sheets 연동 URL을 먼저 설정해 주세요.';
    return;
  }

  submitButton.disabled = true;
  formStatus.className = 'form-status';
  formStatus.textContent = '신청 정보를 전송하고 있습니다…';
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.submittedAt = new Date().toISOString();

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    form.reset();
    formStatus.className = 'form-status success';
    formStatus.textContent = '신청이 완료되었습니다. 곧 연락드릴게요!';
    setTimeout(() => modal.close(), 1800);
  } catch (error) {
    formStatus.className = 'form-status error';
    formStatus.textContent = '전송에 실패했습니다. 잠시 후 다시 시도해 주세요.';
  } finally {
    submitButton.disabled = false;
  }
});
