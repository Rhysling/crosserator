using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Models.Core;
using Crosserator.Repositories;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	public class SeedCrossListController : Controller
	{
		// GET: json/SeedCrossList/GetList - filter from uri
		public JsonNetResult GetList(PlantListFilter filter)
		{
			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.FilteredList(filter));
		}

		// GET: json/SeedCrossList/GetListForPollenPlant/?pollenPlantId=99
		public JsonNetResult GetListForPollenPlant(int pollenPlantId)
		{
			using (var db = new SeedCrossSummaryDb())
				return new JsonNetResult(db.ForPollenPlant(pollenPlantId));
		}


	}
}
