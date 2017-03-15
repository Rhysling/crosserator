using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web.Http;
using Crosserator2.Models.Core;
using Crosserator2.Models.DTO;

namespace Crosserator2.Controllers.api
{
	public class SeedCrossListControllerOLD : ApiController
	{
		// GET: api/SeedCrossList
		public SeedCrossDTO Get([FromUri] PlantListFilter filter)
		{
			var db = new Repositories.SeedPollenSummaryDb();

			return db.FilteredList(filter);
		}

	}
}
