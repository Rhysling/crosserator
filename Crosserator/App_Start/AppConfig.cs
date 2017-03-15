using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;
using static TwitFeeder.Services.AppSettings;

namespace TwitFeeder
{
	public static class AppConfig
	{
		public static void Init()
		{
			TwitterOps.Startup.App.Init(false);
			CloudantIdentity.Startup.App.Init(CloudantAccount, CloudantDbTwitterFeeds, CloudantDbTwitterFeedsAuth);
		}
	}
}