CREATE TABLE [dbo].[PlantPictures] (
    [Id]        INT IDENTITY (1, 1) NOT NULL,
    [PlantId]   INT NOT NULL,
    [IsDeleted] BIT CONSTRAINT [DF_PlantPictures_IsDeleted] DEFAULT ((0)) NOT NULL,
    CONSTRAINT [PK_PlantPictures] PRIMARY KEY CLUSTERED ([Id] ASC),
    CONSTRAINT [FK_PlantPictures_Plants] FOREIGN KEY ([PlantId]) REFERENCES [dbo].[Plants] ([PlantId])
);


GO
CREATE NONCLUSTERED INDEX [IX_PlantPictures_PlantId]
    ON [dbo].[PlantPictures]([PlantId] ASC);

