import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Check, Circle } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { validateSignup } from '../services/authService'
import { Field } from '../components/ui'

const rules = [
  { test: (p) => p.length >= 8, text: '8+ символов' },
  { test: (p) => /\d/.test(p), text: 'цифра' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), text: 'спецсимвол' },
]

export default function Signup() {
  const { user, signup, loading, error } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const passed = useMemo(() => rules.map((r) => r.test(values.password)), [values.password])

  if (user) return <Navigate to="/dashboard" replace />

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    const errs = validateSignup(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (await signup(values)) navigate('/goals', { replace: true })
  }

  return (
    <div className="auth">
      <form className="card form auth-card" onSubmit={submit} noValidate>
        <h1>Регистрация</h1>
        <Field label="Имя" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <Field label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <Field label="Пароль" type="password" autoComplete="new-password" value={values.password} onChange={set('password')} error={errors.password} />
        <ul className="pw-rules" aria-label="Требования к паролю">
          {rules.map((r, i) => (
            <li key={r.text} className={passed[i] ? 'ok' : ''}>
              {passed[i] ? <Check className="icon" size={14} /> : <Circle className="icon" size={14} />} {r.text}
            </li>
          ))}
        </ul>
        <Field label="Повторите пароль" type="password" autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Создаём…' : 'Создать аккаунт'}
        </button>
        <p className="muted">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>
    </div>
  )
}
