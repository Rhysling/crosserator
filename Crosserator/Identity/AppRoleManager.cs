using Microsoft.AspNet.Identity;
using Crosserator.Models;

namespace Crosserator.Identity
{
	public class AppRoleManager : RoleManager<AspNetRole, int>
	{
		public AppRoleManager(IRoleStore<AspNetRole, int> store) : base(store)
		{
			this.RoleValidator = new RoleValidator<AspNetRole, int>(this);
		}
	}
}