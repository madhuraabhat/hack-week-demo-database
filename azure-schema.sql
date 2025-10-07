-- Azure SQL Database Schema for Reports
-- Converted from SQLite

-- Drop table if exists (for re-runs)
IF OBJECT_ID('dbo.Reports', 'U') IS NOT NULL 
    DROP TABLE dbo.Reports;
GO

-- Create Reports table
CREATE TABLE Reports (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Title NVARCHAR(255) NOT NULL,
    Description NVARCHAR(MAX),
    Author NVARCHAR(100),
    Modified_Date DATETIME2 DEFAULT GETDATE(),
    Created_Date DATETIME2 DEFAULT GETDATE(),
    Category NVARCHAR(50),
    Status NVARCHAR(20) DEFAULT 'Active',
    Icon NVARCHAR(50)
);
GO

-- Create index for common queries
CREATE INDEX IX_Reports_Status ON Reports(Status);
CREATE INDEX IX_Reports_Author ON Reports(Author);
CREATE INDEX IX_Reports_Category ON Reports(Category);
GO
