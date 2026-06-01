using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.Application.Services
{
    public class FotoService : IFotoService
    {
        private readonly IAppDbContext _context;

        public FotoService(IAppDbContext context)
        {
            _context = context;
        }

        public async Task<Foto> Add(Foto foto, int userId)
        {
            var propiedad = await _context.Propiedades
                .FirstOrDefaultAsync(p => p.Id_Propiedad == foto.Id_Propiedad)
                ?? throw new Exception("Propiedad no encontrada");

            if (propiedad.Id_Propietario != userId)
                throw new Exception("No tenés permiso para agregar fotos a esta propiedad");

            if (foto.Es_Portada)
            {
                var portadaActual = await _context.Fotos
                    .FirstOrDefaultAsync(f => f.Id_Propiedad == foto.Id_Propiedad && f.Es_Portada);

                if (portadaActual != null)
                    portadaActual.Es_Portada = false;
            }

            _context.Fotos.Add(foto);
            await _context.SaveChangesAsync();
            return foto;
        }

        public async Task<bool> Delete(int id, int userId)
        {
            var foto = await _context.Fotos
                .Include(f => f.Propiedad)
                .FirstOrDefaultAsync(f => f.Id_Foto == id);

            if (foto == null || foto.Propiedad.Id_Propietario != userId)
                return false;

            _context.Fotos.Remove(foto);
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<IEnumerable<Foto>> GetByPropiedad(int propiedadId)
        {
            return await _context.Fotos
                .Where(f => f.Id_Propiedad == propiedadId)
                .ToListAsync();
        }
    }
}