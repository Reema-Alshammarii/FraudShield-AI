import { useState, useMemo } from 'react'
import { Download, Search } from 'lucide-react'
import { api } from '../api'
import { useApp } from '../context'
import { useFetch, Skeleton, Badge, Empty, Pager, fmtMoney, fmtDate, downloadCSV } from '../components'

const PER = 10
export default function Transactions() {
  const { t } = useApp()
  const { data, loading } = useFetch(api.transactions)
  const [q, setQ] = useState('')
  const [flt, setFlt] = useState('All')
  const [sort, setSort] = useState({ k: 'time', dir: -1 })
  const [page, setPage] = useState(1)

  const rows = useMemo(() => {
    let r = (data || []).filter((x) => (flt === 'All' || x.prediction === flt) && (x.id + x.user).toLowerCase().includes(q.toLowerCase()))
   r = [...r].sort((a, b) => {
  const x = sort.k === 'id' ? Number(a.id) : a[sort.k]
  const y = sort.k === 'id' ? Number(b.id) : b[sort.k]

  return (x > y ? 1 : x < y ? -1 : 0) * sort.dir
})
    return r
  }, [data, q, flt, sort])
  const pages = Math.max(1, Math.ceil(rows.length / PER))
  const view = rows.slice((page - 1) * PER, page * PER)
  const th = (k, label) => (
    <th className="sortable" onClick={() => setSort({ k, dir: sort.k === k ? -sort.dir : -1 })}>{t(label)}{sort.k === k ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''}</th>
  )

  return (
    <>
      <div className="head"><h1>{t('Transactions')}</h1>
        <button className="btn ghost" disabled={!rows.length} onClick={() => downloadCSV('transactions.csv', rows)}><Download size={16} /> {t('Export')}</button></div>
      <div className="card">
        <div className="row filters">
          <label className="search"><Search size={16} /><input placeholder={t('Search')} value={q} onChange={(e) => { setQ(e.target.value); setPage(1) }} /></label>
          {['All', 'Fraud', 'Legitimate'].map((x) => (
            <button key={x} className={`chip ${flt === x ? 'on' : ''}`} onClick={() => { setFlt(x); setPage(1) }}>{t(x)}</button>
          ))}
        </div>
        {loading ? <Skeleton h={240} /> : !data ? <Empty title="Unable to load transactions" /> : !view.length ? <Empty hint="Try a different search or filter." /> : (
          <div className="scroll"><table><thead><tr>{th('id', 'ID')}{th('amount', 'Amount')}{th('time', 'Time')}{th('risk_score', 'Risk')}<th>{t('Result')}</th></tr></thead>
            <tbody>{view.map((r) => (
              <tr key={r.id}><td>{r.id}</td><td>{fmtMoney(r.amount)}</td><td>{fmtDate(r.time)}</td><td>{Math.round(r.risk_score * 100)}%</td><td><Badge kind={r.prediction} /></td></tr>
            ))}</tbody></table></div>)}
        <Pager page={page} pages={pages} setPage={setPage} />
      </div>
    </>
  )
}