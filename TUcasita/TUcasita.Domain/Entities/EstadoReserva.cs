using System.ComponentModel.DataAnnotations;

namespace TUcasita.Domain.Entities
{
    public class EstadoReserva
    {
        [Key] public int Id_Estado { get; set; }
        public string Nombre_Estado { get; set; } = string.Empty;

        public ICollection<Reserva> Reservas { get; set; } = [];
    }
}