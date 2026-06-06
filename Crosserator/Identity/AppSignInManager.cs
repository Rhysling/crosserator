using Crosserator.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Crosserator.Identity
{
    public class AppSignInManager : SignInManager<AspNetUser>
    {
        public AppSignInManager(
            UserManager<AspNetUser> userManager,
            IHttpContextAccessor contextAccessor,
            IUserClaimsPrincipalFactory<AspNetUser> claimsFactory,
            IOptions<IdentityOptions> optionsAccessor,
            ILogger<SignInManager<AspNetUser>> logger,
            IAuthenticationSchemeProvider schemes,
            IUserConfirmation<AspNetUser> confirmation)
            : base(userManager, contextAccessor, claimsFactory, optionsAccessor, logger, schemes, confirmation)
        {
        }
    }
}
