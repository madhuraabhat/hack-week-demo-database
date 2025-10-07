-- Insert existing data into Azure SQL Database
-- Run this AFTER creating the schema

SET IDENTITY_INSERT Reports ON;
GO

INSERT INTO Reports (Id, Title, Description, Author, Category, Icon, Created_Date, Modified_Date, Status)
VALUES 
    (1, 'Microsoft 365 Copilot adoption', 'Accelerate adoption and help people transform their work with Microsoft 365 Copilot.', 'Viva Insights', 'Adoption', 'chart', GETDATE(), GETDATE(), 'Active'),
    (2, 'M365 Copilot Impact FY25', 'Measure the impact Microsoft 365 Copilot on your organization', 'Aadi Kapoor', 'Impact', 'impact', GETDATE(), GETDATE(), 'Active'),
    (3, 'Sales agent adoption Contoso', 'Explore the adoption of custom agents and their impact on business outcomes.', 'Allan Munger', 'Sales', 'sales', GETDATE(), GETDATE(), 'Active'),
    (4, 'Meeting effectiveness', 'Analyze meeting patterns and effectiveness across your organization', 'Madhura', 'Productivity', 'chart', GETDATE(), GETDATE(), 'Active');
GO

SET IDENTITY_INSERT Reports OFF;
GO

-- Verify data
SELECT * FROM Reports;
GO
