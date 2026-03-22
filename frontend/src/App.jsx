import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import GatePage from './pages/GatePage'
import YardPage from './pages/YardPage'
import ContainersPage from './pages/ContainersPage'

const NAV = [
  { to: '/',           label: '📊 Dashboard'  },
  { to: '/gate',       label: '🚧 Gate Check-In' },
  { to: '/yard',       label: '🏗️ Yard View'  },
  { to: '/containers', label: '📦 Containers' },
]

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', minHeight: '100vh' }}>
        {/* Sidebar */}
        <aside style={{
          width: 240, background: '#0d1526', borderRight: '1px solid #1e293b',
          display: 'flex', flexDirection: 'column', padding: '0'
        }}>
          {/* Logo */}
          <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid #1e293b' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#38bdf8', letterSpacing: '-0.5px' }}>
              ⬡ InspectEdge
            </div>
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>Container Terminal System</div>
          </div>

          {/* Nav */}
          <nav style={{ padding: '16px 12px', flex: 1 }}>
            {NAV.map(n => (
              <NavLink key={n.to} to={n.to} end={n.to === '/'}
                style={({ isActive }) => ({
                  display: 'block', padding: '10px 14px', borderRadius: 8,
                  marginBottom: 4, textDecoration: 'none', fontSize: 14, fontWeight: 500,
                  color: isActive ? '#38bdf8' : '#94a3b8',
                  background: isActive ? 'rgba(56,189,248,0.08)' : 'transparent',
                  transition: 'all 0.15s'
                })}>
                {n.label}
              </NavLink>
            ))}
          </nav>

          {/* Footer */}
          <div style={{ padding: '16px 24px', borderTop: '1px solid #1e293b' }}>
            <div style={{ fontSize: 11, color: '#334155' }}>API: localhost:9090</div>
            <div style={{ fontSize: 11, color: '#334155' }}>AI: localhost:8000</div>
          </div>
        </aside>

        {/* Main Content */}
        <main style={{ flex: 1, overflowY: 'auto', background: '#0a0f1e' }}>
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/gate"       element={<GatePage />} />
            <Route path="/yard"       element={<YardPage />} />
            <Route path="/containers" element={<ContainersPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
