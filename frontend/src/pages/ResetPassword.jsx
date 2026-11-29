import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight, LockKeyhole } from 'lucide-react'
import { useApp } from '../context'
import { api } from '../api'
import PasswordRecoveryLayout from './PasswordRecoveryLayout'

export default function ResetPassword() {
  const { t, toast, logout } = useApp()
  const navigate = useNavigate()

  const [token] = useState(() =>
    new URLSearchParams(window.location.search).get('token') || ''
  )

  const [f, setF] = useState({
    new_password: '',
    confirm_password: ''
  })

  const [show, setShow] = useState({})
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)

  const validToken = /^[A-Za-z0-9_-]{43}$/.test(token)

  useEffect(() => {
    if (window.location.search) {
      window.history.replaceState(
        window.history.state,
        '',
        window.location.pathname
      )
    }
  }, [])

  const fields = [
    ['new_password', 'New password'],
    ['confirm_password', 'Confirm new password']
  ]

  const submit = async (e) => {
    e.preventDefault()

    if (busy || !validToken) return

    const v = {}
    const password = f.new_password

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
      await api.resetPassword({
        token,
        new_password: f.new_password,
        confirm_password: f.confirm_password
      })

      logout()

      toast(
        t('Password reset successfully'),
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
    <PasswordRecoveryLayout>
      <form
        className="fs-auth-form"
        onSubmit={submit}
        noValidate
      >
        <span className="fs-form-tag">
          {t('ACCOUNT RECOVERY')}
        </span>

        <h1>{t('Reset password')}</h1>

        {!validToken ? (
          <>
            <p className="err" role="alert">
              {t('Invalid or expired password reset token')}
            </p>

            <p className="fs-switch">
              <Link
                to="/forgot-password"
                className="link"
              >
                {t('Request a new reset link')}
              </Link>
            </p>
          </>
        ) : (
          <>
            <p className="fs-form-intro">
              {t('Create a new secure password for your account.')}
            </p>

            {fields.map(([key, label]) => (
              <label className="fs-field" key={key}>
                {t(label)}

                <span className="pw fs-password">
                  <input
                    type={show[key] ? 'text' : 'password'}
                    value={f[key]}
                    onChange={(e) => {
                      setF((prev) => ({
                        ...prev,
                        [key]: e.target.value
                      }))
                    }}
                    autoComplete="new-password"
                    dir="ltr"
                    disabled={busy}
                    aria-invalid={!!err[key]}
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
              className="btn fs-submit"
              type="submit"
              disabled={busy}
            >
              <LockKeyhole size={18} />

              {t(busy ? 'Please wait...' : 'Reset password')}

              {!busy && (
                <ArrowRight
                  size={18}
                  className="fs-arrow"
                />
              )}
            </button>

            <p className="fs-switch">
              <Link
                to="/forgot-password"
                className="link"
              >
                {t('Request a new reset link')}
              </Link>
            </p>
          </>
        )}

        <p className="fs-switch">
          <Link to="/login" className="link">
            {t('Back to sign in')}
          </Link>
        </p>
      </form>
    </PasswordRecoveryLayout>
  )
}