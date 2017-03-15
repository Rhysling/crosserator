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

	public class RoleStore : RepositoryBase, IRoleStore<AspNetRole, int>
	{

		public RoleStore()
		{

		}

		public async Task CreateAsync(AspNetRole role)
		{
			db.Save<AspNetRole>(role);
			await Task.FromResult(0);
		}

		public Task DeleteAsync(AspNetRole role)
		{
			throw new NotImplementedException();
		}

		public async Task<AspNetRole> FindByIdAsync(int roleId)
		{
			return await db.SingleOrDefaultByIdAsync<AspNetRole>(roleId).ConfigureAwait(false);
		}

		public async Task<AspNetRole> FindByNameAsync(string roleName)
		{
			return await Task.FromResult(db.SingleOrDefault<AspNetRole>("WHERE (Name = @0)", roleName));
		}

		public async Task UpdateAsync(AspNetRole role)
		{
			await db.UpdateAsync(role).ConfigureAwait(false);
		}

	}
}
