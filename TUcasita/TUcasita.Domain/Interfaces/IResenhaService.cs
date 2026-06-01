using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IResenhaService
    {
        Task<Resenha> Create(Resenha resenha, int userId);
        Task<IEnumerable<Resenha>> GetByPropiedad(int propiedadId);
    }
}