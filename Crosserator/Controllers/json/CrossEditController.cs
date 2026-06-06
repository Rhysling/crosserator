using System;
using System.Collections.Generic;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Crosserator.Models;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[Route("json/CrossEdit")]
	public class CrossEditController : Controller
	{
		private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

		[Route("GetCross")]
		public IActionResult GetCross(int crossId, int genusId, int seedPlantId)
		{
			var vm = new CrossEditVM();
			int userId = UserId;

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

		[Route("GetCrossBriefList")]
		public IActionResult GetCrossBriefList(int crossYear)
		{
			var vm = new CrossBriefListVM { CrossNumberYear = crossYear };

			using (var db = new SeedCrossBriefDb())
				vm.SeedCrossList = db.ForCrossYear(UserId, crossYear);

			return new JsonNetResult(vm);
		}

		[Route("GetNextCrossNumForYear")]
		public IActionResult GetNextCrossNumForYear(int crossYear)
		{
			int cn;
			using (var db2 = new CrossDb())
				cn = db2.GetNextCrossNumForYear(crossYear, UserId);

			return new JsonNetResult(cn);
		}

		[HttpPost]
		[Route("Save")]
		public JsonNetResult Save(Cross cross)
		{
			using (var db = new CrossDb())
			{
				int userId = UserId;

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

			var Errors = new List<string>();
			foreach (var ec in ModelState.Values)
				foreach (var e in ec.Errors)
					Errors.Add(e.ErrorMessage);

			return new JsonNetResult(new { IsSuccess = false, Errors = Errors });
		}

		[HttpPost]
		[Route("Delete")]
		public IActionResult Delete(int crossId)
		{
			using (var db = new CrossDb())
				db.Delete(crossId);

			return new JsonNetResult(new { IsSuccess = true });
		}
	}
}
