using NPoco;
using System.ComponentModel.DataAnnotations;

namespace Crosserator.Models
{
	[TableName("PlantFormEnum")]
	[PrimaryKey("Id", AutoIncrement = false)]
	[ExplicitColumns]
	public partial class PlantFormEnumPoco
	{
		[NPoco.Column] 
		public int Id { get; set; }
		
		[NPoco.Column] 
		[StringLength(50)]
		[Required()]
		public string Name { get; set; }
		
		[NPoco.Column] 
		[StringLength(50)]
		[Required()]
		public string Description { get; set; }
		
	}
}
