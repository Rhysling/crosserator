using System;

namespace Crosserator.Mailgun.Models
{
	public class MessageModel
	{
		private string _subject;
		private string _message;
		private MessageLevelEnum _level;

		public MessageModel(string subject, string message, MessageLevelEnum level)
		{
			_subject = subject;
			_message = message;
			_level = level;
		}

		public string LevelName
		{
			get
			{
				return Enum.GetName(typeof(MessageLevelEnum), _level);
			}
		}

		public int LevelId
		{
			get
			{
				return (int)_level;
			}
		}

		public string Subject
		{
			get
			{
				return _subject;
			}
		}

		public string MessageContent
		{
			get
			{
				return _message;
			}
		}
	}
}