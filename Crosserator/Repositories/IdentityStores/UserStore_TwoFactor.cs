using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using Crosserator.Repositories.Core;
using Crosserator.Models;

namespace Crosserator.Repositories.IdentityStore
{
	public partial class UserStore : RepositoryBase, IUserTwoFactorStore<AspNetUser, int>
	{
		// *** Plug to short circuit ***
		public async Task<bool> GetTwoFactorEnabledAsync(AspNetUser user)
		{
			return await Task.FromResult(false);
		}

		public async Task SetTwoFactorEnabledAsync(AspNetUser user, bool enabled)
		{
			await Task.FromResult(0);
		}
	}
}
