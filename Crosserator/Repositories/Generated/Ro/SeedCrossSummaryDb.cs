using System;
using System.Collections.Generic;
using System.Linq;
using NPoco;
using Crosserator.Models;
using Crosserator.Models.Core;
using Crosserator.Models.ViewModels;
using Crosserator.Repositories.Core;

namespace Crosserator.Repositories
{
	public class SeedCrossSummaryDb : RepositoryBase
	{
		public SeedPollenListVM FilteredList(PlantListFilter filter, int userId)
		{
			int ROW_LIMIT = 400;

			var sql = new System.Text.StringBuilder();

			sql.Append($@"SELECT TOP {ROW_LIMIT} [GenusId]
				,[UserId]
				,[SeedPlantId]
				,[SeedPlantName]
				,[PlantStatusId]
				,[SeedPlantPictureIds]
				,[PollenPlantPictureIds]
				,[SeedPlantPollenCount]
				,[CrossId]
				,[PollenPlantId]
				,[PollenPlantName]
				,[CrossNumberYear]
				,[CrossNumber]
				,[CrossDate]
				,[ThreadColor]
				,[IsFailed]
				FROM [dbo].[SeedCrossSummary] ");

			// WHERE
			List<string> withClauses = new List<string>();

			// GenusId
			withClauses.Add($"(GenusId = {filter.GenusId})");

			// UserId
			withClauses.Add($"(UserId = {userId})");

			// Filter on Name
			if (!String.IsNullOrWhiteSpace(filter.PlantNameLike))
				withClauses.Add($"(SeedPlantName LIKE '{filter.PlantNameLike}%')");

			// Status
			if (filter.Status > 0)
				withClauses.Add($"(PlantStatusId = {filter.Status})");

			// Include Failed
			if (!filter.IncludeFailed)
				withClauses.Add("((IsFailed = 0) OR (IsFailed IS NULL))");


			//sql.Append("FROM [dbo].[SeedCrossSummary] ");

			if (withClauses.Any())
			{
				sql.Append("WHERE " + UtilitiesMaster.Sql.MakeSql.JoinClausesWith("AND", withClauses.ToArray<string>()));
			}

			sql.Append("ORDER BY SeedPlantName, PollenPlantName, CrossDate;");


			var lst = db.Fetch<SeedCrossSummary>(sql.ToString());


			// Map to SeedSummaryDTO
			int ic = lst.Count;

			var vm = new SeedPollenListVM { IsRowLimited = (ic == ROW_LIMIT) };

			var ssl = new List<SeedPlantSummary>();

			int i, sid = 0;
			SeedPlantSummary ss = new SeedPlantSummary();
			DateTime minDate = new DateTime(1920, 1, 1);

			for (i = 0; i < ic; i += 1)
			{
				if (lst[i].SeedPlantId != sid)
				{
					if (i > 0)
						ssl.Add(ss);

					ss = new SeedPlantSummary
					{
						GenusId = lst[i].GenusId,
						PlantId = lst[i].SeedPlantId,
						PlantName = lst[i].SeedPlantName,
						PlantStatusId = lst[i].PlantStatusId,
						PictureIds = lst[i].SeedPlantPictureIds,
						PollenCount = lst[i].SeedPlantPollenCount
					};

					if (lst[i].CrossId.HasValue)
					{
						ss.CrossSummaries = new List<CrossSummary> {
							new CrossSummary {
								CrossId = lst[i].CrossId ?? 0,
								SeedPlantId = lst[i].SeedPlantId,
								PollenPlantId = lst[i].PollenPlantId ?? 0,
								PollenPlantName = lst[i].PollenPlantName,
								PollenPlantPictureIds = lst[i].PollenPlantPictureIds,
								CrossNumberYear = lst[i].CrossNumberYear ?? 0,
								CrossNumber = lst[i].CrossNumber ?? 0,
								CrossDate = lst[i].CrossDate ?? new DateTime(1900, 1, 1),
								ThreadColor = lst[i].ThreadColor,
								IsFailed = lst[i].IsFailed ?? false
							}
						};
					}

					sid = lst[i].SeedPlantId;
				}
				else
				{
					ss.CrossSummaries.Add(new CrossSummary {
						CrossId = lst[i].CrossId ?? 0,
						SeedPlantId = lst[i].SeedPlantId,
						PollenPlantId = lst[i].PollenPlantId ?? 0,
						PollenPlantName = lst[i].PollenPlantName,
						PollenPlantPictureIds = lst[i].PollenPlantPictureIds,
						CrossNumberYear = lst[i].CrossNumberYear ?? 0,
						CrossNumber = lst[i].CrossNumber ?? 0,
						CrossDate = lst[i].CrossDate ?? new DateTime(1900, 1, 1),
						ThreadColor = lst[i].ThreadColor,
						IsFailed = lst[i].IsFailed ?? false
					});
				}

				if (i == (ic - 1))
					ssl.Add(ss);
			}

			vm.SeedSummaries = ssl;
			return vm;
		}



		public List<SeedCrossSummary> ForPollenPlant(int pollenPlantId)
		{
			return db.Fetch<SeedCrossSummary>("WHERE (PollenPlantId = @0) ORDER BY SeedPlantName;", pollenPlantId);
		}

	}
}
