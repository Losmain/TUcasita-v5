namespace TUcasita.Application.DTOs.Auth
{
    public class ProfileDto
    {
        public int Id_Usuario { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Nombre { get; set; } = string.Empty;
        public string Apellido { get; set; } = string.Empty;
        public string Telefono { get; set; } = string.Empty;
        public DateTime Fecha_Registro { get; set; }
        public List<string> Roles { get; set; } = [];
    }
}