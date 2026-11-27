import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { api } from './api'
import { ar } from './i18n'

const Ctx = createContext()

export const useApp = () => useContext(Ctx)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [sessionLoading, setSessionLoading] = useState(true)
  const [sessionError, setSessionError] = useState(false)
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light')
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'en')
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = lang
    localStorage.setItem('lang', lang)
  }, [lang])

  const t = useCallback(
    (k) => (lang === 'ar' ? ar[k] || k : k),
    [lang]
  )

  const toast = useCallback((msg, type = 'info') => {
    const id = Math.random()

    setToasts((x) => [...x, { id, msg, type }])

    setTimeout(() => {
      setToasts((x) => x.filter((i) => i.id !== id))
    }, 3500)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
    setSessionError(false)
    setSessionLoading(false)
  }, [])

  const syncSession = useCallback(async () => {
    const token = localStorage.getItem('token')

    if (!token) {
      logout()
      return
    }

    setSessionLoading(true)
    setSessionError(false)

    try {
      const currentUser = await api.me()

      if (localStorage.getItem('token') !== token) return

      localStorage.setItem('user', JSON.stringify(currentUser))
      setUser(currentUser)
    } catch {
      if (localStorage.getItem('token') === token) {
        setUser(null)
        setSessionError(true)
      }
    } finally {
      if (localStorage.getItem('token') === token) {
        setSessionLoading(false)
      }
    }
  }, [logout])

  useEffect(() => {
    window.addEventListener('unauthorized', logout)

    return () => {
      window.removeEventListener('unauthorized', logout)
    }
  }, [logout])

  useEffect(() => {
    syncSession()
  }, [syncSession])

  const auth = async (mode, creds) => {
    const r = await api[mode](creds)

    localStorage.setItem('token', r.token)
    localStorage.setItem('user', JSON.stringify(r.user))

    setUser(r.user)
    setSessionError(false)
    setSessionLoading(false)
  }

  return (
    <Ctx.Provider
      value={{
        user,
        auth,
        logout,
        sessionLoading,
        sessionError,
        syncSession,
        theme,
        setTheme,
        lang,
        setLang,
        t,
        toast
      }}
    >
      {children}

      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((x) => (
          <div key={x.id} className={`toast ${x.type}`}>
            {x.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}