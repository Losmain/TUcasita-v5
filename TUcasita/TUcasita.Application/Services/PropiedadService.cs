using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;
using TUcasita.Domain.Enums; // 👈 Importamos tus Enums

namespace TUcasita.Application.Services
{
    public class PropiedadService : IPropiedadService
    {
        private readonly IAppDbContext _context;

        public PropiedadService(IAppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Propiedad>> GetAll()
        {
            // Muestra todo (Utilizado por el módulo de administración)
            return await _context.Propiedades
                .Include(p => p.Ciudad).ThenInclude(c => c.Pais)
                .Include(p => p.Propietario)
                .Include(p => p.Fotos)
                .Include(p => p.PropiedadComodidades).ThenInclude(pc => pc.Comodidad)
                .ToListAsync();
        }

        public async Task<Propiedad?> GetById(int id)
        {
            return await _context.Propiedades
                .Include(p => p.Ciudad).ThenInclude(c => c.Pais)
                .Include(p => p.Propietario)
                .Include(p => p.Fotos)
                .Include(p => p.PropiedadComodidades).ThenInclude(pc => pc.Comodidad)
                .FirstOrDefaultAsync(p => p.Id_Propiedad == id);
        }

        public async Task<Propiedad> Create(Propiedad propiedad, List<int> comodidades)
        {
            propiedad.Estado = EstadoPropiedad.Disponible; // 🆕 Nace disponible para alquiler (HU-07)

            _context.Propiedades.Add(propiedad);
            await _context.SaveChangesAsync();

            foreach (var idComodidad in comodidades)
            {
                _context.PropiedadComodidades.Add(new PropiedadComodidad
                {
                    Id_Propiedad = propiedad.Id_Propiedad,
                    Id_Comodidad = idComodidad
                });
            }

            await _context.SaveChangesAsync();
            return propiedad;
        }

        public async Task<Propiedad?> Update(int id, Propiedad propiedadActualizada, List<int> comodidades, int userId)
        {
            var propiedad = await _context.Propiedades
                .Include(p => p.PropiedadComodidades)
                .FirstOrDefaultAsync(p => p.Id_Propiedad == id);

            if (propiedad == null || propiedad.Id_Propietario != userId)
                return null;

            propiedad.Id_Ciudad = propiedadActualizada.Id_Ciudad;
            propiedad.Titulo = propiedadActualizada.Titulo;
            propiedad.Descripcion = propiedadActualizada.Descripcion;
            propiedad.Direccion = propiedadActualizada.Direccion;
            propiedad.Precio_Mensual = propiedadActualizada.Precio_Mensual;
            propiedad.Capacidad_Huespedes = propiedadActualizada.Capacidad_Huespedes;

            _context.PropiedadComodidades.RemoveRange(propiedad.PropiedadComodidades);

            foreach (var idComodidad in comodidades)
            {
                _context.PropiedadComodidades.Add(new PropiedadComodidad
                {
                    Id_Propiedad = propiedad.Id_Propiedad,
                    Id_Comodidad = idComodidad
                });
            }

            await _context.SaveChangesAsync();
            return propiedad;
        }

        // 🔄 MODIFICADO (HU-12): Baja lógica del anfitrión en lugar de DELETE físico
        public async Task<bool> Delete(int id, int userId)
        {
            var propiedad = await _context.Propiedades
                .FirstOrDefaultAsync(p => p.Id_Propiedad == id);

            if (propiedad == null || propiedad.Id_Propietario != userId)
                return false;

            // En lugar de borrar la fila, cambiamos el estado a Inactivo (Soft Delete)
            propiedad.Estado = EstadoPropiedad.Inactivo;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> CambiarEstado(int id, string nuevoEstado, int userId)
        {
            var propiedad = await _context.Propiedades
                .FirstOrDefaultAsync(p => p.Id_Propiedad == id);

            if (propiedad == null || propiedad.Id_Propietario != userId)
                return false;

            switch (nuevoEstado)
            {
                case "Disponible":
                    propiedad.Estado = EstadoPropiedad.Disponible;
                    break;
                case "Inactivo":
                    propiedad.Estado = EstadoPropiedad.Inactivo;
                    break;
                default:
                    return false;
            }

            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<bool> DeleteFisico(int id, int userId)
        {
            var propiedad = await _context.Propiedades
                .Include(p => p.Fotos)
                .Include(p => p.PropiedadComodidades)
                .Include(p => p.Reservas)  // ← agregar esto
                .FirstOrDefaultAsync(p => p.Id_Propiedad == id);

            if (propiedad == null || propiedad.Id_Propietario != userId)
                return false;

            _context.PropiedadComodidades.RemoveRange(propiedad.PropiedadComodidades);
            _context.Fotos.RemoveRange(propiedad.Fotos);
            _context.Reservas.RemoveRange(propiedad.Reservas);  // ← agregar esto
            _context.Propiedades.Remove(propiedad);
            await _context.SaveChangesAsync();
            return true;
        }

    }
}