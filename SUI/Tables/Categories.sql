CREATE TABLE [dbo].[Categories] (
    [Id]          INT           IDENTITY(1,1) NOT NULL,
    [Name]        NVARCHAR(150) NOT NULL,
    [Description] NVARCHAR(500) NULL,
    [IsActive]    BIT           NOT NULL DEFAULT 1,
    [CreatedAt]   DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Categories] PRIMARY KEY ([Id])
);
