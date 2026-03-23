using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class ScheduleBlockRepository : Repository<ScheduleBlock>, IScheduleBlockRepository
{
    public ScheduleBlockRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<ScheduleBlock>> GetTemplateBlocksAsync()
        => await _dbSet.Where(b => b.IsTemplate && b.TemplateId == null).OrderBy(b => b.StartTime).ToListAsync();

    public async Task<IEnumerable<ScheduleBlock>> GetByTemplateAsync(Guid templateId)
        => await _dbSet.Where(b => b.TemplateId == templateId).OrderBy(b => b.SortOrder).ThenBy(b => b.StartTime).ToListAsync();
}
