using System.ComponentModel.DataAnnotations;
using TUcasita.Domain.Enums; // 👈 Asegúrate de importar el namespace

namespace TUcasita.Domain.Entities
{
    public class Propiedad
    {
        [Key] public int Id_Propiedad { get; set; }
        public int Id_Propietario { get; set; }
        public int Id_Ciudad { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Direccion { get; set; } = string.Empty;
        public decimal Precio_Mensual { get; set; }
        public int Capacidad_Huespedes { get; set; }
        
        // 🆕 Nueva propiedad de control de estado (Cubre HU-12 y HU-22)
        public EstadoPropiedad Estado { get; set; } = EstadoPropiedad.Disponible;

        public Usuario Propietario { get; set; } = null!;
        public Ciudad Ciudad { get; set; } = null!;
        public ICollection<Foto> Fotos { get; set; } = [];
        public ICollection<Reserva> Reservas { get; set; } = [];
        public ICollection<PropiedadComodidad> PropiedadComodidades { get; set; } = [];
    }
}