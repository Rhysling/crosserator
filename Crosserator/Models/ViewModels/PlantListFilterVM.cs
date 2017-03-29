using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.Mvc;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models.ViewModels
{
	[TypeScriptModel]
	public class PlantListFilterVM
	{
		public PlantListFilterVM ()
		{
			GenusSL = ApLists.GetGeneraEnumList(null, null);
			StatusSL = ApLists.GetPlantStatusEnumList("All", null);

			FilterValues = new PlantListFilter();
			FilterValues.GenusId = 1;
			FilterValues.Status = (int)PlantStatusEnum.Live;
			FilterValues.IncludeFailed = true;

		}
		public PlantListFilter FilterValues { get; set; }

		public List<NameValueItem> GenusSL { get; set; }
		public List<NameValueItem> StatusSL { get; set; }
	}
}