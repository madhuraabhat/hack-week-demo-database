import Database from 'better-sqlite3';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'data', 'reports.db');

console.log('📂 Database path:', dbPath);
console.log('');

try {
  const db = new Database(dbPath);
  
  // Get all reports
  const reports = db.prepare('SELECT * FROM Reports').all();
  
  console.log('📊 Reports in database:');
  console.log('========================\n');
  
  reports.forEach((report, index) => {
    console.log(`${index + 1}. ${report.Title}`);
    console.log(`   Author: ${report.Author}`);
    console.log(`   Description: ${report.Description}`);
    console.log(`   Category: ${report.Category}`);
    console.log(`   Created: ${report.Created_Date}`);
    console.log(`   Modified: ${report.Modified_Date}`);
    console.log(`   Status: ${report.Status}`);
    console.log('');
  });
  
  console.log(`✅ Total reports: ${reports.length}`);
  
  db.close();
} catch (error) {
  if (error.code === 'SQLITE_CANTOPEN') {
    console.log('⚠️  Database not found. Run "npm run dev" first to create it.');
  } else {
    console.error('❌ Error:', error.message);
  }
}
