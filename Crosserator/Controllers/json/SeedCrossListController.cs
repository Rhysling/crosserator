using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Crosserator.Models.Core;
using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[Route("json/SeedCrossList")]
	public class SeedCrossListController : Controller
	{
		private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

		[Route("GetList")]
		public JsonNetResult GetList(PlantListFilter filter)
		{
			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.FilteredList(filter, UserId));
		}

		[Route("GetListForPollenPlant")]
		public JsonNetResult GetListForPollenPlant(int pollenPlantId)
		{
			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.ForPollenPlant(pollenPlantId));
		}
	}
}
