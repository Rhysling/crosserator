



CREATE VIEW [dbo].[CrossStats]
AS
SELECT
	p.UserId,
	g.Id AS GenusId,
	g.Name AS Genus,
	c.CrossNumberYear,
	sum(
		CASE
			WHEN (c.IsFailed = 0) THEN 1 ELSE 0
		END
	) AS OkCount,
	sum(
		CASE
			WHEN (c.IsFailed = 1) THEN 1 ELSE 0
		END
	) AS FailedCount

FROM
	Crosses c

	INNER JOIN Plants p
	ON (c.SeedPlantId = p.PlantId)

	INNER JOIN GeneraEnum g
	ON (p.GenusId = g.Id)

WHERE
	(c.IsDeleted = 0)

GROUP BY
	p.UserId,
	g.Id,
	g.Name,
	c.CrossNumberYear;