
CREATE VIEW [dbo].[SeedCrossSummary]
AS
SELECT
	sp.GenusId,
	sp.UserId,
	sp.PlantId AS SeedPlantId,
	sp.PlantName AS SeedPlantName,
	sp.PlantStatusId,
	dbo.fnPlantPicturesArray_ByPlant(sp.PlantId) AS SeedPlantPictureIds,
	dbo.fnPlantPicturesArray_ByPlant(cc.PollenPlantId) AS PollenPlantPictureIds,
	ISNULL(PollenCount.ItemCount, 0) AS SeedPlantPollenCount,
	cc.CrossId,
	cc.PollenPlantId,
	cc.PollenPlantName,
	cc.CrossNumberYear,
	cc.CrossNumber,
	cc.CrossDate,
	cc.ThreadColor,
	cc.IsFailed

FROM
	Plants AS sp

	LEFT OUTER JOIN
	(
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

		INNER JOIN Plants pp
		ON (c.PollenPlantId = pp.PlantId)
	 
	 WHERE
		(c.IsDeleted = 0)
	) cc
	ON sp.PlantId = cc.SeedPlantId

	LEFT OUTER JOIN PollenCount
	ON sp.PlantId = PollenCount.PlantId

WHERE
	(sp.IsDeleted = 0)

