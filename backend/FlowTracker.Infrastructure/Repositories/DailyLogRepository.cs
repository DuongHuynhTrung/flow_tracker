using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class DailyLogRepository : Repository<DailyLog>, IDailyLogRepository
{
    public DailyLogRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<DailyLog>> GetByDateAsync(DateOnly date)
        => await _dbSet
            .Include(l => l.ScheduleBlock)
            .Where(l => l.Date == date)
            .OrderBy(l => l.ScheduleBlock.StartTime)
            .ToListAsync();

    public async Task<IEnumerable<DailyLog>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate)
        => await _dbSet
            .Include(l => l.ScheduleBlock)
            .Where(l => l.Date >= startDate && l.Date <= endDate)
            .OrderBy(l => l.Date)
            .ThenBy(l => l.ScheduleBlock.StartTime)
            .ToListAsync();

    public async Task<DailyLog?> GetByIdWithBlockAsync(Guid id)
        => await _dbSet
            .Include(l => l.ScheduleBlock)
            .FirstOrDefaultAsync(l => l.Id == id);
}
