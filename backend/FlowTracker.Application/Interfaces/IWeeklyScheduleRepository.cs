using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IWeeklyScheduleRepository : IRepository<WeeklyTemplateSchedule>
{
    Task<List<WeeklyTemplateSchedule>> GetAllWithTemplatesAsync();
    Task<WeeklyTemplateSchedule?> GetByDayOfWeekAsync(DayOfWeek dayOfWeek);
}
