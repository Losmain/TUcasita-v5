using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TUcasita.Infrastructure.Data;
using TUcasita.Domain.Interfaces;

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CiudadesController : ControllerBase
    {
        private readonly IAppDbContext _context;
        public CiudadesController(IAppDbContext context) => _context = context;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var ciudades = await _context.Ciudades
                    .Include(c => c.Pais)
                    .Select(c => new
                    {
                        c.Id_Ciudad,
                        c.Nombre_Ciudad,
                        Pais = c.Pais == null ? null : new { c.Pais.Id_Pais, c.Pais.Nombre_Pais }
                    })
                    .ToListAsync();
                return Ok(ciudades);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error al obtener ciudades", detail = ex.Message });
            }
        }
    }
}