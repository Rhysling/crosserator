using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;
using System.Web.Mvc;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	//[Authorize]
	[RoutePrefix("json/AdminPicAudit")]
	public class AdminPicAuditController : Controller
	{
		// GET: json/AdminPicAudit/
		[Route("GetViewModel")]
		public JsonNetResult GetViewModel(int forUserId)
		{
			var db = new PicAuditVmDb();
			var model = db.GetVm(forUserId);

			return new JsonNetResult(model);
		}
	}
}