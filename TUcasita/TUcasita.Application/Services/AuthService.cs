using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;
using TUcasita.Domain.Enums;

namespace TUcasita.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly IAppDbContext _context;
        private readonly IConfiguration _config;

        public AuthService(IAppDbContext context, IConfiguration config)
        {
            _context = context;
            _config = config;
        }

        public async Task<Usuario?> Register(string email, string password, string nombre, string apellido, string telefono)
        {
            if (await _context.Usuarios.AnyAsync(u => u.Email == email))
                return null;

            // 1. Crear la entidad base del usuario activo
            var user = new Usuario
            {
                Email = email,
                Password_Hash = BCrypt.Net.BCrypt.HashPassword(password),
                Nombre = nombre,
                Apellido = apellido,
                Telefono = telefono,
                Fecha_Registro = DateTime.UtcNow,
                Estado = EstadoUsuario.Activo
            };

            _context.Usuarios.Add(user);
            await _context.SaveChangesAsync(); // Guardamos para que PostgreSQL genere el Id_Usuario

            // 2. 🚀 Asignar automáticamente los roles de Huésped (Id_Rol = 3) y Anfitrión (Id_Rol = 2)
            // (Nota: Ajusta los IDs si en tu BD el 2 es Huésped y el 3 es Anfitrión)
            var rolesPorDefecto = new List<UsuarioRol>
            {
                new UsuarioRol { Id_Usuario = user.Id_Usuario, Id_Rol = 3 }, // Rol Huésped
                new UsuarioRol { Id_Usuario = user.Id_Usuario, Id_Rol = 2 }  // Rol Anfitrión
            };

            _context.UsuarioRoles.AddRange(rolesPorDefecto);
            await _context.SaveChangesAsync();

            return user;
        }

        public async Task<string?> Login(string email, string password)
        {
            var user = await _context.Usuarios
                .Include(u => u.UsuarioRoles)
                    .ThenInclude(ur => ur.Rol)
                .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null || !BCrypt.Net.BCrypt.Verify(password, user.Password_Hash))
                return null;

            if (user.Estado == EstadoUsuario.Suspendido)
                throw new UnauthorizedAccessException("ACCOUNT_SUSPENDED");

            var roles = user.UsuarioRoles.Select(ur => ur.Rol.Nombre_Rol).ToList();

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id_Usuario.ToString()),
                new Claim(ClaimTypes.Email, user.Email)
            };

            foreach (var rol in roles)
                claims.Add(new Claim(ClaimTypes.Role, rol));

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(2),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public async Task<Usuario?> GetProfile(int userId)
        {
            return await _context.Usuarios
                .Include(u => u.UsuarioRoles)
                    .ThenInclude(ur => ur.Rol)
                .FirstOrDefaultAsync(u => u.Id_Usuario == userId);
        }

        // En TUcasita.Application.Services/AuthService.cs
        public async Task<bool> UpdateProfile(int userId, string nombre, string apellido, string telefono)
        {
            var user = await _context.Usuarios.FindAsync(userId);
            if (user == null) return false;

            user.Nombre = nombre;
            user.Apellido = apellido;
            user.Telefono = telefono;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}