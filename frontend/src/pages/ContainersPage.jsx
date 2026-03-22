import { useEffect, useState } from 'react'
import { containerAPI } from '../api'

const STATUS_COLOR = {
  IN_YARD:  { bg: '#052e16', text: '#22c55e', border: '#22c55e' },
  GATE_IN:  { bg: '#1c1400', text: '#f59e0b', border: '#f59e0b' },
  GATE_OUT: { bg: '#0c0c1e', text: '#6366f1', border: '#6366f1' },
}

const DAMAGE_COLOR = {
  UNDAMAGED:    { text: '#22c55e' },
  MINOR_DAMAGE: { text: '#f59e0b' },
  MAJOR_DAMAGE: { text: '#ef4444' },
  PENDING:      { text: '#64748b' },
}

export default function ContainersPage() {
  const [containers, setContainers] = useState([])
  const [filter,     setFilter]     = useState('ALL')
  const [search,     setSearch]     = useState('')
  const [loading,    setLoading]    = useState(true)
  const [selected,   setSelected]   = useState(null)

  const load = async () => {
    try { const r = await containerAPI.all(); setContainers(r.data) }
    catch {} finally { setLoading(false) }
  }

  useEffect(() => { load(); const t = setInterval(load, 10000); return () => clearInterval(t) }, [])

  const checkout = async (id) => {
    if (!window.confirm('Confirm container gate-out?')) return
    try { await containerAPI.checkout(id); load() }
    catch (e) { alert('Error: ' + e.message) }
  }

  const filtered = containers.filter(c => {
    const matchStatus = filter === 'ALL' || c.status === filter
    const matchSearch = !search || c.containerNumber.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  if (loading) return <div style={{ padding: 40, color: '#38bdf8' }}>Loading containers...</div>

  return (
    <div style={{ padding: 40 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>📦 Containers</h1>
      <p style={{ color: '#475569', marginBottom: 28 }}>
        All containers in the terminal — {containers.length} total
      </p>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          placeholder="Search container number..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{
            padding: '10px 16px', borderRadius: 8, border: '1px solid #334155',
            background: '#111827', color: '#e2e8f0', fontSize: 14, width: 260
          }} />
        {['ALL','IN_YARD','GATE_IN','GATE_OUT'].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '10px 18px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
            background: filter === s ? '#0ea5e9' : '#111827',
            color: filter === s ? '#fff' : '#64748b'
          }}>{s.replace('_', ' ')}</button>
        ))}
        <span style={{ marginLeft: 'auto', color: '#475569', fontSize: 13 }}>
          {filtered.length} containers
        </span>
      </div>

      {/* Table */}
      <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1e293b' }}>
              {['Container #','Size','Type','Weight','Status','Damage','Arrival','Action'].map(h => (
                <th key={h} style={{
                  padding: '14px 16px', textAlign: 'left',
                  fontSize: 11, color: '#475569', fontWeight: 600,
                  letterSpacing: 1, textTransform: 'uppercase'
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: 40, textAlign: 'center', color: '#334155' }}>
                  No containers found
                </td>
              </tr>
            ) : filtered.map(c => {
              const sc = STATUS_COLOR[c.status] || STATUS_COLOR.GATE_IN
              const dc = DAMAGE_COLOR[c.damageStatus] || { text: '#64748b' }
              return (
                <tr key={c.id} onClick={() => setSelected(c === selected ? null : c)}
                  style={{
                    borderBottom: '1px solid #0d1526', cursor: 'pointer',
                    background: selected?.id === c.id ? '#0c1929' : 'transparent',
                    transition: 'background 0.1s'
                  }}>
                  <td style={{ padding: '14px 16px', fontFamily: 'JetBrains Mono', fontSize: 13, color: '#38bdf8' }}>
                    {c.containerNumber}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>{c.size}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8' }}>{c.type}</td>
                  <td style={{ padding: '14px 16px', fontSize: 13, color: '#94a3b8', fontFamily: 'JetBrains Mono' }}>
                    {c.weightTonnes}t
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{
                      padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                      background: sc.bg, color: sc.text, border: `1px solid ${sc.border}`
                    }}>{c.status?.replace('_', ' ')}</span>
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 13, fontWeight: 600, color: dc.text }}>
                    {c.damageStatus?.replace('_', ' ') || '—'}
                  </td>
                  <td style={{ padding: '14px 16px', fontSize: 12, color: '#475569' }}>
                    {c.arrivalTime ? new Date(c.arrivalTime).toLocaleString() : '—'}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    {c.status === 'IN_YARD' && (
                      <button onClick={e => { e.stopPropagation(); checkout(c.id) }} style={{
                        padding: '6px 14px', borderRadius: 6, border: 'none',
                        background: '#312e81', color: '#a5b4fc', cursor: 'pointer', fontSize: 12
                      }}>Gate Out</button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Detail Panel */}
      {selected && (
        <div style={{
          marginTop: 20, background: '#111827', border: '1px solid #1e293b',
          borderRadius: 12, padding: 28
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>{selected.containerNumber}</div>
            <button onClick={() => setSelected(null)}
              style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 20 }}>×</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {[
              { l: 'Size',              v: selected.size },
              { l: 'Type',              v: selected.type },
              { l: 'Weight',            v: selected.weightTonnes + ' tonnes' },
              { l: 'Stacking Limit',    v: selected.stackingWeightLimit + ' tonnes' },
              { l: 'Status',            v: selected.status },
              { l: 'Damage Status',     v: selected.damageStatus },
              { l: 'Arrival',           v: selected.arrivalTime ? new Date(selected.arrivalTime).toLocaleString() : '—' },
              { l: 'Expected Exit',     v: selected.expectedExitTime ? new Date(selected.expectedExitTime).toLocaleString() : '—' },
            ].map(({ l, v }) => (
              <div key={l} style={{ background: '#0d1526', borderRadius: 8, padding: '12px 16px' }}>
                <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 14, color: '#e2e8f0' }}>{v || '—'}</div>
              </div>
            ))}
          </div>
          {selected.damageNotes && selected.damageNotes !== 'No damage detected.' && (
            <div style={{ marginTop: 16, background: '#1c0a0a', border: '1px solid #ef4444',
              borderRadius: 8, padding: 16 }}>
              <div style={{ fontSize: 12, color: '#ef4444', marginBottom: 6 }}>⚠ DAMAGE NOTES</div>
              <div style={{ fontSize: 13, color: '#fca5a5' }}>{selected.damageNotes}</div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
