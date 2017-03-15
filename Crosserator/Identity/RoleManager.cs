using Microsoft.AspNet.Identity;
using Crosserator.Models;

namespace Crosserator.Identity
{
	public class RoleManager : RoleManager<AspNetRole, int>
	{
		public RoleManager(IRoleStore<AspNetRole, int> store) : base(store)
		{
			this.RoleValidator = new RoleValidator<AspNetRole, int>(this);
		}
	}
}