using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using Crosserator.Repositories.Core;
using Crosserator.Models;
using UtilitiesMaster.ExtMethods.ExtString;

namespace Crosserator.Repositories.IdentityStore
{
	public partial class UserStore : RepositoryBase, IUserStore<AspNetUser, int>
	{

		public async Task CreateAsync(AspNetUser user)
		{
			db.Save<AspNetUser>(user);
			await Task.FromResult(0);
		}

		public Task DeleteAsync(AspNetUser user)
		{
			throw new NotImplementedException();
		}

		public async Task<AspNetUser> FindByEmailAsync(string email)
		{
			return await Task.FromResult(db.SingleOrDefault<AspNetUser>("WHERE (Email = @0)", email));
		}

		public async Task<AspNetUser> FindByIdAsync(int userId)
		{
			return await db.SingleOrDefaultByIdAsync<AspNetUser>(userId).ConfigureAwait(false);
		}

		public async Task<AspNetUser> FindByNameAsync(string userName)
		{
			return await Task.FromResult(db.SingleOrDefault<AspNetUser>("WHERE (UserName = @0)", userName));
		}

		public async Task<bool> IsUniqueUserNameAsync(int id, string userName)
		{
			if (userName.IsEmpty())
				return false;

			var user = db.SingleOrDefault<AspNetUser>("WHERE (UserName = @0)", userName);

			if (user == null)
				return true;

			await Task.FromResult(0);
			return (user.Id == id);
		}

		public async Task<bool> IsUniqueEmailAsync(int id, string email)
		{
			if (email.IsEmpty())
				return false;

			var user = db.SingleOrDefault<AspNetUser>("WHERE (Email = @0)", email);

			if (user == null)
				return true;

			await Task.FromResult(0);
			return (user.Id == id);
		}


		public async Task UpdateAsync(AspNetUser user)
		{
			await db.UpdateAsync(user).ConfigureAwait(false);
		}

	}
}
