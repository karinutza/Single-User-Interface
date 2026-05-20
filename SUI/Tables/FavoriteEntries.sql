CREATE TABLE [dbo].[FavoriteEntries] (
    [UserId]    INT       NOT NULL,
    [EntryId]   INT       NOT NULL,
    [CreatedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_FavoriteEntries] PRIMARY KEY ([UserId], [EntryId]),
    CONSTRAINT [FK_FavoriteEntries_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AppUsers] ([Id]),
    CONSTRAINT [FK_FavoriteEntries_Entry] FOREIGN KEY ([EntryId]) REFERENCES [dbo].[Entries] ([Id])
);
