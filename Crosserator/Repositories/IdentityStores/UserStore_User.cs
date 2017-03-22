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
	public partial class UserStore : RepositoryBase, IUserStore<AspNetUser, int>, IUserPasswordStore<AspNetUser, int>, IUserEmailStore<AspNetUser, int>, IUserLockoutStore<AspNetUser, int>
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


#region " Password Store "
		public async Task<string> GetPasswordHashAsync(AspNetUser user)
		{
			return await Task.FromResult<string>(user.PasswordHash);
		}

		public async Task<bool> HasPasswordAsync(AspNetUser user)
		{
			return await Task.FromResult<Boolean>(user.PasswordHash.IsNotEmpty());
		}

		public async Task SetPasswordHashAsync(AspNetUser user, string passwordHash)
		{
			user.PasswordHash = passwordHash;
			await Task.FromResult<Object>(null);
		}
#endregion

#region " Email Store "
		public async Task<string> GetEmailAsync(AspNetUser user)
		{
			return await Task.FromResult<string>(user.Email);
		}

		public async Task<bool> GetEmailConfirmedAsync(AspNetUser user)
		{
			return await Task.FromResult<bool>(user.EmailConfirmed);
		}

		public async Task SetEmailAsync(AspNetUser user, string email)
		{
			user.Email = email;
			await Task.FromResult(0);
		}

		public async Task SetEmailConfirmedAsync(AspNetUser user, bool confirmed)
		{
			user.EmailConfirmed = confirmed;
			await Task.FromResult(0);
		}


		public async Task UpdateUserNameEmailAsync(int userId, string email)
		{
			string sql = "UPDATE AspNetUsers SET Email = @1, UserName = @1 WHERE (Id = @0)";
			await db.ExecuteAsync(sql, userId, email);
		}

		public async Task<bool> IsUniqueUserNameEmailAsync(int userId, string email)
		{
			return (0 == await db.ExecuteScalarAsync<int>("SELECT COUNT(Id) FROM AspNetUsers WHERE (Id <> @0) AND (Email = @1)", userId, email));
		}

#endregion

#region " Lockout Store "
		public Task<DateTimeOffset> GetLockoutEndDateAsync(AspNetUser user)
		{
			throw new NotImplementedException();
		}

		public async Task SetLockoutEndDateAsync(AspNetUser user, DateTimeOffset lockoutEnd)
		{
			await Task.FromResult(0);
		}

		public async Task<int> IncrementAccessFailedCountAsync(AspNetUser user)
		{
			return await Task.FromResult(0);
		}

		public Task ResetAccessFailedCountAsync(AspNetUser user)
		{
			throw new NotImplementedException();
		}

		public async Task<int> GetAccessFailedCountAsync(AspNetUser user)
		{
			return await Task.FromResult(0);
		}

		public async Task<bool> GetLockoutEnabledAsync(AspNetUser user)
		{
			return await Task.FromResult(false);
		}

		public Task SetLockoutEnabledAsync(AspNetUser user, bool enabled)
		{
			throw new NotImplementedException();
		}
#endregion

	}
}
