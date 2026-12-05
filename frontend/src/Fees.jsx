import { useEffect, useState } from 'react'
import { api } from './api'

const empty = { pupil_id: '', month: '', amount: '' }

export default function Fees({ user }) {
  const isOperator = user.role === 'operator'
  const [fees, setFees] = useState([])
  const [pupils, setPupils] = useState([])     // for the pupil dropdown
  const [filter, setFilter] = useState('unpaid') // 'unpaid' or 'all'
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      // Key feature: GET fees.php?status=unpaid  = the list of unpaid fees
      setFees(await api('fees.php' + (filter === 'unpaid' ? '?status=unpaid' : '')))
      if (isOperator) setPupils(await api('pupils.php'))
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [filter])        // reload whenever the filter changes

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  async function add(e) {
    e.preventDefault()
    setError(''); setMessage('')
    try {
      await api('fees.php', {
        method: 'POST',
        body: { pupil_id: Number(form.pupil_id), month: form.month, amount: Number(form.amount), status: 'unpaid' },
      })
      setMessage('Fee added')
      setForm(empty)
      load()
    } catch (err) { setError(err.message) }
  }

  async function setStatus(f, status) {
    setError(''); setMessage('')
    try {
      await api('fees.php?id=' + f.id, { method: 'PUT', body: { status } })
      setMessage('Fee marked as ' + status)
      load()
    } catch (err) { setError(err.message) }
  }

  async function remove(f) {
    if (!window.confirm('Delete this fee?')) return
    setError(''); setMessage('')
    try {
      await api('fees.php?id=' + f.id, { method: 'DELETE' })
      setMessage('Fee deleted')
      load()
    } catch (err) { setError(err.message) }
  }

  const totalUnpaid = fees
    .filter((f) => f.status === 'unpaid')
    .reduce((sum, f) => sum + Number(f.amount), 0)

  return (
    <section>
      <h2>{isOperator ? 'Monthly Fees' : 'My Children\'s Fees'}</h2>
      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      <div className="row">
        <button className={filter === 'unpaid' ? 'active' : ''} onClick={() => setFilter('unpaid')}>Unpaid only</button>
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All fees</button>
        <strong>Total unpaid shown: PHP {totalUnpaid.toFixed(2)}</strong>
      </div>

      {isOperator && (
        <form className="row" onSubmit={add}>
          <select name="pupil_id" value={form.pupil_id} onChange={change}>
            <option value="">Pupil...</option>
            {pupils.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input name="month" type="month" value={form.month} onChange={change} />
          <input name="amount" type="number" min="1" step="0.01" placeholder="Amount" value={form.amount} onChange={change} />
          <button type="submit">Add fee</button>
        </form>
      )}

      <table>
        <thead>
          <tr><th>Pupil</th><th>Month</th><th>Amount</th><th>Status</th>{isOperator && <th></th>}</tr>
        </thead>
        <tbody>
          {fees.map((f) => (
            <tr key={f.id}>
              <td>{f.pupil_name}</td>
              <td>{f.month}</td>
              <td>PHP {Number(f.amount).toFixed(2)}</td>
              <td><span className={'badge ' + f.status}>{f.status}</span></td>
              {isOperator && (
                <td>
                  {f.status === 'unpaid'
                    ? <button onClick={() => setStatus(f, 'paid')}>Mark paid</button>
                    : <button onClick={() => setStatus(f, 'unpaid')}>Mark unpaid</button>}
                  <button className="danger" onClick={() => remove(f)}>Delete</button>
                </td>
              )}
            </tr>
          ))}
          {fees.length === 0 && <tr><td colSpan="5">No fees to show.</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
