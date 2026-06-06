using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Crosserator.Models.ViewModels;
using Crosserator.Services;
using Newtonsoft.Json;

namespace Crosserator.Controllers
{
	public class HomeController : Controller
	{
		[Authorize]
		public IActionResult Index()
		{
			var jsonSerializerSettings = new JsonSerializerSettings { ContractResolver = new Newtonsoft.Json.Serialization.CamelCasePropertyNamesContractResolver() };
			ViewBag.Json = JsonConvert.SerializeObject(new PlantListFilterVM(), AppSettings.IsProduction ? Formatting.None : Formatting.Indented, jsonSerializerSettings);
			return View();
		}
	}
}
