using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Crosserator.Models;
using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models.ViewModels
{
	[TypeScriptModel]
	public class SeedPollenListVM
	{
		public List<SeedPlantSummary> SeedSummaries { get; set; }
		public bool IsRowLimited { get; set; }
	}
}