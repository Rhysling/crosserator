using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using CloudantIdentity.Models;

namespace CloudantIdentity.Stores
{
	public partial class UserStore : IUserLockoutStore<User, string>
	{
		// *** Plug to short circuit lockout ***

		public Task<DateTimeOffset> GetLockoutEndDateAsync(User user)
		{
			return Task.FromResult(new DateTimeOffset());
		}

		public Task SetLockoutEndDateAsync(User user, DateTimeOffset lockoutEnd)
		{
			return null;
		}

		public Task<int> IncrementAccessFailedCountAsync(User user)
		{
			return Task.FromResult(0);
		}

		public Task ResetAccessFailedCountAsync(User user)
		{
			return null;
		}

		public Task<int> GetAccessFailedCountAsync(User user)
		{
			return Task.FromResult(0);
		}

		public Task<bool> GetLockoutEnabledAsync(User user)
		{
			return Task.FromResult(false);
		}

		public Task SetLockoutEnabledAsync(User user, bool enabled)
		{
			return null;
		}
	}
}
