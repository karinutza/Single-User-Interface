CREATE TABLE [dbo].[RefreshTokens] (
    [Id]        INT           IDENTITY(1,1) NOT NULL,
    [UserId]    INT           NOT NULL,
    [TokenHash] NVARCHAR(500) NOT NULL,
    [ExpiresAt] DATETIME2     NOT NULL,
    [RevokedAt] DATETIME2     NULL,
    [CreatedAt] DATETIME2     NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_RefreshTokens_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AppUsers] ([Id])
);
