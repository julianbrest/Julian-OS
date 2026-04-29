import { useState } from 'react'
import { Plus, X, ChevronDown, ChevronUp, GraduationCap, FileText, Phone, ChevronLeft, ChevronRight, Tag } from 'lucide-react'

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

function navigateMonth(current, dir) {
  let [y, m] = current.split('-').map(Number)
  m += dir
  if (m > 12) { m -= 12; y++ }
  if (m < 1)  { m += 12; y-- }
  return `${y}-${String(m).padStart(2, '0')}`
}

const CALL_STATUS_CONFIG = {
  agendada:       { color: '#636363', bg: '#1a1a1a' },
  no_se_presento: { color: '#f87171', bg: 'rgba(248,113,113,0.08)' },
  cancelo:        { color: '#fbbf24', bg: 'rgba(251,191,36,0.08)' },
  se_presento:    { color: '#60a5fa', bg: 'rgba(96,165,250,0.08)' },
  cerro:          { color: '#f97316', bg: 'rgba(249,115,22,0.08)' },
}

function LlamadasTab() {
  const [viewMonth, setViewMonth] = useState(THIS_MONTH)
  const [callLog, setCallLog] = useLS('coaching_call_log', {})
  const [newCallIG, setNewCallIG] = useState('')

  const monthLog = callLog[viewMonth] || []

  const addCall = () => {
    const ig = newCallIG.trim().replace(/^@/, '')
    if (!ig) return
    setCallLog({ ...callLog, [viewMonth]: [{ id: Date.now(), instagram: ig, status: 'agendada' }, ...monthLog] })
    setNewCallIG('')
  }
  const updateCallStatus = (id, status) =>
    setCallLog({ ...callLog, [viewMonth]: monthLog.map(c => c.id === id ? { ...c, status } : c) })
  const removeCall = (id) =>
    setCallLog({ ...callLog, [viewMonth]: monthLog.filter(c => c.id !== id) })

  const stats = {
    agendadas:      monthLog.length,
    se_presentaron: monthLog.filter(c => c.status === 'se_presento' || c.status === 'cerro').length,
    no_presentaron: monthLog.filter(c => c.status === 'no_se_presento').length,
    cancelaron:     monthLog.filter(c => c.status === 'cancelo').length,
    cierres:        monthLog.filter(c => c.status === 'cerro').length,
  }
  const showRate  = stats.agendadas > 0      ? Math.round((stats.se_presentaron / stats.agendadas) * 100)      : 0
  const closeRate = stats.se_presentaron > 0 ? Math.round((stats.cierres / stats.se_presentaron) * 100) : 0

  return (
    <div className="space-y-4">
      {/* Month navigator */}
      <div className="flex items-center justify-between bg-panel rounded-xl px-4 py-3 border border-border/50">
        <button onClick={() => setViewMonth(navigateMonth(viewMonth, -1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-border text-muted hover:text-white transition-all">
          <ChevronLeft size={16} />
        </button>
        <div className="text-center">
          <p className="text-sm font-medium text-white capitalize">{monthLabel(viewMonth)}</p>
          {viewMonth !== THIS_MONTH && (
            <button onClick={() => setViewMonth(THIS_MONTH)} className="text-xs text-accent hover:text-accent/70 mt-0.5">
              Volver a este mes
            </button>
          )}
        </div>
        <button onClick={() => setViewMonth(navigateMonth(viewMonth, 1))}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-border text-muted hover:text-white transition-all">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Add call */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm select-none">@</span>
          <input
            value={newCallIG}
            onChange={e => setNewCallIG(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addCall()}
            placeholder="instagram de la persona"
            className="w-full bg-panel border border-border rounded-lg pl-7 pr-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50"
          />
        </div>
        <button onClick={addCall}
          className="bg-accent/10 hover:bg-accent/20 text-accent px-4 py-2 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 flex-shrink-0">
          <Plus size={14} /> Agregar
        </button>
      </div>

      {/* Call list */}
      {monthLog.length > 0 ? (
        <div className="space-y-2">
          {monthLog.map(call => {
            const cfg = CALL_STATUS_CONFIG[call.status]
            return (
              <div key={call.id}
                className="flex items-center gap-3 bg-panel rounded-xl px-4 py-3 border border-border/40">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">@{call.instagram}</p>
                </div>
                <select
                  value={call.status}
                  onChange={e => updateCallStatus(call.id, e.target.value)}
                  className="text-xs rounded-lg px-2.5 py-1.5 border outline-none cursor-pointer font-medium"
                  style={{ background: cfg.bg, color: cfg.color, borderColor: cfg.color + '33', fontFamily: 'inherit' }}
                >
                  <option value="agendada">Agendada</option>
                  <option value="no_se_presento">No se presentó</option>
                  <option value="cancelo">Canceló</option>
                  <option value="se_presento">Se presentó</option>
                  <option value="cerro">Cerró ✓</option>
                </select>
                <button onClick={() => removeCall(call.id)} className="text-muted hover:text-red-400 transition-colors flex-shrink-0">
                  <X size={13} />
                </button>
              </div>
            )
          })}
        </div>
      ) : (
        <p className="text-muted text-xs text-center py-6">Sin llamadas registradas este mes.</p>
      )}

      {/* Monthly summary */}
      {monthLog.length > 0 && (
        <div className="bg-panel rounded-xl p-4 border border-border/50 space-y-3">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">Resumen del mes</p>
          <div className="grid grid-cols-5 gap-2 text-center">
            {[
              { label: 'Agendadas',      value: stats.agendadas,      color: '#636363' },
              { label: 'Se presentaron', value: stats.se_presentaron, color: '#60a5fa' },
              { label: 'No asistieron',  value: stats.no_presentaron, color: '#f87171' },
              { label: 'Cancelaron',     value: stats.cancelaron,     color: '#fbbf24' },
              { label: 'Cierres',        value: stats.cierres,        color: '#f97316' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-surface rounded-xl py-3 px-1">
                <p className="text-lg font-bold" style={{ color }}>{value}</p>
                <p className="text-[10px] text-muted leading-tight mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">Tasa de presentación</span>
                <span className="text-blue-400">{showRate}%</span>
              </div>
              <div className="w-full bg-surface rounded-full h-1.5">
                <div className="h-1.5 rounded-full bg-blue-400 transition-all" style={{ width: `${Math.min(showRate, 100)}%` }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">Tasa de cierre</span>
                <span className={closeRate >= 30 ? 'text-accent' : 'text-yellow-400'}>{closeRate}%</span>
              </div>
              <div className="w-full bg-surface rounded-full h-1.5">
                <div className={`h-1.5 rounded-full transition-all ${closeRate >= 30 ? 'bg-accent' : 'bg-yellow-400'}`}
                  style={{ width: `${Math.min(closeRate, 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function AlumnosTab({ students, setStudents, offers }) {
  const [expanded, setExpanded]       = useState(null)
  const [showForm, setShowForm]       = useState(false)
  const [newStudent, setNewStudent]   = useState({ name: '', offer: '', status: 'active', totalPrice: '', amountPaid: '' })
  const [newSession, setNewSession]   = useState({ studentId: null, date: new Date().toISOString().split('T')[0], notes: '' })
  const [studentTab, setStudentTab]   = useState('activos')

  const activeStudents    = students.filter(s => s.status === 'active').length
  const completedStudents = students.filter(s => s.status === 'completed').length
  const filteredStudents  = students.filter(s => studentTab === 'activos' ? s.status === 'active' : s.status === 'completed')

  const addStudent = () => {
    if (!newStudent.name.trim()) return
    setStudents([...students, { ...newStudent, id: Date.now(), sessions: [] }])
    setNewStudent({ name: '', offer: '', status: 'active', totalPrice: '', amountPaid: '' })
    setShowForm(false)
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">{activeStudents} activos · {completedStudents} completados</p>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5">
          <Plus size={14} /> Agregar
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-panel rounded-xl p-1 border border-border/50">
        {[['activos', `Activos (${activeStudents})`], ['completados', `Completados (${completedStudents})`]].map(([key, label]) => (
          <button key={key} onClick={() => setStudentTab(key)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
              studentTab === key ? 'bg-accent/10 text-accent' : 'text-muted hover:text-white'
            }`}>
            {label}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="bg-panel rounded-xl p-4 border border-border space-y-3">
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
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
            <button onClick={addStudent} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredStudents.map(s => {
          const total     = Number(s.totalPrice || 0)
          const paid      = Number(s.amountPaid || 0)
          const remaining = total - paid
          const sessions  = s.sessions || []

          return (
            <div key={s.id} className="bg-panel rounded-xl border border-border/40 overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                    <span className="text-sm font-medium text-white">{s.name}</span>
                    {s.offer && <span className="text-[10px] text-muted bg-surface px-2 py-0.5 rounded">{s.offer}</span>}
                    <span className={`text-[10px] px-2 py-0.5 rounded ${s.status === 'active' ? 'bg-accent/10 text-accent' : s.status === 'completed' ? 'bg-blue-500/10 text-blue-400' : 'bg-surface text-muted'}`}>
                      {s.status === 'active' ? 'Activo' : s.status === 'completed' ? 'Completado' : 'Inactivo'}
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
                      <option value="completed">Completado</option>
                      <option value="inactive">Inactivo</option>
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
        {filteredStudents.length === 0 && (
          <p className="text-muted text-sm text-center py-6">
            {studentTab === 'activos' ? 'Sin alumnos activos.' : 'Sin alumnos completados.'}
          </p>
        )}
      </div>
    </div>
  )
}

function OfertasTab({ offers, setOffers }) {
  const [showForm, setShowForm] = useState(false)
  const [newOffer, setNewOffer] = useState({ name: '', price: '' })

  const addOffer = () => {
    if (!newOffer.name.trim()) return
    setOffers([...offers, { ...newOffer, id: Date.now(), active: true }])
    setNewOffer({ name: '', price: '' })
    setShowForm(false)
  }
  const toggleOffer = (id) => setOffers(offers.map(o => o.id === id ? { ...o, active: !o.active } : o))
  const removeOffer = (id) => setOffers(offers.filter(o => o.id !== id))

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setShowForm(!showForm)}
          className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5">
          <Plus size={14} /> Nueva oferta
        </button>
      </div>

      {showForm && (
        <div className="bg-panel rounded-xl p-4 border border-border space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input value={newOffer.name} onChange={e => setNewOffer({...newOffer, name: e.target.value})}
              placeholder="Nombre de la oferta"
              className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
            <input type="number" value={newOffer.price} onChange={e => setNewOffer({...newOffer, price: e.target.value})}
              placeholder="Precio ($)"
              className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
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
        {offers.length === 0 && <p className="text-muted text-sm text-center py-6">Sin ofertas.</p>}
      </div>
    </div>
  )
}

const COACHING_TABS = [
  { id: 'llamadas', label: 'Llamadas', icon: Phone },
  { id: 'alumnos',  label: 'Alumnos',  icon: GraduationCap },
  { id: 'ofertas',  label: 'Ofertas',  icon: Tag },
]

export default function Coaching() {
  const [tab, setTab] = useState('llamadas')
  const [students, setStudents] = useLS('coaching_students', [])
  const [offers, setOffers] = useLS('coaching_offers', [
    { id: 1, name: 'Partner Creativo', price: 997, active: true }
  ])

  const activeStudents = students.filter(s => s.status === 'active').length
  const totalCobrado   = students.reduce((s, st) => s + Number(st.amountPaid || 0), 0)

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Coaching</h1>
        <p className="text-muted text-sm mt-1">
          {activeStudents} alumnos activos · ${totalCobrado.toLocaleString()} cobrado
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-1 bg-panel rounded-xl p-1 border border-border/50 mb-6">
        {COACHING_TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
              tab === id ? 'bg-accent/10 text-accent' : 'text-muted hover:text-white'
            }`}>
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {tab === 'llamadas' && <LlamadasTab />}
      {tab === 'alumnos'  && <AlumnosTab students={students} setStudents={setStudents} offers={offers} />}
      {tab === 'ofertas'  && <OfertasTab offers={offers} setOffers={setOffers} />}
    </div>
  )
}
