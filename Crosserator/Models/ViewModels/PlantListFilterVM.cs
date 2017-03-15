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
			this.GenusSL = ApLists.GetGeneraEnumList(null, null);
			this.StatusSL = ApLists.GetPlantStatusEnumList("All", null);

			this.FilterValues = new Core.PlantListFilter();
			this.FilterValues.GenusId = 1;
			this.FilterValues.Status = (int)PlantStatusEnum.Live;
			this.FilterValues.IncludeFailed = true;

		}
		public Core.PlantListFilter FilterValues { get; set; }

		public List<NameValueItem> GenusSL { get; set; }
		public List<NameValueItem> StatusSL { get; set; }
	}
}