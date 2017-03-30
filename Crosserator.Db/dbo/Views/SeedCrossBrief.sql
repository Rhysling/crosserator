

CREATE VIEW [dbo].[SeedCrossBrief]
AS
SELECT
	c.CrossId,
	sp.GenusId,
	sp.UserId,
	sp.PlantId AS SeedPlantId,
	sp.PlantName AS SeedPlantName,
	sp.PlantStatusId AS SeedPlantStatusId,
	sps.Name AS SeedPlantStatusName,
	
	c.PollenPlantId,
	pp.PlantName AS PollenPlantName,
	pp.PlantStatusId AS PollenPlantStatusId,
	pps.Name AS PollenPlantStatusName,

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

	INNER JOIN PlantStatusEnum sps
	ON (sp.PlantStatusId = sps.Id)

	INNER JOIN PlantStatusEnum pps
	ON (pp.PlantStatusId = pps.Id)

WHERE
	(c.IsDeleted = 0)