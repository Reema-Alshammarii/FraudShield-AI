import { RefreshCw } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts'
import { api } from '../api'
import { useApp } from '../context'
import { useFetch, Skeleton, Badge, fmtMoney, fmtDate, Empty } from '../components'

export default function Dashboard() {
  const { t } = useApp()
  const { data, loading, reload } = useFetch(api.stats)

if (!loading && !data) {
  return (
    <>
      <div className="head">
        <h1>{t('Dashboard')}</h1>
        <button className="btn ghost" onClick={reload}>
          <RefreshCw size={16} /> {t('Refresh')}
        </button>
      </div>
      <Empty title="Unable to load dashboard data" />
    </>
  )
}

  return (
    <>
      <div className="head"><h1>{t('Dashboard')}</h1>
        <button className="btn ghost" onClick={reload}><RefreshCw size={16} /> {t('Refresh')}</button></div>
      <div className="grid3">
        {[['Total transactions', data?.total], ['Fraud alerts', data?.fraud_alerts],['Average risk score', data?.avg_risk != null ? `${(data.avg_risk * 100).toFixed(2)}%` : '—']].map(([l, v]) => (
          <div className="card stat" key={l}><small>{t(l)}</small>{loading ? <Skeleton h={34} w={90} /> : <strong>{v}</strong>}</div>
        ))}
      </div>
      <div className="grid2">
        <div className="card"><h2>{t('Fraud trend (last 48 hours)')}</h2>
          {loading ? <Skeleton h={220} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={data.trend}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="day" stroke="var(--muted)" tickFormatter={(value) => t(value)} /><YAxis allowDecimals={false} stroke="var(--muted)" /><Tooltip />
                <Line dataKey="fraud" name={t('Fraud')} stroke="var(--bad)" strokeWidth={2.5} dot={{ r: 3 }} /></LineChart>
            </ResponsiveContainer>)}
        </div>
        <div className="card"><h2>{t('Risk distribution')}</h2>
          {loading ? <Skeleton h={220} /> : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.distribution}><CartesianGrid stroke="var(--line)" vertical={false} /><XAxis dataKey="range" tickFormatter={(value) => t(value)} stroke="var(--muted)" /><YAxis allowDecimals={false} stroke="var(--muted)" /><Tooltip />
                <Bar dataKey="count" name={t('Total transactions')} fill="var(--accent)" radius={[4, 4, 0, 0]} /></BarChart>
            </ResponsiveContainer>)}
        </div>
      </div>
      <div className="card"><h2>{t('Recent transactions')}</h2>
        {loading ? <Skeleton h={120} /> : !data.recent.length ? <Empty /> : (
          <div className="scroll"><table><thead><tr><th>{t('ID')}</th><th>{t('Amount')}</th><th>{t('Time')}</th><th>{t('Risk')}</th><th>{t('Result')}</th></tr></thead>
            <tbody>{data.recent.map((r) => (
              <tr key={r.id}><td>{r.id}</td><td>{fmtMoney(r.amount)}</td><td>{fmtDate(r.time)}</td><td>{Math.round(r.risk_score * 100)}%</td><td><Badge kind={r.prediction} /></td></tr>
            ))}</tbody></table></div>)}
      </div>
    </>
  )
}