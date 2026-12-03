import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Terrain } from '@lucasmarkes/hairline/react'
import { useSelector } from 'react-redux'

const steps = [
  { title: 'Поставьте цель', text: 'Сумма, срок и допустимый риск: «Квартира через 7 лет», «Пенсия через 25».' },
  { title: 'Подберите активы', text: '116 акций, фондов, облигаций и REIT с фильтрами по сектору, региону, риску и доходности.' },
  { title: 'Держите баланс', text: 'При покупке видно, превышает ли актив ваш риск и не перевешивает ли один сектор (больше 40%).' },
]

export default function Home() {
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)
  const [q, setQ] = useState('')

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>Инвестиции, привязанные к вашим целям</h1>
          <p className="lead">
            Goalfolio раскладывает покупки акций, фондов и облигаций по конкретным целям и показывает, сколько осталось до каждой.
          </p>
          <form
            className="quick-search"
            role="search"
            onSubmit={(e) => {
              e.preventDefault()
              navigate(q.trim() ? `/assets?q=${encodeURIComponent(q.trim())}` : '/assets')
            }}
          >
            <label htmlFor="home-q" className="sr-only">
              Поиск актива
            </label>
            <input id="home-q" type="search" placeholder="Найти актив: VOO, Kaspi, Treasury…" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn btn-primary">Найти</button>
          </form>
          <p className="muted">
            {user ? (
              <>
                Продолжить: <Link to="/dashboard">дашборд</Link> · <Link to="/goals">мои цели</Link>
              </>
            ) : (
              <>
                Каталог открыт без регистрации. Для целей нужен <Link to="/signup">аккаунт</Link>.
              </>
            )}
          </p>
        </div>
        <div className="hero-figure">
          <Terrain label="Рельеф рынка: столбики поднимаются вокруг курсора" intensity={0.6} />
        </div>
      </section>

      <section className="steps" aria-labelledby="how">
        <h2 id="how">Как это работает</h2>
        <ol className="grid three">
          {steps.map((s, i) => (
            <li key={s.title} className="card step">
              <span className="step-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
