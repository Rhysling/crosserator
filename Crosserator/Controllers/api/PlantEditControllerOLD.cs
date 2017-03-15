using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web.Http;
using Crosserator2.Models;
using Crosserator2.Models.ViewModels;
using Crosserator2.Repositories;

namespace Crosserator2.Controllers.api
{
	public class PlantEditControllerOLD : ApiController
	{
		// GET: api/PlantEdit/5
		public PlantDisplayEditVM Get(int id)
		{
			var vm = new PlantDisplayEditVM {
				GenusSL = ApLists.GetGeneraEnumList(null, null),
				PlantFormSL = ApLists.GetPlantFormEnumList(null, null),
				PlantStatusSL = ApLists.GetPlantStatusEnumList(null, null)
			};

			if (id == 0)
				vm.Plant = new Plant { PlantStatusId = (int)PlantStatusEnum.Live };

			else
			{
				var db = new PlantDb();
				vm.Plant = db.FindBy(id);
			}

			return vm;
		}

		// POST: api/PlantVM
		public void Post([FromBody]string value)
		{
		}

		// PUT: api/PlantVM/5
		public void Put(int id, [FromBody]string value)
		{
		}

		// DELETE: api/PlantVM/5
		public void Delete(int id)
		{
		}
	}
}
