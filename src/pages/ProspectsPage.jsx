import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProspects, createProspect, getLeadSources, getUsers } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { C, sans, serif, STATUS_ORDER, STATUS_CONFIG, avatarColor, initials, scoreColor } from '@/lib/constants'
import { Button, StatusBadge, ScoreBar, Modal, Input, Select, Textarea, PageHeader, EmptyState, Spinner, useToast } from '@/components/ui'

const PAGE_SIZE = 25

export default function ProspectsPage() {
  const { profile } = useAuth()
  const navigate    = useNavigate()
  const { show, ToastEl } = useToast()

  const [prospects, setProspects] = useState([])
  const [total, setTotal]         = useState(0)
  const [page, setPage]           = useState(0)
  const [loading, setLoading]     = useState(true)
  const [filter, setFilter]       = useState('tous')
  const [search, setSearch]       = useState('')
  const [sources, setSources]     = useState([])
  const [users, setUsers]         = useState([])
  const [showAdd, setShowAdd]     = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, count } = await getProspects({ status: filter, search, page, pageSize: PAGE_SIZE })
    setProspects(data || [])
    setTotal(count || 0)
    setLoading(false)
  }, [filter, search, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(0) }, [filter, search])

  useEffect(() => {
    getLeadSources().then(({ data }) => setSources(data || []))
    getUsers().then(({ data }) => setUsers(data || []))
  }, [])

  const handleAdd = async (formData) => {
    const { error } = await createProspect({ ...formData, created_by: profile?.id })
    if (error) { show('Erreur lors de la création', 'error'); return }
    show('Prospect créé avec succès !')
    setShowAdd(false)
    load()
  }

  const statusCounts = STATUS_ORDER.reduce((acc, s) => {
    acc[s] = prospects.filter(p => p.status === s).length
    return acc
  }, {})

  return (
    <div>
      {ToastEl}
      <PageHeader
        title="Prospects"
        subtitle={`${total} contact${total > 1 ? 's' : ''} dans le pipeline`}
        action={<Button onClick={() => setShowAdd(true)}>+ Nouveau prospect</Button>}
      />

      {/* Filtres */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un prospect…"
          style={{ padding: '7px 14px', border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 13, background: C.white, color: C.ink, outline: 'none', ...sans, width: 220 }}
          onFocus={e => e.target.style.borderColor = C.clay}
          onBlur={e => e.target.style.borderColor = C.border}
        />
        {['tous', ...STATUS_ORDER].map(f => {
          const cfg = f === 'tous' ? null : STATUS_CONFIG[f]
          const count = f === 'tous' ? total : statusCounts[f]
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '6px 14px', borderRadius: 99, border: `1px solid ${filter === f ? C.clay : C.border}`, background: filter === f ? `${C.clay}15` : 'transparent', color: filter === f ? C.clay : C.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === f ? 500 : 400, ...sans, display: 'flex', alignItems: 'center', gap: 5 }}>
              {f === 'tous' ? 'Tous' : cfg?.label}
              <span style={{ fontSize: 10, opacity: 0.7 }}>({count})</span>
            </button>
          )
        })}
      </div>

      {/* Tableau */}
      {loading
        ? <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
        : prospects.length === 0
          ? <EmptyState icon="📭" title="Aucun prospect trouvé" subtitle={search ? `Aucun résultat pour "${search}"` : 'Commencez par ajouter un prospect.'} action={<Button onClick={() => setShowAdd(true)}>+ Ajouter un prospect</Button>} />
          : (
            <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, ...sans }}>
                <thead>
                  <tr style={{ background: `${C.cream}` }}>
                    {['Prospect', 'Contact', 'Statut', 'Score', 'Source', 'Assigné', 'Date'].map(h => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', borderBottom: `1px solid ${C.border}` }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {prospects.map((p, i) => {
                    const av = avatarColor(i)
                    return (
                      <tr key={p.id} onClick={() => navigate(`/prospects/${p.id}`)}
                        style={{ borderBottom: `1px solid ${C.border}`, cursor: 'pointer', transition: 'background 0.1s' }}
                        onMouseOver={e => e.currentTarget.style.background = C.cream}
                        onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                        <td style={{ padding: '11px 16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: av.bg, color: av.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                              {initials(p.full_name)}
                            </div>
                            <div>
                              <div style={{ fontWeight: 500, color: C.ink }}>{p.full_name}</div>
                              <div style={{ fontSize: 11, color: C.muted }}>{p.company || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '11px 16px', color: C.muted, fontSize: 12 }}>{p.email || '—'}</td>
                        <td style={{ padding: '11px 16px' }}><StatusBadge status={p.status} /></td>
                        <td style={{ padding: '11px 16px' }}><ScoreBar score={p.score || 0} /></td>
                        <td style={{ padding: '11px 16px', color: C.muted, fontSize: 12 }}>{p.source?.name || '—'}</td>
                        <td style={{ padding: '11px 16px', color: C.muted, fontSize: 12 }}>{p.assigned_user?.full_name || '—'}</td>
                        <td style={{ padding: '11px 16px', color: C.muted, fontSize: 12 }}>
                          {p.created_at ? new Date(p.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—'}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>

              {/* Pagination */}
              {total > PAGE_SIZE && (
                <div style={{ padding: '12px 16px', borderTop: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: C.muted, ...sans }}>
                    {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} sur {total}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Précédent</Button>
                    <Button variant="secondary" size="sm" disabled={(page + 1) * PAGE_SIZE >= total} onClick={() => setPage(p => p + 1)}>Suivant →</Button>
                  </div>
                </div>
              )}
            </div>
          )}

      {/* Modal ajout */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nouveau prospect" width={560}>
        <ProspectForm sources={sources} users={users} onSubmit={handleAdd} onCancel={() => setShowAdd(false)} />
      </Modal>
    </div>
  )
}

function ProspectForm({ sources, users, onSubmit, onCancel, initial = {} }) {
  const [form, setForm] = useState({
    full_name: '', company: '', email: '', phone: '', linkedin_url: '',
    status: 'nouveau', score: 50, source_id: '', assigned_to: '',
    notes_rapides: '', tags: '', ...initial
  })
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSubmit({
      ...form,
      score: parseInt(form.score) || 0,
      source_id: form.source_id || null,
      assigned_to: form.assigned_to || null,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Input label="Nom complet" value={form.full_name} onChange={set('full_name')} required placeholder="Amara Koné" />
        <Input label="Société" value={form.company} onChange={set('company')} placeholder="TechAbidjan SARL" />
        <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="contact@exemple.ci" />
        <Input label="Téléphone" value={form.phone} onChange={set('phone')} placeholder="+225 07 00 00 00 00" />
        <Input label="LinkedIn" value={form.linkedin_url} onChange={set('linkedin_url')} placeholder="linkedin.com/in/..." />
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 500, color: C.inkLight, marginBottom: 5, letterSpacing: '0.06em', textTransform: 'uppercase', ...sans }}>Score (0–100)</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input type="range" min={0} max={100} value={form.score} onChange={set('score')} style={{ flex: 1 }} />
            <span style={{ fontSize: 14, fontWeight: 500, color: scoreColor(parseInt(form.score)), ...sans, minWidth: 28 }}>{form.score}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
        <Select label="Statut" value={form.status} onChange={set('status')}
          options={STATUS_ORDER.map(s => ({ value: s, label: STATUS_CONFIG[s].label }))} />
        <Select label="Source" value={form.source_id} onChange={set('source_id')}
          options={[{ value: '', label: 'Choisir…' }, ...sources.map(s => ({ value: s.id, label: s.name }))]} />
        <Select label="Assigner à" value={form.assigned_to} onChange={set('assigned_to')}
          options={[{ value: '', label: 'Non assigné' }, ...users.map(u => ({ value: u.id, label: u.full_name }))]} />
      </div>

      <Input label="Tags (séparés par virgule)" value={form.tags} onChange={set('tags')} placeholder="B2B, Tech, PME" />
      <Textarea label="Note rapide" value={form.notes_rapides} onChange={set('notes_rapides')} placeholder="Premier contact, contexte…" rows={2} />

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
        <Button variant="secondary" onClick={onCancel} type="button">Annuler</Button>
        <Button type="submit" loading={saving}>Créer le prospect</Button>
      </div>
    </form>
  )
}
