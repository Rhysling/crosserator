using System.IO;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Crosserator.FileRepos;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Repositories;
using Crosserator.Services.FiltersAttributes;
using Crosserator.Services.MvcHelpers;

namespace Crosserator.Controllers.json
{
	[AjaxOnly]
	[Authorize]
	[Route("json/Pictures")]
	public class PicturesController : Controller
	{
		[HttpPost]
		[Route("Add")]
		public async Task<JsonNetResult> Add(int plantId)
		{
			var files = Request.Form.Files;
			if (files.Count == 0)
				return new JsonNetResult(new { IsSuccess = false, Message = "File is missing." });

			IFormFile file = files[0];

			if (file == null || file.Length == 0 || string.IsNullOrEmpty(file.FileName))
				return new JsonNetResult(new { IsSuccess = false, Message = "File is missing." });

			if (file.ContentType != "image/jpeg")
				return new JsonNetResult(new { IsSuccess = false, Message = "File must be a jpeg." });

			var pictureFile = new PlantPictureFile();

			using (var db = new PlantPictureDb())
				pictureFile.PictureId = db.Save(new PlantPicture { PlantId = plantId, IsDeleted = false });

			using (var ms = new MemoryStream())
			{
				await file.CopyToAsync(ms);
				pictureFile.FileBytes = ms.ToArray();
				PlantPicFileRepo.SavePicture(pictureFile);
			}

			return new JsonNetResult(new { IsSuccess = true, pictureFile.PictureId });
		}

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
