CREATE TABLE [dbo].[Entries] (
    [Id]           INT            IDENTITY(1,1) NOT NULL,
    [Name]         NVARCHAR(150)  NOT NULL,
    [Description]  NVARCHAR(1000) NULL,
    [LogoUrl]      NVARCHAR(1000) NULL,
    [TargetUrl]    NVARCHAR(2000) NOT NULL,
    [EntryType]    NVARCHAR(50)   NOT NULL,
    [DepartmentId] INT            NOT NULL,
    [CategoryId]   INT            NULL,
    [IsActive]     BIT            NOT NULL DEFAULT 1,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT GETDATE(),
    [UpdatedAt]    DATETIME2      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Entries] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Entries_Department] FOREIGN KEY ([DepartmentId]) REFERENCES [dbo].[Departments] ([Id]),
    CONSTRAINT [FK_Entries_Category] FOREIGN KEY ([CategoryId]) REFERENCES [dbo].[Categories] ([Id])
);
