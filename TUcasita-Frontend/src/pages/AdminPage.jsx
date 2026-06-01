import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function AdminPage() {
  const [tab, setTab] = useState('dashboard')
  const [usuarios, setUsuarios] = useState([])
  const [propiedades, setPropiedades] = useState([])
  const [reservas, setReservas] = useState([])
  const [loading, setLoading] = useState(true)

  const [metricas, setMetricas] = useState({
    totalIngresos: 0,
    usuariosActivos: 0,
    propiedadesTotales: 0,
    reservasPendientes: 0
  })

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    cargarDatosAdmin()
  }, [user])

  const cargarDatosAdmin = async () => {
    try {
      setLoading(true)
      const [userRes, propRes, resRes] = await Promise.all([
        api.get('/Admin/usuarios'),
        api.get('/Admin/propiedades'),
        api.get('/Admin/reservas')
      ])

      setUsuarios(userRes.data)
      setPropiedades(propRes.data)
      setReservas(resRes.data)

      // 📊 Métricas corregidas: Filtrando solo usuarios y propiedades realmente activos
      const ingresos = resRes.data
        .filter(r => r.estado === 'Confirmada' || r.estado === 'Completada')
        .reduce((sum, r) => sum + (r.precio_Total || 0), 0)

      const usuariosActivos = userRes.data.filter(u => u.estado === 'Activo').length
      const propiedadesDisponibles = propRes.data.filter(p => p.estado === 'Disponible').length
      const pendientes = resRes.data.filter(r => r.estado === 'Pendiente').length

      setMetricas({
        totalIngresos: ingresos,
        usuariosActivos: usuariosActivos,
        propiedadesTotales: propiedadesDisponibles,
        reservasPendientes: pendientes
      })

    } catch (error) {
      console.error("Error cargando el panel de administración:", error)
    } finally {
      setLoading(false)
    }
  }

  // 👥 HU-22: Alternar Estado del Usuario (Suspender / Activar)
  const cambiarEstadoUsuario = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'Activo' ? 'Suspendido' : 'Activo';
    const accion = nuevoEstado === 'Activo' ? 'Reactivar' : 'Suspender';

    try {
      await api.put(`/admin/usuarios/${id}/estado`, `"${nuevoEstado}"`, {
        headers: { 'Content-Type': 'application/json' }
      });
      setUsuarios(prev => prev.map(u =>
        u.id_Usuario === id ? { ...u, estado: nuevoEstado } : u
      ));
    } catch (err) {
      console.error(err);
      alert('Error al cambiar estado');
    }
  };

  // 🏠 HU-22: Alternar Estado de la Propiedad (Forzar Baja / Habilitar)
  const handleTogglePropiedad = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'Disponible' ? 'Bloqueado' : 'Disponible';
    const accion = nuevoEstado === 'Disponible' ? 'Habilitar' : 'Bloquear';
   

    try {
      await api.put(`/admin/propiedades/${id}/estado`, { estado: nuevoEstado });
      
      cargarDatosAdmin(); // refresca la tabla
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cambiar estado');
    }
  };

  // 📅 HU-23: Cancelar por Fuerza Mayor / Conflicto drástico
  const handleCancelarFuerzaMayor = async (id) => {
    
    try {
      await api.put(`/Admin/reservas/${id}/cancelar-fuerza-mayor`)
      
      cargarDatosAdmin()
    } catch (err) {
      alert(err.response?.data?.message || 'Error al cancelar reserva')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50/50 flex">

      {/* SIDEBAR DEL ADMINISTRADOR */}
      <div className="w-64 bg-white text-gray-700 flex flex-col fixed h-full border-r border-gray-100 shadow-sm">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="bg-teal-600 text-white p-1.5 rounded-lg">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <span className="font-bold text-xl text-gray-800 tracking-tight">TuCasita</span>
            <span className="text-xs bg-teal-50 text-teal-700 font-semibold px-1.5 py-0.5 rounded ml-1">Admin</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          <button
            onClick={() => setTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tab === 'dashboard'
              ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 pl-3 font-semibold'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
          >
            📊 Panel y Métricas
          </button>
          <button
            onClick={() => setTab('usuarios')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tab === 'usuarios'
              ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 pl-3 font-semibold'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
          >
            👥 Gestión Usuarios
          </button>
          <button
            onClick={() => setTab('propiedades')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tab === 'propiedades'
              ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 pl-3 font-semibold'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
          >
            🏠 Control Propiedades
          </button>
          <button
            onClick={() => setTab('reservas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${tab === 'reservas'
              ? 'bg-teal-50 text-teal-700 border-l-4 border-teal-600 pl-3 font-semibold'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`}
          >
            📅 Auditoría Reservas
          </button>

          <div className="border-t border-gray-100 my-4" />

          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            👤 Ir a Vista Huésped
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <p className="text-xs text-gray-400">Sesión iniciada como:</p>
          <p className="text-sm font-semibold text-gray-700 truncate">{user?.nombre}</p>
          <button onClick={logout} className="text-xs text-gray-400 hover:text-red-500 font-medium underline mt-2 block">
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* CUERPO CENTRAL */}
      <div className="ml-64 flex-1 p-8">

        {/* TAB 1: DASHBOARD */}
        {tab === 'dashboard' && (
          <div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-800">Panel de Métricas Globales</h1>
              <p className="text-gray-500">Monitoreo del rendimiento de TuCasita en tiempo real</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Volumen Transaccionado</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">${metricas.totalIngresos.toLocaleString()} USD</p>
                </div>
                <div className="bg-teal-50 text-teal-600 p-3 rounded-xl text-xl">💰</div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Usuarios Activos</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{metricas.usuariosActivos}</p>
                </div>
                <div className="bg-teal-50 text-teal-600 p-3 rounded-xl text-xl">👥</div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Alojamientos Disponibles</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{metricas.propiedadesTotales}</p>
                </div>
                <div className="bg-teal-50 text-teal-600 p-3 rounded-xl text-xl">🏠</div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Reservas Pendientes</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{metricas.reservasPendientes}</p>
                </div>
                <div className="bg-amber-50 text-amber-600 p-3 rounded-xl text-xl">⏳</div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 text-lg mb-2">Acciones Rápidas del Sistema</h3>
              <p className="text-sm text-gray-500 mb-4">Como administrador general del sistema, dispones del control de auditoría sobre los alojamientos publicados y la resolución de conflictos financieros o de reservas.</p>
              <div className="flex gap-3">
                <button onClick={() => setTab('usuarios')} className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl font-semibold transition-colors">Auditar Usuarios</button>
                <button onClick={() => setTab('propiedades')} className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 px-4 py-2.5 rounded-xl font-semibold transition-colors">Revisar Alojamientos</button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: GESTIÓN DE USUARIOS */}
        {tab === 'usuarios' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Control de Cuentas de Usuarios</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/70 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Nombre completo</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Roles</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {usuarios.map(u => (
                    <tr key={u.id_Usuario} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{u.nombre} {u.apellido}</td>
                      <td className="px-6 py-4 text-gray-600">{u.email}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-1.5">
                          {u.roles?.map((r, idx) => (
                            <span key={idx} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wide">
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${u.estado === 'Activo' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                          }`}>
                          {u.estado || 'Activo'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => cambiarEstadoUsuario(u.id_Usuario, u.estado || 'Activo')}
                          className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-colors ${(u.estado || 'Activo') === 'Activo'
                            ? 'bg-red-50 text-red-600 hover:bg-red-100/70'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100/70'
                            }`}
                        >
                          {u.estado === 'Suspendido' ? '✅ Reactivar' : '⛔ Suspender'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: CONTROL DE PROPIEDADES */}
        {tab === 'propiedades' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Listado Global de Alojamientos</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/70 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Propiedad</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Propietario</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Ubicación</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Precio/Mes</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Remover / Audit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {propiedades.map(p => (
                    <tr key={p.id_Propiedad} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-800">{p.titulo}</td>
                      <td className="px-6 py-4 text-gray-600">{p.propietario}</td>
                      <td className="px-6 py-4 text-gray-500">📍 {p.ciudad}, {p.pais}</td>
                      <td className="px-6 py-4 font-bold text-gray-800">${p.precio_Mensual} USD</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${p.estado === 'Disponible' ? 'bg-emerald-50 text-emerald-700' :
                          p.estado === 'Inactivo' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                          }`}>
                          {p.estado || 'Disponible'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleTogglePropiedad(p.id_Propiedad, p.estado || 'Disponible')}
                          className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-colors ${(p.estado || 'Disponible') === 'Disponible'
                            ? 'bg-amber-50 text-amber-700 hover:bg-amber-100/70'
                            : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100/70'
                            }`}
                        >
                          {p.estado === 'Bloqueado' ? '🔄 Habilitar' : '💥 Forzar Baja'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: AUDITORÍA DE RESERVAS */}
        {tab === 'reservas' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Historial y Estado de Reservas Globales</h2>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50/70 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Alojamiento</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Propietario / Huésped</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Fechas</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Total</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Estado</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Intervención</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {reservas.map(r => (
                    <tr key={r.id_Reserva} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-800">{r.propiedad}</td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <div><span className="font-semibold text-gray-400">Anf:</span> {r.propietario}</div>
                        <div className="mt-0.5"><span className="font-semibold text-gray-400">Hué:</span> {r.huesped}</div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-600">
                        <div><span className="text-gray-400 font-medium">In:</span> {r.fecha_Checkin}</div>
                        <div className="mt-0.5"><span className="text-gray-400 font-medium">Out:</span> {r.fecha_Checkout}</div>
                      </td>
                      <td className="px-6 py-4 font-bold text-teal-700">${r.precio_Total}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${r.estado === 'Confirmada' ? 'bg-emerald-50 text-emerald-700' :
                          r.estado === 'Pendiente' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'
                          }`}>
                          {r.estado}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {r.estado !== 'Cancelada' && (
                          <button
                            onClick={() => handleCancelarFuerzaMayor(r.id_Reserva)}
                            className="text-xs border border-red-100 text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-xl font-medium transition-colors"
                          >
                            Anular Conflicto
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}