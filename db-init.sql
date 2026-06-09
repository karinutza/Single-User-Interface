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

-- Test users (2 admins, 2 basic users)
-- admin1@example.com  / Admin@123!
-- admin2@example.com  / Admin@456!
-- user1@example.com   / User@123!
-- user2@example.com   / User@456!
INSERT INTO AppUsers (Email, PasswordHash, FirstName, LastName, UserRole, IsActive, EmailVerified) VALUES
('admin1@example.com', '$2b$10$1SjgMr57pCWlKv01mV4FPuVNGSZyADRX/cEziHPPyaQyVc2fcpSVu', 'Alice',   'Admin', 'admin', 1, 1),
('admin2@example.com', '$2b$10$NpumUdJjQ9Fo1yCGAo1vzuLyHaVw5Z3p7Hvs1q223nBYHyuH/52KW', 'Bob',     'Admin', 'admin', 1, 1),
('user1@example.com',  '$2b$10$YdqYV8evFdpDukNXfcLNo.BXRSKLdvAVNpn3T5V/aOAH01noZfY1u', 'Charlie', 'User',  'user',  1, 1),
('user2@example.com',  '$2b$10$8gaEHkhwD6XIU3X.X/tNq.K.fdv5zK07q30Gy6BLcTuSxl2mzdCny', 'Diana',   'User',  'user',  1, 1);

-- Departments (top-level, Ids 1–11)
INSERT INTO Departments (Name, Description, ImageUrl, IsActive) VALUES
('Materials',    'Procurement, inbound/outbound logistics, inventory and supplier management.',          'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop&q=60', 1),  -- 1
('Quality',      'Quality assurance, corrective actions, audits and compliance processes.',              'https://images.unsplash.com/photo-1581092921461-eab62e97a780?w=400&h=300&fit=crop&q=60', 1),  -- 2
('Engineering',  'Equipment maintenance, process engineering, monitoring and technical documentation.', 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=400&h=300&fit=crop&q=60', 1),  -- 3
('Finance',      'Invoicing, financial reporting and accounting operations.',                            'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=300&fit=crop&q=60', 1),  -- 4
('HR',           'Payroll, personnel administration and employee records.',                              'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=400&h=300&fit=crop&q=60', 1),  -- 5
('CI',           'Continuous improvement initiatives, cost reduction tracking and KPIs.',               'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop&q=60', 1),  -- 6
('Production',   'Manufacturing operations, client-specific lines and production reporting.',            'https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?w=400&h=300&fit=crop&q=60', 1),  -- 7
('IT',           'Infrastructure, security, access control, helpdesk and IT asset management.',         'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&h=300&fit=crop&q=60', 1),  -- 8
('General',      'Cross-departmental tools, e-learning platforms and shared applications.',             'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&h=300&fit=crop&q=60', 1),  -- 9
('HSE',          'Health, safety and environmental compliance, risk management and reporting.',          'https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=400&h=300&fit=crop&q=60', 1);  -- 10

-- Production subdepartments (Ids 11–12, ParentDepartmentId = 7)
INSERT INTO Departments (Name, ParentDepartmentId, IsActive) VALUES
('Production', 7, 1),  -- 11  (client list layer)
('Reporting',  7, 1);  -- 12

-- Production clients (Ids 13–21, ParentDepartmentId = 11)
INSERT INTO Departments (Name, ParentDepartmentId, IsActive) VALUES
('GRUNDFOS', 11, 1),  -- 13
('ISKRA', 11, 1),     -- 14
('SAGINAW', 11, 1),   -- 15
('TRW', 11, 1),       -- 16
('NES', 11, 1),       -- 17
('MITEK', 11, 1),     -- 18
('TRANE', 11, 1),     -- 19
('EBC', 11, 1),       -- 20
('HMS', 11, 1);       -- 21


-- Categories (Ids 1–3)
INSERT INTO Categories (Name, Description, IsActive) VALUES
('Cloud', 'Cloud and internally-hosted web applications',   1),  -- 1
('Local', 'Applications installed locally on the machine', 1),  -- 2
('KE Internal', 'Internal KE applications',               1);  -- 3

-- Entries
INSERT INTO Entries (Name, Description, LogoUrl, TargetUrl, DepartmentId, CategoryId, IsActive) VALUES
-- Materials (DepartmentId = 1, Cloud = 1, Local = 2)
('QCLot',
 N'Platformă cloud pentru organizarea și planificarea transporturilor inbound/outbound, declararea UIT, raportare Intrastat și gestionarea logisticii.',
 'https://www.qclot.com/Content/Img/logo.png', 'https://qclot.com/', 1, 1, 1),
('Jidoka',
 N'Aplicație locală pentru comunicarea și automatizarea fluxului de materiale între depozit și SMT.',
 'https://img.icons8.com/color/96/000000/automation.png', 'http://jidoka.local/', 1, 2, 1),
('Quote Win',
 N'Aplicație cloud utilizată pentru managementul ofertelor și procesul de quotation.',
 'https://img.icons8.com/color/96/000000/quote.png', 'https://quotewin.com/', 1, 1, 1),
('Silicon Labs',
 N'Platformă cloud pentru documentație tehnică, descrieri de componente electronice și identificarea de alternative.',
 'https://www.silabs.com/documents/public/logos/silabs-logo-white.svg', 'https://www.silabs.com/', 1, 1, 1),

-- Quality (DepartmentId = 2)
('Intelex',
 N'Aplicație cloud pentru managementul acțiunilor corective/preventive și procese de calitate.',
 'https://www.intelex.com/Shared/Images/Intelex-Logo-Primary-Inline.svg', 'https://www.intelex.com/', 2, 1, 1),
('SAP PLM7',
 N'Modul SAP utilizat pentru gestionarea documentației de produs și lifecycle management.',
 'https://www.sap.com/content/dam/site/about/logos/sap-logo.svg', 'https://sap.keint.com/', 2, 2, 1),

-- Engineering (DepartmentId = 3)
('Room Alert',
 N'Aplicație cloud pentru monitorizarea temperaturii și umidității în zone critice.',
 'https://www.roomalert.com/images/ra-logo.png', 'https://www.roomalert.com/', 3, 1, 1),
('CMMS',
 N'Aplicație locală pentru managementul mentenanței echipamentelor și lucrărilor de service.',
 'https://img.icons8.com/color/96/000000/maintenance.png', 'http://cmms.local/', 3, 2, 1),
('Minitab',
 N'Software utilizat pentru analize statistice și controlul proceselor.',
 'https://www.minitab.com/-/media/project/minitab/minitab-images/shared/logos/minitab-logo.svg', 'https://www.minitab.com/', 3, 2, 1),
('Fuji Monitor',
 N'Aplicație locală pentru monitorizarea și analiza datelor de producție provenite de la echipamentele Fuji.',
 'https://img.icons8.com/color/96/000000/monitoring.png', 'http://fuji.local/', 3, 2, 1),

-- Finance (DepartmentId = 4)
('E-Factura',
 N'Sistem local utilizat pentru gestionarea și procesarea facturilor electronice conform cerințelor ANAF.',
 'https://img.icons8.com/color/96/000000/invoice.png', 'https://www.anaf.ro/', 4, 2, 1),

-- HR (DepartmentId = 5)
('WebSal',
 N'Aplicație locală pentru administrarea salariilor și datelor de payroll.',
 'https://img.icons8.com/color/96/000000/salary.png', 'http://websal.local/', 5, 2, 1),
('GlobalSal',
 N'Aplicație locală pentru procesarea salariilor și raportări HR.',
 'https://img.icons8.com/color/96/000000/bank.png', 'http://globalsal.local/', 5, 2, 1),

-- CI (DepartmentId = 6)
('KIM-CI Tool',
 N'Instrument intern utilizat pentru raportarea și monitorizarea inițiativelor de reducere a costurilor.',
 'https://img.icons8.com/color/96/000000/analytics.png', 'http://kim-ci.keint.com/', 6, 3, 1),

-- Production (DepartmentId = 7)
('Internal Developed Apps T2',
 N'Aplicații dezvoltate intern pentru suportul proceselor de producție.',
 'https://img.icons8.com/color/96/000000/settings.png', 'http://t2-apps.keint.com/', 7, 2, 1),

-- IT (DepartmentId = 8, Cloud = 1, Local = 2, KE Internal = 3)
('Microsoft Defender',
 N'Platformă de securitate utilizată pentru protecție endpoint și managementul amenințărilor.',
 'https://img.icons8.com/color/96/000000/shield.png', 'https://www.microsoft.com/en-us/windows/comprehensive-security', 8, 1, 1),
('KnowBe4',
 N'Platformă cloud pentru simulări de phishing și training de conștientizare a securității.',
 'https://www.knowbe4.com/resource/image/knowbe4-logo.svg', 'https://www.knowbe4.com/', 8, 1, 1),
('Zoho Desk',
 N'Sistem cloud de ticketing pentru suport IT și managementul incidentelor.',
 'https://www.zohowebstatic.com/sites/zweb/en-us/zoho-logo.svg', 'https://www.zoho.com/desk/', 8, 1, 1),
('PaperCut',
 N'Aplicație pentru managementul imprimării și controlul imprimantelor.',
 'https://www.papercut.com/resource/image/papercut-logo.png', 'https://www.papercut.com/', 8, 2, 1),
('Zuchetti',
 N'Aplicație locală pentru control acces și pontaj.',
 'https://img.icons8.com/color/96/000000/access.png', 'https://www.zucchetti.com/', 8, 2, 1),
('ZkAccess',
 N'Software local pentru managementul sistemelor de control acces.',
 'https://img.icons8.com/color/96/000000/key.png', 'http://zkaccess.local/', 8, 2, 1),
('ITDB',
 N'Aplicație locală pentru inventarierea echipamentelor IT.',
 'https://img.icons8.com/color/96/000000/database.png', 'http://itdb.keint.com/', 8, 2, 1),
('phpIPAM',
 N'Platformă internă pentru documentarea și administrarea adreselor IP.',
 'https://phpipam.net/wp-content/uploads/2016/04/logo-phpipam.svg', 'http://lxs1102.kei.keint.com/', 8, 3, 1),
('Grafana',
 N'Platformă pentru vizualizarea datelor, dashboard‑uri și monitorizarea indicatorilor.',
 'https://grafana.com/grafana/images/logo.svg', 'http://nts1019:8080/d/gS8vfUmmk/', 8, 1, 1),
('Cisco AP Controller',
 N'Aplicație locală pentru managementul și configurarea punctelor de acces wireless.',
 'https://img.icons8.com/color/96/000000/wifi.png', 'http://cisco-ap.local/', 8, 2, 1),

-- General (DepartmentId = 9)
('M365 Copilot',
 N'Asistent bazat pe AI integrat în Microsoft 365 pentru suport în activități de lucru.',
 'https://img.icons8.com/color/96/000000/artificial-intelligence.png', 'https://copilot.microsoft.com/', 9, 1, 1),
('Udemy',
 N'Platformă de e-learning utilizată pentru training și dezvoltare profesională.',
 'https://www.udemy.com/staticx/udemy/images/v7/logo-udemy.svg', 'https://www.udemy.com/', 9, 1, 1),
('Workday',
 N'Platformă cloud pentru management HR, procese administrative și date de personal.',
 'https://www.workday.com/-/media/workday/images/logos/workday-logo-color.svg', 'https://www.workday.com/', 9, 1, 1),
('Ease',
 N'Aplicație cloud utilizată pentru audit intern și managementul conformității.',
 'https://img.icons8.com/color/96/000000/audit.png', 'https://ease.com/', 9, 1, 1),
('Paperless comunicare cu PLM7',
 N'Soluție internă pentru schimb de documente digitale între procese și SAP PLM7.',
 'https://img.icons8.com/color/96/000000/document.png', 'http://paperless.keint.com/', 9, 2, 1),
('Reporting tools',
 N'Set de instrumente utilizate pentru raportări operaționale și manageriale.',
 'https://img.icons8.com/color/96/000000/report.png', 'http://reporting.keint.com/', 9, 2, 1),
('Dashboard indicatori productie',
 N'Dashboard local pentru monitorizarea indicatorilor cheie de producție.',
 'https://img.icons8.com/color/96/000000/performance.png', 'http://dashboard-prod.local/', 9, 2, 1),
('Dashboard BD OEE',
 N'Dashboard local pentru monitorizarea indicatorului OEE (Overall Equipment Effectiveness).',
 'https://img.icons8.com/color/96/000000/gauge.png', 'http://dashboard-oee.local/', 9, 2, 1),
('T-II',
 N'Software local de trasabilitate pentru urmărirea produselor și componentelor în producție.',
 'https://img.icons8.com/color/96/000000/tracking.png', 'http://t-ii.local/', 9, 2, 1);
