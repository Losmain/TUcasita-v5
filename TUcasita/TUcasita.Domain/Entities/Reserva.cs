using System.ComponentModel.DataAnnotations;

namespace TUcasita.Domain.Entities
{
    public class Reserva
    {
        [Key] public int Id_Reserva { get; set; }
        public int Id_Propiedad { get; set; }
        public int Id_Huesped { get; set; }
        public int Id_Estado { get; set; }
        public DateOnly Fecha_Checkin { get; set; }
        public DateOnly Fecha_Checkout { get; set; }
        public decimal Precio_Total { get; set; }
        public DateTime Fecha_Creacion { get; set; } = DateTime.UtcNow;

        public Propiedad Propiedad { get; set; } = null!;
        public Usuario Huesped { get; set; } = null!;
        public EstadoReserva Estado { get; set; } = null!;
        public Resenha? Resenha { get; set; }
    }
}