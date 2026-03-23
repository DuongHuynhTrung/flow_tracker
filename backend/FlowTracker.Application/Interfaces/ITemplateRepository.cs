using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface ITemplateRepository : IRepository<ScheduleTemplate>
{
    Task<List<ScheduleTemplate>> GetAllWithBlockCountAsync();
    Task<ScheduleTemplate?> GetByIdWithBlocksAsync(Guid id);
    Task<ScheduleTemplate?> GetDefaultTemplateAsync();
    Task<bool> NameExistsAsync(string name, Guid? excludeId = null);
}
