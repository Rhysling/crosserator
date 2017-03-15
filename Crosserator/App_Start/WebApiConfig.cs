using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.Http;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace Crosserator
{
	public static class WebApiConfig
	{
		public static void Register(HttpConfiguration config)
		{
			// Web API configuration and services

			var formatters = GlobalConfiguration.Configuration.Formatters;
			formatters.Remove(config.Formatters.XmlFormatter);

			var jsonFormatter = formatters.JsonFormatter;
			var settings = jsonFormatter.SerializerSettings;

			if (!Crosserator.Services.AppSettings.IsProduction)
				settings.Formatting = Formatting.Indented;

			settings.ContractResolver = new CamelCasePropertyNamesContractResolver();




			// Web API routes
			config.MapHttpAttributeRoutes();

			config.Routes.MapHttpRoute(
				name: "DefaultApi",
				routeTemplate: "api/{controller}/{id}",
				defaults: new { id = RouteParameter.Optional }
			);
		}
	}
}
