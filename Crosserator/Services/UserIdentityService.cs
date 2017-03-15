using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.Security;
using FalahCapital2;
//using Microsoft.AspNet.Identity;

//using FalahCapital.Models;
//using FalahCapital.Models.ViewModels;
//using FalahCapital.Repositories;

namespace FalahCapital2.Services
{
	public  class x : Microsoft.AspNet.Identity.IUser
	{

		public string Id
		{
			get { throw new NotImplementedException(); }
		}

		public string UserName
		{
			get
			{
				throw new NotImplementedException();
			}
			set
			{
				throw new NotImplementedException();
			}
		}
	}


//	public interface IUserService
//	{
//		User GetById(int id);
//		User GetByEmail(string email);
//		User GetByConfirmKey(string confirmkey);

//		IEnumerable<User> GetList(bool includeDisabled);

//		UserCreatedResultModel CreateUser(UserRegisterVM rm, bool sendMsg);
//		void UpdateUserInfo(User user);
//		void UpdateUserConfirmation(User user);
				
//		bool ChangeEmail(UserChangeEmailVM cem);
//		bool ChangeRole(int userId, string newRole);
//		bool ChangePassword(int id, string newPassword);
//		bool ChangePassword(string userName, string newPassword);
//		string ResetPassword(string email);
//		UserConfirmSentVM SendNewConfirmationEmail(int userId);
//		UserIsConfirmedVM ConfirmNow(int userId);
//		void SetEnabledStatus(int id, bool isEnabled);

//		UserMembershipValidationStatus ValidateUser(string email, string password);

		
//		string GetEmailById(int id);
//		int GetIdByEmail(string email);
//		bool IsUniqueEmailForId(int uId, string uNameEmail);
//		bool IsActiveEmail(string uNameEmail);
//		int GetMinPasswordLength();
//	}


//	public class UserService : IUserService
//	{
//		private MembershipProvider _membershipProvider = Membership.Provider;
//		private RoleProvider _roleProvider = Roles.Provider;

//		private PetaPoco.Database db = new PetaPoco.Database(AppSettings.ConnectionString);
//		private PetaPoco.Database dbAuth = new PetaPoco.Database(AppSettings.ConnectionString_Auth);


//#region " Return User Item "

//		public User GetById(int id)
//		{
//			return db.SingleOrDefault<User>(id);
//		}

//		public User GetByEmail(string email)
//		{
//			var u = db.SingleOrDefault<User>("WHERE Email = @0", email);
//			return u;
//		}

//		public User GetByConfirmKey(string confirmkey)
//		{
//			var u = db.SingleOrDefault<User>("WHERE ConfirmKey = @0", confirmkey);
//			return u;
//		}

//#endregion


//#region " Return List "

//		public IEnumerable<User> GetList(bool includeDisabled)
//		{
//			string sql = "";
//			if (!includeDisabled)
//				sql = "WHERE (IsEnabled = 1) ";

//			sql += "ORDER BY Role, FullName";

//			return db.Fetch<User>(sql, null);
//		}

//#endregion


//#region " Create / Update User "

//		public UserCreatedResultModel CreateUser(UserRegisterVM rm, bool sendMsg)
//		{
			
//			//Membership
//			if (String.IsNullOrEmpty(rm.Email)) throw new ArgumentException("Value cannot be null or empty.", "Email");
//			if (String.IsNullOrEmpty(rm.Password)) throw new ArgumentException("Value cannot be null or empty.", "Password");

//			MembershipCreateStatus status;
//			_membershipProvider.CreateUser(rm.Email, rm.Password, rm.Email, null, null, true, null, out status);
//			User u = null;

//			if (status == MembershipCreateStatus.Success)
//			{
//				DateTime nw = DateTime.Now;

//				u = new User();
//				u.Email = rm.Email;
//				u.FullName = rm.FullName;
//				u.Company = rm.Company ?? "";
//				u.Role = rm.Role;

//				u.ConfirmKey = GenerateNewConfirmKey();
//				u.CreatedDate = nw;
//				u.ConfirmedOnDate = new DateTime(1900, 1, 1);
//				u.ConfirmSentDate = new DateTime(1900, 1, 1);
//				u.IsEnabled = rm.IsEnabled;

//				if (sendMsg)
//				{
//					var mss = new MessagingService();
//					var mailSuccess = mss.SendConfirmEmail(u);
//					if (mailSuccess)
//					{
//						u.ConfirmSentDate = nw;
//					}
//				}

//				db.Save(u);
//				ChangeRole(u.Id, rm.Role);
//			}
			
//			return new UserCreatedResultModel { CreateStatus = status , User = u };

//		} // End CreateUser


//		public void UpdateUserInfo(User user)
//		{
//			var u2 = GetById(user.Id);

//			//Can't change Email here
//			//u2.Email = user.Email;

//			u2.FullName = user.FullName;
//			u2.Company = user.Company ?? "";
//			u2.Role = user.Role;

//			//u2.ConfirmKey = user.ConfirmKey;   *** Not here ***
//			//u2.ConfirmSentDate = user.ConfirmSentDate;
//			//u2.ConfirmedOnDate = user.ConfirmedOnDate;
//			//u2.IsConfirmed = user.IsConfirmed;

//			u2.IsEnabled = user.IsEnabled;

//			user = null;
//			db.Save(u2);

//			ChangeRole(u2.Id, u2.Role);
//		}

//		public void UpdateUserConfirmation(User user)
//		{
//			var u2 = GetById(user.Id);

//			//Can't change Email here
//			//u2.Email = user.Email;

//			//u2.FullName = user.FullName;
//			//u2.Company = user.Company ?? "";
//			//u2.Role = user.Role;

//			u2.ConfirmKey = user.ConfirmKey;
//			u2.ConfirmSentDate = user.ConfirmSentDate;
//			u2.ConfirmedOnDate = user.ConfirmedOnDate;
//			u2.IsConfirmed = user.IsConfirmed;

//			//u2.IsEnabled = user.IsEnabled;

//			user = null;
//			db.Save(u2);

//			ChangeRole(u2.Id, u2.Role);
//		}


//#endregion


//#region " Change - Email, Role, Password "

//		public bool ChangeEmail(UserChangeEmailVM cem)
//		{
//			var u = GetById(cem.UserId);
//			if (u == null)
//			{
//				return false;
//			}

//			var oldNew = new
//			{
//				OldEmail = u.Email,
//				NewEmail = cem.NewEmail
//			};

//			var success = db.ExecuteScalar<int>("EXECUTE Users_ChangeEmail @@OldEmail=@OldEmail,  @@NewEmail=@NewEmail", oldNew);
//			if (success == 0) { return false; }

//			success = dbAuth.ExecuteScalar<int>("EXECUTE Users_ChangeUserNameEmail @@OldEmail=@OldEmail,  @@NewEmail=@NewEmail", oldNew);
//			return (success == 1);
//		}


//		public bool ChangeRole(int userId, string newRole)
//		{
//			var u = GetById(userId);
//			if (u == null)
//			{
//				return false;
//			}

//			dbAuth.Execute("EXECUTE Roles_RemoveAllRolesForUser @UserName", new { UserName = u.Email });
//			if (!_roleProvider.RoleExists(newRole))
//			{
//				_roleProvider.CreateRole(newRole);
//			}

//			string[] un = new string[1];
//			string[] rn = new string[1];

//			un[0] = u.Email;
//			rn[0] = newRole;
//			_roleProvider.AddUsersToRoles(un, rn);
			
//			u.Role = newRole;
//			db.Save(u);
		
//			return true;
//		}


//		public bool ChangePassword(int id, string newPassword)
//		{
//			var une = GetEmailById(id);
//			return ChangePassword(une, newPassword);
//		}

//		public bool ChangePassword(string userName, string newPassword)
//		{
//			if (String.IsNullOrEmpty(userName)) throw new ArgumentException("Value cannot be null or empty.", "userName");
//			if (String.IsNullOrEmpty(newPassword)) throw new ArgumentException("Value cannot be null or empty.", "newPassword");

//			// The underlying ChangePassword() will throw an exception rather
//			// than return false in certain failure scenarios.
//			try
//			{
//				MembershipUser currentUser = _membershipProvider.GetUser(userName, true /* userIsOnline */);

//				if (currentUser.IsLockedOut)
//				{
//					currentUser.UnlockUser();
//				}

//				var oldPw = currentUser.ResetPassword();
//				return currentUser.ChangePassword(oldPw, newPassword);
//			}
//			catch (ArgumentException)
//			{
//				return false;
//			}
//			catch (MembershipPasswordException)
//			{
//				return false;
//			}
//		}

//		public string ResetPassword(string email)
//		{
//			if (String.IsNullOrEmpty(email)) throw new ArgumentException("Value cannot be null or empty.", "email");
			
//			string pw = "";

//			var currentUser = _membershipProvider.GetUser(email, false);
//			if (currentUser != null)
//			{
//				if (currentUser.IsLockedOut)
//				{
//					currentUser.UnlockUser();
//				}

//				pw = currentUser.ResetPassword();
//			}
			
//			return pw;
//		}


//		public UserConfirmSentVM SendNewConfirmationEmail(int userId)
//		{

//			var ucsm = new UserConfirmSentVM
//			{ 
//				UserId = userId,
//				ConfirmKey = GenerateNewConfirmKey(),
//				ConfirmSentDate = DateTime.Now,
//				IsSuccess = false,
//				Message = "There was a problem."
//			};

//			var u = GetById(userId);
//			if (u == null)
//			{
//				ucsm.Message = "UserId not found.";
//				return ucsm;
//			}

//			u.ConfirmKey = ucsm.ConfirmKey;
//			u.ConfirmedOnDate = new DateTime(1900, 1, 1);
//			u.IsConfirmed = false;

//			var mss = new MessagingService();
//			var mailSuccess = mss.SendConfirmEmail(u);
//			if (mailSuccess)
//			{
//				u.ConfirmSentDate = ucsm.ConfirmSentDate;
//				u.Save();
//				ucsm.IsSuccess = true;
//				ucsm.Message = "Success!";
//			}

//			return ucsm;
//		}

//		public UserIsConfirmedVM ConfirmNow(int userId)
//		{
//			var ucnm = new UserIsConfirmedVM
//			{
//				UserId = userId,
//				ConfirmedOnDate = DateTime.Now,
//				IsSuccess = false,
//				Message = "UserId not found."
//			};

//			var u = GetById(userId);
//			if (u == null) { return ucnm; }

//			u.ConfirmedOnDate = ucnm.ConfirmedOnDate;
//			u.IsConfirmed = true;
//			u.Save();

//			ucnm.IsSuccess = true;
//			ucnm.Message = "Confirmed.";

//			return ucnm;
//		}


//		public void SetEnabledStatus(int id, bool isEnabled)
//		{
//			var vals = new { Id = id, IsEnabled = isEnabled };
//			db.Execute("UPDATE Users SET IsEnabled = @IsEnabled WHERE Id = @Id; ", vals);
//		}

//#endregion


//#region " Validate User"

//		public UserMembershipValidationStatus ValidateUser(string email, string password)
//		{
//			//If String.IsNullOrEmpty(userName) Then Throw New ArgumentException("Value cannot be null or empty.", "userName")
//			//If String.IsNullOrEmpty(password) Then Throw New ArgumentException("Value cannot be null or empty.", "password")

//			if (String.IsNullOrEmpty(email) || String.IsNullOrEmpty(password))
//			{
//				return UserMembershipValidationStatus.CredentialsInvalid;
//			}

//			bool isValid = _membershipProvider.ValidateUser(email, password);

//			if (isValid)
//			{
//				//  'Test user table for enabled and confirmed
//				var u = GetByEmail(email);
//				if (u == null)
//				{
//					return UserMembershipValidationStatus.InconsistentResults;
//				}
//				else
//				{
//					if (u.IsConfirmed)
//					{
//						if (u.IsEnabled)
//						{
//							return UserMembershipValidationStatus.Success;
//						}
//						else
//						{
//							return UserMembershipValidationStatus.Disabled;
//						}
//					}
//					else
//					{
//						if (u.IsEnabled)
//						{
//							return UserMembershipValidationStatus.AwaitingConfirmation;
//						}
//						else
//						{
//							return UserMembershipValidationStatus.Disabled;
//						}
//					}
//				}
//			}
//			else
//			{
//				return UserMembershipValidationStatus.CredentialsInvalid;
//			}
//		} // End Function

//#endregion


//#region " Other Return Types "

//		public string GetEmailById(int id)
//		{
//			return db.ExecuteScalar<string>("SELECT Email FROM Users WHERE (Id = @0)", id);
//		}

//		public int GetIdByEmail(string email)
//		{
//			return db.ExecuteScalar<int>("SELECT Id FROM Users WHERE (Email = @0)", email);
//		}

//		public bool IsUniqueEmailForId(int uId, string email)
//		{
//			//return ((from a in db.Users where (a.Id != uId) && (a.Email == uNameEmail)
//			//select a.Id).Count() > 0);

//			var a = db.ExecuteScalar<int>("SELECT COUNT(Id) FROM Users WHERE (Id <> @uid) AND (LOWER(Email) = LOWER(@email))",
//				new
//				{
//					uid = uId,
//					email = email
//				});
//			return (a == 0);
//		}
		
//		public bool IsActiveEmail(string email)
//		{
//			//return ((from a in db.Users where (a.Email == uNameEmail) && (a.IsConfirmed) && (a.IsEnabled)
//			//select a.Id).Count() > 0);

//			var a = db.ExecuteScalar<int>("SELECT COUNT(Id) FROM Users WHERE (Email = @0) AND (IsConfirmed = 1) AND (IsEnabled = 1)", email);
//			return (a > 0);
//		}

//		public int GetMinPasswordLength()
//		{
//			return _membershipProvider.MinRequiredPasswordLength;
//		}

//#endregion

		

//#region " Private Methods "

//		private string GenerateNewConfirmKey()
//		{
//			var r = new Random();
//			int i, c;

//restart:
//			string key = "";

//			for (i = 0; i <= 11; i += 1)
//			{
//repeat:
//				c = Convert.ToInt32(Math.Round(48 + r.NextDouble() * 74));
//				if ((c > 57 && c < 65) || (c > 90 && c < 97)) {
//					goto repeat;
//				}
//				key += (char)c;
//			}

//			//'Test key is unique
//			var numFound = db.ExecuteScalar<int>("SELECT COUNT(Id) FROM Users WHERE (ConfirmKey = @0)", key);
//			if (numFound > 0)
//			{
//				goto restart;
//			}

//			return key;

//		}

//#endregion

//	}


	public enum ConfirmKeyStatus
	{
		Success = 1,
		NotFound = 2,
		AlreadyConfirmed = 3,
		Expired = 4,
	}

	public enum UserMembershipValidationStatus
	{
		Success = 0,
		CredentialsInvalid = 1,
		AwaitingConfirmation = 2,
		Disabled = 3,
		InconsistentResults = 4
	}

}

