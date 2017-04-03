using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Models;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories;
using Crosserator.Services.MvcHelpers;
using Microsoft.AspNet.Identity;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[RoutePrefix("json/CrossEdit")]
	public class CrossEditController : Controller
	{
		// GET: json/CrossEdit/GetCross/?...
		[Route("GetCross")]
		public ActionResult GetCross(int crossId, int genusId, int seedPlantId)
		{
			var vm = new CrossEditVM();
			int userId = User.Identity.GetUserId<int>();

			using (var db = new PlantDb())
			{
				vm.CrossPlantSL = db.AllIdsNamesForGenus(genusId, userId);
				vm.CrossPlantSL.Insert(0, new Models.Core.NameValueItem { Name = "[choose]", Value = "0" });
				vm.SeedPlantName = db.GetName(seedPlantId);
			}

			if (crossId == 0)
			{
				int yr = DateTime.Now.Year;
				int cn;

				using (var db2 = new CrossDb())
					cn = db2.GetNextCrossNumForYear(yr, userId);

				vm.Cross = new Cross {
					SeedPlantId = seedPlantId,
					CrossNumberYear = yr,
					CrossNumber = cn
				};

			}
			else
			{
				using (var db2 = new CrossDb())
					vm.Cross = db2.FindBy(crossId);
			}

			vm.Cross.GenusId = genusId;
			return new JsonNetResult(vm);
		}

		// GET: json/CrossEdit/GetCrossBriefList/?crossYear=n
		[Route("GetCrossBriefList")]
		public ActionResult GetCrossBriefList(int crossYear)
		{
			var vm = new CrossBriefListVM { CrossNumberYear = crossYear };

			int userId = User.Identity.GetUserId<int>();
			using (var db = new SeedCrossBriefDb())
				vm.SeedCrossList = db.ForCrossYear(userId, crossYear);

			return new JsonNetResult(vm);
		}

		// GET: json/CrossEdit/GetNextCrossNumForYear/?crossYear=n
		[Route("GetNextCrossNumForYear")]
		public ActionResult GetNextCrossNumForYear(int crossYear)
		{
			int userId = User.Identity.GetUserId<int>();
			int cn;

			using (var db2 = new CrossDb())
				cn = db2.GetNextCrossNumForYear(crossYear, userId);

			return new JsonNetResult(cn);
		}


		// GET: json/CrossEdit/Save (new ==> id == 0)
		[HttpPost]
		[Route("Save")]
		public JsonNetResult Save(Cross cross)
		{
			//Test for supplemental errors.

			using (var db = new CrossDb())
			{
				int userId = User.Identity.GetUserId<int>();

				if (!db.IsUniqueCrossNumber(userId, cross.CrossId, cross.CrossNumberYear, cross.CrossNumber))
					ModelState.AddModelError("CrossNumber", "Duplicate Year-Cross Number combination.");


				if (ModelState.IsValid)
				{
					DateTime nw = DateTime.Now;

					if (cross.CrossId == 0)
						cross.CreateDate = nw;

					cross.ModifiedDate = nw;

					cross.CrossId = db.Save(cross);

					using (var db2 = new CrossSummaryDb())
						return new JsonNetResult(new { IsSuccess = true, CrossSummary = db2.FindById(cross.CrossId) });
				}
			}

			// Error

			var Errors = new List<string>();
			foreach (var ec in ModelState.Values)
				foreach (var e in ec.Errors)
					Errors.Add(e.ErrorMessage);

			return new JsonNetResult(new { IsSuccess = false, Errors = Errors });
		}


		// POST: json/CrossEdit/Delete (post crossId = 5)
		[HttpPost]
		[Route("Delete")]
		public ActionResult Delete(int crossId)
		{
			using (var db = new CrossDb())
				db.Delete(crossId);

			return new JsonNetResult(new { IsSuccess = true });
		}
	}
}
