


CREATE VIEW [dbo].[SeedListSummary]
AS
SELECT
	sp.GenusId,
	sp.UserId,
	sp.PlantId,
	sp.PlantName,
	sp.PlantStatusId,
	dbo.fnPlantPicturesArray_ByPlant(sp.PlantId) AS PictureIds,
	ISNULL(pc.ItemCount, 0) AS PollenCount

FROM
	Plants AS sp

	LEFT OUTER JOIN PollenCount pc
	ON (sp.PlantId = pc.PlantId)

WHERE
	(sp.IsDeleted = 0)