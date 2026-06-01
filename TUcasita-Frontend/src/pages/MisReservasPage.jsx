import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function MisReservasPage() {
  const [reservas, setReservas] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelando, setCancelando] = useState(null)
  // Estados para reseña
  const [reseñaModal, setReseñaModal] = useState(null) // reserva seleccionada
  const [calificacion, setCalificacion] = useState(5)
  const [comentario, setComentario] = useState('')
  const [enviando, setEnviando] = useState(false)
  
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) { 
      navigate('/login')
      return 
    }
    cargarReservas()
  }, [user, navigate])

  const cargarReservas = async () => {
    try {
      setLoading(true)
      const { data } = await api.get('/reservas/mis-reservas')
      setReservas(data)
    } catch (error) {
      console.error("Error al recuperar el historial de viajes:", error)
      if (error.response?.status === 401) {
        navigate('/login')
      }
    } finally {
      setLoading(false)
    }
  }

  const cancelarReserva = async (id) => {
    
    setCancelando(id)
    try {
      await api.delete(`/reservas/${id}`)
      setReservas(prevReservas =>
        prevReservas.map(r =>
          r.id_Reserva === id ? { ...r, estado: 'Cancelada' } : r
        )
      )
    } catch (err) {
      console.error("Fallo al cancelar la reserva:", err)
      const mensajeError = err.response?.data?.message || 'No se pudo cancelar la reserva en este momento. Inténtalo de nuevo.'
      alert(mensajeError)
    } finally {
      setCancelando(null)
    }
  }

  const enviarReseña = async () => {
    if (!reseñaModal) return
    setEnviando(true)
    try {
      await api.post('/resenhas', {
        id_Reserva: reseñaModal.id_Reserva,
        calificacion: calificacion,
        comentario: comentario
      })
      
      // Cerrar modal y limpiar
      setReseñaModal(null)
      setCalificacion(5)
      setComentario('')
      // Recargar lista para actualizar tieneResenha
      await cargarReservas()
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al publicar la reseña'
      alert(msg)
    } finally {
      setEnviando(false)
    }
  }

  const colorEstado = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'bg-amber-50 text-amber-700 border border-amber-200'
      case 'Confirmada': return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
      case 'Cancelada': return 'bg-red-50 text-red-700 border border-red-200'
      case 'Completada': return 'bg-blue-50 text-blue-700 border border-blue-200'
      default: return 'bg-gray-50 text-gray-600 border border-gray-200'
    }
  }

  const formatearFecha = (fechaString) => {
    if (!fechaString) return '-'
    try {
      const fecha = new Date(fechaString)
      return fecha.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return fechaString
    }
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Navbar (igual) */}
      <nav className="bg-white border-b border-gray-200/80 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div className="bg-teal-600 text-white p-1.5 rounded-lg shadow-sm">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
          </div>
          <span className="text-xl font-black text-gray-800 tracking-tight">TuCasita</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
            {user?.nombre?.[0]?.toUpperCase()}
          </div>
          <span className="text-sm font-semibold text-gray-700 hidden sm:inline">{user?.nombre} {user?.apellido}</span>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black text-gray-800 tracking-tight">Mis Viajes</h1>
            <p className="text-gray-500 text-sm mt-0.5">Control de estancias, comprobantes e itinerarios activos.</p>
          </div>
          <button onClick={() => navigate('/')} className="w-full sm:w-auto bg-teal-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-teal-800 transition-colors shadow-sm text-center">
            + Buscar nuevo alojamiento
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : reservas.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
            <p className="text-5xl mb-4">🧳</p>
            <h3 className="text-lg font-bold text-gray-800">Aún no tienes viajes programados</h3>
            <p className="text-gray-400 text-sm mt-1 mb-6 max-w-sm mx-auto">
              Explora departamentos y habitaciones disponibles para iniciar tu ciclo de reserva.
            </p>
            <button onClick={() => navigate('/')} className="bg-teal-700 text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-teal-800 transition-colors shadow-sm">
              Ver propiedades disponibles
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {reservas.map(r => (
              <div key={r.id_Reserva} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-gray-200 transition-all">
                <div className="flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-extrabold text-gray-800 text-lg leading-tight">
                      {r.propiedad || 'Alojamiento Contratado'}
                    </h3>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${colorEstado(r.estado)}`}>
                      {r.estado}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm font-medium flex items-center gap-1">
                    📍 {r.ciudad || 'Ubicación de referencia'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100/50">
                    <div>
                      <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">Check-in</span>
                      <span className="font-semibold text-gray-700 text-xs sm:text-sm">{formatearFecha(r.fecha_Checkin)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">Check-out</span>
                      <span className="font-semibold text-gray-700 text-xs sm:text-sm">{formatearFecha(r.fecha_Checkout)}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">Estantía</span>
                      <span className="font-semibold text-gray-700 text-xs sm:text-sm">{r.dias} {r.dias === 1 ? 'noche' : 'noches'}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider block">Monto total</span>
                      <span className="font-bold text-teal-700 text-xs sm:text-sm">${r.precio_Total} USD</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {/* Botones de acciones */}
                  {(r.estado === 'Pendiente' || r.estado === 'Confirmada') && (
                    <button
                      onClick={() => cancelarReserva(r.id_Reserva)}
                      disabled={cancelando === r.id_Reserva}
                      className="w-full md:w-auto text-red-600 hover:text-white border border-red-200 hover:bg-red-600 px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
                    >
                      {cancelando === r.id_Reserva ? 'Anulando...' : 'Cancelar Reserva'}
                    </button>
                  )}
                  {/* Botón reseña solo si completada y sin reseña */}
                  {r.estado === 'Completada' && !r.tieneResenha && (
                    <button
                      onClick={() => setReseñaModal(r)}
                      className="w-full md:w-auto text-teal-600 border border-teal-200 hover:bg-teal-50 px-4 py-2 rounded-xl text-xs font-bold transition-all"
                    >
                      ✍️ Escribir reseña
                    </button>
                  )}
                  {r.estado === 'Completada' && r.tieneResenha && (
                    <span className="text-xs text-gray-400 italic">Ya reseñado</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal para reseña */}
      {reseñaModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Califica tu estadía</h3>
            <p className="text-sm text-gray-500 mb-4">{reseñaModal.propiedad}</p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Tu puntuación</label>
              <div className="flex gap-2 text-3xl">
                {[1,2,3,4,5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCalificacion(star)}
                    className={`focus:outline-none transition-colors ${star <= calificacion ? 'text-yellow-400' : 'text-gray-300'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Comentario (opcional)</label>
              <textarea
                rows="4"
                value={comentario}
                onChange={e => setComentario(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-teal-500"
                placeholder="Cuéntanos tu experiencia..."
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setReseñaModal(null)
                  setCalificacion(5)
                  setComentario('')
                }}
                className="px-4 py-2 text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={enviarReseña}
                disabled={enviando}
                className="px-5 py-2 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800 disabled:opacity-50"
              >
                {enviando ? 'Publicando...' : 'Publicar reseña'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}