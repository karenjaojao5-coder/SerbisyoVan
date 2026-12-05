import { useEffect, useState } from 'react'
import { api } from './api'
import Login from './Login'
import Vans from './Vans'
import Pupils from './Pupils'
import Fees from './Fees'

export default function App() {
  const [user, setUser] = useState(null)       // null = not logged in
  const [checking, setChecking] = useState(true)
  const [tab, setTab] = useState('vans')       // which page is showing

  // When the page opens, ask PHP "am I still logged in?"
  useEffect(() => {
    api('login.php')
      .then(setUser)
      .catch(() => setUser(null))              // 401 = not logged in
      .finally(() => setChecking(false))
  }, [])

  async function logout() {
    await api('login.php', { method: 'DELETE' })
    setUser(null)
    setTab('vans')
  }

  if (checking) return <p className="center">Loading...</p>
  if (!user) return <Login onLogin={setUser} />

  return (
    <div className="app">
      <header>
        <h1>🚌 SerbisyoVan</h1>
        <nav>
          <button className={tab === 'vans' ? 'active' : ''} onClick={() => setTab('vans')}>🚐 Vans</button>
          <button className={tab === 'pupils' ? 'active' : ''} onClick={() => setTab('pupils')}>🎒 Pupils</button>
          <button className={tab === 'fees' ? 'active' : ''} onClick={() => setTab('fees')}>💰 Monthly Fees</button>
        </nav>
        <div className="who">
          {user.username} <span className="role">{user.role}</span>
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      <main>
        {tab === 'vans' && <Vans user={user} />}
        {tab === 'pupils' && <Pupils user={user} />}
        {tab === 'fees' && <Fees user={user} />}
      </main>
    </div>
  )
}
