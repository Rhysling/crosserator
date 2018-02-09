using System;
using System.Collections.Generic;
using System.Drawing;
using System.Linq;
using System.Text.RegularExpressions;
using System.Web;
using Crosserator.Models.Core;

namespace Crosserator.FileRepos
{
	public static class PlantPicFileRepo
	{
		private static string _picPath;
		private static string _thumbPath;

		public static PlantPictureFile GetPicture(int pictureId, PlantPictureTypeEnum picType)
		{
			throw new NotImplementedException();
		}

		public static void SavePicture(PlantPictureFile picFile)
		{
			int
				MAX_WIDTH = 900,
				MAX_HEIGHT = 900;

			string
				thumbFullName = GetFullName(picFile.PictureId, PlantPictureTypeEnum.Thumb),
				picFullName = GetFullName(picFile.PictureId, PlantPictureTypeEnum.Pic);

			using (var ms = new System.IO.MemoryStream(picFile.FileBytes))
			using (var img = Image.FromStream(ms))
			{
				ImgProc.Rotator.RotateImageByExifOrientationData(img);

				using (var thmImg = ImgProc.Resizer.CreateThumbnail(img, 150, true))
					thmImg.Save(thumbFullName, System.Drawing.Imaging.ImageFormat.Jpeg);

				using (var picImg = ImgProc.Resizer.ShrinkIfTooLarge(img, MAX_WIDTH, MAX_HEIGHT))
					picImg.Save(picFullName, System.Drawing.Imaging.ImageFormat.Jpeg);
			}


			//using (var rs = new ImgProc.Resizer(picFile.FileBytes))
			//using (var thmImg = rs.CreateThumbnail(150))
			//	thmImg.Save(thumbFullName);

			//using (var rs = new ImgProc.Resizer(picFile.FileBytes))
			//using (var picImg = rs.ShrinkIfTooLarge(MAX_WIDTH, MAX_HEIGHT))
			//	picImg.Save(picFullName);

		}

		public static void DeletePicture(int pictureId)
		{
			System.IO.File.Delete(GetFullName(pictureId, PlantPictureTypeEnum.Pic));
			System.IO.File.Delete(GetFullName(pictureId, PlantPictureTypeEnum.Thumb));
		}

		public static string GetFullName(int pictureId, PlantPictureTypeEnum picType)
		{
			if (picType == PlantPictureTypeEnum.Pic)
				return PicPath + pictureId.ToString() + ".jpg";

			if (picType == PlantPictureTypeEnum.Thumb)
				return ThumbPath + "thm_" + pictureId.ToString() + ".jpg";

			return null;
		}


#region " All "

		public static int[] AllPicFileIds()
		{
			var re = new Regex(@"^(\d+)\.jpg$");

			var di = new System.IO.DirectoryInfo(PicPath);
			return di.GetFiles().Where(a => re.IsMatch(a.Name)).Select(a => Int32.Parse(re.Match(a.Name).Groups[1].Value)).ToArray();
		}

		public static int[] AllThumbFileIds()
		{
			var re = new Regex(@"^thm_(\d+)\.jpg$");

			var di = new System.IO.DirectoryInfo(ThumbPath);
			return di.GetFiles().Where(a => re.IsMatch(a.Name)).Select(a => Int32.Parse(re.Match(a.Name).Groups[1].Value)).ToArray();
		}


#endregion

#region " Private "

		private static string PicPath
		{
			get
			{
				if (String.IsNullOrEmpty(_picPath))
					_picPath = Services.AppSettings.PlantPicFilePath + @"Pics\";

				return _picPath;
			}
		}

		private static string ThumbPath
		{
			get
			{
				if (String.IsNullOrEmpty(_thumbPath))
					_thumbPath = Services.AppSettings.PlantPicFilePath + @"Thumbs\";

				return _thumbPath;
			}
		}

#endregion

	}
}