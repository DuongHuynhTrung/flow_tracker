using FlowTracker.Application.DTOs;
using FlowTracker.Application.Interfaces;

namespace FlowTracker.Application.Services;

public class BadgeService
{
    private readonly IBadgeRepository _badgeRepo;

    public BadgeService(IBadgeRepository badgeRepo)
    {
        _badgeRepo = badgeRepo;
    }

    public async Task<IEnumerable<BadgeDto>> GetAllBadgesAsync()
    {
        var badges = await _badgeRepo.GetAllAsync();
        return badges.OrderBy(b => b.RequiredStreak).Select(b => new BadgeDto
        {
            Id = b.Id,
            Name = b.Name,
            Description = b.Description,
            IconEmoji = b.IconEmoji,
            RequiredStreak = b.RequiredStreak,
            IsUnlocked = b.IsUnlocked,
            UnlockedAt = b.UnlockedAt
        });
    }
}
