using Microsoft.AspNet.Identity;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;

namespace Crosserator.Controllers
{
	//[Authorize(Roles = "Admin")]
	public class AdminController : Controller
	{
		// GET: PicAudit
		public ActionResult PicAudit()
		{
			return View();
		}
	}
}