import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'

export default function ProfilePage() {
    const { user, login, logout } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [guardando, setGuardando] = useState(false)
    const [mensaje, setMensaje] = useState('')
    const [error, setError] = useState('')
    const [form, setForm] = useState({
        nombre: '',
        apellido: '',
        telefono: '',
        email: ''
    })

    useEffect(() => {
        if (!user) {
            navigate('/login')
            return
        }
        // Cargar datos actuales del usuario
        setForm({
            nombre: user.nombre || '',
            apellido: user.apellido || '',
            telefono: user.telefono || '',
            email: user.email || ''
        })
    }, [user, navigate])

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGuardando(true);
        setMensaje('');
        setError('');
        try {
            await api.put('/Auth/profile', {
                nombre: form.nombre,
                apellido: form.apellido,
                telefono: form.telefono
            });

            // Recargar el perfil actualizado (manteniendo el token actual)
            const { data: perfilActualizado } = await api.get('/Auth/profile');

            // Actualizar contexto sin cambiar el token (asumiendo que el login no modifica el token)
            // Si tu función login requiere token, pásalo desde localStorage
            const token = localStorage.getItem('token');
            login(token, perfilActualizado);

            setMensaje('Perfil actualizado correctamente');
            setTimeout(() => setMensaje(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al actualizar perfil');
        } finally {
            setGuardando(false);
        }
    };

    if (!user) return null

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-50">
                <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="bg-teal-600 text-white p-1.5 rounded-lg">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                        </svg>
                    </div>
                    <span className="text-xl font-black text-gray-800">TuCasita</span>
                </div>
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/')} className="text-sm text-gray-500 hover:text-teal-600">
                        Volver al inicio
                    </button>
                    <button onClick={logout} className="text-sm text-red-500 hover:underline">
                        Cerrar sesión
                    </button>
                </div>
            </nav>

            <div className="max-w-2xl mx-auto px-6 py-10">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Mi Perfil</h1>
                    <p className="text-gray-500 text-sm mb-6">Actualiza tus datos personales para mantener tu información de contacto vigente.</p>

                    {mensaje && (
                        <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-xl mb-4">
                            {mensaje}
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl mb-4">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                            <input
                                type="text"
                                name="nombre"
                                value={form.nombre}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                            <input
                                type="text"
                                name="apellido"
                                value={form.apellido}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                            <input
                                type="tel"
                                name="telefono"
                                value={form.telefono}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Correo electrónico</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                disabled
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-400 mt-1">El correo no se puede modificar. Contacta al soporte si necesitas cambiarlo.</p>
                        </div>
                        <div className="flex justify-end gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                className="px-5 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={guardando}
                                className="px-5 py-2 bg-teal-700 text-white rounded-xl text-sm font-medium hover:bg-teal-800 disabled:opacity-50"
                            >
                                {guardando ? 'Guardando...' : 'Guardar cambios'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}