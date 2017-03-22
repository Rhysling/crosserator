using System;
using System.Collections.Generic;
using System.Linq;

namespace Crosserator.Mailgun.Messages
{
	public abstract class MessageBase
	{
		protected string toEmails; // ',' delimited
		protected string subject;
		protected bool isHtml;
		protected string htmlBody;
		protected string textBody;
		protected Dictionary<string, string> mergeFields;

		public MessageBase(bool isHtml = true)
		{
			this.isHtml = isHtml;
			TimeZoneInfo pstZone = TimeZoneInfo.FindSystemTimeZoneById("Pacific Standard Time");
			DateTime pstNow = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, pstZone);

			mergeFields = new Dictionary<string, string> {
				{"DateNow", pstNow.ToShortDateString()},
				{"TimeNow", pstNow.ToLongTimeString() + (pstZone.IsDaylightSavingTime(pstNow) ? " PDT" : " PST")}
			};
		}

		public string ToEmails
		{
			get
			{
				if (String.IsNullOrWhiteSpace(toEmails))
					throw new ArgumentNullException("ToEmails cannot be empty.");

				return toEmails;
			}
		}

		public string Subject
		{
			get
			{
				if (String.IsNullOrWhiteSpace(subject))
					throw new ArgumentNullException("Subject cannot be empty.");

				return subject;
			}
		}

		public bool IsHtml
		{
			get
			{
				return isHtml;
			}
		}

		public string RenderHtmlBody()
		{
			if (String.IsNullOrWhiteSpace(htmlBody))
				throw new ArgumentNullException("Body cannot be empty.");

			foreach (var r in mergeFields)
				htmlBody = htmlBody.Replace("[" + r.Key + "]", r.Value);

			return htmlBody;
		}

		public string RenderTextBody()
		{
			if (String.IsNullOrWhiteSpace(textBody))
				throw new ArgumentNullException("Body cannot be empty.");

			return textBody;
		}

	}
}