using System;
using System.Web;
using System.Web.Security;

namespace FalahCapital.Services
{
	public interface IFormsAuthenticationService
	{
		void LogOn(string userName, bool createPersistentCookie);
		void LogOff();
	}

	public class FormsAuthenticationService : IFormsAuthenticationService
	{
		public void LogOn(string userName, bool createPersistentCookie)
		{
			if (String.IsNullOrEmpty(userName)) throw new ArgumentException("Value cannot be null or empty.", "userName");

			FormsAuthentication.SetAuthCookie(userName, createPersistentCookie);
		}

		public void LogOff()
		{
			FormsAuthentication.SignOut();
		}
	}
}