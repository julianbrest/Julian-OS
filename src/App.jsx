import { useState } from 'react'
import { User, Briefcase, GraduationCap, DollarSign, Film, Library, Menu, X,
         LayoutDashboard, ChevronRight } from 'lucide-react'
import Personal from './components/Personal'
import Trabajo from './components/Trabajo'
import Coaching from './components/Coaching'
import Contenido from './components/Contenido'
import Dinero from './components/Dinero'
import Biblioteca from './components/Biblioteca'

const TABS = [
  { id: 'personal',    label: 'Personal',    Icon: User },
  { id: 'trabajo',     label: 'Trabajo',     Icon: Briefcase },
  { id: 'coaching',    label: 'Coaching',    Icon: GraduationCap },
  { id: 'contenido',   label: 'Contenido',   Icon: Film },
  { id: 'dinero',      label: 'Dinero',      Icon: DollarSign },
  { id: 'biblioteca',  label: 'Biblioteca',  Icon: Library },
]

const MOBILE_TABS = ['personal', 'trabajo', 'coaching', 'contenido', 'dinero']

const COMPONENTS = {
  personal:   <Personal />,
  trabajo:    <Trabajo />,
  coaching:   <Coaching />,
  contenido:  <Contenido />,
  dinero:     <Dinero />,
  biblioteca: <Biblioteca />,
}

export default function App() {
  const [active, setActive] = useState('personal')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const currentTab = TABS.find(t => t.id === active)

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#0b0b0b' }}>

      {/* ── SIDEBAR DESKTOP ── */}
      <aside
        className="hidden md:flex flex-col flex-shrink-0 overflow-hidden"
        style={{ width: 232, background: '#111111', borderRight: '1px solid #1e1e1e' }}
      >
        {/* Logo mark */}
        <div className="px-5 py-6" style={{ borderBottom: '1px solid #1e1e1e' }}>
          <div className="flex items-center gap-3">
            {/* Orange square logo mark */}
            <div
              className="flex items-center justify-center flex-shrink-0 rounded-xl"
              style={{
                width: 36, height: 36,
                background: 'linear-gradient(135deg, #fb923c 0%, #f97316 60%, #ea6c00 100%)',
                boxShadow: '0 4px 16px rgba(249,115,22,0.35)',
              }}
            >
              <LayoutDashboard size={18} color="white" strokeWidth={2.2} />
            </div>
            <div>
              <h1 style={{ color: '#ffffff', fontWeight: 700, fontSize: 15, lineHeight: 1.2, letterSpacing: '-0.3px' }}>
                Julian OS
              </h1>
              <p style={{ color: '#555', fontSize: 11, marginTop: 2 }}>Personal Dashboard</p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto px-3 py-4" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {TABS.map(({ id, label, Icon }) => {
            const isActive = active === id
            return (
              <button
                key={id}
                onClick={() => setActive(id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '9px 12px',
                  borderRadius: 12,
                  border: 'none',
                  cursor: 'pointer',
                  width: '100%',
                  textAlign: 'left',
                  fontSize: 13.5,
                  fontWeight: isActive ? 500 : 400,
                  fontFamily: 'inherit',
                  transition: 'all 0.12s ease',
                  background: isActive ? 'rgba(255,255,255,0.07)' : 'transparent',
                  color: isActive ? '#ffffff' : '#606060',
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)'
                    e.currentTarget.style.color = '#aaaaaa'
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'transparent'
                    e.currentTarget.style.color = '#606060'
                  }
                }}
              >
                <Icon
                  size={15}
                  style={{ color: isActive ? '#f97316' : '#505050', flexShrink: 0 }}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                {label}
              </button>
            )
          })}
        </nav>

        {/* Bottom */}
        <div
          className="px-5 py-4 flex items-center justify-between"
          style={{ borderTop: '1px solid #1e1e1e' }}
        >
          <p style={{ color: '#383838', fontSize: 11 }}>v2.0 · {new Date().getFullYear()}</p>
          <div
            className="rounded-lg flex items-center justify-center"
            style={{ width: 24, height: 24, background: '#1a1a1a', border: '1px solid #252525' }}
          >
            <span style={{ color: '#f97316', fontSize: 10, fontWeight: 700 }}>J</span>
          </div>
        </div>
      </aside>

      {/* ── MOBILE HEADER ── */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4"
        style={{ height: 56, background: '#111111', borderBottom: '1px solid #1e1e1e' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 30, height: 30,
              background: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)',
              boxShadow: '0 2px 10px rgba(249,115,22,0.3)',
            }}
          >
            <LayoutDashboard size={14} color="white" strokeWidth={2.2} />
          </div>
          <div className="flex items-center gap-1.5" style={{ color: '#888', fontSize: 12 }}>
            <span style={{ color: '#ffffff', fontWeight: 600, fontSize: 14 }}>Julian OS</span>
            {currentTab && (
              <>
                <ChevronRight size={12} style={{ color: '#333' }} />
                <span>{currentTab.label}</span>
              </>
            )}
          </div>
        </div>
        <button
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
          style={{ color: '#666', background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
        >
          {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* ── MOBILE NAV OVERLAY ── */}
      {mobileNavOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 pt-14"
          style={{ background: 'rgba(11,11,11,0.98)' }}
        >
          <nav className="px-4 py-5" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {TABS.map(({ id, label, Icon }) => {
              const isActive = active === id
              return (
                <button
                  key={id}
                  onClick={() => { setActive(id); setMobileNavOpen(false) }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 16px', borderRadius: 14, border: 'none', cursor: 'pointer',
                    width: '100%', textAlign: 'left', fontSize: 15, fontWeight: isActive ? 600 : 400,
                    fontFamily: 'inherit', transition: 'all 0.12s',
                    background: isActive ? 'rgba(249,115,22,0.1)' : 'transparent',
                    color: isActive ? '#ffffff' : '#666666',
                  }}
                >
                  <Icon size={18} style={{ color: isActive ? '#f97316' : '#444' }} strokeWidth={isActive ? 2.2 : 1.8} />
                  {label}
                </button>
              )
            })}
          </nav>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Desktop top bar */}
        <div
          className="hidden md:flex items-center justify-between flex-shrink-0 px-8"
          style={{ height: 56, borderBottom: '1px solid #1a1a1a' }}
        >
          <div className="flex items-center gap-2" style={{ color: '#444', fontSize: 12 }}>
            <span style={{ color: '#444' }}>Julian OS</span>
            <ChevronRight size={12} style={{ color: '#333' }} />
            <span style={{ color: '#cccccc', fontWeight: 500 }}>{currentTab?.label}</span>
          </div>
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              height: 30, paddingLeft: 14, paddingRight: 14,
              background: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)',
              boxShadow: '0 2px 12px rgba(249,115,22,0.3)',
              fontSize: 12, fontWeight: 600, color: '#fff', cursor: 'default',
              fontFamily: 'inherit', border: 'none',
            }}
          >
            Pro ✦
          </div>
        </div>

        {/* Page */}
        <main className="flex-1 overflow-y-auto pt-14 md:pt-0 pb-20 md:pb-0">
          {COMPONENTS[active]}
        </main>
      </div>

      {/* ── BOTTOM NAV MOBILE ── */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex justify-around px-2 py-2"
        style={{ background: '#111111', borderTop: '1px solid #1e1e1e' }}
      >
        {TABS.filter(t => MOBILE_TABS.includes(t.id)).map(({ id, label, Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => setActive(id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                padding: '6px 10px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: 'transparent', fontFamily: 'inherit', transition: 'all 0.12s',
                color: isActive ? '#f97316' : '#505050',
              }}
            >
              <Icon size={18} strokeWidth={isActive ? 2.2 : 1.7} />
              <span style={{ fontSize: 9, fontWeight: isActive ? 600 : 400 }}>{label}</span>
            </button>
          )
        })}
        <button
          onClick={() => setMobileNavOpen(true)}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
            padding: '6px 10px', borderRadius: 10, border: 'none', cursor: 'pointer',
            background: 'transparent', fontFamily: 'inherit', color: '#505050',
          }}
        >
          <Menu size={18} strokeWidth={1.7} />
          <span style={{ fontSize: 9 }}>Más</span>
        </button>
      </nav>
    </div>
  )
}
