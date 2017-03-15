using Microsoft.Owin;
using Owin;

[assembly: OwinStartupAttribute(typeof(Crosserator.Startup))]
namespace Crosserator
{
    public partial class Startup
    {
        public void Configuration(IAppBuilder app)
        {
            ConfigureAuth(app);
        }
    }
}
