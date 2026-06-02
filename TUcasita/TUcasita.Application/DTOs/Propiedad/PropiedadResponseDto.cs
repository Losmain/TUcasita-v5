namespace TUcasita.Application.DTOs.Propiedad
{
    public class PropiedadResponseDto
    {
        public int Id_Propiedad { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;
        public decimal Precio_Mensual { get; set; }
        public int Capacidad_Huespedes { get; set; }

        // 🆕 Propiedad añadida para corregir el error de compilación y reflejar HU-12 / HU-22
        public string Estado { get; set; } = string.Empty;

        public string Ciudad { get; set; } = string.Empty;
        public string Pais { get; set; } = string.Empty;
        public string Propietario { get; set; } = string.Empty;
        public List<string> Comodidades { get; set; } = [];
        public List<FotoResponseDto> Fotos { get; set; } = [];
    }

    public class FotoResponseDto
    {
        public int Id_Foto { get; set; }   // ← agregar esto
        public string Url_Imagen { get; set; } = string.Empty;
        public bool Es_Portada { get; set; }
    }
}