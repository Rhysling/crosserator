using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Net.Http;
using Crosserator.Mailgun.Messages;

namespace Crosserator.Mailgun
{
	public static class MailgunClient
	{
		private static HttpClient _client;
		private static string _baseAddress = "https://api.mailgun.net/v3/{0}/messages";
		private static string _fromAddress;
		private static bool _isProduction;

		public static void Init(
			string domain,
			string authValue,
			string fromAddress,
			bool isProduction = true
		)
		{
			_client = new HttpClient();
			_client.BaseAddress = new Uri(String.Format(_baseAddress, domain));
			_client.DefaultRequestHeaders.Add("Authorization", authValue);
			_fromAddress = fromAddress;
			_isProduction = isProduction;
		}

		public static async Task SendAsync(MessageBase msg, string toAddresses)
		{
			var parameters = new Dictionary<string, string> {
				{ "from", _fromAddress },
				{ "to", toAddresses },
				{ "subject", msg.Subject },
				{ "text", msg.RenderTextBody() },
				{ "html", msg.RenderHtmlBody() }
			};

			var encodedContent = new FormUrlEncodedContent(parameters);

			using (var res = await _client.PostAsync("", encodedContent).ConfigureAwait(false))
			{
				res.EnsureSuccessStatusCode();
			}

		}

	}
}