using System;
using System.Threading;
using System.Threading.Tasks;
using Crosserator.Models;
using Crosserator.Repositories.Core;
using Microsoft.AspNetCore.Identity;
using UtilitiesMaster.ExtMethods.ExtString;

namespace Crosserator.Repositories.IdentityStore
{
    public partial class UserStore : RepositoryBase,
        IUserStore<AspNetUser>,
        IUserPasswordStore<AspNetUser>,
        IUserEmailStore<AspNetUser>,
        IUserLockoutStore<AspNetUser>,
        IUserSecurityStampStore<AspNetUser>
    {
        #region IUserStore
        public Task<string> GetUserIdAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.Id.ToString());

        public Task<string> GetUserNameAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.UserName);

        public Task SetUserNameAsync(AspNetUser user, string userName, CancellationToken ct)
        {
            user.UserName = userName;
            return Task.CompletedTask;
        }

        public Task<string> GetNormalizedUserNameAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.UserName?.ToUpperInvariant());

        // SQL Server is case-insensitive; no separate NormalizedUserName column needed.
        public Task SetNormalizedUserNameAsync(AspNetUser user, string normalizedName, CancellationToken ct) =>
            Task.CompletedTask;

        public async Task<IdentityResult> CreateAsync(AspNetUser user, CancellationToken ct)
        {
            db.Save<AspNetUser>(user);
            return await Task.FromResult(IdentityResult.Success);
        }

        public async Task<IdentityResult> UpdateAsync(AspNetUser user, CancellationToken ct)
        {
            await db.UpdateAsync(user).ConfigureAwait(false);
            return IdentityResult.Success;
        }

        public Task<IdentityResult> DeleteAsync(AspNetUser user, CancellationToken ct) =>
            throw new NotImplementedException();

        public async Task<AspNetUser> FindByIdAsync(string userId, CancellationToken ct) =>
            await db.SingleOrDefaultByIdAsync<AspNetUser>(int.Parse(userId)).ConfigureAwait(false);

        public async Task<AspNetUser> FindByNameAsync(string normalizedUserName, CancellationToken ct) =>
            await Task.FromResult(db.SingleOrDefault<AspNetUser>("WHERE (UserName = @0)", normalizedUserName));
        #endregion

        #region Custom helpers (called by controllers)
        public async Task<bool> IsUniqueUserNameAsync(int id, string userName)
        {
            if (userName.IsEmpty()) return false;
            var user = db.SingleOrDefault<AspNetUser>("WHERE (UserName = @0)", userName);
            if (user == null) return true;
            await Task.CompletedTask;
            return user.Id == id;
        }

        public async Task<bool> IsUniqueEmailAsync(int id, string email)
        {
            if (email.IsEmpty()) return false;
            var user = db.SingleOrDefault<AspNetUser>("WHERE (Email = @0)", email);
            if (user == null) return true;
            await Task.CompletedTask;
            return user.Id == id;
        }
        #endregion

        #region IUserPasswordStore
        public Task<string> GetPasswordHashAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.PasswordHash);

        public Task<bool> HasPasswordAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.PasswordHash.IsNotEmpty());

        public Task SetPasswordHashAsync(AspNetUser user, string passwordHash, CancellationToken ct)
        {
            user.PasswordHash = passwordHash;
            return Task.CompletedTask;
        }
        #endregion

        #region IUserEmailStore
        public Task<string> GetEmailAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.Email);

        public Task<bool> GetEmailConfirmedAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.EmailConfirmed);

        public Task SetEmailAsync(AspNetUser user, string email, CancellationToken ct)
        {
            user.Email = email;
            return Task.CompletedTask;
        }

        public Task SetEmailConfirmedAsync(AspNetUser user, bool confirmed, CancellationToken ct)
        {
            user.EmailConfirmed = confirmed;
            return Task.CompletedTask;
        }

        public async Task<AspNetUser> FindByEmailAsync(string normalizedEmail, CancellationToken ct) =>
            await Task.FromResult(db.SingleOrDefault<AspNetUser>("WHERE (Email = @0)", normalizedEmail));

        public Task<string> GetNormalizedEmailAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.Email?.ToUpperInvariant());

        public Task SetNormalizedEmailAsync(AspNetUser user, string normalizedEmail, CancellationToken ct) =>
            Task.CompletedTask;

        public async Task UpdateUserNameEmailAsync(int userId, string email)
        {
            await db.ExecuteAsync("UPDATE AspNetUsers SET Email = @1, UserName = @1 WHERE (Id = @0)", [userId, email]);
        }

        public async Task<bool> IsUniqueUserNameEmailAsync(int userId, string email) =>
            0 == await db.ExecuteScalarAsync<int>(
                "SELECT COUNT(Id) FROM AspNetUsers WHERE (Id <> @0) AND (Email = @1)", [userId, email]);
        #endregion

        #region IUserLockoutStore (lockout disabled — short-circuit)
        public Task<DateTimeOffset?> GetLockoutEndDateAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult<DateTimeOffset?>(null);

        public Task SetLockoutEndDateAsync(AspNetUser user, DateTimeOffset? lockoutEnd, CancellationToken ct) =>
            Task.CompletedTask;

        public Task<int> IncrementAccessFailedCountAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(0);

        public Task ResetAccessFailedCountAsync(AspNetUser user, CancellationToken ct) =>
            Task.CompletedTask;

        public Task<int> GetAccessFailedCountAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(0);

        public Task<bool> GetLockoutEnabledAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(false);

        public Task SetLockoutEnabledAsync(AspNetUser user, bool enabled, CancellationToken ct) =>
            Task.CompletedTask;
        #endregion

        #region IUserSecurityStampStore
        public Task SetSecurityStampAsync(AspNetUser user, string stamp, CancellationToken ct)
        {
            user.SecurityStamp = stamp;
            return Task.CompletedTask;
        }

        public Task<string> GetSecurityStampAsync(AspNetUser user, CancellationToken ct) =>
            Task.FromResult(user.SecurityStamp);
        #endregion
    }
}
