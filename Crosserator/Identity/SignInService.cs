using System.Threading.Tasks;
using Microsoft.AspNet.Identity.Owin;
using Microsoft.Owin.Security;
using Crosserator.Models;

namespace Crosserator.Identity
{
	public class SignInService : SignInManager<AspNetUser, int>
	{
		public SignInService(AppUserManager userManager, IAuthenticationManager authenticationManager) : base(userManager, authenticationManager)
		{

		}

		public override Task SignInAsync(AspNetUser user, bool isPersistent, bool rememberBrowser)
		{
			return base.SignInAsync(user, isPersistent, rememberBrowser);
		}
	}

}