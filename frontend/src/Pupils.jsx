import { useEffect, useState } from 'react'
import { api } from './api'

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
    <section>
      <h2>{isOperator ? 'Pupils and Van Assignments' : 'My Children'}</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      {isOperator && (
        <form className="row" onSubmit={save}>
          <select name="parent_id" value={form.parent_id} onChange={change} disabled={!!editId}>
            <option value="">Parent...</option>
            {parents.map((p) => <option key={p.id} value={p.id}>{p.username}</option>)}
          </select>
          <input name="name" placeholder="Pupil name" value={form.name} onChange={change} />
          <input name="school" placeholder="School" value={form.school} onChange={change} />
          <input name="pickup_point" placeholder="Pickup point" value={form.pickup_point} onChange={change} />
          <select name="van_id" value={form.van_id} onChange={change}>
            <option value="">No van yet</option>
            {vans.map((v) => (
              <option key={v.id} value={v.id}>
                {v.plate_number} ({Number(v.seats_left) <= 0 ? 'FULL' : v.seats_left + ' left'})
              </option>
            ))}
          </select>
          <button type="submit">{editId ? 'Save' : 'Add pupil'}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty) }}>Cancel</button>}
        </form>
      )}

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
                  <button onClick={() => startEdit(p)}>Edit</button>
                  <button className="danger" onClick={() => remove(p)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
          {pupils.length === 0 && <tr><td colSpan="7">No pupils to show.</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
