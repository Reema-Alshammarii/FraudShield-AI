import { api } from '../api'
import { useApp } from '../context'
import { useFetch, Skeleton, Empty } from '../components'

export default function UsersPage() {
  const { t, toast, user } = useApp()
  const { data, loading, reload } = useFetch(api.users)
  const change = async (id, role) => {
    try { await api.setRole(id, role); toast(t('Role updated'), 'success'); reload() } catch (e) { toast(t(e.message), 'error') }
  }
  return (
    <>
      <div className="head"><h1>{t('Users')}</h1></div>
      <div className="card">{loading ? <Skeleton h={160} /> : !data ? <Empty title="Unable to load users" /> : !data.length ? <Empty /> : (
        <div className="scroll"><table><thead><tr><th>{t('Name')}</th><th>{t('Email')}</th><th>{t('Role')}</th></tr></thead>
          <tbody>{data.map((u) => (
            <tr key={u.id}><td>{u.name}</td><td dir="ltr">{u.email}</td>
             <td><select value={u.role} disabled={String(u.id) === String(user.id)} onChange={(e) => change(u.id, e.target.value)}>
                {['user', 'admin'].map((r) => <option key={r} value={r}>{t(r)}</option>)}</select></td></tr>
          ))}</tbody></table></div>)}
      </div>
    </>
  )
}