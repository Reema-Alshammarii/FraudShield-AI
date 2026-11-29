import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Activity,
  LockKeyhole,
  Sparkles,
  ScanSearch,
  Languages
} from 'lucide-react'

import { useApp } from '../context'

export default function Login() {
  const { auth, t, toast, lang, setLang } = useApp()

  const [mode, setMode] = useState('login')
  const [f, setF] = useState({
    name: '',
    email: '',
    password: ''
  })

  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState({})

  const ar = lang === 'ar'

  const set = (k) => (e) => {
    setF((prev) => ({
      ...prev,
      [k]: e.target.value
    }))
  }

  const changeMode = () => {
    setMode((m) => (m === 'login' ? 'register' : 'login'))
    setErr({})
  }

  const submit = async (e) => {
    e.preventDefault()

    const v = {}

    if (mode === 'register' && !f.name.trim()) {
      v.name = ar
        ? 'يرجى إدخال الاسم.'
        : 'Enter your name.'
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) {
      v.email = ar
        ? 'يرجى إدخال بريد إلكتروني صحيح.'
        : 'Enter a valid email, like name@example.com.'
    }

    if (!f.password) {
      v.password = ar
        ? 'يرجى إدخال كلمة المرور.'
        : 'Enter your password.'
    } else if (
      mode === 'register' &&
      (
        f.password.length < 8 ||
        f.password.length > 15 ||
        !/[A-Z]/.test(f.password) ||
        !/[a-z]/.test(f.password) ||
        !/[0-9]/.test(f.password) ||
        !/[^A-Za-z0-9\s]/.test(f.password)
      )
    ) {
      v.password = ar
        ? 'يجب أن تتكون كلمة المرور من 8 إلى 15 حرفًا، وتشمل حرفًا إنجليزيًا كبيرًا وحرفًا صغيرًا ورقمًا ورمزًا خاصًا.'
        : 'Password must contain 8–15 characters, including uppercase, lowercase, a number, and a special character.'
    }

    setErr(v)

    if (Object.keys(v).length) return

    setBusy(true)

    try {
      await auth(mode, f)
    } catch (x) {
      toast(t(x.message), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fs-auth">
      <div className="fs-auth-shell">

        <section
          className="fs-auth-showcase"
          aria-label="FraudShield AI"
        >
          <div className="fs-showcase-top">
            <div className="fs-logo-mark">
              <ShieldCheck size={25} strokeWidth={2.2} />
            </div>

            <span className="fs-showcase-brand">
              FraudShield <span>AI</span>
            </span>
          </div>

          <div className="fs-showcase-content fs-showcase-minimal">

            <div className="fs-eyebrow">
              <Sparkles size={14} />
              {ar
                ? 'ذكاء يلتقي بالأمان'
                : 'INTELLIGENCE MEETS SECURITY'}
            </div>

            <h2>
              {ar ? (
                <>
                  ثقة في كل <em>معاملة.</em>
                </>
              ) : (
                <>
                  Confidence in every <em>transaction.</em>
                </>
              )}
            </h2>

            <p>
              {ar
                ? 'حماية أذكى. قرارات أوضح.'
                : 'Smarter protection. Clearer decisions.'}
            </p>

            <div className="fs-security-visual" aria-hidden="true">
              <div className="fs-security-grid" />

              <div className="fs-security-ring fs-security-ring-outer" />

              <div className="fs-security-ring fs-security-ring-inner" />

              <div className="fs-security-core">
                <ShieldCheck size={92} strokeWidth={1.25} />
              </div>

              <div className="fs-security-satellite fs-security-satellite-a">
                <LockKeyhole size={23} />
              </div>

              <div className="fs-security-satellite fs-security-satellite-b">
                <ScanSearch size={23} />
              </div>

              <div className="fs-security-satellite fs-security-satellite-c">
                <Activity size={23} />
              </div>

              <i className="fs-security-point fs-security-point-a" />
              <i className="fs-security-point fs-security-point-b" />
              <i className="fs-security-point fs-security-point-c" />
            </div>
          </div>

          <div className="fs-showcase-bottom">
            © {new Date().getFullYear()} FraudShield AI
          </div>

          <div className="fs-orb fs-orb-one" aria-hidden="true" />
          <div className="fs-orb fs-orb-two" aria-hidden="true" />
        </section>

        <section className="fs-auth-panel">

          <div className="fs-panel-top">
            <span className="fs-mobile-brand">
              <ShieldCheck size={21} />
              FraudShield AI
            </span>

            <button
              type="button"
              className="fs-lang"
              onClick={() => setLang(ar ? 'en' : 'ar')}
            >
              <Languages size={17} />
              {ar ? 'English' : 'العربية'}
            </button>
          </div>

          <form
            className="fs-auth-form"
            onSubmit={submit}
            noValidate
          >

            <span className="fs-form-tag">
              {ar
                ? 'مرحبًا بك في FraudShield AI'
                : 'WELCOME TO FRAUDSHIELD AI'}
            </span>

            <h1>
              {t(mode === 'login' ? 'Sign in' : 'Create account')}
            </h1>

            <p className="fs-form-intro">
              {mode === 'login'
                ? (
                  ar
                    ? 'تسجيل الدخول للوصول إلى لوحة التحكم.'
                    : 'Sign in to access your fraud intelligence workspace.'
                )
                : (
                  ar
                    ? 'إنشاء حساب للبدء في استخدام المنصة.'
                    : 'Create an account to get started with the platform.'
                )}
            </p>

            {mode === 'register' && (
              <label className="fs-field">
                {t('Name')}

                <input
                  value={f.name}
                  onChange={set('name')}
                  autoComplete="name"
                  placeholder={ar ? 'الاسم الكامل' : 'Your full name'}
                  aria-invalid={!!err.name}
                />

                {err.name && (
                  <em className="err">{err.name}</em>
                )}
              </label>
            )}

            <label className="fs-field">
              {t('Email')}

              <input
                type="email"
                value={f.email}
                onChange={set('email')}
                autoComplete="email"
                placeholder="name@example.com"
                dir="ltr"
                aria-invalid={!!err.email}
              />

              {err.email && (
                <em className="err">{err.email}</em>
              )}
            </label>

            <label className="fs-field">
              {t('Password')}

              <span className="pw fs-password">
                <input
                  type={show ? 'text' : 'password'}
                  value={f.password}
                  onChange={set('password')}
                  autoComplete={
                    mode === 'register'
                      ? 'new-password'
                      : 'current-password'
                  }
                  placeholder={
                    ar ? 'كلمة المرور' : 'Enter your password'
                  }
                  dir="ltr"
                  aria-invalid={!!err.password}
                />

                <button
                  type="button"
                  className="icon"
                  onClick={() => setShow(!show)}
                  aria-label={t(show ? 'Hide password' : 'Show password')}
                >
                  {show
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </span>

              {err.password && (
                <em className="err">{err.password}</em>
              )}
            </label>

            {mode === 'login' && (
              <div style={{ textAlign: 'end' }}>
                <Link
                  to="/forgot-password"
                  className="link"
                >
                  {t('Forgot password?')}
                </Link>
              </div>
            )}

            <button
              className="btn fs-submit"
              disabled={busy}
              type="submit"
            >
              {busy
                ? (
                  ar ? 'جارٍ المعالجة…' : 'Please wait…'
                )
                : t(
                    mode === 'login'
                      ? 'Sign in'
                      : 'Create account'
                  )}

              {!busy && (
                <ArrowRight size={18} className="fs-arrow" />
              )}
            </button>

            <p className="fs-switch">
              {mode === 'login'
                ? (
                  ar
                    ? 'ليس لديك حساب؟'
                    : "Don't have an account?"
                )
                : (
                  ar
                    ? 'لديك حساب بالفعل؟'
                    : 'Already have an account?'
                )}

              {' '}

              <button
                type="button"
                className="link"
                onClick={changeMode}
              >
                {t(
                  mode === 'login'
                    ? 'Create account'
                    : 'Sign in'
                )}
              </button>
            </p>
          </form>

          <div className="fs-panel-bottom">
            {ar
              ? 'نظام ذكي للكشف عن الاحتيال المالي'
              : 'Intelligent Financial Fraud Detection System'}
          </div>

        </section>
      </div>
    </div>
  )
}