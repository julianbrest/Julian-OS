import { useState, useEffect } from 'react'
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react'

const TODAY = new Date().toISOString().split('T')[0]

function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().split('T')[0]
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const isToday = dateStr === TODAY
  const isYesterday = dateStr === addDays(TODAY, -1)
  if (isToday) return 'Hoy · ' + d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  if (isYesterday) return 'Ayer · ' + d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })
  return d.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

function getEntryKey(date) {
  return `journal_entry_${date}`
}

function loadEntry(date) {
  try { return localStorage.getItem(getEntryKey(date)) || '' } catch { return '' }
}

function saveEntry(date, text) {
  try { localStorage.setItem(getEntryKey(date), text) } catch {}
}

function getAllEntryDates() {
  try {
    return Object.keys(localStorage)
      .filter(k => k.startsWith('journal_entry_'))
      .map(k => k.replace('journal_entry_', ''))
      .filter(d => d)
      .sort((a, b) => b.localeCompare(a))
  } catch { return [] }
}

export default function Journaling() {
  const [viewDate, setViewDate] = useState(TODAY)
  const [text, setText] = useState(() => loadEntry(TODAY))
  const [saved, setSaved] = useState(false)
  const [entryDates, setEntryDates] = useState(getAllEntryDates)

  // Load entry when date changes
  useEffect(() => {
    const existing = loadEntry(viewDate)
    setText(existing)
    setSaved(false)
  }, [viewDate])

  const handleSave = () => {
    if (!text.trim()) return
    saveEntry(viewDate, text)
    setSaved(true)
    setEntryDates(getAllEntryDates())
  }

  const handleTextChange = (val) => {
    setText(val)
    setSaved(false)
  }

  const isFuture = viewDate > TODAY

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Journal</h1>
        <p className="text-muted text-sm mt-1">{entryDates.length} entradas guardadas</p>
      </div>

      {/* ── DATE NAVIGATION ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <div className="flex items-center justify-between mb-5">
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

        <div className="flex items-center gap-2 mb-3">
          <BookOpen size={14} className="text-accent" />
          <p className="text-sm text-white font-medium">
            {loadEntry(viewDate) && !saved ? 'Entrada guardada — editando' : isFuture ? 'Entrada futura' : 'Escribí algo...'}
          </p>
          {saved && <span className="text-xs text-accent ml-auto">Guardado ✓</span>}
          {loadEntry(viewDate) && !saved && <span className="text-xs text-muted ml-auto">Sin guardar</span>}
        </div>

        <textarea
          value={text}
          onChange={e => handleTextChange(e.target.value)}
          placeholder={isFuture ? 'Podés planificar el día...' : '¿Cómo estuvo el día? ¿Qué pensás? ¿Qué aprendiste?'}
          rows={12}
          className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-sm text-white placeholder-muted outline-none focus:border-accent/50 resize-none leading-relaxed"
        />

        <div className="flex items-center justify-between mt-3">
          <span className="text-xs text-muted">{text.length} caracteres</span>
          <button
            onClick={handleSave}
            disabled={!text.trim()}
            className="bg-accent hover:bg-accent-dim disabled:opacity-40 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all"
          >
            {saved ? 'Guardado ✓' : 'Guardar'}
          </button>
        </div>
      </div>

      {/* ── PAST ENTRIES ── */}
      {entryDates.filter(d => d !== viewDate).length > 0 && (
        <div className="bg-surface rounded-xl p-5 border border-border">
          <p className="text-xs text-muted uppercase tracking-wider mb-4">Entradas anteriores</p>
          <div className="space-y-2">
            {entryDates.filter(d => d !== viewDate).slice(0, 10).map(date => {
              const preview = loadEntry(date)
              return (
                <button key={date} onClick={() => setViewDate(date)}
                  className="w-full text-left p-3 bg-panel rounded-xl border border-border/50 hover:border-accent/30 transition-all group">
                  <p className="text-xs text-accent mb-1 group-hover:text-accent/80">
                    {formatDateLabel(date)}
                  </p>
                  <p className="text-xs text-muted truncate">{preview.slice(0, 100)}</p>
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
