

CREATE VIEW [dbo].[CrossListSummary]
AS
SELECT
	c.CrossId,
	c.SeedPlantId,
	c.PollenPlantId,
	pp.PlantName AS PollenPlantName,
	c.CrossNumberYear,
	c.CrossNumber,
	c.CrossDate,
	c.ThreadColor,
	c.IsFailed

FROM
	Crosses c

	INNER JOIN Plants sp
	ON (c.SeedPlantId = sp.PlantId)

	INNER JOIN Plants pp
	ON (c.PollenPlantId = pp.PlantId)

WHERE
	(c.IsDeleted = 0) AND
	(sp.IsDeleted = 0)