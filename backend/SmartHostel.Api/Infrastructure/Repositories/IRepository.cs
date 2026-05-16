using SmartHostel.Api.Common;

namespace SmartHostel.Api.Infrastructure.Repositories;

/// <summary>Base read repository contract.</summary>
public interface IReadRepository<T> where T : class
{
    Task<T?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<T>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<PagedResult<T>> GetPagedAsync(int page, int pageSize, CancellationToken cancellationToken = default);
}

/// <summary>Full CRUD repository contract.</summary>
public interface IRepository<T> : IReadRepository<T> where T : class
{
    Task<int> CreateAsync(T entity, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(T entity, CancellationToken cancellationToken = default);
    Task<bool> DeleteAsync(int id, CancellationToken cancellationToken = default);
}
