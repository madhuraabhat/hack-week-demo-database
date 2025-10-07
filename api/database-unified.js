// Unified database interface that works with both SQLite and Azure SQL
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const DATABASE_MODE = process.env.DATABASE_MODE || 'sqlite';

// Import the appropriate database module synchronously
let db;

if (DATABASE_MODE === 'azure') {
  console.log('🔵 Using Azure SQL Database');
  db = await import('./database-azure.js');
} else {
  console.log('🟢 Using SQLite Database');
  db = await import('./database.js');
  // Initialize database if using SQLite
  if (db.initializeDatabase) {
    db.initializeDatabase();
  }
}

// Export all database functions
export const getReports = db.getReports;
export const getReportById = db.getReportById;
export const addReport = db.addReport;
export const updateReport = db.updateReport;
export const deleteReport = db.deleteReport;
export const searchReports = db.searchReports;
export const connectDB = db.connectDB;
export const initializeDatabase = db.initializeDatabase;
