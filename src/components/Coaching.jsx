import { useState } from 'react'
import { Plus, X, ChevronDown, ChevronUp, GraduationCap, FileText, Phone } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const THIS_MONTH = new Date().toISOString().slice(0, 7)

function monthLabel(m) {
  const [y, mo] = m.split('-')
  return new Date(Number(y), Number(mo) - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

function Counter({ label, value, onChange }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs text-muted text-center">{label}</span>
      <div className="flex items-center gap-3">
        <button onClick={() => onChange(Math.max(0, value - 1))}
          className="w-8 h-8 rounded-lg bg-panel hover:bg-border text-white text-lg font-light transition-all flex items-center justify-center">−</button>
        <span className="text-3xl font-bold text-white w-10 text-center">{value}</span>
        <button onClick={() => onChange(value + 1)}
          className="w-8 h-8 rounded-lg bg-panel hover:bg-border text-white text-lg font-light transition-all flex items-center justify-center">+</button>
      </div>
    </div>
  )
}

function SectionHeader({ icon: Icon, title, sub }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
        <Icon size={15} className="text-accent" />
      </div>
      <div>
        <h2 className="text-white font-semibold text-sm">{title}</h2>
        {sub && <p className="text-muted text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

export default function Coaching() {
  const [students, setStudents] = useLS('coaching_students', [])
  const [offers, setOffers] = useLS('coaching_offers', [
    { id: 1, name: 'Partner Creativo', price: 997, active: true }
  ])

  const [expanded, setExpanded] = useState(null)
  const [showStudentForm, setShowStudentForm] = useState(false)
  const [newStudent, setNewStudent] = useState({ name: '', offer: '', status: 'active', totalPrice: '', amountPaid: '' })

  const [showOfferForm, setShowOfferForm] = useState(false)
  const [newOffer, setNewOffer] = useState({ name: '', price: '' })

  const [newSession, setNewSession] = useState({ studentId: null, date: new Date().toISOString().split('T')[0], notes: '' })

  const [callsData, setCallsData] = useLS('coaching_calls', {})
  const thisMonthCalls = callsData[THIS_MONTH] || { calls: 0, closed: 0 }
  const updateCalls = (field, val) =>
    setCallsData({ ...callsData, [THIS_MONTH]: { ...thisMonthCalls, [field]: val } })
  const conversionRate = thisMonthCalls.calls > 0
    ? Math.round((thisMonthCalls.closed / thisMonthCalls.calls) * 100)
    : 0

  const totalAgreed = students.reduce((s, st) => s + Number(st.totalPrice || 0), 0)
  const totalCobrado = students.reduce((s, st) => s + Number(st.amountPaid || 0), 0)
  const activeStudents = students.filter(s => s.status === 'active').length

  const addStudent = () => {
    if (!newStudent.name.trim()) return
    setStudents([...students, { ...newStudent, id: Date.now(), sessions: [] }])
    setNewStudent({ name: '', offer: '', status: 'active', totalPrice: '', amountPaid: '' })
    setShowStudentForm(false)
  }
  const removeStudent = (id) => setStudents(students.filter(s => s.id !== id))
  const updateStudent = (id, field, val) => setStudents(students.map(s => s.id === id ? { ...s, [field]: val } : s))

  const addSession = (studentId) => {
    if (!newSession.notes.trim()) return
    setStudents(students.map(s => {
      if (s.id !== studentId) return s
      return { ...s, sessions: [{ id: Date.now(), date: newSession.date, notes: newSession.notes }, ...(s.sessions || [])] }
    }))
    setNewSession({ studentId: null, date: new Date().toISOString().split('T')[0], notes: '' })
  }

  const addOffer = () => {
    if (!newOffer.name.trim()) return
    setOffers([...offers, { ...newOffer, id: Date.now(), active: true }])
    setNewOffer({ name: '', price: '' })
    setShowOfferForm(false)
  }
  const toggleOffer = (id) => setOffers(offers.map(o => o.id === id ? { ...o, active: !o.active } : o))
  const removeOffer = (id) => setOffers(offers.filter(o => o.id !== id))

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Coaching</h1>
        <p className="text-muted text-sm mt-1">
          {activeStudents} activos · ${totalAgreed.toLocaleString()} acordado · ${totalCobrado.toLocaleString()} cobrado
        </p>
      </div>

      {/* ── LLAMADAS Y CIERRES ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={Phone} title="Llamadas y Cierres"
          sub={`${monthLabel(THIS_MONTH)} · Conversión: ${conversionRate}%`} />

        <div className="flex items-center justify-around gap-4 mb-5">
          <Counter label="Llamadas realizadas" value={thisMonthCalls.calls}
            onChange={v => updateCalls('calls', v)} />
          <div className="w-px h-16 bg-border" />
          <Counter label="Cierres / Ganados" value={thisMonthCalls.closed}
            onChange={v => updateCalls('closed', v)} />
        </div>

        {thisMonthCalls.calls > 0 && (
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted">Tasa de conversión</span>
              <span className={conversionRate >= 30 ? 'text-accent' : 'text-yellow-400'}>{conversionRate}%</span>
            </div>
            <div className="w-full bg-panel rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all ${conversionRate >= 30 ? 'bg-accent' : 'bg-yellow-400'}`}
                style={{ width: `${Math.min(conversionRate, 100)}%` }}
              />
            </div>
            <p className="text-muted text-xs mt-2">
              {thisMonthCalls.closed} cerrados de {thisMonthCalls.calls} llamadas
            </p>
          </div>
        )}
      </div>

      {/* ── STUDENTS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={GraduationCap} title="Alumnos" sub={`${activeStudents} activos`} />
          <button onClick={() => setShowStudentForm(!showStudentForm)}
            className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 flex-shrink-0">
            <Plus size={14} /> Agregar
          </button>
        </div>

        {showStudentForm && (
          <div className="bg-panel rounded-xl p-4 border border-border mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})}
                placeholder="Nombre del alumno"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <select value={newStudent.offer} onChange={e => setNewStudent({...newStudent, offer: e.target.value})}
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                <option value="">Sin oferta</option>
                {offers.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted block mb-1">Precio total ($)</label>
                <input type="number" value={newStudent.totalPrice}
                  onChange={e => setNewStudent({...newStudent, totalPrice: e.target.value})}
                  placeholder="0"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Ya cobrado ($)</label>
                <input type="number" value={newStudent.amountPaid}
                  onChange={e => setNewStudent({...newStudent, amountPaid: e.target.value})}
                  placeholder="0"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowStudentForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
              <button onClick={addStudent} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {students.map(s => {
            const total = Number(s.totalPrice || 0)
            const paid = Number(s.amountPaid || 0)
            const remaining = total - paid
            const sessions = s.sessions || []

            return (
              <div key={s.id} className="bg-panel rounded-xl border border-border/50 overflow-hidden">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-white">{s.name}</span>
                      {s.offer && <span className="text-[10px] text-muted bg-surface px-2 py-0.5 rounded">{s.offer}</span>}
                      <span className={`text-[10px] px-2 py-0.5 rounded ${s.status === 'active' ? 'bg-accent/10 text-accent' : 'bg-panel text-muted'}`}>
                        {s.status === 'active' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {total > 0 && <span className="text-muted">${total.toLocaleString()} total</span>}
                      {paid > 0 && <span className="text-accent">✓ ${paid.toLocaleString()} cobrado</span>}
                      {remaining > 0 && <span className="text-yellow-400">→ ${remaining.toLocaleString()} restante</span>}
                    </div>
                  </div>
                  <button onClick={() => setExpanded(expanded === s.id ? null : s.id)} className="text-muted hover:text-white transition-colors">
                    {expanded === s.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <button onClick={() => removeStudent(s.id)} className="text-muted hover:text-red-400 transition-colors">
                    <X size={14} />
                  </button>
                </div>

                {expanded === s.id && (
                  <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-muted block mb-1">Precio total ($)</label>
                        <input type="number" value={s.totalPrice || ''}
                          onChange={e => updateStudent(s.id, 'totalPrice', e.target.value)}
                          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                      </div>
                      <div>
                        <label className="text-xs text-muted block mb-1">Ya cobrado ($)</label>
                        <input type="number" value={s.amountPaid || ''}
                          onChange={e => updateStudent(s.id, 'amountPaid', e.target.value)}
                          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-muted block mb-1">Estado</label>
                      <select value={s.status} onChange={e => updateStudent(s.id, 'status', e.target.value)}
                        className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                        <option value="active">Activo</option>
                        <option value="inactive">Inactivo</option>
                        <option value="completed">Completado</option>
                      </select>
                    </div>
                    {total > 0 && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted">Cobrado</span>
                          <span className="text-accent">{Math.min(Math.round((paid / total) * 100), 100)}%</span>
                        </div>
                        <div className="w-full bg-surface rounded-full h-1.5">
                          <div className="bg-accent h-1.5 rounded-full transition-all"
                            style={{ width: `${Math.min((paid / total) * 100, 100)}%` }} />
                        </div>
                      </div>
                    )}

                    {/* Sessions */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-muted uppercase tracking-wider">Sesiones ({sessions.length})</p>
                        <button onClick={() => setNewSession({ ...newSession, studentId: newSession.studentId === s.id ? null : s.id })}
                          className="text-accent text-xs hover:text-accent/80 flex items-center gap-1">
                          <Plus size={12} /> Registrar
                        </button>
                      </div>

                      {newSession.studentId === s.id && (
                        <div className="bg-surface rounded-lg p-3 border border-border mb-2 space-y-2">
                          <input type="date" value={newSession.date}
                            onChange={e => setNewSession({...newSession, date: e.target.value})}
                            className="w-full bg-panel border border-border rounded px-3 py-2 text-sm text-white outline-none" />
                          <textarea value={newSession.notes}
                            onChange={e => setNewSession({...newSession, notes: e.target.value})}
                            placeholder="Notas de la sesión..."
                            rows={2}
                            className="w-full bg-panel border border-border rounded px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50" />
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => setNewSession({...newSession, studentId: null})} className="px-3 py-1 text-xs text-muted hover:text-white">Cancelar</button>
                            <button onClick={() => addSession(s.id)} className="bg-accent text-white px-3 py-1 rounded text-xs">Guardar</button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5 max-h-40 overflow-y-auto">
                        {sessions.map(sess => (
                          <div key={sess.id} className="flex gap-3 p-2.5 bg-surface rounded-lg border border-border/30">
                            <FileText size={13} className="text-muted flex-shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs text-muted mb-0.5">
                                {new Date(sess.date + 'T12:00:00').toLocaleDateString('es-AR', { day:'numeric', month:'short', year:'numeric' })}
                              </p>
                              <p className="text-xs text-gray-300 whitespace-pre-wrap">{sess.notes}</p>
                            </div>
                          </div>
                        ))}
                        {sessions.length === 0 && <p className="text-xs text-muted py-1">Sin sesiones registradas.</p>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          {students.length === 0 && <p className="text-muted text-sm text-center py-4">Sin alumnos aún.</p>}
        </div>
      </div>

      {/* ── OFFERS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={GraduationCap} title="Ofertas" sub={`${offers.filter(o => o.active).length} activas`} />
          <button onClick={() => setShowOfferForm(!showOfferForm)}
            className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 flex-shrink-0">
            <Plus size={14} /> Nueva
          </button>
        </div>

        {showOfferForm && (
          <div className="bg-panel rounded-xl p-4 border border-border mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={newOffer.name} onChange={e => setNewOffer({...newOffer, name: e.target.value})}
                placeholder="Nombre de la oferta"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <input type="number" value={newOffer.price} onChange={e => setNewOffer({...newOffer, price: e.target.value})}
                placeholder="Precio ($)"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowOfferForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
              <button onClick={addOffer} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {offers.map(o => (
            <div key={o.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${o.active ? 'bg-panel border-border/50' : 'border-border/20 opacity-50'}`}>
              <div className="flex-1">
                <span className="text-sm text-white">{o.name}</span>
                {o.price && <span className="text-xs text-muted ml-2">${Number(o.price).toLocaleString()}</span>}
              </div>
              <button onClick={() => toggleOffer(o.id)}
                className={`text-xs px-2 py-1 rounded transition-all ${o.active ? 'text-accent bg-accent/10' : 'text-muted bg-panel'}`}>
                {o.active ? 'Activa' : 'Inactiva'}
              </button>
              <button onClick={() => removeOffer(o.id)} className="text-muted hover:text-red-400 transition-colors">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
