using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json;
using Crosserator.Services;

namespace Crosserator.Services.MvcHelpers
{
	public class JsonNetResult : IActionResult
	{
		private readonly JsonSerializerSettings _settings = new JsonSerializerSettings
		{
			ContractResolver = new Newtonsoft.Json.Serialization.CamelCasePropertyNamesContractResolver()
		};

		public JsonNetResult() { }

		public JsonNetResult(object responseBody) { ResponseBody = responseBody; }

		public object ResponseBody { get; set; }

		public async Task ExecuteResultAsync(ActionContext context)
		{
			var response = context.HttpContext.Response;
			response.ContentType = "application/json; charset=utf-8";
			var formatting = AppSettings.IsProduction ? Formatting.None : Formatting.Indented;
			var json = JsonConvert.SerializeObject(ResponseBody, formatting, _settings);
			await response.WriteAsync(json, Encoding.UTF8);
		}
	}
}
