using System;
using System.Collections.Generic;
using System.Linq;
using NPoco;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Models.ViewModels;

namespace Crosserator.Repositories
{
	public class PlantListVmDb
	{
		private NPoco.Database db = new NPoco.Database(Services.AppSettings.ConnectionString, DatabaseType.SqlServer2008);

		public List<SeedPlantSummary> GetFilteredSummaryList(PlantListFilter filter)
		{
			var sql = new System.Text.StringBuilder();

			// WHERE
			List<string> withClauses = new List<string>();

			// GenusId
			withClauses.Add(String.Format("(GenusId = {0})", filter.GenusId));

			// Filter on Name
			if (!String.IsNullOrWhiteSpace(filter.PlantNameLike))
				withClauses.Add(String.Format("(PlantName LIKE '{0}%')", UtilitiesMaster.TextClean.Escapes.EscapeForSql(filter.PlantNameLike)));

			// Status
			if (filter.Status > 0)
				withClauses.Add(String.Format("(PlantStatusId = {0})", filter.Status));


			if (withClauses.Any())
			{
				sql.Append("WHERE " + UtilitiesMaster.Sql.MakeSql.JoinClausesWith("AND", withClauses.ToArray<string>()));
			}

			sql.Append("ORDER BY PlantName;");

			var seedPlantList = db.Fetch<SeedPlantSummary>(sql.ToString());


			if (seedPlantList.Any())
			{
				withClauses = new List<string>();

				withClauses.Add(String.Format("(SeedPlantId IN ({0}))", String.Join(",", seedPlantList.Select(a => a.PlantId).ToArray())));

				// Include Failed
				if (!filter.IncludeFailed)
					withClauses.Add("((IsFailed = 0) OR (IsFailed IS NULL))");

				var crossList = db.Fetch<CrossSummary>("WHERE " + UtilitiesMaster.Sql.MakeSql.JoinClausesWith("AND", withClauses.ToArray<string>()));

				if (crossList.Any())
				{
					int i, ic = seedPlantList.Count;

					for (i=0; i < ic; i += 1)
					{
						seedPlantList[i].CrossSummaries = crossList.Where(a => a.SeedPlantId == seedPlantList[i].PlantId).OrderBy(a => a.PollenPlantName).ToList();
					}
				}
			}

			return seedPlantList;
		}

	}
}
