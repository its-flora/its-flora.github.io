document.body.classList.add('tab-mode');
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
const content = {
  trial: ['FREE TRIAL', '첫 대화를 시작해요.', '관심 언어와 현재 레벨을 알려주시면 무료 체험 수업을 안내해 드립니다.'],
  login: ['MEMBER LOGIN', '다시 만나 반가워요.', '이메일을 입력하면 학습자 전용 페이지로 안내해 드립니다.']
};
document.querySelectorAll('[data-modal]').forEach(button => button.addEventListener('click', () => {
  const [, title, copy] = content[button.dataset.modal];
  modal.querySelector('.modal-title').textContent = title;
  modal.querySelector('.modal-copy').textContent = copy;
  modal.showModal();
}));
document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
