const fs = require('fs');
const https = require('https');

function loadEnv() {
  return Object.fromEntries(
    fs.readFileSync('.env', 'utf8')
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

const env = { ...loadEnv(), ...process.env };

const projectRef = env.EXPO_PUBLIC_SUPABASE_URL.split('//')[1].split('.')[0];
const accessToken = env.SUPABASE_ACCESS_TOKEN;
const sqlFiles = ['./supabase/supabase_init.sql', './supabase/supabase_migration.sql'];

if (!projectRef || !accessToken) {
  throw new Error('EXPO_PUBLIC_SUPABASE_URL and SUPABASE_ACCESS_TOKEN are required.');
}

function runSql(label, sql) {
  return new Promise((resolve, reject) => {
    const trimmed = sql.trim();
    const data = JSON.stringify({ query: trimmed });

    console.log(`\n--- Running: ${label} ---`);
    console.log('SQL Length:', trimmed.length);
    console.log('Payload Length:', data.length);

    const options = {
      hostname: 'api.supabase.com',
      port: 443,
      path: `/v1/projects/${projectRef}/database/query`,
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
      },
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (d) => {
        body += d;
      });
      res.on('end', () => {
        console.log('Status:', res.statusCode);
        console.log('Response:', body);
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve();
        } else {
          reject(new Error(body || `HTTP ${res.statusCode}`));
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.write(data);
    req.end();
  });
}

(async () => {
  for (const filePath of sqlFiles) {
    const sql = fs.readFileSync(filePath, 'utf8');
    await runSql(filePath, sql);
  }
})().catch((error) => {
  console.error('\nFAILED:', error.message || error);
  process.exitCode = 1;
});
