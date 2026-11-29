import { useState, useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { LayoutDashboard, ScanSearch, List, Bell, FileText, Users, Settings, LogOut, Moon, Sun, Languages, Menu, ShieldCheck } from 'lucide-react'
import { useApp } from './context'
import { api } from './api'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/analyze', label: 'Analyze transaction', icon: ScanSearch },
  { to: '/transactions', label: 'Transactions', icon: List },
  { to: '/alerts', label: 'Alerts', icon: Bell, badge: true },
  { to: '/reports', label: 'Reports', icon: FileText, roles: ['user', 'admin'] },
  { to: '/users', label: 'Users', icon: Users, roles: ['admin'] },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export default function Layout() {
  const { user, logout, theme, setTheme, lang, setLang, t } = useApp()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [openAlerts, setOpenAlerts] = useState(0)
  const loc = useLocation()

  useEffect(() => setOpen(false), [loc.pathname])


  useEffect(() => {
    const load = () => api.alerts().then((a) => setOpenAlerts(a.filter((x) => x.status === 'Open').length)).catch(() => {})
    load()
    const id = setInterval(load, 15000)
    return () => clearInterval(id)
  }, [loc.pathname])

  return (
    <div className={`shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`side ${open ? 'open' : ''}`}>
        <div className="brand">
  <ShieldCheck size={26} />
  <span>FraudShield AI</span>
</div>
        <nav>
          {NAV.filter((n) => !n.roles || n.roles.includes(user.role)).map(({ to, label, icon: Icon, badge }) => (
            <NavLink key={to} to={to} end={to === '/'} className="nav">
              <Icon size={18} /> <span>{t(label)}</span>
              {badge && openAlerts > 0 && <b className="count">{openAlerts}</b>}
            </NavLink>
          ))}
        </nav>
        <div className="me">
          <div><strong>{user.name}</strong><small>{t(user.role)}</small></div>
          <button className="icon" onClick={logout} title={t('Sign out')} aria-label={t('Sign out')}><LogOut size={18} /></button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="top">
          <button
  className="icon menu"
  onClick={() => {
    if (window.matchMedia('(max-width: 820px)').matches) {
      setOpen((prev) => !prev)
    } else {
      setCollapsed((prev) => !prev)
    }
  }}
  aria-label={t('Menu')}
>
  <Menu size={20} />
</button>
          <div className="spacer" />
          <button className="icon" onClick={() => setLang(lang === 'en' ? 'ar' : 'en')} title={t('Language')} aria-label={t('Language')}>
            <Languages size={18} /> <small>{lang === 'en' ? 'ع' : 'EN'}</small>
          </button>
          <button className="icon" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title={t('Theme')} aria-label={t('Theme')}>
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </header>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  )
}