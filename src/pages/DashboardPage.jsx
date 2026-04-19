import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { getDashboardStats, getProspects, getActivities } from '@/lib/supabase'
import { C, sans, serif, STATUS_CONFIG, scoreColor, avatarColor, initials } from '@/lib/constants'
import { MetricCard, Card, CardHeader, StatusBadge, ScoreBar, Spinner, EmptyState } from '@/components/ui'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function DashboardPage() {
  const { profile } = useAuth()
  const [stats, setStats]             = useState(null)
  const [recentProspects, setRecent]  = useState([])
  const [upcomingActivities, setActs] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const [s, { data: p }, { data: a }] = await Promise.all([
        getDashboardStats(),
        getProspects({ pageSize: 6 }),
        getActivities({ status: 'a_faire', upcoming: true }),
      ])
      setStats(s)
      setRecent(p || [])
      setActs((a || []).slice(0, 5))
      setLoading(false)
    }
    load()
  }, [])

  const firstName = profile?.full_name?.split(' ')[0] || 'vous'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 400 }}>
      <Spinner size={32} />
    </div>
  )

  const conversion = stats?.byStatus
    ? Math.round(((stats.byStatus.gagné || 0) / Math.max(stats.total, 1)) * 100)
    : 0

  return (
    <div>
      {/* En-tête */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 30, fontWeight: 400, color: C.ink, margin: '0 0 4px', ...serif }}>
          {greeting}, <em style={{ color: C.clay, fontStyle: 'italic' }}>{firstName}</em> 👋
        </h1>
        <p style={{ color: C.muted, fontSize: 14, margin: 0, ...sans }}>
          {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
        </p>
      </div>

      {/* Métriques */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        <MetricCard label="Total prospects" value={stats?.total ?? 0} sub="Dans le pipeline" color={C.clay} />
        <MetricCard label="Nouveaux" value={stats?.byStatus?.nouveau ?? 0} sub="Non contactés" color={C.info} />
        <MetricCard label="Qualifiés" value={stats?.byStatus?.qualifié ?? 0} sub="En progression" color={C.success} />
        <MetricCard label="Taux conversion" value={`${conversion}%`} sub={`${stats?.byStatus?.gagné ?? 0} gagnés`} color={C.warning} />
      </div>

      {/* Grille principale */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16 }}>
        {/* Derniers prospects */}
        <Card padding="0">
          <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 14, fontWeight: 500, color: C.ink, ...sans }}>Derniers prospects</span>
            <a href="/prospects" style={{ fontSize: 12, color: C.clay, textDecoration: 'none', ...sans }}>Voir tout →</a>
          </div>
          {recentProspects.length === 0
            ? <EmptyState icon="📭" title="Aucun prospect" subtitle="Commencez par ajouter votre premier prospect." />
            : recentProspects.map((p, i) => {
              const av = avatarColor(i)
              return (
                <a key={p.id} href={`/prospects/${p.id}`}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', borderBottom: i < recentProspects.length - 1 ? `1px solid ${C.border}` : 'none', textDecoration: 'none', transition: 'background 0.1s' }}
                  onMouseOver={e => e.currentTarget.style.background = C.cream}
                  onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: av.bg, color: av.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>
                    {initials(p.full_name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: C.ink, ...sans }}>{p.full_name}</div>
                    <div style={{ fontSize: 11, color: C.muted, ...sans }}>{p.company || '—'}</div>
                  </div>
                  <StatusBadge status={p.status} />
                  <ScoreBar score={p.score || 0} width={44} />
                </a>
              )
            })}
        </Card>

        {/* Colonne droite */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Sources */}
          <Card>
            <CardHeader title="Sources d'acquisition" />
            {(stats?.bySource || []).slice(0, 5).map((s, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ fontSize: 13, color: C.inkLight, ...sans }}>{s.name}</span>
                  <span style={{ fontSize: 12, color: C.muted, ...sans }}>{s.count}</span>
                </div>
                <div style={{ height: 4, borderRadius: 99, background: C.creamDark || '#F0E8DC' }}>
                  <div style={{ width: `${Math.round((s.count / Math.max(stats?.total, 1)) * 100)}%`, height: '100%', background: C.clay, borderRadius: 99 }} />
                </div>
              </div>
            ))}
            {(!stats?.bySource || stats.bySource.length === 0) && (
              <p style={{ fontSize: 12, color: C.muted, textAlign: 'center', margin: '12px 0', ...sans }}>Aucune donnée</p>
            )}
          </Card>

          {/* Activités à venir */}
          <Card>
            <CardHeader title="Activités à venir" action={<a href="/activites" style={{ fontSize: 11, color: C.clay, textDecoration: 'none', ...sans }}>Tout voir →</a>} />
            {upcomingActivities.length === 0
              ? <p style={{ fontSize: 12, color: C.muted, textAlign: 'center', margin: '8px 0', ...sans }}>Aucune activité planifiée</p>
              : upcomingActivities.map((a, i) => {
                const due = a.due_at ? new Date(a.due_at) : null
                const dueLabel = due
                  ? isToday(due) ? "Aujourd'hui"
                  : isTomorrow(due) ? 'Demain'
                  : isPast(due) ? <span style={{ color: C.danger }}>En retard</span>
                  : format(due, 'd MMM', { locale: fr })
                  : '—'
                return (
                  <div key={a.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: i < upcomingActivities.length - 1 ? 12 : 0, paddingBottom: i < upcomingActivities.length - 1 ? 12 : 0, borderBottom: i < upcomingActivities.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                    <div style={{ width: 7, height: 7, borderRadius: '50%', background: C.clay, flexShrink: 0, marginTop: 5 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: C.ink, ...sans }}>{a.title}</div>
                      <div style={{ fontSize: 11, color: C.muted, ...sans }}>{a.prospect?.full_name} · {dueLabel}</div>
                    </div>
                  </div>
                )
              })}
          </Card>

          {/* Score moyen */}
          <Card>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8, ...sans }}>Score moyen</div>
              <div style={{ fontSize: 48, fontWeight: 400, color: scoreColor(stats?.avgScore || 0), lineHeight: 1, ...serif }}>{stats?.avgScore ?? '—'}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 6, ...sans }}>sur 100 points</div>
              <div style={{ marginTop: 12, height: 6, borderRadius: 99, background: C.creamDark || '#F0E8DC', overflow: 'hidden' }}>
                <div style={{ width: `${stats?.avgScore || 0}%`, height: '100%', background: scoreColor(stats?.avgScore || 0), borderRadius: 99, transition: 'width 0.8s ease' }} />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
