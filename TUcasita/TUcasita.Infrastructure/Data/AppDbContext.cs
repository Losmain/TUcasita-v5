using Microsoft.EntityFrameworkCore;
using TUcasita.Domain.Entities;
using TUcasita.Domain.Interfaces;

namespace TUcasita.Infrastructure.Data
{
    public class AppDbContext : DbContext, IAppDbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Rol> Roles { get; set; }
        public DbSet<UsuarioRol> UsuarioRoles { get; set; }
        public DbSet<Pais> Paises { get; set; }
        public DbSet<Ciudad> Ciudades { get; set; }
        public DbSet<Propiedad> Propiedades { get; set; }
        public DbSet<Comodidad> Comodidades { get; set; }
        public DbSet<PropiedadComodidad> PropiedadComodidades { get; set; }
        public DbSet<Foto> Fotos { get; set; }
        public DbSet<Reserva> Reservas { get; set; }
        public DbSet<EstadoReserva> EstadosReserva { get; set; }
        public DbSet<Resenha> Resenhas { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            modelBuilder.Entity<Usuario>()
                .Property(u => u.Estado)
                .HasConversion<string>();

            modelBuilder.Entity<Propiedad>()
                .Property(p => p.Estado)
                .HasConversion<string>();
            // ── Claves compuestas ──────────────────────────────────────────
            modelBuilder.Entity<UsuarioRol>()
                .HasKey(ur => new { ur.Id_Usuario, ur.Id_Rol });

            modelBuilder.Entity<PropiedadComodidad>()
                .HasKey(pc => new { pc.Id_Propiedad, pc.Id_Comodidad });

            // ── Relaciones UsuarioRol ──────────────────────────────────────
            modelBuilder.Entity<UsuarioRol>()
                .HasOne(ur => ur.Usuario)
                .WithMany(u => u.UsuarioRoles)
                .HasForeignKey(ur => ur.Id_Usuario);

            modelBuilder.Entity<UsuarioRol>()
                .HasOne(ur => ur.Rol)
                .WithMany(r => r.UsuarioRoles)
                .HasForeignKey(ur => ur.Id_Rol);

            // ── Relaciones PropiedadComodidad ──────────────────────────────
            modelBuilder.Entity<PropiedadComodidad>()
                .HasOne(pc => pc.Propiedad)
                .WithMany(p => p.PropiedadComodidades)
                .HasForeignKey(pc => pc.Id_Propiedad);

            modelBuilder.Entity<PropiedadComodidad>()
                .HasOne(pc => pc.Comodidad)
                .WithMany(c => c.PropiedadComodidades)
                .HasForeignKey(pc => pc.Id_Comodidad);

            // ── Relaciones Propiedad ───────────────────────────────────────
            modelBuilder.Entity<Propiedad>()
                .HasOne(p => p.Propietario)
                .WithMany(u => u.Propiedades)
                .HasForeignKey(p => p.Id_Propietario)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Propiedad>()
                .HasOne(p => p.Ciudad)
                .WithMany(c => c.Propiedades)
                .HasForeignKey(p => p.Id_Ciudad);

            // ── Relaciones Reserva ─────────────────────────────────────────
            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Huesped)
                .WithMany(u => u.Reservas)
                .HasForeignKey(r => r.Id_Huesped)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Propiedad)
                .WithMany(p => p.Reservas)
                .HasForeignKey(r => r.Id_Propiedad)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Estado)
                .WithMany(e => e.Reservas)
                .HasForeignKey(r => r.Id_Estado);

            // ── Relación uno-a-uno Reserva → Resenha ──────────────────────
            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Resenha)
                .WithOne(r => r.Reserva)
                .HasForeignKey<Resenha>(r => r.Id_Reserva);

            // ── Relaciones Ciudad → Pais ───────────────────────────────────
            modelBuilder.Entity<Ciudad>()
                .HasOne(c => c.Pais)
                .WithMany(p => p.Ciudades)
                .HasForeignKey(c => c.Id_Pais);

            // ── Relaciones Foto ────────────────────────────────────────────
            modelBuilder.Entity<Foto>()
                .HasOne(f => f.Propiedad)
                .WithMany(p => p.Fotos)
                .HasForeignKey(f => f.Id_Propiedad);

            // ── Índices únicos ─────────────────────────────────────────────
            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email).IsUnique();

            modelBuilder.Entity<Rol>()
                .HasIndex(r => r.Nombre_Rol).IsUnique();

            modelBuilder.Entity<Pais>()
                .HasIndex(p => p.Nombre_Pais).IsUnique();

            modelBuilder.Entity<Comodidad>()
                .HasIndex(c => c.Nombre_Comodidad).IsUnique();

            modelBuilder.Entity<EstadoReserva>()
                .HasIndex(e => e.Nombre_Estado).IsUnique();

            modelBuilder.Entity<Resenha>()
                .HasIndex(r => r.Id_Reserva).IsUnique();

            // ── Precisión decimales ────────────────────────────────────────
            modelBuilder.Entity<Propiedad>()
                .Property(p => p.Precio_Mensual)
                .HasPrecision(10, 2);

            modelBuilder.Entity<Reserva>()
                .Property(r => r.Precio_Total)
                .HasPrecision(10, 2);

            // ── Seed data ─────────────────────────────────────────────────
            modelBuilder.Entity<EstadoReserva>().HasData(
                new EstadoReserva { Id_Estado = 1, Nombre_Estado = "Pendiente" },
                new EstadoReserva { Id_Estado = 2, Nombre_Estado = "Confirmada" },
                new EstadoReserva { Id_Estado = 3, Nombre_Estado = "Cancelada" },
                new EstadoReserva { Id_Estado = 4, Nombre_Estado = "Completada" }
            );

            modelBuilder.Entity<Rol>().HasData(
                new Rol { Id_Rol = 1, Nombre_Rol = "admin" },
                new Rol { Id_Rol = 2, Nombre_Rol = "anfitrion" },
                new Rol { Id_Rol = 3, Nombre_Rol = "huesped" }
            );
        }
    }
}