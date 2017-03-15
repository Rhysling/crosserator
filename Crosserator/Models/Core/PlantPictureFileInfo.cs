using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator.Models.Core
{
	public class PlantPictureFileInfo
	{
		public int PictureId { get; set; }
		public int PlantId { get; set; }
		public string PlantName { get; set; }
		public bool IsDbDeleted { get; set; }
		public bool HasPicDb { get; set; }
		public bool HasPicFile { get; set; }
		public bool HasThumbFile { get; set; }
	}
}