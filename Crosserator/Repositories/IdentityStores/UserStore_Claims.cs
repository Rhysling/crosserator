using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading;
using System.Threading.Tasks;
using Crosserator.Models;
using Crosserator.Repositories.Core;
using Microsoft.AspNetCore.Identity;

namespace Crosserator.Repositories.IdentityStore
{
    public partial class UserStore : RepositoryBase, IUserClaimStore<AspNetUser>
    {
        public async Task AddClaimsAsync(AspNetUser user, IEnumerable<Claim> claims, CancellationToken ct)
        {
            var existing = await FetchClaimsList(user.Id).ConfigureAwait(false);
            foreach (var claim in claims)
            {
                var c = existing.FirstOrDefault(a => a.ClaimType == claim.Type);
                if (c != null)
                {
                    c.ClaimValue = claim.Value;
                    db.Save(c);
                }
                else
                {
                    db.Save(new AspNetUserClaim { UserId = user.Id, ClaimType = claim.Type, ClaimValue = claim.Value });
                }
            }
        }

        public async Task<IList<Claim>> GetClaimsAsync(AspNetUser user, CancellationToken ct)
        {
            var cl = await FetchClaimsList(user.Id).ConfigureAwait(false);
            return cl.Select(a => new Claim(a.ClaimType, a.ClaimValue)).ToList();
        }

        public async Task RemoveClaimsAsync(AspNetUser user, IEnumerable<Claim> claims, CancellationToken ct)
        {
            foreach (var claim in claims)
                await db.ExecuteAsync(
                    "DELETE FROM AspNetUserClaims WHERE (UserId = @0) AND (ClaimType = @1)",
                    user.Id, claim.Type).ConfigureAwait(false);
        }

        public async Task ReplaceClaimAsync(AspNetUser user, Claim claim, Claim newClaim, CancellationToken ct)
        {
            await RemoveClaimsAsync(user, new[] { claim }, ct).ConfigureAwait(false);
            await AddClaimsAsync(user, new[] { newClaim }, ct).ConfigureAwait(false);
        }

        public async Task<IList<AspNetUser>> GetUsersForClaimAsync(Claim claim, CancellationToken ct)
        {
            const string sql = @"SELECT u.* FROM AspNetUsers u
                INNER JOIN AspNetUserClaims c ON u.Id = c.UserId
                WHERE c.ClaimType = @0 AND c.ClaimValue = @1";
            return await db.FetchAsync<AspNetUser>(sql, claim.Type, claim.Value).ConfigureAwait(false);
        }

        private async Task<List<AspNetUserClaim>> FetchClaimsList(int userId) =>
            await db.FetchAsync<AspNetUserClaim>("WHERE (UserId = @0)", userId).ConfigureAwait(false);
    }
}
