import { useState, useRef } from 'react'
import { Plus, X, CheckCircle2, Circle, Target, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Flag, BookOpen, LayoutGrid, Image } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TODAY = new Date().toISOString().split('T')[0]
const IS_SUNDAY = new Date().getDay() === 0

function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

function getWeekStart(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}

const WEEK_KEY = getWeekStart(TODAY)

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const isToday = dateStr === TODAY
  const isYesterday = dateStr === addDays(TODAY, -1)
  const isTomorrow = dateStr === addDays(TODAY, 1)
  if (isToday) return 'Hoy · ' + d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (isYesterday) return 'Ayer · ' + d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (isTomorrow) return 'Mañana · ' + d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function getWeekLabel(weekStartStr) {
  const start = new Date(weekStartStr + 'T12:00:00')
  const end = new Date(weekStartStr + 'T12:00:00')
  end.setDate(end.getDate() + 6)
  const fmt = (d) => `${d.getDate()}/${d.getMonth() + 1}`
  return `Semana del ${fmt(start)} al ${fmt(end)}`
}

const PRIORITY_CONFIG = {
  high:   { label: 'Alta',  color: 'text-red-400',    bg: 'bg-red-500/10',    dot: 'bg-red-400' },
  medium: { label: 'Media', color: 'text-yellow-400', bg: 'bg-yellow-500/10', dot: 'bg-yellow-400' },
  low:    { label: 'Baja',  color: 'text-blue-400',   bg: 'bg-blue-500/10',   dot: 'bg-blue-400' },
}

const Q2_CATEGORIES = ['personal', 'trabajo', 'fitness', 'coaching']

function SectionHeader({ icon: Icon, title, sub }) {
  return (
    <div className="flex items-start gap-3 mb-5">
      <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon size={15} className="text-accent" />
      </div>
      <div>
        <h2 className="text-white font-semibold text-sm">{title}</h2>
        {sub && <p className="text-muted text-xs mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// ── Journal Tab ──
function JournalTab() {
  const [viewDate, setViewDate] = useState(TODAY)
  const [text, setText] = useState(() => {
    try { return localStorage.getItem(`journal_entry_${TODAY}`) || '' } catch { return '' }
  })
  const [saved, setSaved] = useState(false)

  const loadEntry = (date) => {
    try { return localStorage.getItem(`journal_entry_${date}`) || '' } catch { return '' }
  }

  const navigateDate = (dir) => {
    const newDate = addDays(viewDate, dir)
    setViewDate(newDate)
    setText(loadEntry(newDate))
    setSaved(false)
  }

  const save = () => {
    try {
      localStorage.setItem(`journal_entry_${viewDate}`, text)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {}
  }

  // Find recent entries
  const recentEntries = []
  for (let i = 0; i < 10; i++) {
    const d = addDays(TODAY, -i)
    const entry = loadEntry(d)
    if (entry.trim()) recentEntries.push({ date: d, preview: entry.slice(0, 80) })
  }

  return (
    <div className="space-y-6">
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <div className="flex items-center justify-between mb-4">
          <button onClick={() => navigateDate(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
            <ChevronLeft size={16} />
          </button>
          <div className="text-center">
            <p className="text-sm font-medium text-white">{formatDateLabel(viewDate)}</p>
            {viewDate !== TODAY && (
              <button onClick={() => { setViewDate(TODAY); setText(loadEntry(TODAY)); setSaved(false) }}
                className="text-xs text-accent hover:text-accent/70 transition-colors mt-0.5">
                Volver a hoy
              </button>
            )}
          </div>
          <button onClick={() => navigateDate(1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
            <ChevronRight size={16} />
          </button>
        </div>

        <textarea
          value={text}
          onChange={e => { setText(e.target.value); setSaved(false) }}
          placeholder="¿Qué estás pensando hoy?..."
          rows={10}
          className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50 leading-relaxed"
        />

        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-muted">{text.length} caracteres</span>
          <button onClick={save}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${
              saved ? 'bg-accent/10 text-accent' : 'bg-accent hover:bg-accent-dim text-white'
            }`}>
            {saved ? 'Guardado ✓' : 'Guardar'}
          </button>
        </div>
      </div>

      {recentEntries.length > 0 && (
        <div className="bg-surface rounded-xl p-5 border border-border/50">
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Entradas recientes</p>
          <div className="space-y-2">
            {recentEntries.map(e => (
              <button key={e.date} onClick={() => { setViewDate(e.date); setText(loadEntry(e.date)); setSaved(false) }}
                className="w-full text-left p-3 bg-panel rounded-xl border border-border/40/40 hover:border-accent/30 transition-all">
                <p className="text-xs text-muted mb-1">
                  {new Date(e.date + 'T12:00:00').toLocaleDateString('es-AR', { weekday:'long', day:'numeric', month:'long' })}
                </p>
                <p className="text-xs text-gray-300 line-clamp-2">{e.preview}{e.preview.length >= 80 ? '...' : ''}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Moodboard Tab ──
function MoodboardTab() {
  const [photos, setPhotos] = useLS('personal_moodboard', [])
  const fileRef = useRef()

  const handleFile = async (e) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    const newPhotos = await Promise.all(files.map(async f => ({
      id: Date.now() + Math.random(),
      src: await fileToBase64(f),
    })))
    setPhotos([...photos, ...newPhotos])
    e.target.value = ''
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-sm">Moodboard</h2>
          <p className="text-muted text-xs mt-0.5">{photos.length} foto{photos.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => fileRef.current?.click()}
          className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all">
          <Plus size={14} /> Agregar fotos
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFile} />
      </div>

      {photos.length === 0 ? (
        <div className="bg-surface rounded-xl border border-border border-dashed p-12 flex flex-col items-center gap-3 cursor-pointer hover:border-accent/30 transition-all"
          onClick={() => fileRef.current?.click()}>
          <Image size={32} className="text-muted" />
          <p className="text-muted text-sm">Subí fotos para armar tu moodboard</p>
          <p className="text-muted text-xs">Hacé clic o arrastrá imágenes aquí</p>
        </div>
      ) : (
        <div className="columns-2 md:columns-3 gap-3 space-y-3">
          {photos.map(p => (
            <div key={p.id} className="relative group break-inside-avoid rounded-xl overflow-hidden border border-border/30">
              <img src={p.src} alt="" className="w-full object-cover" />
              <button onClick={() => setPhotos(photos.filter(ph => ph.id !== p.id))}
                className="absolute top-2 right-2 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500/80">
                <X size={12} className="text-white" />
              </button>
            </div>
          ))}
          <div className="break-inside-avoid rounded-xl border border-border border-dashed p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-accent/30 transition-all"
            onClick={() => fileRef.current?.click()}>
            <Plus size={20} className="text-muted" />
            <span className="text-xs text-muted">Agregar</span>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Personal Component ──
export default function Personal() {
  const [tab, setTab] = useState('inicio')

  // ── Daily To-Do ──
  const [allTasks, setAllTasks] = useLS('todo_daily', [])
  const [viewDate, setViewDate] = useState(TODAY)
  const [newTitle, setNewTitle] = useState('')
  const [priority, setPriority] = useState('medium')

  // ── Weekly Goals ──
  const [allWeekGoals, setAllWeekGoals] = useLS('weekly_goals_all', {})
  const [viewWeek, setViewWeek] = useState(WEEK_KEY)
  const weekGoals = allWeekGoals[viewWeek] || []
  const isReadOnly = viewWeek < WEEK_KEY
  const isFuture = viewWeek > WEEK_KEY

  const setWeekGoals = (newGoals) => {
    const updated = { ...allWeekGoals, [viewWeek]: newGoals }
    setAllWeekGoals(updated)
  }

  const [weekArchive, setWeekArchive] = useLS('weekly_todos_archive', [])
  const [archivePromptDone, setArchivePromptDone] = useLS(`weekly_archive_prompted_${WEEK_KEY}`, false)
  const [newWeekTask, setNewWeekTask] = useState('')
  const [archiveExpanded, setArchiveExpanded] = useState(false)

  const weekDone = weekGoals.filter(t => t.done).length
  const weekPct = weekGoals.length > 0 ? Math.round((weekDone / weekGoals.length) * 100) : 0

  // ── Q2 Goals ──
  const [q2goals, setQ2goals] = useLS('q2_goals', [])
  const [newQ2, setNewQ2] = useState('')
  const [newQ2Cat, setNewQ2Cat] = useState('personal')

  // Daily To-Do handlers
  const dayTasks = allTasks.filter(t => t.date === viewDate)
  const pending = dayTasks.filter(t => !t.done).sort((a, b) => ({ high:0, medium:1, low:2 }[a.priority] - { high:0, medium:1, low:2 }[b.priority]))
  const done = dayTasks.filter(t => t.done)
  const donePercent = dayTasks.length > 0 ? Math.round((done.length / dayTasks.length) * 100) : 0

  const addTask = () => {
    if (!newTitle.trim()) return
    setAllTasks([...allTasks, { id: Date.now(), title: newTitle.trim(), priority, done: false, date: viewDate }])
    setNewTitle('')
  }
  const toggleTask = (id) => setAllTasks(allTasks.map(t => t.id === id ? { ...t, done: !t.done } : t))
  const removeTask = (id) => setAllTasks(allTasks.filter(t => t.id !== id))

  // Weekly Goal handlers
  const addWeekTask = () => {
    if (!newWeekTask.trim() || isReadOnly) return
    setWeekGoals([...weekGoals, { id: Date.now(), title: newWeekTask.trim(), done: false }])
    setNewWeekTask('')
  }
  const toggleWeekTask = (id) => {
    if (isReadOnly) return
    setWeekGoals(weekGoals.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }
  const removeWeekTask = (id) => {
    if (isReadOnly) return
    setWeekGoals(weekGoals.filter(t => t.id !== id))
  }

  const archiveWeek = () => {
    const currentGoals = allWeekGoals[WEEK_KEY] || []
    const currentPct = currentGoals.length > 0 ? Math.round((currentGoals.filter(t => t.done).length / currentGoals.length) * 100) : 0
    const entry = { weekStart: WEEK_KEY, tasks: currentGoals, completedPct: currentPct, archivedAt: new Date().toISOString() }
    setWeekArchive([entry, ...weekArchive.filter(w => w.weekStart !== WEEK_KEY)])
    setArchivePromptDone(true)
  }
  const dismissArchive = () => setArchivePromptDone(true)

  const navWeek = (dir) => {
    setViewWeek(ws => {
      const d = new Date(ws + 'T12:00:00')
      d.setDate(d.getDate() + dir * 7)
      return d.toISOString().split('T')[0]
    })
  }

  // Q2 handlers
  const q2Done = q2goals.filter(g => g.status === 'done').length

  const addQ2 = () => {
    if (!newQ2.trim()) return
    setQ2goals([...q2goals, { id: Date.now(), title: newQ2.trim(), category: newQ2Cat, status: 'not started' }])
    setNewQ2('')
  }
  const toggleQ2 = (id) => setQ2goals(q2goals.map(g => g.id === id ? { ...g, status: g.status === 'done' ? 'not started' : 'done' } : g))
  const removeQ2 = (id) => setQ2goals(q2goals.filter(g => g.id !== id))

  const SUB_TABS = [
    { id: 'inicio',    label: 'Inicio',    Icon: Flag },
    { id: 'journal',   label: 'Journal',   Icon: BookOpen },
    { id: 'moodboard', label: 'Moodboard', Icon: LayoutGrid },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-white">Personal</h1>
        <p className="text-muted text-sm mt-1">{new Date().toLocaleDateString('es-AR', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
      </div>

      {/* Sub-tab nav */}
      <div className="flex gap-1 mb-6 bg-surface rounded-xl p-1 border border-border">
        {SUB_TABS.map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium transition-all ${
              tab === id ? 'bg-accent/10 text-accent' : 'text-muted hover:text-white'
            }`}>
            <Icon size={13} />
            {label}
          </button>
        ))}
      </div>

      {/* ── INICIO ── */}
      {tab === 'inicio' && (
        <div className="space-y-8">
          {/* Daily To-Do */}
          <div className="bg-surface rounded-xl p-5 border border-border/50">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => setViewDate(addDays(viewDate, -1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
                <ChevronLeft size={16} />
              </button>
              <div className="text-center">
                <p className="text-sm font-medium text-white">{formatDateLabel(viewDate)}</p>
                {viewDate !== TODAY && (
                  <button onClick={() => setViewDate(TODAY)} className="text-xs text-accent hover:text-accent/70 transition-colors mt-0.5">
                    Volver a hoy
                  </button>
                )}
              </div>
              <button onClick={() => setViewDate(addDays(viewDate, 1))}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="flex items-start gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                <Flag size={15} className="text-accent" />
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold text-sm">To-Do del día</p>
                {dayTasks.length > 0 && (
                  <div className="mt-2">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted">{done.length}/{dayTasks.length} completadas</span>
                      <span className="text-accent">{donePercent}%</span>
                    </div>
                    <div className="w-full bg-panel rounded-full h-1.5">
                      <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${donePercent}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-2 mb-3">
              {Object.entries(PRIORITY_CONFIG).map(([key, cfg]) => (
                <button key={key} onClick={() => setPriority(key)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    priority === key ? `${cfg.bg} ${cfg.color}` : 'bg-panel text-muted hover:text-white'
                  }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${priority === key ? cfg.dot : 'bg-muted'}`} />
                  {cfg.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2 mb-4">
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTask()}
                placeholder="Nueva tarea..."
                className="flex-1 bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <button onClick={addTask} disabled={!newTitle.trim()}
                className="bg-accent hover:bg-accent-dim disabled:opacity-40 text-white px-4 py-2 rounded-lg">
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-1.5">
              {pending.map(t => {
                const cfg = PRIORITY_CONFIG[t.priority]
                return (
                  <div key={t.id} className="flex items-center gap-3 p-3 bg-panel rounded-xl border border-border/40/40 group">
                    <button onClick={() => toggleTask(t.id)} className="flex-shrink-0">
                      <Circle size={16} className="text-muted hover:text-accent transition-colors" />
                    </button>
                    <span className="flex-1 text-sm text-gray-100">{t.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color} flex-shrink-0`}>{cfg.label}</span>
                    <button onClick={() => removeTask(t.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all">
                      <X size={13} />
                    </button>
                  </div>
                )
              })}
              {pending.length === 0 && done.length === 0 && (
                <p className="text-muted text-xs text-center py-3">Sin tareas para este día.</p>
              )}
              {pending.length === 0 && done.length > 0 && (
                <p className="text-accent text-xs text-center py-2 font-medium">✓ ¡Todo completado!</p>
              )}
              {done.length > 0 && (
                <div className="mt-2 space-y-1">
                  {done.map(t => (
                    <div key={t.id} className="flex items-center gap-3 p-2.5 rounded-xl border border-border/20 group opacity-40 hover:opacity-60 transition-all">
                      <button onClick={() => toggleTask(t.id)} className="flex-shrink-0">
                        <CheckCircle2 size={16} className="text-accent" />
                      </button>
                      <span className="flex-1 text-sm text-muted line-through">{t.title}</span>
                      <button onClick={() => removeTask(t.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all">
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Weekly Goals */}
          <div className="bg-surface rounded-xl p-5 border border-border/50">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => navWeek(-1)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
                <ChevronLeft size={16} />
              </button>
              <div className="text-center">
                <p className="text-sm font-medium text-white">{getWeekLabel(viewWeek)}</p>
                {viewWeek !== WEEK_KEY && (
                  <button onClick={() => setViewWeek(WEEK_KEY)} className="text-xs text-accent hover:text-accent/70 transition-colors mt-0.5">
                    Volver a esta semana
                  </button>
                )}
                {isReadOnly && <p className="text-xs text-muted mt-0.5">Solo lectura</p>}
              </div>
              <button onClick={() => navWeek(1)}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-panel hover:bg-border text-muted hover:text-white transition-all">
                <ChevronRight size={16} />
              </button>
            </div>

            <SectionHeader icon={CheckCircle2} title="Objetivos de la semana"
              sub={weekGoals.length > 0 ? `${weekPct}% completado · ${weekDone}/${weekGoals.length}` : 'Sin objetivos'} />

            {IS_SUNDAY && viewWeek === WEEK_KEY && !archivePromptDone && weekGoals.length > 0 && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 mb-4">
                <p className="text-yellow-400 text-sm font-medium mb-1">Nueva semana</p>
                <p className="text-yellow-300/70 text-xs mb-3">¿Querés archivar esta lista? ({weekPct}% completada)</p>
                <div className="flex gap-2">
                  <button onClick={archiveWeek} className="bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 px-4 py-1.5 rounded-lg text-xs font-medium transition-all">Sí, archivar</button>
                  <button onClick={dismissArchive} className="text-muted hover:text-white text-xs px-3 py-1.5 transition-colors">Ahora no</button>
                </div>
              </div>
            )}

            {weekGoals.length > 0 && (
              <div className="mb-4">
                <div className="w-full bg-panel rounded-full h-1.5">
                  <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${weekPct}%` }} />
                </div>
              </div>
            )}

            {!isReadOnly && (
              <div className="flex gap-2 mb-4">
                <input value={newWeekTask} onChange={e => setNewWeekTask(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addWeekTask()}
                  placeholder="Objetivo para esta semana..."
                  className="flex-1 bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
                <button onClick={addWeekTask} disabled={!newWeekTask.trim()}
                  className="bg-accent hover:bg-accent-dim disabled:opacity-40 text-white px-4 py-2 rounded-lg">
                  <Plus size={18} />
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              {weekGoals.filter(t => !t.done).map(t => (
                <div key={t.id} className={`flex items-center gap-2.5 p-3 bg-panel rounded-xl border border-border/40/40 ${isReadOnly ? '' : 'group'}`}>
                  <button onClick={() => toggleWeekTask(t.id)} className="flex-shrink-0" disabled={isReadOnly}>
                    <Circle size={16} className={isReadOnly ? 'text-muted/50' : 'text-muted hover:text-accent transition-colors'} />
                  </button>
                  <span className="flex-1 text-sm text-gray-200">{t.title}</span>
                  {!isReadOnly && (
                    <button onClick={() => removeWeekTask(t.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all">
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
              {weekGoals.filter(t => t.done).map(t => (
                <div key={t.id} className={`flex items-center gap-2.5 p-2.5 rounded-xl border border-border/20 opacity-40 hover:opacity-60 transition-all ${isReadOnly ? '' : 'group'}`}>
                  <button onClick={() => toggleWeekTask(t.id)} className="flex-shrink-0" disabled={isReadOnly}>
                    <CheckCircle2 size={16} className="text-accent" />
                  </button>
                  <span className="flex-1 text-sm text-muted line-through">{t.title}</span>
                  {!isReadOnly && (
                    <button onClick={() => removeWeekTask(t.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all">
                      <X size={13} />
                    </button>
                  )}
                </div>
              ))}
              {weekGoals.length === 0 && (
                <p className="text-muted text-xs text-center py-3">
                  {isFuture ? 'Semana futura — podés planificar ya.' : isReadOnly ? 'Sin objetivos registrados.' : 'Sin objetivos para esta semana.'}
                </p>
              )}
            </div>

            {weekArchive.length > 0 && (
              <div className="mt-4 border-t border-border pt-4">
                <button onClick={() => setArchiveExpanded(!archiveExpanded)}
                  className="flex items-center gap-2 text-xs text-muted hover:text-white transition-colors w-full">
                  {archiveExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  {weekArchive.length} semana{weekArchive.length > 1 ? 's' : ''} archivada{weekArchive.length > 1 ? 's' : ''}
                </button>
                {archiveExpanded && (
                  <div className="mt-3 space-y-3">
                    {weekArchive.map(w => {
                      const start = new Date(w.weekStart + 'T12:00:00')
                      const end = new Date(w.weekStart + 'T12:00:00')
                      end.setDate(end.getDate() + 6)
                      const label = `${start.getDate()}/${start.getMonth()+1} – ${end.getDate()}/${end.getMonth()+1}`
                      return (
                        <div key={w.weekStart} className="bg-panel rounded-xl p-3 border border-border/40">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs text-white font-medium">Semana {label}</p>
                            <span className="text-xs text-accent">{w.completedPct}%</span>
                          </div>
                          <div className="w-full bg-surface rounded-full h-1 mb-2">
                            <div className="bg-accent/50 h-1 rounded-full" style={{ width: `${w.completedPct}%` }} />
                          </div>
                          <div className="space-y-1">
                            {w.tasks.map(t => (
                              <div key={t.id} className="flex items-center gap-2 text-xs">
                                {t.done ? <CheckCircle2 size={12} className="text-accent flex-shrink-0" /> : <Circle size={12} className="text-muted flex-shrink-0" />}
                                <span className={t.done ? 'text-muted line-through' : 'text-gray-300'}>{t.title}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Q2 Objectives */}
          <div className="bg-surface rounded-xl p-5 border border-border/50">
            <SectionHeader icon={Target} title="Objetivos Q2 — Abr·May·Jun"
              sub={q2goals.length > 0 ? `${q2Done}/${q2goals.length} completados` : 'Sin objetivos'} />

            {q2goals.length > 0 && (
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">Progreso Q2</span>
                  <span className="text-accent">{Math.round((q2Done / q2goals.length) * 100)}%</span>
                </div>
                <div className="w-full bg-panel rounded-full h-2">
                  <div className="bg-accent h-2 rounded-full transition-all" style={{ width: `${(q2Done / q2goals.length) * 100}%` }} />
                </div>
              </div>
            )}

            <div className="flex gap-2 mb-4">
              <input value={newQ2} onChange={e => setNewQ2(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addQ2() }}
                placeholder="Nuevo objetivo Q2..."
                className="flex-1 bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
              <select value={newQ2Cat} onChange={e => setNewQ2Cat(e.target.value)}
                className="bg-panel border border-border rounded-lg px-2 py-2 text-xs text-white outline-none">
                {Q2_CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <button onClick={addQ2} disabled={!newQ2.trim()}
                className="bg-accent/10 hover:bg-accent/20 disabled:opacity-40 text-accent px-3 py-2 rounded-lg transition-all">
                <Plus size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              {q2goals.map(g => (
                <div key={g.id} className="flex items-center gap-3 p-2.5 rounded-xl group hover:bg-panel/50 transition-all">
                  <button onClick={() => toggleQ2(g.id)} className="flex-shrink-0">
                    {g.status === 'done'
                      ? <CheckCircle2 size={17} className="text-accent" />
                      : <Circle size={17} className="text-muted hover:text-accent transition-colors" />}
                  </button>
                  <span className={`flex-1 text-sm ${g.status === 'done' ? 'line-through text-muted' : 'text-gray-100'}`}>
                    {g.title}
                  </span>
                  <span className="text-[10px] text-muted bg-panel px-2 py-0.5 rounded flex-shrink-0">{g.category}</span>
                  <button onClick={() => removeQ2(g.id)} className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all flex-shrink-0">
                    <X size={13} />
                  </button>
                </div>
              ))}
              {q2goals.length === 0 && <p className="text-muted text-xs text-center py-3">Sin objetivos Q2.</p>}
            </div>
          </div>
        </div>
      )}

      {/* ── JOURNAL ── */}
      {tab === 'journal' && <JournalTab />}

      {/* ── MOODBOARD ── */}
      {tab === 'moodboard' && <MoodboardTab />}
    </div>
  )
}
