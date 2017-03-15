using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.FileRepos;
using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	public class PicturesController : Controller
	{
		// POST: Pictures/Create
		[HttpPost]
		public JsonNetResult Add(int plantId)
		{
			if (Request != null && (Request.Files.Count > 0))
			{
				HttpPostedFileBase file = Request.Files[0];

				if ((file != null) && (file.ContentLength > 0) && !string.IsNullOrEmpty(file.FileName))
				{
					if (file.ContentType != "image/jpeg")
						return new JsonNetResult(new { IsSuccess = false, Message = "File must be a jpeg." });

					string fileName = file.FileName;
					string fileContentType = file.ContentType;

					var pictureFile = new PlantPictureFile {
						FileBytes = new byte[file.ContentLength]
					};
					file.InputStream.Read(pictureFile.FileBytes, 0, Convert.ToInt32(file.ContentLength));

					using (var db = new PlantPictureDb())
						pictureFile.PictureId = db.Save(new PlantPicture { PlantId = plantId, IsDeleted = false });

					PlantPicFileRepo.SavePicture(pictureFile);

					return new JsonNetResult(new { IsSuccess = true, PictureId = pictureFile.PictureId });
				}

			}

			return new JsonNetResult(new { IsSuccess = false, Message = "File is missing." });
		}

		// POST: Pictures/Delete/5
		[HttpPost]
		public JsonNetResult Delete(int pictureId)
		{
			using (var db = new PlantPictureDb())
				db.Delete(pictureId);

			return new JsonNetResult(new { IsSuccess = true });
		}
	}
}
