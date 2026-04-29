import { useState } from 'react'
import { Library, Plus, X, ExternalLink, Image } from 'lucide-react'

const useLS = (key, def) => {
  const [val, setVal] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? def } catch { return def }
  })
  const set = (v) => { setVal(v); localStorage.setItem(key, JSON.stringify(v)) }
  return [val, set]
}

const TYPES = ['Video', 'Artículo', 'Podcast', 'Otro']
const CATEGORIES = ['Inspo', 'Educación', 'Negocio', 'Filmmaking', 'Personal']
const STATUSES = ['Por consumir', 'Ya consumido']

const TYPE_COLORS = {
  'Video':    'text-red-400 bg-red-500/10',
  'Artículo': 'text-blue-400 bg-blue-500/10',
  'Podcast':  'text-purple-400 bg-purple-500/10',
  'Otro':     'text-muted bg-panel',
}

const CAT_COLORS = {
  'Inspo':       'text-pink-400 bg-pink-500/10',
  'Educación':   'text-blue-400 bg-blue-500/10',
  'Negocio':     'text-yellow-400 bg-yellow-500/10',
  'Filmmaking':  'text-orange-400 bg-orange-500/10',
  'Personal':    'text-accent bg-accent/10',
}

function getYoutubeId(url) {
  if (!url) return null
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ]
  for (const p of patterns) {
    const m = url.match(p)
    if (m) return m[1]
  }
  return null
}

function ItemCard({ item, onDelete, onToggleStatus }) {
  const ytId = getYoutubeId(item.url)
  const thumb = ytId
    ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
    : null

  const consumed = item.status === 'Ya consumido'

  return (
    <div
      className={`bg-surface rounded-xl border overflow-hidden transition-all ${consumed ? 'border-border/30 opacity-70' : 'border-border hover:border-accent/30'}`}
    >
      {/* Thumbnail */}
      <div
        className="w-full h-36 bg-panel flex items-center justify-center cursor-pointer relative overflow-hidden"
        onClick={() => item.url && window.open(item.url, '_blank')}
      >
        {thumb ? (
          <img src={thumb} alt={item.title} className="w-full h-full object-cover" />
        ) : (
          <Image size={28} className="text-muted/50" />
        )}
        {item.url && (
          <div className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-all flex items-center justify-center opacity-0 hover:opacity-100">
            <ExternalLink size={20} className="text-white" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className={`text-sm font-medium leading-snug ${consumed ? 'text-muted line-through' : 'text-white'}`}>
            {item.title || <span className="text-muted italic">Sin título</span>}
          </p>
          <button onClick={() => onDelete(item.id)} className="text-muted hover:text-red-400 transition-colors flex-shrink-0 mt-0.5">
            <X size={13} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${TYPE_COLORS[item.type] || 'text-muted bg-panel'}`}>
            {item.type}
          </span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${CAT_COLORS[item.category] || 'text-muted bg-panel'}`}>
            {item.category}
          </span>
        </div>

        {item.notes && (
          <p className="text-xs text-muted leading-relaxed">{item.notes}</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <span className="text-[10px] text-muted">
            {new Date(item.dateAdded).toLocaleDateString('es-AR', { day:'numeric', month:'short' })}
          </span>
          <button
            onClick={() => onToggleStatus(item.id)}
            className={`text-[10px] px-2.5 py-1 rounded-full transition-all ${consumed ? 'bg-accent/10 text-accent' : 'bg-panel text-muted hover:text-white'}`}
          >
            {consumed ? 'Consumido ✓' : 'Por consumir'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Biblioteca() {
  const [items, setItems] = useLS('biblioteca_items', [])
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterCat, setFilterCat] = useState('all')

  const [newItem, setNewItem] = useState({
    title: '', url: '', type: 'Video', category: 'Inspo', notes: '', status: 'Por consumir'
  })

  const addItem = () => {
    if (!newItem.title.trim() && !newItem.url.trim()) return
    setItems([...items, { ...newItem, id: Date.now(), dateAdded: new Date().toISOString() }])
    setNewItem({ title: '', url: '', type: 'Video', category: 'Inspo', notes: '', status: 'Por consumir' })
    setShowForm(false)
  }

  const deleteItem = (id) => setItems(items.filter(i => i.id !== id))

  const toggleStatus = (id) => {
    setItems(items.map(i =>
      i.id === id ? { ...i, status: i.status === 'Ya consumido' ? 'Por consumir' : 'Ya consumido' } : i
    ))
  }

  const filtered = items.filter(i => {
    if (filterStatus !== 'all' && i.status !== filterStatus) return false
    if (filterCat !== 'all' && i.category !== filterCat) return false
    return true
  })

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Biblioteca</h1>
          <p className="text-muted text-sm mt-1">{items.length} recursos guardados</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="bg-accent hover:bg-accent-dim text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-all">
          <Plus size={16} /> Agregar
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="bg-surface rounded-xl p-5 border border-border/50 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <input value={newItem.title} onChange={e => setNewItem({...newItem, title: e.target.value})}
              placeholder="Título..."
              className="bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
            <input value={newItem.url} onChange={e => setNewItem({...newItem, url: e.target.value})}
              placeholder="URL (YouTube, artículo, etc.)"
              className="bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select value={newItem.type} onChange={e => setNewItem({...newItem, type: e.target.value})}
              className="bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white outline-none">
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
            <select value={newItem.category} onChange={e => setNewItem({...newItem, category: e.target.value})}
              className="bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white outline-none">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={newItem.status} onChange={e => setNewItem({...newItem, status: e.target.value})}
              className="bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white outline-none">
              {STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <textarea value={newItem.notes} onChange={e => setNewItem({...newItem, notes: e.target.value})}
            placeholder="Notas opcionales..."
            rows={2}
            className="w-full bg-panel border border-border rounded-lg px-3 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent/50 resize-none" />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-muted hover:text-white">Cancelar</button>
            <button onClick={addItem} className="bg-accent text-white px-5 py-2 rounded-lg text-sm font-medium">Guardar</button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-5">
        <div className="flex gap-1.5">
          <button onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs transition-all ${filterStatus === 'all' ? 'bg-accent/10 text-accent' : 'bg-surface text-muted hover:text-white border border-border'}`}>
            Todos
          </button>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilterStatus(filterStatus === s ? 'all' : s)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${filterStatus === s ? 'bg-accent/10 text-accent' : 'bg-surface text-muted hover:text-white border border-border'}`}>
              {s}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setFilterCat(filterCat === c ? 'all' : c)}
              className={`px-3 py-1.5 rounded-lg text-xs transition-all ${filterCat === c ? `${CAT_COLORS[c]}` : 'bg-surface text-muted hover:text-white border border-border'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Library size={40} className="text-muted/30 mx-auto mb-3" />
          <p className="text-muted text-sm">
            {items.length === 0 ? 'Tu biblioteca está vacía. Agrega tu primer recurso.' : 'Sin resultados para estos filtros.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded)).map(item => (
            <ItemCard key={item.id} item={item} onDelete={deleteItem} onToggleStatus={toggleStatus} />
          ))}
        </div>
      )}
    </div>
  )
}
