import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function HomePage() {
  const [propiedades, setPropiedades] = useState([])
  const [loading, setLoading] = useState(true)

  // Estado para los inputs del buscador reactivo
  const [filtros, setFiltros] = useState({
    pais: '',
    ciudad: '',
    huespedes: ''
  })

  const { user, logout, authLoading } = useAuth()
  const navigate = useNavigate()

  // Extraemos y normalizamos los roles del usuario autenticado
  const roles = user?.roles?.map(r => r.toLowerCase()) || []

  // 1. GUARDIÁN DE CONTROL: Redirección exclusiva para cuentas administrativas
  useEffect(() => {
    if (authLoading) return

    if (user && (roles.includes('admin') || roles.includes('administrador'))) {
      console.log("Acceso de Administrador detectado. Redirigiendo a panel central...")
      navigate('/admin')
    }
  }, [user, authLoading, navigate, roles])

  // 2. Carga inicial del catálogo de propiedades disponibles
  useEffect(() => {
    cargarPropiedades()
  }, [])

  const cargarPropiedades = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/propiedades')
      setPropiedades(data)
    } catch (error) {
      console.error("Error al obtener el catálogo de propiedades:", error)
    } finally {
      setLoading(false)
    }
  }

  // 3. Manejo del submit del buscador (Previene recargas de formulario)
  const handleBuscar = (e) => {
    e.preventDefault()
  }

  // 4. PIPELINE DE FILTRADO (Filtros en tiempo real + validación de Estado)
  const propiedadesFiltradas = propiedades.filter(p => {
    // Regala de Oro: Solo renderizar propiedades activas o marcadas como 'Disponible'
    const estaDisponible = !p.estado || p.estado.toLowerCase() === 'disponible'
    if (!estaDisponible) return false

    const coincidePais = !filtros.pais || p.pais?.toLowerCase().includes(filtros.pais.toLowerCase())
    const coincideCiudad = !filtros.ciudad || p.ciudad?.toLowerCase().includes(filtros.ciudad.toLowerCase())
    const coincideHuespedes = !filtros.huespedes || p.capacidad_Huespedes >= parseInt(filtros.huespedes)

    return coincidePais && coincideCiudad && coincideHuespedes
  })

  // Helper para resolver la imagen de portada del catálogo
  const obtenerPortada = (p) => p.fotos?.find(f => f.es_Portada)?.url_Imagen
    || p.fotos?.[0]?.url_Imagen
    || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'

  // Interfaz de carga intermedia si el estado global está resolviéndose
  const esAdmin = roles.includes('admin') || roles.includes('administrador')
  if (authLoading || esAdmin) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50/30">

      {/* NAVBAR GLOBAL DE NAVEGACIÓN */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 bg-white shadow-sm border-b border-gray-100">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="bg-teal-600 text-white p-1.5 rounded-lg shadow-sm">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
          </div>
          <span className="text-xl font-black text-gray-800 tracking-tight">TuCasita</span>
        </div>

        

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* Opción Huésped: Visible si posee el rol correspondiente */}
              {roles.includes('huesped') && (
                <button
                  onClick={() => navigate('/mis-reservas')}
                  className="text-sm font-bold text-gray-600 hover:text-teal-600 transition-colors"
                >
                  Mis Viajes
                </button>
              )}

              {/* Opción Anfitrión: Redirección directa sin mutaciones intermedias */}
              {roles.includes('anfitrion') && (
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-sm font-bold text-teal-700 hover:text-teal-800 bg-teal-50 px-3 py-2 rounded-xl transition-colors border border-teal-100"
                >
                  Modo Anfitrión 🏠
                </button>
              )}

              {/* Avatar e Identificador de Cuenta */}
              <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-black text-xs shadow-sm">
                  {user.nombre?.[0]?.toUpperCase()}
                </div>
                <button onClick={() => navigate('/perfil')} className="...">
                  👤 Mi Perfil
                </button>
                <button
                  onClick={logout}
                  className="text-sm font-bold text-gray-400 hover:text-red-500 transition-colors"
                >
                  Salir
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-teal-800 transition-colors shadow-sm"
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </nav>

      {/* HERO SECTION DE BÚSQUEDA */}
      <div className="relative h-[540px] mt-16">
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600"
          alt="Propiedad Residencial"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center px-6">
          <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight tracking-tight">
            Encuentra tu próximo hogar,<br />estés donde estés.
          </h1>
          <p className="text-sm md:text-base text-gray-200 mb-8 max-w-xl font-medium">
            Departamentos y residencias premium verificadas, listas para tu próximo ciclo o estadía académica.
          </p>

          {/* CAJA DE FILTROS EN LÍNEA */}
          <form
            onSubmit={handleBuscar}
            className="bg-white rounded-2xl p-2.5 flex flex-col md:flex-row gap-2 items-center shadow-2xl w-full max-w-3xl border border-gray-100"
          >
            <div className="w-full md:flex-1 px-4 py-1.5 text-left border-b md:border-b-0 md:border-r border-gray-100">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">País</label>
              <input
                type="text"
                placeholder="¿A qué país vas?"
                value={filtros.pais}
                onChange={e => setFiltros({ ...filtros, pais: e.target.value })}
                className="w-full text-gray-800 text-sm focus:outline-none mt-0.5 placeholder-gray-400 font-semibold"
              />
            </div>
            <div className="w-full md:flex-1 px-4 py-1.5 text-left border-b md:border-b-0 md:border-r border-gray-100">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Ciudad</label>
              <input
                type="text"
                placeholder="Destino o zona específica"
                value={filtros.ciudad}
                onChange={e => setFiltros({ ...filtros, ciudad: e.target.value })}
                className="w-full text-gray-800 text-sm focus:outline-none mt-0.5 placeholder-gray-400 font-semibold"
              />
            </div>
            <div className="w-full md:flex-1 px-4 py-1.5 text-left">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Huéspedes</label>
              <input
                type="number"
                min="1"
                placeholder="¿Cuántos viajan?"
                value={filtros.huespedes}
                onChange={e => setFiltros({ ...filtros, huespedes: e.target.value })}
                className="w-full text-gray-800 text-sm focus:outline-none mt-0.5 placeholder-gray-400 font-semibold"
              />
            </div>
            <button
              type="submit"
              className="w-full md:w-auto bg-teal-700 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-teal-800 flex items-center justify-center gap-2 transition-colors text-sm shadow-sm"
            >
              🔍 Buscar
            </button>
          </form>
        </div>
      </div>

      {/* RENDERIZADO COMPONENTES DEL CATÁLOGO */}
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">
            {filtros.pais || filtros.ciudad || filtros.huespedes
              ? `🔍 ${propiedadesFiltradas.length} opciones encontradas`
              : '🏠 Propiedades disponibles actualmente'}
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">Alojamientos regulados y listos para habitar de inmediato.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : propiedadesFiltradas.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 p-6">
            <p className="text-4xl mb-3">🏖️</p>
            <h3 className="text-base font-bold text-gray-700">No encontramos resultados coincidentes</h3>
            <p className="text-gray-400 text-xs mt-1 max-w-sm mx-auto">Prueba limpiando los criterios de ubicación o disminuyendo el número de huéspedes requerido.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {propiedadesFiltradas.map(p => (
              <div
                key={p.id_Propiedad}
                onClick={() => navigate(`/propiedad/${p.id_Propiedad}`)}
                className="cursor-pointer group rounded-2xl overflow-hidden bg-white border border-gray-100 hover:shadow-lg hover:border-gray-200/60 transition-all duration-300 flex flex-col h-full"
              >
                {/* Contenedor de Imagen de la Estancia */}
                <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                  <img
                    src={obtenerPortada(p)}
                    alt={p.titulo}
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                </div>

                {/* Cuerpo de Metadatos */}
                <div className="p-4 flex flex-col flex-1 justify-between space-y-3">
                  <div>
                    <h3 className="font-extrabold text-gray-800 text-sm leading-snug line-clamp-1 group-hover:text-teal-700 transition-colors mb-0.5">
                      {p.titulo}
                    </h3>
                    <p className="text-gray-400 text-xs font-semibold flex items-center gap-1 mb-2">
                      📍 {p.ciudad}, {p.pais}
                    </p>
                    <p className="text-[11px] text-gray-500 font-medium">
                      👥 Capacidad: {p.capacidad_Huespedes} {p.capacidad_Huespedes === 1 ? 'persona' : 'personas'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100/60">
                    <span className="font-black text-gray-800 text-sm">
                      ${p.precio_Mensual}
                      <span className="font-normal text-gray-400 text-[11px]"> /mes</span>
                    </span>
                    <span className="text-xs text-teal-600 font-bold group-hover:translate-x-0.5 transition-transform">
                      Ver detalle →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}