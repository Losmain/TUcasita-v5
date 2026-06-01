using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IFotoService
    {
        Task<Foto> Add(Foto foto, int userId);
        Task<bool> Delete(int id, int userId);
        Task<IEnumerable<Foto>> GetByPropiedad(int propiedadId); // 👈 nuevo método
    }
}