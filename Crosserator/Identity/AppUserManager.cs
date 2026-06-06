using System;
using System.Collections.Generic;
using Crosserator.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Crosserator.Identity
{
    public class AppUserManager : UserManager<AspNetUser>
    {
        public AppUserManager(
            IUserStore<AspNetUser> store,
            IOptions<IdentityOptions> optionsAccessor,
            IPasswordHasher<AspNetUser> passwordHasher,
            IEnumerable<IUserValidator<AspNetUser>> userValidators,
            IEnumerable<IPasswordValidator<AspNetUser>> passwordValidators,
            ILookupNormalizer keyNormalizer,
            IdentityErrorDescriber errors,
            IServiceProvider services,
            ILogger<UserManager<AspNetUser>> logger)
            : base(store, optionsAccessor, passwordHasher, userValidators, passwordValidators,
                   keyNormalizer, errors, services, logger)
        {
        }
    }
}
