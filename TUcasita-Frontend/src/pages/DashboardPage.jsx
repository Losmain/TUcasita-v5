import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function DashboardPage() {
  const [tab, setTab] = useState('propiedades')
  const [propiedades, setPropiedades] = useState([])
  const [reservas, setReservas] = useState([])
  const [ciudades, setCiudades] = useState([])
  const [comodidades, setComodidades] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState({
    id_Ciudad: '',
    titulo: '',
    descripcion: '',
    direccion: '',
    precio_Mensual: '',
    capacidad_Huespedes: '',
    comodidades: []
  })
  const [guardando, setGuardando] = useState(false)
  const [cambiandoEstado, setCambiandoEstado] = useState(null)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [fotosSeleccionadas, setFotosSeleccionadas] = useState([])
  const [subiendoFotos, setSubiendoFotos] = useState(false)
  const [fotosActuales, setFotosActuales] = useState([])

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    if (!user.roles?.includes('anfitrion')) {
      navigate('/')
      return
    }
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const [propRes, resRes, ciudadesRes, comodidadesRes] = await Promise.all([
        api.get('/propiedades'),
        api.get('/reservas/mis-propiedades'),
        fetch('http://localhost:5280/api/ciudades').then(r => r.json()),
        fetch('http://localhost:5280/api/comodidades').then(r => r.json())
      ])

      const misPropiedades = propRes.data.filter(
        p => p.propietario === `${user.nombre} ${user.apellido}`
      )

      setPropiedades(misPropiedades)
      setReservas(resRes.data)
      setCiudades(ciudadesRes)
      setComodidades(comodidadesRes)
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setGuardando(true)
    setSubiendoFotos(false)
    try {
      const payload = {
        id_Ciudad: parseInt(form.id_Ciudad),
        titulo: form.titulo,
        descripcion: form.descripcion,
        direccion: form.direccion,
        precio_Mensual: parseFloat(form.precio_Mensual),
        capacidad_Huespedes: parseInt(form.capacidad_Huespedes),
        comodidades: form.comodidades
      }

      let propiedadId = editando

      // En handleSubmit, reemplazá el bloque de edición por esto:
      if (editando) {
        await api.put(`/propiedades/${editando}`, payload)

        if (fotosSeleccionadas.length > 0) {
          const eliminaciones = fotosActuales.map(async (foto) => {
            const fotoId = foto.id_Foto ?? foto.id ?? foto.id_Imagen ?? foto.fotoId
            if (!fotoId) return
            try {
              await api.delete(`/fotos/${fotoId}`)
            } catch (err) {
              console.error('Error eliminando foto', fotoId, err.response?.data)
            }
          })
          await Promise.all(eliminaciones)

          const formData = new FormData()
          fotosSeleccionadas.forEach(foto => formData.append('archivos', foto))
          await api.post(`/fotos/upload/${editando}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        }
      } else {
        const response = await api.post('/propiedades', payload)
        const propiedadId = response.data.id_Propiedad

        if (fotosSeleccionadas.length > 0) {
          const formData = new FormData()
          fotosSeleccionadas.forEach(foto => formData.append('archivos', foto))
          await api.post(`/fotos/upload/${propiedadId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        }
      }

      setShowForm(false)
      setEditando(null)
      resetForm()
      setFotosSeleccionadas([])
      setFotosActuales([])
      cargarDatos()
    } catch (err) {

    } finally {
      setGuardando(false)
      setSubiendoFotos(false)
    }
  }

  const eliminarPropiedad = async (id) => {
    try {
      await api.delete(`/propiedades/${id}/fisico`)
      setPropiedades(propiedades.filter(p => p.id_Propiedad !== id))
    } catch (err) {
      console.error('Error al eliminar:', err)
    }
  }

  const toggleEstadoPropiedad = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'Disponible' ? 'Inactivo' : 'Disponible'
    setCambiandoEstado(id)
    try {
      await api.put(`/propiedades/${id}/estado`, { nuevoEstado })
      setPropiedades(prev =>
        prev.map(p => (p.id_Propiedad === id ? { ...p, estado: nuevoEstado } : p))
      )
    } catch (err) {

    } finally {
      setCambiandoEstado(null)
    }
  }

  const cambiarEstadoReserva = async (id, estado) => {
    try {
      await api.put(`/reservas/${id}/estado`, { id_Estado: estado })
      setReservas(reservas.map(r =>
        r.id_Reserva === id
          ? {
            ...r,
            estado: estado === 2 ? 'Confirmada' : estado === 3 ? 'Cancelada' : 'Completada'
          }
          : r
      ))
    } catch (err) {

    }
  }

  const resetForm = () => {
    setForm({
      id_Ciudad: '',
      titulo: '',
      descripcion: '',
      direccion: '',
      precio_Mensual: '',
      capacidad_Huespedes: '',
      comodidades: []
    })
  }

  const toggleComodidad = (id) => {
    setForm(prev => ({
      ...prev,
      comodidades: prev.comodidades.includes(id)
        ? prev.comodidades.filter(c => c !== id)
        : [...prev.comodidades, id]
    }))
  }

  const colorEstadoPropiedad = (estado) => {
    if (estado === 'Disponible') return 'bg-green-100 text-green-700'
    if (estado === 'Bloqueado') return 'bg-red-100 text-red-600'
    return 'bg-gray-100 text-gray-600'
  }

  const colorEstadoReserva = (estado) => {
    switch (estado) {
      case 'Pendiente': return 'bg-yellow-100 text-yellow-700'
      case 'Confirmada': return 'bg-green-100 text-green-700'
      case 'Cancelada': return 'bg-red-100 text-red-700'
      case 'Completada': return 'bg-blue-100 text-blue-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* SIDEBAR */}
      <div className="w-60 bg-white border-r border-gray-100 flex flex-col fixed h-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="bg-teal-600 text-white p-1.5 rounded-lg">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
            </div>
            <span className="font-bold text-gray-800">TuCasita</span>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            👤 Volver a Modo Huésped
          </button>
          <button
            onClick={() => setTab('propiedades')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${tab === 'propiedades' ? 'bg-teal-50 text-teal-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
          >
            🏠 Mis Propiedades
          </button>
          <button
            onClick={() => setTab('reservas')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${tab === 'reservas' ? 'bg-teal-50 text-teal-700' : 'text-gray-600 hover:bg-gray-50'
              }`}
          >
            📅 Reservas Recibidas
            {reservas.filter(r => r.estado === 'Pendiente').length > 0 && (
              <span className="ml-auto bg-teal-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {reservas.filter(r => r.estado === 'Pendiente').length}
              </span>
            )}
          </button>
        </nav>

        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm">
              {user?.nombre?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-800">{user?.nombre} {user?.apellido}</p>
              <p className="text-xs text-teal-600">Anfitrión</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full text-left text-sm text-gray-500 hover:text-red-500 flex items-center gap-2 px-2 py-1"
          >
            → Cerrar sesión
          </button>
        </div>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="ml-60 flex-1 p-8">
        {tab === 'propiedades' && (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Mis Propiedades</h1>
                <p className="text-gray-500 text-sm">Administrá y actualizá tus alojamientos</p>
              </div>
              <button
                onClick={() => {
                  setShowForm(true)
                  setEditando(null)
                  resetForm()
                  setFotosActuales([])
                  setFotosSeleccionadas([])
                }}
                className="bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-teal-800 flex items-center gap-2"
              >
                + Publicar Nuevo
              </button>
            </div>

            {showForm && (
              <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  {editando ? '✏️ Editar propiedad' : '➕ Nueva propiedad'}
                </h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Mostrar fotos actuales si se está editando */}
                  {editando && fotosActuales.length > 0 && (
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                        Fotos actuales (serán reemplazadas si eliges nuevas)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {fotosActuales.map((foto) => (
                          <img
                            key={foto.id_Foto || foto.id}   // ← importante: usa el ID real
                            src={foto.url_Imagen}
                            className="w-16 h-16 object-cover rounded border"
                            alt="foto actual"
                          />
                        ))}
                      </div>
                      <p className="text-xs text-amber-600 mt-1">
                        ⚠️ Si subes nuevas fotos, estas serán eliminadas y reemplazadas.
                      </p>
                    </div>
                  )}

                  {/* Campo para subir nuevas fotos */}
                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">
                      {editando ? 'Subir nuevas fotos (reemplazan las actuales)' : 'Fotos del alojamiento (máx 10)'}
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={(e) => setFotosSeleccionadas(Array.from(e.target.files))}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl"
                    />
                    {fotosSeleccionadas.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {fotosSeleccionadas.map((f, idx) => (
                          <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border">
                            <img src={URL.createObjectURL(f)} alt="preview" className="w-full h-full object-cover" />
                          </div>
                        ))}
                        <p className="text-xs text-gray-500 mt-1">{fotosSeleccionadas.length} archivo(s) seleccionado(s)</p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Título del anuncio</label>
                    <input
                      type="text"
                      value={form.titulo}
                      onChange={e => setForm({ ...form, titulo: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Descripción</label>
                    <textarea
                      value={form.descripcion}
                      onChange={e => setForm({ ...form, descripcion: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm resize-none h-24"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Dirección exacta</label>
                    <input
                      type="text"
                      value={form.direccion}
                      onChange={e => setForm({ ...form, direccion: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Ciudad</label>
                      <select
                        value={form.id_Ciudad}
                        onChange={e => setForm({ ...form, id_Ciudad: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                        required
                      >
                        <option value="">Seleccioná una ciudad...</option>
                        {ciudades.map(c => (
                          <option key={c.id_Ciudad} value={c.id_Ciudad}>
                            {c.nombre_Ciudad}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Precio mensual (USD)</label>
                      <input
                        type="number"
                        value={form.precio_Mensual}
                        onChange={e => setForm({ ...form, precio_Mensual: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-1 block">Capacidad de huéspedes</label>
                    <input
                      type="number"
                      value={form.capacidad_Huespedes}
                      onChange={e => setForm({ ...form, capacidad_Huespedes: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Comodidades disponibles</label>
                    <div className="grid grid-cols-2 gap-2">
                      {comodidades.map(c => (
                        <label key={c.id_Comodidad} className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.comodidades.includes(c.id_Comodidad)}
                            onChange={() => toggleComodidad(c.id_Comodidad)}
                            className="accent-teal-600"
                          />
                          {c.nombre_Comodidad}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false)
                        setEditando(null)
                        resetForm()
                        setFotosActuales([])
                        setFotosSeleccionadas([])
                      }}
                      className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={guardando}
                      className="px-6 py-2 bg-teal-700 text-white text-sm rounded-xl hover:bg-teal-800 disabled:opacity-50"
                    >
                      {guardando ? 'Guardando...' : editando ? 'Actualizar Propiedad' : 'Publicar'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {loading ? (
              <div className="flex justify-center py-20">
                <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : propiedades.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl">
                <p className="text-4xl mb-3">🏠</p>
                <p className="text-gray-600 font-medium mb-1">No tenés propiedades publicadas</p>
                <p className="text-gray-400 text-sm">Publicá tu primer alojamiento</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Propiedad</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Ciudad</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Precio/mes</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                      <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {propiedades.map(p => (
                      <tr key={p.id_Propiedad} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.fotos?.[0]?.url_Imagen || 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=100'}
                              alt={p.titulo}
                              className="w-12 h-12 rounded-xl object-cover"
                            />
                            <div>
                              <p className="font-medium text-gray-800 text-sm">{p.titulo}</p>
                              <p className="text-xs text-gray-400">{p.direccion}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{p.ciudad}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-800">${p.precio_Mensual} USD</td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${colorEstadoPropiedad(p.estado)}`}>
                            {p.estado === 'Disponible' ? 'Disponible' : 'Inactivo'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setEditando(p.id_Propiedad)
                                setForm({
                                  id_Ciudad: p.id_Ciudad?.toString() || '',
                                  titulo: p.titulo,
                                  descripcion: p.descripcion,
                                  direccion: p.direccion,
                                  precio_Mensual: p.precio_Mensual,
                                  capacidad_Huespedes: p.capacidad_Huespedes,
                                  comodidades: []
                                })
                                setFotosActuales(p.fotos || [])
                                setFotosSeleccionadas([])
                                setShowForm(true)
                              }}
                              className="p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg"
                              title="Editar"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => eliminarPropiedad(p.id_Propiedad)}
                              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg"
                              title="Eliminar (inactivar)"
                            >
                              🗑️
                            </button>
                            {p.estado !== 'Bloqueado' ? (
                              <button
                                onClick={() => toggleEstadoPropiedad(p.id_Propiedad, p.estado)}
                                disabled={cambiandoEstado === p.id_Propiedad}
                                className={`p-2 rounded-lg ${p.estado === 'Disponible'
                                  ? 'text-gray-400 hover:text-amber-600 hover:bg-amber-50'
                                  : 'text-gray-400 hover:text-green-600 hover:bg-green-50'
                                  }`}
                                title={p.estado === 'Disponible' ? 'Marcar como inactivo' : 'Activar propiedad'}
                              >
                                {cambiandoEstado === p.id_Propiedad ? '⏳' : p.estado === 'Disponible' ? '🔴' : '🟢'}
                              </button>
                            ) : (
                              <span className="text-xs text-red-500 px-2">🔒</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'reservas' && (
          <>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-800">Reservas Recibidas</h1>
              <p className="text-gray-500 text-sm">Administrá las reservas de tus propiedades</p>
            </div>

            {reservas.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl">
                <p className="text-4xl mb-3">📅</p>
                <p className="text-gray-600 font-medium">No hay reservas todavía</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reservas.map(r => (
                  <div key={r.id_Reserva} className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-800">{r.propiedad}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          👤 {r.huesped} · 📞 {r.huespedTelefono}
                        </p>
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${colorEstadoReserva(r.estado)}`}>
                        {r.estado}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm mb-4">
                      <div>
                        <p className="text-gray-400 text-xs uppercase font-medium">Check-in</p>
                        <p className="font-medium text-gray-700">{r.fecha_Checkin}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs uppercase font-medium">Check-out</p>
                        <p className="font-medium text-gray-700">{r.fecha_Checkout}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs uppercase font-medium">Días</p>
                        <p className="font-medium text-gray-700">{r.dias}</p>
                      </div>
                      <div>
                        <p className="text-gray-400 text-xs uppercase font-medium">Total</p>
                        <p className="font-bold text-teal-700">${r.precio_Total} USD</p>
                      </div>
                    </div>
                    {r.estado === 'Pendiente' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => cambiarEstadoReserva(r.id_Reserva, 2)}
                          className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-600"
                        >
                          ✓ Confirmar
                        </button>
                        <button
                          onClick={() => cambiarEstadoReserva(r.id_Reserva, 3)}
                          className="border border-red-200 text-red-500 px-4 py-2 rounded-xl text-sm font-medium hover:bg-red-50"
                        >
                          ✗ Rechazar
                        </button>
                      </div>
                    )}
                    {r.estado === 'Confirmada' && (
                      <button
                        onClick={() => cambiarEstadoReserva(r.id_Reserva, 4)}
                        className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-600"
                      >
                        ✓ Marcar como completada
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}