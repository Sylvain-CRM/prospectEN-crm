import { useState } from 'react'
import { C, sans, serif, avatarColor, initials, STATUS_CONFIG, ROLES } from '@/lib/constants'

// ── BUTTON ───────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', disabled, loading, onClick, type = 'button', style = {} }) {
  const sizes = { sm: '6px 12px', md: '9px 18px', lg: '12px 24px' }
  const variants = {
    primary:   { background: C.clay,      color: C.cream,    border: 'none' },
    secondary: { background: 'transparent', color: C.inkLight, border: `1px solid ${C.border}` },
    ghost:     { background: 'transparent', color: C.clay,     border: 'none' },
    danger:    { background: C.dangerLight, color: C.danger,   border: `1px solid ${C.danger}33` },
  }
  const v = variants[variant]
  return (
    <button type={type} disabled={disabled || loading} onClick={onClick}
      style={{
        padding: sizes[size], ...v, borderRadius: 8, fontSize: size === 'sm' ? 12 : 13,
        fontWeight: 500, cursor: (disabled || loading) ? 'not-allowed' : 'pointer',
        opacity: (disabled || loading) ? 0.6 : 1, transition: 'all 0.15s',
        display: 'inline-flex', alignItems: 'center', gap: 6, ...sans, ...style
      }}
      onMouseOver={e => { if (!disabled && !loading && variant === 'primary') e.currentTarget.style.background = C.clayDark }}
      onMouseOut={e => { if (!disabled && !loading && variant === 'primary') e.currentTarget.style.background = C.clay }}
    >
      {loading ? 'Chargement…' : children}
    </button>
  )
}

// ── BADGE / STATUS PILL ──────────────────────────────────────
export function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.nouveau
  return (
    <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 99, background: cfg.bg, color: cfg.text, fontWeight: 500, whiteSpace: 'nowrap', ...sans }}>
      {cfg.label}
    </span>
  )
}

export function RoleBadge({ role }) {
  const cfg = ROLES[role] || ROLES.lecteur
  return (
    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 99, background: `${cfg.color}18`, color: cfg.color, fontWeight: 500, ...sans }}>
      {cfg.label}
    </span>
  )
}

// ── AVATAR ────────────────────────────────────────────────────
export function Avatar({ name = '', size = 34, index = 0 }) {
  const av = avatarColor(index)
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: av.bg, color: av.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.35, fontWeight: 600, flexShrink: 0 }}>
      {initials(name)}
    </div>
  )
}

// ── SCORE BAR ─────────────────────────────────────────────────
export function ScoreBar({ score, width = 52 }) {
  const color = score >= 70 ? C.success : score >= 45 ? C.warning : C.danger
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width, height: 4, borderRadius: 99, background: C.creamDark || '#F0E8DC', overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 99 }} />
      </div>
      <span style={{ fontSize: 11, color: C.muted, ...sans }}>{score}</span>
    </div>
  )
}

// ── INPUT ─────────────────────────────────────────────────────
export function Input({ label, value, onChange, type = 'text', placeholder, required, error, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 500, color: C.inkLight, letterSpacing: '0.06em', textTransform: 'uppercase', ...sans }}>{label}{required && ' *'}</label>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} required={required}
        style={{ padding: '9px 12px', border: `1.5px solid ${error ? C.danger : C.border}`, borderRadius: 8, fontSize: 13, color: C.ink, background: C.white, outline: 'none', ...sans, ...style }}
        onFocus={e => e.target.style.borderColor = C.clay}
        onBlur={e => e.target.style.borderColor = error ? C.danger : C.border}
      />
      {error && <span style={{ fontSize: 11, color: C.danger, ...sans }}>{error}</span>}
    </div>
  )
}

export function Select({ label, value, onChange, options = [], required, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 500, color: C.inkLight, letterSpacing: '0.06em', textTransform: 'uppercase', ...sans }}>{label}{required && ' *'}</label>}
      <select value={value} onChange={onChange} required={required}
        style={{ padding: '9px 12px', border: `1.5px solid ${C.border}`, borderRadius: 8, fontSize: 13, color: C.ink, background: C.white, outline: 'none', cursor: 'pointer', ...sans, ...style }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

export function Textarea({ label, value, onChange, placeholder, rows = 3, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
      {label && <label style={{ fontSize: 11, fontWeight: 500, color: C.inkLight, letterSpacing: '0.06em', textTransform: 'uppercase', ...sans }}>{label}</label>}
      <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        style={{ padding: '9px 12px', border: `1.5px solid ${C.border}`, borderRadius: 8, fontSize: 13, color: C.ink, background: C.white, outline: 'none', resize: 'vertical', ...sans, ...style }}
        onFocus={e => e.target.style.borderColor = C.clay}
        onBlur={e => e.target.style.borderColor = C.border}
      />
    </div>
  )
}

// ── CARD ──────────────────────────────────────────────────────
export function Card({ children, style = {}, padding = '20px 24px' }) {
  return (
    <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding, ...style }}>
      {children}
    </div>
  )
}

export function CardHeader({ title, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
      <span style={{ fontSize: 14, fontWeight: 500, color: C.ink, ...sans }}>{title}</span>
      {action}
    </div>
  )
}

// ── MODAL ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 520 }) {
  if (!open) return null
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(28,25,23,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: C.cream, borderRadius: 14, width: '100%', maxWidth: width, maxHeight: '90vh', overflow: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: 18, fontWeight: 400, color: C.ink, margin: 0, ...serif }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, fontSize: 20, lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: '20px 24px' }}>{children}</div>
      </div>
    </div>
  )
}

// ── EMPTY STATE ───────────────────────────────────────────────
export function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', textAlign: 'center' }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>{icon}</div>
      <h3 style={{ fontSize: 18, fontWeight: 400, color: C.ink, margin: '0 0 6px', ...serif }}>{title}</h3>
      <p style={{ fontSize: 13, color: C.muted, margin: '0 0 20px', ...sans }}>{subtitle}</p>
      {action}
    </div>
  )
}

// ── STAT METRIC CARD ──────────────────────────────────────────
export function MetricCard({ label, value, sub, color = C.clay }) {
  return (
    <div style={{ background: C.white, border: `1px solid ${C.border}`, borderRadius: 12, padding: '18px 20px', flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 11, color: C.muted, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 8, ...sans }}>{label}</div>
      <div style={{ fontSize: 28, fontWeight: 400, color, lineHeight: 1, ...serif }}>{value}</div>
      <div style={{ fontSize: 12, color: C.muted, marginTop: 6, ...sans }}>{sub}</div>
    </div>
  )
}

// ── PAGE HEADER ───────────────────────────────────────────────
export function PageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
      <div>
        <h1 style={{ fontSize: 26, fontWeight: 400, color: C.ink, margin: '0 0 4px', ...serif }}>{title}</h1>
        {subtitle && <p style={{ color: C.muted, fontSize: 13, margin: 0, ...sans }}>{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

// ── SPINNER ───────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <div style={{ width: size, height: size, border: `2px solid ${C.border}`, borderTopColor: C.clay, borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
  )
}

// ── TOAST (léger, sans lib) ───────────────────────────────────
export function Toast({ message, type = 'success', onClose }) {
  const colors = { success: C.success, error: C.danger, info: C.info }
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 2000, background: C.ink, color: C.cream, padding: '12px 18px', borderRadius: 10, fontSize: 13, display: 'flex', alignItems: 'center', gap: 10, ...sans, boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', background: colors[type], flexShrink: 0 }} />
      {message}
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: C.muted, marginLeft: 6 }}>×</button>
    </div>
  )
}

export function useToast() {
  const [toast, setToast] = useState(null)
  const show = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }
  const ToastEl = toast ? <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} /> : null
  return { show, ToastEl }
}

// ── WAX PATTERN (décoration) ──────────────────────────────────
export function WaxPattern({ opacity = 0.06 }) {
  return (
    <svg width="100%" height="100%" style={{ opacity, position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden>
      <defs>
        <pattern id="wax" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
          <circle cx="30" cy="30" r="20" fill="none" stroke="#E8845A" strokeWidth="1.5" />
          <circle cx="30" cy="30" r="10" fill="none" stroke="#E8845A" strokeWidth="1" />
          <circle cx="0"  cy="0"  r="10" fill="none" stroke="#E8845A" strokeWidth="0.8" />
          <circle cx="60" cy="0"  r="10" fill="none" stroke="#E8845A" strokeWidth="0.8" />
          <circle cx="0"  cy="60" r="10" fill="none" stroke="#E8845A" strokeWidth="0.8" />
          <circle cx="60" cy="60" r="10" fill="none" stroke="#E8845A" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wax)" />
    </svg>
  )
}
