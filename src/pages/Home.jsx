import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import GoalPreview from '../components/GoalPreview'

const steps = [
  { title: 'Поставьте цель', text: 'Сумма, срок и допустимый риск: «Квартира через 7 лет», «Пенсия через 25»' },
  { title: 'Подберите активы', text: '116 акций, фондов, облигаций и REIT с фильтрами по сектору, региону, риску и доходности' },
  { title: 'Держите баланс', text: 'При покупке видно, выше ли риск актива, чем у цели, и не занимает ли один сектор больше 40%' },
]

export default function Home() {
  const navigate = useNavigate()
  const user = useSelector((s) => s.auth.user)
  const [q, setQ] = useState('')

  return (
    <>
      <section className="hero">
        <div>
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
            <input id="home-q" type="search" placeholder="VOO, Kaspi, Treasury" value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn btn-primary btn-lg">Найти актив</button>
          </form>
          <p className="hero-note">
            {user ? (
              <>
                Продолжить: <Link to="/dashboard">дашборд</Link> · <Link to="/goals">мои цели</Link>
              </>
            ) : (
              <>
                Каталог открыт без регистрации, для целей нужен <Link to="/signup">аккаунт</Link>
              </>
            )}
          </p>
        </div>
        <GoalPreview />
      </section>

      <section className="steps" aria-labelledby="how">
        <h2 id="how">Как это работает</h2>
        <ol className="grid three">
          {steps.map((s, i) => (
            <li key={s.title} className="card step">
              <span className="step-num">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
