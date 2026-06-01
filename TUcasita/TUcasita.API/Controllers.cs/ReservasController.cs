using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TUcasita.Infrastructure.Data;
using TUcasita.Application.Services;    
using System.Security.Claims;
using TUcasita.Application.DTOs.Reserva;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;
using Microsoft.EntityFrameworkCore;

 // <--- Asegúrate de tener esto
namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReservasController : ControllerBase
    {

        private readonly IReservaService _reservaService;
        private readonly IAppDbContext _context;
        public ReservasController(IReservaService reservaService, IAppDbContext context)
        {
            _reservaService = reservaService;
            _context = context;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create([FromBody] ReservaDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var reserva = new Reserva
            {
                Id_Propiedad = dto.Id_Propiedad,
                Fecha_Checkin = dto.Fecha_Checkin,
                Fecha_Checkout = dto.Fecha_Checkout
            };

            try
            {
                var result = await _reservaService.Create(reserva, userId);
                var dias = result.Fecha_Checkout.DayNumber - result.Fecha_Checkin.DayNumber;

                return Ok(new
                {
                    message = "Reserva creada correctamente",
                    result.Id_Reserva,
                    result.Fecha_Checkin,
                    result.Fecha_Checkout,
                    Dias = dias,
                    result.Precio_Total,
                    Estado = "Pendiente"
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("mis-reservas")]
        [Authorize]
        public async Task<IActionResult> MisReservas()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var reservas = await _reservaService.GetMisReservas(userId);

            return Ok(reservas.Select(r => new ReservaResponseDto
            {
                Id_Reserva = r.Id_Reserva,
                Propiedad = r.Propiedad.Titulo,
                Ciudad = r.Propiedad.Ciudad.Nombre_Ciudad,
                Fecha_Checkin = r.Fecha_Checkin,
                Fecha_Checkout = r.Fecha_Checkout,
                Dias = r.Fecha_Checkout.DayNumber - r.Fecha_Checkin.DayNumber,
                Precio_Total = r.Precio_Total,
                Estado = r.Estado.Nombre_Estado,
                TieneResenha = r.Resenha != null
            }));
        }

        [HttpGet("mis-propiedades")]
        [Authorize]
        public async Task<IActionResult> ReservasMisPropiedades()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            try
            {
                var reservas = await _reservaService.GetReservasMisPropiedades(userId);
                return Ok(reservas.Select(r => new
                {
                    r.Id_Reserva,
                    Propiedad = r.Propiedad.Titulo,
                    Huesped = r.Huesped.Nombre + " " + r.Huesped.Apellido,
                    HuespedTelefono = r.Huesped.Telefono,
                    r.Fecha_Checkin,
                    r.Fecha_Checkout,
                    Dias = r.Fecha_Checkout.DayNumber - r.Fecha_Checkin.DayNumber,
                    r.Precio_Total,
                    Estado = r.Estado.Nombre_Estado
                }));
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{id}/estado")]
        [Authorize]
        public async Task<IActionResult> CambiarEstado(int id, [FromBody] CambiarEstadoDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            try
            {
                var result = await _reservaService.CambiarEstado(id, dto.Id_Estado, userId);
                if (!result) return NotFound(new { message = "Reserva no encontrada o sin permiso" });
                return Ok(new { message = "Estado actualizado correctamente" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Cancelar(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            try
            {
                var result = await _reservaService.Cancelar(id, userId);
                if (!result) return NotFound(new { message = "Reserva no encontrada o sin permiso" });
                return Ok(new { message = "Reserva cancelada correctamente" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        
        // Dentro de ReservaService.cs
        [HttpGet("disponibilidad/{idPropiedad}")]
        public async Task<IActionResult> GetDisponibilidad(int idPropiedad)
        {
            // Usamos el _context que acabamos de inyectar
            var disponibilidad = await _context.Reservas
                .Where(r => r.Id_Propiedad == idPropiedad && r.Id_Estado != 3)
                .Select(r => new
                {
                    r.Fecha_Checkin,
                    r.Fecha_Checkout,
                    r.Id_Estado
                })
                .ToListAsync();

            return Ok(disponibilidad);
        }
    }
}

