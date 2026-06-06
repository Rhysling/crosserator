using System.Threading;
using System.Threading.Tasks;
using Crosserator.Models;
using Crosserator.Repositories.Core;
using Microsoft.AspNetCore.Identity;

namespace Crosserator.Repositories.IdentityStore
{
    // Two-factor auth is not used — short-circuit implementation.
    public partial class UserStore : RepositoryBase, IUserTwoFactorStore<AspNetUser>
    {
        public Task<bool> GetTwoFactorEnabledAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(false);

        public Task SetTwoFactorEnabledAsync(AspNetUser user, bool enabled, CancellationToken ct) =>
            Task.CompletedTask;
    }
}
