using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models.Core
{
	[TypeScriptModel]
	public class PicAuditItem : PlantPictureFileInfo
	{
		public int GenusId { get; set; }

		public string GenusName { get; set; }

		public int UserId { get; set; }

		public string UserDisplayName { get; set; }

		public bool IsDeletedPlant { get; set; }


		public string Status
		{
			get
			{
				if (HasPicFile && HasThumbFile && (PictureId > 0) && (PlantId > 0))
					return "Ok";

				if ((PictureId > 0) && (PlantId > 0))
					return "Missing";

				if (HasPicFile || HasThumbFile)
					return "Orphan";

				return "Ok";
			}
		}
	}
}