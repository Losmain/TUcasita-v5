using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TUcasita.Application.DTOs.Auth;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // 🚀 REGISTRO: Ahora asigna automáticamente Huesped y Anfitrion en la capa de Servicio
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            var user = await _authService.Register(
                dto.Email, dto.Password, dto.Nombre, dto.Apellido, dto.Telefono);

            if (user == null)
                return BadRequest(new { message = "El email ya está registrado" });

            return Ok(new { message = "Usuario registrado correctamente con accesos de Huésped y Anfitrión" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var token = await _authService.Login(dto.Email, dto.Password);

                if (token == null)
                    return Unauthorized(new { message = "Credenciales inválidas" });

                return Ok(new { token });
            }
            catch (UnauthorizedAccessException ex) when (ex.Message == "ACCOUNT_SUSPENDED")
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = "Tu cuenta ha sido suspendida por la administración." });
            }
        }

        [HttpGet("profile")]
        [Authorize]
        public async Task<IActionResult> Profile()
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var user = await _authService.GetProfile(userId);

            if (user == null)
                return NotFound(new { message = "Usuario no encontrado" });

            return Ok(new ProfileDto
            {
                Id_Usuario = user.Id_Usuario,
                Email = user.Email,
                Nombre = user.Nombre,
                Apellido = user.Apellido,
                Telefono = user.Telefono,
                Fecha_Registro = user.Fecha_Registro,
                // Mapea la lista de nombres de roles para que el frontend decida las vistas mediante .includes()
                Roles = user.UsuarioRoles.Select(ur => ur.Rol.Nombre_Rol).ToList()
            });
        }
        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
            var updated = await _authService.UpdateProfile(userId, dto.Nombre, dto.Apellido, dto.Telefono);

            if (!updated)
                return NotFound(new { message = "Usuario no encontrado" });

            // Obtener el perfil actualizado para devolverlo
            var updatedUser = await _authService.GetProfile(userId);
            if (updatedUser == null)
                return NotFound(new { message = "Usuario no encontrado después de actualizar" });

            return Ok(new ProfileDto
            {
                Id_Usuario = updatedUser.Id_Usuario,
                Email = updatedUser.Email,
                Nombre = updatedUser.Nombre,
                Apellido = updatedUser.Apellido,
                Telefono = updatedUser.Telefono,
                Fecha_Registro = updatedUser.Fecha_Registro,
                Roles = updatedUser.UsuarioRoles.Select(ur => ur.Rol.Nombre_Rol).ToList()
            });
        }
    }
}