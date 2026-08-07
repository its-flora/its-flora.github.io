import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js';
import { createUserWithEmailAndPassword, EmailAuthProvider, getAuth, onAuthStateChanged, reauthenticateWithCredential, signInWithEmailAndPassword, signOut, updatePassword, updateProfile } from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc } from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyAb_w-Olci2HKlogvVHZygY6f-a6fw58-U',
  authDomain: 'test-49920.firebaseapp.com',
  projectId: 'test-49920',
  storageBucket: 'test-49920.firebasestorage.app',
  messagingSenderId: '189643609697',
  appId: '1:189643609697:web:a7000a8a7de5b130203c20'
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
document.body.classList.add('tab-mode');

const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz-tRPYatIAAiey-HEy8OjCbXj-V4DwFDNwurhNUTcAjTgzq2OiaRj8a3SDYLrq_tuk/exec';
const nav = document.querySelector('.nav');
const brandButton = document.querySelector('.brand');
const learningGroup = document.querySelector('.learning-menu-group');
const learningNav = document.querySelector('.learning-nav');
const learningBrand = document.querySelector('.learning-brand');
const navLinks = [...document.querySelectorAll('.nav a')];
const sections = [...document.querySelectorAll('[data-section]')];
const profileForm = document.querySelector('#profile-form');
const profileStatus = profileForm.querySelector('.profile-status');
const profileSaveButton = profileForm.querySelector('.profile-save');
const newPasswordInput = profileForm.elements.newPassword;
const confirmPasswordInput = profileForm.elements.confirmPassword;
const passwordMatchError = profileForm.querySelector('.password-match-error');
const reauthModal = document.querySelector('#reauth-modal');
const reauthForm = document.querySelector('#reauth-form');
const reauthStatus = reauthForm.querySelector('.reauth-status');

function validatePasswordMatch() {
  const mismatch = confirmPasswordInput.value.length > 0 && newPasswordInput.value !== confirmPasswordInput.value;
  passwordMatchError.classList.toggle('visible', mismatch);
  confirmPasswordInput.setAttribute('aria-invalid', String(mismatch));
  return !mismatch;
}

newPasswordInput.addEventListener('input', validatePasswordMatch);
confirmPasswordInput.addEventListener('input', validatePasswordMatch);

profileForm.querySelectorAll('.password-visibility').forEach(button => button.addEventListener('click', () => {
  const input = button.closest('.password-input').querySelector('input');
  const visible = input.type === 'text';
  input.type = visible ? 'password' : 'text';
  button.setAttribute('aria-pressed', String(!visible));
  button.setAttribute('aria-label', visible ? '비밀번호 보기' : '비밀번호 숨기기');
}));

brandButton.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  brandButton.setAttribute('aria-expanded', String(open));
});

learningBrand.addEventListener('click', () => {
  const open = learningNav.classList.toggle('open');
  learningBrand.setAttribute('aria-expanded', String(open));
});

async function loadProfile() {
  const user = auth.currentUser;
  if (!user) return;
  profileStatus.textContent = '회원정보를 불러오고 있습니다.';
  try {
    const snapshot = await getDoc(doc(db, 'users', user.uid));
    const profile = snapshot.exists() ? snapshot.data() : {};
    profileForm.elements.roleLabel.value = profile.role === 'teacher' ? '강사' : '학습자';
    profileForm.elements.profileEmail.value = user.email || profile.email || '';
    profileForm.elements.profileName.value = profile.name || user.displayName || '';
    profileForm.elements.profileNickname.value = profile.nickname || profile.name || user.displayName || '';
    profileForm.elements.profilePhone.value = profile.phone || '';
    profileStatus.textContent = '';
    profileStatus.className = 'profile-status form-status';
  } catch (error) {
    profileForm.elements.roleLabel.value = '';
    profileForm.elements.profileEmail.value = user.email || '';
    profileForm.elements.profileName.value = user.displayName || '';
    profileForm.elements.profileNickname.value = user.displayName || '';
    profileForm.elements.profilePhone.value = '';
    profileStatus.textContent = error.code === 'permission-denied'
      ? 'Firestore 읽기 권한이 없습니다. 보안 규칙을 확인해 주세요.'
      : '추가 회원정보를 불러오지 못했습니다. 네트워크와 Firestore 설정을 확인해 주세요.';
    profileStatus.className = 'profile-status form-status error';
    console.error('회원 프로필 불러오기 실패:', error);
  }
}

document.querySelectorAll('[data-learning-page]').forEach(button => button.addEventListener('click', () => {
  const page = button.dataset.learningPage;
  learningNav.classList.remove('open');
  learningBrand.setAttribute('aria-expanded', 'false');
  if (page === 'mypage') {
    showSection('mypage');
    loadProfile();
  }
}));

function showSection(id, updateUrl = true) {
  const target = sections.find(section => section.id === id) || sections[0];
  sections.forEach(section => { section.hidden = section !== target; });
  navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${target.id}`));
  nav.classList.remove('open');
  brandButton.setAttribute('aria-expanded', 'false');
  if (updateUrl) history.replaceState(null, '', `#${target.id}`);
}

navLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showSection(link.hash.slice(1));
}));
showSection(location.hash.slice(1) || 'home', false);
window.addEventListener('hashchange', () => showSection(location.hash.slice(1), false));

document.addEventListener('click', event => {
  if (!event.target.closest('.public-menu-group')) {
    nav.classList.remove('open');
    brandButton.setAttribute('aria-expanded', 'false');
  }
  if (!event.target.closest('.learning-menu-group')) {
    learningNav.classList.remove('open');
    learningBrand.setAttribute('aria-expanded', 'false');
  }
});

const modal = document.querySelector('#modal');
const form = document.querySelector('#trial-form');
const formStatus = form.querySelector('.form-status');
const submitButton = form.querySelector('.submit-btn');
const loginButton = document.querySelector('.login-btn');
const content = {
  trial: ['FREE TRIAL', '첫 대화를 시작해요.', '관심 언어와 현재 레벨을 알려주시면 무료 체험 수업을 안내해 드립니다.'],
  login: ['MEMBER LOGIN', '다시 만나 반가워요.', '이메일과 비밀번호로 로그인해 주세요.'],
  signup: ['MEMBER SIGN UP', '함께 배움을 시작해요.', '회원 유형과 기본 정보를 입력해 주세요.']
};

function setStatus(message = '', type = '') {
  formStatus.textContent = message;
  formStatus.className = `form-status${type ? ` ${type}` : ''}`;
}

function openModal(mode) {
  const [, title, copy] = content[mode];
  modal.dataset.mode = mode;
  modal.querySelector('.modal-title').textContent = title;
  modal.querySelector('.modal-copy').textContent = copy;
  submitButton.firstChild.textContent = mode === 'trial' ? '신청하기 ' : mode === 'signup' ? '회원가입 ' : '로그인 ';
  form.querySelectorAll('.trial-only input, .trial-only select').forEach(field => { field.disabled = mode !== 'trial'; });
  form.querySelectorAll('.signup-only input, .signup-only select').forEach(field => { field.disabled = mode !== 'signup'; });
  form.querySelectorAll('.auth-only input').forEach(field => { field.disabled = mode === 'trial'; });
  form.querySelector('.auth-switch').textContent = mode === 'signup' ? '로그인으로 돌아가기' : '회원가입';
  form.querySelector('[name="password"]').autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
  setStatus();
  if (!modal.open) modal.showModal();
}

document.querySelectorAll('[data-modal]').forEach(button => button.addEventListener('click', async () => {
  if (button.dataset.modal === 'login' && auth.currentUser) {
    await signOut(auth);
    return;
  }
  openModal(button.dataset.modal);
}));

document.querySelector('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
form.querySelector('.auth-switch').addEventListener('click', () => {
  openModal(modal.dataset.mode === 'signup' ? 'login' : 'signup');
});

onAuthStateChanged(auth, user => {
  loginButton.firstChild.textContent = user ? 'Log out ' : 'Log in ';
  loginButton.title = user ? `${user.email}로 로그인됨` : '';
  loginButton.setAttribute('aria-label', user ? `${user.email} 로그아웃` : '로그인');
  learningGroup.hidden = !user;
  if (!user) {
    learningNav.classList.remove('open');
    learningBrand.setAttribute('aria-expanded', 'false');
    if (document.querySelector('#mypage:not([hidden])')) showSection('home');
  }
});

function requestCurrentPassword() {
  reauthForm.reset();
  reauthStatus.textContent = '';
  reauthStatus.className = 'reauth-status form-status';
  reauthModal.showModal();
  setTimeout(() => reauthForm.elements.currentPassword.focus(), 0);
  return new Promise(resolve => {
    const finish = value => {
      reauthForm.removeEventListener('submit', submit);
      reauthModal.querySelector('.reauth-close').removeEventListener('click', cancel);
      resolve(value);
    };
    const submit = async event => {
      event.preventDefault();
      const button = reauthForm.querySelector('[type="submit"]');
      button.disabled = true;
      reauthStatus.textContent = '비밀번호를 확인하고 있습니다.';
      try {
        const user = auth.currentUser;
        const credential = EmailAuthProvider.credential(user.email, reauthForm.elements.currentPassword.value);
        await reauthenticateWithCredential(user, credential);
        reauthModal.close();
        finish(true);
      } catch (error) {
        reauthStatus.textContent = '현재 비밀번호가 올바르지 않습니다.';
        reauthStatus.className = 'reauth-status form-status error';
      } finally {
        button.disabled = false;
      }
    };
    const cancel = () => {
      reauthModal.close();
      finish(false);
    };
    reauthForm.addEventListener('submit', submit);
    reauthModal.querySelector('.reauth-close').addEventListener('click', cancel);
  });
}

profileForm.addEventListener('submit', async event => {
  event.preventDefault();
  const user = auth.currentUser;
  if (!user) {
    profileStatus.textContent = '로그인이 필요합니다.';
    profileStatus.className = 'profile-status form-status error';
    return;
  }
  const name = profileForm.elements.profileName.value.trim();
  const nickname = profileForm.elements.profileNickname.value.trim();
  const phone = profileForm.elements.profilePhone.value.trim();
  const newPassword = profileForm.elements.newPassword.value;
  const confirmPassword = profileForm.elements.confirmPassword.value;
  if (newPassword !== confirmPassword) {
    passwordMatchError.classList.add('visible');
    confirmPasswordInput.setAttribute('aria-invalid', 'true');
    confirmPasswordInput.focus();
    return;
  }
  if (newPassword && newPassword.length < 6) {
    alert('새 비밀번호는 6자 이상 입력해 주세요.');
    return;
  }

  const passwordConfirmed = await requestCurrentPassword();
  if (!passwordConfirmed) return;
  profileSaveButton.disabled = true;
  profileStatus.textContent = '비밀번호를 확인하고 있습니다.';
  profileStatus.className = 'profile-status form-status';
  try {
    profileStatus.textContent = '회원정보를 저장하고 있습니다.';
    await updateProfile(user, { displayName: nickname || name });
    if (newPassword) await updatePassword(user, newPassword);
    await setDoc(doc(db, 'users', user.uid), { name, nickname, phone, updatedAt: serverTimestamp() }, { merge: true });
    profileForm.elements.newPassword.value = '';
    profileForm.elements.confirmPassword.value = '';
    validatePasswordMatch();
    profileStatus.textContent = '회원정보가 정상적으로 변경되었습니다.';
    profileStatus.className = 'profile-status form-status success';
    alert('회원정보가 정상적으로 변경되었습니다.');
  } catch (error) {
    profileStatus.textContent = '저장하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    profileStatus.className = 'profile-status form-status error';
  } finally {
    profileSaveButton.disabled = false;
  }
});

function authMessage(code) {
  if (code === 'auth/invalid-credential') return '이메일 또는 비밀번호가 올바르지 않습니다.';
  if (code === 'auth/invalid-email') return '올바른 이메일 주소를 입력해 주세요.';
  if (code === 'auth/too-many-requests') return '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  if (code === 'auth/network-request-failed') return '네트워크 연결을 확인해 주세요.';
  return '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.';
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  submitButton.disabled = true;

  if (modal.dataset.mode === 'signup') {
    setStatus('회원가입을 처리하고 있습니다.');
    const data = new FormData(form);
    try {
      const credential = await createUserWithEmailAndPassword(auth, data.get('email').trim(), data.get('password'));
      await updateProfile(credential.user, { displayName: data.get('signupName').trim() });
      const profileSave = setDoc(doc(db, 'users', credential.user.uid), {
        role: data.get('role'),
        name: data.get('signupName').trim(),
        phone: data.get('signupPhone').trim(),
        email: credential.user.email,
        createdAt: serverTimestamp()
      });
      form.reset();
      setStatus('회원가입과 로그인이 완료되었습니다.', 'success');
      submitButton.disabled = false;
      modal.close();
      profileSave.catch(error => console.error('회원 프로필 저장 실패:', error));
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') setStatus('이미 가입된 이메일입니다.', 'error');
      else if (error.code === 'auth/weak-password') setStatus('비밀번호는 6자 이상 입력해 주세요.', 'error');
      else setStatus(authMessage(error.code), 'error');
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  if (modal.dataset.mode === 'login') {
    setStatus('로그인 중입니다.');
    try {
      const data = new FormData(form);
      await signInWithEmailAndPassword(auth, data.get('email').trim(), data.get('password'));
      form.reset();
      setStatus('로그인되었습니다.', 'success');
      setTimeout(() => modal.close(), 700);
    } catch (error) {
      setStatus(authMessage(error.code), 'error');
    } finally {
      submitButton.disabled = false;
    }
    return;
  }

  setStatus('신청 정보를 전송하고 있습니다.');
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
    setStatus('신청이 완료되었습니다. 곧 연락드릴게요!', 'success');
    setTimeout(() => modal.close(), 1800);
  } catch (error) {
    setStatus('전송에 실패했습니다. 잠시 후 다시 시도해 주세요.', 'error');
  } finally {
    submitButton.disabled = false;
  }
});
