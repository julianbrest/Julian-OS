import { useState } from 'react'
import { Dumbbell, Wind, Utensils } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TODAY = new Date().toISOString().split('T')[0]

function getWeekStart(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}

function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

const WEEK_KEY = getWeekStart(TODAY)

function SectionHeader({ icon: Icon, title, sub }) {
  return (
    <div className="flex items-start gap-3 mb-4">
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

function Counter({ label, value, onChange, unit }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-xs text-muted text-center">{label}</span>
      <div className="flex items-center gap-4">
        <button onClick={() => onChange(Math.max(0, value - 1))}
          className="w-9 h-9 rounded-lg bg-panel hover:bg-border text-white text-xl font-light transition-all flex items-center justify-center">−</button>
        <div className="text-center">
          <span className="text-4xl font-bold text-white">{value}</span>
          {unit && <p className="text-xs text-muted mt-0.5">{unit}</p>}
        </div>
        <button onClick={() => onChange(value + 1)}
          className="w-9 h-9 rounded-lg bg-panel hover:bg-border text-white text-xl font-light transition-all flex items-center justify-center">+</button>
      </div>
    </div>
  )
}

export default function Fitness() {
  const [weekData, setWeekData] = useLS('fitness_weekly', {})
  const [eatWellData, setEatWellData] = useLS('fitness_eat_well', {})

  const currentWeek = weekData[WEEK_KEY] || { trainings: 0, cardio: 0 }

  const setCurrentWeek = (updated) => {
    setWeekData({ ...weekData, [WEEK_KEY]: updated })
  }

  const todayAte = eatWellData[TODAY] ?? null

  const toggleEatWell = (val) => {
    setEatWellData({ ...eatWellData, [TODAY]: eatWellData[TODAY] === val ? null : val })
  }

  // Last 7 days for eat well tracker
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(TODAY, -(6 - i))
    const val = eatWellData[date]
    const d = new Date(date + 'T12:00:00')
    const label = d.toLocaleDateString('es-AR', { weekday: 'short' }).slice(0, 3)
    const isToday = date === TODAY
    return { date, val, label, isToday }
  })

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Fitness</h1>
        <p className="text-muted text-sm mt-1">Semana del {WEEK_KEY}</p>
      </div>

      {/* ── TRAINING COUNTER ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={Dumbbell} title="Entrenos esta semana" />
        <div className="flex items-center justify-around gap-6">
          <Counter
            label="Entrené"
            value={currentWeek.trainings}
            onChange={v => setCurrentWeek({ ...currentWeek, trainings: v })}
            unit="veces"
          />
          <div className="w-px h-20 bg-border" />
          <Counter
            label="Cardio"
            value={currentWeek.cardio}
            onChange={v => setCurrentWeek({ ...currentWeek, cardio: v })}
            unit="sesiones"
          />
        </div>
      </div>

      {/* ── EAT WELL ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={Utensils} title="¿Comí bien hoy?" />
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => toggleEatWell(true)}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
              todayAte === true ? 'bg-accent text-white' : 'bg-panel text-muted hover:text-white'
            }`}
          >
            ✓ Sí
          </button>
          <button
            onClick={() => toggleEatWell(false)}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
              todayAte === false ? 'bg-red-500/20 text-red-400' : 'bg-panel text-muted hover:text-white'
            }`}
          >
            ✗ No
          </button>
        </div>

        <div>
          <p className="text-xs text-muted mb-3 uppercase tracking-wider">Últimos 7 días</p>
          <div className="flex gap-2 justify-between">
            {last7.map(({ date, val, label, isToday }) => (
              <div key={date} className="flex flex-col items-center gap-1.5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                  val === true ? 'bg-accent/20 text-accent' :
                  val === false ? 'bg-red-500/20 text-red-400' :
                  'bg-panel text-muted'
                }`}>
                  {val === true ? '✓' : val === false ? '✗' : '·'}
                </div>
                <span className={`text-[10px] ${isToday ? 'text-white font-medium' : 'text-muted'}`}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── WEEKLY SUMMARY ── */}
      {Object.keys(weekData).filter(k => k !== WEEK_KEY).length > 0 && (
        <div className="bg-surface rounded-xl p-5 border border-border">
          <SectionHeader icon={Dumbbell} title="Historial semanal" />
          <div className="space-y-2">
            {Object.entries(weekData)
              .filter(([k]) => k !== WEEK_KEY)
              .sort(([a], [b]) => b.localeCompare(a))
              .slice(0, 8)
              .map(([week, data]) => {
                const d = new Date(week + 'T12:00:00')
                const end = new Date(week + 'T12:00:00')
                end.setDate(end.getDate() + 6)
                const label = `${d.getDate()}/${d.getMonth()+1} – ${end.getDate()}/${end.getMonth()+1}`
                return (
                  <div key={week} className="flex items-center justify-between p-3 bg-panel rounded-xl">
                    <span className="text-xs text-muted">{label}</span>
                    <div className="flex gap-4 text-xs">
                      <span className="text-white"><span className="text-muted">Entrenos:</span> {data.trainings || 0}</span>
                      <span className="text-white"><span className="text-muted">Cardio:</span> {data.cardio || 0}</span>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
