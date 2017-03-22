using Crosserator.Services.FiltersAttributes;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;

// ***** Utility View Models *****

namespace Crosserator.Models.ViewModels
{
	[TypeScriptModel]
	public class ResultVM
	{
		public ResultVM()
		{
			Errors = new List<string>();
		}

		public bool IsSuccess
		{
			get
			{
				return !Errors.Any();
			}
		}

		public object Value { get; set; }
		public List<string> Errors { get; set; }
	}
}