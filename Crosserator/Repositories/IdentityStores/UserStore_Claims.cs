using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using Crosserator.Repositories.Core;
using Crosserator.Models;
using System.Security.Claims;

namespace Crosserator.Repositories.IdentityStore
{
	public partial class UserStore : RepositoryBase, IUserClaimStore<AspNetUser, int>
	{
		public async Task AddClaimAsync(AspNetUser user, Claim claim)
		{
			var cl = await FetchClaimsList(user.Id).ConfigureAwait(false);

			var c = cl.FirstOrDefault(a => a.ClaimType == claim.Type);

			if (c != null)
			{
				c.ClaimValue = claim.Value;
				db.Save(c);
				return;
			}

			db.Save(new AspNetUserClaim {
				UserId = user.Id,
				ClaimType = claim.Type,
				ClaimValue = claim.Value
			});
		}

		public async Task<IList<Claim>> GetClaimsAsync(AspNetUser user)
		{
			var cl = await FetchClaimsList(user.Id).ConfigureAwait(false);

			IList<Claim> c = cl.Select(a => new Claim( a.ClaimType, a.ClaimValue)).ToList();
			return c;
		}

		public async Task RemoveClaimAsync(AspNetUser user, Claim claim)
		{
			string sql = "DELETE FROM AspNetUserClaims WHERE (UserId = @0) AND (ClaimType = @1)";

			await db.ExecuteAsync(sql, user.Id, claim.Type).ConfigureAwait(false);
		}


		private async Task<List<AspNetUserClaim>> FetchClaimsList(int userId)
		{
			return await db.FetchAsync<AspNetUserClaim>("WHERE (UserId = @0)", userId).ConfigureAwait(false);
		}

	}
}
