
CREATE VIEW [dbo].[SeedPlantSummary]
AS
SELECT
	sp.GenusId,
	sp.PlantId,
	sp.PlantName,
	sp.PlantStatusId,
	dbo.fnPlantPicturesArray_ByPlant(sp.PlantId) AS PictureIds,
	ISNULL(PollenCount.ItemCount, 0) AS PollenCount,
	sp.CreateDate,
	sp.ModifiedDate

FROM
	Plants sp

	LEFT OUTER JOIN PollenCount
	 ON sp.PlantId = PollenCount.PlantId;