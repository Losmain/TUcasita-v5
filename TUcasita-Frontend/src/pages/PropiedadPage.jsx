import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import CalendarioReservas from '../components/CalendarioReservas'

export default function PropiedadPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [propiedad, setPropiedad] = useState(null)
  const [resenhas, setResenhas] = useState({ total: 0, promedio: 0, resenhas: [] })
  const [reservasBloqueadas, setReservasBloqueadas] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState([null, null])
  const [reservaMsg, setReservaMsg] = useState('')
  const [reservaError, setReservaError] = useState('')
  const [reservando, setReservando] = useState(false)
  const [fotoActiva, setFotoActiva] = useState(0)

  useEffect(() => { cargarDatos() }, [id])

  useEffect(() => {
    if (dateRange[0] && dateRange[1] && propiedad) {
      const dias = Math.max(1, Math.ceil((dateRange[1] - dateRange[0]) / (1000 * 60 * 60 * 24)))
      // precio calculado se muestra en render
    }
  }, [dateRange, propiedad])

  const cargarDatos = async () => {
    try {
      const [propRes, resenhaRes, dispRes] = await Promise.all([
        api.get(`/propiedades/${id}`),
        api.get(`/resenhas/propiedad/${id}`),
        api.get(`/reservas/disponibilidad/${id}`)
      ])
      console.log('🔍 Datos crudos de disponibilidad:', dispRes.data);
      setPropiedad(propRes.data)
      setResenhas(resenhaRes.data)
      // 👇 Transforma los datos para que tengan los nombres que espera el calendario
      const reservasTransformadas = dispRes.data.map(r => {
        // Asegurar que las fechas vengan como strings limpias
        let fechaInicio = r.fechaInicio || r.fecha_Checkin
        let fechaFin = r.fechaFin || r.fecha_Checkout
        if (fechaInicio && fechaInicio.includes('T')) fechaInicio = fechaInicio.split('T')[0]
        if (fechaFin && fechaFin.includes('T')) fechaFin = fechaFin.split('T')[0]
        return {
          fecha_Checkin: fechaInicio,
          fecha_Checkout: fechaFin,
          id_Estado: r.estado ?? r.id_Estado
        }
      })
      console.log('Reservas transformadas FINAL:', reservasTransformadas)
      setReservasBloqueadas(reservasTransformadas)
    } catch {
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const calcularDias = () => {
    if (!dateRange[0] || !dateRange[1]) return 0
    return Math.max(1, Math.ceil((dateRange[1] - dateRange[0]) / (1000 * 60 * 60 * 24)))
  }

  const calcularPrecio = () => {
    if (!propiedad || !dateRange[0] || !dateRange[1]) return 0
    return Math.round((propiedad.precio_Mensual / 30) * calcularDias() * 100) / 100
  }

  const handleReservar = async () => {
    if (!user) { navigate('/login'); return }
    if (!dateRange[0] || !dateRange[1]) {
      setReservaError('Seleccioná un rango de fechas')
      return
    }
    setReservando(true)
    setReservaError('')
    setReservaMsg('')
    try {
      await api.post('/reservas', {
        id_Propiedad: parseInt(id),
        fecha_Checkin: dateRange[0].toISOString().split('T')[0],
        fecha_Checkout: dateRange[1].toISOString().split('T')[0]
      })
      setReservaMsg('¡Reserva creada correctamente!')
      setDateRange([null, null])
    } catch (err) {
      setReservaError(err.response?.data?.message || 'Error al procesar la reserva')
    } finally {
      setReservando(false)
    }
  }

  const fotos = propiedad?.fotos?.length > 0
    ? propiedad.fotos
    : [{ url_Imagen: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800' }]

  if (loading) return (
    <div className="flex justify-center items-center h-screen">
      <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!propiedad) return null

  return (
    <div className="min-h-screen bg-white">

      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-8 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="bg-teal-600 text-white p-1.5 rounded-lg">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-800">TuCasita</span>
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="text-sm text-gray-500 hover:text-teal-600">
            ← Volver
          </button>
          {user && (
            <button onClick={() => navigate('/mis-reservas')} className="text-sm text-teal-600 hover:underline">
              Mis Viajes
            </button>
          )}
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-8 py-8">

        {/* TÍTULO */}
        <h1 className="text-3xl font-bold text-gray-800 mb-2">{propiedad.titulo}</h1>
        <div className="flex items-center gap-4 mb-6 text-sm text-gray-500">
          {resenhas.total > 0 && (
            <span className="flex items-center gap-1">
              ⭐ <span className="font-semibold text-gray-800">{resenhas.promedio}</span>
              <span>({resenhas.total} reseñas)</span>
            </span>
          )}
          <span>📍 {propiedad.ciudad}, {propiedad.pais}</span>
          <span>📌 {propiedad.direccion}</span>
        </div>

        {/* GALERÍA */}
        <div className="grid grid-cols-4 grid-rows-2 gap-2 h-96 mb-8 rounded-2xl overflow-hidden">
          <div className="col-span-2 row-span-2">
            <img
              src={fotos[fotoActiva]?.url_Imagen}
              alt="principal"
              className="w-full h-full object-cover"
            />
          </div>
          {fotos.slice(1, 5).map((f, i) => (
            <div key={i} className="relative cursor-pointer" onClick={() => setFotoActiva(i + 1)}>
              <img
                src={f.url_Imagen}
                alt={`foto ${i + 2}`}
                className="w-full h-full object-cover hover:opacity-90 transition-opacity"
              />
              {i === 3 && fotos.length > 5 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-sm font-medium">
                  +{fotos.length - 5} fotos
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row gap-10">

          {/* INFO IZQUIERDA */}
          <div className="flex-1">
            <div className="flex items-center justify-between pb-6 border-b border-gray-100">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Departamento entero · Anfitrión: {propiedad.propietario}
                </h2>
                <p className="text-gray-500 text-sm mt-1">
                  👥 {propiedad.capacidad_Huespedes} huéspedes
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-lg">
                {propiedad.propietario?.[0]?.toUpperCase()}
              </div>
            </div>

            {/* DESCRIPCIÓN */}
            <div className="py-6 border-b border-gray-100">
              <p className="text-gray-600 leading-relaxed">{propiedad.descripcion}</p>
            </div>

            {/* COMODIDADES */}
            {propiedad.comodidades?.length > 0 && (
              <div className="py-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Lo que ofrece este lugar</h3>
                <div className="grid grid-cols-2 gap-3">
                  {propiedad.comodidades.map((c, i) => (
                    <div key={i} className="flex items-center gap-2 text-gray-600 text-sm">
                      <span className="text-teal-600">✓</span> {c}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RESEÑAS */}
            {resenhas.total > 0 && (
              <div className="py-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  ⭐ {resenhas.promedio} · {resenhas.total} reseñas
                </h3>
                <div className="space-y-4">
                  {resenhas.resenhas.slice(0, 4).map((r, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold">
                          {r.huesped?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-800">{r.huesped}</p>
                          <p className="text-xs text-yellow-500">{'⭐'.repeat(r.calificacion)}</p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{r.comentario}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* CARD RESERVA */}
          <div className="lg:w-96">
            <div className="sticky top-8 bg-white border border-gray-200 rounded-2xl p-6 shadow-lg">
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-2xl font-bold text-gray-800">
                  ${Math.round(propiedad.precio_Mensual / 30 * 100) / 100}
                </span>
                <span className="text-gray-500 text-sm">USD / noche</span>
              </div>

              {/* CALENDARIO */}
              <CalendarioReservas
                reservasBloqueadas={reservasBloqueadas}
                dateRange={dateRange}
                setDateRange={setDateRange}
              />

              {/* RESUMEN PRECIO */}
              {calcularDias() > 0 && (
                <div className="bg-gray-50 rounded-xl p-4 mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>${Math.round(propiedad.precio_Mensual / 30 * 100) / 100} x {calcularDias()} noches</span>
                    <span>${calcularPrecio()}</span>
                  </div>
                  <div className="flex justify-between font-bold text-gray-800 pt-2 border-t border-gray-200">
                    <span>Total</span>
                    <span>${calcularPrecio()} USD</span>
                  </div>
                </div>
              )}

              {reservaMsg && (
                <div className="bg-green-50 text-green-600 text-sm p-3 rounded-xl mt-4">
                  {reservaMsg}
                </div>
              )}
              {reservaError && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl mt-4">
                  {reservaError}
                </div>
              )}

              <button
                onClick={handleReservar}
                disabled={reservando}
                className="w-full mt-4 bg-teal-700 text-white py-3 rounded-xl font-medium hover:bg-teal-800 transition-colors disabled:opacity-50"
              >
                {reservando ? 'Reservando...' : user ? 'Confirmar Reserva' : 'Iniciar sesión para reservar'}
              </button>

              <p className="text-center text-xs text-gray-400 mt-3">
                No se realizará ningún cargo todavía
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}