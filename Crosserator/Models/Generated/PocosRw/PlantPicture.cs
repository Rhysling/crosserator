using Crosserator.Services.FiltersAttributes;
using NPoco;

namespace Crosserator.Models
{
	[TypeScriptModel]
	[TableName("PlantPictures")]
	[PrimaryKey("Id", AutoIncrement = true)]
	[ExplicitColumns]
	public partial class PlantPicture
	{
		[NPoco.Column]
		public int Id { get; set; }

		[NPoco.Column]
		public int PlantId { get; set; }

		[NPoco.Column]
		public bool IsDeleted { get; set; }

	}
}
