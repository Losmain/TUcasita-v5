namespace TUcasita.Application.DTOs.Reserva
{
    public class ReservaResponseDto
    {
        public int Id_Reserva { get; set; }
        public string Propiedad { get; set; } = string.Empty;
        public string Ciudad { get; set; } = string.Empty;
        public DateOnly Fecha_Checkin { get; set; }
        public DateOnly Fecha_Checkout { get; set; }
        public int Dias { get; set; }
        public decimal Precio_Total { get; set; }
        public string Estado { get; set; } = string.Empty;
        public bool TieneResenha { get; set; }
    }
}