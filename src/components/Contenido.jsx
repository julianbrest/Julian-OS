import { useState, useRef } from 'react'
import { Film, Plus, X, Image, Calendar, Magnet, ChevronLeft, ChevronRight } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TODAY = new Date().toISOString().split('T')[0]
const MONTH_KEY = TODAY.slice(0, 7)

function getWeekStart(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}
const WEEK_KEY = getWeekStart(TODAY)

function navigateMonth(current, dir) {
  let [y, m] = current.split('-').map(Number)
  m += dir
  if (m > 12) { m -= 12; y++ }
  if (m < 1)  { m += 12; y-- }
  return `${y}-${String(m).padStart(2, '0')}`
}

function monthLabel(m) {
  const [y, mo] = m.split('-')
  return new Date(Number(y), Number(mo) - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })
}

function getWeeksOfMonth(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number)
  const firstDay = new Date(y, m - 1, 1)
  const lastDay = new Date(y, m, 0)
  const weeks = []
  let current = new Date(firstDay)
  const startDow = (current.getDay() + 6) % 7
  current.setDate(current.getDate() - startDow)
  while (current <= lastDay) {
    const weekEnd = new Date(current)
    weekEnd.setDate(weekEnd.getDate() + 6)
    if (weekEnd >= firstDay) {
      weeks.push(current.toISOString().split('T')[0])
    }
    current.setDate(current.getDate() + 7)
  }
  return weeks
}

function getWeekLabel(weekStr) {
  const start = new Date(weekStr + 'T12:00:00')
  const end = new Date(weekStr + 'T12:00:00')
  end.setDate(end.getDate() + 6)
  return `${start.getDate()}/${start.getMonth()+1} – ${end.getDate()}/${end.getMonth()+1}`
}

function getCalendarDays(yearMonth) {
  const [y, m] = yearMonth.split('-').map(Number)
  const firstDay = new Date(y, m - 1, 1)
  const lastDay = new Date(y, m, 0)
  const startDow = (firstDay.getDay() + 6) % 7
  const days = []
  for (let i = 0; i < startDow; i++) days.push(null)
  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(`${yearMonth}-${String(d).padStart(2, '0')}`)
  }
  return days
}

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

const VIDEO_STATUSES = ['Idea', 'Filmado', 'Editado', 'Publicado']
const CAROUSEL_STATUSES = ['Idea', 'Diseñando', 'Listo', 'Publicado']

const STATUS_COLORS = {
  'Idea':       'text-muted bg-panel',
  'Filmado':    'text-blue-400 bg-blue-500/10',
  'Editado':    'text-yellow-400 bg-yellow-500/10',
  'Diseñando':  'text-yellow-400 bg-yellow-500/10',
  'Listo':      'text-yellow-400 bg-yellow-500/10',
  'Publicado':  'text-accent bg-accent/10',
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => resolve(e.target.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function ThumbnailUpload({ value, onChange, small }) {
  const ref = useRef()
  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const b64 = await fileToBase64(file)
    onChange(b64)
  }
  return (
    <div onClick={() => ref.current?.click()}
      className={`cursor-pointer rounded-lg overflow-hidden border border-border/50 hover:border-accent/40 transition-all flex items-center justify-center bg-panel ${small ? 'w-16 h-16 flex-shrink-0' : 'w-full h-36'}`}>
      {value
        ? <img src={value} alt="thumb" className="w-full h-full object-cover" />
        : <Image size={small ? 16 : 24} className="text-muted" />
      }
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  )
}

const CAL_TYPE_CONFIG = {
  historias: { label: 'Historias', color: 'bg-pink-500',   textColor: 'text-pink-400',   bg: 'bg-pink-500/10' },
  carrusel:  { label: 'Carrusel',  color: 'bg-purple-500', textColor: 'text-purple-400', bg: 'bg-purple-500/10' },
  reels:     { label: 'Reels',     color: 'bg-red-500',    textColor: 'text-red-400',    bg: 'bg-red-500/10' },
  youtube:   { label: 'YouTube',   color: 'bg-yellow-500', textColor: 'text-yellow-400', bg: 'bg-yellow-500/10' },
}

// ── CONTEO TAB ──
function ConteoTab() {
  const [ytMonthly, setYtMonthly] = useLS(`contenido_yt_${MONTH_KEY}`, { checks: [false, false, false] })
  const [ytCards, setYtCards] = useLS(`contenido_yt_cards_${MONTH_KEY}`, [
    { id: 1, title: '', thumbnail: '', status: 'Idea' },
    { id: 2, title: '', thumbnail: '', status: 'Idea' },
    { id: 3, title: '', thumbnail: '', status: 'Idea' },
  ])
  const ytDone = ytMonthly.checks.filter(Boolean).length

  const toggleYt = (i) => {
    const checks = [...ytMonthly.checks]
    checks[i] = !checks[i]
    setYtMonthly({ ...ytMonthly, checks })
  }
  const updateYtCard = (id, field, val) =>
    setYtCards(ytCards.map(c => c.id === id ? { ...c, [field]: val } : c))

  // Reels — 15, weekly/monthly
  const [reelsView, setReelsView] = useState('semanal')
  const [reelsData, setReelsData] = useLS(`contenido_reels_${WEEK_KEY}`, { checks: Array(15).fill(false) })

  const getReelChecks = (data) => {
    const checks = data.checks || []
    while (checks.length < 15) checks.push(false)
    return checks.slice(0, 15)
  }
  const reelChecks = getReelChecks(reelsData)
  const reelsDone = reelChecks.filter(Boolean).length

  const toggleReel = (i) => {
    const checks = [...reelChecks]
    checks[i] = !checks[i]
    setReelsData({ ...reelsData, checks })
  }

  const weeksOfMonth = getWeeksOfMonth(MONTH_KEY)
  const monthlyReelSummary = weeksOfMonth.map(wk => {
    const raw = (() => {
      try { return JSON.parse(localStorage.getItem(`contenido_reels_${wk}`)) ?? { checks: [] } } catch { return { checks: [] } }
    })()
    const checks = getReelChecks(raw)
    return { weekStart: wk, done: checks.filter(Boolean).length }
  })
  const monthlyTotal = monthlyReelSummary.reduce((s, w) => s + w.done, 0)

  // Carousels
  const [carouselWeek, setCarouselWeek] = useLS(`contenido_carousel_checks_${WEEK_KEY}`, { checks: [false, false] })
  const [allCarousels, setAllCarousels] = useLS('contenido_carousels_all', {})
  const weekCarousels = allCarousels[WEEK_KEY] || []
  const carouselDone = carouselWeek.checks.filter(Boolean).length

  const toggleCarouselCheck = (i) => {
    const checks = [...carouselWeek.checks]
    checks[i] = !checks[i]
    setCarouselWeek({ ...carouselWeek, checks })
  }
  const addCarousel = () => {
    const updated = { ...allCarousels, [WEEK_KEY]: [...weekCarousels, { id: Date.now(), title: '', image: '', status: 'Idea' }] }
    setAllCarousels(updated)
  }
  const updateCarousel = (id, field, val) => {
    setAllCarousels({ ...allCarousels, [WEEK_KEY]: weekCarousels.map(c => c.id === id ? { ...c, [field]: val } : c) })
  }
  const removeCarousel = (id) => {
    setAllCarousels({ ...allCarousels, [WEEK_KEY]: weekCarousels.filter(c => c.id !== id) })
  }

  return (
    <div className="space-y-8">
      {/* YouTube */}
      <div className="bg-surface rounded-xl p-5 border border-border/50 space-y-5">
        <SectionHeader icon={Film} title="YouTube" sub={`${ytDone}/3 este mes`} />
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Videos del mes</p>
          <div className="flex gap-3">
            {ytMonthly.checks.map((checked, i) => (
              <button key={i} onClick={() => toggleYt(i)}
                className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${
                  checked ? 'bg-accent/10 border-accent/40 text-accent' : 'bg-panel border-border/50 text-muted hover:text-white'
                }`}>
                {checked ? '✓' : `Video ${i + 1}`}
              </button>
            ))}
          </div>
          {ytDone > 0 && (
            <div className="mt-2">
              <div className="w-full bg-panel rounded-full h-1.5">
                <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${(ytDone / 3) * 100}%` }} />
              </div>
            </div>
          )}
        </div>
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Video Planner</p>
          <div className="space-y-3">
            {ytCards.map((card, i) => (
              <div key={card.id} className="bg-panel rounded-xl border border-border/40/40 overflow-hidden">
                <div className="flex gap-3 p-3">
                  <ThumbnailUpload value={card.thumbnail} onChange={val => updateYtCard(card.id, 'thumbnail', val)} small />
                  <div className="flex-1 space-y-2">
                    <input value={card.title} onChange={e => updateYtCard(card.id, 'title', e.target.value)}
                      placeholder={`Video ${i + 1} — Título...`}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
                    <select value={card.status} onChange={e => updateYtCard(card.id, 'status', e.target.value)}
                      className={`text-xs px-3 py-1.5 rounded-lg border-0 outline-none cursor-pointer ${STATUS_COLORS[card.status] || 'text-muted bg-panel'}`}>
                      {VIDEO_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reels */}
      <div className="bg-surface rounded-xl p-5 border border-border/50">
        <div className="flex items-start justify-between mb-4">
          <SectionHeader icon={Film} title="Reels"
            sub={reelsView === 'semanal' ? `${reelsDone}/15 esta semana` : `${monthlyTotal} reels este mes`} />
          <div className="flex gap-1 bg-panel rounded-xl p-1 border border-border/50 flex-shrink-0">
            {['semanal', 'mensual'].map(v => (
              <button key={v} onClick={() => setReelsView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  reelsView === v ? 'bg-accent/10 text-accent' : 'text-muted hover:text-white'
                }`}>
                {v.charAt(0).toUpperCase() + v.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {reelsView === 'semanal' ? (
          <>
            <div className="flex gap-2 flex-wrap">
              {reelChecks.map((checked, i) => (
                <button key={i} onClick={() => toggleReel(i)}
                  className={`w-10 h-10 rounded-lg border text-sm font-medium transition-all ${
                    checked ? 'bg-accent/10 border-accent/40 text-accent' : 'bg-panel border-border/50 text-muted hover:text-white'
                  }`}>
                  {checked ? '✓' : i + 1}
                </button>
              ))}
            </div>
            {reelsDone > 0 && (
              <div className="mt-3">
                <div className="w-full bg-panel rounded-full h-1.5">
                  <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${(reelsDone / 15) * 100}%` }} />
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-3">
            {monthlyReelSummary.map(w => (
              <div key={w.weekStart} className="flex items-center gap-3">
                <span className="text-xs text-muted w-28 flex-shrink-0">{getWeekLabel(w.weekStart)}</span>
                <div className="flex-1 bg-panel rounded-full h-2">
                  <div className="bg-accent h-2 rounded-full transition-all" style={{ width: `${Math.min((w.done / 15) * 100, 100)}%` }} />
                </div>
                <span className="text-xs text-white w-10 text-right flex-shrink-0">{w.done}/15</span>
              </div>
            ))}
            <p className="text-xs text-muted pt-1">Total del mes: <span className="text-white font-medium">{monthlyTotal}</span> reels</p>
          </div>
        )}
      </div>

      {/* Carousels */}
      <div className="bg-surface rounded-xl p-5 border border-border/50 space-y-5">
        <SectionHeader icon={Film} title="Carruseles" sub={`${carouselDone}/2 esta semana`} />
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Carruseles de la semana</p>
          <div className="flex gap-3">
            {carouselWeek.checks.map((checked, i) => (
              <button key={i} onClick={() => toggleCarouselCheck(i)}
                className={`flex-1 py-3 rounded-xl border text-sm font-medium transition-all ${
                  checked ? 'bg-accent/10 border-accent/40 text-accent' : 'bg-panel border-border/50 text-muted hover:text-white'
                }`}>
                {checked ? '✓' : `Carrusel ${i + 1}`}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted uppercase tracking-wider">Carousel Planner</p>
            <button onClick={addCarousel}
              className="flex items-center gap-1.5 bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all">
              <Plus size={13} /> Nuevo
            </button>
          </div>
          {weekCarousels.length === 0 && <p className="text-muted text-xs text-center py-4">Sin carruseles esta semana.</p>}
          <div className="space-y-3">
            {weekCarousels.map(c => (
              <div key={c.id} className="bg-panel rounded-xl border border-border/40/40 overflow-hidden">
                <div className="flex gap-3 p-3">
                  <ThumbnailUpload value={c.image} onChange={val => updateCarousel(c.id, 'image', val)} small />
                  <div className="flex-1 space-y-2">
                    <input value={c.title} onChange={e => updateCarousel(c.id, 'title', e.target.value)}
                      placeholder="Título del carrusel..."
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
                    <select value={c.status} onChange={e => updateCarousel(c.id, 'status', e.target.value)}
                      className={`text-xs px-3 py-1.5 rounded-lg border-0 outline-none cursor-pointer ${STATUS_COLORS[c.status] || 'text-muted bg-panel'}`}>
                      {CAROUSEL_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <button onClick={() => removeCarousel(c.id)} className="text-muted hover:text-red-400 transition-colors flex-shrink-0">
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── CALENDAR TAB ──
function CalendarioTab() {
  const [calMonth, setCalMonth] = useState(MONTH_KEY)
  const [calType, setCalType] = useState('historias')
  const [calData, setCalData] = useLS('contenido_cal', {})
  const [selectedDay, setSelectedDay] = useState(null)
  const [newEntryText, setNewEntryText] = useState('')

  const days = getCalendarDays(calMonth)
  const DOW_LABELS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do']

  const getDayEntries = (date, type) => {
    return (calData[date] && calData[date][type]) || []
  }

  const addEntry = () => {
    if (!newEntryText.trim() || !selectedDay) return
    const existing = calData[selectedDay] || {}
    const typeEntries = existing[calType] || []
    const updated = {
      ...calData,
      [selectedDay]: {
        ...existing,
        [calType]: [...typeEntries, { id: Date.now(), text: newEntryText.trim() }]
      }
    }
    setCalData(updated)
    setNewEntryText('')
  }

  const removeEntry = (date, type, id) => {
    const existing = calData[date] || {}
    const typeEntries = (existing[type] || []).filter(e => e.id !== id)
    setCalData({ ...calData, [date]: { ...existing, [type]: typeEntries } })
  }

  const getDayDots = (date) => {
    const d = calData[date] || {}
    return Object.entries(CAL_TYPE_CONFIG)
      .filter(([key]) => (d[key] || []).length > 0)
      .map(([key, cfg]) => ({ key, color: cfg.color, count: d[key].length }))
  }

  const selectedEntries = selectedDay ? getDayEntries(selectedDay, calType) : []
  const selectedDayAllEntries = selectedDay ? (calData[selectedDay] || {}) : {}

  return (
    <div className="space-y-4">
      {/* Month navigator */}
      <div className="flex items-center justify-between bg-surface rounded-xl px-4 py-3 border border-border">
        <button onClick={() => { setCalMonth(navigateMonth(calMonth, -1)); setSelectedDay(null) }}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-panel text-muted hover:text-white transition-all">
          <ChevronLeft size={16} />
        </button>
        <p className="text-sm font-medium text-white capitalize">{monthLabel(calMonth)}</p>
        <button onClick={() => { setCalMonth(navigateMonth(calMonth, 1)); setSelectedDay(null) }}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-panel text-muted hover:text-white transition-all">
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Content type tabs */}
      <div className="flex gap-1 bg-surface rounded-xl p-1 border border-border overflow-x-auto">
        {[...Object.entries(CAL_TYPE_CONFIG), ['general', { label: 'General', textColor: 'text-white', bg: 'bg-white/10' }]].map(([key, cfg]) => (
          <button key={key} onClick={() => { setCalType(key); setSelectedDay(null) }}
            className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              calType === key ? `${cfg.bg} ${cfg.textColor}` : 'text-muted hover:text-white'
            }`}>
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="bg-surface rounded-xl p-4 border border-border">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {DOW_LABELS.map(d => (
            <div key={d} className="text-center text-xs text-muted py-1">{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days.map((date, i) => {
            if (!date) return <div key={`empty-${i}`} />
            const dots = getDayDots(date)
            const dayNum = Number(date.split('-')[2])
            const isToday = date === TODAY
            const isSelected = date === selectedDay
            const typeEntries = calType !== 'general' ? getDayEntries(date, calType) : []
            const hasContent = calType === 'general' ? dots.length > 0 : typeEntries.length > 0

            return (
              <button key={date} onClick={() => setSelectedDay(isSelected ? null : date)}
                className={`relative aspect-square rounded-lg flex flex-col items-center justify-start pt-1 text-xs transition-all ${
                  isSelected ? 'bg-accent/20 border border-accent/50' :
                  isToday ? 'bg-accent/5 border border-accent/20' :
                  'hover:bg-panel border border-transparent'
                }`}>
                <span className={`font-medium ${isToday ? 'text-accent' : isSelected ? 'text-white' : 'text-gray-300'}`}>
                  {dayNum}
                </span>
                {calType === 'general' ? (
                  <div className="flex flex-wrap gap-0.5 mt-0.5 justify-center">
                    {dots.slice(0, 4).map(dot => (
                      <span key={dot.key} className={`w-1 h-1 rounded-full ${dot.color}`} />
                    ))}
                  </div>
                ) : (
                  typeEntries.length > 0 && (
                    <span className={`text-[9px] font-bold mt-0.5 ${CAL_TYPE_CONFIG[calType]?.textColor || 'text-accent'}`}>
                      {typeEntries.length}
                    </span>
                  )
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Day detail panel */}
      {selectedDay && (
        <div className="bg-surface rounded-xl p-4 border border-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">
                {new Date(selectedDay + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
              {calType !== 'general' && (
                <p className={`text-xs mt-0.5 ${CAL_TYPE_CONFIG[calType]?.textColor || 'text-accent'}`}>
                  {CAL_TYPE_CONFIG[calType]?.label}
                </p>
              )}
            </div>
            <button onClick={() => setSelectedDay(null)} className="text-muted hover:text-white transition-colors">
              <X size={16} />
            </button>
          </div>

          {calType === 'general' ? (
            <div className="space-y-3">
              {Object.entries(CAL_TYPE_CONFIG).map(([key, cfg]) => {
                const entries = getDayEntries(selectedDay, key)
                if (entries.length === 0) return null
                return (
                  <div key={key}>
                    <p className={`text-xs font-medium mb-1.5 ${cfg.textColor}`}>{cfg.label}</p>
                    <div className="space-y-1.5">
                      {entries.map(e => (
                        <div key={e.id} className={`flex items-start gap-2 p-2.5 rounded-lg ${cfg.bg} group`}>
                          <p className="flex-1 text-xs text-white">{e.text}</p>
                          <button onClick={() => removeEntry(selectedDay, key, e.id)}
                            className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all flex-shrink-0">
                            <X size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
              {Object.keys(selectedDayAllEntries).length === 0 && (
                <p className="text-xs text-muted text-center py-2">Sin contenido este día.</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                {selectedEntries.map(e => (
                  <div key={e.id} className={`flex items-start gap-2 p-2.5 rounded-lg ${CAL_TYPE_CONFIG[calType]?.bg || 'bg-panel'} group`}>
                    <p className="flex-1 text-xs text-white">{e.text}</p>
                    <button onClick={() => removeEntry(selectedDay, calType, e.id)}
                      className="opacity-0 group-hover:opacity-100 text-muted hover:text-red-400 transition-all flex-shrink-0">
                      <X size={11} />
                    </button>
                  </div>
                ))}
                {selectedEntries.length === 0 && (
                  <p className="text-xs text-muted">Sin entradas. Agregá una abajo.</p>
                )}
              </div>
              <div className="flex gap-2">
                <input value={newEntryText} onChange={e => setNewEntryText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addEntry()}
                  placeholder={`Agregar ${CAL_TYPE_CONFIG[calType]?.label || 'contenido'}...`}
                  className="flex-1 bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
                <button onClick={addEntry} disabled={!newEntryText.trim()}
                  className="bg-accent hover:bg-accent-dim disabled:opacity-40 text-white px-3 py-2 rounded-lg">
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ── LEAD MAGNETS TAB ──
function LeadMagnetsTab() {
  const [magnets, setMagnets] = useLS('contenido_lead_magnets', [])
  const [showForm, setShowForm] = useState(false)
  const [newMagnet, setNewMagnet] = useState({ title: '', description: '', type: 'PDF', status: 'active' })
  const [expandedId, setExpandedId] = useState(null)

  const TYPES = ['PDF', 'Video', 'Template', 'Checklist', 'Webinar', 'Otro']

  const addMagnet = () => {
    if (!newMagnet.title.trim()) return
    setMagnets([...magnets, { ...newMagnet, id: Date.now() }])
    setNewMagnet({ title: '', description: '', type: 'PDF', status: 'active' })
    setShowForm(false)
  }

  const removeMagnet = (id) => setMagnets(magnets.filter(m => m.id !== id))
  const toggleStatus = (id) => setMagnets(magnets.map(m => m.id === id ? { ...m, status: m.status === 'active' ? 'draft' : 'active' } : m))
  const updateMagnet = (id, field, val) => setMagnets(magnets.map(m => m.id === id ? { ...m, [field]: val } : m))

  const active = magnets.filter(m => m.status === 'active').length

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white font-semibold text-sm">Lead Magnets</h2>
          <p className="text-muted text-xs mt-0.5">{magnets.length} total · {active} activos</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition-all">
          <Plus size={14} /> Agregar
        </button>
      </div>

      {showForm && (
        <div className="bg-surface rounded-xl p-4 border border-border space-y-3">
          <input value={newMagnet.title} onChange={e => setNewMagnet({...newMagnet, title: e.target.value})}
            placeholder="Nombre del lead magnet"
            className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
          <textarea value={newMagnet.description} onChange={e => setNewMagnet({...newMagnet, description: e.target.value})}
            placeholder="Descripción..."
            rows={2}
            className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50" />
          <div className="grid grid-cols-2 gap-3">
            <select value={newMagnet.type} onChange={e => setNewMagnet({...newMagnet, type: e.target.value})}
              className="bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            <select value={newMagnet.status} onChange={e => setNewMagnet({...newMagnet, status: e.target.value})}
              className="bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
              <option value="active">Activo</option>
              <option value="draft">Borrador</option>
            </select>
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="px-3 py-1.5 text-xs text-muted hover:text-white">Cancelar</button>
            <button onClick={addMagnet} className="bg-accent text-white px-4 py-1.5 rounded-lg text-xs font-medium">Guardar</button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {magnets.map(m => (
          <div key={m.id} className="bg-surface rounded-xl border border-border overflow-hidden">
            <div className="flex items-center gap-3 p-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-white">{m.title}</span>
                  <span className="text-[10px] bg-panel text-muted px-2 py-0.5 rounded">{m.type}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded ${m.status === 'active' ? 'bg-accent/10 text-accent' : 'bg-panel text-muted'}`}>
                    {m.status === 'active' ? 'Activo' : 'Borrador'}
                  </span>
                </div>
                {m.description && (
                  <p className="text-xs text-muted mt-0.5 truncate">{m.description}</p>
                )}
              </div>
              <button onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
                className="text-muted hover:text-white transition-colors text-xs">
                {expandedId === m.id ? '▲' : '▼'}
              </button>
              <button onClick={() => removeMagnet(m.id)} className="text-muted hover:text-red-400 transition-colors">
                <X size={13} />
              </button>
            </div>

            {expandedId === m.id && (
              <div className="border-t border-border px-4 pb-3 pt-3 space-y-3">
                <div>
                  <label className="text-xs text-muted block mb-1">Nombre</label>
                  <input value={m.title} onChange={e => updateMagnet(m.id, 'title', e.target.value)}
                    className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-accent/50" />
                </div>
                <div>
                  <label className="text-xs text-muted block mb-1">Descripción</label>
                  <textarea value={m.description || ''} onChange={e => updateMagnet(m.id, 'description', e.target.value)}
                    rows={3}
                    className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none resize-none focus:border-accent/50" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-muted block mb-1">Tipo</label>
                    <select value={m.type} onChange={e => updateMagnet(m.id, 'type', e.target.value)}
                      className="w-full bg-panel border border-border rounded-lg px-3 py-2 text-sm text-white outline-none">
                      {TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-muted block mb-1">Estado</label>
                    <button onClick={() => toggleStatus(m.id)}
                      className={`w-full py-2 rounded-lg text-xs font-medium transition-all ${m.status === 'active' ? 'bg-accent/10 text-accent' : 'bg-panel text-muted'}`}>
                      {m.status === 'active' ? 'Activo' : 'Borrador'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        {magnets.length === 0 && (
          <div className="bg-surface rounded-xl border border-border border-dashed p-8 text-center">
            <Magnet size={24} className="text-muted mx-auto mb-2" />
            <p className="text-muted text-sm">Sin lead magnets. Agregá el primero.</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ── MAIN ──
export default function Contenido() {
  const [tab, setTab] = useState('conteo')

  const SUB_TABS = [
    { id: 'conteo',     label: 'Conteo',       Icon: Film },
    { id: 'calendario', label: 'Calendario',   Icon: Calendar },
    { id: 'leadmagnets', label: 'Lead Magnets', Icon: Magnet },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-white">Contenido</h1>
        <p className="text-muted text-sm mt-1">{new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</p>
      </div>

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

      {tab === 'conteo' && <ConteoTab />}
      {tab === 'calendario' && <CalendarioTab />}
      {tab === 'leadmagnets' && <LeadMagnetsTab />}
    </div>
  )
}
