using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FlowTracker.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddDynamicScheduleConfig : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "ScheduleBlocks",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "SortOrder",
                table: "ScheduleBlocks",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<Guid>(
                name: "TemplateId",
                table: "ScheduleBlocks",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "ScheduleTemplates",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Name = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    ColorTheme = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    IsDefault = table.Column<bool>(type: "boolean", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ScheduleTemplates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DayTemplateAssignments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Date = table.Column<DateOnly>(type: "date", nullable: false),
                    TemplateId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsManualOverride = table.Column<bool>(type: "boolean", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DayTemplateAssignments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DayTemplateAssignments_ScheduleTemplates_TemplateId",
                        column: x => x.TemplateId,
                        principalTable: "ScheduleTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "WeeklyTemplateSchedules",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    DayOfWeek = table.Column<int>(type: "integer", nullable: false),
                    TemplateId = table.Column<Guid>(type: "uuid", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WeeklyTemplateSchedules", x => x.Id);
                    table.ForeignKey(
                        name: "FK_WeeklyTemplateSchedules_ScheduleTemplates_TemplateId",
                        column: x => x.TemplateId,
                        principalTable: "ScheduleTemplates",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ScheduleBlocks_TemplateId",
                table: "ScheduleBlocks",
                column: "TemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_DayTemplateAssignments_Date",
                table: "DayTemplateAssignments",
                column: "Date",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_DayTemplateAssignments_TemplateId",
                table: "DayTemplateAssignments",
                column: "TemplateId");

            migrationBuilder.CreateIndex(
                name: "IX_WeeklyTemplateSchedules_DayOfWeek",
                table: "WeeklyTemplateSchedules",
                column: "DayOfWeek",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_WeeklyTemplateSchedules_TemplateId",
                table: "WeeklyTemplateSchedules",
                column: "TemplateId");

            migrationBuilder.AddForeignKey(
                name: "FK_ScheduleBlocks_ScheduleTemplates_TemplateId",
                table: "ScheduleBlocks",
                column: "TemplateId",
                principalTable: "ScheduleTemplates",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ScheduleBlocks_ScheduleTemplates_TemplateId",
                table: "ScheduleBlocks");

            migrationBuilder.DropTable(
                name: "DayTemplateAssignments");

            migrationBuilder.DropTable(
                name: "WeeklyTemplateSchedules");

            migrationBuilder.DropTable(
                name: "ScheduleTemplates");

            migrationBuilder.DropIndex(
                name: "IX_ScheduleBlocks_TemplateId",
                table: "ScheduleBlocks");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "ScheduleBlocks");

            migrationBuilder.DropColumn(
                name: "SortOrder",
                table: "ScheduleBlocks");

            migrationBuilder.DropColumn(
                name: "TemplateId",
                table: "ScheduleBlocks");
        }
    }
}
