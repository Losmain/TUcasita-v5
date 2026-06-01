using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IAdminService
    {
        Task<IEnumerable<Usuario>> GetAllUsuarios();
        Task<bool> UpdateUsuarioRoles(int usuarioId, List<string> roles);
        Task<bool> BanUsuario(int usuarioId); // 🔄 Ahora suspende al usuario de forma lógica
        Task<bool> ForzarEliminarPropiedad(int propiedadId); // 🔄 Ahora bloquea la propiedad de forma lógica
        Task<IEnumerable<Reserva>> GetAllReservasGlobal();
        Task<bool> CancelarReservaPorFuerzaMayor(int reservaId);
        Task<IEnumerable<Propiedad>> GetAllPropiedades();
        Task<bool> ReactivarUsuario(int usuarioId);

        Task<bool> ReactivarPropiedad(int propiedadId);
    }
}