import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { C, sans, serif } from '@/lib/constants'
import { WaxPattern } from '@/components/ui'

const NAV = [
  { to: '/',           label: 'Dashboard',  icon: DashIcon   },
  { to: '/prospects',  label: 'Prospects',  icon: UsersIcon, badge: true },
  { to: '/activites',  label: 'Activités',  icon: CalIcon    },
  { to: '/sources',    label: 'Sources',    icon: LinkIcon   },
  { to: '/equipe',     label: 'Équipe',     icon: TeamIcon   },
]

export default function Layout() {
  const { profile, logout } = useAuth()

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: C.cream, ...sans }}>
      {/* Sidebar */}
      <aside style={{ width: 220, background: C.ink, display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: '24px 20px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.clay, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <HomeIcon />
            </div>
            <span style={{ color: C.cream, fontSize: 16, fontWeight: 600, letterSpacing: '0.04em', ...serif }}>ProspectCI</span>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: '14px 10px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', borderRadius: 8,
                textDecoration: 'none', fontSize: 13, fontWeight: isActive ? 500 : 400, transition: 'all 0.15s',
                background: isActive ? `${C.clay}22` : 'transparent',
                color: isActive ? C.clayLight : 'rgba(255,255,255,0.45)',
              })}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User profile */}
        <div style={{ padding: '14px 10px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: C.clay, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: C.cream, fontWeight: 600, flexShrink: 0 }}>
              {profile?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, color: C.cream, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {profile?.full_name || 'Utilisateur'}
              </div>
              <div style={{ fontSize: 10, color: C.muted, textTransform: 'capitalize' }}>
                {profile?.role || '—'}
              </div>
            </div>
            <button onClick={logout} title="Déconnexion"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, padding: 4, display: 'flex', alignItems: 'center' }}>
              <LogoutIcon />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '32px 36px', minWidth: 0, overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  )
}

// ── MINI ICONS ─────────────────────────────────────────────
function HomeIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><polyline points="9,22 9,12 15,12 15,22" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
function DashIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" /><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" /><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" /><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" /></svg>
}
function UsersIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="1.5" /><path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
}
function CalIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" /><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="1.5" /></svg>
}
function LinkIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
}
function TeamIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 2a5 5 0 100 10A5 5 0 0012 2zM2 21a10 10 0 0120 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
}
function LogoutIcon() {
  return <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}
