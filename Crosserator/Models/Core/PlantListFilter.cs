using System;
using System.Collections.Generic;
using System.Linq;
using Crosserator.Models;
using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models.Core
{
	[TypeScriptModel()]
	public class PlantListFilter
	{
		public PlantListFilter()
		{
			GenusId = 1; // Hellebore
			PlantNameLike = "";
			Status = 0; // All
			IncludeFailed = true;
		}

		public int GenusId { get; set; }
		public string PlantNameLike { get; set; }
		public int Status { get; set; }
		public bool IncludeFailed { get; set; }
	}
}