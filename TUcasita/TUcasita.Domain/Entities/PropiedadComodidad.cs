namespace TUcasita.Domain.Entities
{
    public class PropiedadComodidad
    {
        public int Id_Propiedad { get; set; }
        public int Id_Comodidad { get; set; }

        public Propiedad Propiedad { get; set; } = null!;
        public Comodidad Comodidad { get; set; } = null!;
    }
}