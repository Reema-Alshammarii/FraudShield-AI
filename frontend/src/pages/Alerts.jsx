import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { api } from '../api'
import { useApp } from '../context'
import { useFetch, Skeleton, Badge, Empty, fmtDate } from '../components'

export default function Alerts() {
  const { t, toast, user } = useApp()
  const { data, loading, reload } = useFetch(api.alerts)
  const [flt, setFlt] = useState('Open')
  const list = (data || []).filter((a) => flt === 'All' || a.status === flt)

  const resolve = async (id) => {
    try { await api.resolveAlert(id); toast(t('Alert resolved'), 'success'); reload() } catch (e) { toast(t(e.message), 'error') }
  }
  return (
    <>
      <div className="head"><h1>{t('Alerts')}</h1></div>
      <div className="row filters">
        {['Open', 'Resolved', 'All'].map((x) => <button key={x} className={`chip ${flt === x ? 'on' : ''}`} onClick={() => setFlt(x)}>{t(x)}</button>)}
      </div>
      {loading ? <Skeleton h={200} /> : !data ? <Empty title="Unable to load alerts" /> : !list.length ? <Empty hint="New alerts show up here when a transaction looks risky." /> : (
        <div className="alist">{list.map((a) => (
          <div key={a.id} className={`card alert ${a.severity.toLowerCase()}`}>
            <div><Badge kind={a.severity} /> <strong>#{a.id}</strong><p>{t(a.message)}</p><small>{fmtDate(a.created_at)}</small></div>
            {a.status === 'Open' && user.role === 'admin'
              ? <button className="btn ghost" onClick={() => resolve(a.id)}><CheckCircle2 size={16} /> {t('Resolve')}</button>
              : <Badge kind={a.status} />}
          </div>
        ))}</div>)}
    </>
  )
}