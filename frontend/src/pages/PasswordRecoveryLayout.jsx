import {
  ShieldCheck,
  Sparkles,
  LockKeyhole,
  ScanSearch,
  Activity,
  Languages
} from 'lucide-react'

import { useApp } from '../context'

export default function PasswordRecoveryLayout({ children }) {
  const { lang, setLang } = useApp()
  const ar = lang === 'ar'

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

            <div
              className="fs-security-visual"
              aria-hidden="true"
            >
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

          {children}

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