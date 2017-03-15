using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Microsoft.AspNet.Identity;
using Crosserator.Models;

namespace Crosserator.Identity
{
	public class AppUserManager : UserManager<AspNetUser, int>
	{
		public AppUserManager(IUserStore<AspNetUser, int> store) : base(store)
		{
			this.UserLockoutEnabledByDefault = false;
			// this.DefaultAccountLockoutTimeSpan = TimeSpan.FromMinutes(10);
			// this.MaxFailedAccessAttemptsBeforeLockout = 10;

			this.UserValidator = new UserValidator<AspNetUser, int>(this)
			{
				AllowOnlyAlphanumericUserNames = false,
				RequireUniqueEmail = true
			};

			// Configure validation logic for passwords
			this.PasswordValidator = new PasswordValidator
			{
				RequiredLength = 4,
				RequireNonLetterOrDigit = false,
				RequireDigit = false,
				RequireLowercase = false,
				RequireUppercase = false,
			};

		}

		//public override async Task<IdentityResult> AddLoginAsync(string userId, UserLoginInfo login)
		//{
		//	throw new NotImplementedException();
		//}

	}
}