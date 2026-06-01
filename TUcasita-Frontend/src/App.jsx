import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import PropiedadPage from './pages/PropiedadPage'
import MisReservasPage from './pages/MisReservasPage'
import DashboardPage from './pages/DashboardPage'
import AdminPage from './pages/AdminPage' // 👈 1. ASEGURATE DE IMPORTAR TU PÁGINA DE ADMIN ACÁ
import ProfilePage from './pages/ProfilePage'


function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas Públicas */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/propiedad/:id" element={<PropiedadPage />} />
          
          {/* Ruta del Huésped */}
          <Route path="/mis-reservas" element={<MisReservasPage />} />
          
          {/* Ruta del Anfitrión (El dueño de casas) */}
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* 🚨 2. LA RUTA QUE TE FALTABA: El Panel del Administrador del Sistema */}
          <Route path="/admin" element={<AdminPage />} />
          
          <Route path="/perfil" element={<ProfilePage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App