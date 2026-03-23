using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IDailyLogRepository : IRepository<DailyLog>
{
    Task<IEnumerable<DailyLog>> GetByDateAsync(DateOnly date);
    Task<IEnumerable<DailyLog>> GetByDateRangeAsync(DateOnly startDate, DateOnly endDate);
    Task<DailyLog?> GetByIdWithBlockAsync(Guid id);
}
