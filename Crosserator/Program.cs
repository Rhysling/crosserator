using System;
using Crosserator.Identity;
using Crosserator.Models;
using Crosserator.Repositories.IdentityStore;
using Crosserator.Services;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Serve static files (assets/, favicon.ico, etc.) from the project root.
builder.Environment.WebRootPath = builder.Environment.ContentRootPath;

builder.Services.AddControllersWithViews()
    .AddNewtonsoftJson(options =>
    {
        if (!AppSettings.IsProduction)
            options.SerializerSettings.Formatting = Formatting.Indented;
        options.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
    });

builder.Services
    .AddIdentity<AspNetUser, AspNetRole>(options =>
    {
        options.Password.RequiredLength = 4;
        options.Password.RequireNonAlphanumeric = false;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.User.RequireUniqueEmail = true;
        options.User.AllowedUserNameCharacters = "";   // allow all characters (email addresses etc.)
        options.Lockout.AllowedForNewUsers = false;
    })
    .AddUserStore<UserStore>()
    .AddRoleStore<RoleStore>()
    .AddSignInManager<AppSignInManager>()
    .AddDefaultTokenProviders();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.LoginPath = "/Account/Login";
    options.SlidingExpiration = true;
});

builder.Services.Configure<SecurityStampValidatorOptions>(options =>
    options.ValidationInterval = TimeSpan.FromMinutes(30));

// Also register concrete manager types so controllers can inject them by subclass.
builder.Services.AddScoped<AppUserManager>();
builder.Services.AddScoped<AppRoleManager>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
    app.UseExceptionHandler("/Home/Error");

app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .AllowAnonymous(); // TEMP: disable auth for dev/debug

app.Run();
