import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// ── AUTH ────────────────────────────────────────────────────
export const signIn = (email, password) =>
  supabase.auth.signInWithPassword({ email, password })

export const signOut = () => supabase.auth.signOut()

export const getSession = () => supabase.auth.getSession()

// ── USERS ────────────────────────────────────────────────────
export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data } = await supabase
    .from('users')
    .select('*, teams(name)')
    .eq('id', user.id)
    .single()
  return data
}

export const getUsers = () =>
  supabase.from('users').select('id, full_name, email, role, team_id').order('full_name')

// ── PROSPECTS ────────────────────────────────────────────────
export const getProspects = ({ status, search, assignedTo, page = 0, pageSize = 25 } = {}) => {
  let query = supabase
    .from('prospects')
    .select(`
      *,
      assigned_user:users!assigned_to(full_name),
      source:lead_sources(name, type, platform)
    `, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1)

  if (status && status !== 'tous') query = query.eq('status', status)
  if (assignedTo) query = query.eq('assigned_to', assignedTo)
  if (search) query = query.or(`full_name.ilike.%${search}%,company.ilike.%${search}%,email.ilike.%${search}%`)

  return query
}

export const getProspect = (id) =>
  supabase
    .from('prospects')
    .select(`
      *,
      assigned_user:users!assigned_to(full_name, email),
      creator:users!created_by(full_name),
      source:lead_sources(name, type, platform)
    `)
    .eq('id', id)
    .single()

export const createProspect = (data) =>
  supabase.from('prospects').insert(data).select().single()

export const updateProspect = (id, data) =>
  supabase.from('prospects').update(data).eq('id', id).select().single()

export const deleteProspect = (id) =>
  supabase.from('prospects').delete().eq('id', id)

// ── NOTES ────────────────────────────────────────────────────
export const getNotes = (prospectId) =>
  supabase
    .from('notes')
    .select('*, author:users!author_id(full_name)')
    .eq('prospect_id', prospectId)
    .order('created_at', { ascending: false })

export const createNote = (data) =>
  supabase.from('notes').insert(data).select(`*, author:users!author_id(full_name)`).single()

export const deleteNote = (id) =>
  supabase.from('notes').delete().eq('id', id)

// ── ACTIVITIES ────────────────────────────────────────────────
export const getActivities = ({ prospectId, assignedTo, status, upcoming } = {}) => {
  let query = supabase
    .from('activities')
    .select(`
      *,
      prospect:prospects(full_name, company),
      assigned_user:users!assigned_to(full_name)
    `)
    .order('due_at', { ascending: true })

  if (prospectId) query = query.eq('prospect_id', prospectId)
  if (assignedTo) query = query.eq('assigned_to', assignedTo)
  if (status) query = query.eq('status', status)
  if (upcoming) query = query.gte('due_at', new Date().toISOString())

  return query
}

export const createActivity = (data) =>
  supabase.from('activities').insert(data).select().single()

export const updateActivity = (id, data) =>
  supabase.from('activities').update(data).eq('id', id).select().single()

export const deleteActivity = (id) =>
  supabase.from('activities').delete().eq('id', id)

// ── LEAD SOURCES ─────────────────────────────────────────────
export const getLeadSources = () =>
  supabase.from('lead_sources').select('*').order('name')

export const createLeadSource = (data) =>
  supabase.from('lead_sources').insert(data).select().single()

export const updateLeadSource = (id, data) =>
  supabase.from('lead_sources').update(data).eq('id', id).select().single()

export const toggleLeadSource = (id, active) =>
  supabase.from('lead_sources').update({ active }).eq('id', id)

// ── WEBHOOK LOGS ─────────────────────────────────────────────
export const getWebhookLogs = (sourceId) => {
  let query = supabase
    .from('webhook_logs')
    .select('*, source:lead_sources(name)')
    .order('received_at', { ascending: false })
    .limit(50)
  if (sourceId) query = query.eq('source_id', sourceId)
  return query
}

// ── STATS DASHBOARD ──────────────────────────────────────────
export const getDashboardStats = async () => {
  const [total, byStatus, bySource, avgScore] = await Promise.all([
    supabase.from('prospects').select('id', { count: 'exact', head: true }),
    supabase.from('prospects').select('status').then(({ data }) => {
      if (!data) return {}
      return data.reduce((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc }, {})
    }),
    supabase.from('prospects')
      .select('source:lead_sources(name, type), id')
      .then(({ data }) => {
        if (!data) return []
        const map = {}
        data.forEach(p => {
          const key = p.source?.name || 'Manuel'
          map[key] = (map[key] || 0) + 1
        })
        return Object.entries(map).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count)
      }),
    supabase.from('prospects').select('score').then(({ data }) => {
      if (!data || !data.length) return 0
      return Math.round(data.reduce((s, p) => s + (p.score || 0), 0) / data.length)
    })
  ])

  return {
    total: total.count || 0,
    byStatus,
    bySource,
    avgScore
  }
}
