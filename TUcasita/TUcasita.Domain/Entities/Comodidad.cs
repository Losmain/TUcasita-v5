using System.ComponentModel.DataAnnotations;

namespace TUcasita.Domain.Entities
{
    public class Comodidad
    {
        [Key] public int Id_Comodidad { get; set; }
        public string Nombre_Comodidad { get; set; } = string.Empty;

        public ICollection<PropiedadComodidad> PropiedadComodidades { get; set; } = [];
    }
}