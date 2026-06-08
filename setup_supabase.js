const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const client = new Client({
  host: 'db.fnirahvdbdimeiwexcxq.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: '3B@_gvuGS_9hhFT',
  ssl: { rejectUnauthorized: false }
});

async function main() {
  console.log('Connecting to Supabase PostgreSQL database...');
  await client.connect();
  console.log('Connected successfully!');

  const sqlPath = path.join(__dirname, 'supabase_schema.sql');
  console.log(`Reading SQL schema file: ${sqlPath}`);
  const sql = fs.readFileSync(sqlPath, 'utf8');

  console.log('Executing SQL script to create tables and seed dummy data...');
  // Execute the SQL schema script
  await client.query(sql);
  console.log('🎉 SUCCESS: Supabase tables created and seeded successfully!');

  await client.end();
}

main().catch(err => {
  console.error('❌ Database Setup Failed:', err.message);
  process.exit(1);
});
