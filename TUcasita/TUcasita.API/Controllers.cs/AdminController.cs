using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TUcasita.Domain.Interfaces;
using TUcasita.Application.DTOs.Propiedad;
using TUcasita.Domain.Enums; // 👈 Importamos tus nuevos enums

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "admin")]
    public class AdminController : ControllerBase
    {
        private readonly IAdminService _adminService;
        private readonly IPropiedadService _propiedadService;
        private readonly IReservaService _reservaService;

        public AdminController(
            IAdminService adminService,
            IPropiedadService propiedadService,
            IReservaService reservaService)
        {
            _adminService = adminService;
            _propiedadService = propiedadService;
            _reservaService = reservaService;
        }

        #region Usuarios

        [HttpGet("usuarios")]
        public async Task<IActionResult> GetAllUsuarios()
        {
            var usuarios = await _adminService.GetAllUsuarios();
            var result = usuarios.Select(u => new
            {
                u.Id_Usuario,
                u.Email,
                u.Nombre,
                u.Apellido,
                u.Telefono,
                u.Fecha_Registro,
                Estado = u.Estado.ToString(), // 🆕 Retornamos "Activo" o "Suspendido" como string para el Frontend
                Roles = u.UsuarioRoles?
                          .Select(ur => ur.Rol?.Nombre_Rol)
                          .Where(r => r != null)
                          .Select(r => r!)
                          .ToList() ?? new List<string>()
            });

            return Ok(result);
        }

        [HttpPut("usuarios/{id}/roles")]
        public async Task<IActionResult> ModificarRoles(int id, [FromBody] List<string> nombresRoles)
        {
            if (nombresRoles == null) return BadRequest(new { message = "Cuerpo inválido" });

            var updated = await _adminService.UpdateUsuarioRoles(id, nombresRoles);
            if (!updated) return BadRequest(new { message = "No se pudieron actualizar los roles" });

            return Ok(new { message = "Roles actualizados correctamente" });
        }

        // 🔄 Modificado: Cambia el estado del usuario en lugar de borrarlo físicamente
        [HttpPut("usuarios/{id}/estado")]
        public async Task<IActionResult> CambiarEstadoUsuario(int id, [FromBody] string nuevoEstado)
        {
            if (string.IsNullOrWhiteSpace(nuevoEstado) || (nuevoEstado != "Activo" && nuevoEstado != "Suspendido"))
                return BadRequest(new { message = "Estado inválido" });

            bool exito;
            if (nuevoEstado == "Activo")
                exito = await _adminService.ReactivarUsuario(id);
            else
                exito = await _adminService.BanUsuario(id);

            if (!exito) return NotFound(new { message = "Usuario no encontrado" });
            return Ok(new { message = $"Usuario {nuevoEstado.ToLower()}" });
        }
        #endregion

        #region Propiedades

        [HttpGet("propiedades")]
        public async Task<IActionResult> GetAllPropiedades()
        {
            var propiedades = await _propiedadService.GetAll();

            // NOTA: Asegúrate de agregar la propiedad 'string Estado' en tu clase PropiedadResponseDto si usas tipado estricto
            var result = propiedades.Select(p => new PropiedadResponseDto
            {
                Id_Propiedad = p.Id_Propiedad,
                Titulo = p.Titulo ?? string.Empty,
                Descripcion = p.Descripcion ?? string.Empty,
                Direccion = p.Direccion ?? string.Empty,
                Precio_Mensual = p.Precio_Mensual,
                Capacidad_Huespedes = p.Capacidad_Huespedes,
                Estado = p.Estado.ToString(), // 🆕 Retornamos "Disponible", "Inactivo" o "Bloqueado"
                Ciudad = p.Ciudad?.Nombre_Ciudad ?? string.Empty,
                Pais = p.Ciudad?.Pais?.Nombre_Pais ?? string.Empty,
                Propietario = p.Propietario != null
                    ? $"{p.Propietario.Nombre} {p.Propietario.Apellido}"
                    : string.Empty,
                Comodidades = p.PropiedadComodidades?
                    .Where(pc => pc.Comodidad != null)
                    .Select(pc => pc.Comodidad.Nombre_Comodidad)
                    .Where(n => n != null)
                    .Select(n => n!)
                    .ToList() ?? new List<string>(),
                Fotos = p.Fotos?
                    .Select(f => new FotoResponseDto
                    {
                        Url_Imagen = f.Url_Imagen ?? string.Empty,
                        Es_Portada = f.Es_Portada
                    })
                    .ToList() ?? new List<FotoResponseDto>()
            });

            return Ok(result);
        }

        //bloquear o activar
        [HttpPut("propiedades/{id}/estado")]
        public async Task<IActionResult> CambiarEstadoPropiedad(int id, [FromBody] CambiarEstadoPropiedadDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Estado))
                return BadRequest(new { message = "Se requiere el estado" });

            string nuevoEstado = dto.Estado;
            if (nuevoEstado != "Disponible" && nuevoEstado != "Bloqueado")
                return BadRequest(new { message = "Estado debe ser 'Disponible' o 'Bloqueado'" });

            bool exito;
            if (nuevoEstado == "Disponible")
                exito = await _adminService.ReactivarPropiedad(id);
            else
                exito = await _adminService.ForzarEliminarPropiedad(id);

            if (!exito) return NotFound(new { message = "Propiedad no encontrada" });

            return Ok(new { message = $"Propiedad {nuevoEstado.ToLower()}" });
        }
        // 🔄 Modificado: Forzar baja lógica por parte del administrador (HU-22)
        [HttpDelete("propiedades/{id}")]
        public async Task<IActionResult> ForzarEliminacionPropiedad(int id)
        {
            var result = await _adminService.ForzarEliminarPropiedad(id);
            if (!result) return NotFound(new { message = "La propiedad no existe" });

            return Ok(new { message = "La propiedad ha sido bloqueada por el administrador correctamente" });
        }

        #endregion

        #region Reservas

        [HttpGet("reservas")]
        public async Task<IActionResult> GetAllReservas()
        {
            var reservas = await _adminService.GetAllReservasGlobal();
            var result = reservas.Select(r => new
            {
                r.Id_Reserva,
                Propiedad = r.Propiedad?.Titulo,
                Propietario = r.Propiedad?.Propietario != null
                    ? $"{r.Propiedad.Propietario.Nombre} {r.Propiedad.Propietario.Apellido}"
                    : null,
                Huesped = r.Huesped != null ? $"{r.Huesped.Nombre} {r.Huesped.Apellido}" : null,
                r.Fecha_Checkin,
                r.Fecha_Checkout,
                r.Precio_Total,
                Estado = r.Estado?.Nombre_Estado
            });

            return Ok(result);
        }

        [HttpPut("reservas/{id}/cancelar-fuerza-mayor")]
        public async Task<IActionResult> CancelarReservaPorConflicto(int id)
        {
            var result = await _adminService.CancelarReservaPorFuerzaMayor(id);
            if (!result) return BadRequest(new { message = "No se pudo cancelar la reserva" });

            return Ok(new { message = "Reserva cancelada administrativamente" });
        }

        #endregion


    }
    public class CambiarEstadoPropiedadDto
    {
        public string Estado { get; set; } = string.Empty;
    }
}