import { useEffect, useState } from 'react'
import { api } from './api'
import Icon from './Icons'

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

  const paidCount = fees.filter((f) => f.status === 'paid').length
  const unpaidCount = fees.filter((f) => f.status === 'unpaid').length

  return (
    <div className="page">
      <div className="page-heading">
        <div><span className="eyebrow">Collections</span><h1>{isOperator ? 'Monthly fees' : 'My children\'s fees'}</h1><p>{isOperator ? 'Create charges and track payment collection.' : 'Review monthly charges and payment status.'}</p></div>
      </div>

      <div className="stats-grid">
        <div className="stat-card"><div className="stat-icon amber"><Icon name="wallet" /></div><div><span>Unpaid balance</span><strong>PHP {totalUnpaid.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></div></div>
        <div className="stat-card"><div className="stat-icon blue"><Icon name="pupils" /></div><div><span>Unpaid records</span><strong>{unpaidCount}</strong></div></div>
        <div className="stat-card"><div className="stat-icon green"><Icon name="plus" /></div><div><span>Paid records shown</span><strong>{paidCount}</strong></div></div>
      </div>

      {error && <p className="error">{error}</p>}
      {message && <p className="ok">{message}</p>}

      {isOperator && (
        <form className="record-form fee-form" onSubmit={add}>
          <div className="form-heading"><strong>Add monthly fee</strong></div>
          <div className="form-grid">
          <label>Pupil<select name="pupil_id" value={form.pupil_id} onChange={change}>
            <option value="">Pupil...</option>
            {pupils.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></label>
          <label>Month<input name="month" type="month" value={form.month} onChange={change} /></label>
          <label>Amount<input name="amount" type="number" min="1" step="0.01" placeholder="0.00" value={form.amount} onChange={change} /></label>
          <button className="primary-button" type="submit"><Icon name="plus" size={17} />Add fee</button>
          </div>
        </form>
      )}

      <section className="data-card">
        <div className="data-card-header">
          <div><h2>Fee records</h2><p>Monthly payment status</p></div>
          <div className="filter-tabs" aria-label="Fee filter">
            <button className={filter === 'unpaid' ? 'active' : ''} onClick={() => setFilter('unpaid')}>Unpaid</button>
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All records</button>
          </div>
        </div>
        <div className="table-wrap">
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
                    ? <button className="status-button" onClick={() => setStatus(f, 'paid')}>Mark paid</button>
                    : <button className="status-button" onClick={() => setStatus(f, 'unpaid')}>Mark unpaid</button>}
                  <button className="table-action danger" onClick={() => remove(f)} title="Delete"><Icon name="trash" size={16} /></button>
                </td>
              )}
            </tr>
          ))}
          {fees.length === 0 && <tr><td colSpan={isOperator ? 5 : 4}><div className="empty-state">No fees to show.</div></td></tr>}
        </tbody>
      </table>
        </div>
      </section>
    </div>
  )
}
