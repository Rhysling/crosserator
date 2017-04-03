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
	[RoutePrefix("json/PlantDisplayEdit")]
	public class PlantDisplayEditController : Controller
	{
		// GET: json/PlantDisplayEdit/GetItem/5
		[Route("GetItem/{id}")]
		public JsonNetResult GetItem(int id)
		{
			var vm = new PlantDisplayEditVM
			{
				GenusSL = ApLists.GetGeneraEnumList(null, null),
				PlantFormSL = ApLists.GetPlantFormEnumList(null, null),
				PlantStatusSL = ApLists.GetPlantStatusEnumList(null, null)
			};

			using (var db = new PlantDb())
				vm.AllIdsNames = db.AllIdsNames();

			if (id == 0)
			{
				vm.Plant = new PlantDetail { PlantStatusId = (int)PlantStatusEnum.Live, GenusId = (int)GeneraEnum.Hellebore };
				//vm.Mode = "edit";
			}
			else
			{
				using (var db2 = new PlantDetailDb())
					vm.Plant = db2.FindBy(id);
			}

			return new JsonNetResult(vm);
		}

		// GET: json/PlantDisplayEdit/GetIsUniqueName/?plantid=2&plantname=foo
		[Route("GetIsUniqueName")]
		public JsonNetResult GetIsUniqueName(int plantid, string plantname)
		{
			int userId = User.Identity.GetUserId<int>();

			using (var db = new PlantDb())
				return new JsonNetResult(db.IsUniquePlantName(plantid, userId, plantname));
		}



		// GET: json/PlantDisplayEdit/Save (new ==> id == 0)
		[HttpPost]
		[Route("Save")]
		public JsonNetResult Save(Plant plant)
		{
			if (ModelState.IsValid)
			{
				DateTime nw = DateTime.Now;

				if (plant.UserId == 0)
					plant.UserId = User.Identity.GetUserId<int>();

				if (plant.PlantId == 0)
					plant.CreateDate = nw;

				plant.ModifiedDate = nw;

				using (var db = new PlantDb())
					plant.PlantId = db.Save(plant);

				using (var db2 = new SeedPlantSummaryDb())
					return new JsonNetResult(new {
						IsSuccess = true,
						SeedPlantSummary = db2.FindById(plant.PlantId)
					});
			}

			var Errors = new List<string>();
			foreach (var ec in ModelState.Values)
				foreach (var e in ec.Errors)
					Errors.Add(e.ErrorMessage);

			return new JsonNetResult(new { IsSuccess = false, Errors = Errors });
		}



		// POST: PlantEdit/Delete/5
		[HttpPost]
		[Route("Delete/{id}")]
		public ActionResult Delete(int id, FormCollection collection)
		{
				try
				{
						// TODO: Add delete logic here

						return RedirectToAction("Index");
				}
				catch
				{
						return View();
				}
		}
	}
}
