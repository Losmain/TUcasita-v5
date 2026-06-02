using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TUcasita.Application.DTOs.Propiedad;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;
using TUcasita.Domain.Enums;   // ← NECESARIO para EstadoPropiedad

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PropiedadesController : ControllerBase
    {
        private readonly IPropiedadService _propiedadService;

        public PropiedadesController(IPropiedadService propiedadService)
        {
            _propiedadService = propiedadService;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll()
        {
            var propiedades = await _propiedadService.GetAll();
            return Ok(propiedades.Select(p => new PropiedadResponseDto
            {
                Id_Propiedad = p.Id_Propiedad,
                Titulo = p.Titulo,
                Descripcion = p.Descripcion,
                Direccion = p.Direccion,
                Precio_Mensual = p.Precio_Mensual,
                Capacidad_Huespedes = p.Capacidad_Huespedes,
                Ciudad = p.Ciudad?.Nombre_Ciudad ?? "",
                Pais = p.Ciudad?.Pais?.Nombre_Pais ?? "",
                Propietario = p.Propietario != null ? $"{p.Propietario.Nombre} {p.Propietario.Apellido}" : "",
                Comodidades = p.PropiedadComodidades?
                    .Select(pc => pc.Comodidad?.Nombre_Comodidad)
                    .Where(c => c != null)
                    .Select(c => c!)   // convertimos string? a string
                    .ToList() ?? new List<string>(),
                Fotos = p.Fotos?
                    .Select(f => new FotoResponseDto { Id_Foto = f.Id_Foto, Url_Imagen = f.Url_Imagen, Es_Portada = f.Es_Portada })
                    .ToList() ?? new List<FotoResponseDto>(),

                Estado = p.Estado.ToString()   // ← Agregado
            }));
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetById(int id)
        {
            var p = await _propiedadService.GetById(id);
            if (p == null) return NotFound(new { message = "Propiedad no encontrada" });

            return Ok(new PropiedadResponseDto
            {
                Id_Propiedad = p.Id_Propiedad,
                Titulo = p.Titulo,
                Descripcion = p.Descripcion,
                Direccion = p.Direccion,
                Precio_Mensual = p.Precio_Mensual,
                Capacidad_Huespedes = p.Capacidad_Huespedes,
                Ciudad = p.Ciudad?.Nombre_Ciudad ?? "",
                Pais = p.Ciudad?.Pais?.Nombre_Pais ?? "",
                Propietario = p.Propietario != null ? $"{p.Propietario.Nombre} {p.Propietario.Apellido}" : "",
                Comodidades = p.PropiedadComodidades?
                    .Select(pc => pc.Comodidad?.Nombre_Comodidad)
                    .Where(c => c != null)
                    .Select(c => c!)
                    .ToList() ?? new List<string>(),
                Fotos = p.Fotos?
                    .Select(f => new FotoResponseDto { Id_Foto = f.Id_Foto, Url_Imagen = f.Url_Imagen, Es_Portada = f.Es_Portada })
                    .ToList() ?? new List<FotoResponseDto>(),
                Estado = p.Estado.ToString()
            });
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create([FromBody] PropiedadDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var propiedad = new Propiedad
            {
                Id_Propietario = userId,
                Id_Ciudad = dto.Id_Ciudad,
                Titulo = dto.Titulo,
                Descripcion = dto.Descripcion,
                Direccion = dto.Direccion,
                Precio_Mensual = dto.Precio_Mensual,
                Capacidad_Huespedes = dto.Capacidad_Huespedes
            };

            try
            {
                var result = await _propiedadService.Create(propiedad, dto.Comodidades ?? []);
                return Ok(new { message = "Propiedad creada correctamente", result.Id_Propiedad });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize]
        public async Task<IActionResult> Update(int id, [FromBody] PropiedadDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var propiedad = new Propiedad
            {
                Id_Ciudad = dto.Id_Ciudad,
                Titulo = dto.Titulo,
                Descripcion = dto.Descripcion,
                Direccion = dto.Direccion,
                Precio_Mensual = dto.Precio_Mensual,
                Capacidad_Huespedes = dto.Capacidad_Huespedes
            };

            var result = await _propiedadService.Update(id, propiedad, dto.Comodidades ?? [], userId);
            if (result == null) return NotFound(new { message = "Propiedad no encontrada o sin permiso" });

            return Ok(new { message = "Propiedad actualizada correctamente" });
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var result = await _propiedadService.Delete(id, userId);

            if (!result) return NotFound(new { message = "Propiedad no encontrada o sin permiso" });

            return Ok(new { message = "Propiedad eliminada correctamente" });
        }

        [HttpPut("{id}/estado")]
        [Authorize]
        public async Task<IActionResult> CambiarEstado(int id, [FromBody] CambiarEstadoDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var result = await _propiedadService.CambiarEstado(id, dto.nuevoEstado, userId);
            if (!result)
                return NotFound(new { message = "Propiedad no encontrada o sin permiso" });
            return Ok(new { message = "Estado actualizado correctamente" });
        }
        public class CambiarEstadoDto
        {
            public string nuevoEstado { get; set; } = string.Empty;
        }

        [HttpDelete("{id}/fisico")]
        [Authorize]
        public async Task<IActionResult> DeleteFisico(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var result = await _propiedadService.DeleteFisico(id, userId);

            if (!result) return NotFound(new { message = "Propiedad no encontrada o sin permiso" });

            return Ok(new { message = "Propiedad eliminada permanentemente" });
        }



    }



}