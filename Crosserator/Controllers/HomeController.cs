using System.Web.Mvc;
using Crosserator.Models.ViewModels;
using Crosserator.Services;
using Newtonsoft.Json;

namespace Crosserator.Controllers
{
	public class HomeController : Controller
	{
		// GET: Home
		[Authorize]
		public ActionResult Index()
		{
			var jsonSerializerSettings = new JsonSerializerSettings { ContractResolver = new Newtonsoft.Json.Serialization.CamelCasePropertyNamesContractResolver() };
			ViewBag.Json = JsonConvert.SerializeObject(new PlantListFilterVM(), AppSettings.IsProduction ? Formatting.None : Formatting.Indented, jsonSerializerSettings);

			return View();
		}
	}
}