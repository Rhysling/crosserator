CREATE TABLE [dbo].[Plants] (
    [PlantId]       INT           IDENTITY (1, 1) NOT NULL,
    [UserId]        INT           NOT NULL,
    [PlantName]     VARCHAR (255) NOT NULL,
    [GenusId]       INT           NOT NULL,
    [Photo]         VARCHAR (255) NULL,
    [Origin]        VARCHAR (255) NULL,
    [Sepals]        VARCHAR (255) NULL,
    [Reverse]       VARCHAR (255) NULL,
    [Nectaries]     VARCHAR (255) NULL,
    [Other]         VARCHAR (255) NULL,
    [FormId]        INT           CONSTRAINT [DF_Plants_FormId] DEFAULT ((0)) NOT NULL,
    [FormNote]      VARCHAR (255) NULL,
    [Foliage]       VARCHAR (255) NULL,
    [Notes]         VARCHAR (255) NULL,
    [AcquiredFrom]  VARCHAR (255) NULL,
    [AcquiredDate]  DATE          CONSTRAINT [DF_Plants_AcquiredDate] DEFAULT ('1/1/1900') NOT NULL,
    [CreateDate]    DATETIME      CONSTRAINT [DF_Plants_CreateDate] DEFAULT ('1/1/1900') NOT NULL,
    [ModifiedDate]  DATETIME      CONSTRAINT [DF_Plants_ModifiedDate] DEFAULT ('1/1/1900') NOT NULL,
    [PlantStatusId] INT           NOT NULL,
    [IsDeleted]     BIT           NOT NULL,
    CONSTRAINT [PK_Plants] PRIMARY KEY CLUSTERED ([PlantId] ASC),
    CONSTRAINT [FK_Plants_AspNetUsers] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AspNetUsers] ([Id]),
    CONSTRAINT [FK_Plants_GeneraEnum] FOREIGN KEY ([GenusId]) REFERENCES [dbo].[GeneraEnum] ([Id]),
    CONSTRAINT [FK_Plants_PlantFormEnum] FOREIGN KEY ([FormId]) REFERENCES [dbo].[PlantFormEnum] ([Id]),
    CONSTRAINT [FK_Plants_PlantStatusEnum] FOREIGN KEY ([PlantStatusId]) REFERENCES [dbo].[PlantStatusEnum] ([Id])
);




GO
CREATE NONCLUSTERED INDEX [IX_Plants_GenusId]
    ON [dbo].[Plants]([GenusId] ASC);


GO
CREATE NONCLUSTERED INDEX [IX_Plants_PlantName]
    ON [dbo].[Plants]([PlantName] ASC);


GO
CREATE NONCLUSTERED INDEX [IX_Plants_PlantStatusId]
    ON [dbo].[Plants]([PlantStatusId] ASC);

