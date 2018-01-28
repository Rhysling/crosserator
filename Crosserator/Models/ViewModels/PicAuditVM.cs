using Crosserator.Models.Core;
using Crosserator.Services.FiltersAttributes;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator.Models.ViewModels
{
	[TypeScriptModel]
	public class PicAuditVM
	{
		public List<PicAuditItem> Items { get; set; }

		public List<NameValueItem> GenusSL { get; set; }
		public List<NameValueItem> PlantSL { get; set; }
	}
}