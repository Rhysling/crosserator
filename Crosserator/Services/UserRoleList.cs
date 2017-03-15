using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using System.Web.Mvc;
using UtilitiesMaster.Lists;

namespace FalahCapital.Settings
{
	public enum UserRoleEnum
	{
		Admin = 10001,
		Editor = 5001,
		InternalFin = 150,
		Internal = 1001,
		User = 201,
		Public = 101
	}

	public static class UserRoleList
	{
		private static List<UserRole> roles = new List<UserRole> { 
			new UserRole{ Name = "Admin", Level = 10001 },
			new UserRole{ Name = "Editor", Level = 5001 },
			new UserRole{ Name = "InternalFin", Level = 1501 },
			new UserRole{ Name = "Internal", Level = 1001 },
			new UserRole{ Name = "User", Level = 201 },
			new UserRole{ Name = "Public", Level = 101 }
		};

		private static Dictionary<string, UserRoleEnum> roleEnums = new Dictionary<string, UserRoleEnum>
		{
			{"Admin", UserRoleEnum.Admin },
			{"Editor", UserRoleEnum.Editor },
			{"InternalFin", UserRoleEnum.InternalFin },
			{"Internal", UserRoleEnum.Internal },
			{"User", UserRoleEnum.User },
			{"Public", UserRoleEnum.Public }
		};


		public static Dictionary<string, UserRoleEnum> RoleEnumsDictionary
		{
			get
			{
				return roleEnums;
			}
		}


		public static List<ListItem> GetList(string allText)
		{
			var lst = roles.OrderByDescending(a => a.Level).Select(a => new ListItem { Value = a.Name, Text = a.Name }).ToList();

			if (!String.IsNullOrWhiteSpace(allText))
			{
				lst.Insert(0, new ListItem { Value = "0", Text = allText });
			}

			return lst;
		}

		public static List<SelectListItem> GetSelectList(string allText)
		{
			return GetList(allText).Select(a => new SelectListItem { Value = a.Value, Text = a.Text }).ToList();
		}


		public static int LevelFromName(string roleName)
		{
			return roles.Single(a => a.Name == roleName).Level;
		}

		public static UserRoleEnum EnumFromName(string roleName)
		{
			return roleEnums.Single(a => a.Key == roleName).Value;
		}
	}

	public class UserRole
	{
		public string Name { get; set; }
		public int Level { get; set; }
	}

}

