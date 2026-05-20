CREATE TABLE [dbo].[AuditLogs] (
    [Id]         INT            IDENTITY(1,1) NOT NULL,
    [UserId]     INT            NULL,
    [Action]     NVARCHAR(100)  NOT NULL,
    [EntityType] NVARCHAR(100)  NOT NULL,
    [EntityId]   INT            NULL,
    [Details]    NVARCHAR(MAX)  NULL,
    [IpAddress]  NVARCHAR(100)  NULL,
    [CreatedAt]  DATETIME2      NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AuditLogs_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AppUsers] ([Id])
);
