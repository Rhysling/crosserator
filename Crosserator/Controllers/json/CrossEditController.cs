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
	public class CrossEditController : Controller
	{
		// GET: CrossEdit/GetCross/?...
		public ActionResult GetCross(int crossId, int genusId, int seedPlantId)
		{
			var vm = new CrossEditVM();

			using (var db = new PlantDb())
			{
				int userId = User.Identity.GetUserId<int>();
				vm.CrossPlantSL = db.AllIdsNamesForGenus(genusId, userId);
				vm.CrossPlantSL.Insert(0, new Models.Core.NameValueItem { Name = "[choose]", Value = "0" });
				vm.SeedPlantName = db.GetName(seedPlantId);
			}

			if (crossId == 0)
			{
				vm.Cross = new Cross {
					SeedPlantId = seedPlantId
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

		// GET: CrossEdit/GetCrossBriefList/?crossYear=n
		public ActionResult GetCrossBriefList(int crossYear)
		{
			var vm = new CrossBriefListVM { CrossNumberYear = crossYear };

			int userId = User.Identity.GetUserId<int>();
			using (var db = new SeedCrossBriefDb())
				vm.SeedCrossList = db.ForCrossYear(userId, crossYear);

			return new JsonNetResult(vm);
		}



		// GET: json/PlantDisplayEdit/Save (new ==> id == 0)
		[HttpPost]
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


		// POST: CrossEdit/Delete (post crossId = 5)
		[HttpPost]
		public ActionResult Delete(int crossId)
		{
			using (var db = new CrossDb())
				db.Delete(crossId);

			return new JsonNetResult(new { IsSuccess = true });
		}
	}
}
