using System;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Crosserator.Services.FiltersAttributes
{
	[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method)]
	public class AjaxOnlyAttribute : ActionFilterAttribute
	{
		public override void OnActionExecuting(ActionExecutingContext context)
		{
			if (context.HttpContext.Request.Headers["X-Requested-With"] != "XMLHttpRequest")
				throw new InvalidOperationException("This operation can only be accessed via Ajax requests");

			base.OnActionExecuting(context);
		}
	}
}
