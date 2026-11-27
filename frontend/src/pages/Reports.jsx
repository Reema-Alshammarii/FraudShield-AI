import { useState } from 'react'
import { Download, Printer, RefreshCw } from 'lucide-react'
import { api } from '../api'
import { useApp } from '../context'
import { downloadCSV, fmtMoney, fmtDate, Empty, Skeleton, useFetch } from '../components'

export default function Reports() {
  const { t, toast } = useApp()
  const [days, setDays] = useState(7)
  const [busy, setBusy] = useState(false)
  const [rep, setRep] = useState(null)

  const { data, loading, reload } = useFetch(api.reports)

  const gen = async () => {
    if (busy) return

    setBusy(true)

    try {
      const report = await api.createReport(days)
      setRep(report)
      toast(t('Report generated'), 'success')
      await reload()
    } catch (e) {
      toast(t(e.message), 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="head">
        <h1>{t('Reports')}</h1>
      </div>

      <div className="card row noprint">
        <label>
          {t('Period')}

          <select
            value={days}
            disabled={busy}
            onChange={(e) => setDays(+e.target.value)}
          >
            {[7, 30, 90].map((d) => (
              <option key={d} value={d}>
                {t('Last')} {d} {t('Days')}
              </option>
            ))}
          </select>
        </label>

        <button
          className="btn"
          disabled={busy}
          onClick={gen}
        >
          {busy ? '…' : t('Generate report')}
        </button>
      </div>

      {!rep ? (
        <Empty hint="Pick a period and generate a report." />
      ) : (
        <div className="card printable">
          <h2>
            {t('Report')} #{rep.id} — {rep.days} {t('Days')}
          </h2>

          <p>{fmtDate(rep.created_at)}</p>

          <div className="grid3">
            {[
              ['Total transactions', rep.total_transactions],
              ['Fraudulent transactions', rep.fraudulent_transactions],
              ['Legitimate transactions', rep.legitimate_transactions],
              ['Average risk score', `${(rep.average_risk * 100).toFixed(2)}%`],
              ['Total amount', fmtMoney(rep.total_amount)],
              ['Fraud rate', `${rep.total_transactions > 0 ? ((rep.fraudulent_transactions / rep.total_transactions) * 100).toFixed(2) : '0.00'}%`]
            ].map(([l, v]) => (
              <div className="stat" key={l}>
                <small>{t(l)}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>

          <div className="row noprint">
            <button
              className="btn ghost"
              onClick={() =>
                downloadCSV(`report-${rep.id}-${rep.days}d.csv`, [rep])
              }
            >
              <Download size={16} /> {t('Download')} CSV
            </button>

            <button
              className="btn ghost"
              onClick={() => window.print()}
            >
              <Printer size={16} /> {t('Print')}
            </button>
          </div>
        </div>
      )}

      <div className="card noprint">
        <div className="head">
          <h2>{t('Saved reports')}</h2>

          <button
            className="btn ghost"
            disabled={loading || busy}
            onClick={reload}
          >
            <RefreshCw size={16} /> {t('Refresh')}
          </button>
        </div>

        {loading ? (
          <Skeleton h={160} />
        ) : !data ? (
          <Empty title="Unable to load reports" />
        ) : !data.length ? (
          <Empty hint="No saved reports yet." />
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>{t('Report ID')}</th>
                  <th>{t('Period')}</th>
                  <th>{t('Created at')}</th>
                  <th>{t('Total transactions')}</th>
                  <th>{t('Fraudulent transactions')}</th>
                  <th>{t('Actions')}</th>
                </tr>
              </thead>

              <tbody>
                {data.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td>{r.days} {t('Days')}</td>
                    <td>{fmtDate(r.created_at)}</td>
                    <td>{r.total_transactions}</td>
                    <td>{r.fraudulent_transactions}</td>
                    <td>
                      <button
                        className="btn ghost"
                        onClick={() => setRep(r)}
                      >
                        {t('View report')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}