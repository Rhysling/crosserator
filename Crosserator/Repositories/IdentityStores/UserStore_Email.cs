using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using Crosserator.Repositories.Core;
using Crosserator.Models;
using UtilitiesMaster.ExtMethods.ExtString;

namespace CloudantIdentity.Stores
{
	public partial class UserStore : RepositoryBase, IUserEmailStore<AspNetUser, int>
	{
		public Task<string> GetEmailAsync(AspNetUser user)
		{
			throw new NotImplementedException();
		}

		public Task<bool> GetEmailConfirmedAsync(AspNetUser user)
		{
			throw new NotImplementedException();
		}

		public Task SetEmailAsync(AspNetUser user, string email)
		{
			throw new NotImplementedException();
		}

		public Task SetEmailConfirmedAsync(AspNetUser user, bool confirmed)
		{
			throw new NotImplementedException();
		}

	}
}
