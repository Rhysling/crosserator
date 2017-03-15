using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator2.Models.ViewModels
{
	public class HomeIndexVM
	{
		public PlantListFilterVM Filter { get; set; }
		public List<SeedPollenSummary> SeedPollenSummaryList { get; set; }
	}
}