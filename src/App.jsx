import { useState } from 'react'
import { User, Briefcase, GraduationCap, Dumbbell, BookOpen, DollarSign, Film, Library, Menu, X } from 'lucide-react'
import Personal from './components/Personal'
import Trabajo from './components/Trabajo'
import Coaching from './components/Coaching'
import Fitness from './components/Fitness'
import Journaling from './components/Journaling'
import Dinero from './components/Dinero'
import Contenido from './components/Contenido'
import Biblioteca from './components/Biblioteca'

const TABS = [
  { id: 'personal',   label: 'Personal',   Icon: User },
  { id: 'trabajo',    label: 'Trabajo',    Icon: Briefcase },
  { id: 'coaching',   label: 'Coaching',   Icon: GraduationCap },
  { id: 'fitness',    label: 'Fitness',    Icon: Dumbbell },
  { id: 'contenido',  label: 'Contenido',  Icon: Film },
  { id: 'journaling', label: 'Journal',    Icon: BookOpen },
  { id: 'dinero',     label: 'Dinero',     Icon: DollarSign },
  { id: 'biblioteca', label: 'Biblioteca', Icon: Library },
]

const MOBILE_TABS = ['personal', 'trabajo', 'contenido', 'dinero', 'journaling']

export default function App() {
  const [active, setActive] = useState('personal')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const COMPONENTS = {
    personal:   <Personal />,
    trabajo:    <Trabajo />,
    coaching:   <Coaching />,
    fitness:    <Fitness />,
    contenido:  <Contenido />,
    journaling: <Journaling />,
    dinero:     <Dinero />,
    biblioteca: <Biblioteca />,
  }

  return (
    <div className="flex h-screen overflow-hidden bg-base">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-56 bg-surface border-r border-border flex-shrink-0">
        <div className="px-5 py-6 border-b border-border">
          <h1 className="text-white font-bold text-lg tracking-tight">Julian OS</h1>
          <p className="text-muted text-xs mt-0.5">Personal Dashboard</p>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setActive(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                active === id ? 'bg-accent/10 text-accent font-medium' : 'text-muted hover:text-white hover:bg-panel'
              }`}>
              <Icon size={16} />
              {label}
            </button>
          ))}
        </nav>
        <div className="px-5 py-4 border-t border-border">
          <p className="text-muted text-xs">v2.0 · {new Date().getFullYear()}</p>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-surface border-b border-border flex items-center justify-between px-4 py-3">
        <h1 className="text-white font-bold text-base tracking-tight">Julian OS</h1>
        <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="text-muted">
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile nav overlay */}
      {mobileNavOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-base/97 pt-14">
          <nav className="px-4 py-6 space-y-1">
            {TABS.map(({ id, label, Icon }) => (
              <button key={id} onClick={() => { setActive(id); setMobileNavOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
                  active === id ? 'bg-accent/10 text-accent font-medium' : 'text-muted'
                }`}>
                <Icon size={18} />
                {label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 overflow-y-auto md:pt-0 pt-14 pb-20 md:pb-0">
        {COMPONENTS[active]}
      </main>

      {/* Bottom nav — mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-surface border-t border-border flex justify-around px-2 py-2">
        {TABS.filter(t => MOBILE_TABS.includes(t.id)).map(({ id, label, Icon }) => (
          <button key={id} onClick={() => setActive(id)}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg transition-all ${
              active === id ? 'text-accent' : 'text-muted'
            }`}>
            <Icon size={18} />
            <span className="text-[9px]">{label}</span>
          </button>
        ))}
        <button onClick={() => setMobileNavOpen(true)}
          className="flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-muted">
          <Menu size={18} />
          <span className="text-[9px]">Más</span>
        </button>
      </nav>
    </div>
  )
}
