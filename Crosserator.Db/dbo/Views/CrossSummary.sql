
CREATE VIEW [dbo].[CrossSummary]
AS
SELECT
	c.CrossId,
	c.SeedPlantId,
	c.PollenPlantId,
	pp.PlantName AS PollenPlantName,
	dbo.fnPlantPicturesArray_ByPlant(pp.PlantId) AS PollenPlantPictureIds,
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