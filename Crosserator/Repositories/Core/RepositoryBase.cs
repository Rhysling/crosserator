using System;
using Microsoft.Data.SqlClient;
using NPoco;

namespace Crosserator.Repositories.Core
{
	public abstract class RepositoryBase : IDisposable
	{
		protected NPoco.Database db = new NPoco.Database(Services.AppSettings.ConnectionString, DatabaseType.SqlServer2012, SqlClientFactory.Instance);
		bool _disposed = false;

		public void Dispose()
		{
			Dispose(true);
			GC.SuppressFinalize(this);
		}

		~RepositoryBase()
		{
			Dispose(false);
		}

		protected virtual void Dispose(bool disposing)
		{
			if (_disposed)
				return;

			if (disposing)
			{
				// free other managed objects that implement, IDisposable only

				if (db != null)
					db.Dispose();
			}

			// Release any unmanaged objects. Set the object references to null
			db = null;

			_disposed = true;
		}
	}
}