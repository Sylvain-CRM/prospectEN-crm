import { useState, useEffect } from 'react'
import { getActivities, updateActivity, deleteActivity } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { C, sans, serif, ACTIVITY_TYPES, ACTIVITY_STATUS } from '@/lib/constants'
import { Button, Card, PageHeader, EmptyState, Spinner, useToast, StatusBadge } from '@/components/ui'
import { format, isToday, isTomorrow, isPast, startOfWeek, addDays } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function ActivitesPage() {
  const { profile } = useAuth()
  const [activities, setActivities] = useState([])
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState('a_faire')
  const [view, setView]             = useState('list')
  const { show, ToastEl }           = useToast()

  const load = async () => {
    setLoading(true)
    const { data } = await getActivities({
      assignedTo: profile?.role === 'commercial' ? profile.id : undefined,
      status: filter === 'tous' ? undefined : filter,
    })
    setActivities(data || [])
    setLoading(false)
  }

  useEffect(() => { if (profile) load() }, [filter, profile])

  const handleComplete = async (id) => {
    await updateActivity(id, { status: 'termine', completed_at: new Date().toISOString() })
    show('Activité terminée !')
    load()
  }

  const handleDelete = async (id) => {
    await deleteActivity(id)
    show('Activité supprimée', 'info')
    load()
  }

  const grouped = groupByDate(activities)

  return (
    <div>
      {ToastEl}
      <PageHeader title="Activités & relances" subtitle="Planifiez et suivez vos tâches commerciales" />

      {/* Filtres & vue */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {[['tous', 'Toutes'], ['a_faire', 'À faire'], ['en_cours', 'En cours'], ['termine', 'Terminées']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              style={{ padding: '6px 14px', borderRadius: 99, border: `1px solid ${filter === val ? C.clay : C.border}`, background: filter === val ? `${C.clay}15` : 'transparent', color: filter === val ? C.clay : C.muted, fontSize: 12, cursor: 'pointer', fontWeight: filter === val ? 500 : 400, ...sans }}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {[['list', '≡ Liste'], ['week', '▦ Semaine']].map(([v, l]) => (
            <button key={v} onClick={() => setView(v)}
              style={{ padding: '6px 12px', borderRadius: 7, border: `1px solid ${view === v ? C.clay : C.border}`, background: view === v ? `${C.clay}12` : 'transparent', color: view === v ? C.clay : C.muted, fontSize: 12, cursor: 'pointer', ...sans }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
      ) : activities.length === 0 ? (
        <EmptyState icon="📅" title="Aucune activité" subtitle={filter === 'a_faire' ? 'Toutes vos tâches sont à jour !' : 'Aucune activité dans cette catégorie.'} />
      ) : view === 'week' ? (
        <WeekView activities={activities} onComplete={handleComplete} />
      ) : (
        <ListView grouped={grouped} onComplete={handleComplete} onDelete={handleDelete} />
      )}
    </div>
  )
}

function ListView({ grouped, onComplete, onDelete }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {Object.entries(grouped).map(([dateKey, acts]) => (
        <div key={dateKey}>
          <div style={{ fontSize: 12, fontWeight: 500, color: C.muted, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 10, ...sans }}>
            {dateKey}
          </div>
          <Card padding="0">
            {acts.map((a, i) => {
              const typeCfg    = ACTIVITY_TYPES[a.type] || ACTIVITY_TYPES.tache
              const statusCfg  = ACTIVITY_STATUS[a.status] || ACTIVITY_STATUS.a_faire
              const isDone     = a.status === 'termine'
              const isOverdue  = !isDone && a.due_at && isPast(new Date(a.due_at))

              return (
                <div key={a.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: i < acts.length - 1 ? `1px solid ${C.border}` : 'none', opacity: isDone ? 0.55 : 1 }}>
                  {/* Checkbox */}
                  <button onClick={() => !isDone && onComplete(a.id)}
                    style={{ width: 18, height: 18, borderRadius: '50%', border: `1.5px solid ${isDone ? C.success : isOverdue ? C.danger : C.border}`, background: isDone ? C.success : 'transparent', cursor: isDone ? 'default' : 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {isDone && <svg width="10" height="10" viewBox="0 0 12 12"><path d="M2 6l3 3 5-5" stroke={C.white} strokeWidth="1.5" strokeLinecap="round" fill="none" /></svg>}
                  </button>

                  {/* Type dot */}
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: typeCfg.color, flexShrink: 0 }} />

                  {/* Contenu */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: C.ink, textDecoration: isDone ? 'line-through' : 'none', ...sans }}>{a.title}</div>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 2, ...sans, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <span>{typeCfg.label}</span>
                      {a.prospect && <span>· <a href={`/prospects/${a.prospect_id}`} style={{ color: C.info, textDecoration: 'none' }}>{a.prospect.full_name}</a></span>}
                      {a.assigned_user && <span>· {a.assigned_user.full_name}</span>}
                    </div>
                  </div>

                  {/* Badge statut */}
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: isOverdue && !isDone ? C.dangerLight : statusCfg.bg, color: isOverdue && !isDone ? C.danger : statusCfg.text, fontWeight: 500, flexShrink: 0, ...sans }}>
                    {isOverdue && !isDone ? 'En retard' : statusCfg.label}
                  </span>

                  {/* Date */}
                  {a.due_at && (
                    <span style={{ fontSize: 11, color: isOverdue && !isDone ? C.danger : C.muted, flexShrink: 0, ...sans }}>
                      {format(new Date(a.due_at), "HH'h'mm", { locale: fr })}
                    </span>
                  )}

                  {/* Supprimer */}
                  <button onClick={() => onDelete(a.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 16, opacity: 0.4, padding: 2 }}
                    onMouseOver={e => e.target.style.opacity = 1}
                    onMouseOut={e => e.target.style.opacity = 0.4}>×</button>
                </div>
              )
            })}
          </Card>
        </div>
      ))}
    </div>
  )
}

function WeekView({ activities, onComplete }) {
  const today   = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 1 })
  const days    = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
      {days.map((day, di) => {
        const dayActs = activities.filter(a => {
          if (!a.due_at) return false
          const d = new Date(a.due_at)
          return d.toDateString() === day.toDateString()
        })
        const isCurrentDay = isToday(day)

        return (
          <div key={di} style={{ background: C.white, border: `1.5px solid ${isCurrentDay ? C.clay : C.border}`, borderRadius: 10, padding: '10px 8px', minHeight: 140 }}>
            <div style={{ fontSize: 11, fontWeight: 500, color: isCurrentDay ? C.clay : C.muted, textAlign: 'center', marginBottom: 8, ...sans }}>
              {format(day, 'EEE', { locale: fr }).toUpperCase()}
            </div>
            <div style={{ fontSize: 18, fontWeight: 400, color: isCurrentDay ? C.clay : C.ink, textAlign: 'center', marginBottom: 8, ...serif }}>
              {format(day, 'd')}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {dayActs.map(a => {
                const tc = ACTIVITY_TYPES[a.type] || ACTIVITY_TYPES.tache
                return (
                  <div key={a.id} onClick={() => onComplete(a.id)}
                    style={{ fontSize: 11, padding: '4px 6px', borderRadius: 5, background: `${tc.color}15`, color: tc.color, cursor: 'pointer', fontWeight: 500, ...sans, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={a.title}>
                    {a.title}
                  </div>
                )
              })}
              {dayActs.length === 0 && (
                <div style={{ fontSize: 10, color: C.border, textAlign: 'center', marginTop: 8, ...sans }}>—</div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Helpers ──────────────────────────────────────────────────
function groupByDate(activities) {
  const groups = {}
  activities.forEach(a => {
    if (!a.due_at) {
      const k = 'Sans date'
      groups[k] = groups[k] || []
      groups[k].push(a)
      return
    }
    const d = new Date(a.due_at)
    let key
    if (isPast(d) && !isToday(d)) key = '⚠️ En retard'
    else if (isToday(d)) key = "Aujourd'hui"
    else if (isTomorrow(d)) key = 'Demain'
    else key = format(d, 'EEEE d MMMM', { locale: fr })
    groups[key] = groups[key] || []
    groups[key].push(a)
  })
  return groups
}
