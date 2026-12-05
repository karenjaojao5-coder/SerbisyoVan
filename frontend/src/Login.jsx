import { useState } from 'react'
import { api } from './api'

// One line per demo account. Clicking a button fills the form for you.
const demos = [
  { label: 'Operator', username: 'admin', password: 'admin@123' },
  { label: 'Parent', username: 'parent1', password: 'parent@123' },
  { label: 'Parent', username: 'parent2', password: 'parent@123' },
]

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()                         // do not reload the page
    setError('')
    try {
      const data = await api('login.php', { method: 'POST', body: { username, password } })
      onLogin(data.user)                       // tell App who logged in
    } catch (err) {
      setError(err.message)                    // "Invalid username or password"
    }
  }

  return (
    <div className="login-page">
      <div className="login">
        <div className="brand">
          <div className="bus">🚌</div>
          <h1>SerbisyoVan</h1>
          <p>School Service Van Operator</p>
        </div>

        <form onSubmit={submit}>
          <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="error">{error}</p>}
          <button type="submit">Login</button>
        </form>

        <div className="demo">
          <strong>Demo accounts (click to fill)</strong>
          {demos.map((d) => (
            <button
              key={d.username}
              type="button"
              onClick={() => { setUsername(d.username); setPassword(d.password) }}
            >
              {d.label}: {d.username} / {d.password}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
