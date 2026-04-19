import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProspect, updateProspect, getNotes, createNote, deleteNote, getActivities, createActivity, updateActivity, getLeadSources, getUsers } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { C, sans, serif, STATUS_ORDER, STATUS_CONFIG, ACTIVITY_TYPES, ACTIVITY_STATUS, avatarColor, initials, scoreColor } from '@/lib/constants'
import { Button, StatusBadge, ScoreBar, Card, Modal, Input, Select, Textarea, Spinner, useToast } from '@/components/ui'
import { format, formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function ProspectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { profile } = useAuth()
  const { show, ToastEl } = useToast()

  const [prospect, setProspect]   = useState(null)
  const [notes, setNotes]         = useState([])
  const [activities, setActivities] = useState([])
  const [sources, setSources]     = useState([])
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [newNote, setNewNote]     = useState('')
  const [noteType, setNoteType]   = useState('note')
  const [addingNote, setAddingNote] = useState(false)
  const [showActivity, setShowActivity] = useState(false)
  const [editStatus, setEditStatus] = useState(false)

  const load = async () => {
    setLoading(true)
    const [{ data: p }, { data: n }, { data: a }, { data: s }, { data: u }] = await Promise.all([
      getProspect(id),
      getNotes(id),
      getActivities({ prospectId: id }),
      getLeadSources(),
      getUsers(),
    ])
    setProspect(p)
    setNotes(n || [])
    setActivities(a || [])
    setSources(s || [])
    setUsers(u || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  const handleStatusChange = async (status) => {
    await updateProspect(id, { status })
    setProspect(p => ({ ...p, status }))
    setEditStatus(false)
    show('Statut mis à jour')
  }

  const handleScoreChange = async (score) => {
    await updateProspect(id, { score: parseInt(score) })
    setProspect(p => ({ ...p, score: parseInt(score) }))
  }

  const handleAddNote = async () => {
    if (!newNote.trim()) return
    setAddingNote(true)
    const { data, error } = await createNote({ prospect_id: id, author_id: profile?.id, content: newNote, type: noteType })
    if (error) { show('Erreur', 'error'); setAddingNote(false); return }
    setNotes(n => [data, ...n])
    setNewNote('')
    setAddingNote(false)
    show('Note ajoutée')
  }

  const handleDeleteNote = async (noteId) => {
    await deleteNote(noteId)
    setNotes(n => n.filter(x => x.id !== noteId))
  }

  const handleAddActivity = async (formData) => {
    const { error } = await createActivity({ ...formData, prospect_id: id, created_by: profile?.id })
    if (error) { show('Erreur', 'error'); return }
    show('Activité planifiée !')
    setShowActivity(false)
    const { data } = await getActivities({ prospectId: id })
    setActivities(data || [])
  }

  const handleCompleteActivity = async (actId) => {
    await updateActivity(actId, { status: 'termine', completed_at: new Date().toISOString() })
    setActivities(a => a.map(x => x.id === actId ? { ...x, status: 'termine' } : x))
    show('Activité terminée !')
  }

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}><Spinner size={32} /></div>
  if (!prospect) return <div style={{ padding: 40, textAlign: 'center', color: C.muted, ...sans }}>Prospect introuvable.</div>

  const av = avatarColor(0)

  return (
    <div>
      {ToastEl}
      {/* Retour */}
      <button onClick={() => navigate('/prospects')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: C.clay, fontSize: 13, cursor: 'pointer', marginBottom: 20, padding: 0, ...sans }}>
        ← Retour aux prospects
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>
        {/* Colonne principale */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Header fiche */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: av.bg, color: av.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 600, flexShrink: 0 }}>
                {initials(prospect.full_name)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 24, fontWeight: 400, color: C.ink, margin: 0, ...serif }}>{prospect.full_name}</h1>
                  <StatusBadge status={prospect.status} />
                </div>
                <div style={{ fontSize: 13, color: C.muted, ...sans }}>{prospect.company || '—'}</div>
                <div style={{ display: 'flex', gap: 16, marginTop: 6, flexWrap: 'wrap' }}>
                  {prospect.email && <a href={`mailto:${prospect.email}`} style={{ fontSize: 12, color: C.info, ...sans }}>{prospect.email}</a>}
                  {prospect.phone && <a href={`tel:${prospect.phone}`} style={{ fontSize: 12, color: C.info, ...sans }}>{prospect.phone}</a>}
                  {prospect.linkedin_url && <a href={prospect.linkedin_url} target="_blank" rel="noreferrer" style={{ fontSize: 12, color: '#0A66C2', ...sans }}>LinkedIn ↗</a>}
                </div>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 11, color: C.muted, ...sans, marginBottom: 4 }}>Score</div>
                <div style={{ fontSize: 32, fontWeight: 400, color: scoreColor(prospect.score || 0), ...serif }}>{prospect.score || 0}</div>
                <input type="range" min={0} max={100} value={prospect.score || 0}
                  onChange={e => handleScoreChange(e.target.value)}
                  style={{ width: 80, marginTop: 4 }} />
              </div>
            </div>

            {/* Méta-données */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
              {[
                { label: 'Source', value: prospect.source?.name || '—' },
                { label: 'Assigné à', value: prospect.assigned_user?.full_name || '—' },
                { label: 'Créé par', value: prospect.creator?.full_name || '—' },
                { label: 'Ajouté le', value: prospect.created_at ? format(new Date(prospect.created_at), 'd MMM yyyy', { locale: fr }) : '—' },
              ].map((f, i) => (
                <div key={i}>
                  <div style={{ fontSize: 10, color: C.muted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 3, ...sans }}>{f.label}</div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: C.inkLight, ...sans }}>{f.value}</div>
                </div>
              ))}
            </div>

            {prospect.notes_rapides && (
              <div style={{ marginTop: 14, padding: '10px 14px', background: C.cream, borderRadius: 8, fontSize: 13, color: C.inkLight, ...sans, borderLeft: `3px solid ${C.clay}` }}>
                {prospect.notes_rapides}
              </div>
            )}

            {prospect.tags?.length > 0 && (
              <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
                {prospect.tags.map(tag => (
                  <span key={tag} style={{ fontSize: 11, padding: '3px 10px', borderRadius: 99, background: C.creamDark, color: C.inkLight, ...sans }}>{tag}</span>
                ))}
              </div>
            )}
          </Card>

          {/* Notes & historique */}
          <Card padding="0">
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: C.ink, ...sans }}>Notes & historique</span>
              <Select value={noteType} onChange={e => setNoteType(e.target.value)}
                options={[
                  { value: 'note', label: 'Note' }, { value: 'appel', label: 'Appel' },
                  { value: 'email', label: 'Email' }, { value: 'reunion', label: 'Réunion' },
                  { value: 'whatsapp', label: 'WhatsApp' }, { value: 'linkedin', label: 'LinkedIn' },
                ]}
                style={{ padding: '4px 8px', fontSize: 12, borderRadius: 6 }}
              />
            </div>

            {/* Zone de saisie */}
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', gap: 10 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.clay, color: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, flexShrink: 0 }}>
                {initials(profile?.full_name || '')}
              </div>
              <div style={{ flex: 1 }}>
                <textarea value={newNote} onChange={e => setNewNote(e.target.value)} placeholder="Ajouter une note…" rows={2}
                  style={{ width: '100%', padding: '8px 12px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, color: C.ink, resize: 'none', outline: 'none', ...sans, boxSizing: 'border-box' }}
                  onFocus={e => e.target.style.borderColor = C.clay}
                  onBlur={e => e.target.style.borderColor = C.border}
                  onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) handleAddNote() }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                  <Button size="sm" onClick={handleAddNote} loading={addingNote}>Ajouter</Button>
                </div>
              </div>
            </div>

            {/* Liste des notes */}
            <div style={{ padding: '8px 20px 14px' }}>
              {notes.length === 0
                ? <p style={{ fontSize: 12, color: C.muted, textAlign: 'center', margin: '16px 0', ...sans }}>Aucune note pour l'instant.</p>
                : notes.map(n => (
                  <div key={n.id} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.clay, color: C.cream, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 600, flexShrink: 0 }}>
                      {initials(n.author?.full_name || '?')}
                    </div>
                    <div style={{ flex: 1, background: C.cream, borderRadius: 8, padding: '10px 14px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <div style={{ display: 'flex', align: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, fontWeight: 500, color: C.ink, ...sans }}>{n.author?.full_name}</span>
                          <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 99, background: `${C.clay}18`, color: C.clay, marginLeft: 6, ...sans }}>{n.type}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 10, color: C.muted, ...sans }}>
                            {formatDistanceToNow(new Date(n.created_at), { locale: fr, addSuffix: true })}
                          </span>
                          <button onClick={() => handleDeleteNote(n.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 12, padding: 0, opacity: 0.5 }}>×</button>
                        </div>
                      </div>
                      <p style={{ fontSize: 13, color: C.inkLight, margin: 0, lineHeight: 1.6, ...sans }}>{n.content}</p>
                    </div>
                  </div>
                ))
              }
            </div>
          </Card>
        </div>

        {/* Colonne latérale */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Changer statut */}
          <Card>
            <div style={{ fontSize: 13, fontWeight: 500, color: C.ink, marginBottom: 12, ...sans }}>Statut du prospect</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {STATUS_ORDER.map(s => {
                const cfg = STATUS_CONFIG[s]
                const isActive = prospect.status === s
                return (
                  <button key={s} onClick={() => handleStatusChange(s)}
                    style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${isActive ? cfg.text : C.border}`, background: isActive ? cfg.bg : 'transparent', color: isActive ? cfg.text : C.muted, fontSize: 12, cursor: 'pointer', textAlign: 'left', fontWeight: isActive ? 500 : 400, ...sans, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.dot, flexShrink: 0 }} />
                    {cfg.label}
                  </button>
                )
              })}
            </div>
          </Card>

          {/* Activités */}
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: C.ink, ...sans }}>Activités</span>
              <Button size="sm" variant="secondary" onClick={() => setShowActivity(true)}>+ Planifier</Button>
            </div>
            {activities.length === 0
              ? <p style={{ fontSize: 12, color: C.muted, textAlign: 'center', margin: '8px 0', ...sans }}>Aucune activité planifiée.</p>
              : activities.map((a, i) => {
                const cfg = ACTIVITY_STATUS[a.status]
                const isDone = a.status === 'termine'
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginBottom: i < activities.length - 1 ? 10 : 0, paddingBottom: i < activities.length - 1 ? 10 : 0, borderBottom: i < activities.length - 1 ? `1px solid ${C.border}` : 'none', opacity: isDone ? 0.5 : 1 }}>
                    <button onClick={() => !isDone && handleCompleteActivity(a.id)}
                      style={{ width: 16, height: 16, borderRadius: '50%', border: `1.5px solid ${isDone ? C.success : C.border}`, background: isDone ? C.success : 'transparent', cursor: isDone ? 'default' : 'pointer', flexShrink: 0, marginTop: 2 }}>
                    </button>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: C.ink, textDecoration: isDone ? 'line-through' : 'none', ...sans }}>{a.title}</div>
                      <div style={{ fontSize: 10, color: C.muted, ...sans }}>
                        {ACTIVITY_TYPES[a.type]?.label} · {a.due_at ? format(new Date(a.due_at), 'd MMM', { locale: fr }) : '—'}
                      </div>
                    </div>
                    <span style={{ fontSize: 10, padding: '2px 7px', borderRadius: 99, background: cfg?.bg, color: cfg?.text, ...sans, flexShrink: 0 }}>{cfg?.label}</span>
                  </div>
                )
              })}
          </Card>

          {/* Source info */}
          {prospect.source && (
            <Card>
              <div style={{ fontSize: 13, fontWeight: 500, color: C.ink, marginBottom: 10, ...sans }}>Source d'acquisition</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: C.clay, marginBottom: 4, ...sans }}>{prospect.source.name}</div>
              {prospect.source_campaign && (
                <div style={{ fontSize: 12, color: C.muted, marginBottom: 4, ...sans }}>Campagne : {prospect.source_campaign}</div>
              )}
              {prospect.source_external_id && (
                <div style={{ fontSize: 11, color: C.muted, fontFamily: 'monospace' }}>ID : {prospect.source_external_id}</div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Modal activité */}
      <Modal open={showActivity} onClose={() => setShowActivity(false)} title="Planifier une activité">
        <ActivityForm users={users} onSubmit={handleAddActivity} onCancel={() => setShowActivity(false)} />
      </Modal>
    </div>
  )
}

function ActivityForm({ users, onSubmit, onCancel }) {
  const [form, setForm] = useState({ title: '', type: 'tache', due_at: '', assigned_to: '', description: '', priority: 'normale' })
  const [saving, setSaving] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSubmit({ ...form, assigned_to: form.assigned_to || null })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Input label="Titre" value={form.title} onChange={set('title')} required placeholder="Envoyer la proposition commerciale" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Select label="Type" value={form.type} onChange={set('type')} options={Object.entries(ACTIVITY_TYPES).map(([k, v]) => ({ value: k, label: v.label }))} />
        <Select label="Priorité" value={form.priority} onChange={set('priority')} options={[{ value: 'basse', label: 'Basse' }, { value: 'normale', label: 'Normale' }, { value: 'haute', label: 'Haute' }, { value: 'urgente', label: 'Urgente' }]} />
        <Input label="Date d'échéance" type="datetime-local" value={form.due_at} onChange={set('due_at')} />
        <Select label="Assigner à" value={form.assigned_to} onChange={set('assigned_to')} options={[{ value: '', label: 'Moi-même' }, ...users.map(u => ({ value: u.id, label: u.full_name }))]} />
      </div>
      <Textarea label="Description" value={form.description} onChange={set('description')} placeholder="Détails…" rows={2} />
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
        <Button variant="secondary" onClick={onCancel} type="button">Annuler</Button>
        <Button type="submit" loading={saving}>Planifier</Button>
      </div>
    </form>
  )
}
