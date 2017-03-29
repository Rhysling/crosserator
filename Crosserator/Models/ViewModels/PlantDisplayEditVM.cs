using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models.ViewModels
{
	[TypeScriptModel]
	public class PlantDisplayEditVM
	{
		public string Mode { get; set; } // display - edit - cross - ""

		public PlantDetail Plant { get; set; }

		public List<NameValueItem> AllIdsNames { get; set; }
		public List<NameValueItem> GenusSL { get; set; }
		public List<NameValueItem> PlantFormSL { get; set; }
		public List<NameValueItem> PlantStatusSL { get; set; }

		//public CrossEditVM CrossEditVM { get; set; }
		//public List<SeedCrossSummary> CrossListForPollen { get; set; }

		public List<string> Errors { get; set; }
	}
}