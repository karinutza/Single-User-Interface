CREATE TABLE [dbo].[EntryUsageLogs] (
    [Id]       INT       IDENTITY(1,1) NOT NULL,
    [EntryId]  INT       NOT NULL,
    [UserId]   INT       NULL,
    [OpenedAt] DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT [PK_EntryUsageLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_EntryUsageLogs_Entry] FOREIGN KEY ([EntryId]) REFERENCES [dbo].[Entries] ([Id]),
    CONSTRAINT [FK_EntryUsageLogs_User] FOREIGN KEY ([UserId]) REFERENCES [dbo].[AppUsers] ([Id])
);
