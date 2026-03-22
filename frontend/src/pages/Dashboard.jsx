import { useEffect, useState } from 'react'
import { containerAPI, yardAPI } from '../api'

const Card = ({ label, value, color, sub }) => (
  <div style={{
    background: '#111827', border: `1px solid ${color}22`,
    borderRadius: 12, padding: '24px 28px',
    borderLeft: `4px solid ${color}`
  }}>
    <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 36, fontWeight: 700, color, fontFamily: 'JetBrains Mono, monospace' }}>{value ?? '—'}</div>
    {sub && <div style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>{sub}</div>}
  </div>
)

export default function Dashboard() {
  const [stats,   setStats]   = useState(null)
  const [yard,    setYard]    = useState(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    try {
      const [s, y] = await Promise.all([containerAPI.stats(), yardAPI.stats()])
      setStats(s.data); setYard(y.data)
    } catch { /* API not ready */ }
    finally { setLoading(false) }
  }

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])

  const initYard = async () => {
    try {
      const { gateAPI } = await import('../api')
      await gateAPI.initYard()
      alert('✅ Yard initialized! 720 slots created.')
      load()
    } catch (e) { alert('Error: ' + e.message) }
  }

  if (loading) return (
    <div style={{ padding: 40, color: '#38bdf8', fontFamily: 'JetBrains Mono' }}>
      Loading dashboard...
    </div>
  )

  const occupancy = yard ? Math.round((yard.totalOccupied / yard.totalSlots) * 100) : 0

  return (
    <div style={{ padding: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#f1f5f9' }}>Operations Dashboard</h1>
          <p style={{ color: '#475569', marginTop: 4 }}>Real-time container terminal overview</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={load} style={{
            padding: '10px 20px', borderRadius: 8, border: '1px solid #334155',
            background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 13
          }}>↻ Refresh</button>
          <button onClick={initYard} style={{
            padding: '10px 20px', borderRadius: 8, border: 'none',
            background: '#0ea5e9', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600
          }}>⚙ Initialize Yard</button>
        </div>
      </div>

      {/* Container Stats */}
      <h2 style={{ fontSize: 14, color: '#475569', marginBottom: 16, letterSpacing: 1, textTransform: 'uppercase' }}>
        Container Statistics
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 40 }}>
        <Card label="Total Containers"  value={stats?.totalContainers}  color="#38bdf8" />
        <Card label="In Yard"           value={stats?.containersInYard}  color="#22c55e" />
        <Card label="At Gate"           value={stats?.containersAtGate}  color="#f59e0b" />
        <Card label="Exited"            value={stats?.containersExited}  color="#6366f1" />
        <Card label="Held (Damage)"     value={stats?.majorDamageHeld}   color="#ef4444" sub="Major damage detected" />
      </div>

      {/* Yard Stats */}
      <h2 style={{ fontSize: 14, color: '#475569', marginBottom: 16, letterSpacing: 1, textTransform: 'uppercase' }}>
        Yard Occupancy
      </h2>
      <div style={{
        background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 28, marginBottom: 24
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ color: '#94a3b8' }}>Overall Occupancy</span>
          <span style={{ color: '#38bdf8', fontWeight: 700, fontFamily: 'JetBrains Mono' }}>{occupancy}%</span>
        </div>
        <div style={{ background: '#1e293b', borderRadius: 999, height: 10, overflow: 'hidden' }}>
          <div style={{
            width: `${occupancy}%`, height: '100%', borderRadius: 999,
            background: occupancy > 80 ? '#ef4444' : occupancy > 60 ? '#f59e0b' : '#22c55e',
            transition: 'width 0.5s ease'
          }} />
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 20, flexWrap: 'wrap' }}>
          {['A','B','C','D'].map(b => {
            const bd = yard?.[`block${b}`]
            const pct = bd ? Math.round((bd.occupied / bd.total) * 100) : 0
            return (
              <div key={b} style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>Block {b}</div>
                <div style={{ background: '#1e293b', borderRadius: 999, height: 6 }}>
                  <div style={{
                    width: `${pct}%`, height: '100%', borderRadius: 999,
                    background: pct > 80 ? '#ef4444' : '#38bdf8'
                  }} />
                </div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 4 }}>
                  {bd?.occupied ?? 0} / {bd?.total ?? 180} slots
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Instructions */}
      {!yard?.totalSlots && (
        <div style={{
          background: '#1c1917', border: '1px solid #92400e', borderRadius: 12, padding: 24
        }}>
          <div style={{ color: '#f59e0b', fontWeight: 600, marginBottom: 8 }}>⚠ Yard Not Initialized</div>
          <div style={{ color: '#78716c', fontSize: 14 }}>
            Click "Initialize Yard" to create 720 slots (4 blocks × 10 rows × 6 bays × 3 tiers)
          </div>
        </div>
      )}
    </div>
  )
}
