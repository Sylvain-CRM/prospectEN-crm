import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signIn } from '@/lib/supabase'
import { C, sans, serif } from '@/lib/constants'
import { WaxPattern } from '@/components/ui'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Veuillez remplir tous les champs.'); return }
    setLoading(true)
    const { error: err } = await signIn(email, password)
    setLoading(false)
    if (err) { setError('Email ou mot de passe incorrect.'); return }
    navigate('/')
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', ...sans }}>
      {/* Panneau gauche */}
      <div style={{ flex: '0 0 440px', background: C.ink, position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '48px 52px' }}>
        <WaxPattern />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 64 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: C.clay, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /><polyline points="9,22 9,12 15,12 15,22" stroke={C.cream} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <span style={{ color: C.cream, fontSize: 18, fontWeight: 600, letterSpacing: '0.05em', ...serif }}>ProspectCI</span>
          </div>
          <h1 style={{ color: C.cream, fontSize: 44, fontWeight: 400, lineHeight: 1.15, margin: '0 0 20px', ...serif }}>
            Gérez vos<br />
            <em style={{ color: C.clayLight, fontStyle: 'italic' }}>prospects</em><br />
            avec élégance.
          </h1>
          <p style={{ color: C.muted, fontSize: 15, lineHeight: 1.7, margin: 0 }}>
            Une plateforme CRM pensée pour les équipes commerciales ivoiriennes.
          </p>
        </div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {[
            ['🔗', 'Connexion Meta Ads & LinkedIn'],
            ['👥', 'Gestion multi-utilisateurs & rôles'],
            ['📊', 'Tableaux de bord en temps réel'],
            ['🔔', 'Activités et relances automatisées'],
          ].map(([icon, label], i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>{icon}</div>
              <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Panneau droit */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', background: C.cream }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          <div style={{ marginBottom: 40 }}>
            <h2 style={{ fontSize: 32, fontWeight: 400, color: C.ink, margin: '0 0 8px', ...serif }}>Connexion</h2>
            <p style={{ color: C.muted, fontSize: 14, margin: 0 }}>Bienvenue — entrez vos identifiants</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: C.inkLight, marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Adresse email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="vous@exemple.ci"
                style={{ width: '100%', padding: '12px 16px', fontSize: 15, border: `1.5px solid ${C.border}`, borderRadius: 10, background: C.white, color: C.ink, outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = C.clay}
                onBlur={e => e.target.style.borderColor = C.border}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: C.inkLight, marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Mot de passe</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••"
                style={{ width: '100%', padding: '12px 16px', fontSize: 15, border: `1.5px solid ${C.border}`, borderRadius: 10, background: C.white, color: C.ink, outline: 'none', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = C.clay}
                onBlur={e => e.target.style.borderColor = C.border}
              />
            </div>

            {error && (
              <div style={{ padding: '10px 14px', background: C.dangerLight, border: `1px solid ${C.danger}22`, borderRadius: 8, fontSize: 13, color: C.danger }}>{error}</div>
            )}

            <button type="submit" disabled={loading}
              style={{ padding: '13px 24px', background: loading ? C.muted : C.clay, color: C.cream, border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}
              onMouseOver={e => { if (!loading) e.target.style.background = C.clayDark }}
              onMouseOut={e => { if (!loading) e.target.style.background = C.clay }}>
              {loading ? 'Connexion en cours…' : 'Se connecter →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
