using TUcasita.Domain.Entities;

namespace TUcasita.Domain.Interfaces
{
    public interface IAuthService
    {
        Task<Usuario?> Register(string email, string password, string nombre, string apellido, string telefono);
        Task<string?> Login(string email, string password);
        Task<Usuario?> GetProfile(int userId);
        // En TUcasita.Domain.Interfaces/IAuthService.cs
        Task<bool> UpdateProfile(int userId, string nombre, string apellido, string telefono);

    }
}