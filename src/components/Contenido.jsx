import { useState, useRef } from 'react'
import { Film, Plus, X, Image } from 'lucide-react'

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
    <div
      onClick={() => ref.current?.click()}
      className={`cursor-pointer rounded-lg overflow-hidden border border-border/50 hover:border-accent/40 transition-all flex items-center justify-center bg-panel ${small ? 'w-16 h-16 flex-shrink-0' : 'w-full h-36'}`}
    >
      {value
        ? <img src={value} alt="thumb" className="w-full h-full object-cover" />
        : <Image size={small ? 16 : 24} className="text-muted" />
      }
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={handleFile} />
    </div>
  )
}

export default function Contenido() {
  // ── YouTube monthly ──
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

  // ── Reels weekly ──
  const [reelsData, setReelsData] = useLS(`contenido_reels_${WEEK_KEY}`, { checks: Array(7).fill(false) })
  const reelsDone = reelsData.checks.filter(Boolean).length

  const toggleReel = (i) => {
    const checks = [...reelsData.checks]
    checks[i] = !checks[i]
    setReelsData({ ...reelsData, checks })
  }

  // ── Carousels weekly ──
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
    const newEntry = { id: Date.now(), title: '', image: '', status: 'Idea' }
    const updated = { ...allCarousels, [WEEK_KEY]: [...weekCarousels, newEntry] }
    setAllCarousels(updated)
  }

  const updateCarousel = (id, field, val) => {
    const updated = {
      ...allCarousels,
      [WEEK_KEY]: weekCarousels.map(c => c.id === id ? { ...c, [field]: val } : c)
    }
    setAllCarousels(updated)
  }

  const removeCarousel = (id) => {
    const updated = { ...allCarousels, [WEEK_KEY]: weekCarousels.filter(c => c.id !== id) }
    setAllCarousels(updated)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8">
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-white">Contenido</h1>
        <p className="text-muted text-sm mt-1">{new Date().toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* ── YOUTUBE ── */}
      <div className="bg-surface rounded-xl p-5 border border-border space-y-5">
        <SectionHeader icon={Film} title="YouTube" sub={`${ytDone}/3 este mes`} />

        {/* 3/month checkbox tracker */}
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

        {/* Video Planner */}
        <div>
          <p className="text-xs text-muted uppercase tracking-wider mb-3">Video Planner</p>
          <div className="space-y-3">
            {ytCards.map((card, i) => (
              <div key={card.id} className="bg-panel rounded-xl border border-border/50 overflow-hidden">
                <div className="flex gap-3 p-3">
                  <ThumbnailUpload
                    value={card.thumbnail}
                    onChange={val => updateYtCard(card.id, 'thumbnail', val)}
                    small
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      value={card.title}
                      onChange={e => updateYtCard(card.id, 'title', e.target.value)}
                      placeholder={`Video ${i + 1} — Título...`}
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50"
                    />
                    <select
                      value={card.status}
                      onChange={e => updateYtCard(card.id, 'status', e.target.value)}
                      className={`text-xs px-3 py-1.5 rounded-lg border-0 outline-none cursor-pointer ${STATUS_COLORS[card.status] || 'text-muted bg-panel'}`}
                    >
                      {VIDEO_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── REELS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border">
        <SectionHeader icon={Film} title="Reels" sub={`${reelsDone}/7 esta semana`} />
        <div className="flex gap-2 flex-wrap">
          {reelsData.checks.map((checked, i) => (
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
              <div className="bg-accent h-1.5 rounded-full transition-all" style={{ width: `${(reelsDone / 7) * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* ── CAROUSELS ── */}
      <div className="bg-surface rounded-xl p-5 border border-border space-y-5">
        <SectionHeader icon={Film} title="Carruseles" sub={`${carouselDone}/2 esta semana`} />

        {/* 2/week checkbox tracker */}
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

        {/* Carousel Planner */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted uppercase tracking-wider">Carousel Planner</p>
            <button onClick={addCarousel}
              className="flex items-center gap-1.5 bg-accent/10 hover:bg-accent/20 text-accent px-3 py-1.5 rounded-lg text-xs transition-all">
              <Plus size={13} /> Nuevo
            </button>
          </div>

          {weekCarousels.length === 0 && (
            <p className="text-muted text-xs text-center py-4">Sin carruseles esta semana.</p>
          )}

          <div className="space-y-3">
            {weekCarousels.map(c => (
              <div key={c.id} className="bg-panel rounded-xl border border-border/50 overflow-hidden">
                <div className="flex gap-3 p-3">
                  <ThumbnailUpload
                    value={c.image}
                    onChange={val => updateCarousel(c.id, 'image', val)}
                    small
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      value={c.title}
                      onChange={e => updateCarousel(c.id, 'title', e.target.value)}
                      placeholder="Título del carrusel..."
                      className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-white placeholder-muted outline-none focus:border-accent/50"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        value={c.status}
                        onChange={e => updateCarousel(c.id, 'status', e.target.value)}
                        className={`text-xs px-3 py-1.5 rounded-lg border-0 outline-none cursor-pointer ${STATUS_COLORS[c.status] || 'text-muted bg-panel'}`}
                      >
                        {CAROUSEL_STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                      {c.status === 'Publicado' && (
                        <span className="text-xs text-accent bg-accent/10 px-2 py-0.5 rounded-full">Publicado ✓</span>
                      )}
                    </div>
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
