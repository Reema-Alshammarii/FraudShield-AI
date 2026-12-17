import { Component, useState, useEffect, useCallback } from 'react'
import { useApp } from './context'

export const level = (s) => (s >= 0.7 ? 'High' : s >= 0.4 ? 'Medium' : 'Low')
export const getLocale = () =>
  document.documentElement.lang === 'ar' ? 'ar-SA' : 'en-US'

export const fmtMoney = (n) =>
  Number(n).toLocaleString(getLocale(), {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })

export const fmtDate = (d) =>
  new Date(d).toLocaleString(getLocale(), {
    dateStyle: 'medium',
    timeStyle: 'short',
    calendar: 'gregory'
  })

export function downloadCSV(name, rows) {
  if (!rows.length) return

  const keys = Object.keys(rows[0])

  const escape = (value) => {
    let text = String(value ?? '')

    if (typeof value === 'string' && /^[\s]*[=+\-@]/.test(text)) {
      text = "'" + text
    }

    return `"${text.replace(/"/g, '""')}"`
  }

  const csv = [
    keys.map(escape).join(','),
    ...rows.map((r) => keys.map((k) => escape(r[k])).join(','))
  ].join('\r\n')

  const url = URL.createObjectURL(
    new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' })
  )

  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function Badge({ kind, children }) {
  const { t } = useApp()
  return <span className={`badge ${String(kind).toLowerCase()}`}>{t(children ?? kind)}</span>
}

export const Skeleton = ({ h = 20, w = '100%' }) => <div className="skeleton" style={{ height: h, width: w }} />

export function Empty({ title, hint }) {
  const { t } = useApp()
  return <div className="empty"><strong>{t(title || 'Nothing here yet')}</strong>{hint && <p>{t(hint)}</p>}</div>
}

export function RiskGauge({ score }) {
  const { lang } = useApp()
  const pct = Math.round(score * 100)
  const len = Math.PI * 90
  const color = score >= 0.7 ? 'var(--bad)' : score >= 0.4 ? 'var(--warn)' : 'var(--good)'
  return (
    <div className="gauge" role="img" aria-label={lang === 'ar' ? `درجة الخطر ${pct} بالمئة` : `Risk score ${pct} percent`}>
      <svg viewBox="0 0 200 110">
        <path d="M10 100 A90 90 0 0 1 190 100" className="gauge-track" />
        <path d="M10 100 A90 90 0 0 1 190 100" className="gauge-fill" style={{ stroke: color, strokeDasharray: len, strokeDashoffset: len * (1 - score) }} />
      </svg>
      <div className="gauge-num" style={{ color }}>{pct}<small>%</small></div>
    </div>
  )
}

export function Pager({ page, pages, setPage }) {
  const { t } = useApp()
  if (pages <= 1) return null
  return (
    <div className="pager">
      <button className="btn ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>{t('Previous')}</button>
      <span>{page} / {pages}</span>
      <button className="btn ghost" disabled={page === pages} onClick={() => setPage(page + 1)}>{t('Next')}</button>
    </div>
  )
}

function ErrorFallback() {
  const { t } = useApp()

  return (
    <div className="empty" role="alert">
      <strong>{t('Something went wrong')}</strong>
      <p>{t('An unexpected error occurred. Please reload the page.')}</p>

      <button className="btn" onClick={() => window.location.reload()}>
        {t('Reload page')}
      </button>
    </div>
  )
}

export class ErrorBoundary extends Component {
  state = { err: null }

  static getDerivedStateFromError(err) {
    return { err }
  }

  render() {
    if (!this.state.err) return this.props.children

    return <ErrorFallback />
  }
}

export function useFetch(fn, deps = []) {
  const { toast, t } = useApp()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    try { setData(await fn()) } catch (e) { toast(t(e.message), 'error') } finally { setLoading(false) }
    
  }, [...deps, t, toast])
  useEffect(() => { load() }, [load])
  return { data, loading, reload: load }
}