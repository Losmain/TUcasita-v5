using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;
using TUcasita.Domain.Enums; // 👈 Importamos tus Enums

namespace TUcasita.Application.Services
{
    public class AdminService : IAdminService
    {
        private readonly IAppDbContext _context;

        public AdminService(IAppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Usuario>> GetAllUsuarios()
        {
            return await _context.Usuarios
                .Include(u => u.UsuarioRoles)
                    .ThenInclude(ur => ur.Rol)
                .ToListAsync();
        }

        public async Task<bool> UpdateUsuarioRoles(int usuarioId, List<string> roles)
        {
            var usuario = await _context.Usuarios
                .Include(u => u.UsuarioRoles)
                .FirstOrDefaultAsync(u => u.Id_Usuario == usuarioId);

            if (usuario == null) return false;

            // Quitar roles actuales
            _context.UsuarioRoles.RemoveRange(usuario.UsuarioRoles);

            // Agregar nuevos roles
            foreach (var nombreRol in roles)
            {
                var rol = await _context.Roles
                    .FirstOrDefaultAsync(r => r.Nombre_Rol == nombreRol);

                if (rol != null)
                {
                    _context.UsuarioRoles.Add(new UsuarioRol
                    {
                        Id_Usuario = usuarioId,
                        Id_Rol = rol.Id_Rol
                    });
                }
            }

            await _context.SaveChangesAsync();
            return true;
        }

        // 🔄 MODIFICADO: Borrado lógico cambiando el estado a Suspendido (HU-22)
        public async Task<bool> BanUsuario(int usuarioId)
        {
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Id_Usuario == usuarioId);

            if (usuario == null) return false;

            // En lugar de Remove, mutamos el estado
            usuario.Estado = EstadoUsuario.Suspendido;

            await _context.SaveChangesAsync();
            return true;
        }

        // 🔄 MODIFICADO: Borrado lógico cambiando el estado a Bloqueado (HU-22)
        public async Task<bool> ForzarEliminarPropiedad(int propiedadId)
        {
            var propiedad = await _context.Propiedades
                .FirstOrDefaultAsync(p => p.Id_Propiedad == propiedadId);

            if (propiedad == null) return false;

            // En lugar de Remove, mutamos el estado a Bloqueado por la administración
            propiedad.Estado = EstadoPropiedad.Bloqueado;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<Reserva>> GetAllReservasGlobal()
        {
            // Nota: Se asume que ordenas por Fecha_Checkin o una propiedad existente. 
            // Si 'Fecha_Creacion' no existe en tu entidad, puedes cambiarlo por r.Id_Reserva.
            return await _context.Reservas
                .Include(r => r.Propiedad)
                    .ThenInclude(p => p.Propietario)
                .Include(r => r.Huesped)
                .Include(r => r.Estado)
                .ToListAsync();
        }

        public async Task<bool> CancelarReservaPorFuerzaMayor(int reservaId)
        {
            var reserva = await _context.Reservas
                .FirstOrDefaultAsync(r => r.Id_Reserva == reservaId);

            if (reserva == null || reserva.Id_Estado == 3) return false;

            reserva.Id_Estado = 3; // Estado Cancelada
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<Propiedad>> GetAllPropiedades()
        {
            return await _context.Propiedades
                .Include(p => p.Ciudad).ThenInclude(c => c.Pais)
                .Include(p => p.Propietario)
                .Include(p => p.Fotos)
                .Include(p => p.PropiedadComodidades).ThenInclude(pc => pc.Comodidad)
                .ToListAsync();
        }
        public async Task<bool> ReactivarUsuario(int usuarioId)
        {
            var usuario = await _context.Usuarios
                .FirstOrDefaultAsync(u => u.Id_Usuario == usuarioId);

            if (usuario == null) return false;

            usuario.Estado = EstadoUsuario.Activo;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ReactivarPropiedad(int propiedadId)
        {
            var propiedad = await _context.Propiedades.FindAsync(propiedadId);
            if (propiedad == null) return false;
            propiedad.Estado = EstadoPropiedad.Disponible;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}