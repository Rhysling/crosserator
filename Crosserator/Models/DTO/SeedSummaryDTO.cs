using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using Crosserator2.Models;
using Crosserator2.Services.FiltersAttributes;

namespace Crosserator2.Models.DTO
{
	[TypeScriptModel]
	public class SeedSummaryDTO
	{
		public int GenusId { get; set; }

		public int PlantId { get; set; }

		public string PlantName { get; set; }

		public int PlantStatusId { get; set; }

		public string[] PlantPictureIds { get; set; }

		public int PlantPollenCount { get; set; }

		public List<CrossSummary> CrossSummaries { get; set; }

	}
}