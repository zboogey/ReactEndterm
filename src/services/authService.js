import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, isFirebaseConfigured } from './firebase'

/** Plain serialisable user object kept in Redux. */
const toUser = (u) =>
  u && { uid: u.uid, email: u.email, displayName: u.displayName || u.email.split('@')[0], createdAt: u.metadata.creationTime }

const ERRORS = {
  'auth/invalid-credential': 'Неверный email или пароль',
  'auth/wrong-password': 'Неверный email или пароль',
  'auth/user-not-found': 'Пользователь не найден',
  'auth/email-already-in-use': 'Этот email уже зарегистрирован',
  'auth/too-many-requests': 'Слишком много попыток, попробуйте позже',
  'auth/network-request-failed': 'Нет соединения с сервером',
  'auth/invalid-api-key': 'Firebase не настроен: проверьте .env',
}
export const authErrorMessage = (err) => ERRORS[err?.code] || err?.message || 'Ошибка авторизации'

const ensureConfigured = () => {
  if (!isFirebaseConfigured) throw new Error('Firebase не настроен: заполните переменные VITE_FIREBASE_* в .env')
}

export const authService = {
  async signup({ name, email, password }) {
    ensureConfigured()
    const { user } = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(user, { displayName: name })
    return toUser(user) // updateProfile mutates the current user in place
  },
  async login({ email, password }) {
    ensureConfigured()
    const { user } = await signInWithEmailAndPassword(auth, email, password)
    return toUser(user)
  },
  logout: () => signOut(auth),
  /** Firebase keeps the session in IndexedDB, so this fires with the user after reload. */
  subscribe: (cb) => onAuthStateChanged(auth, (u) => cb(toUser(u))),
}

/* ---- validation (shared by Login/Signup forms) ---- */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateSignup({ name, email, password, confirm }) {
  const e = {}
  if (!name.trim()) e.name = 'Введите имя'
  if (!EMAIL_RE.test(email)) e.email = 'Некорректный email'
  if (password.length < 8) e.password = 'Минимум 8 символов'
  else if (!/\d/.test(password)) e.password = 'Нужна хотя бы одна цифра'
  else if (!/[^A-Za-z0-9]/.test(password)) e.password = 'Нужен хотя бы один спецсимвол (!@#$…)'
  if (confirm !== password) e.confirm = 'Пароли не совпадают'
  return e
}

export function validateLogin({ email, password }) {
  const e = {}
  if (!EMAIL_RE.test(email)) e.email = 'Некорректный email'
  if (!password) e.password = 'Введите пароль'
  return e
}
