using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Crosserator.Identity;
using Crosserator.Models;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories;
using Newtonsoft.Json;

namespace Crosserator.Controllers
{
	[Authorize]
	public class AccountController : Controller
	{
		private readonly AppUserManager _userManager;
		private readonly AppSignInManager _signInManager;

		public AccountController(AppUserManager userManager, AppSignInManager signInManager)
		{
			_userManager = userManager;
			_signInManager = signInManager;
		}

		[AllowAnonymous]
		public IActionResult Login(string returnUrl)
		{
			ViewBag.ReturnUrl = returnUrl;
			return View();
		}

		[HttpPost]
		[AllowAnonymous]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> Login(LoginViewModel model, string returnUrl)
		{
			if (!ModelState.IsValid)
				return View(model);

			var result = await _signInManager.PasswordSignInAsync(model.Email, model.Password, model.RememberMe, lockoutOnFailure: false);
			if (result.Succeeded)
				return RedirectToLocal(returnUrl);
			if (result.IsLockedOut)
				return View("Lockout");

			ModelState.AddModelError("", "Invalid login attempt.");
			return View(model);
		}

		[AllowAnonymous]
		public IActionResult Register()
		{
			return View();
		}

		[HttpPost]
		[AllowAnonymous]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> Register(RegisterViewModel model)
		{
			if (ModelState.IsValid)
			{
				var user = new AspNetUser { UserName = model.Email, Email = model.Email };
				var result = await _userManager.CreateAsync(user, model.Password);

				if (result.Succeeded)
				{
					result = await _userManager.AddClaimAsync(user, new System.Security.Claims.Claim("DisplayName", model.DisplayName));

					if (result.Succeeded)
					{
						await _signInManager.SignInAsync(user, isPersistent: false);
						return RedirectToAction("Index", "Home");
					}
				}

				AddErrors(result);
			}

			return View(model);
		}

		public async Task<IActionResult> Manage()
		{
			var vm = new AccountManageViewModel();

			int uid = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));
			var user = await _userManager.FindByIdAsync(uid.ToString());
			string displayName = (await _userManager.GetClaimsAsync(user))
				.Where(c => c.Type == "DisplayName").Select(c => c.Value).SingleOrDefault();

			vm.InitJson = JsonConvert.SerializeObject(new { userId = uid, displayName = displayName, email = user.Email }, Formatting.None);

			using (var db = new SeedPlantStatDb())
				vm.SeedPlantStats = db.FindForUserId(uid);

			using (var db = new CrossStatDb())
				vm.CrossStats = db.FindForUserId(uid);

			return View(vm);
		}

		[AllowAnonymous]
		public IActionResult ForgotPassword()
		{
			return View();
		}

		[HttpPost]
		[AllowAnonymous]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> ForgotPassword(ForgotPasswordViewModel model)
		{
			if (ModelState.IsValid)
			{
				var user = await _userManager.FindByNameAsync(model.Email);
				if (user == null || !(await _userManager.IsEmailConfirmedAsync(user)))
					return View("ForgotPasswordConfirmation");
			}

			return View(model);
		}

		[AllowAnonymous]
		public IActionResult ForgotPasswordConfirmation()
		{
			return View();
		}

		[AllowAnonymous]
		public IActionResult ResetPassword(string code)
		{
			return code == null ? View("Error") : View();
		}

		[HttpPost]
		[AllowAnonymous]
		[ValidateAntiForgeryToken]
		public async Task<IActionResult> ResetPassword(ResetPasswordViewModel model)
		{
			if (!ModelState.IsValid)
				return View(model);

			var user = await _userManager.FindByNameAsync(model.Email);
			if (user == null)
				return RedirectToAction("ResetPasswordConfirmation", "Account");

			var result = await _userManager.ResetPasswordAsync(user, model.Code, model.Password);
			if (result.Succeeded)
				return RedirectToAction("ResetPasswordConfirmation", "Account");

			AddErrors(result);
			return View();
		}

		[AllowAnonymous]
		public IActionResult ResetPasswordConfirmation()
		{
			return View();
		}

		[AllowAnonymous]
		public async Task<IActionResult> ConfirmEmail(int? userId, string code)
		{
			if ((userId ?? 0) == 0 || code == null)
				return View("Error");

			var user = await _userManager.FindByIdAsync(userId.ToString());
			if (user == null)
				return View("Error");

			var result = await _userManager.ConfirmEmailAsync(user, code);
			return View(result.Succeeded ? "ConfirmEmail" : "Error");
		}

		public async Task<IActionResult> LogOff()
		{
			await _signInManager.SignOutAsync();
			return RedirectToAction("Login", "Account");
		}

		#region Helpers

		private void AddErrors(IdentityResult result)
		{
			foreach (var error in result.Errors)
				ModelState.AddModelError("", error.Description);
		}

		private IActionResult RedirectToLocal(string returnUrl)
		{
			if (Url.IsLocalUrl(returnUrl))
				return Redirect(returnUrl);
			return RedirectToAction("Index", "Home");
		}

		#endregion
	}
}
