CREATE FUNCTION dbo.fnPlantPicturesArray_ByPlant
	(
		@PlantId as int
	)
	RETURNS varchar(1023)
AS
BEGIN
	DECLARE @List varchar(1023)	
	SET @List = ''

	SELECT
		@List = @List + CAST(Id AS varchar(10)) + ',' 

	FROM
		dbo.PlantPictures

	WHERE
		(PlantId = @PlantId) AND
		(IsDeleted = 0)

	ORDER BY Id

	--trim off extra comma at end
	IF (@List <> '')
	SET @List = LEFT(@List, LEN(@List) - 1)
	
	RETURN @List
	
END