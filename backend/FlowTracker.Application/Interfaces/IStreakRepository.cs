using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IStreakRepository : IRepository<StreakRecord>
{
    Task<StreakRecord?> GetCurrentStreakAsync();
}
