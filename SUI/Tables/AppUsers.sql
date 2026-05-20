CREATE TABLE [dbo].[AppUsers] (
    [Id]            INT           IDENTITY(1,1) NOT NULL,
    [Email]         NVARCHAR(255) NOT NULL,
    [PasswordHash]  NVARCHAR(255) NOT NULL,
    [FirstName]     NVARCHAR(100) NOT NULL,
    [LastName]      NVARCHAR(100) NOT NULL,
    [UserRole]      NVARCHAR(50)  NOT NULL DEFAULT 'user',
    [IsActive]      BIT           NOT NULL DEFAULT 1,
    [EmailVerified] BIT           NOT NULL DEFAULT 0,
    [LastLoginAt]   DATETIME2     NULL,
    [CreatedAt]     DATETIME2     NOT NULL DEFAULT GETDATE(),
    [UpdatedAt]     DATETIME2     NOT NULL DEFAULT GETDATE(),
    [JobTitle]      NVARCHAR(100) NULL,
    [PhoneNumber]   NVARCHAR(30)  NULL,
    [DepartmentId]  INT           NULL,
    CONSTRAINT [PK_AppUsers] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AppUsers_Department] FOREIGN KEY ([DepartmentId]) REFERENCES [dbo].[Departments] ([Id])
);
