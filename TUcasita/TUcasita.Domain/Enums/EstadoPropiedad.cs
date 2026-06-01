namespace TUcasita.Domain.Enums
{
    public enum EstadoPropiedad
    {
        Disponible = 1,
        Inactivo = 2,    // El propietario la ocultó (Soft Delete)
        Bloqueado = 3    // El administrador la bajó por infracción (HU-22)
    }
}