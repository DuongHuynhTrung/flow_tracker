using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class WeeklyScheduleRepository : Repository<WeeklyTemplateSchedule>, IWeeklyScheduleRepository
{
    public WeeklyScheduleRepository(AppDbContext context) : base(context) { }

    public async Task<List<WeeklyTemplateSchedule>> GetAllWithTemplatesAsync()
        => await _dbSet
            .Include(w => w.Template)
            .OrderBy(w => w.DayOfWeek)
            .ToListAsync();

    public async Task<WeeklyTemplateSchedule?> GetByDayOfWeekAsync(DayOfWeek dayOfWeek)
        => await _dbSet
            .Include(w => w.Template)
            .FirstOrDefaultAsync(w => w.DayOfWeek == dayOfWeek);
}
