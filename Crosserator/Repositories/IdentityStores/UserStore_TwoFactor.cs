using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using CloudantIdentity.Models;

namespace CloudantIdentity.Stores
{
	public partial class UserStore : IUserTwoFactorStore<User, string>
	{
		// *** Plug to short circuit ***
		public Task<bool> GetTwoFactorEnabledAsync(User user)
		{
			return Task.FromResult(false);
		}

		public Task SetTwoFactorEnabledAsync(User user, bool enabled)
		{
			return null;
		}
	}
}
