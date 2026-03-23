using FlowTracker.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<ScheduleBlock> ScheduleBlocks => Set<ScheduleBlock>();
    public DbSet<DailyLog> DailyLogs => Set<DailyLog>();
    public DbSet<StreakRecord> StreakRecords => Set<StreakRecord>();
    public DbSet<Badge> Badges => Set<Badge>();
    public DbSet<ScheduleTemplate> ScheduleTemplates => Set<ScheduleTemplate>();
    public DbSet<DayTemplateAssignment> DayTemplateAssignments => Set<DayTemplateAssignment>();
    public DbSet<WeeklyTemplateSchedule> WeeklyTemplateSchedules => Set<WeeklyTemplateSchedule>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<ScheduleBlock>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Category).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Period).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Notes).HasMaxLength(500);
            entity.HasOne(e => e.Template)
                  .WithMany(t => t.Blocks)
                  .HasForeignKey(e => e.TemplateId)
                  .OnDelete(DeleteBehavior.Cascade)
                  .IsRequired(false);
        });

        modelBuilder.Entity<DailyLog>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.ScheduleBlock)
                  .WithMany(s => s.DailyLogs)
                  .HasForeignKey(e => e.ScheduleBlockId)
                  .OnDelete(DeleteBehavior.Cascade);
            entity.HasIndex(e => new { e.Date, e.ScheduleBlockId }).IsUnique();
        });

        modelBuilder.Entity<StreakRecord>(entity =>
        {
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<Badge>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
        });

        modelBuilder.Entity<ScheduleTemplate>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Description).HasMaxLength(200);
            entity.Property(e => e.ColorTheme).HasMaxLength(20);
        });

        modelBuilder.Entity<DayTemplateAssignment>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Date).IsUnique();
            entity.HasOne(e => e.Template)
                  .WithMany()
                  .HasForeignKey(e => e.TemplateId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<WeeklyTemplateSchedule>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.DayOfWeek).IsUnique();
            entity.HasOne(e => e.Template)
                  .WithMany()
                  .HasForeignKey(e => e.TemplateId)
                  .OnDelete(DeleteBehavior.SetNull)
                  .IsRequired(false);
        });
    }
}
