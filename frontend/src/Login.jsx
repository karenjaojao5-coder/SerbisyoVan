import { useState } from 'react'
import { api } from './api'
import Icon from './Icons'

// One line per demo account. Clicking a button fills the form for you.
const demos = [
  { label: 'Operator', username: 'admin', password: 'admin@123' },
  { label: 'Parent', username: 'parent1', password: 'parent@123' },
  { label: 'Parent', username: 'parent2', password: 'parent@123' },
]

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
      <div className="login-showcase">
        <div className="showcase-brand">
          <div className="brand-icon light"><Icon name="brand" size={29} /></div>
          <div className="showcase-brand-copy"><strong>SerbisyoVan</strong><span>School transport management</span></div>
        </div>
        <div className="showcase-copy">
          <span className="eyebrow">School transport, simplified</span>
          <h1>Safe routes.<br />Clear records.</h1>
          <p>Manage van capacity, pupil assignments, and monthly collections from one focused workspace.</p>
        </div>
        <div className="showcase-pattern" />
      </div>

      <div className="login-panel">
        <div className="login-card">
          <div className="login-heading">
            <span className="eyebrow">Welcome back</span>
            <h2>Sign in to your account</h2>
            <p>Enter your credentials to access the workspace.</p>
          </div>

          <form onSubmit={submit}>
            <label>Username
              <input autoComplete="username" placeholder="Enter username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <label>Password
              <div className="password-field">
                <input autoComplete="current-password" type={showPassword ? 'text' : 'password'} placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
                <button className="password-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>
                  <Icon name={showPassword ? 'eyeOff' : 'eye'} size={20} />
                </button>
              </div>
            </label>
            {error && <p className="error">{error}</p>}
            <button className="primary-button login-submit" type="submit">Sign in</button>
          </form>

          <div className="demo">
            <span>Demo accounts</span>
            <div className="demo-options">
              {demos.map((d) => (
                <button key={d.username} type="button"
                  onClick={() => { setUsername(d.username); setPassword(d.password) }}>
                  <strong>{d.label}</strong><small>{d.username}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
