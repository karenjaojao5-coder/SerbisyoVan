import { useEffect, useState } from 'react'
import { api } from './api'
import Icon from './Icons'

const empty = { parent_id: '', van_id: '', name: '', school: '', pickup_point: '' }

export default function Pupils({ user }) {
  const isOperator = user.role === 'operator'
  const [pupils, setPupils] = useState([])
  const [vans, setVans] = useState([])         // for the van dropdown
  const [parents, setParents] = useState([])   // for the parent dropdown
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      setPupils(await api('pupils.php'))
      if (isOperator) {
        setVans(await api('vans.php'))
        setParents(await api('users.php'))
      }
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  async function save(e) {
    e.preventDefault()
    setError(''); setMessage('')
    try {
      const body = {
        parent_id: Number(form.parent_id),
        van_id: form.van_id === '' ? null : Number(form.van_id),   // '' = no van
        name: form.name,
        school: form.school,
        pickup_point: form.pickup_point,
      }
      if (editId) await api('pupils.php?id=' + editId, { method: 'PUT', body })
      else await api('pupils.php', { method: 'POST', body })
      setMessage(editId ? 'Pupil updated' : 'Pupil added')
      setForm(empty); setEditId(null)
      load()                                  // refresh list AND seats left
    } catch (err) {
      setError(err.message)                   // KEY FEATURE: shows "Van is full. No seats available"
    }
  }

  function startEdit(p) {
    setEditId(p.id)
    setForm({
      parent_id: p.parent_id,
      van_id: p.van_id ?? '',
      name: p.name,
      school: p.school,
      pickup_point: p.pickup_point,
    })
  }

  async function remove(p) {
    if (!window.confirm('Delete pupil ' + p.name + '?')) return
    setError(''); setMessage('')
    try {
      await api('pupils.php?id=' + p.id, { method: 'DELETE' })
      setMessage('Pupil deleted')
      load()
    } catch (err) { setError(err.message) }
  }

  const parentName = (id) => parents.find((x) => x.id == id)?.username ?? id

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Student directory</span><h1>{isOperator ? 'Pupils and assignments' : 'My children'}</h1><p>{isOperator ? 'Manage pupil details and van assignments.' : 'View your children\'s school routes and pickup details.'}</p></div>
      </div>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><Icon name="pupils" /></div><div><span>Registered pupils</span><strong>{pupils.length}</strong></div></div>
        <div className="stat-card"><div className="stat-icon amber"><Icon name="van" /></div><div><span>Assigned</span><strong>{pupils.filter((p) => p.van_id).length}</strong></div></div>
        <div className="stat-card"><div className="stat-icon green"><Icon name="plus" /></div><div><span>Awaiting assignment</span><strong>{pupils.filter((p) => !p.van_id).length}</strong></div></div>
      </div>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      {isOperator && (
        <form className="record-form" onSubmit={save}>
          <div className="form-heading"><strong>{editId ? 'Edit pupil record' : 'Add a new pupil'}</strong>{editId && <button type="button" className="text-button" onClick={() => { setEditId(null); setForm(empty) }}>Cancel edit</button>}</div>
          <div className="form-grid pupil-grid">
          <label>Parent<select name="parent_id" value={form.parent_id} onChange={change} disabled={!!editId}>
            <option value="">Parent...</option>
            {parents.map((p) => <option key={p.id} value={p.id}>{p.username}</option>)}
          </select></label>
          <label>Pupil name<input name="name" placeholder="Full name" value={form.name} onChange={change} /></label>
          <label>School<input name="school" placeholder="School name" value={form.school} onChange={change} /></label>
          <label>Pickup point<input name="pickup_point" placeholder="Landmark or address" value={form.pickup_point} onChange={change} /></label>
          <label>Assigned van<select name="van_id" value={form.van_id} onChange={change}>
            <option value="">No van yet</option>
            {vans.map((v) => (
              <option key={v.id} value={v.id}>
                {v.plate_number} ({Number(v.seats_left) <= 0 ? 'FULL' : v.seats_left + ' left'})
              </option>
            ))}
          </select></label>
          <button className="primary-button" type="submit"><Icon name="plus" size={17} />{editId ? 'Save changes' : 'Add pupil'}</button>
          </div>
        </form>
      )}

      <section className="data-card">
        <div className="data-card-header"><div><h2>Pupil records</h2><p>{pupils.length} total records</p></div></div>
        <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Pupil</th>{isOperator && <th>Parent</th>}<th>School</th><th>Pickup</th><th>Van</th><th>Route</th>{isOperator && <th></th>}
          </tr>
        </thead>
        <tbody>
          {pupils.map((p) => (
            <tr key={p.id}>
              <td>{p.name}</td>
              {isOperator && <td>{parentName(p.parent_id)}</td>}
              <td>{p.school}</td>
              <td>{p.pickup_point}</td>
              <td>{p.plate_number ?? 'Not assigned'}</td>
              <td>{p.route ?? '-'}</td>
              {isOperator && (
                <td>
                  <button className="table-action" onClick={() => startEdit(p)} title="Edit"><Icon name="edit" size={16} /></button>
                  <button className="table-action danger" onClick={() => remove(p)} title="Delete"><Icon name="trash" size={16} /></button>
                </td>
              )}
            </tr>
          ))}
          {pupils.length === 0 && <tr><td colSpan={isOperator ? 7 : 5}><div className="empty-state">No pupils to show.</div></td></tr>}
        </tbody>
      </table>
        </div>
      </section>
    </div>
  )
}
