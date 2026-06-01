namespace TUcasita.Application.DTOs.Auth
{
    public class UpdateProfileDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string Apellido { get; set; } = string.Empty;
        public string Telefono { get; set; } = string.Empty;
    }
}