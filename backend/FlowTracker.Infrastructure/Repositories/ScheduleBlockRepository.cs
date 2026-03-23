using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class ScheduleBlockRepository : Repository<ScheduleBlock>, IScheduleBlockRepository
{
    public ScheduleBlockRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<ScheduleBlock>> GetTemplateBlocksAsync()
        => await _dbSet.Where(b => b.IsTemplate).OrderBy(b => b.StartTime).ToListAsync();
}
