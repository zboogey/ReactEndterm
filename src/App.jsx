import { lazy, useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import MainLayout from './layouts/MainLayout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import AssetsList from './pages/AssetsList'
import AssetDetails from './pages/AssetDetails'
import NotFound from './pages/NotFound'
import { authService } from './services/authService'
import { authChanged } from './store/authSlice'
import { fetchPortfolio } from './store/portfolioSlice'
import { loadWatchlist } from './store/watchlistSlice'

// code-split pages (React.lazy + Suspense in MainLayout)
const About = lazy(() => import('./pages/About'))
const Goals = lazy(() => import('./pages/Goals'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Profile = lazy(() => import('./pages/Profile'))

export default function App() {
  const dispatch = useDispatch()
  const uid = useSelector((s) => s.auth.user?.uid)

  // reactive auth state: Firebase restores the session after reload
  useEffect(() => authService.subscribe((user) => dispatch(authChanged(user))), [dispatch])

  // load user-specific data whenever the signed-in user changes
  useEffect(() => {
    dispatch(loadWatchlist())
    if (uid) dispatch(fetchPortfolio(uid))
  }, [uid, dispatch])

  return (
    <>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="assets">
            <Route index element={<AssetsList />} />
            <Route path=":id" element={<AssetDetails />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="goals" element={<Goals />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
      <Toaster position="bottom-right" toastOptions={{ className: 'toast' }} />
    </>
  )
}
