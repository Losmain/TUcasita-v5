namespace TUcasita.Application.DTOs.Reserva
{
    public class ReservaDto
    {
        public int Id_Propiedad { get; set; }
        public DateOnly Fecha_Checkin { get; set; }
        public DateOnly Fecha_Checkout { get; set; }
    }

    public class CambiarEstadoDto
    {
        public int Id_Estado { get; set; }
    }
}