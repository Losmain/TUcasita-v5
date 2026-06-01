namespace TUcasita.Application.DTOs.Resenha
{
    public class ResenhaDto
    {
        public int Id_Reserva { get; set; }
        public int Calificacion { get; set; }
        public string Comentario { get; set; } = string.Empty;
    }
}