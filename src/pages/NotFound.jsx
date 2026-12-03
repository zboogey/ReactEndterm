import { Link, useLocation } from 'react-router-dom'
import { Loupe } from '@lucasmarkes/hairline/react'

export default function NotFound() {
  const { pathname } = useLocation()
  return (
    <section className="not-found">
      <div className="mini-figure">
        <Loupe label="Лупа" intensity={0.5} />
      </div>
      <h1>404 — страница не найдена</h1>
      <p className="muted">
        Адреса <code>{pathname}</code> нет.
      </p>
      <p>
        <Link className="btn btn-primary" to="/">
          На главную
        </Link>{' '}
        <Link className="btn" to="/assets">
          Каталог активов
        </Link>
      </p>
    </section>
  )
}
