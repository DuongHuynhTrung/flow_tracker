using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IDayTemplateAssignmentRepository : IRepository<DayTemplateAssignment>
{
    Task<DayTemplateAssignment?> GetByDateAsync(DateOnly date);
}
