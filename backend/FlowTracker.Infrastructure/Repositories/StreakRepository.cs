using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class StreakRepository : Repository<StreakRecord>, IStreakRepository
{
    public StreakRepository(AppDbContext context) : base(context) { }

    public async Task<StreakRecord?> GetCurrentStreakAsync()
        => await _dbSet.FirstOrDefaultAsync();
}
