import { useEffect, useState } from 'react'
import { api } from './api'

const empty = { plate_number: '', model: '', seat_count: '', route: '' }

export default function Vans({ user }) {
  const isOperator = user.role === 'operator'
  const [vans, setVans] = useState([])
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)   // null = adding, number = editing that van
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try { setVans(await api('vans.php')) } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  async function save(e) {
    e.preventDefault()
    setError(''); setMessage('')
    try {
      const body = { ...form, seat_count: Number(form.seat_count) }
      if (editId) await api('vans.php?id=' + editId, { method: 'PUT', body })
      else await api('vans.php', { method: 'POST', body })
      setMessage(editId ? 'Van updated' : 'Van added')
      setForm(empty); setEditId(null)
      load()
    } catch (err) { setError(err.message) }
  }

  function startEdit(v) {
    setEditId(v.id)
    setForm({ plate_number: v.plate_number, model: v.model, seat_count: v.seat_count, route: v.route })
  }

  async function remove(v) {
    if (!window.confirm('Delete van ' + v.plate_number + '?')) return
    setError(''); setMessage('')
    try {
      await api('vans.php?id=' + v.id, { method: 'DELETE' })
      setMessage('Van deleted')
      load()
    } catch (err) { setError(err.message) }
  }

  return (
    <section>
      <h2>{isOperator ? 'Vans and Available Seats' : 'My Children\'s Vans'}</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      {isOperator && (
        <form className="row" onSubmit={save}>
          <input name="plate_number" placeholder="Plate number" value={form.plate_number} onChange={change} />
          <input name="model" placeholder="Model" value={form.model} onChange={change} />
          <input name="seat_count" type="number" min="1" placeholder="Seats" value={form.seat_count} onChange={change} />
          <input name="route" placeholder="Route" value={form.route} onChange={change} />
          <button type="submit">{editId ? 'Save' : 'Add van'}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setForm(empty) }}>Cancel</button>}
        </form>
      )}

      <table>
        <thead>
          <tr><th>Plate</th><th>Model</th><th>Route / Schedule</th><th>Seats</th>{isOperator && <th></th>}</tr>
        </thead>
        <tbody>
          {vans.map((v) => (
            <tr key={v.id}>
              <td>{v.plate_number}</td>
              <td>{v.model}</td>
              <td>{v.route}</td>
              <td>
                {/* bar width = taken / total. Red when full, orange when almost full */}
                <div className={'seatbar ' + (Number(v.seats_left) <= 0 ? 'full' : Number(v.seats_left) <= 2 ? 'warn' : '')}>
                  <span style={{ width: Math.min(100, (Number(v.seats_taken) / Number(v.seat_count)) * 100) + '%' }} />
                </div>
                <div className="seatlabel">
                  {v.seats_taken} / {v.seat_count} taken{' '}
                  {Number(v.seats_left) <= 0 ? <span className="badge full">FULL</span> : '· ' + v.seats_left + ' left'}
                </div>
              </td>
              {isOperator && (
                <td>
                  <button onClick={() => startEdit(v)}>Edit</button>
                  <button className="danger" onClick={() => remove(v)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
          {vans.length === 0 && <tr><td colSpan="5">No vans to show.</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
