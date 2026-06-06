using Microsoft.AspNetCore.Mvc;
using Crosserator.Models;

namespace Crosserator.Controllers.ajax
{
	public class PlantController : Controller
	{
		public IActionResult Edit(int? id)
		{
			var p = new Plant { PlantId = 22, PlantName = "Dummy" };
			return PartialView("~/Views/Plant/Edit.cshtml", p);
		}

		[HttpPost]
		public IActionResult Edit(int id, string collection)
		{
			try
			{
				return RedirectToAction("Index");
			}
			catch
			{
				return View();
			}
		}
	}
}
