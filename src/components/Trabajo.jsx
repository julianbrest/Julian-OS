import { useState } from 'react'
import { Plus, X, ChevronDown, ChevronUp, Users, Circle, CheckCircle2, UserSearch } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TASK_STATUS = {
  pending:     { label: 'Pendiente',  color: 'text-muted',      bg: 'bg-panel' },
  in_progress: { label: 'En curso',   color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  done:        { label: 'Listo',      color: 'text-accent',     bg: 'bg-accent/10' },
}

export const TRABAJO_SOURCES = [
  { id: 'edge',     label: 'EDGE' },
  { id: 'raw',      label: 'RAW' },
  { id: 'mattgray', label: 'Matt Gray' },
  { id: 'other',    label: 'Otro' },
]

const PROSPECT_CATEGORIES = ['Coaching', 'Edición', 'Diseño', 'Contenido', 'Consultoría', 'Otro']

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

export default function Trabajo() {
  const [clients, setClients] = useLS('trabajo_clients_v2', [])
  const [expanded, setExpanded] = useState(null)
  const [showClientForm, setShowClientForm] = useState(false)
  const [newClient, setNewClient] = useState({ name: '', source: 'edge', contractValue: '', amountPaid: '' })

  const [showTaskForm, setShowTaskForm] = useState(null)
  const [newTask, setNewTask] = useState({ title: '', status: 'pending', dueDate: '' })

  // Prospectos
  const [prospectos, setProspectos] = useLS('trabajo_prospectos', [])
  const [showProspectForm, setShowProspectForm] = useState(false)
  const [newProspect, setNewProspect] = useState({ name: '', category: 'Coaching', prospected: false, notes: '' })
  const [expandedProspect, setExpandedProspect] = useState(null)

  const totalContract = clients.reduce((s, c) => s + Number(c.contractValue || 0), 0)
  const totalPaid = clients.reduce((s, c) => s + Number(c.amountPaid || 0), 0)

  const addClient = () => {
    if (!newClient.name.trim()) return
    setClients([...clients, { ...newClient, id: Date.now(), tasks: [] }])
    setNewClient({ name: '', source: 'edge', contractValue: '', amountPaid: '' })
    setShowClientForm(false)
  }
  const removeClient = (id) => setClients(clients.filter(c => c.id !== id))
  const updateClient = (id, field, val) => setClients(clients.map(c => c.id === id ? { ...c, [field]: val } : c))

  const addTask = (clientId) => {
    if (!newTask.title.trim()) return
    setClients(clients.map(c => {
      if (c.id !== clientId) return c
      return { ...c, tasks: [...(c.tasks || []), { id: Date.now(), ...newTask }] }
    }))
    setNewTask({ title: '', status: 'pending', dueDate: '' })
    setShowTaskForm(null)
  }
  const updateTaskStatus = (clientId, taskId, status) =>
    setClients(clients.map(c => c.id !== clientId ? c : { ...c, tasks: c.tasks.map(t => t.id === taskId ? { ...t, status } : t) }))
  const removeTask = (clientId, taskId) =>
    setClients(clients.map(c => c.id !== clientId ? c : { ...c, tasks: c.tasks.filter(t => t.id !== taskId) }))

  // Prospect handlers
  const addProspect = () => {
    if (!newProspect.name.trim()) return
    setProspectos([...prospectos, { ...newProspect, id: Date.now() }])
    setNewProspect({ name: '', category: 'Coaching', prospected: false, notes: '' })
    setShowProspectForm(false)
  }
  const removeProspect = (id) => setProspectos(prospectos.filter(p => p.id !== id))
  const toggleProspected = (id) => setProspectos(prospectos.map(p => p.id === id ? { ...p, prospected: !p.prospected } : p))
  const updateProspect = (id, field, val) => setProspectos(prospectos.map(p => p.id === id ? { ...p, [field]: val } : p))

  const prospectedCount = prospectos.filter(p => p.prospected).length

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Trabajo</h1>
        <p className="text-muted text-sm mt-1">
          {clients.length} clientes · ${totalContract.toLocaleString()} acordado · ${totalPaid.toLocaleString()} cobrado
        </p>
      </div>

      {/* ── CLIENTES ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={Users} title="Clientes" sub={`${clients.length} activos`} />
          <button onClick={() => setShowClientForm(!showClientForm)}
            className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 flex-shrink-0">
            <Plus size={14} /> Agregar
          </button>
        </div>

        {showClientForm && (
          <div className="bg-panel rounded-xl p-4 border border-border mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={newClient.name} onChange={e => setNewClient({...newClient, name: e.target.value})}
                placeholder="Nombre del cliente"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <select value={newClient.source} onChange={e => setNewClient({...newClient, source: e.target.value})}
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                {TRABAJO_SOURCES.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted block mb-1">Valor total acordado ($)</label>
                <input type="number" value={newClient.contractValue}
                  onChange={e => setNewClient({...newClient, contractValue: e.target.value})}
                  placeholder="0"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
              </div>
              <div>
                <label className="text-xs text-muted block mb-1">Ya cobrado ($)</label>
                <input type="number" value={newClient.amountPaid}
                  onChange={e => setNewClient({...newClient, amountPaid: e.target.value})}
                  placeholder="0"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowClientForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
              <button onClick={addClient} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {clients.map(c => {
            const contractVal = Number(c.contractValue || 0)
            const paid = Number(c.amountPaid || 0)
            const remaining = contractVal - paid
            const tasks = c.tasks || []
            const sourceName = TRABAJO_SOURCES.find(s => s.id === c.source)?.label || c.source

            return (
              <div key={c.id} className="bg-panel rounded-xl border border-border/40/40 overflow-hidden">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-medium text-white">{c.name}</span>
                      <span className="text-[10px] text-muted bg-surface px-2 py-0.5 rounded">{sourceName}</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      {contractVal > 0 && <span className="text-muted">${contractVal.toLocaleString()} total</span>}
                      {paid > 0 && <span className="text-accent">✓ ${paid.toLocaleString()} cobrado</span>}
                      {remaining > 0 && <span className="text-yellow-400">→ ${remaining.toLocaleString()} restante</span>}
                    </div>
                  </div>
                  <button onClick={() => setExpanded(expanded === c.id ? null : c.id)} className="text-muted hover:text-white transition-colors">
                    {expanded === c.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                  <button onClick={() => removeClient(c.id)} className="text-muted hover:text-red-400 transition-colors">
                    <X size={14} />
                  </button>
                </div>

                {expanded === c.id && (
                  <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-muted block mb-1">Valor acordado ($)</label>
                        <input type="number" value={c.contractValue || ''}
                          onChange={e => updateClient(c.id, 'contractValue', e.target.value)}
                          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                      </div>
                      <div>
                        <label className="text-xs text-muted block mb-1">Ya cobrado ($)</label>
                        <input type="number" value={c.amountPaid || ''}
                          onChange={e => updateClient(c.id, 'amountPaid', e.target.value)}
                          className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                      </div>
                    </div>
                    {contractVal > 0 && (
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-muted">Cobrado</span>
                          <span className="text-accent">{Math.min(Math.round((paid / contractVal) * 100), 100)}%</span>
                        </div>
                        <div className="w-full bg-surface rounded-full h-1.5">
                          <div className="bg-accent h-1.5 rounded-full transition-all"
                            style={{ width: `${Math.min((paid / contractVal) * 100, 100)}%` }} />
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs text-muted uppercase tracking-wider">Tareas</p>
                        <button onClick={() => setShowTaskForm(showTaskForm === c.id ? null : c.id)}
                          className="text-accent text-xs hover:text-accent/80 flex items-center gap-1">
                          <Plus size={12} /> Agregar
                        </button>
                      </div>

                      {showTaskForm === c.id && (
                        <div className="bg-surface rounded-lg p-3 border border-border mb-2 space-y-2">
                          <input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})}
                            placeholder="Título de la tarea..."
                            className="w-full bg-panel border border-border rounded px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
                          <div className="grid grid-cols-2 gap-2">
                            <select value={newTask.status} onChange={e => setNewTask({...newTask, status: e.target.value})}
                              className="bg-panel border border-border rounded px-2 py-1.5 text-xs text-white outline-none">
                              <option value="pending">Pendiente</option>
                              <option value="in_progress">En curso</option>
                              <option value="done">Listo</option>
                            </select>
                            <input type="date" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                              className="bg-panel border border-border rounded px-2 py-1.5 text-xs text-white outline-none" />
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button onClick={() => setShowTaskForm(null)} className="px-3 py-1 text-xs text-muted hover:text-white">Cancelar</button>
                            <button onClick={() => addTask(c.id)} className="bg-accent text-white px-3 py-1 rounded text-xs">Guardar</button>
                          </div>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        {tasks.map(t => {
                          const st = TASK_STATUS[t.status] || TASK_STATUS.pending
                          return (
                            <div key={t.id} className="flex items-center gap-2.5 p-2.5 bg-surface rounded-lg border border-border/30 group">
                              <button onClick={() => updateTaskStatus(c.id, t.id, t.status === 'done' ? 'pending' : 'done')} className="flex-shrink-0">
                                {t.status === 'done'
                                  ? <CheckCircle2 size={15} className="text-accent" />
                                  : <Circle size={15} className="text-muted hover:text-accent transition-colors" />}
                              </button>
                              <span className={`flex-1 text-sm ${t.status === 'done' ? 'line-through text-muted' : 'text-gray-200'}`}>{t.title}</span>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {t.dueDate && <span className="text-[10px] text-muted">{new Date(t.dueDate + 'T12:00:00').toLocaleDateString('es-AR', {day:'numeric',month:'short'})}</span>}
                                <select value={t.status} onChange={e => updateTaskStatus(c.id, t.id, e.target.value)}
                                  className={`text-[10px] px-1.5 py-0.5 rounded border-0 outline-none cursor-pointer ${st.bg} ${st.color}`}>
                                  <option value="pending">Pendiente</option>
                                  <option value="in_progress">En curso</option>
                                  <option value="done">Listo</option>
                                </select>
                              </div>
                              <button onClick={() => removeTask(c.id, t.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all">
                                <X size={12} />
                              </button>
                            </div>
                          )
                        })}
                        {tasks.length === 0 && <p className="text-xs text-muted py-1">Sin tareas.</p>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          {clients.length === 0 && <p className="text-muted text-sm text-center py-4">Sin clientes aún.</p>}
        </div>
      </div>

      {/* ── PROSPECTOS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={UserSearch} title="Prospectos"
            sub={`${prospectos.length} en lista · ${prospectedCount} prospectados`} />
          <button onClick={() => setShowProspectForm(!showProspectForm)}
            className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all flex items-center gap-1.5 flex-shrink-0">
            <Plus size={14} /> Agregar
          </button>
        </div>

        {showProspectForm && (
          <div className="bg-panel rounded-xl p-4 border border-border mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={newProspect.name} onChange={e => setNewProspect({...newProspect, name: e.target.value})}
                placeholder="Nombre del prospecto"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <select value={newProspect.category} onChange={e => setNewProspect({...newProspect, category: e.target.value})}
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                {PROSPECT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <textarea value={newProspect.notes} onChange={e => setNewProspect({...newProspect, notes: e.target.value})}
              placeholder="Notas (opcional)..."
              rows={2}
              className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50" />
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <div onClick={() => setNewProspect({...newProspect, prospected: !newProspect.prospected})}
                  className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${newProspect.prospected ? 'bg-accent border-accent' : 'border-muted'}`}>
                  {newProspect.prospected && <span className="text-white text-xs font-bold">✓</span>}
                </div>
                <span className="text-xs text-muted">Ya lo prospecté</span>
              </label>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowProspectForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
              <button onClick={addProspect} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {prospectos.map(p => (
            <div key={p.id} className="bg-panel rounded-xl border border-border/40/40 overflow-hidden">
              <div className="flex items-center gap-3 p-3">
                <button onClick={() => toggleProspected(p.id)}
                  className={`w-5 h-5 rounded border-2 flex-shrink-0 flex items-center justify-center transition-all ${p.prospected ? 'bg-accent border-accent' : 'border-muted hover:border-accent'}`}>
                  {p.prospected && <span className="text-white text-xs font-bold">✓</span>}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{p.name}</span>
                    <span className="text-[10px] text-muted bg-surface px-2 py-0.5 rounded">{p.category}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded ${p.prospected ? 'bg-accent/10 text-accent' : 'bg-panel text-muted border border-border/50'}`}>
                      {p.prospected ? 'Prospectado' : 'Sin prospectar'}
                    </span>
                  </div>
                  {p.notes && <p className="text-xs text-muted mt-0.5 truncate">{p.notes}</p>}
                </div>
                <button onClick={() => setExpandedProspect(expandedProspect === p.id ? null : p.id)}
                  className="text-muted hover:text-white transition-colors">
                  {expandedProspect === p.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                <button onClick={() => removeProspect(p.id)} className="text-muted hover:text-red-400 transition-colors">
                  <X size={13} />
                </button>
              </div>

              {expandedProspect === p.id && (
                <div className="border-t border-border px-4 pb-3 pt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-muted block mb-1">Nombre</label>
                      <input value={p.name} onChange={e => updateProspect(p.id, 'name', e.target.value)}
                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                    </div>
                    <div>
                      <label className="text-xs text-muted block mb-1">Categoría</label>
                      <select value={p.category} onChange={e => updateProspect(p.id, 'category', e.target.value)}
                        className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                        {PROSPECT_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs text-muted block mb-1">Notas</label>
                    <textarea value={p.notes || ''} onChange={e => updateProspect(p.id, 'notes', e.target.value)}
                      rows={2}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50" />
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <button onClick={() => toggleProspected(p.id)}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${p.prospected ? 'bg-accent border-accent' : 'border-muted'}`}>
                      {p.prospected && <span className="text-white text-xs font-bold">✓</span>}
                    </button>
                    <span className="text-xs text-muted">Ya lo prospecté</span>
                  </label>
                </div>
              )}
            </div>
          ))}
          {prospectos.length === 0 && <p className="text-muted text-sm text-center py-4">Sin prospectos aún.</p>}
        </div>
      </div>
    </div>
  )
}
