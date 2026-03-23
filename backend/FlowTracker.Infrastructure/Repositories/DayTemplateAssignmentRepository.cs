using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class DayTemplateAssignmentRepository : Repository<DayTemplateAssignment>, IDayTemplateAssignmentRepository
{
    public DayTemplateAssignmentRepository(AppDbContext context) : base(context) { }

    public async Task<DayTemplateAssignment?> GetByDateAsync(DateOnly date)
        => await _dbSet
            .Include(d => d.Template)
            .FirstOrDefaultAsync(d => d.Date == date);
}
