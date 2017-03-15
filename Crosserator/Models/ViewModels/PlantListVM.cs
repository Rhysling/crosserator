using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator2.Models.ViewModels
{
	public class PlantListVM
	{
		public PlantListVM()
		{
			this.Filter = new PlantListFilterVM();
		}

		public PlantListFilterVM Filter { get; set; }
		public List<Crosserator2.Models.SeedPollenSummary> ListSummary { get; set; }
	}
}