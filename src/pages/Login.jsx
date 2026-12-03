import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Vault } from '@lucasmarkes/hairline/react'
import { useAuth } from '../hooks/useAuth'
import { validateLogin } from '../services/authService'
import { isFirebaseConfigured } from '../services/firebase'
import { Field } from '../components/ui'

export default function Login() {
  const { user, login, loading, error } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from || '/dashboard'
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})

  if (user) return <Navigate to={from} replace />

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const submit = async (e) => {
    e.preventDefault()
    const errs = validateLogin(values)
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (await login(values)) navigate(from, { replace: true })
  }

  return (
    <div className="auth">
      <div className="auth-figure" aria-hidden="true">
        <Vault label="Сейф" intensity={0.5} />
      </div>
      <form className="card form auth-card" onSubmit={submit} noValidate>
        <h1>Вход</h1>
        {!isFirebaseConfigured && <p className="warning">Firebase не настроен: заполните .env (см. README).</p>}
        <Field label="Email" type="email" autoComplete="email" value={values.email} onChange={set('email')} error={errors.email} />
        <Field label="Пароль" type="password" autoComplete="current-password" value={values.password} onChange={set('password')} error={errors.password} />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="btn btn-primary" disabled={loading}>
          {loading ? 'Входим…' : 'Войти'}
        </button>
        <p className="muted">
          Нет аккаунта? <Link to="/signup">Зарегистрироваться</Link>
        </p>
      </form>
    </div>
  )
}
