using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Models;

namespace Crosserator.Controllers.ajax
{
	public class PlantController : Controller
	{
		// GET: Plant/Edit/5
		public ActionResult Edit(int? id)
		{
			var p = new Plant { PlantId = 22, PlantName = "Dummy" };

			return PartialView("~/Views/Plant/Edit.cshtml", p);
		}

		// POST: Plant/Edit/5
		[HttpPost]
		public ActionResult Edit(int id, FormCollection collection)
		{
				try
				{
						// TODO: Add update logic here

						return RedirectToAction("Index");
				}
				catch
				{
						return View();
				}
		}

	}
}
