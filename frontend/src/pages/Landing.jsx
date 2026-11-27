import { Link } from 'react-router-dom'
import { ShieldCheck, ArrowUpRight, ArrowRight, Activity, LockKeyhole, ScanSearch, ChartNoAxesCombined, CheckCircle2, Globe2 } from 'lucide-react'
import { useApp } from '../context'

export default function Landing() {
  const { lang, setLang, theme, setTheme, t } = useApp()
  const ar = lang === 'ar'
  return (
    <div className="fs-landing" dir={ar ? 'rtl' : 'ltr'}>
      <header className="fs-landing-nav">
        <Link to="/" className="fs-landing-logo" aria-label={ar ? 'الصفحة الرئيسية لـ FraudShield AI' : 'FraudShield AI home'}><span className="fs-landing-logo-icon"><ShieldCheck size={24} /></span>FraudShield <b>AI</b></Link>
        <div className="fs-landing-actions">
          <button type="button" className="fs-landing-language" onClick={() => setLang(ar ? 'en' : 'ar')} aria-label={t('Switch language')}><Globe2 size={17} /> {ar ? 'English' : 'العربية'}</button>
          <button type="button" className="fs-landing-language fs-landing-theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={t('Toggle theme')}>{theme === 'light' ? '◐' : '☀'}</button>
          <Link to="/login" className="fs-landing-signin">{ar ? 'تسجيل الدخول' : 'Sign in'} <ArrowUpRight size={16}/></Link>
        </div>
      </header>
      <main>
        <section className="fs-hero">
          <div className="fs-hero-copy">
            <div className="fs-hero-pill"><span className="fs-live-dot" /> {ar ? 'ذكاء اصطناعي لحماية المعاملات' : 'AI-POWERED FRAUD INTELLIGENCE'} <ArrowUpRight size={13}/></div>
            <h1>{ar ? <>مستقبل أكثر أمانًا <span>للمعاملات المالية.</span></> : <>Smarter fraud detection.<span> Safer transactions.</span></>}</h1>
            <p>{ar ? 'حل ذكي لتحليل المعاملات المالية واكتشاف الأنماط الاحتيالية' : 'Turn complex transaction data into clear, actionable fraud insights with machine learning.'}</p>
            <div className="fs-hero-cta">
              <Link to="/login" className="fs-hero-primary">{ar ? 'ابدأ الآن' : 'Get started'} <ArrowRight size={19} className="fs-arrow-forward" /></Link>
              <a href="#preview" className="fs-hero-secondary">{ar ? 'استكشف المنصة' : 'Explore the platform'} <ArrowUpRight size={17}/></a>
            </div>
            
<div className="fs-hero-foot">
  <span>
    <CheckCircle2 size={17}/>
    {ar ? 'كشف ذكي للاحتيال' : 'Intelligent fraud detection'}
  </span>

  <span>
    <CheckCircle2 size={17}/>
    {ar ? 'رؤى واضحة للمخاطر' : 'Clear risk insights'}
  </span>
</div>

          </div>
          <div className="fs-hero-art" aria-hidden="true">
            <div className="fs-art-glow" />
            <div className="fs-art-orbit fs-art-orbit-a"/><div className="fs-art-orbit fs-art-orbit-b"/>
            <div className="fs-art-shield"><ShieldCheck size={104} strokeWidth={1.1}/></div>
            <div className="fs-art-floating fs-art-floating-top"><span className="fs-mini-icon purple"><ScanSearch size={20}/></span><span><b>{t('AI Analysis')}</b><small>{t('Pattern recognition')}</small></span><span className="fs-mini-check"><CheckCircle2 size={17}/></span></div>
            <div className="fs-art-floating fs-art-floating-bottom"><span className="fs-mini-icon blue"><Activity size={20}/></span><span><b>{t('Transaction insights')}</b><small>{t('Intelligent risk assessment')}</small></span><span className="fs-mini-chart">▂▄▃▆█</span></div>
          </div>
        </section>
        <section id="preview" className="fs-preview-section">
          <div className="fs-section-heading"><span className="fs-section-kicker">{ar ? 'نظرة على المنصة' : 'THE PLATFORM'}</span><h2>{ar ? 'وضوح أكبر. قرارات أذكى.' : 'Clarity behind every decision.'}</h2><p>{ar ? 'تجربة منظمة تجمع التحليل والمراقبة والتقارير في مكان واحد.' : 'One streamlined workspace for analysis, monitoring, and reporting.'}</p></div>
          <div className="fs-preview-window" aria-label={ar ? 'معاينة توضيحية للوحة التحكم' : 'Illustrative dashboard preview'}>
            <div className="fs-preview-top"><span className="fs-preview-dots"><i/><i/><i/></span><span><ShieldCheck size={17}/> FraudShield AI <span className="fs-preview-tag">{ar ? 'معاينة' : 'PREVIEW'}</span></span><span className="fs-preview-top-right"><span className="fs-preview-avatar"/></span></div>
            <div className="fs-preview-body">
              <div className="fs-preview-heading"><div><small>{ar ? 'مساحة العمل' : 'WORKSPACE OVERVIEW'}</small><h3>{ar ? 'لوحة التحليلات' : 'Analytics overview'}</h3></div><span className="fs-preview-status"><span className="fs-live-dot" /> {ar ? 'عرض توضيحي' : 'Illustrative data'}</span></div>
              <div className="fs-preview-metrics">
                <div className="fs-preview-metric"><span><Activity size={17}/> {ar ? 'معاملات محللة' : 'Analyzed transactions'}</span><strong>12,480</strong><small>{ar ? 'بيانات توضيحية' : 'Sample data'}</small></div>
                <div className="fs-preview-metric"><span><ScanSearch size={17}/> {ar ? 'معاملات عالية الخطورة' : 'High-risk signals'}</span><strong>128</strong><small>{ar ? 'بيانات توضيحية' : 'Sample data'}</small></div>
                <div className="fs-preview-metric"><span><LockKeyhole size={17}/> {ar ? 'معاملات منخفضة الخطورة' : 'Low-risk transactions'}</span><strong>12,352</strong><small>{ar ? 'بيانات توضيحية' : 'Sample data'}</small></div>
              </div>
              <div className="fs-preview-lower"><div className="fs-preview-chart"><div className="fs-chart-label"><b>{ar ? 'اتجاه المعاملات' : 'Transaction activity'}</b><ChartNoAxesCombined size={18}/></div><svg viewBox="0 0 620 170" preserveAspectRatio="none" role="img" aria-label={t('Illustrative activity chart')}><defs><linearGradient id="fsFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6369e9" stopOpacity=".22"/><stop offset="100%" stopColor="#6369e9" stopOpacity="0"/></linearGradient></defs><path d="M0 128 C60 120 70 65 120 90 S210 125 255 68 S350 110 400 58 S510 95 555 36 S600 55 620 20 L620 170 L0 170Z" fill="url(#fsFill)"/><path d="M0 128 C60 120 70 65 120 90 S210 125 255 68 S350 110 400 58 S510 95 555 36 S600 55 620 20" fill="none" stroke="#6868e9" strokeWidth="4" strokeLinecap="round"/></svg><div className="fs-chart-axis">
  {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
    <span key={day}>{t(day)}</span>
  ))}
</div></div><div className="fs-preview-risk"><b>{ar ? 'تقييم المخاطر' : 'Risk assessment'}</b><div className="fs-risk-ring"><div><strong>87%</strong><small>{ar ? 'مثال توضيحي' : 'Example score'}</small></div></div><span className="fs-risk-badge">{ar ? 'مخاطر مرتفعة' : 'HIGH RISK'}</span></div></div>
            </div>
          </div>
        </section>
        <section className="fs-landing-bottom"><div><span className="fs-section-kicker">FRAUDSHIELD AI</span><h2>{ar ? 'هل أنت مستعد لاستكشاف المنصة؟' : 'Ready to see what’s possible?'}</h2></div><Link to="/login" className="fs-hero-primary">{ar ? 'الدخول إلى المنصة' : 'Access the platform'} <ArrowRight size={18} className="fs-arrow-forward" /></Link></section>
      </main>
      <footer className="fs-landing-footer"><span>© {new Date().getFullYear()} FraudShield AI</span><span>{ar ? 'نظام ذكي لكشف الاحتيال المالي' : 'Intelligent Financial Fraud Detection System'}</span></footer>
    </div>
  )
}
