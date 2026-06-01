using System.ComponentModel.DataAnnotations;
using TUcasita.Domain.Enums; // 👈 Asegúrate de importar el namespace

namespace TUcasita.Domain.Entities
{
    public class Usuario
    {
        [Key] public int Id_Usuario { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password_Hash { get; set; } = string.Empty;
        public string Nombre { get; set; } = string.Empty;
        public string Apellido { get; set; } = string.Empty;
        public string Telefono { get; set; } = string.Empty;
        public DateTime Fecha_Registro { get; set; } = DateTime.UtcNow;
        
        // 🆕 Nueva propiedad de control de estado
        public EstadoUsuario Estado { get; set; } = EstadoUsuario.Activo; 

        public ICollection<UsuarioRol> UsuarioRoles { get; set; } = [];
        public ICollection<Propiedad> Propiedades { get; set; } = [];
        public ICollection<Reserva> Reservas { get; set; } = [];
    }
}