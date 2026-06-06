using System;
using System.Threading;
using System.Threading.Tasks;
using Crosserator.Models;
using Crosserator.Repositories.Core;
using Microsoft.AspNetCore.Identity;

namespace Crosserator.Repositories.IdentityStore
{
    public class RoleStore : RepositoryBase, IRoleStore<AspNetRole>
    {
        public Task<string> GetRoleIdAsync(AspNetRole role, CancellationToken ct) =>
            Task.FromResult(role.Id.ToString());

        public Task<string> GetRoleNameAsync(AspNetRole role, CancellationToken ct) =>
            Task.FromResult(role.Name);

        public Task SetRoleNameAsync(AspNetRole role, string roleName, CancellationToken ct)
        {
            role.Name = roleName;
            return Task.CompletedTask;
        }

        public Task<string> GetNormalizedRoleNameAsync(AspNetRole role, CancellationToken ct) =>
            Task.FromResult(role.Name?.ToUpperInvariant());

        public Task SetNormalizedRoleNameAsync(AspNetRole role, string normalizedName, CancellationToken ct) =>
            Task.CompletedTask;

        public async Task<IdentityResult> CreateAsync(AspNetRole role, CancellationToken ct)
        {
            db.Save<AspNetRole>(role);
            return await Task.FromResult(IdentityResult.Success);
        }

        public async Task<IdentityResult> UpdateAsync(AspNetRole role, CancellationToken ct)
        {
            await db.UpdateAsync(role).ConfigureAwait(false);
            return IdentityResult.Success;
        }

        public Task<IdentityResult> DeleteAsync(AspNetRole role, CancellationToken ct) =>
            throw new NotImplementedException();

        public async Task<AspNetRole> FindByIdAsync(string roleId, CancellationToken ct) =>
            await db.SingleOrDefaultByIdAsync<AspNetRole>(int.Parse(roleId)).ConfigureAwait(false);

        public async Task<AspNetRole> FindByNameAsync(string normalizedRoleName, CancellationToken ct) =>
            await Task.FromResult(db.SingleOrDefault<AspNetRole>("WHERE (Name = @0)", normalizedRoleName));
    }
}
