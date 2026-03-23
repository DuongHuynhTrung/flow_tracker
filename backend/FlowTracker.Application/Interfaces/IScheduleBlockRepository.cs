using FlowTracker.Domain.Entities;

namespace FlowTracker.Application.Interfaces;

public interface IScheduleBlockRepository : IRepository<ScheduleBlock>
{
    Task<IEnumerable<ScheduleBlock>> GetTemplateBlocksAsync();
}
