using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Models.Core;
using Crosserator.Repositories;
using Crosserator.Services.MvcHelpers;
using Microsoft.AspNet.Identity;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[RoutePrefix("json/SeedCrossList")]
	public class SeedCrossListController : Controller
	{
		// GET: json/SeedCrossList/GetList - filter from uri
		[Route("GetList")]
		public JsonNetResult GetList(PlantListFilter filter)
		{
			int userId = User.Identity.GetUserId<int>();

			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.FilteredList(filter, userId));
		}

		// GET: json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=99
		[Route("GetListForPollenPlant")]
		public JsonNetResult GetListForPollenPlant(int pollenPlantId)
		{
			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.ForPollenPlant(pollenPlantId));
		}


	}
}
