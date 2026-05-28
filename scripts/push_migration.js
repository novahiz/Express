const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) {
    return {};
  }

  return Object.fromEntries(
    fs.readFileSync(envPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'))
      .map((line) => {
        const separatorIndex = line.indexOf('=');
        const key = line.slice(0, separatorIndex).trim();
        const value = line.slice(separatorIndex + 1).trim().replace(/^["']|["']$/g, '');
        return [key, value];
      })
  );
}

async function pushMigration() {
  const env = { ...loadEnv(), ...process.env };
  const connectionString = env.SUPABASE_DB_URL;

  if (!connectionString) {
    throw new Error('SUPABASE_DB_URL is required to push migrations.');
  }

  const client = new Client({ connectionString });
  
  try {
    console.log('Connecting to database...');
    await client.connect();
    
    console.log('Reading migration file...');
    const sqlPath = path.resolve(__dirname, '..', 'supabase', 'supabase_migration.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Executing migration...');
    await client.query(sql);
    console.log('Migration executed successfully.');

  } catch (error) {
    console.error('Error executing migration:', error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

pushMigration().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
