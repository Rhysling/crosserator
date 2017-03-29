
CREATE VIEW [dbo].[PlantDetail]
AS
SELECT
	p.[PlantId],
	p.UserId,
	[PlantName],
	[GenusId],
	[Photo],
	[Origin],
	[Sepals],
	[Reverse],
	[Nectaries],
	[Other],
	[FormId],
	[FormNote],
	[Foliage],
	[Notes],
	[AcquiredFrom],
	[AcquiredDate],
	[CreateDate],
	[ModifiedDate],
	[PlantStatusId],
	[IsDeleted],
	dbo.fnPlantPicturesArray_ByPlant(p.PlantId) AS PictureIds,
	ISNULL(cc.ItemCount, 0) AS CrossCount,
	ISNULL(pc.ItemCount, 0) AS PollenCount

FROM
	dbo.Plants p

	LEFT OUTER JOIN dbo.CrossCount cc
	ON (p.PlantId = cc.PlantId)

	LEFT OUTER JOIN dbo.PollenCount pc
	ON (p.PlantId = pc.PlantId);