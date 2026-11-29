import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context'
import { api } from '../api'

export default function Settings() {
  const {
    t,
    theme,
    setTheme,
    lang,
    setLang,
    toast,
    logout
  } = useApp()

  const navigate = useNavigate()

  const [f, setF] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  const [show, setShow] = useState({})
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState({})

  const fields = [
    ['current_password', 'Current password'],
    ['new_password', 'New password'],
    ['confirm_password', 'Confirm new password']
  ]

  const submit = async (e) => {
    e.preventDefault()

    if (busy) return

    const v = {}
    const password = f.new_password

    if (!f.current_password) {
      v.current_password = 'Enter your current password.'
    }

    if (
      password.length < 8 ||
      password.length > 15 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password) ||
      !/[^A-Za-z0-9\s]/.test(password)
    ) {
      v.new_password =
        'Password must contain 8–15 characters, including uppercase, lowercase, a number, and a special character.'
    } else if (password === f.current_password) {
      v.new_password =
        'New password must be different from current password'
    }

    if (
      !f.confirm_password ||
      password !== f.confirm_password
    ) {
      v.confirm_password = 'New passwords do not match'
    }

    setErr(v)

    if (Object.keys(v).length) return

    setBusy(true)

    try {
      await api.changePassword(f)

      logout()

      toast(
        t('Password changed successfully. Please sign in again.'),
        'success'
      )

      navigate('/login', { replace: true })
    } catch (e) {
      toast(t(e.message), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="head">
        <h1>{t('Settings')}</h1>
      </div>

      <div className="card settings">
        <label>
          {t('Language')}

          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
          >
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </label>

        <label>
          {t('Theme')}

          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="light">
              {t('Light mode')}
            </option>

            <option value="dark">
              {t('Dark mode')}
            </option>
          </select>
        </label>
      </div>

      <form
        className="card settings"
        onSubmit={submit}
        noValidate
      >
        <h2>{t('Change password')}</h2>

        {fields.map(([key, label]) => (
          <label key={key}>
            {t(label)}

            <span className="pw">
              <input
                type={show[key] ? 'text' : 'password'}
                value={f[key]}
                onChange={(e) => {
                  setF((prev) => ({
                    ...prev,
                    [key]: e.target.value
                  }))
                }}
                autoComplete={
                  key === 'current_password'
                    ? 'current-password'
                    : 'new-password'
                }
                disabled={busy}
                aria-invalid={!!err[key]}
                dir="ltr"
              />

              <button
                type="button"
                className="icon"
                aria-label={t(
                  show[key]
                    ? 'Hide password'
                    : 'Show password'
                )}
                onClick={() => {
                  setShow((prev) => ({
                    ...prev,
                    [key]: !prev[key]
                  }))
                }}
              >
                {show[key]
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}
              </button>
            </span>

            {err[key] && (
              <em className="err">
                {t(err[key])}
              </em>
            )}
          </label>
        ))}

        <button
          className="btn"
          type="submit"
          disabled={busy}
        >
          {busy ? '…' : t('Change password')}
        </button>
      </form>
    </>
  )
}