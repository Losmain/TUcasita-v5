using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.Application.Services
{
    public class ReservaService : IReservaService
    {
        private readonly IAppDbContext _context;

        public ReservaService(IAppDbContext context)
        {
            _context = context;
        }

        public async Task<Reserva> Create(Reserva reserva, int userId)
        {
            var propiedad = await _context.Propiedades
                .FirstOrDefaultAsync(p => p.Id_Propiedad == reserva.Id_Propiedad)
                ?? throw new Exception("Propiedad no encontrada");

            if (propiedad.Id_Propietario == userId)
                throw new Exception("No podés reservar tu propia propiedad");

            if (reserva.Fecha_Checkin >= reserva.Fecha_Checkout)
                throw new Exception("La fecha de checkout debe ser mayor al checkin");

            if (reserva.Fecha_Checkin < DateOnly.FromDateTime(DateTime.UtcNow))
                throw new Exception("La fecha de checkin no puede ser en el pasado");

            var reservaExistente = await _context.Reservas
                .AnyAsync(r =>
                    r.Id_Propiedad == reserva.Id_Propiedad &&
                    r.Id_Estado != 3 &&
                    r.Fecha_Checkin < reserva.Fecha_Checkout &&
                    r.Fecha_Checkout > reserva.Fecha_Checkin);

            if (reservaExistente)
                throw new Exception("La propiedad no está disponible en esas fechas");

            var dias = reserva.Fecha_Checkout.DayNumber - reserva.Fecha_Checkin.DayNumber;
            var precioPorDia = propiedad.Precio_Mensual / 30;

            reserva.Id_Huesped = userId;
            reserva.Id_Estado = 1;
            reserva.Precio_Total = Math.Round(precioPorDia * dias, 2);
            reserva.Fecha_Creacion = DateTime.UtcNow;

            _context.Reservas.Add(reserva);
            await _context.SaveChangesAsync();
            return reserva;
        }

        public async Task<IEnumerable<Reserva>> GetMisReservas(int userId)
        {
            return await _context.Reservas
                .Include(r => r.Propiedad).ThenInclude(p => p.Ciudad)
                .Include(r => r.Estado)
                .Include(r => r.Resenha)
                .Where(r => r.Id_Huesped == userId)
                .OrderByDescending(r => r.Fecha_Creacion)
                .ToListAsync();
        }

        public async Task<IEnumerable<Reserva>> GetReservasMisPropiedades(int userId)
        {
            return await _context.Reservas
                .Include(r => r.Propiedad)
                .Include(r => r.Huesped)
                .Include(r => r.Estado)
                .Where(r => r.Propiedad.Id_Propietario == userId)
                .OrderByDescending(r => r.Fecha_Creacion)
                .ToListAsync();
        }

        public async Task<bool> CambiarEstado(int id, int nuevoEstado, int userId)
        {
            var reserva = await _context.Reservas
                .Include(r => r.Propiedad)
                .FirstOrDefaultAsync(r => r.Id_Reserva == id);

            if (reserva == null || reserva.Propiedad.Id_Propietario != userId)
                return false;

            var transicionesValidas = new Dictionary<int, List<int>>
            {
                { 1, new List<int> { 2, 3 } },
                { 2, new List<int> { 3, 4 } },
                { 3, new List<int>() },
                { 4, new List<int>() }
            };

            if (!transicionesValidas[reserva.Id_Estado].Contains(nuevoEstado))
                throw new Exception("Transición de estado no válida");

            reserva.Id_Estado = nuevoEstado;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> Cancelar(int id, int userId)
        {
            var reserva = await _context.Reservas
                .FirstOrDefaultAsync(r => r.Id_Reserva == id);

            if (reserva == null || reserva.Id_Huesped != userId)
                return false;

            if (reserva.Id_Estado == 4)
                throw new Exception("No podés cancelar una reserva completada");

            if (reserva.Id_Estado == 3)
                throw new Exception("La reserva ya está cancelada");

            reserva.Id_Estado = 3;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<object>> GetDisponibilidad(int propiedadId)
        {
            return await _context.Reservas
                .Where(r => r.Id_Propiedad == propiedadId && r.Id_Estado != 3)
                .Select(r => new
                {
                    fechaInicio = r.Fecha_Checkin,
                    fechaFin = r.Fecha_Checkout,
                    estado = r.Id_Estado // 1=Pendiente, 2=Confirmada
                })
                .ToListAsync<object>();
        }
    }
}