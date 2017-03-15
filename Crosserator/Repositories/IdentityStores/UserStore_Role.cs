using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNet.Identity;
using Crosserator.Repositories.Core;
using Crosserator.Models;

namespace Crosserator.Repositories.IdentityStore
{
	public partial class UserStore : RepositoryBase, IUserRoleStore<AspNetUser, int>
	{
		public async Task AddToRoleAsync(AspNetUser user, string roleName)
		{
			string sql = @"
				SELECT r.Id FROM AspNetUserRoles u2r INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
				WHERE (u2r.UserId = @0) AND (r.Name = @1)";
			var roles = await db.FetchAsync<AspNetUserRole>(sql, user.Id, roleName).ConfigureAwait(false);

			if (roles.Any())
				return;

			var r = db.SingleOrDefault<AspNetRole>("WHERE (Name = @0)", roleName);

			if (r == null)
			{
				r = new AspNetRole { Name = roleName };
				db.Save(r);
			}

			db.Save(new AspNetUserRole { UserId = user.Id, RoleId = r.Id });
		}

		public async Task<IList<string>> GetRolesAsync(AspNetUser user)
		{
			string sql = @"
				SELECT r.Name FROM AspNetUserRoles u2r INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
				WHERE (u2r.UserId = @0)";
			return await db.FetchAsync<string>(sql, user.Id).ConfigureAwait(false);
		}

		public async Task<bool> IsInRoleAsync(AspNetUser user, string roleName)
		{
			var roleNames = await GetRolesAsync(user).ConfigureAwait(false);
			return roleNames.Any(a => a == roleName);
		}

		public async Task RemoveFromRoleAsync(AspNetUser user, string roleName)
		{
			string sql = @"
				DELETE FROM AspNetUserRoles FROM AspNetUserRoles u2r INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
				WHERE (u2r.UserId = @0) AND (r.Name = @1)";

			await db.ExecuteAsync(sql, user.Id, roleName).ConfigureAwait(false);
		}

	}
}
