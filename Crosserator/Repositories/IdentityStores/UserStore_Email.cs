using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using CloudantIdentity.Models;

namespace CloudantIdentity.Stores
{
	public partial class UserStore : IUserEmailStore<User, string>
	{
		public Task<string> GetEmailAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task<bool> GetEmailConfirmedAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task SetEmailAsync(User user, string email)
		{
			throw new NotImplementedException();
		}

		public Task SetEmailConfirmedAsync(User user, bool confirmed)
		{
			throw new NotImplementedException();
		}

	}
}
