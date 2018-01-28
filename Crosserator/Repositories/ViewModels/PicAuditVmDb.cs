using System;
using System.Collections.Generic;
using System.Linq;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Models.ViewModels;
using UtilitiesMaster.ExtMethods.ExtLinq;

namespace Crosserator.Repositories
{
	public class PicAuditVmDb
	{
		public PicAuditVM GetVm(int userIdFilter)
		{
			var m = new PicAuditVM();

			string picPath = Services.AppSettings.PlantPicFilePath;

			int[] picIds = FileRepos.PlantPicFileRepo.AllPicFileIds();
			int[] thmIds = FileRepos.PlantPicFileRepo.AllThumbFileIds();

			IEnumerable<PlantPicture> picsInDb;

			using (var db = new PlantPictureDb())
				picsInDb = db.All();


			List<PicAuditItem> step1 = picsInDb.FullOuterJoin(picIds, a => a.Id, b => b, (a, b, id) => new PicAuditItem
			{
				PictureId = (a != null) ? a.Id : b,
				PlantId = (a != null) ? a.PlantId : -1,
				IsDbDeleted = (a != null) ? a.IsDeleted : false,
				HasPicDb = (a != null),
				HasPicFile = (b > 0),
				HasThumbFile = false
			}).ToList();

			List<PicAuditItem> step2 = step1.FullOuterJoin(thmIds, a => a.PictureId, b => b, (a, b, id) => new PicAuditItem
			{
				PictureId = (a != null) ? a.PictureId : b,
				PlantId = (a != null) ? a.PlantId : -1,
				IsDbDeleted = (a != null) ? a.IsDbDeleted : false,
				HasPicDb = (a != null) ? a.HasPicDb : false,
				HasPicFile = (a != null) ? a.HasPicFile : false,
				HasThumbFile = (b > 0)
			}).ToList();


			m.Items = step2.Where(a => !a.HasPicDb || !a.HasPicFile || !a.HasThumbFile)
				.Select(a => (PicAuditItem)a)
				.ToList();

			// Lookup supplemental info
			var plantIds = m.Items.Select(a => a.PlantId).Distinct().ToArray();

			List<PlantSupplemental> ps;
			using (var db = new PlantSupplementalDb())
				ps = db.ForPlantIds(plantIds);


			m.Items = m.Items.Join(ps, a => a.PlantId, b => b.PlantId, (a, b) => {
				a.PlantName = b.PlantName;
				a.IsDeletedPlant = b.IsDeletedPlant;
				a.GenusId = b.GenusId;
				a.GenusName = b.GenusName;
				a.UserId = b.UserId;
				a.UserDisplayName = b.DisplayName;
				return a;
			}).ToList();


			// Filter by UserId
			if (userIdFilter > 0)
				m.Items = m.Items.Where(a => a.UserId == userIdFilter).ToList();

			m.GenusSL = ApLists.GetGeneraEnumList("[choose]", null);
			m.PlantSL = new List<NameValueItem>();

			return m;
		}

	}
}
