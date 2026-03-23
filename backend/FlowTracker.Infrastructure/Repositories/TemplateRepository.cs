using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class TemplateRepository : Repository<ScheduleTemplate>, ITemplateRepository
{
    public TemplateRepository(AppDbContext context) : base(context) { }

    public async Task<List<ScheduleTemplate>> GetAllWithBlockCountAsync()
        => await _dbSet
            .Include(t => t.Blocks)
            .OrderBy(t => t.CreatedAt)
            .ToListAsync();

    public async Task<ScheduleTemplate?> GetByIdWithBlocksAsync(Guid id)
        => await _dbSet
            .Include(t => t.Blocks)
            .FirstOrDefaultAsync(t => t.Id == id);

    public async Task<ScheduleTemplate?> GetDefaultTemplateAsync()
        => await _dbSet.FirstOrDefaultAsync(t => t.IsDefault);

    public async Task<bool> NameExistsAsync(string name, Guid? excludeId = null)
    {
        var query = _dbSet.Where(t => t.Name.ToLower() == name.ToLower());
        if (excludeId.HasValue)
            query = query.Where(t => t.Id != excludeId.Value);
        return await query.AnyAsync();
    }
}
