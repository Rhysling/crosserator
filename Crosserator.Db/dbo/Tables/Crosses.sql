CREATE TABLE [dbo].[Crosses] (
    [CrossId]         INT           IDENTITY (1, 1) NOT NULL,
    [SeedPlantId]     INT           NOT NULL,
    [PollenPlantId]   INT           NOT NULL,
    [CrossNumberYear] INT           NOT NULL,
    [CrossNumber]     INT           NOT NULL,
    [CrossDate]       DATE          NOT NULL,
    [ThreadColor]     VARCHAR (255) NULL,
    [CrossNotes]      VARCHAR (255) NULL,
    [OutcomeNotes]    VARCHAR (255) NULL,
    [IsFailed]        BIT           NOT NULL,
    [IsDeleted]       BIT           NOT NULL,
    [CreateDate]      DATETIME      CONSTRAINT [DF_Crosses_CreateDate] DEFAULT ('1/1/1900') NOT NULL,
    [ModifiedDate]    DATETIME      CONSTRAINT [DF_Crosses_ModifiedDate] DEFAULT ('1/1/1900') NOT NULL,
    CONSTRAINT [PK_Crosses] PRIMARY KEY CLUSTERED ([CrossId] ASC),
    CONSTRAINT [FK_Crosses_CrossNumberYearEnum] FOREIGN KEY ([CrossNumberYear]) REFERENCES [dbo].[CrossNumberYearEnum] ([Id]),
    CONSTRAINT [FK_Crosses_Plants_PollenPlantId] FOREIGN KEY ([PollenPlantId]) REFERENCES [dbo].[Plants] ([PlantId]),
    CONSTRAINT [FK_Crosses_Plants_SeedPlantId] FOREIGN KEY ([SeedPlantId]) REFERENCES [dbo].[Plants] ([PlantId])
);


GO
CREATE NONCLUSTERED INDEX [IX_Crosses_CrossNumberYear_CrossNumber]
    ON [dbo].[Crosses]([CrossNumberYear] ASC, [CrossNumber] ASC);

