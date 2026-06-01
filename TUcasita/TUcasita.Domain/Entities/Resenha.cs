using System.ComponentModel.DataAnnotations;

namespace TUcasita.Domain.Entities
{
    public class Resenha
    {
        [Key] public int Id_Resenha { get; set; }
        public int Id_Reserva { get; set; }
        public int Calificacion { get; set; }
        public string Comentario { get; set; } = string.Empty;
        public DateTime Fecha_Publicacion { get; set; } = DateTime.UtcNow;

        public Reserva Reserva { get; set; } = null!;
    }
}