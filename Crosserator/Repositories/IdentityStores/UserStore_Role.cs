using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Crosserator.Models;
using Crosserator.Repositories.Core;
using Microsoft.AspNetCore.Identity;

namespace Crosserator.Repositories.IdentityStore
{
    public partial class UserStore : RepositoryBase, IUserRoleStore<AspNetUser>
    {
        public async Task AddToRoleAsync(AspNetUser user, string roleName, CancellationToken ct)
        {
            const string checkSql = @"SELECT r.Id FROM AspNetUserRoles u2r
                INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
                WHERE (u2r.UserId = @0) AND (r.Name = @1)";
            var roles = await db.FetchAsync<AspNetUserRole>(checkSql, [user.Id, roleName]).ConfigureAwait(false);
            if (roles.Any()) return;

            var r = db.SingleOrDefault<AspNetRole>("WHERE (Name = @0)", roleName);
            if (r == null)
            {
                r = new AspNetRole { Name = roleName };
                db.Save(r);
            }
            db.Save(new AspNetUserRole { UserId = user.Id, RoleId = r.Id });
        }

        public async Task<IList<string>> GetRolesAsync(AspNetUser user, CancellationToken ct)
        {
            const string sql = @"SELECT r.Name FROM AspNetUserRoles u2r
                INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
                WHERE (u2r.UserId = @0)";
            return await db.FetchAsync<string>(sql, [user.Id]).ConfigureAwait(false);
        }

        public async Task<bool> IsInRoleAsync(AspNetUser user, string roleName, CancellationToken ct)
        {
            var roles = await GetRolesAsync(user, ct).ConfigureAwait(false);
            return roles.Any(r => r.Equals(roleName, StringComparison.OrdinalIgnoreCase));
        }

        public async Task RemoveFromRoleAsync(AspNetUser user, string roleName, CancellationToken ct)
        {
            const string sql = @"DELETE FROM AspNetUserRoles FROM AspNetUserRoles u2r
                INNER JOIN AspNetRoles r ON (u2r.RoleId = r.Id)
                WHERE (u2r.UserId = @0) AND (r.Name = @1)";
            await db.ExecuteAsync(sql, [user.Id, roleName]).ConfigureAwait(false);
        }

        public async Task<IList<AspNetUser>> GetUsersInRoleAsync(string roleName, CancellationToken ct)
        {
            const string sql = @"SELECT u.* FROM AspNetUsers u
                INNER JOIN AspNetUserRoles ur ON u.Id = ur.UserId
                INNER JOIN AspNetRoles r ON ur.RoleId = r.Id
                WHERE r.Name = @0";
            return await db.FetchAsync<AspNetUser>(sql, [roleName]).ConfigureAwait(false);
        }
    }
}
