using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TUcasita.Application.DTOs.Foto;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FotosController : ControllerBase
    {
        private readonly IFotoService _fotoService;
        private readonly IWebHostEnvironment _env; // para obtener la ruta wwwroot

        public FotosController(IFotoService fotoService, IWebHostEnvironment env)
        {
            _fotoService = fotoService;
            _env = env;
        }

        // 1. Endpoint existente (agregar foto por URL)
        [HttpPost]
        [Authorize]
        public async Task<IActionResult> Add([FromBody] FotoDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var foto = new Foto
            {
                Id_Propiedad = dto.Id_Propiedad,
                Url_Imagen = dto.Url_Imagen,
                Es_Portada = dto.Es_Portada
            };

            try
            {
                var result = await _fotoService.Add(foto, userId);
                return Ok(new { message = "Foto agregada correctamente", result.Id_Foto, result.Url_Imagen });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // 2. NUEVO ENDPOINT: Subir archivos (múltiples imágenes)
        [HttpPost("upload/{propiedadId}")]
        [Authorize]
        public async Task<IActionResult> Upload(int propiedadId, List<IFormFile> archivos)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            if (archivos == null || archivos.Count == 0)
                return BadRequest(new { message = "No se enviaron archivos" });

            // Obtener las fotos existentes para saber si es la primera
            var fotosExistentes = await _fotoService.GetByPropiedad(propiedadId);
            bool esPrimera = fotosExistentes == null || !fotosExistentes.Any();

            var urls = new List<string>();
            foreach (var archivo in archivos)
            {
                if (archivo.Length == 0) continue;

                var ext = Path.GetExtension(archivo.FileName).ToLower();
                if (ext != ".jpg" && ext != ".jpeg" && ext != ".png" && ext != ".webp")
                    return BadRequest(new { message = $"Formato no soportado: {archivo.FileName}" });

                var fileName = $"{Guid.NewGuid()}{ext}";
                var uploadsFolder = Path.Combine(_env.WebRootPath, "images");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var filePath = Path.Combine(uploadsFolder, fileName);
                using (var stream = new FileStream(filePath, FileMode.Create))
                    await archivo.CopyToAsync(stream);

                var url = $"{Request.Scheme}://{Request.Host}/images/{fileName}";
                urls.Add(url);

                var foto = new Foto
                {
                    Id_Propiedad = propiedadId,
                    Url_Imagen = url,
                    Es_Portada = esPrimera
                };
                await _fotoService.Add(foto, userId);
                esPrimera = false;
            }
            return Ok(new { message = "Fotos subidas correctamente", urls });
        }


        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            Console.WriteLine($"Delete foto {id} por usuario {userId}");
            var result = await _fotoService.Delete(id, userId);
            Console.WriteLine($"Resultado: {result}");
            if (!result) return NotFound(new { message = "Foto no encontrada o sin permiso" });

            return Ok(new { message = "Foto eliminada correctamente" });
        }
    }
}