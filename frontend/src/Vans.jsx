import { useEffect, useState } from 'react'
import { api } from './api'
import Icon from './Icons'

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

  const totalSeats = vans.reduce((sum, v) => sum + Number(v.seat_count), 0)
  const seatsLeft = vans.reduce((sum, v) => sum + Number(v.seats_left), 0)

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">Fleet overview</span>
          <h1>{isOperator ? 'Vans and capacity' : 'My children\'s vans'}</h1>
          <p>{isOperator ? 'Monitor vehicles, routes, and available seating.' : 'View the vans and schedules assigned to your children.'}</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon blue"><Icon name="van" /></div><div><span>Active vans</span><strong>{vans.length}</strong></div></div>
        <div className="stat-card"><div className="stat-icon amber"><Icon name="pupils" /></div><div><span>Total seats</span><strong>{totalSeats}</strong></div></div>
        <div className="stat-card"><div className="stat-icon green"><Icon name="plus" /></div><div><span>Seats available</span><strong>{seatsLeft}</strong></div></div>
      </div>

      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      {isOperator && (
        <form className="record-form" onSubmit={save}>
          <div className="form-heading"><strong>{editId ? 'Edit van record' : 'Add a new van'}</strong>{editId && <button type="button" className="text-button" onClick={() => { setEditId(null); setForm(empty) }}>Cancel edit</button>}</div>
          <div className="form-grid">
            <label>Plate number<input name="plate_number" placeholder="NAG 1234" value={form.plate_number} onChange={change} /></label>
            <label>Model<input name="model" placeholder="Toyota Hiace" value={form.model} onChange={change} /></label>
            <label>Seat count<input name="seat_count" type="number" min="1" placeholder="12" value={form.seat_count} onChange={change} /></label>
            <label>Route<input name="route" placeholder="North route" value={form.route} onChange={change} /></label>
            <button className="primary-button" type="submit"><Icon name="plus" size={17} />{editId ? 'Save changes' : 'Add van'}</button>
          </div>
        </form>
      )}

      <section className="data-card">
        <div className="data-card-header"><div><h2>Fleet records</h2><p>{vans.length} registered {vans.length === 1 ? 'vehicle' : 'vehicles'}</p></div></div>
        <div className="table-wrap">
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
                  <button className="table-action" onClick={() => startEdit(v)} title="Edit"><Icon name="edit" size={16} /></button>
                  <button className="table-action danger" onClick={() => remove(v)} title="Delete"><Icon name="trash" size={16} /></button>
                </td>
              )}
            </tr>
          ))}
          {vans.length === 0 && <tr><td colSpan={isOperator ? 5 : 4}><div className="empty-state">No vans to show.</div></td></tr>}
        </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
