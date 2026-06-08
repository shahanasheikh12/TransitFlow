require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Error: Supabase URL and Key must be defined in the .env file.');
  process.exit(1);
}

console.log('Connecting to Supabase...');
console.log(`URL: ${supabaseUrl}`);

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    // Attempt to query the 'routes' table
    console.log('Querying "routes" table to check database schema status...');
    const { data, error } = await supabase
      .from('routes')
      .select('*')
      .limit(1);

    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
        console.log('\n⚠️  Supabase Connection: SUCCESSFUL!');
        console.log('⚠️  Status: Tables have NOT been created yet in your Supabase project.');
        console.log('\n👉 ACTION REQUIRED:');
        console.log('1. Go to your Supabase Dashboard: https://supabase.com');
        console.log('2. Click on the "SQL Editor" tab in the left-hand menu.');
        console.log('3. Copy the entire content of the file: "supabase_schema.sql"');
        console.log('4. Paste it into the editor and click "Run".');
        console.log('This will create and seed all the tables automatically!');
      } else {
        console.error('❌ Supabase Query Error:', error.message);
      }
      process.exit(1);
    }

    console.log('\n🎉 SUCCESS: Connected to Supabase successfully!');
    console.log(`🎉 Found ${data.length} active route entries. The database is initialized and ready!`);
    
  } catch (err) {
    console.error('❌ Exception during connection:', err.message);
    process.exit(1);
  }
}

testConnection();
