import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const dataDir = join(__dirname, '../data');

// Ensure data directory exists
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

const dbPath = join(dataDir, 'reports.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

/**
 * Initialize the database schema and seed data
 */
export function initializeDatabase() {
  // Create Reports table
  db.exec(`
    CREATE TABLE IF NOT EXISTS Reports (
      Id INTEGER PRIMARY KEY AUTOINCREMENT,
      Title TEXT NOT NULL,
      Description TEXT,
      Author TEXT,
      Modified_Date TEXT DEFAULT (datetime('now', 'localtime')),
      Created_Date TEXT DEFAULT (datetime('now', 'localtime')),
      Category TEXT,
      Status TEXT DEFAULT 'Active',
      Icon TEXT
    )
  `);

  // Check if we need to seed data
  const count = db.prepare('SELECT COUNT(*) as count FROM Reports').get();
  
  if (count.count === 0) {
    // Insert initial report data
    const insert = db.prepare(`
      INSERT INTO Reports (Title, Description, Author, Category, Icon)
      VALUES (?, ?, ?, ?, ?)
    `);

    const reports = [
      {
        title: 'Microsoft 365 Copilot adoption',
        description: 'Accelerate adoption and help people transform their work with Microsoft 365 Copilot.',
        author: 'Viva Insights',
        category: 'Adoption',
        icon: 'chart'
      },
      {
        title: 'M365 Copilot Impact FY25',
        description: 'Measure the impact Microsoft 365 Copilot on your organization',
        author: 'Aadi Kapoor',
        category: 'Impact',
        icon: 'impact'
      },
      {
        title: 'Sales agent adoption Contoso',
        description: 'Explore the adoption of custom agents and their impact on business outcomes.',
        author: 'Allan Munger',
        category: 'Sales',
        icon: 'sales'
      }
    ];

    reports.forEach(report => {
      insert.run(
        report.title,
        report.description,
        report.author,
        report.category,
        report.icon
      );
    });

    console.log('✅ Database initialized with sample data');
  }
}

/**
 * Get all reports
 */
export function getReports() {
  const stmt = db.prepare(`
    SELECT 
      Id,
      Title,
      Description,
      Author,
      Modified_Date,
      Created_Date,
      Category,
      Status,
      Icon
    FROM Reports
    WHERE Status = 'Active'
    ORDER BY Modified_Date DESC
  `);
  
  return stmt.all();
}

/**
 * Get a single report by ID
 */
export function getReportById(id) {
  const stmt = db.prepare('SELECT * FROM Reports WHERE Id = ?');
  return stmt.get(id);
}

/**
 * Add a new report
 */
export function addReport(report) {
  const stmt = db.prepare(`
    INSERT INTO Reports (Title, Description, Author, Category, Icon)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    report.title,
    report.description,
    report.author,
    report.category,
    report.icon || null
  );
  
  return result.lastInsertRowid;
}

/**
 * Update a report
 */
export function updateReport(id, updates) {
  const fields = [];
  const values = [];
  
  if (updates.title) {
    fields.push('Title = ?');
    values.push(updates.title);
  }
  if (updates.description) {
    fields.push('Description = ?');
    values.push(updates.description);
  }
  if (updates.author) {
    fields.push('Author = ?');
    values.push(updates.author);
  }
  if (updates.category) {
    fields.push('Category = ?');
    values.push(updates.category);
  }
  
  if (fields.length === 0) {
    throw new Error('No fields to update');
  }
  
  fields.push("Modified_Date = datetime('now', 'localtime')");
  values.push(id);
  
  const stmt = db.prepare(`
    UPDATE Reports
    SET ${fields.join(', ')}
    WHERE Id = ?
  `);
  
  return stmt.run(...values);
}

/**
 * Delete a report (soft delete by marking as inactive)
 */
export function deleteReport(id) {
  const stmt = db.prepare(`
    UPDATE Reports
    SET Status = 'Inactive',
        Modified_Date = datetime('now', 'localtime')
    WHERE Id = ?
  `);
  
  return stmt.run(id);
}

/**
 * Search reports
 */
export function searchReports(searchTerm) {
  const stmt = db.prepare(`
    SELECT * FROM Reports
    WHERE Status = 'Active'
      AND (Title LIKE ? OR Description LIKE ? OR Author LIKE ?)
    ORDER BY Modified_Date DESC
  `);
  
  const term = `%${searchTerm}%`;
  return stmt.all(term, term, term);
}

export default db;
