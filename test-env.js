// Simple test to verify env variables are loaded
import dotenv from 'dotenv';

const result = dotenv.config({ path: '.env.local' });

if (result.error) {
  console.log('❌ Error loading .env.local:', result.error);
} else {
  console.log('✅ .env.local loaded successfully\n');
  console.log('Environment Variables:');
  console.log('=====================');
  console.log(`AZURE_SQL_SERVER: ${process.env.AZURE_SQL_SERVER || 'NOT SET'}`);
  console.log(`AZURE_SQL_DATABASE: ${process.env.AZURE_SQL_DATABASE || 'NOT SET'}`);
  console.log(`AZURE_SQL_USER: ${process.env.AZURE_SQL_USER || 'NOT SET'}`);
  console.log(`AZURE_SQL_PASSWORD: ${process.env.AZURE_SQL_PASSWORD ? '***SET***' : 'NOT SET'}`);
  console.log(`DATABASE_MODE: ${process.env.DATABASE_MODE || 'NOT SET'}`);
}
