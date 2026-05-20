CREATE TABLE [dbo].[Departments] (
    [Id]                 INT            IDENTITY(1,1) NOT NULL,
    [Name]               NVARCHAR(150)  NOT NULL,
    [Description]        NVARCHAR(500)  NULL,
    [ParentDepartmentId] INT            NULL,
    [IsActive]           BIT            NOT NULL DEFAULT 1,
    [ImageUrl]           NVARCHAR(1000) NULL,
    [CreatedAt]          DATETIME2      NOT NULL DEFAULT GETDATE(),
    [UpdatedAt]          DATETIME2      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_Departments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Departments_Parent] FOREIGN KEY ([ParentDepartmentId]) REFERENCES [dbo].[Departments] ([Id])
);
