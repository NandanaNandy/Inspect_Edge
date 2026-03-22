import { useEffect, useState } from 'react'
import { yardAPI } from '../api'

const BLOCKS = ['A', 'B', 'C', 'D']
const TIERS  = [3, 2, 1]  // Show top tier first visually
const TIER_COLORS = { 3: '#6366f1', 2: '#0ea5e9', 1: '#22c55e' }

export default function YardPage() {
  const [slots,        setSlots]        = useState([])
  const [stats,        setStats]        = useState(null)
  const [selected,     setSelected]     = useState(null)
  const [activeBlock,  setActiveBlock]  = useState('A')
  const [loading,      setLoading]      = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sl, st] = await Promise.all([yardAPI.slots(), yardAPI.stats()])
        setSlots(sl.data); setStats(st.data)
      } catch {}
      finally { setLoading(false) }
    }
    load()
    const t = setInterval(load, 15000)
    return () => clearInterval(t)
  }, [])

  const blockSlots = slots.filter(s => s.block === activeBlock)
  const getSlot = (row, bay, tier) =>
    blockSlots.find(s => s.row === row && s.bay === bay && s.tier === tier)

  if (loading) return <div style={{ padding: 40, color: '#38bdf8' }}>Loading yard...</div>

  const bd = stats?.[`block${activeBlock}`]

  return (
    <div style={{ padding: 40 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>🏗️ Yard View</h1>
      <p style={{ color: '#475569', marginBottom: 28 }}>Live container positions across all blocks</p>

      {/* Block Selector */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28 }}>
        {BLOCKS.map(b => {
          const bData = stats?.[`block${b}`]
          const pct   = bData ? Math.round((bData.occupied / bData.total) * 100) : 0
          return (
            <button key={b} onClick={() => { setActiveBlock(b); setSelected(null) }} style={{
              flex: 1, padding: '14px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
              background: activeBlock === b ? '#0c4a6e' : '#111827',
              outline: activeBlock === b ? '2px solid #0ea5e9' : '2px solid transparent',
              transition: 'all 0.2s'
            }}>
              <div style={{ fontSize: 18, fontWeight: 700, color: activeBlock === b ? '#38bdf8' : '#94a3b8' }}>
                Block {b}
              </div>
              <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>
                {bData?.occupied ?? 0}/{bData?.total ?? 180} occupied
              </div>
              <div style={{ background: '#1e293b', borderRadius: 999, height: 4, marginTop: 8 }}>
                <div style={{
                  width: `${pct}%`, height: '100%', borderRadius: 999,
                  background: pct > 80 ? '#ef4444' : '#0ea5e9'
                }} />
              </div>
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 20, flexWrap: 'wrap' }}>
        {[
          { color: '#22c55e22', border: '#22c55e', label: 'Available (Tier 1 Ground)' },
          { color: '#0ea5e922', border: '#0ea5e9', label: 'Available (Tier 2)' },
          { color: '#6366f122', border: '#6366f1', label: 'Available (Tier 3 Top)' },
          { color: '#1e293b',   border: '#ef4444', label: 'Occupied' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 16, height: 16, borderRadius: 4, background: l.color, border: `2px solid ${l.border}` }} />
            <span style={{ fontSize: 12, color: '#64748b' }}>{l.label}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{
          flex: 1, background: '#111827', border: '1px solid #1e293b',
          borderRadius: 12, padding: 24, overflowX: 'auto'
        }}>
          <div style={{ fontSize: 13, color: '#475569', marginBottom: 16 }}>
            Block {activeBlock} — {bd?.occupied ?? 0} occupied / {bd?.available ?? 0} available
          </div>

          {/* Tiers label */}
          <div style={{ display: 'flex', marginBottom: 8 }}>
            <div style={{ width: 50 }} />
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: '#475569' }}>
                Bay {i + 1}
              </div>
            ))}
          </div>

          {/* Rows */}
          {Array.from({ length: 10 }, (_, ri) => {
            const row = ri + 1
            return (
              <div key={row} style={{ marginBottom: 4 }}>
                <div style={{ fontSize: 10, color: '#334155', marginBottom: 2, paddingLeft: 4 }}>
                  Row {row}
                </div>
                <div style={{ display: 'flex', gap: 2 }}>
                  <div style={{ width: 48, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    {TIERS.map(t => (
                      <div key={t} style={{ fontSize: 9, color: TIER_COLORS[t], textAlign: 'right',
                        paddingRight: 6, lineHeight: '20px' }}>T{t}</div>
                    ))}
                  </div>
                  {Array.from({ length: 6 }, (_, bi) => {
                    const bay = bi + 1
                    return (
                      <div key={bay} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {TIERS.map(tier => {
                          const slot = getSlot(row, bay, tier)
                          const occupied = slot?.occupied
                          const color = TIER_COLORS[tier]
                          return (
                            <div key={tier}
                              onClick={() => slot && setSelected(slot)}
                              title={occupied ? `${slot.container?.containerNumber} — ${slot.container?.weightTonnes}t` : `Available T${tier}`}
                              style={{
                                height: 20, borderRadius: 3, cursor: 'pointer',
                                background: occupied ? '#1e293b' : `${color}22`,
                                border: `1px solid ${occupied ? '#ef4444' : color}`,
                                transition: 'all 0.1s',
                                position: 'relative'
                              }}>
                              {occupied && (
                                <div style={{
                                  position: 'absolute', inset: 0, display: 'flex',
                                  alignItems: 'center', justifyContent: 'center',
                                  fontSize: 7, color: '#ef4444', fontFamily: 'JetBrains Mono',
                                  overflow: 'hidden'
                                }}>
                                  ■
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        {/* Selected Slot Detail */}
        {selected && (
          <div style={{
            width: 260, background: '#111827', border: '1px solid #1e293b',
            borderRadius: 12, padding: 24, flexShrink: 0, alignSelf: 'flex-start'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>Slot Details</div>
              <button onClick={() => setSelected(null)}
                style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', fontSize: 18 }}>×</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {[
                { l: 'Block', v: selected.block },
                { l: 'Row',   v: selected.row },
                { l: 'Bay',   v: selected.bay },
                { l: 'Tier',  v: selected.tier },
              ].map(({ l, v }) => (
                <div key={l} style={{ background: '#0d1526', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#38bdf8', fontFamily: 'JetBrains Mono' }}>{v}</div>
                  <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>

            <div style={{ padding: '12px 0', borderTop: '1px solid #1e293b' }}>
              <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>STATUS</div>
              <div style={{
                display: 'inline-block', padding: '4px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                background: selected.occupied ? '#1c0a0a' : '#052e16',
                color: selected.occupied ? '#ef4444' : '#22c55e',
                border: `1px solid ${selected.occupied ? '#ef4444' : '#22c55e'}`
              }}>
                {selected.occupied ? 'OCCUPIED' : 'AVAILABLE'}
              </div>
            </div>

            {selected.occupied && selected.container && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>CONTAINER</div>
                {[
                  { l: 'Number',   v: selected.container.containerNumber },
                  { l: 'Size',     v: selected.container.size },
                  { l: 'Type',     v: selected.container.type },
                  { l: 'Weight',   v: selected.container.weightTonnes + ' t' },
                  { l: 'Damage',   v: selected.container.damageStatus },
                ].map(({ l, v }) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0',
                    borderBottom: '1px solid #0d1526', fontSize: 13 }}>
                    <span style={{ color: '#475569' }}>{l}</span>
                    <span style={{ color: '#e2e8f0', fontFamily: 'JetBrains Mono', fontSize: 12 }}>{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
