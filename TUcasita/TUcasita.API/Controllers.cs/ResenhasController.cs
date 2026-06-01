using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TUcasita.Application.DTOs.Resenha;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ResenhasController : ControllerBase
    {
        private readonly IResenhaService _resenhaService;

        public ResenhasController(IResenhaService resenhaService)
        {
            _resenhaService = resenhaService;
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Create([FromBody] ResenhaDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var resenha = new Resenha
            {
                Id_Reserva = dto.Id_Reserva,
                Calificacion = dto.Calificacion,
                Comentario = dto.Comentario
            };

            try
            {
                await _resenhaService.Create(resenha, userId);
                return Ok(new { message = "Reseña publicada correctamente" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("propiedad/{id}")]
        public async Task<IActionResult> GetByPropiedad(int id)
        {
            var resenhas = await _resenhaService.GetByPropiedad(id);
            var lista = resenhas.ToList();

            return Ok(new
            {
                Total = lista.Count,
                Promedio = lista.Any() ? Math.Round(lista.Average(r => r.Calificacion), 1) : 0,
                Resenhas = lista.Select(r => new
                {
                    r.Id_Resenha,
                    Huesped = r.Reserva.Huesped.Nombre + " " + r.Reserva.Huesped.Apellido,
                    r.Calificacion,
                    r.Comentario,
                    r.Fecha_Publicacion
                })
            });
        }
    }
}