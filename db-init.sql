-- Create database if it doesn't exist, then wipe and recreate all objects
USE master;
GO
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'single_user_interface_db')
    CREATE DATABASE single_user_interface_db;
GO
USE single_user_interface_db;
GO

-- Drop all tables in reverse FK dependency order
IF OBJECT_ID('dbo.AuditLogs',            'U') IS NOT NULL DROP TABLE dbo.AuditLogs;
IF OBJECT_ID('dbo.FavoriteEntries',       'U') IS NOT NULL DROP TABLE dbo.FavoriteEntries;
IF OBJECT_ID('dbo.EntryUsageLogs',        'U') IS NOT NULL DROP TABLE dbo.EntryUsageLogs;
IF OBJECT_ID('dbo.Entries',              'U') IS NOT NULL DROP TABLE dbo.Entries;
IF OBJECT_ID('dbo.PasswordResetTokens',  'U') IS NOT NULL DROP TABLE dbo.PasswordResetTokens;
IF OBJECT_ID('dbo.RefreshTokens',        'U') IS NOT NULL DROP TABLE dbo.RefreshTokens;
IF OBJECT_ID('dbo.AppUsers',             'U') IS NOT NULL DROP TABLE dbo.AppUsers;
IF OBJECT_ID('dbo.Categories',           'U') IS NOT NULL DROP TABLE dbo.Categories;
IF OBJECT_ID('dbo.Departments',          'U') IS NOT NULL DROP TABLE dbo.Departments;
GO

CREATE TABLE Departments (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    Name NVARCHAR(150) NOT NULL,
    Description NVARCHAR(500) NULL,
    ImageUrl NVARCHAR(1000) NULL,
    ImageData VARBINARY(MAX) NULL,
    ImageContentType NVARCHAR(100) NULL,

    ParentDepartmentId INT NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Departments_Parent
        FOREIGN KEY (ParentDepartmentId) REFERENCES Departments(Id)
);

CREATE TABLE AppUsers (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    UserRole NVARCHAR(50) NOT NULL DEFAULT 'user',
    JobTitle NVARCHAR(255) NULL,
    PhoneNumber NVARCHAR(50) NULL,
    DepartmentId INT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    EmailVerified BIT NOT NULL DEFAULT 0,
    LastLoginAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AppUsers_Department
        FOREIGN KEY (DepartmentId) REFERENCES Departments(Id)
);

CREATE TABLE RefreshTokens (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    UserId INT NOT NULL,

    TokenHash NVARCHAR(500) NOT NULL,

    ExpiresAt DATETIME2 NOT NULL,
    RevokedAt DATETIME2 NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_RefreshTokens_User
        FOREIGN KEY (UserId) REFERENCES AppUsers(Id)
);

CREATE TABLE PasswordResetTokens (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    UserId INT NOT NULL,

    TokenHash NVARCHAR(500) NOT NULL,

    ExpiresAt DATETIME2 NOT NULL,
    UsedAt DATETIME2 NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_PasswordResetTokens_User
        FOREIGN KEY (UserId) REFERENCES AppUsers(Id)
);

CREATE TABLE AuditLogs (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    UserId INT NULL,

    Action NVARCHAR(100) NOT NULL,

    EntityType NVARCHAR(100) NOT NULL,
    EntityId INT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_AuditLogs_User
        FOREIGN KEY (UserId) REFERENCES AppUsers(Id)
);

CREATE TABLE Categories (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    Name NVARCHAR(150) NOT NULL,
    Description NVARCHAR(500) NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE()
);

CREATE TABLE Entries (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    Name NVARCHAR(150) NOT NULL,

    Description NVARCHAR(1000) NULL,

    LogoUrl NVARCHAR(1000) NULL,

    LogoData VARBINARY(MAX) NULL,
    LogoContentType NVARCHAR(100) NULL,

    TargetUrl NVARCHAR(2000) NOT NULL,

    DepartmentId INT NOT NULL,
    CategoryId INT NULL,

    IsActive BIT NOT NULL DEFAULT 1,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),
    UpdatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Entries_Department
        FOREIGN KEY (DepartmentId) REFERENCES Departments(Id),

    CONSTRAINT FK_Entries_Category
        FOREIGN KEY (CategoryId) REFERENCES Categories(Id)
);

CREATE TABLE FavoriteEntries (
    UserId INT NOT NULL,
    EntryId INT NOT NULL,

    CreatedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    PRIMARY KEY (UserId, EntryId),

    CONSTRAINT FK_FavoriteEntries_User
        FOREIGN KEY (UserId) REFERENCES AppUsers(Id),

    CONSTRAINT FK_FavoriteEntries_Entry
        FOREIGN KEY (EntryId) REFERENCES Entries(Id)
);

CREATE TABLE EntryUsageLogs (
    Id INT IDENTITY(1,1) PRIMARY KEY,

    EntryId INT NOT NULL,
    UserId INT NULL,

    OpenedAt DATETIME2 NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_EntryUsageLogs_Entry
        FOREIGN KEY (EntryId) REFERENCES Entries(Id),

    CONSTRAINT FK_EntryUsageLogs_User
        FOREIGN KEY (UserId) REFERENCES AppUsers(Id)
);

CREATE INDEX IX_EntryUsageLogs_EntryId_OpenedAt
    ON EntryUsageLogs (EntryId, OpenedAt DESC);

CREATE INDEX IX_EntryUsageLogs_UserId_OpenedAt
    ON EntryUsageLogs (UserId, OpenedAt DESC);

-- Default admin — change password immediately after first login
-- admin@example.com / ChangeMe123!
INSERT INTO AppUsers (Email, PasswordHash, FirstName, LastName, UserRole, IsActive, EmailVerified) VALUES
('admin@example.com', '$2b$10$/abe3GU2jxK65Dswu1SHoOOeohMEIv8qOF4Ttm0u7p.Ftlvkdi.3K', 'Admin', 'User', 'admin', 1, 1);
