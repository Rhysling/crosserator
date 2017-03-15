using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using FalahCapital.Models;
using FalahCapital.Repositories;

namespace FalahCapital.Services
{
	public static class UserLoggingService
	{
		public static void LogEvent(int? userId, string eventType, string eventNote, bool isSuccess)
		{
			int uid;
			var c = HttpContext.Current;

			// If userId is null, see if uid available from context
			if (userId == null)
			{
				UserService ums = new UserService();
				var u = ums.GetByEmail(c.User.Identity.Name);
				if (u != null) { userId = u.Id; }
			}
			uid = userId ?? 0;

			var uldb = new UserLogDb();
			var ul = new UserLog
			{
				UserId = uid,
				EventType = eventType,
				EventNote = eventNote,
				IsSuccess = isSuccess,
				IP_Address = c.Request.UserHostAddress
			};
			uldb.Save(ul);
		}
	}
}