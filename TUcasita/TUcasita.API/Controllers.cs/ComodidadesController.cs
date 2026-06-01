using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TUcasita.Infrastructure.Data;
using TUcasita.Domain.Interfaces;

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ComodidadesController : ControllerBase
    {
        private readonly IAppDbContext _context;
        public ComodidadesController(IAppDbContext context) => _context = context;

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            try
            {
                var comodidades = await _context.Comodidades.ToListAsync();
                return Ok(comodidades);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error al obtener comodidades", detail = ex.Message });
            }
        }
    }
}