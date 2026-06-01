using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.Application.Services
{
    public class ResenhaService : IResenhaService
    {
        private readonly IAppDbContext _context;

        public ResenhaService(IAppDbContext context)
        {
            _context = context;
        }

        public async Task<Resenha> Create(Resenha resenha, int userId)
        {
            var reserva = await _context.Reservas
                .Include(r => r.Resenha)
                .FirstOrDefaultAsync(r => r.Id_Reserva == resenha.Id_Reserva)
                ?? throw new Exception("Reserva no encontrada");

            if (reserva.Id_Huesped != userId)
                throw new Exception("No tenés permiso para reseñar esta reserva");

            if (reserva.Id_Estado != 4)
                throw new Exception("Solo podés reseñar reservas completadas");

            if (reserva.Resenha != null)
                throw new Exception("Esta reserva ya tiene una reseña");

            if (resenha.Calificacion < 1 || resenha.Calificacion > 5)
                throw new Exception("La calificación debe ser entre 1 y 5");

            resenha.Fecha_Publicacion = DateTime.UtcNow;
            _context.Resenhas.Add(resenha);
            await _context.SaveChangesAsync();
            return resenha;
        }

        public async Task<IEnumerable<Resenha>> GetByPropiedad(int propiedadId)
        {
            return await _context.Resenhas
                .Include(r => r.Reserva).ThenInclude(r => r.Huesped)
                .Include(r => r.Reserva).ThenInclude(r => r.Propiedad)
                .Where(r => r.Reserva.Id_Propiedad == propiedadId)
                .OrderByDescending(r => r.Fecha_Publicacion)
                .ToListAsync();
        }
    }
}