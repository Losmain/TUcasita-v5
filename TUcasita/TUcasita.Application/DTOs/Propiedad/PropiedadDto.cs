namespace TUcasita.Application.DTOs.Propiedad
{
    public class PropiedadDto
    {
        public int Id_Ciudad { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;
        public decimal Precio_Mensual { get; set; }
        public int Capacidad_Huespedes { get; set; }
        public List<int>? Comodidades { get; set; }
    }
}