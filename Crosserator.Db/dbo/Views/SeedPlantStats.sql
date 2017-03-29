


CREATE VIEW [dbo].[SeedPlantStats]
AS
SELECT
	p.UserId,
	p.GenusId,
	g.Name AS Genus,

	sum(
	CASE
		WHEN (s.Id = 1) THEN 1 ELSE 0
	END
	) AS Live,
	
	sum(
	CASE
		WHEN (s.Id = 2) THEN 1 ELSE 0
	END
	) AS Sold,
	
	sum(
	CASE
		WHEN (s.Id = 3) THEN 1 ELSE 0
	END
	) AS Dead,

	sum(
	CASE
		WHEN (s.Id = 1) THEN isnull(pp.PicCount, 0) ELSE 0
	END
	) AS LivePics,
	
	sum(
	CASE
		WHEN (s.Id = 2) THEN isnull(pp.PicCount, 0) ELSE 0
	END
	) AS SoldPics,
	
	sum(
	CASE
		WHEN (s.Id = 3) THEN isnull(pp.PicCount, 0) ELSE 0
	END
	) AS DeadPics

FROM
	Plants AS p

	LEFT OUTER JOIN
	(
		SELECT
			x.PlantId,
			COUNT(x.Id) AS PicCount
		FROM
			PlantPictures x
		WHERE
			(x.IsDeleted = 0)
		GROUP BY
			x.PlantId
	) pp
	ON (p.PlantId = pp.PlantId)

	LEFT OUTER JOIN GeneraEnum g
	ON (p.GenusId = g.Id)

	LEFT OUTER JOIN PlantStatusEnum s
	ON (p.PlantStatusId = s.Id)

WHERE
	(p.IsDeleted = 0)

GROUP BY
	p.UserId,
	p.GenusId,
	g.Name;