import { useState, useEffect } from 'react'
import { getLeadSources, createLeadSource, updateLeadSource, toggleLeadSource, getWebhookLogs } from '@/lib/supabase'
import { C, sans, serif, SOURCE_TYPES } from '@/lib/constants'
import { Button, Card, CardHeader, Modal, Input, Select, PageHeader, EmptyState, Spinner, useToast } from '@/components/ui'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function SourcesPage() {
  const [sources, setSources] = useState([])
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [activeTab, setActiveTab] = useState('sources')
  const { show, ToastEl } = useToast()

  const load = async () => {
    setLoading(true)
    const [{ data: s }, { data: l }] = await Promise.all([
      getLeadSources(),
      getWebhookLogs(),
    ])
    setSources(s || [])
    setLogs(l || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (form) => {
    const { error } = await createLeadSource(form)
    if (error) { show('Erreur lors de la création', 'error'); return }
    show('Source créée !')
    setShowAdd(false)
    load()
  }

  const handleToggle = async (id, active) => {
    await toggleLeadSource(id, !active)
    setSources(s => s.map(x => x.id === id ? { ...x, active: !active } : x))
  }

  return (
    <div>
      {ToastEl}
      <PageHeader
        title="Sources d'acquisition"
        subtitle="Gérez vos canaux d'entrée de prospects"
        action={<Button onClick={() => setShowAdd(true)}>+ Nouvelle source</Button>}
      />

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: `1px solid ${C.border}`, paddingBottom: 0 }}>
        {[['sources', 'Sources configurées'], ['logs', 'Logs webhooks'], ['guide', 'Guide d\'intégration']].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)}
            style={{ padding: '8px 16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: activeTab === id ? 500 : 400, color: activeTab === id ? C.clay : C.muted, borderBottom: `2px solid ${activeTab === id ? C.clay : 'transparent'}`, marginBottom: -1, ...sans }}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}><Spinner size={28} /></div>
      ) : activeTab === 'sources' ? (
        <SourcesList sources={sources} onToggle={handleToggle} onRefresh={load} show={show} />
      ) : activeTab === 'logs' ? (
        <WebhookLogs logs={logs} />
      ) : (
        <IntegrationGuide sources={sources} />
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Nouvelle source d'acquisition">
        <SourceForm onSubmit={handleAdd} onCancel={() => setShowAdd(false)} />
      </Modal>
    </div>
  )
}

function SourcesList({ sources, onToggle, onRefresh, show }) {
  if (sources.length === 0) return <EmptyState icon="🔗" title="Aucune source configurée" subtitle="Ajoutez votre première source pour commencer à recevoir des prospects automatiquement." />

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 14 }}>
      {sources.map(s => {
        const cfg = SOURCE_TYPES[s.type] || SOURCE_TYPES.other
        return (
          <Card key={s.id} style={{ opacity: s.active ? 1 : 0.6 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cfg.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                  {cfg.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: C.ink, ...sans }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: C.muted, ...sans }}>{cfg.label}</div>
                </div>
              </div>
              <button onClick={() => onToggle(s.id, s.active)}
                style={{ width: 36, height: 20, borderRadius: 99, background: s.active ? C.success : C.border, border: 'none', cursor: 'pointer', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
                <span style={{ position: 'absolute', top: 2, left: s.active ? 18 : 2, width: 16, height: 16, borderRadius: '50%', background: C.white, transition: 'left 0.2s' }} />
              </button>
            </div>

            {s.platform && (
              <div style={{ fontSize: 12, color: C.muted, marginBottom: 8, ...sans }}>Plateforme : {s.platform}</div>
            )}

            {s.webhook_url && (
              <div style={{ marginTop: 8, padding: '8px 10px', background: C.cream, borderRadius: 7 }}>
                <div style={{ fontSize: 10, color: C.muted, marginBottom: 3, ...sans }}>URL Webhook</div>
                <div style={{ fontSize: 11, color: C.inkLight, fontFamily: 'monospace', wordBreak: 'break-all' }}>{s.webhook_url}</div>
              </div>
            )}

            <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: s.active ? C.successLight : C.creamDark, color: s.active ? C.success : C.muted, ...sans }}>
                {s.active ? 'Actif' : 'Inactif'}
              </span>
              <span style={{ fontSize: 11, color: C.muted, ...sans }}>
                {s.created_at ? format(new Date(s.created_at), 'd MMM yyyy', { locale: fr }) : '—'}
              </span>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function WebhookLogs({ logs }) {
  const statusColors = {
    received:  { bg: C.infoLight,    text: C.info    },
    processed: { bg: C.successLight, text: C.success },
    error:     { bg: C.dangerLight,  text: C.danger  },
    duplicate: { bg: C.warningLight, text: C.warning },
  }

  if (logs.length === 0) return <EmptyState icon="📋" title="Aucun log" subtitle="Les logs apparaîtront ici lorsque des leads seront reçus via webhook." />

  return (
    <Card padding="0">
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, ...sans }}>
        <thead>
          <tr style={{ background: C.cream }}>
            {['Source', 'Statut', 'Prospect créé', 'Date de réception'].map(h => (
              <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', borderBottom: `1px solid ${C.border}` }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {logs.map((log, i) => {
            const sc = statusColors[log.status] || statusColors.received
            return (
              <tr key={log.id} style={{ borderBottom: i < logs.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                <td style={{ padding: '10px 16px', fontWeight: 500, color: C.ink }}>{log.source?.name || '—'}</td>
                <td style={{ padding: '10px 16px' }}>
                  <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: sc.bg, color: sc.text, fontWeight: 500 }}>{log.status}</span>
                </td>
                <td style={{ padding: '10px 16px', color: log.prospect_id ? C.success : C.muted }}>
                  {log.prospect_id ? '✓ Créé' : '—'}
                </td>
                <td style={{ padding: '10px 16px', color: C.muted, fontSize: 12 }}>
                  {log.received_at ? format(new Date(log.received_at), 'd MMM yyyy HH:mm', { locale: fr }) : '—'}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Card>
  )
}

function IntegrationGuide({ sources }) {
  const metaSource = sources.find(s => s.type === 'meta')
  const linkedinSource = sources.find(s => s.type === 'linkedin')

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      {/* Meta */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#1877F215', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📘</div>
          <h3 style={{ fontSize: 16, fontWeight: 500, color: C.ink, margin: 0, ...serif }}>Meta Lead Ads</h3>
        </div>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 14, ...sans }}>
          Connectez vos formulaires Facebook & Instagram pour recevoir les leads automatiquement dans ProspectCI via Zapier ou Make.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { num: 1, text: 'Créer la source "Meta Ads" dans ProspectCI' },
            { num: 2, text: 'Dans Zapier : nouveau Zap → Trigger = "Facebook Lead Ads"' },
            { num: 3, text: 'Action = "Webhooks by Zapier" → POST → votre URL Supabase Edge Function' },
            { num: 4, text: 'Mapper les champs : prénom, nom, email, téléphone' },
            { num: 5, text: 'Activer le Zap et tester avec un lead fictif' },
          ].map(step => (
            <div key={step.num} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: `${C.clay}18`, color: C.clay, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>{step.num}</div>
              <span style={{ fontSize: 13, color: C.inkLight, lineHeight: 1.5, ...sans }}>{step.text}</span>
            </div>
          ))}
        </div>
        {!metaSource && (
          <div style={{ marginTop: 16, padding: '10px 14px', background: C.warningLight, borderRadius: 8, fontSize: 12, color: C.warning, ...sans }}>
            ⚠️ Créez d'abord une source de type "Meta Ads" pour obtenir votre URL webhook.
          </div>
        )}
      </Card>

      {/* LinkedIn */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#0A66C215', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>💼</div>
          <h3 style={{ fontSize: 16, fontWeight: 500, color: C.ink, margin: 0, ...serif }}>LinkedIn Lead Gen</h3>
        </div>
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 14, ...sans }}>
          Connectez vos formulaires LinkedIn Lead Gen Forms pour capturer les contacts de vos campagnes publicitaires.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { num: 1, text: 'Créer la source "LinkedIn Lead Gen" dans ProspectCI' },
            { num: 2, text: 'Dans Zapier : Trigger = "LinkedIn Lead Gen Forms"' },
            { num: 3, text: 'Connecter votre compte LinkedIn Ads' },
            { num: 4, text: 'Action = Webhook POST vers votre Edge Function Supabase' },
            { num: 5, text: 'Mapper : firstName + lastName → full_name, email, company' },
          ].map(step => (
            <div key={step.num} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#0A66C215', color: '#0A66C2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 600, flexShrink: 0 }}>{step.num}</div>
              <span style={{ fontSize: 13, color: C.inkLight, lineHeight: 1.5, ...sans }}>{step.text}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Edge Function Supabase */}
      <Card style={{ gridColumn: '1 / -1' }}>
        <CardHeader title="Edge Function Supabase (webhook endpoint)" />
        <p style={{ fontSize: 13, color: C.muted, marginBottom: 12, ...sans }}>
          Déployez cette fonction dans votre projet Supabase (<code style={{ background: C.cream, padding: '1px 5px', borderRadius: 4, fontSize: 12 }}>supabase/functions/webhook-leads/index.ts</code>) pour recevoir les leads de Zapier/Make.
        </p>
        <pre style={{ background: C.ink, color: '#9FE1CB', borderRadius: 10, padding: '16px 20px', fontSize: 12, overflowX: 'auto', lineHeight: 1.6, margin: 0, fontFamily: 'monospace' }}>
{`import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

serve(async (req) => {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )
  
  const body = await req.json()
  const { source_id, full_name, email, phone, 
          company, campaign, external_id } = body

  const { data } = await supabase.rpc("create_prospect_from_webhook", {
    p_source_id:   source_id,
    p_full_name:   full_name,
    p_email:       email,
    p_phone:       phone || null,
    p_company:     company || null,
    p_campaign:    campaign || null,
    p_external_id: external_id || null,
    p_raw_data:    body,
  })

  return new Response(JSON.stringify({ ok: true, prospect_id: data }), {
    headers: { "Content-Type": "application/json" }
  })
})`}
        </pre>
      </Card>
    </div>
  )
}

function SourceForm({ onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: '', type: 'manual', platform: '', webhook_url: '' })
  const [saving, setSaving] = useState(false)
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await onSubmit({ ...form, active: true })
    setSaving(false)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Input label="Nom de la source" value={form.name} onChange={set('name')} required placeholder="Ex: Campagne Meta Juin 2025" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        <Select label="Type" value={form.type} onChange={set('type')}
          options={Object.entries(SOURCE_TYPES).map(([k, v]) => ({ value: k, label: `${v.icon} ${v.label}` }))} />
        <Input label="Plateforme" value={form.platform} onChange={set('platform')} placeholder="Facebook, Instagram…" />
      </div>
      <Input label="URL Webhook (optionnel)" value={form.webhook_url} onChange={set('webhook_url')} placeholder="https://hooks.zapier.com/…" />
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
        <Button variant="secondary" onClick={onCancel} type="button">Annuler</Button>
        <Button type="submit" loading={saving}>Créer la source</Button>
      </div>
    </form>
  )
}
