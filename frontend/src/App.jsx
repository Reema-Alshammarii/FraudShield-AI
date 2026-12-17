import {
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom'

import { useApp } from './context'
import Layout from './Layout'
import { ErrorBoundary } from './components'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Analyze from './pages/Analyze'
import Transactions from './pages/Transactions'
import Alerts from './pages/Alerts'
import Reports from './pages/Reports'
import UsersPage from './pages/Users'
import SettingsPage from './pages/Settings'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

function Guard({ roles, children }) {
  const { user } = useApp()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default function App() {
  const {
    user,
    t,
    sessionLoading,
    sessionError,
    syncSession,
    logout
  } = useApp()

  const location = useLocation()

  const recoveryPage = [
    '/forgot-password',
    '/reset-password'
  ].includes(location.pathname)

  if (sessionLoading && !recoveryPage) {
    return (
      <div className="empty" role="status">
        <strong>{t('Verifying session...')}</strong>
      </div>
    )
  }

  if (sessionError && !recoveryPage) {
    return (
      <div className="session-screen">
        <div className="session-content">
          <div className="session-icon" aria-hidden="true">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m2 2 20 20" />
              <path d="M8.5 16.5a5 5 0 0 1 7 0" />
              <path d="M5 13a10 10 0 0 1 5-2.3" />
              <path d="M19 13a10 10 0 0 0-3-2.3" />
              <path d="M2 9a16 16 0 0 1 3-2" />
              <path d="M22 9a16 16 0 0 0-13-3.7" />
              <path d="M12 20h.01" />
            </svg>
          </div>

          <h1>{t('Unable to verify session')}</h1>

          <p>{t('Check your connection and try again.')}</p>

          <div className="row session-actions">
            <button className="btn" onClick={syncSession}>
              {t('Try again')}
            </button>

            <button className="btn ghost" onClick={logout}>
              {t('Sign out')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <Routes>
        <Route
          path="/"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <Landing />
          }
        />

        <Route
          path="/login"
          element={
            user
              ? <Navigate to="/dashboard" replace />
              : <Login />
          }
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        <Route element={<Guard><Layout /></Guard>}>
          <Route path="/dashboard" element={<Dashboard />} />

          <Route path="/analyze" element={<Analyze />} />

          <Route
            path="/transactions"
            element={<Transactions />}
          />

          <Route path="/alerts" element={<Alerts />} />

          <Route
            path="/reports"
            element={
              <Guard roles={['user', 'admin']}>
                <Reports />
              </Guard>
            }
          />

          <Route
            path="/users"
            element={
              <Guard roles={['admin']}>
                <UsersPage />
              </Guard>
            }
          />

          <Route
            path="/settings"
            element={<SettingsPage />}
          />
        </Route>

        <Route
          path="*"
          element={
            <div className="empty">
              <strong>{t('Page not found')}</strong>
            </div>
          }
        />
      </Routes>
    </ErrorBoundary>
  )
}