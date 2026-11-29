import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react'
import { useApp } from '../context'
import { api } from '../api'
import PasswordRecoveryLayout from './PasswordRecoveryLayout'

export default function ForgotPassword() {
  const { t, toast } = useApp()

  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  const submit = async (e) => {
    e.preventDefault()

    if (busy || sent) return

    setError('')

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.')
      return
    }

    setBusy(true)

    try {
      await api.forgotPassword({
        email: email.trim().toLowerCase()
      })

      setSent(true)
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

        <h1>{t('Forgot password?')}</h1>

        <p className="fs-form-intro">
          {t('Enter your email address to request a password reset link.')}
        </p>

        {sent ? (
          <div className="card center" role="status">
            <CheckCircle2
              size={42}
              style={{ color: 'var(--good)' }}
            />

            <h3>{t('Check your email')}</h3>

            <p className="muted">
              {t('If an account exists with this email, a password reset link will be sent.')}
            </p>

            <p className="hint">
              {t('The reset link is valid for 15 minutes.')}
            </p>

            <p className="hint">
              {t('Please check your spam folder if needed.')}
            </p>
          </div>
        ) : (
          <>
            <label className="fs-field">
              {t('Email')}

              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                placeholder="name@example.com"
                autoComplete="email"
                dir="ltr"
                disabled={busy}
                aria-invalid={!!error}
              />

              {error && (
                <em className="err">{t(error)}</em>
              )}
            </label>

            <button
              type="submit"
              className="btn fs-submit"
              disabled={busy}
            >
              <Mail size={18} />

              {t(busy ? 'Please wait...' : 'Send reset link')}

              {!busy && (
                <ArrowRight size={18} className="fs-arrow" />
              )}
            </button>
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