// ── PALETTE ─────────────────────────────────────────────────
export const C = {
  clay:       '#C4622D',
  clayLight:  '#E8845A',
  clayDark:   '#8B3E18',
  cream:      '#FAF6F0',
  creamDark:  '#F0E8DC',
  ink:        '#1C1917',
  inkLight:   '#3D3530',
  muted:      '#8C7B72',
  border:     '#E2D5CA',
  white:      '#FFFFFF',
  success:    '#2D7D5A',
  successLight:'#EAF5EE',
  warning:    '#BA7517',
  warningLight:'#FDF3E0',
  danger:     '#A32D2D',
  dangerLight:'#FBEAEA',
  info:       '#185FA5',
  infoLight:  '#EBF3FC',
}

// ── TYPOGRAPHY ───────────────────────────────────────────────
export const serif = { fontFamily: "'Cormorant Garamond', Georgia, serif" }
export const sans  = { fontFamily: "'DM Sans', sans-serif" }

// ── STATUS CONFIG ────────────────────────────────────────────
export const STATUS_CONFIG = {
  nouveau:     { label: 'Nouveau',     bg: C.infoLight,    text: C.info,    dot: C.info    },
  contacté:    { label: 'Contacté',   bg: C.warningLight, text: C.warning, dot: C.warning },
  qualifié:    { label: 'Qualifié',   bg: C.successLight, text: C.success, dot: C.success },
  proposition: { label: 'Proposition',bg: '#F3EEFB',      text: '#6B3FA0', dot: '#6B3FA0' },
  gagné:       { label: 'Gagné',      bg: C.successLight, text: C.success, dot: C.success },
  perdu:       { label: 'Perdu',      bg: C.dangerLight,  text: C.danger,  dot: C.danger  },
}

export const STATUS_ORDER = ['nouveau','contacté','qualifié','proposition','gagné','perdu']

// ── SOURCE TYPES ─────────────────────────────────────────────
export const SOURCE_TYPES = {
  manual:     { label: 'Manuel',          icon: '✏️', color: C.muted    },
  meta:       { label: 'Meta Ads',        icon: '📘', color: '#1877F2'  },
  linkedin:   { label: 'LinkedIn',        icon: '💼', color: '#0A66C2'  },
  website:    { label: 'Site web',        icon: '🌐', color: C.info     },
  csv_import: { label: 'Import CSV',      icon: '📂', color: C.warning  },
  whatsapp:   { label: 'WhatsApp',        icon: '💬', color: '#25D366'  },
  referral:   { label: 'Référence',       icon: '🤝', color: C.success  },
  other:      { label: 'Autre',           icon: '📌', color: C.muted    },
}

// ── ACTIVITY TYPES ────────────────────────────────────────────
export const ACTIVITY_TYPES = {
  tache:    { label: 'Tâche',     color: C.muted   },
  appel:    { label: 'Appel',     color: C.info    },
  email:    { label: 'Email',     color: C.clay    },
  reunion:  { label: 'Réunion',   color: '#6B3FA0' },
  relance:  { label: 'Relance',   color: C.warning },
}

export const ACTIVITY_STATUS = {
  a_faire:  { label: 'À faire',    bg: C.infoLight,    text: C.info    },
  en_cours: { label: 'En cours',   bg: C.warningLight, text: C.warning },
  termine:  { label: 'Terminé',    bg: C.successLight, text: C.success },
  annule:   { label: 'Annulé',     bg: C.dangerLight,  text: C.danger  },
}

// ── ROLES ─────────────────────────────────────────────────────
export const ROLES = {
  admin:      { label: 'Admin',       color: C.clay    },
  manager:    { label: 'Manager',     color: '#6B3FA0' },
  commercial: { label: 'Commercial',  color: C.info    },
  lecteur:    { label: 'Lecteur',     color: C.muted   },
}

// ── AVATAR COLORS ────────────────────────────────────────────
export const AVATAR_COLORS = [
  { bg: '#EBF3FC', text: C.info    },
  { bg: '#EAF5EE', text: C.success },
  { bg: '#EEEDFE', text: '#534AB7' },
  { bg: '#FAECE7', text: C.clay    },
  { bg: '#FDF3E0', text: C.warning },
]

export const avatarColor = (idx) => AVATAR_COLORS[Math.abs(idx) % AVATAR_COLORS.length]

export const scoreColor = (s) =>
  s >= 70 ? C.success : s >= 45 ? C.warning : C.danger

// ── HELPERS ──────────────────────────────────────────────────
export const initials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
