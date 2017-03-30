using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using NPoco;
using Crosserator.Services.FiltersAttributes;

namespace Crosserator.Models
{
	[TypeScriptModel]
	[TableName("CrossListSummary")]
	[ExplicitColumns]
	public partial class CrossListSummary : CrosseratorDB.Record<CrossListSummary>
	{
		private DateTime minDate = new DateTime(1910, 1, 1);


		[NPoco.Column]
		public int CrossId { get; set; }

		[NPoco.Column]
		public int SeedPlantId { get; set; }

		[NPoco.Column]
		public int PollenPlantId { get; set; }

		[NPoco.Column]
		public string PollenPlantName { get; set; }

		[NPoco.Column]
		public int CrossNumberYear { get; set; }

		[NPoco.Column]
		public int CrossNumber { get; set; }

		[NPoco.Column]
		public DateTime CrossDate { get; set; }

		[NPoco.Column]
		public string ThreadColor { get; set; }

		[NPoco.Column]
		public bool IsFailed { get; set; }


		public string ViewMode { get; set; } = ""; // "display" | "edit" | "" (normal)

		public string CrossDateDisp
		{
			get
			{
				return (this.CrossDate > minDate) ? this.CrossDate.ToShortDateString() : null;
			}
		}

	}
}