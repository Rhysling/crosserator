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
using System.IO;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[RoutePrefix("json/Pictures")]
	public class PicturesController : Controller
	{
		// POST: json/Pictures/Add
		[HttpPost]
		[Route("Add")]
		public JsonNetResult Add(int plantId)
		{
			if (Request == null || (Request.Files.Count == 0))
				return new JsonNetResult(new { IsSuccess = false, Message = "File is missing." });

			HttpPostedFileBase file = Request.Files[0];

			if ((file == null) || (file.ContentLength == 0) || string.IsNullOrEmpty(file.FileName))
				return new JsonNetResult(new { IsSuccess = false, Message = "File is missing." });

			if (file.ContentType != "image/jpeg")
				return new JsonNetResult(new { IsSuccess = false, Message = "File must be a jpeg." });

			//string
			//	fileName = file.FileName,
			//	fileContentType = file.ContentType;

			var pictureFile = new PlantPictureFile();

			using (var db = new PlantPictureDb())
				pictureFile.PictureId = db.Save(new PlantPicture { PlantId = plantId, IsDeleted = false });

			using (var binaryReader = new BinaryReader(Request.Files[0].InputStream))
			{
				pictureFile.FileBytes = binaryReader.ReadBytes(Request.Files[0].ContentLength);
				PlantPicFileRepo.SavePicture(pictureFile);
			}

			return new JsonNetResult(new { IsSuccess = true, PictureId = pictureFile.PictureId });

		}

		// POST: Pictures/Delete/5
		[HttpPost]
		[Route("Delete")]
		public JsonNetResult Delete(int pictureId)
		{
			using (var db = new PlantPictureDb())
				db.Delete(pictureId);

			return new JsonNetResult(new { IsSuccess = true });
		}
	}
}
