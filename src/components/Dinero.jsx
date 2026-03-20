import { useState } from 'react'
import { DollarSign, Plus, X, TrendingUp, Wallet, Clock } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TODAY = new Date().toISOString().split('T')[0]
const THIS_MONTH = TODAY.slice(0, 7)

function monthLabel(m) {
  const [y, mo] = m.split('-')
  return new Date(Number(y), Number(mo) - 1, 1)
    .toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

function nextMonths(n) {
  const result = []
  for (let i = 1; i <= n; i++) {
    const d = new Date()
    d.setMonth(d.getMonth() + i)
    result.push(d.toISOString().slice(0, 7))
  }
  return result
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
  // ── Block 1: Dinero en Cuenta ──
  const [balanceStr, setBalanceStr] = useLS('dinero_balance', '0')
  const [balanceInput, setBalanceInput] = useState(balanceStr)
  const [lastUpdated, setLastUpdated] = useLS('dinero_last_updated', null)

  const balance = Number(balanceStr) || 0

  const saveBalance = () => {
    const val = Number(balanceInput) || 0
    setBalanceStr(String(val))
    setLastUpdated(new Date().toISOString())
  }

  // ── Block 4: Por Cobrar ──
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

  const togglePCPaid = (id) => {
    setPorCobrar(porCobrar.map(p => p.id === id ? { ...p, paid: !p.paid } : p))
  }

  const removePC = (id) => setPorCobrar(porCobrar.filter(p => p.id !== id))

  // ── Block 5: Metas de Ingresos ──
  const [metas, setMetas] = useLS('dinero_metas', {})

  const setMeta = (month, val) => setMetas({ ...metas, [month]: val })

  // ── Read Trabajo + Coaching data ──
  const trabajoClients = readLS('trabajo_clients_v2', [])
  const coachingStudents = readLS('coaching_students', [])

  // Revenue breakdown by source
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

  // Profit breakdown by source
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

  // Por cobrar paid items → counted in additional profit
  const paidPC = porCobrar.filter(p => p.paid).reduce((s, p) => s + Number(p.amount || 0), 0)
  const totalPCPending = pendingPC.reduce((s, p) => s + Number(p.amount || 0), 0)

  // Current month meta
  const currentMeta = Number(metas[THIS_MONTH]) || 0
  const metaPct = currentMeta > 0 ? Math.min(Math.round((totalProfit / currentMeta) * 100), 100) : 0

  const allSources = [
    ...TRABAJO_SOURCES,
    { id: 'coaching', label: 'Coaching' },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Dinero</h1>
        <p className="text-muted text-sm mt-1">Vista financiera general</p>
      </div>

      {/* ── BLOCK 1: DINERO EN CUENTA ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={Wallet} title="Dinero en Cuenta" />

        {/* 1. Current balance — large */}
        <div className="text-center mb-3">
          <p className="text-xs text-muted uppercase tracking-wider mb-1">Saldo actual</p>
          <p className="text-5xl font-bold text-white">${balance.toLocaleString()}</p>
        </div>

        {/* 2. Projected balance */}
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

        {/* 3. Edit input */}
        <div className="flex gap-2 mb-3">
          <input
            type="number"
            value={balanceInput}
            onChange={e => setBalanceInput(e.target.value)}
            placeholder="Nuevo saldo..."
            className="flex-1 bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50"
          />
          <button onClick={saveBalance}
            className="bg-accent hover:bg-accent-dim text-white px-4 py-2 rounded-lg text-sm font-medium transition-all">
            Actualizar
          </button>
        </div>

        {/* 4. Last updated */}
        {lastUpdated && (
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Clock size={11} />
            Actualizado: {new Date(lastUpdated).toLocaleDateString('es-AR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
          </div>
        )}
      </div>

      {/* ── BLOCK 2: REVENUE (TOTAL ACORDADO) ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={TrendingUp} title="Revenue — Total Acordado"
          sub={`$${totalRevenue.toLocaleString()} en total`} />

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

      {/* ── BLOCK 3: PROFIT (COBRADO) ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={DollarSign} title="Profit — Cobrado"
          sub={`$${(totalProfit + paidPC).toLocaleString()} recibido`} />

        <div className="text-center mb-4">
          <p className="text-4xl font-bold text-accent">${(totalProfit + paidPC).toLocaleString()}</p>
          {paidPC > 0 && (
            <p className="text-xs text-muted mt-1">Incluye ${paidPC.toLocaleString()} de Por Cobrar marcado como pagado</p>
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
          {totalRevenue === 0 && <p className="text-muted text-xs text-center py-2">Sin datos.</p>}
        </div>
      </div>

      {/* ── BLOCK 4: POR COBRAR ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <div className="flex items-start justify-between mb-5">
          <SectionHeader icon={Clock} title="Por Cobrar — Próximo Mes"
            sub={`$${totalPCPending.toLocaleString()} pendiente`} />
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

      {/* ── BLOCK 5: METAS DE INGRESOS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={TrendingUp} title="Metas de Ingresos" />

        {/* Current month */}
        <div className="mb-5 pb-5 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-white font-medium capitalize">{monthLabel(THIS_MONTH)}</p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted">Meta:</span>
              <input
                type="number"
                value={metas[THIS_MONTH] || ''}
                onChange={e => setMeta(THIS_MONTH, e.target.value)}
                placeholder="0"
                className="w-24 bg-panel border border-border rounded px-2 py-1 text-xs text-white outline-none focus:border-accent/50 text-right"
              />
            </div>
          </div>
          {currentMeta > 0 && (
            <>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-muted">${totalProfit.toLocaleString()} cobrado</span>
                <span className={metaPct >= 100 ? 'text-accent' : 'text-white'}>{metaPct}%</span>
              </div>
              <div className="w-full bg-panel rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${metaPct >= 100 ? 'bg-accent' : 'bg-accent/60'}`}
                  style={{ width: `${metaPct}%` }}
                />
              </div>
              <p className="text-xs text-muted mt-1.5">
                {currentMeta > totalProfit
                  ? `Faltan $${(currentMeta - totalProfit).toLocaleString()} para la meta`
                  : '¡Meta alcanzada!'}
              </p>
            </>
          )}
        </div>

        {/* Next 3 months */}
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Próximos meses</p>
          <div className="space-y-3">
            {nextMonths(3).map(m => (
              <div key={m} className="flex items-center gap-3 p-3 bg-panel rounded-xl border border-border/50">
                <span className="text-sm text-white capitalize flex-1">{monthLabel(m)}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted">Meta:</span>
                  <input
                    type="number"
                    value={metas[m] || ''}
                    onChange={e => setMeta(m, e.target.value)}
                    placeholder="0"
                    className="w-24 bg-surface border border-border rounded px-2 py-1 text-xs text-white outline-none focus:border-accent/50 text-right"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
