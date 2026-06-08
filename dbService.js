// Load environment variables
require('dotenv').config();

const { sqliteService } = require('./database');
const supabaseService = require('./supabaseService');

const useSupabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_KEY);

let dbService;

if (useSupabase) {
  console.log('--------------------------------------------------');
  console.log('Database Mode: 🚀 SUPABASE CLOUD POSTGRESQL ACTIVE');
  console.log(`Connection URL: ${process.env.SUPABASE_URL}`);
  console.log('--------------------------------------------------');
  dbService = supabaseService;
} else {
  console.log('--------------------------------------------------');
  console.log('Database Mode: 📁 LOCAL SQLITE FALLBACK ACTIVE');
  console.log('Running on local database.db file');
  console.log('To use Supabase, configure SUPABASE_URL and SUPABASE_KEY in .env');
  console.log('--------------------------------------------------');
  dbService = sqliteService;
}

module.exports = dbService;
