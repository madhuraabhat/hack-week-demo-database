import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Set to Azure mode for testing
process.env.DATABASE_MODE = 'azure';

async function testAzureConnection() {
  console.log('🔵 Testing Azure SQL Database Connection...\n');
  
  // Import after env is loaded
  const { connectDB, getReports } = await import('./api/database-azure.js');
  
  // Debug: Show loaded environment variables (without password)
  console.log('Configuration:');
  console.log(`  Server: ${process.env.AZURE_SQL_SERVER || 'NOT SET'}`);
  console.log(`  Database: ${process.env.AZURE_SQL_DATABASE || 'NOT SET'}`);
  console.log(`  User: ${process.env.AZURE_SQL_USER || 'NOT SET'}`);
  console.log(`  Password: ${process.env.AZURE_SQL_PASSWORD ? '***SET***' : 'NOT SET'}`);
  console.log('');
  
  try {
    // Test connection
    console.log('1. Connecting to Azure SQL...');
    await connectDB();
    console.log('   ✅ Connected successfully!\n');
    
    // Test query
    console.log('2. Fetching reports...');
    const reports = await getReports();
    console.log(`   ✅ Found ${reports.length} reports\n`);
    
    // Display reports
    console.log('📊 Reports in Azure SQL Database:');
    console.log('='.repeat(80));
    reports.forEach((report, index) => {
      console.log(`\n${index + 1}. ${report.Title}`);
      console.log(`   Author: ${report.Author}`);
      console.log(`   Category: ${report.Category}`);
      console.log(`   Created: ${new Date(report.Created_Date).toLocaleString()}`);
    });
    
    console.log('\n' + '='.repeat(80));
    console.log('✅ Azure SQL Database is working correctly!');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\nTroubleshooting:');
    console.error('1. Check your connection string in .env.local');
    console.error('2. Verify firewall rules in Azure Portal');
    console.error('3. Ensure schema and data were created');
    process.exit(1);
  }
}

testAzureConnection();
