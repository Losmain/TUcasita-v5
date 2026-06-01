using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace TUcasita.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Comodidades",
                columns: table => new
                {
                    Id_Comodidad = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre_Comodidad = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Comodidades", x => x.Id_Comodidad);
                });

            migrationBuilder.CreateTable(
                name: "EstadosReserva",
                columns: table => new
                {
                    Id_Estado = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre_Estado = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EstadosReserva", x => x.Id_Estado);
                });

            migrationBuilder.CreateTable(
                name: "Paises",
                columns: table => new
                {
                    Id_Pais = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre_Pais = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Paises", x => x.Id_Pais);
                });

            migrationBuilder.CreateTable(
                name: "Roles",
                columns: table => new
                {
                    Id_Rol = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Nombre_Rol = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Roles", x => x.Id_Rol);
                });

            migrationBuilder.CreateTable(
                name: "Usuarios",
                columns: table => new
                {
                    Id_Usuario = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Email = table.Column<string>(type: "text", nullable: false),
                    Password_Hash = table.Column<string>(type: "text", nullable: false),
                    Nombre = table.Column<string>(type: "text", nullable: false),
                    Apellido = table.Column<string>(type: "text", nullable: false),
                    Telefono = table.Column<string>(type: "text", nullable: false),
                    Fecha_Registro = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Usuarios", x => x.Id_Usuario);
                });

            migrationBuilder.CreateTable(
                name: "Ciudades",
                columns: table => new
                {
                    Id_Ciudad = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Id_Pais = table.Column<int>(type: "integer", nullable: false),
                    Nombre_Ciudad = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Ciudades", x => x.Id_Ciudad);
                    table.ForeignKey(
                        name: "FK_Ciudades_Paises_Id_Pais",
                        column: x => x.Id_Pais,
                        principalTable: "Paises",
                        principalColumn: "Id_Pais",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UsuarioRoles",
                columns: table => new
                {
                    Id_Usuario = table.Column<int>(type: "integer", nullable: false),
                    Id_Rol = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UsuarioRoles", x => new { x.Id_Usuario, x.Id_Rol });
                    table.ForeignKey(
                        name: "FK_UsuarioRoles_Roles_Id_Rol",
                        column: x => x.Id_Rol,
                        principalTable: "Roles",
                        principalColumn: "Id_Rol",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UsuarioRoles_Usuarios_Id_Usuario",
                        column: x => x.Id_Usuario,
                        principalTable: "Usuarios",
                        principalColumn: "Id_Usuario",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Propiedades",
                columns: table => new
                {
                    Id_Propiedad = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Id_Propietario = table.Column<int>(type: "integer", nullable: false),
                    Id_Ciudad = table.Column<int>(type: "integer", nullable: false),
                    Titulo = table.Column<string>(type: "text", nullable: false),
                    Descripcion = table.Column<string>(type: "text", nullable: false),
                    Direccion = table.Column<string>(type: "text", nullable: false),
                    Precio_Mensual = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    Capacidad_Huespedes = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Propiedades", x => x.Id_Propiedad);
                    table.ForeignKey(
                        name: "FK_Propiedades_Ciudades_Id_Ciudad",
                        column: x => x.Id_Ciudad,
                        principalTable: "Ciudades",
                        principalColumn: "Id_Ciudad",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Propiedades_Usuarios_Id_Propietario",
                        column: x => x.Id_Propietario,
                        principalTable: "Usuarios",
                        principalColumn: "Id_Usuario",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Fotos",
                columns: table => new
                {
                    Id_Foto = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Id_Propiedad = table.Column<int>(type: "integer", nullable: false),
                    Url_Imagen = table.Column<string>(type: "text", nullable: false),
                    Es_Portada = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Fotos", x => x.Id_Foto);
                    table.ForeignKey(
                        name: "FK_Fotos_Propiedades_Id_Propiedad",
                        column: x => x.Id_Propiedad,
                        principalTable: "Propiedades",
                        principalColumn: "Id_Propiedad",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "PropiedadComodidades",
                columns: table => new
                {
                    Id_Propiedad = table.Column<int>(type: "integer", nullable: false),
                    Id_Comodidad = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PropiedadComodidades", x => new { x.Id_Propiedad, x.Id_Comodidad });
                    table.ForeignKey(
                        name: "FK_PropiedadComodidades_Comodidades_Id_Comodidad",
                        column: x => x.Id_Comodidad,
                        principalTable: "Comodidades",
                        principalColumn: "Id_Comodidad",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PropiedadComodidades_Propiedades_Id_Propiedad",
                        column: x => x.Id_Propiedad,
                        principalTable: "Propiedades",
                        principalColumn: "Id_Propiedad",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Reservas",
                columns: table => new
                {
                    Id_Reserva = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Id_Propiedad = table.Column<int>(type: "integer", nullable: false),
                    Id_Huesped = table.Column<int>(type: "integer", nullable: false),
                    Id_Estado = table.Column<int>(type: "integer", nullable: false),
                    Fecha_Checkin = table.Column<DateOnly>(type: "date", nullable: false),
                    Fecha_Checkout = table.Column<DateOnly>(type: "date", nullable: false),
                    Precio_Total = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                    Fecha_Creacion = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Reservas", x => x.Id_Reserva);
                    table.ForeignKey(
                        name: "FK_Reservas_EstadosReserva_Id_Estado",
                        column: x => x.Id_Estado,
                        principalTable: "EstadosReserva",
                        principalColumn: "Id_Estado",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Reservas_Propiedades_Id_Propiedad",
                        column: x => x.Id_Propiedad,
                        principalTable: "Propiedades",
                        principalColumn: "Id_Propiedad",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Reservas_Usuarios_Id_Huesped",
                        column: x => x.Id_Huesped,
                        principalTable: "Usuarios",
                        principalColumn: "Id_Usuario",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Resenhas",
                columns: table => new
                {
                    Id_Resenha = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Id_Reserva = table.Column<int>(type: "integer", nullable: false),
                    Calificacion = table.Column<int>(type: "integer", nullable: false),
                    Comentario = table.Column<string>(type: "text", nullable: false),
                    Fecha_Publicacion = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Resenhas", x => x.Id_Resenha);
                    table.ForeignKey(
                        name: "FK_Resenhas_Reservas_Id_Reserva",
                        column: x => x.Id_Reserva,
                        principalTable: "Reservas",
                        principalColumn: "Id_Reserva",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "EstadosReserva",
                columns: new[] { "Id_Estado", "Nombre_Estado" },
                values: new object[,]
                {
                    { 1, "Pendiente" },
                    { 2, "Confirmada" },
                    { 3, "Cancelada" },
                    { 4, "Completada" }
                });

            migrationBuilder.InsertData(
                table: "Roles",
                columns: new[] { "Id_Rol", "Nombre_Rol" },
                values: new object[,]
                {
                    { 1, "admin" },
                    { 2, "anfitrion" },
                    { 3, "huesped" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Ciudades_Id_Pais",
                table: "Ciudades",
                column: "Id_Pais");

            migrationBuilder.CreateIndex(
                name: "IX_Comodidades_Nombre_Comodidad",
                table: "Comodidades",
                column: "Nombre_Comodidad",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_EstadosReserva_Nombre_Estado",
                table: "EstadosReserva",
                column: "Nombre_Estado",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Fotos_Id_Propiedad",
                table: "Fotos",
                column: "Id_Propiedad");

            migrationBuilder.CreateIndex(
                name: "IX_Paises_Nombre_Pais",
                table: "Paises",
                column: "Nombre_Pais",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PropiedadComodidades_Id_Comodidad",
                table: "PropiedadComodidades",
                column: "Id_Comodidad");

            migrationBuilder.CreateIndex(
                name: "IX_Propiedades_Id_Ciudad",
                table: "Propiedades",
                column: "Id_Ciudad");

            migrationBuilder.CreateIndex(
                name: "IX_Propiedades_Id_Propietario",
                table: "Propiedades",
                column: "Id_Propietario");

            migrationBuilder.CreateIndex(
                name: "IX_Resenhas_Id_Reserva",
                table: "Resenhas",
                column: "Id_Reserva",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Reservas_Id_Estado",
                table: "Reservas",
                column: "Id_Estado");

            migrationBuilder.CreateIndex(
                name: "IX_Reservas_Id_Huesped",
                table: "Reservas",
                column: "Id_Huesped");

            migrationBuilder.CreateIndex(
                name: "IX_Reservas_Id_Propiedad",
                table: "Reservas",
                column: "Id_Propiedad");

            migrationBuilder.CreateIndex(
                name: "IX_Roles_Nombre_Rol",
                table: "Roles",
                column: "Nombre_Rol",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_UsuarioRoles_Id_Rol",
                table: "UsuarioRoles",
                column: "Id_Rol");

            migrationBuilder.CreateIndex(
                name: "IX_Usuarios_Email",
                table: "Usuarios",
                column: "Email",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Fotos");

            migrationBuilder.DropTable(
                name: "PropiedadComodidades");

            migrationBuilder.DropTable(
                name: "Resenhas");

            migrationBuilder.DropTable(
                name: "UsuarioRoles");

            migrationBuilder.DropTable(
                name: "Comodidades");

            migrationBuilder.DropTable(
                name: "Reservas");

            migrationBuilder.DropTable(
                name: "Roles");

            migrationBuilder.DropTable(
                name: "EstadosReserva");

            migrationBuilder.DropTable(
                name: "Propiedades");

            migrationBuilder.DropTable(
                name: "Ciudades");

            migrationBuilder.DropTable(
                name: "Usuarios");

            migrationBuilder.DropTable(
                name: "Paises");
        }
    }
}
