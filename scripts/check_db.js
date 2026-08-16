const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function checkRemoteState() {
  console.log('Checking remote database state using REST API...');
  
  // We can check if tables exist by querying them with limit 1
  const tables = [
    'profiles',
    'subjects',
    'chapters',
    'chapter_completions',
    'activities',
    'game_settings'
  ];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('id').limit(1);
    
    if (error) {
      if (error.code === '42P01') {
        console.log(`Table '${table}' does NOT exist (42P01).`);
      } else {
        console.log(`Table '${table}' status unknown, error: ${error.message} (Code: ${error.code})`);
      }
    } else {
      console.log(`Table '${table}' EXISTS.`);
    }
  }
}

checkRemoteState();
