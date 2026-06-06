using Microsoft.AspNetCore.Mvc;
using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Route("json/AdminPicAudit")]
	public class AdminPicAuditController : Controller
	{
		[Route("GetViewModel")]
		public JsonNetResult GetViewModel(int forUserId)
		{
			var db = new PicAuditVmDb();
			var model = db.GetVm(forUserId);
			return new JsonNetResult(model);
		}
	}
}
