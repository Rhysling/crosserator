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
	[Route("json/PlantDisplayEdit")]
	public class PlantDisplayEditController : Controller
	{
		private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier));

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
				vm.Plant = new PlantDetail { PlantStatusId = (int)PlantStatusEnum.Live, GenusId = (int)GeneraEnum.Hellebore };
			else
			{
				using (var db2 = new PlantDetailDb())
					vm.Plant = db2.FindBy(id);
			}

			return new JsonNetResult(vm);
		}

		[Route("GetIsUniqueName")]
		public JsonNetResult GetIsUniqueName(int plantid, string plantname)
		{
			using (var db = new PlantDb())
				return new JsonNetResult(db.IsUniquePlantName(plantid, UserId, plantname));
		}

		[HttpPost]
		[Route("Save")]
		public JsonNetResult Save(Plant plant)
		{
			if (ModelState.IsValid)
			{
				DateTime nw = DateTime.Now;

				if (plant.UserId == 0)
					plant.UserId = UserId;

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

		[HttpPost]
		[Route("Delete/{id}")]
		public IActionResult Delete(int id)
		{
			return RedirectToAction("Index");
		}
	}
}
