using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Crosserator.Identity;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories.IdentityStore;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;
using UtilitiesMaster.ExtMethods.ExtString;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	public class AccountJsonController : Controller
	{
		private readonly AppUserManager _userManager;

		public AccountJsonController(AppUserManager userManager)
		{
			_userManager = userManager;
		}

		// POST: json/AccountJson/ChangeDisplayName (vm)
		[HttpPost]
		public async Task<JsonNetResult> ChangeDisplayName(AccountChangeValueViewModel vm)
		{
			var result = new ResultVM();

			if (vm.UserId == 0)
				result.Errors.Add("User Id missing.");

			if (vm.NewValue.IsEmpty() || vm.NewValue.Length < 2)
				result.Errors.Add("Your name must have at least 2 characters.");

			if (result.IsSuccess)
			{
				var user = await _userManager.FindByIdAsync(vm.UserId.ToString());
				await _userManager.AddClaimAsync(user, new System.Security.Claims.Claim("DisplayName", vm.NewValue));
			}

			return new JsonNetResult(result);
		}

		// POST: json/AccountJson/ChangeEmail (vm)
		[HttpPost]
		public async Task<JsonNetResult> ChangeEmail(AccountChangeValueViewModel vm)
		{
			var result = new ResultVM();

			if (vm.UserId == 0)
				result.Errors.Add("User Id missing.");

			if (vm.NewValue.IsEmpty() || vm.NewValue.Length < 2)
				result.Errors.Add("Email is missing.");
			else if (!UtilitiesMaster.TextClean.ValidateText.ValidateEmail(vm.NewValue))
				result.Errors.Add("Not a valid email address.");

			if (result.IsSuccess)
			{
				var us = new UserStore();
				if (await us.IsUniqueEmailAsync(vm.UserId, vm.NewValue))
					await us.UpdateUserNameEmailAsync(vm.UserId, vm.NewValue);
				else
					result.Errors.Add("Email is already registered.");
				us.Dispose();
			}

			return new JsonNetResult(result);
		}

		// POST: json/AccountJson/ChangePassword (vm)
		[HttpPost]
		public async Task<JsonNetResult> ChangePassword(AccountChangeValueViewModel vm)
		{
			var result = new ResultVM();

			if (vm.UserId == 0)
				result.Errors.Add("User Id missing.");

			if (vm.NewValue.IsEmpty() || vm.NewValue.Length < 6)
				result.Errors.Add("Password must be at least 6 characters.");

			if (String.CompareOrdinal(vm.NewValue, vm.ConfirmNewValue) != 0)
				result.Errors.Add("Password confirmation doesn't match.");

			if (result.IsSuccess)
			{
				var user = await _userManager.FindByIdAsync(vm.UserId.ToString());
				var res = await _userManager.ChangePasswordAsync(user, vm.OldValue, vm.NewValue);

				if (!res.Succeeded)
					foreach (var er in res.Errors)
						result.Errors.Add(er.Description);
			}

			return new JsonNetResult(result);
		}
	}
}
