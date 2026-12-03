import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

const links = [
  { to: '/assets', label: 'Активы' },
  { to: '/goals', label: 'Цели', auth: true },
  { to: '/dashboard', label: 'Дашборд', auth: true },
  { to: '/about', label: 'Методология' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const online = useOnlineStatus()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="logo" onClick={close}>
          <span className="logo-mark" aria-hidden="true" />
          Goalfolio
        </Link>

        <button className="btn-icon nav-toggle" aria-expanded={open} aria-controls="nav-menu" onClick={() => setOpen(!open)}>
          <span className="sr-only">Меню</span>
          {open ? <X className="icon" size={18} /> : <Menu className="icon" size={18} />}
        </button>

        <nav id="nav-menu" className={`nav-menu ${open ? 'open' : ''}`}>
          {links
            .filter((l) => !l.auth || user)
            .map((l) => (
              <NavLink key={l.to} to={l.to} onClick={close}>
                {l.label}
              </NavLink>
            ))}
          <span className={`status-dot ${online ? 'on' : 'off'}`} title={online ? 'Онлайн' : 'Офлайн'}>
            {online ? 'Онлайн' : 'Офлайн'}
          </span>
          {user ? (
            <>
              <NavLink to="/profile" onClick={close} className="nav-user">
                {user.displayName}
              </NavLink>
              <button className="btn btn-ghost" onClick={() => (close(), logout())}>
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>
                Войти
              </NavLink>
              <Link to="/signup" className="btn btn-primary" onClick={close}>
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
