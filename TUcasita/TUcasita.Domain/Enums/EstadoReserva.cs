namespace TUcasita.Domain.Enums
{
    public enum EstadoReserva
    {
        Pendiente = 1,    // Esperando aprobación del anfitrión
        Confirmada = 2,   // El anfitrión aceptó
        Cancelada = 3,    // El anfitrión o huésped canceló
        Finalizada = 4    // Ya ocurrió
    }
}