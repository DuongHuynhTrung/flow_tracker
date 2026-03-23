using FlowTracker.Application.Interfaces;
using FlowTracker.Domain.Entities;
using FlowTracker.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace FlowTracker.Infrastructure.Repositories;

public class BadgeRepository : Repository<Badge>, IBadgeRepository
{
    public BadgeRepository(AppDbContext context) : base(context) { }

    public async Task<IEnumerable<Badge>> GetUnlockedBadgesAsync()
        => await _dbSet.Where(b => b.IsUnlocked).ToListAsync();

    public async Task<IEnumerable<Badge>> GetBadgesForStreakAsync(int streak)
        => await _dbSet.Where(b => !b.IsUnlocked && b.RequiredStreak <= streak).ToListAsync();
}
