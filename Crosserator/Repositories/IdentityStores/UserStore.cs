using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using CloudantIdentity.Models;

namespace CloudantIdentity.Stores
{
	public class UserStore :
		IUserStore<User, string>,
		IUserRoleStore<User, string>,
		IUserLoginStore<User, string>,
		IUserEmailStore<User, string>
		//IUserPasswordStore<User, int>,
		//IUserTwoFactorStore<User, int>,
		//IUserClaimStore<User, int>
	{
#region " User "
		public Task CreateAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task DeleteAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task<User> FindByEmailAsync(string email)
		{
			throw new NotImplementedException();
		}

		public Task<User> FindByIdAsync(string userId)
		{
			throw new NotImplementedException();
		}

		public Task<User> FindByNameAsync(string userName)
		{
			throw new NotImplementedException();
		}

		public Task UpdateAsync(User user)
		{
			throw new NotImplementedException();
		}

#endregion


#region " Role "
		public Task AddToRoleAsync(User user, string roleName)
		{
			throw new NotImplementedException();
		}

		public Task<IList<string>> GetRolesAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task<bool> IsInRoleAsync(User user, string roleName)
		{
			throw new NotImplementedException();
		}

		public Task RemoveFromRoleAsync(User user, string roleName)
		{
			throw new NotImplementedException();
		}

#endregion


		#region " Login "
		public Task AddLoginAsync(User user, UserLoginInfo login)
		{
			throw new NotImplementedException();
		}

		public Task<User> FindAsync(UserLoginInfo login)
		{
			throw new NotImplementedException();
		}

		public Task<IList<UserLoginInfo>> GetLoginsAsync(User user)
		{
			throw new NotImplementedException();
		}

		public Task RemoveLoginAsync(User user, UserLoginInfo login)
		{
			throw new NotImplementedException();
		}

		#endregion


		#region " Email "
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

		#endregion


		public void Dispose()
		{
			throw new NotImplementedException();
		}

	}
}
