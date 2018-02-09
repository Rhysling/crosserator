using System;
using System.Collections.Generic;
using System.Drawing;
using System.IO;
using System.Linq;
using Crosserator.Models;
using Crosserator.Models.Core;
using UtilitiesMaster.ExtMethods.ExtLinq;

namespace Crosserator.Runner
{
	public static class Scenarios
	{
		public static void TestCreatingThumbnails()
		{
			string inPath = @"D:\UserData\Documents\Visual Studio 2015 - Pammy\Crosserator\Crosserator\PlantPics\Pics";
			string outPath = @"D:\UserData\Documents\Visual Studio 2015 - Pammy\Crosserator\Crosserator\PlantPics\Thumbs";

			var existing = Directory.EnumerateFiles(outPath).Select(a => Path.GetFileName(a).Replace("thm_", "")).ToList();

			var lst = Directory.EnumerateFiles(inPath).Where(a => !a.StartsWith(inPath + @"\thm") && a.EndsWith(".jpg") &&
				!existing.Contains(Path.GetFileName(a))
			).ToList();

			foreach (string fn in lst)
			{
				string fnOut = outPath + @"\thm_" + Path.GetFileName(fn);

				using (var img = Image.FromFile(fn))
				{
					ImgProc.Rotator.RotateImageByExifOrientationData(img);
					using (var thmImg = ImgProc.Resizer.CreateThumbnail(img, 150, true))
						thmImg.Save(fnOut, System.Drawing.Imaging.ImageFormat.Jpeg);
				}

				Console.WriteLine(Path.GetFileName(fn));
			}

		}


		public static void TestTransformingVariousPhotos()
		{
			string inPath = @"D:\yy\tpTest\in";
			string outPath = @"D:\yy\tpTest\out";

			var lst = Directory.EnumerateFiles(inPath).Where(a => (a.EndsWith(".jpg") || a.EndsWith(".JPG")) && a.Contains(@"\in\")).OrderBy(a => a).ToList();

			foreach (string fn in lst)
			{
				string
					nm = Path.GetFileName(fn),
					picFn = outPath + @"\pic_" + nm,
					thmFn = outPath + @"\thm_" + nm;

				byte[] bytes = File.ReadAllBytes(fn);


				using (var ms = new MemoryStream(bytes))
				using (var img = Image.FromStream(ms))
				{
					ImgProc.Rotator.RotateImageByExifOrientationData(img);

					using (var thmImg = ImgProc.Resizer.CreateThumbnail(img, 150, true))
						thmImg.Save(thmFn, System.Drawing.Imaging.ImageFormat.Jpeg);

					using (var picImg = ImgProc.Resizer.ShrinkIfTooLarge(img, 900, 900))
						picImg.Save(picFn, System.Drawing.Imaging.ImageFormat.Jpeg);
				}

				//using (var rs = new ImgProc.Resizer(bytes))
				//using (var pic = rs.ShrinkIfTooLarge(900, 900))
				//	pic.Save(picFn, System.Drawing.Imaging.ImageFormat.Jpeg);

				//using (var rs = new ImgProc.Resizer(bytes))
				//using (var thm = rs.CreateThumbnail(150, true))
				//	thm.Save(thmFn, System.Drawing.Imaging.ImageFormat.Jpeg);

				Console.WriteLine(Path.GetFileName(fn));
			}

		}


		public static void ComparePicDbToFiles()
		{
			string picPath = Services.AppSettings.PlantPicFilePath;

			int[] picIds = FileRepos.PlantPicFileRepo.AllPicFileIds();
			int[] thmIds = FileRepos.PlantPicFileRepo.AllThumbFileIds();

			IEnumerable<PlantPicture> picsInDb;

			using (var db = new Repositories.PlantPictureDb())
				picsInDb = db.All();


			List<PlantPictureFileInfo> step1 = picsInDb.FullOuterJoin(picIds, a => a.Id, b => b, (a, b, id) => new PlantPictureFileInfo {
				PictureId = (a != null) ? a.Id : b,
				PlantId = (a != null) ? a.PlantId : -1,
				IsDbDeleted = (a != null) ? a.IsDeleted : false,
				HasPicDb = (a != null),
				HasPicFile = (b > 0),
				HasThumbFile = false
			}).ToList();

			List<PlantPictureFileInfo> step2 = step1.FullOuterJoin(thmIds, a => a.PictureId, b => b, (a, b, id) => new PlantPictureFileInfo
			{
				PictureId = (a != null) ? a.PictureId : b,
				PlantId = (a != null) ? a.PlantId : -1,
				IsDbDeleted = (a != null) ? a.IsDbDeleted : false,
				HasPicDb = (a != null) ? a.HasPicDb : false,
				HasPicFile = (a != null) ? a.HasPicFile : false,
				HasThumbFile = (b > 0)
			}).ToList();


			var odd = step2.Where(a => !a.HasPicDb || !a.HasPicFile || !a.HasThumbFile).ToList();
			var x = odd;

			var sb = new System.Text.StringBuilder();

			if (odd.Any())
			{
				foreach (var item in odd)
				{
					sb.AppendLine($"PlantId: {item.PlantId}");
					sb.AppendLine($"PictureId: {item.PictureId}");
					sb.AppendLine($"HasPicDb: {item.HasPicDb}");
					sb.AppendLine($"HasPicFile: {item.HasPicFile}");
					sb.AppendLine($"HasThumbFile: {item.HasThumbFile}");
					sb.AppendLine($"IsDbDeleted: {item.IsDbDeleted}");
					sb.AppendLine("");
				}
			}
			else
			{
				sb.AppendLine("No missing pictures.");
			}

			File.WriteAllText(Services.AppSettings.PlantPicFilePath + "OddPlantPics.txt", sb.ToString());
		}


	}
}
