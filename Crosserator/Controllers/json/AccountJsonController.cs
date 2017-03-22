using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Models;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories;
using Crosserator.Services.MvcHelpers;
using UtilitiesMaster.ExtMethods.ExtString;
using Microsoft.AspNet.Identity;
using Crosserator.Identity;
using Microsoft.AspNet.Identity.Owin;
using System.Threading.Tasks;
using Crosserator.Repositories.IdentityStore;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	public class AccountJsonController : Controller
	{
		private AppSignInManager _signInManager;
		private AppUserManager _userManager;

		public AccountJsonController()
		{
		}

		public AccountJsonController(AppUserManager userManager, AppSignInManager signInManager)
		{
			UserManager = userManager;
			SignInManager = signInManager;
		}

		public AppSignInManager SignInManager
		{
			get
			{
				return _signInManager ?? System.Web.HttpContext.Current.GetOwinContext().Get<AppSignInManager>();
			}
			private set
			{
				_signInManager = value;
			}
		}

		public AppUserManager UserManager
		{
			get
			{
				return _userManager ?? HttpContext.GetOwinContext().GetUserManager<AppUserManager>();
			}
			private set
			{
				_userManager = value;
			}
		}


		// GET: AccountJson
		public ActionResult Index()
		{
				return View();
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

			//foreach (var ec in ModelState.Values)
			//	foreach (var e in ec.Errors)
			//		Errors.Add(e.ErrorMessage);

			if (result.IsSuccess)
				await UserManager.AddClaimAsync(vm.UserId, new System.Security.Claims.Claim("DisplayName", vm.NewValue));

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
			else
				if (!UtilitiesMaster.TextClean.ValidateText.ValidateEmail(vm.NewValue))
					result.Errors.Add("Not a valid email address.");

			if (result.IsSuccess)
			{
				// Test for unique email.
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
		public  JsonNetResult ChangePassword(AccountChangeValueViewModel vm)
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
				var res = UserManager.ChangePassword(vm.UserId, vm.OldValue, vm.NewValue);

				if (!res.Succeeded && (res.Errors != null))
					foreach (string er in res.Errors)
						result.Errors.Add(er);
			}

			return new JsonNetResult(result);
		}

	}
}