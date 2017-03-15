using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Crosserator.Models.Core
{
	public class PlantPictureFile
	{
		public int PictureId { get; set; }
		public byte[] FileBytes { get; set; }
	}
}