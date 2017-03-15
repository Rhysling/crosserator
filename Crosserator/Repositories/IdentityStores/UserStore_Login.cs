using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using CloudantIdentity.Models;
using CloudantIdentity.Startup;

namespace CloudantIdentity.Stores
{
	public partial class UserStore : IUserLoginStore<User, string>
	{
		public async Task AddLoginAsync(User user, UserLoginInfo login)
		{
			if (user.Logins == null)
				user.Logins = new List<UserLoginInfo> { login };

			else if (!user.Logins.Any(a => a.LoginProvider == login.LoginProvider))
				user.Logins.Add(login);

			else
				user.Logins.Single(a => a.LoginProvider == login.LoginProvider).ProviderKey = login.ProviderKey;

			await App.Db.UpdateItemAsync(user).ConfigureAwait(false);
		}

		public async Task<User> FindAsync(UserLoginInfo login)
		{
			if (login == null)
				return null;

			var qp = new CloudantDb.Models.QueryParams
			{
				KeyAsArray = new string[] { login.LoginProvider, login.ProviderKey },
				Include_Docs = true
			};
			var users = await App.Db.GetViewItemsAsync<User>(designName, "users-by-login", qp).ConfigureAwait(false);
			return users.SingleOrDefault();
		}

		public Task<IList<UserLoginInfo>> GetLoginsAsync(User user)
		{
			return Task.FromResult(user.Logins);
		}

		public async Task RemoveLoginAsync(User user, UserLoginInfo login)
		{
			if (user.Logins == null || !user.Logins.Any())
				return;

			var ln = user.Logins.Where(a => a.LoginProvider != login.LoginProvider).ToList();
			user.Logins = ln;

			await App.Db.UpdateItemAsync(user).ConfigureAwait(false);
		}

	}
}
