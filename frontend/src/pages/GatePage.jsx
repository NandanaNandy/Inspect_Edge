import { useState } from 'react'
import { gateAPI } from '../api'

const ImageBox = ({ label, name, file, onChange }) => (
  <div style={{ flex: 1, minWidth: 140 }}>
    <label style={{ fontSize: 12, color: '#64748b', display: 'block', marginBottom: 8 }}>{label}</label>
    <label style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      height: 120, border: `2px dashed ${file ? '#22c55e' : '#334155'}`,
      borderRadius: 10, cursor: 'pointer', background: file ? '#052e16' : '#0d1526',
      transition: 'all 0.2s', fontSize: 13, color: file ? '#22c55e' : '#475569'
    }}>
      {file ? (
        <>
          <div style={{ fontSize: 24 }}>✅</div>
          <div style={{ marginTop: 6, fontSize: 11, textAlign: 'center', padding: '0 8px',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
            {file.name}
          </div>
        </>
      ) : (
        <>
          <div style={{ fontSize: 24 }}>📷</div>
          <div style={{ marginTop: 6 }}>Click to upload</div>
        </>
      )}
      <input type="file" accept="image/*" name={name} hidden onChange={e => onChange(e.target.files[0])} />
    </label>
  </div>
)

const Field = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: 12, color: '#64748b', marginBottom: 6 }}>{label}</label>
    {children}
  </div>
)

const inputStyle = {
  width: '100%', padding: '10px 14px', borderRadius: 8,
  border: '1px solid #334155', background: '#0d1526',
  color: '#e2e8f0', fontSize: 14, outline: 'none'
}

const selectStyle = { ...inputStyle }

export default function GatePage() {
  const [form, setForm] = useState({
    containerNumber: '', size: '20ft', type: 'IMPORT',
    weightTonnes: '', stackingWeightLimit: '192',
    expectedExitTime: ''
  })
  const [images, setImages] = useState({ front: null, back: null, left: null, right: null })
  const [loading, setLoading] = useState(false)
  const [result,  setResult]  = useState(null)
  const [error,   setError]   = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setImg = (k, v) => setImages(i => ({ ...i, [k]: v }))

  const submit = async () => {
    setError(null); setResult(null)
    if (!form.containerNumber || !form.weightTonnes || !form.expectedExitTime)
      return setError('Please fill in all required fields.')
    if (!images.front || !images.back || !images.left || !images.right)
      return setError('Please upload all 4 container images.')

    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    fd.append('frontImage', images.front)
    fd.append('backImage',  images.back)
    fd.append('leftImage',  images.left)
    fd.append('rightImage', images.right)

    setLoading(true)
    try {
      const res = await gateAPI.checkIn(fd)
      setResult(res.data)
    } catch (e) {
      setError(e.response?.data?.error || e.message)
    } finally { setLoading(false) }
  }

  const reset = () => {
    setForm({ containerNumber: '', size: '20ft', type: 'IMPORT',
              weightTonnes: '', stackingWeightLimit: '192', expectedExitTime: '' })
    setImages({ front: null, back: null, left: null, right: null })
    setResult(null); setError(null)
  }

  return (
    <div style={{ padding: 40, maxWidth: 900 }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 6 }}>🚧 Gate Check-In</h1>
      <p style={{ color: '#475569', marginBottom: 36 }}>
        Register incoming container, run AI damage detection, allocate yard position
      </p>

      {!result ? (
        <>
          {/* Container Details */}
          <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 28, marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: '#94a3b8' }}>Container Details</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Field label="Container Number *">
                <input style={inputStyle} placeholder="e.g. MSCU1234567"
                  value={form.containerNumber} onChange={e => set('containerNumber', e.target.value.toUpperCase())} />
              </Field>
              <Field label="Size *">
                <select style={selectStyle} value={form.size} onChange={e => set('size', e.target.value)}>
                  <option value="20ft">20 ft</option>
                  <option value="40ft">40 ft</option>
                </select>
              </Field>
              <Field label="Type *">
                <select style={selectStyle} value={form.type} onChange={e => set('type', e.target.value)}>
                  <option value="IMPORT">IMPORT</option>
                  <option value="EXPORT">EXPORT</option>
                </select>
              </Field>
              <Field label="Weight (tonnes) *">
                <input style={inputStyle} type="number" min="1" max="30" placeholder="e.g. 18"
                  value={form.weightTonnes} onChange={e => set('weightTonnes', e.target.value)} />
              </Field>
              <Field label="Stacking Weight Limit (tonnes)">
                <input style={inputStyle} type="number" placeholder="Default: 192"
                  value={form.stackingWeightLimit} onChange={e => set('stackingWeightLimit', e.target.value)} />
              </Field>
              <Field label="Expected Exit Time *">
                <input style={inputStyle} type="datetime-local"
                  value={form.expectedExitTime} onChange={e => set('expectedExitTime', e.target.value)} />
              </Field>
            </div>
          </div>

          {/* Image Upload */}
          <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 28, marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8, color: '#94a3b8' }}>Container Images (All 4 sides required)</h2>
            <p style={{ fontSize: 13, color: '#475569', marginBottom: 20 }}>
              Upload photos of all 4 sides — YOLOv8 AI will analyze for damage automatically
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <ImageBox label="🔴 FRONT"  file={images.front} onChange={v => setImg('front', v)} />
              <ImageBox label="🔵 BACK"   file={images.back}  onChange={v => setImg('back', v)} />
              <ImageBox label="🟡 LEFT"   file={images.left}  onChange={v => setImg('left', v)} />
              <ImageBox label="🟢 RIGHT"  file={images.right} onChange={v => setImg('right', v)} />
            </div>
          </div>

          {error && (
            <div style={{ background: '#1c0a0a', border: '1px solid #ef4444', borderRadius: 8, padding: 16, marginBottom: 16, color: '#ef4444', fontSize: 14 }}>
              ❌ {error}
            </div>
          )}

          <button onClick={submit} disabled={loading} style={{
            width: '100%', padding: '14px', borderRadius: 10, border: 'none',
            background: loading ? '#1e293b' : '#0ea5e9', color: '#fff',
            fontSize: 16, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s'
          }}>
            {loading ? '⏳ Processing — Running AI Damage Detection...' : '▶ Submit Gate Check-In'}
          </button>
        </>
      ) : (
        /* Result Screen */
        <div>
          {/* Gate Result Banner */}
          <div style={{
            background: result.gateResult === 'CLEARED' ? '#052e16' : '#1c0a0a',
            border: `2px solid ${result.gateResult === 'CLEARED' ? '#22c55e' : '#ef4444'}`,
            borderRadius: 12, padding: 28, marginBottom: 20, textAlign: 'center'
          }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>
              {result.gateResult === 'CLEARED' ? '✅' : '🚫'}
            </div>
            <div style={{ fontSize: 24, fontWeight: 700,
              color: result.gateResult === 'CLEARED' ? '#22c55e' : '#ef4444' }}>
              {result.gateResult === 'CLEARED' ? 'GATE CLEARED' : 'HELD FOR INSPECTION'}
            </div>
            <div style={{ color: '#94a3b8', marginTop: 8, fontFamily: 'JetBrains Mono' }}>
              {result.containerNumber}
            </div>
          </div>

          {/* Details Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            {/* Damage Status */}
            <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>AI DAMAGE REPORT</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 8,
                color: result.damageStatus === 'UNDAMAGED' ? '#22c55e' :
                       result.damageStatus === 'MINOR_DAMAGE' ? '#f59e0b' : '#ef4444' }}>
                {result.damageStatus?.replace('_', ' ')}
              </div>
              <div style={{ fontSize: 13, color: '#64748b' }}>{result.damageNotes}</div>
            </div>

            {/* Yard Allocation */}
            <div style={{ background: '#111827', border: '1px solid #1e293b', borderRadius: 12, padding: 24 }}>
              <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>YARD ALLOCATION</div>
              {result.allocatedSlot && result.allocatedSlot !== 'NOT_ALLOCATED' ? (
                <>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    {[
                      { label: 'Block', value: result.allocatedSlot.block },
                      { label: 'Row',   value: result.allocatedSlot.row },
                      { label: 'Bay',   value: result.allocatedSlot.bay },
                      { label: 'Tier',  value: result.allocatedSlot.tier },
                    ].map(item => (
                      <div key={item.label} style={{
                        background: '#0d1526', borderRadius: 8, padding: '12px 16px', textAlign: 'center', flex: 1
                      }}>
                        <div style={{ fontSize: 22, fontWeight: 700, color: '#38bdf8',
                          fontFamily: 'JetBrains Mono' }}>{item.value}</div>
                        <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ color: '#ef4444' }}>Not allocated — held for inspection</div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={reset} style={{
              flex: 1, padding: '12px', borderRadius: 10, border: '1px solid #334155',
              background: 'transparent', color: '#94a3b8', fontSize: 15, cursor: 'pointer'
            }}>← Process Another Container</button>
          </div>
        </div>
      )}
    </div>
  )
}
