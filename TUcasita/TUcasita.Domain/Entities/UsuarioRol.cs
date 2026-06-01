namespace TUcasita.Domain.Entities
{
    public class UsuarioRol
    {
        public int Id_Usuario { get; set; }
        public int Id_Rol { get; set; }

        public Usuario Usuario { get; set; } = null!;
        public Rol Rol { get; set; } = null!;
    }
}