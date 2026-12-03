import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import OfflineBanner from '../components/OfflineBanner'
import { Spinner } from '../components/ui'

export default function MainLayout() {
  return (
    <>
      <a href="#main" className="skip-link">
        К содержимому
      </a>
      <Navbar />
      <OfflineBanner />
      <main id="main" className="container main">
        {/* lazy pages suspend here, so the navbar stays on screen */}
        <Suspense fallback={<Spinner label="Загружаем страницу…" />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="footer container">
        <span>Goalfolio — учебный проект. Цены демонстрационные, не являются инвестиционной рекомендацией.</span>
      </footer>
    </>
  )
}
