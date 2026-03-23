using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IBadgeRepository : IRepository<Badge>
{
    Task<IEnumerable<Badge>> GetUnlockedBadgesAsync();
    Task<IEnumerable<Badge>> GetBadgesForStreakAsync(int streak);
}
