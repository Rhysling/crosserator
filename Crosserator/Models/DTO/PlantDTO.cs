using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using NPoco;
using Crosserator2.Models;
using Crosserator2.Services.FiltersAttributes;

namespace Crosserator2.Models.DTO
{
	[TypeScriptModel]
	[TableName("PlantDTO")]
	[ExplicitColumns]
	public class PlantDTO : Plant
	{
		[NPoco.Column]
		public string PictureIdsString { get; set; }

		[NPoco.Column]
		public int CrossCount { get; set; }

		[NPoco.Column]
		public int PollenCount { get; set; }

		public int[] PictureIds
		{
			get
			{
				if (String.IsNullOrWhiteSpace(this.PictureIdsString))
					return null;

				return this.PictureIdsString.Split(',').Select(a => Int32.Parse(a)).ToArray();
			}
		}
	}
}