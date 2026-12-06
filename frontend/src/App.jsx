import { useEffect, useState } from 'react'
import { api } from './api'
import Login from './Login'
import Vans from './Vans'
import Pupils from './Pupils'
import Fees from './Fees'
import Icon from './Icons'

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

  if (checking) return <div className="loading-screen"><div className="loader" /><span>Loading workspace...</span></div>
  if (!user) return <Login onLogin={setUser} />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <div className="brand-icon"><Icon name="van" size={24} /></div>
          <div><strong>SerbisyoVan</strong><span>Transport System</span></div>
        </div>

        <nav className="side-nav" aria-label="Primary navigation">
          <button className={tab === 'vans' ? 'active' : ''} onClick={() => setTab('vans')}>
            <Icon name="van" /> <span>Vans</span>
          </button>
          <button className={tab === 'pupils' ? 'active' : ''} onClick={() => setTab('pupils')}>
            <Icon name="pupils" /> <span>Pupils</span>
          </button>
          <button className={tab === 'fees' ? 'active' : ''} onClick={() => setTab('fees')}>
            <Icon name="wallet" /> <span>Monthly Fees</span>
          </button>
        </nav>

        <div className="sidebar-user">
          <div className="avatar"><Icon name="user" size={18} /></div>
          <div className="user-meta"><strong>{user.username}</strong><span>{user.role}</span></div>
          <button className="icon-button" onClick={logout} title="Logout" aria-label="Logout"><Icon name="logout" size={18} /></button>
        </div>
      </aside>

      <main className="main-content">
        {tab === 'vans' && <Vans user={user} />}
        {tab === 'pupils' && <Pupils user={user} />}
        {tab === 'fees' && <Fees user={user} />}
      </main>
    </div>
  )
}
