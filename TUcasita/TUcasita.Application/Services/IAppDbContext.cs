using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IAppDbContext
    {
        DbSet<Usuario> Usuarios { get; }
        DbSet<Rol> Roles { get; }
        DbSet<UsuarioRol> UsuarioRoles { get; }
        DbSet<Pais> Paises { get; }
        DbSet<Ciudad> Ciudades { get; }
        DbSet<Propiedad> Propiedades { get; }
        DbSet<Comodidad> Comodidades { get; }
        DbSet<PropiedadComodidad> PropiedadComodidades { get; }
        DbSet<Foto> Fotos { get; }
        DbSet<Reserva> Reservas { get; }
        DbSet<EstadoReserva> EstadosReserva { get; }
        DbSet<Resenha> Resenhas { get; }

        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}