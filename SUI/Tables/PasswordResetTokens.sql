CREATE TABLE [dbo].[PasswordResetTokens] (
    [Id]        INT           IDENTITY(1,1) NOT NULL,
    [UserId]    INT           NOT NULL,
    [TokenHash] NVARCHAR(500) NOT NULL,
    [ExpiresAt] DATETIME2     NOT NULL,
    [UsedAt]    DATETIME2     NULL,
    [CreatedAt] DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_PasswordResetTokens] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_PasswordResetTokens_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AppUsers] ([Id])
);
