import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function LoginPage() {
  const [tab, setTab] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    email: '', password: '', nombre: '', apellido: '', telefono: ''
  })

  // 1. CONTROL DE ACCESO E INICIO DE SESIÓN
  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      // Autenticación inicial contra el endpoint de .NET
      const { data } = await api.post('/auth/login', loginForm)

      // Recuperación explícita del perfil extendido utilizando el Bearer recibido
      const profile = await api.get('/auth/profile', {
        headers: { Authorization: `Bearer ${data.token}` }
      })

      // Inicialización del estado global de autenticación
      login(data.token, profile.data)

      // Enrutamiento algorítmico según los privilegios del usuario
      const roles = profile.data.roles?.map(r => r.toLowerCase()) || []

      if (roles.includes('admin') || roles.includes('administrador')) {
        navigate('/admin')
      } else if (roles.includes('anfitrion')) {
        navigate('/dashboard')
      } else {
        navigate('/')
      }

    } catch (err) {
      console.error("Error en flujo de autenticación:", err)
      if (err.response?.status === 401) {
        setError('El correo electrónico o la contraseña son incorrectos.')
      } else {
        setError('Ocurrió un error en el servidor. Por favor, intenta más tarde.')
      }
    } finally {
      setLoading(false)
    }
  }

  // 2. REGISTRO DE NUEVOS USUARIOS (HUÉSPEDES POR DEFECTO)
  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/register', registerForm)
      
      // Transición limpia al Login precargando los datos creados
      setTab('login')
      setLoginForm({ email: registerForm.email, password: registerForm.password })
      setError('') // Limpiar mensajes residuales
    } catch (err) {
      console.error("Error en flujo de registro:", err)
      if (err.response?.status === 400) {
        setError('El correo electrónico ya se encuentra registrado en el sistema.')
      } else {
        setError('No se pudo procesar el registro. Verifica los campos.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen bg-white">
      {/* SECCIÓN IZQUIERDA: DISEÑO VISUAL E IMPACTO */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-gray-900">
        <img
          src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200"
          alt="interior residencial"
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 flex flex-col justify-end p-16 text-white bg-gradient-to-t from-black/80 via-black/20 to-transparent">
          <h2 className="text-4xl font-extrabold mb-4 tracking-tight leading-tight">
            Encuentra tu próximo hogar hoy.
          </h2>
          <p className="text-lg text-gray-200 max-w-md font-medium">
            Únete a nuestra plataforma para gestionar reservas, asegurar estadías y conectar con espacios verificados.
          </p>
        </div>
      </div>

      {/* SECCIÓN DERECHA: FLUJO DE FORMULARIOS */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 md:p-16">
        <div className="w-full max-w-md">
          {/* Isotipo corporativo */}
          <div className="flex items-center gap-2.5 mb-8 cursor-pointer" onClick={() => navigate('/')}>
            <div className="bg-teal-600 text-white p-2 rounded-xl shadow-sm">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <span className="text-2xl font-black text-gray-800 tracking-tight">TuCasita</span>
          </div>

          <div className="mb-6">
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
              {tab === 'login' ? '¡Bienvenido de nuevo!' : 'Comienza tu viaje'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {tab === 'login' ? 'Ingresa tus credenciales de acceso.' : 'Completa el formulario para darte de alta.'}
            </p>
          </div>

          {/* Selector de pestañas (Tabs) */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              type="button"
              onClick={() => { setTab('login'); setError('') }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === 'login' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => { setTab('register'); setError('') }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === 'register' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              Crear Cuenta
            </button>
          </div>

          {/* Banner centralizado para manejo de errores */}
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm p-3.5 rounded-xl mb-5 font-medium flex items-start gap-2 animate-fadeIn">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* FORMULARIO DE INICIO DE SESIÓN */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-gray-400 text-lg">✉</span>
                <input
                  type="email"
                  placeholder="Correo electrónico"
                  value={loginForm.email}
                  onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                  required
                />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-gray-400 text-lg">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Contraseña"
                  value={loginForm.password}
                  onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full pl-10 pr-10 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-gray-400 hover:text-gray-600 focus:outline-none text-base"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
              <div className="text-right">
                <a href="#" className="text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-700 text-white py-3.5 rounded-xl font-bold hover:bg-teal-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? 'Validando credenciales...' : 'Ingresar'}
              </button>
            </form>
          )}

          {/* FORMULARIO DE REGISTRO */}
          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  placeholder="Nombre"
                  value={registerForm.nombre}
                  onChange={e => setRegisterForm({ ...registerForm, nombre: e.target.value })}
                  className="w-1/2 px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                  required
                />
                <input
                  type="text"
                  placeholder="Apellido"
                  value={registerForm.apellido}
                  onChange={e => setRegisterForm({ ...registerForm, apellido: e.target.value })}
                  className="w-1/2 px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                  required
                />
              </div>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={registerForm.email}
                onChange={e => setRegisterForm({ ...registerForm, email: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                required
              />
              <input
                type="tel"
                placeholder="Número telefónico"
                value={registerForm.telefono}
                onChange={e => setRegisterForm({ ...registerForm, telefono: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                required
              />
              <input
                type="password"
                placeholder="Definir contraseña de acceso"
                value={registerForm.password}
                onChange={e => setRegisterForm({ ...registerForm, password: e.target.value })}
                className="w-full px-4 py-3 bg-gray-50/50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all font-medium text-gray-800"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-teal-700 text-white py-3.5 rounded-xl font-bold hover:bg-teal-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {loading ? 'Creando cuenta...' : 'Confirmar registro'}
              </button>
            </form>
          )}

          {/* Términos de uso legales */}
          <p className="text-center text-xs text-gray-400 mt-8 leading-relaxed">
            Al continuar en la plataforma, declaras estar de acuerdo con nuestros{' '}
            <a href="#" className="text-teal-600 font-semibold hover:underline">Términos de servicio</a>
            {' '}y nuestras{' '}
            <a href="#" className="text-teal-600 font-semibold hover:underline">Políticas de privacidad de datos</a>.
          </p>
        </div>
      </div>
    </div>
  )
}