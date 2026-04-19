import { useState, useEffect } from 'react'
import { getUsers } from '@/lib/supabase'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { C, sans, serif, ROLES, avatarColor, initials } from '@/lib/constants'
import { Button, Card, Modal, Input, Select, PageHeader, EmptyState, Spinner, RoleBadge, useToast } from '@/components/ui'

export default function EquipePage() {
  const { profile } = useAuth()
  const [users, setUsers]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [showInvite, setShowInvite] = useState(false)
  const { show, ToastEl }       = useToast()

  const isAdmin = profile?.role === 'admin'

  const load = async () => {
    setLoading(true)
    const { data } = await getUsers()
    setUsers(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleChangeRole = async (userId, role) => {
    await supabase.from('users').update({ role }).eq('id', userId)
    setUsers(u => u.map(x => x.id === userId ? { ...x, role } : x))
    show('Rôle mis à jour')
  }

  const handleInvite = async ({ email, role }) => {
    const { error } = await supabase.auth.admin.inviteUserByEmail(email, { data: { role } })
    if (error) { show("Erreur : " + error.message, 'error'); return }
    show(`Invitation envoyée à ${email} !`)
    setShowInvite(false)
  }

  const roleStats = Object.keys(ROLES).reduce((acc, r) => {
    acc[r] = users.filter(u => u.role === r).length
    return acc
  }, {})

  return (
    <div>
      {ToastEl}
      <PageHeader
        title="Équipe"
        subtitle={`${users.length} membre${users.length > 1 ? 's' : ''}`}
        action={isAdmin && <Button onClick={() => setShowInvite(true)}>+ Inviter un membre</Button>}
      />

      {/* Stats rôles */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {Object.entries(ROLES).map(([key, cfg]) => (
          <div key={key} style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 10, padding: '14px 16px' }}>
            <div style={{ fontSize: 11, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 6, ...sans }}>{cfg.label}</div>
            <div style={{ fontSize: 24, fontWeight: 400, color: cfg.color, ...serif }}>{roleStats[key] || 0}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
      ) : users.length === 0 ? (
        <EmptyState icon="👥" title="Aucun membre" subtitle="Invitez votre équipe pour commencer." action={isAdmin && <Button onClick={() => setShowInvite(true)}>+ Inviter un membre</Button>} />
      ) : (
        <Card padding="0">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, ...sans }}>
            <thead>
              <tr style={{ background: C.cream }}>
                {['Membre', 'Email', 'Rôle', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => {
                const av = avatarColor(i)
                const isSelf = u.id === profile?.id
                return (
                  <tr key={u.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: av.bg, color: av.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
                          {initials(u.full_name)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, color: C.ink }}>
                            {u.full_name}
                            {isSelf && <span style={{ fontSize: 10, marginLeft: 6, color: C.muted }}>(vous)</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', color: C.muted, fontSize: 12 }}>{u.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {isAdmin && !isSelf ? (
                        <select value={u.role} onChange={e => handleChangeRole(u.id, e.target.value)}
                          style={{ padding: '4px 8px', border: `1px solid ${C.border}`, borderRadius: 6, fontSize: 12, color: C.ink, background: C.white, cursor: 'pointer', ...sans }}>
                          {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                        </select>
                      ) : (
                        <RoleBadge role={u.role} />
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      {isAdmin && !isSelf && (
                        <Button size="sm" variant="ghost" style={{ color: C.danger, fontSize: 11 }}
                          onClick={async () => {
                            if (!confirm(`Supprimer ${u.full_name} ?`)) return
                            await supabase.from('users').delete().eq('id', u.id)
                            setUsers(x => x.filter(m => m.id !== u.id))
                            show('Membre supprimé', 'info')
                          }}>
                          Retirer
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}

      {/* Carte permissions */}
      <Card style={{ marginTop: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 500, color: C.ink, marginBottom: 14, ...sans }}>Matrice des permissions</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, ...sans }}>
            <thead>
              <tr>
                <th style={{ padding: '8px 12px', textAlign: 'left', color: C.muted, fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>Permission</th>
                {Object.entries(ROLES).map(([k, v]) => (
                  <th key={k} style={{ padding: '8px 12px', textAlign: 'center', color: v.color, fontWeight: 500, borderBottom: `1px solid ${C.border}` }}>{v.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Voir tous les prospects', true, true, false, false],
                ['Voir son équipe', true, true, false, false],
                ['Voir ses prospects', true, true, true, true],
                ['Créer un prospect', true, true, true, false],
                ['Modifier un prospect', true, true, true, false],
                ['Supprimer un prospect', true, true, false, false],
                ['Gérer les sources', true, true, false, false],
                ['Gérer les utilisateurs', true, false, false, false],
                ['Voir les statistiques', true, true, false, false],
              ].map(([label, ...perms]) => (
                <tr key={label}>
                  <td style={{ padding: '8px 12px', color: C.inkLight, borderBottom: `1px solid ${C.border}` }}>{label}</td>
                  {perms.map((p, i) => (
                    <td key={i} style={{ padding: '8px 12px', textAlign: 'center', borderBottom: `1px solid ${C.border}` }}>
                      {p ? <span style={{ color: C.success }}>✓</span> : <span style={{ color: C.border }}>—</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal invitation */}
      <Modal open={showInvite} onClose={() => setShowInvite(false)} title="Inviter un membre" width={440}>
        <InviteForm onSubmit={handleInvite} onCancel={() => setShowInvite(false)} />
      </Modal>
    </div>
  )
}

function InviteForm({ onSubmit, onCancel }) {
  const [email, setEmail] = useState('')
  const [role, setRole]   = useState('commercial')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSubmit({ email, role })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <p style={{ fontSize: 13, color: C.muted, margin: 0, lineHeight: 1.6, ...sans }}>
        Un email d'invitation sera envoyé à l'adresse indiquée. La personne pourra définir son mot de passe à la première connexion.
      </p>
      <Input label="Adresse email" type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="nouveau.membre@entreprise.ci" />
      <Select label="Rôle attribué" value={role} onChange={e => setRole(e.target.value)}
        options={Object.entries(ROLES).map(([k, v]) => ({ value: k, label: v.label }))} />

      <div style={{ padding: '10px 14px', background: C.cream, borderRadius: 8, fontSize: 12, color: C.muted, ...sans }}>
        <strong style={{ color: C.inkLight }}>Rôle sélectionné : </strong>
        {role === 'admin' && 'Accès complet à toutes les fonctionnalités et données.'}
        {role === 'manager' && 'Voit tous les prospects de son équipe, accès aux rapports.'}
        {role === 'commercial' && 'Voit et gère uniquement ses propres prospects.'}
        {role === 'lecteur' && 'Consultation uniquement, aucune modification possible.'}
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
        <Button variant="secondary" onClick={onCancel} type="button">Annuler</Button>
        <Button type="submit" loading={saving}>Envoyer l'invitation</Button>
      </div>
    </form>
  )
}
