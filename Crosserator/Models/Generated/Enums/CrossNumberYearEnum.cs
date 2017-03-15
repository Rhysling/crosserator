using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using NPoco;
using Crosserator.Models.Core;

namespace Crosserator.Models
{
	public enum CrossNumberYearEnum
	{
				Empty = 0,
				Yr2010 = 2010,
				Yr2011 = 2011,
				Yr2012 = 2012,
				Yr2013 = 2013,
				Yr2014 = 2014,
				Yr2015 = 2015,
				Yr2016 = 2016
	}


	public static partial class ApLists
	{
		public static List<NameValueItem> GetCrossNumberYearEnumList(string zeroItemText, string negOneItemText)
		{
			var lst = new List<NameValueItem>();
			if (!String.IsNullOrWhiteSpace(negOneItemText)) lst.Add(new NameValueItem { Name = negOneItemText, Value = "-1" });
			if (!String.IsNullOrWhiteSpace(zeroItemText)) lst.Add(new NameValueItem { Name = zeroItemText, Value = "0" });

			lst.Add(new NameValueItem { Name = "Empty", Value = "0" });
			lst.Add(new NameValueItem { Name = "Yr2010", Value = "2010" });
			lst.Add(new NameValueItem { Name = "Yr2011", Value = "2011" });
			lst.Add(new NameValueItem { Name = "Yr2012", Value = "2012" });
			lst.Add(new NameValueItem { Name = "Yr2013", Value = "2013" });
			lst.Add(new NameValueItem { Name = "Yr2014", Value = "2014" });
			lst.Add(new NameValueItem { Name = "Yr2015", Value = "2015" });
			lst.Add(new NameValueItem { Name = "Yr2016", Value = "2016" });
			lst.Add(new NameValueItem { Name = "Yr2017", Value = "2017" });

			return lst;
		}

		public static List<SelectListItem> GetCrossNumberYearEnumPocoSL(string zeroItemText, string negOneItemText)
		{
			return GetCrossNumberYearEnumList(zeroItemText, negOneItemText).Select(a => new System.Web.Mvc.SelectListItem { Value = a.Value, Text = a.Name }).ToList();
		}
	}
}
