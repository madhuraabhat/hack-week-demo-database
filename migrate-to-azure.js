import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import Database from 'better-sqlite3';
import sql from 'mssql';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// SQLite database path
const sqliteDbPath = join(__dirname, 'data', 'reports.db');

// Azure SQL configuration
const azureConfig = {
  server: process.env.AZURE_SQL_SERVER,
  database: process.env.AZURE_SQL_DATABASE,
  user: process.env.AZURE_SQL_USER,
  password: process.env.AZURE_SQL_PASSWORD,
  options: {
    encrypt: true,
    trustServerCertificate: false,
    enableArithAbort: true,
    connectTimeout: 30000,
    requestTimeout: 30000
  }
};

async function migrateData() {
  console.log('🔄 Starting Migration: SQLite → Azure SQL Database\n');
  console.log('=' .repeat(80));
  
  let azurePool;
  
  try {
    // Step 1: Connect to SQLite and read data
    console.log('\n📂 Step 1: Reading data from SQLite...');
    const sqliteDb = new Database(sqliteDbPath);
    const sqliteReports = sqliteDb.prepare('SELECT * FROM Reports').all();
    console.log(`   ✅ Found ${sqliteReports.length} reports in SQLite`);
    
    sqliteReports.forEach((report, index) => {
      console.log(`      ${index + 1}. ${report.Title} (by ${report.Author})`);
    });
    
    sqliteDb.close();
    
    // Step 2: Connect to Azure SQL
    console.log('\n🔵 Step 2: Connecting to Azure SQL Database...');
    console.log(`   Server: ${azureConfig.server}`);
    console.log(`   Database: ${azureConfig.database}`);
    azurePool = await sql.connect(azureConfig);
    console.log('   ✅ Connected to Azure SQL');
    
    // Step 3: Create the Reports table in Azure SQL
    console.log('\n📋 Step 3: Creating Reports table schema...');
    
    // Drop table if exists (for clean migration)
    await azurePool.request().query(`
      IF OBJECT_ID('dbo.Reports', 'U') IS NOT NULL 
        DROP TABLE dbo.Reports;
    `);
    
    // Create the table
    await azurePool.request().query(`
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
    `);
    console.log('   ✅ Table created successfully');
    
    // Create indexes
    await azurePool.request().query(`
      CREATE INDEX IX_Reports_Status ON Reports(Status);
      CREATE INDEX IX_Reports_Author ON Reports(Author);
      CREATE INDEX IX_Reports_Category ON Reports(Category);
    `);
    console.log('   ✅ Indexes created');
    
    // Step 4: Migrate data
    console.log('\n📥 Step 4: Migrating data to Azure SQL...');
    
    for (const report of sqliteReports) {
      await azurePool.request()
        .input('title', sql.NVarChar, report.Title)
        .input('description', sql.NVarChar, report.Description)
        .input('author', sql.NVarChar, report.Author)
        .input('category', sql.NVarChar, report.Category)
        .input('status', sql.NVarChar, report.Status)
        .input('icon', sql.NVarChar, report.Icon)
        .input('created_date', sql.DateTime2, new Date(report.Created_Date))
        .input('modified_date', sql.DateTime2, new Date(report.Modified_Date))
        .query(`
          INSERT INTO Reports (Title, Description, Author, Category, Status, Icon, Created_Date, Modified_Date)
          VALUES (@title, @description, @author, @category, @status, @icon, @created_date, @modified_date)
        `);
      
      console.log(`   ✅ Migrated: ${report.Title}`);
    }
    
    // Step 5: Verify migration
    console.log('\n🔍 Step 5: Verifying migration...');
    const result = await azurePool.request().query('SELECT * FROM Reports ORDER BY Id');
    console.log(`   ✅ Verified: ${result.recordset.length} reports in Azure SQL`);
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Migration completed successfully!\n');
    
    console.log('📊 Migrated Reports:');
    console.log('-'.repeat(80));
    result.recordset.forEach((report, index) => {
      console.log(`${index + 1}. ${report.Title}`);
      console.log(`   Author: ${report.Author} | Category: ${report.Category}`);
      console.log(`   Created: ${new Date(report.Created_Date).toLocaleDateString()}`);
      console.log('');
    });
    
    console.log('🎉 Your SQLite data is now in Azure SQL Database!');
    console.log('\n💡 Next step: Update .env.local to set DATABASE_MODE=azure');
    
  } catch (error) {
    console.error('\n❌ Migration Error:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  } finally {
    if (azurePool) {
      await azurePool.close();
      console.log('\n🔌 Azure SQL connection closed');
    }
  }
}

// Run migration
migrateData();
