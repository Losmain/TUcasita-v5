import { useState } from 'react'

export default function CalendarioReservas({ reservasBloqueadas, dateRange, setDateRange }) {
  const hoy = new Date()
  const [mesActual, setMesActual] = useState(new Date(hoy.getFullYear(), hoy.getMonth(), 1))

  const diasEnMes = new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 0).getDate()
  const primerDia = new Date(mesActual.getFullYear(), mesActual.getMonth(), 1).getDay()

  // Función para comparar fechas de forma segura
  const getEstadoDia = (fecha) => {
    // Normalizar la fecha actual (sin horas)
    const fechaComparar = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate())

    for (const r of reservasBloqueadas) {
      // Obtener fecha inicio y fin
      let inicio, fin

      // Dependiendo de cómo lleguen los datos (pueden ser Date, string o tener diferentes nombres)
      if (r.fecha_Checkin && r.fecha_Checkout) {
        // Ya viene en el formato esperado
        inicio = new Date(r.fecha_Checkin)
        fin = new Date(r.fecha_Checkout)
      } else if (r.fechaInicio && r.fechaFin) {
        // Formato original del backend
        inicio = new Date(r.fechaInicio)
        fin = new Date(r.fechaFin)
      } else {
        continue
      }

      // Normalizar también a medianoche
      inicio.setHours(0, 0, 0, 0)
      fin.setHours(0, 0, 0, 0)

      if (fechaComparar >= inicio && fechaComparar <= fin) {
        const estadoId = r.id_Estado ?? r.estado
        if (estadoId === 2 || estadoId === 'Confirmada') return 'confirmada'
        if (estadoId === 1 || estadoId === 'Pendiente') return 'pendiente'
      }
    }
    return 'libre'
  }

  const esPasado = (fecha) => {
    const hoyLimpio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())
    return fecha < hoyLimpio
  }

  const estaEnRango = (fecha) => {
    if (!dateRange[0] || !dateRange[1]) return false
    return fecha > dateRange[0] && fecha < dateRange[1]
  }

  const esSeleccionado = (fecha) => {
    return (
      (dateRange[0] && fecha.toDateString() === dateRange[0].toDateString()) ||
      (dateRange[1] && fecha.toDateString() === dateRange[1].toDateString())
    )
  }

  const handleClickDia = (fecha, estado) => {
    if (esPasado(fecha) || estado === 'confirmada') return

    if (!dateRange[0] || (dateRange[0] && dateRange[1])) {
      setDateRange([fecha, null])
    } else {
      if (fecha <= dateRange[0]) {
        setDateRange([fecha, null])
      } else {
        // Verificar que no haya días confirmados en medio
        let hayConfirmada = false
        const temp = new Date(dateRange[0])
        while (temp <= fecha) {
          if (getEstadoDia(new Date(temp)) === 'confirmada') {
            hayConfirmada = true
            break
          }
          temp.setDate(temp.getDate() + 1)
        }
        if (hayConfirmada) {
          setDateRange([fecha, null])
        } else {
          setDateRange([dateRange[0], fecha])
        }
      }
    }
  }

  const diasSemana = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa']

  // Log para depuración (ver en consola qué reservas recibe)
  console.log('Calendario - reservas recibidas:', reservasBloqueadas)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() - 1, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
        >
          ←
        </button>
        <span className="font-semibold text-gray-800 capitalize">
          {mesActual.toLocaleString('es', { month: 'long', year: 'numeric' })}
        </span>
        <button
          onClick={() => setMesActual(new Date(mesActual.getFullYear(), mesActual.getMonth() + 1, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 mb-2">
        {diasSemana.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {Array(primerDia)
          .fill(null)
          .map((_, i) => (
            <div key={`e-${i}`} />
          ))}
        {Array(diasEnMes)
          .fill(null)
          .map((_, i) => {
            const fecha = new Date(mesActual.getFullYear(), mesActual.getMonth(), i + 1)
            const pasado = esPasado(fecha)
            const estado = pasado ? 'pasado' : getEstadoDia(new Date(fecha))
            const enRango = estaEnRango(fecha)
            const seleccionado = esSeleccionado(fecha)

            let clases = 'text-sm py-2 rounded-lg transition-colors text-center '

            if (seleccionado) {
              clases += 'bg-teal-700 text-white font-bold'
            } else if (enRango) {
              clases += 'bg-teal-100 text-teal-700'
            } else if (pasado) {
              clases += 'text-gray-300 cursor-not-allowed'
            } else if (estado === 'confirmada') {
              clases += 'bg-red-100 text-red-400 cursor-not-allowed line-through'
            } else if (estado === 'pendiente') {
              clases += 'bg-yellow-100 text-yellow-600 cursor-not-allowed'
            } else {
              clases += 'hover:bg-green-100 text-gray-700 cursor-pointer'
            }

            // Log para cada día no libre (ayuda a depurar)
            if (estado !== 'libre' && !pasado) {
              console.log(`Día ${i + 1}: estado = ${estado}`)
            }

            return (
              <button
                key={i}
                onClick={() => handleClickDia(new Date(fecha), estado)}
                disabled={pasado || estado === 'confirmada'}
                className={clases}
                title={
                  estado === 'confirmada'
                    ? 'No disponible'
                    : estado === 'pendiente'
                    ? 'Reserva pendiente'
                    : 'Disponible'
                }
              >
                {i + 1}
              </button>
            )
          })}
      </div>

      <div className="flex items-center gap-4 mt-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-100 border border-green-300" />
          Disponible
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-yellow-100 border border-yellow-300" />
          Pendiente
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-100 border border-red-300" />
          No disponible
        </div>
      </div>

      {dateRange[0] && (
        <div className="mt-4 text-sm text-gray-600 bg-gray-50 rounded-xl p-3">
          <div className="flex justify-between">
            <span>
              Check-in: <strong>{dateRange[0].toLocaleDateString('es')}</strong>
            </span>
            {dateRange[1] && (
              <span>
                Check-out: <strong>{dateRange[1].toLocaleDateString('es')}</strong>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}