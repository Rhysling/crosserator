CREATE VIEW dbo.CrossCount
AS
SELECT DISTINCT
	p.PlantId,
	ISNULL(Count(c.CrossId), 0) AS ItemCount

FROM
	Plants p

	LEFT JOIN Crosses c
  ON p.PlantId = c.SeedPlantId

WHERE
 (c.IsDeleted = 0)

GROUP BY
 p.PlantId;