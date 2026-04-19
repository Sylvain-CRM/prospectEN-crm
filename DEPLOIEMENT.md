# ProspectCI — Guide de déploiement complet

## Prérequis
- Node.js 18+ installé
- Un compte Supabase (gratuit) : https://supabase.com
- Un compte Vercel (gratuit) : https://vercel.com
- Git installé

---

## ÉTAPE 1 — Configurer Supabase

### 1.1 Créer le projet
1. Aller sur https://supabase.com → "New project"
2. Choisir un nom : `prospectci`
3. Définir un mot de passe de base de données (conservez-le)
4. Région : choisir **Europe West** (Paris) pour la Côte d'Ivoire

### 1.2 Exécuter le schéma SQL
1. Dans Supabase Dashboard → **SQL Editor**
2. Copier-coller le contenu de `crm_schema.sql`
3. Cliquer **Run** — toutes les tables, RLS et fonctions seront créées

### 1.3 Récupérer vos clés API
Dans **Settings → API** :
- `Project URL` → votre `VITE_SUPABASE_URL`
- `anon / public key` → votre `VITE_SUPABASE_ANON_KEY`

### 1.4 Activer l'authentification email
Dans **Authentication → Providers** :
- Email : activé par défaut ✓
- Optionnel : désactiver "Confirm email" pour les tests

### 1.5 Créer le premier utilisateur Admin
Dans **Authentication → Users** → "Add user" :
- Email : votre email
- Password : mot de passe fort

Puis dans **SQL Editor**, exécuter :
```sql
INSERT INTO users (id, email, full_name, role)
VALUES (
  '<UUID_DE_VOTRE_USER>', -- copié depuis Auth > Users
  'votre@email.ci',
  'Votre Nom',
  'admin'
);
```

---

## ÉTAPE 2 — Configurer le projet local

```bash
# Cloner / créer le dossier
cd prospectci-crm

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env.local

# Éditer .env.local avec vos vraies valeurs
nano .env.local
```

Contenu de `.env.local` :
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6...
```

```bash
# Lancer en développement
npm run dev
# → http://localhost:5173
```

---

## ÉTAPE 3 — Déployer sur Vercel

### 3.1 Via GitHub (recommandé)
```bash
# Initialiser git
git init
git add .
git commit -m "Initial commit — ProspectCI CRM"

# Créer un dépôt sur GitHub, puis :
git remote add origin https://github.com/VOTRE_USER/prospectci-crm.git
git push -u origin main
```

1. Aller sur https://vercel.com → "New Project"
2. Importer votre dépôt GitHub
3. Framework Preset : **Vite**
4. Dans **Environment Variables**, ajouter :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Cliquer **Deploy**

✅ Votre CRM sera en ligne sur `https://prospectci-crm.vercel.app`

### 3.2 Via Vercel CLI (alternatif)
```bash
npm install -g vercel
vercel
# Suivre les instructions
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY
vercel --prod
```

---

## ÉTAPE 4 — Déployer l'Edge Function (webhooks)

```bash
# Installer Supabase CLI
npm install -g supabase

# Se connecter
supabase login

# Initialiser dans le projet
supabase init

# Créer la fonction
supabase functions new webhook-leads

# Copier le code de la fonction (voir SourcesPage > Guide d'intégration)
# Déployer
supabase functions deploy webhook-leads --project-ref VOTRE_PROJECT_REF
```

URL de votre webhook :
```
https://VOTRE_PROJECT_ID.supabase.co/functions/v1/webhook-leads
```

---

## ÉTAPE 5 — Connecter Meta Ads via Zapier

1. Créer un compte Zapier : https://zapier.com
2. Nouveau Zap :
   - **Trigger** : Facebook Lead Ads → "New Lead"
   - Connecter votre page Facebook / compte publicitaire
3. **Action** : Webhooks by Zapier → "POST"
   - URL : `https://VOTRE_PROJECT_ID.supabase.co/functions/v1/webhook-leads`
   - Payload Type : `json`
   - Data :
     ```json
     {
       "source_id": "UUID_SOURCE_META_DEPUIS_SUPABASE",
       "full_name": "{{field:full_name}}",
       "email": "{{field:email}}",
       "phone": "{{field:phone_number}}",
       "campaign": "{{campaign_name}}",
       "external_id": "{{lead_id}}"
     }
     ```
4. Tester et activer le Zap

---

## ÉTAPE 6 — Connecter LinkedIn via Zapier

Même principe :
- **Trigger** : LinkedIn Lead Gen Forms → "New Lead Gen Form Response"
- **Action** : Webhooks by Zapier → POST vers votre Edge Function
- Mapper :
  ```json
  {
    "source_id": "UUID_SOURCE_LINKEDIN_DEPUIS_SUPABASE",
    "full_name": "{{first_name}} {{last_name}}",
    "email": "{{email_address}}",
    "company": "{{company}}",
    "campaign": "{{form_name}}",
    "external_id": "{{response_id}}"
  }
  ```

---

## Structure des fichiers

```
prospectci-crm/
├── index.html
├── vite.config.js
├── package.json
├── .env.example
├── .env.local          ← à créer (non commité)
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── lib/
    │   ├── supabase.js  ← toutes les requêtes DB
    │   └── constants.js ← design tokens, configs
    ├── context/
    │   └── AuthContext.jsx
    ├── components/
    │   ├── ui.jsx       ← composants réutilisables
    │   └── Layout.jsx   ← sidebar + shell
    └── pages/
        ├── LoginPage.jsx
        ├── DashboardPage.jsx
        ├── ProspectsPage.jsx
        ├── ProspectDetailPage.jsx
        ├── ActivitesPage.jsx
        ├── SourcesPage.jsx
        └── EquipePage.jsx
```

---

## Commandes utiles

```bash
npm run dev      # Développement local
npm run build    # Build production
npm run preview  # Prévisualiser le build
```

---

## Coûts estimés

| Service        | Plan gratuit            | Limite                    |
|----------------|-------------------------|---------------------------|
| Supabase       | Free tier               | 50 000 utilisateurs actifs, 500 MB DB |
| Vercel         | Hobby (gratuit)         | Déploiements illimités    |
| Zapier         | Free                    | 100 tâches/mois           |
| Zapier Starter | ~20$/mois               | 750 tâches/mois           |

**Pour démarrer : 0 FCFA / mois**

---

## Domaine personnalisé (optionnel)

Dans Vercel → Settings → Domains :
- Ajouter `crm.votreentreprise.ci`
- Configurer le DNS chez votre registrar (OrangeCi, etc.)
- Le certificat SSL est automatique ✓
