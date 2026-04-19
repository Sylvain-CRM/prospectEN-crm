import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Layout from '@/components/Layout'
import LoginPage          from '@/pages/LoginPage'
import DashboardPage      from '@/pages/DashboardPage'
import ProspectsPage      from '@/pages/ProspectsPage'
import ProspectDetailPage from '@/pages/ProspectDetailPage'
import ActivitesPage      from '@/pages/ActivitesPage'
import SourcesPage        from '@/pages/SourcesPage'
import EquipePage         from '@/pages/EquipePage'
import { Spinner } from '@/components/ui'
import { C } from '@/lib/constants'

// Route protégée — redirige vers /login si non connecté
function PrivateRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#FAF6F0' }}>
      <Spinner size={32} />
    </div>
  )

  return user ? children : <Navigate to="/login" replace />
}

// Route admin/manager seulement
function AdminRoute({ children }) {
  const { profile } = useAuth()
  if (profile?.role === 'lecteur') return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />

      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<DashboardPage />} />
        <Route path="prospects" element={<ProspectsPage />} />
        <Route path="prospects/:id" element={<ProspectDetailPage />} />
        <Route path="activites" element={<ActivitesPage />} />
        <Route path="sources" element={<AdminRoute><SourcesPage /></AdminRoute>} />
        <Route path="equipe" element={<AdminRoute><EquipePage /></AdminRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
