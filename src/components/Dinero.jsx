import { useState } from 'react'
import { DollarSign, Plus, X, TrendingUp, Wallet, Clock, ChevronDown, ChevronUp, BarChart2, Pencil } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TODAY = new Date().toISOString().split('T')[0]
const THIS_MONTH = TODAY.slice(0, 7)

const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

const TRACKER_YEARS = [2023, 2024, 2025, 2026]

function monthLabel(m) {
  const [y, mo] = m.split('-')
  return new Date(Number(y), Number(mo) - 1, 1)
    .toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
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

const TRABAJO_SOURCES = [
  { id: 'edge',     label: 'EDGE' },
  { id: 'raw',      label: 'RAW' },
  { id: 'mattgray', label: 'Matt Gray' },
  { id: 'other',    label: 'Otro' },
]

function readLS(key, def) {
  try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
}

export default function Dinero() {
  // ── Balance ──
  const [balanceStr, setBalanceStr] = useLS('dinero_balance', '0')
  const [balanceInput, setBalanceInput] = useState(balanceStr)
  const [lastUpdated, setLastUpdated] = useLS('dinero_last_updated', null)
  const balance = Number(balanceStr) || 0

  const saveBalance = () => {
    const val = Number(balanceInput) || 0
    setBalanceStr(String(val))
    setLastUpdated(new Date().toISOString())
  }

  // ── Por Cobrar ──
  const [porCobrar, setPorCobrar] = useLS('dinero_por_cobrar', [])
  const [newPC, setNewPC] = useState({ clientName: '', amount: '', expectedDate: '' })
  const [showPCForm, setShowPCForm] = useState(false)
  const pendingPC = porCobrar.filter(p => !p.paid)
  const saldoProyectado = balance + pendingPC.reduce((s, p) => s + Number(p.amount || 0), 0)

  const addPC = () => {
    if (!newPC.clientName.trim() || !newPC.amount) return
    setPorCobrar([...porCobrar, { id: Date.now(), ...newPC, paid: false }])
    setNewPC({ clientName: '', amount: '', expectedDate: '' })
    setShowPCForm(false)
  }
  const togglePCPaid = (id) => setPorCobrar(porCobrar.map(p => p.id === id ? { ...p, paid: !p.paid } : p))
  const removePC = (id) => setPorCobrar(porCobrar.filter(p => p.id !== id))

  // ── Profit Tracker Anual ──
  const [trackerData, setTrackerData] = useLS('dinero_profit_tracker', {})
  const [expandedYear, setExpandedYear] = useState(new Date().getFullYear())
  const [expandedMonth, setExpandedMonth] = useState(null)

  const setTrackerMonth = (key, field, val) => {
    setTrackerData({ ...trackerData, [key]: { ...(trackerData[key] || {}), [field]: val } })
  }

  const yearTotal = (year) => {
    let total = 0
    for (let m = 1; m <= 12; m++) {
      const key = `${year}-${String(m).padStart(2, '0')}`
      total += Number((trackerData[key] && trackerData[key].amount) || 0)
    }
    return total
  }

  const grandTotal = TRACKER_YEARS.reduce((s, y) => s + yearTotal(y), 0)
  const thisYearTotal = yearTotal(new Date().getFullYear())
  const thisMonthTracker = trackerData[THIS_MONTH] ? Number(trackerData[THIS_MONTH].amount || 0) : 0

  // Last 6 months from tracker for dashboard chart
  const last6Months = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    last6Months.push({
      key,
      label: MONTHS_ES[d.getMonth()].slice(0, 3),
      amount: Number((trackerData[key] && trackerData[key].amount) || 0)
    })
  }
  const maxMonthAmount = Math.max(...last6Months.map(m => m.amount), 1)

  // ── Revenue from Trabajo + Coaching ──
  const trabajoClients = readLS('trabajo_clients_v2', [])
  const coachingStudents = readLS('coaching_students', [])

  const revenueBySource = {}
  TRABAJO_SOURCES.forEach(s => { revenueBySource[s.id] = 0 })
  revenueBySource['coaching'] = 0
  trabajoClients.forEach(c => {
    const src = c.source || 'other'
    revenueBySource[src] = (revenueBySource[src] || 0) + Number(c.contractValue || 0)
  })
  coachingStudents.forEach(s => {
    revenueBySource['coaching'] += Number(s.totalPrice || 0)
  })

  const profitBySource = {}
  TRABAJO_SOURCES.forEach(s => { profitBySource[s.id] = 0 })
  profitBySource['coaching'] = 0
  trabajoClients.forEach(c => {
    const src = c.source || 'other'
    profitBySource[src] = (profitBySource[src] || 0) + Number(c.amountPaid || 0)
  })
  coachingStudents.forEach(s => {
    profitBySource['coaching'] += Number(s.amountPaid || 0)
  })

  const totalRevenue = Object.values(revenueBySource).reduce((a, b) => a + b, 0)
  const totalProfit = Object.values(profitBySource).reduce((a, b) => a + b, 0)
  const paidPC = porCobrar.filter(p => p.paid).reduce((s, p) => s + Number(p.amount || 0), 0)
  const totalPCPending = pendingPC.reduce((s, p) => s + Number(p.amount || 0), 0)

  const allSources = [...TRABAJO_SOURCES, { id: 'coaching', label: 'Coaching' }]

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Dinero</h1>
        <p className="text-muted text-sm mt-1">Vista financiera general</p>
      </div>

      {/* ── DASHBOARD GENERAL ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <SectionHeader icon={BarChart2} title="Dashboard" sub="Resumen general de ingresos" />

        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="bg-panel rounded-xl p-4 border border-border/50 text-center">
            <p className="text-xs text-muted mb-1">Total ganado (histórico)</p>
            <p className="text-2xl font-bold text-white">${grandTotal.toLocaleString()}</p>
            <p className="text-xs text-muted mt-1">2023 – 2026</p>
          </div>
          <div className="bg-panel rounded-xl p-4 border border-border/50 text-center">
            <p className="text-xs text-muted mb-1">Este mes</p>
            <p className={`text-2xl font-bold ${thisMonthTracker > 0 ? 'text-accent' : 'text-white'}`}>
              ${thisMonthTracker.toLocaleString()}
            </p>
            <p className="text-xs text-muted mt-1 capitalize">{monthLabel(THIS_MONTH)}</p>
          </div>
        </div>

        {/* Mini bar chart */}
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Últimos 6 meses</p>
          <div className="flex items-end gap-2 h-20">
            {last6Months.map(m => {
              const pct = maxMonthAmount > 0 ? (m.amount / maxMonthAmount) * 100 : 0
              const isThisMonth = m.key === THIS_MONTH
              return (
                <div key={m.key} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col justify-end" style={{ height: 56 }}>
                    <div
                      className={`w-full rounded-t transition-all ${isThisMonth ? 'bg-accent' : 'bg-accent/30'}`}
                      style={{ height: `${Math.max(pct, 3)}%` }}
                    />
                  </div>
                  <span className={`text-[9px] ${isThisMonth ? 'text-accent font-medium' : 'text-muted'}`}>{m.label}</span>
                  {m.amount > 0 && <span className="text-[8px] text-muted">${(m.amount / 1000).toFixed(0)}k</span>}
                </div>
              )
            })}
          </div>
        </div>

        {thisYearTotal > 0 && (
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted">Total {new Date().getFullYear()}</span>
            <span className="text-sm font-semibold text-white">${thisYearTotal.toLocaleString()}</span>
          </div>
        )}
      </div>

      {/* ── BALANCE ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <SectionHeader icon={Wallet} title="Dinero en Cuenta" />
        <div className="text-center mb-3">
          <p className="text-xs text-muted uppercase tracking-wider mb-1">Saldo actual</p>
          <p className="text-5xl font-bold text-white">${balance.toLocaleString()}</p>
        </div>
        <div className="text-center mb-5 pb-5 border-b border-border">
          <p className="text-xs text-muted mb-1">Con próximos ingresos:</p>
          <p className={`text-2xl font-semibold ${saldoProyectado > balance ? 'text-accent' : 'text-white'}`}>
            ${saldoProyectado.toLocaleString()}
          </p>
          {pendingPC.length > 0 && (
            <p className="text-xs text-muted mt-0.5">
              +${totalPCPending.toLocaleString()} por cobrar ({pendingPC.length} pago{pendingPC.length > 1 ? 's' : ''})
            </p>
          )}
        </div>
        <div className="flex gap-2 mb-3">
          <input type="number" value={balanceInput} onChange={e => setBalanceInput(e.target.value)}
            placeholder="Nuevo saldo..."
            className="flex-1 bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
          <button onClick={saveBalance}
            className="bg-accent hover:bg-accent-dim text-white px-4 py-2 rounded-lg text-sm font-medium transition-all">
            Actualizar
          </button>
        </div>
        {lastUpdated && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock size={11} />
            Actualizado: {new Date(lastUpdated).toLocaleDateString('es-AR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
          </div>
        )}
      </div>

      {/* ── REVENUE ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <SectionHeader icon={TrendingUp} title="Revenue — Total Acordado" sub={`$${totalRevenue.toLocaleString()} en total`} />
        <div className="text-center mb-4">
          <p className="text-4xl font-bold text-white">${totalRevenue.toLocaleString()}</p>
        </div>
        <div className="space-y-2">
          {allSources.map(src => {
            const val = revenueBySource[src.id] || 0
            const pct = totalRevenue > 0 ? Math.round((val / totalRevenue) * 100) : 0
            if (val === 0) return null
            return (
              <div key={src.id} className="flex items-center gap-3">
                <span className="text-xs text-muted w-20 flex-shrink-0">{src.label}</span>
                <div className="flex-1 bg-panel rounded-full h-1.5">
                  <div className="bg-accent/60 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-white w-24 text-right flex-shrink-0">
                  ${val.toLocaleString()} <span className="text-muted">({pct}%)</span>
                </span>
              </div>
            )
          })}
          {totalRevenue === 0 && <p className="text-muted text-xs text-center py-2">Sin datos en Trabajo ni Coaching.</p>}
        </div>
      </div>

      {/* ── PROFIT ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <SectionHeader icon={DollarSign} title="Profit — Cobrado" sub={`$${(totalProfit + paidPC).toLocaleString()} recibido`} />
        <div className="text-center mb-4">
          <p className="text-4xl font-bold text-accent">${(totalProfit + paidPC).toLocaleString()}</p>
          {paidPC > 0 && (
            <p className="text-xs text-muted mt-1">Incluye ${paidPC.toLocaleString()} de Por Cobrar pagado</p>
          )}
        </div>
        <div className="space-y-2">
          {allSources.map(src => {
            const val = profitBySource[src.id] || 0
            const total = revenueBySource[src.id] || 0
            if (total === 0 && val === 0) return null
            const pct = total > 0 ? Math.min(Math.round((val / total) * 100), 100) : 0
            return (
              <div key={src.id} className="flex items-center gap-3">
                <span className="text-xs text-muted w-20 flex-shrink-0">{src.label}</span>
                <div className="flex-1 bg-panel rounded-full h-1.5">
                  <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                </div>
                <span className="text-xs text-white w-24 text-right flex-shrink-0">
                  ${val.toLocaleString()} <span className="text-muted">/ ${total.toLocaleString()}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── POR COBRAR ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={Clock} title="Por Cobrar" sub={`$${totalPCPending.toLocaleString()} pendiente`} />
          <button onClick={() => setShowPCForm(!showPCForm)}
            className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all flex-shrink-0">
            <Plus size={13} /> Agregar
          </button>
        </div>
        {showPCForm && (
          <div className="bg-panel rounded-xl p-4 border border-border mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input value={newPC.clientName} onChange={e => setNewPC({...newPC, clientName: e.target.value})}
                placeholder="Cliente / descripción"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <input type="number" value={newPC.amount} onChange={e => setNewPC({...newPC, amount: e.target.value})}
                placeholder="Monto ($)"
                className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
            </div>
            <input type="date" value={newPC.expectedDate} onChange={e => setNewPC({...newPC, expectedDate: e.target.value})}
              className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white outline-none" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setShowPCForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
              <button onClick={addPC} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
            </div>
          </div>
        )}
        <div className="space-y-2">
          {porCobrar.map(p => (
            <div key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all group ${p.paid ? 'opacity-50 border-border/20' : 'bg-panel border-border/50'}`}>
              <button onClick={() => togglePCPaid(p.id)}
                className={`w-5 h-5 rounded flex-shrink-0 border-2 flex items-center justify-center transition-all ${p.paid ? 'bg-accent border-accent' : 'border-muted hover:border-accent'}`}>
                {p.paid && <span className="text-white text-xs">✓</span>}
              </button>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${p.paid ? 'text-muted line-through' : 'text-white'}`}>{p.clientName}</p>
                {p.expectedDate && (
                  <p className="text-xs text-muted">
                    {new Date(p.expectedDate + 'T12:00:00').toLocaleDateString('es-AR', { day:'numeric', month:'short' })}
                  </p>
                )}
              </div>
              <span className={`text-sm font-medium flex-shrink-0 ${p.paid ? 'text-accent' : 'text-yellow-400'}`}>
                ${Number(p.amount || 0).toLocaleString()}
              </span>
              {p.paid && <span className="text-xs text-accent flex-shrink-0">Pagado ✓</span>}
              <button onClick={() => removePC(p.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all flex-shrink-0">
                <X size={13} />
              </button>
            </div>
          ))}
          {porCobrar.length === 0 && <p className="text-muted text-xs text-center py-3">Sin pagos esperados.</p>}
        </div>
      </div>

      {/* ── PROFIT TRACKER ANUAL ── */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <SectionHeader icon={BarChart2} title="Profit Tracker Anual"
          sub={`Total histórico: $${grandTotal.toLocaleString()}`} />

        <div className="space-y-3">
          {TRACKER_YEARS.map(year => {
            const yTotal = yearTotal(year)
            const isExpanded = expandedYear === year

            return (
              <div key={year} className="bg-panel rounded-xl border border-border/40/40 overflow-hidden">
                <button className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-border/20 transition-all"
                  onClick={() => setExpandedYear(isExpanded ? null : year)}>
                  <span className="text-sm font-semibold text-white flex-1">{year}</span>
                  {yTotal > 0
                    ? <span className="text-sm font-medium text-accent">${yTotal.toLocaleString()}</span>
                    : <span className="text-xs text-muted">Sin datos</span>
                  }
                  {isExpanded ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
                </button>

                {isExpanded && (
                  <div className="border-t border-border divide-y divide-border/30">
                    {MONTHS_ES.map((monthName, mi) => {
                      const key = `${year}-${String(mi + 1).padStart(2, '0')}`
                      const entry = trackerData[key] || {}
                      const amount = Number(entry.amount || 0)
                      const isCurrentMonth = key === THIS_MONTH
                      const isOpen = expandedMonth === key

                      return (
                        <div key={key}>
                          {/* Month row — click anywhere to expand notes */}
                          <button
                            className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:bg-border/10 ${isCurrentMonth ? 'bg-accent/5' : ''}`}
                            onClick={() => setExpandedMonth(isOpen ? null : key)}
                          >
                            <span className={`text-sm w-24 flex-shrink-0 font-medium ${isCurrentMonth ? 'text-accent' : 'text-white'}`}>
                              {monthName}
                            </span>
                            <span className="flex-1 text-xs text-muted text-left">
                              {entry.notes ? entry.notes.slice(0, 40) + (entry.notes.length > 40 ? '…' : '') : 'Tocá para agregar notas'}
                            </span>
                            {amount > 0
                              ? <span className="text-sm font-semibold text-accent flex-shrink-0">${amount.toLocaleString()}</span>
                              : <span className="text-xs text-muted flex-shrink-0">$0</span>
                            }
                            <Pencil size={12} className={`flex-shrink-0 transition-colors ${isOpen ? 'text-accent' : 'text-muted'}`} />
                          </button>

                          {/* Expanded month editor */}
                          {isOpen && (
                            <div className={`px-4 pb-4 pt-2 space-y-3 ${isCurrentMonth ? 'bg-accent/5' : 'bg-surface/50'}`}>
                              <div>
                                <label className="text-xs text-muted block mb-1">Dinero ganado este mes ($)</label>
                                <input
                                  type="number"
                                  value={entry.amount || ''}
                                  onChange={e => setTrackerMonth(key, 'amount', e.target.value)}
                                  placeholder="0"
                                  className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50"
                                />
                              </div>
                              <div>
                                <label className="text-xs text-muted block mb-1">Notas del mes</label>
                                <textarea
                                  value={entry.notes || ''}
                                  onChange={e => setTrackerMonth(key, 'notes', e.target.value)}
                                  placeholder="Clientes, proyectos, observaciones..."
                                  rows={3}
                                  className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}

                    {yTotal > 0 && (
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs text-muted">Total {year}</span>
                        <span className="text-sm font-semibold text-white">${yTotal.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {grandTotal > 0 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <span className="text-sm text-muted">Gran total histórico</span>
            <span className="text-lg font-bold text-accent">${grandTotal.toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  )
}
