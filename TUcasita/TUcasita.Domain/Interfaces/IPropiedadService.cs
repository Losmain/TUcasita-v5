using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IPropiedadService
    {
        Task<IEnumerable<Propiedad>> GetAll();
        Task<Propiedad?> GetById(int id);
        Task<Propiedad> Create(Propiedad propiedad, List<int> comodidades);
        Task<Propiedad?> Update(int id, Propiedad propiedadActualizada, List<int> comodidades, int userId);
        Task<bool> Delete(int id, int userId);
        Task<bool> CambiarEstado(int id, string nuevoEstado, int userId); // Nuevo método
        Task<bool> DeleteFisico(int id, int userId);
    }
}