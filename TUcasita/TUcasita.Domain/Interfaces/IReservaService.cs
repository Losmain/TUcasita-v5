using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IReservaService
    {
        Task<Reserva> Create(Reserva reserva, int userId);
        Task<IEnumerable<Reserva>> GetMisReservas(int userId);
        Task<IEnumerable<Reserva>> GetReservasMisPropiedades(int userId);
        Task<bool> CambiarEstado(int id, int nuevoEstado, int userId);
        Task<bool> Cancelar(int id, int userId);
        Task<IEnumerable<object>> GetDisponibilidad(int idPropiedad);
    }
}