import { useState } from 'react'
import { api } from '../api'
import { useApp } from '../context'
import { RiskGauge, Badge, level } from '../components'
import data from '../data.json'

const VS = Array.from({ length: 28 }, (_, i) => `V${i + 1}`)
const blank = () => ({ Amount: '', Time: '', ...Object.fromEntries(VS.map((v) => [v, ''])) })
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const ACTION = { High: 'Block the transaction and contact the cardholder.', Medium: 'Hold for manual review by an analyst.', Low: 'Approve. No action needed.' }

export default function Analyze() {
  const { t, toast } = useApp()
  const [f, setF] = useState(blank())
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [adv, setAdv] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const v = {}
    if (f.Amount === '' || !Number.isFinite(+f.Amount) || +f.Amount < 0) {
  v.Amount = t('Enter an amount of 0 or more.')
}

if (f.Time === '' || !Number.isFinite(+f.Time) || +f.Time < 0) {
  v.Time = t('Enter the seconds since the first transaction (0 or more).')
}

VS.forEach((k) => {
  if (f[k] == null || String(f[k]).trim() === '' || !Number.isFinite(+f[k])) {
    v[k] = t('Enter a valid number.')
  }
})
    setErr(v)
    if (Object.keys(v).length) { setAdv(true); return }
    setBusy(true); setRes(null)
    try {
      const body = Object.fromEntries(Object.entries(f).map(([k, x]) => [k, x === '' ? 0 : +x]))
      setRes(await api.predict(body))
      toast(t('Transaction analyzed'), 'success')
    } catch (x) { toast(t(x.message), 'error') } finally { setBusy(false) }
  }

  return (
    <>
      <div className="head"><h1>{t('Analyze transaction')}</h1></div>
      <div className="grid2 top">
        <form className="card" onSubmit={submit} noValidate>
          <div className="row">
            <button type="button" className="btn ghost" onClick={() => { setF(pick(data.samples.legit)); setErr({}) }}>{t('Load legitimate sample')}</button>
            <button type="button" className="btn ghost" onClick={() => { setF(pick(data.samples.fraud)); setErr({}) }}>{t('Load fraud sample')}</button>
          </div>
          <div className="row two">
            <label>{t('Amount')} ($)<input type="number" step="any" value={f.Amount} onChange={(e) => setF({ ...f, Amount: e.target.value })} />{err.Amount && <em className="err">{err.Amount}</em>}</label>
            <label>{t('Time')} (s)<input type="number" step="any" value={f.Time} onChange={(e) => setF({ ...f, Time: e.target.value })} />{err.Time && <em className="err">{err.Time}</em>}</label>
          </div>
          <details open={adv} onToggle={(e) => setAdv(e.target.open)}>
            <summary>{t('Advanced features (V1–V28)')}</summary>
            <div className="vgrid">{VS.map((k) => (
              <label key={k}>{k}<input type="number" step="any" value={f[k]} placeholder="0" onChange={(e) => setF({ ...f, [k]: e.target.value })} />{err[k] && <em className="err">{err[k]}</em>}</label>
            ))}</div>
          </details>
          <div className="row">
            <button className="btn" disabled={busy}>{busy ? '…' : t('Analyze')}</button>
            <button type="button" className="btn ghost" onClick={() => { setF(blank()); setErr({}); setRes(null) }}>{t('Reset')}</button>
          </div>
        </form>
        <div className="card result" aria-live="polite">
          {!res ? <p className="muted">{busy ? '…' : t('Fill in a transaction or load a sample, then press Analyze.')}</p> : (
            <>
              <h2>{t('Risk score')}</h2>
              <RiskGauge score={res.risk_probability} />
              <div className="center"><Badge kind={res.prediction === 1 ? 'Fraud' : 'Legitimate'} /></div>
              <h3>{t('Recommended action')}</h3>
              <p>{t(ACTION[res.prediction === 1 ? 'High' : level(res.risk_probability)])}</p>
            </>
          )}
        </div>
      </div>
    </>
  )
}