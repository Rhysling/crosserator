using System.Collections.Generic;
using Crosserator.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;

namespace Crosserator.Identity
{
    public class AppRoleManager : RoleManager<AspNetRole>
    {
        public AppRoleManager(
            IRoleStore<AspNetRole> store,
            IEnumerable<IRoleValidator<AspNetRole>> roleValidators,
            ILookupNormalizer keyNormalizer,
            IdentityErrorDescriber errors,
            ILogger<RoleManager<AspNetRole>> logger)
            : base(store, roleValidators, keyNormalizer, errors, logger)
        {
        }
    }
}
