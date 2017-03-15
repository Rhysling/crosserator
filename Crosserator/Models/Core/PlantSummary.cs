using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator2.Models.Core
{
	public class PlantSummary
	{
		public int PlantId { get; set; }
		public string PlantName { get; set; }
		public int GenusId { get; set; }
		public string Photo { get; set; }
		public string Origin { get; set; }
		public string Sepals { get; set; }
		public string Reverse { get; set; }
		public string Nectaries { get; set; }

		public int PlantStatusId { get; set; }
		public int CrossCount { get; set; }
		public int PollenCount { get; set; }
	}
}