const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
    const { data: users, error } = await supabase.auth.admin.listUsers();
    console.log('Auth Users:');
    users?.users?.forEach(u => console.log(u.email));
    
    const { data: profiles } = await supabase.from('profiles').select('*');
    console.log('\nProfiles:');
    console.dir(profiles, { depth: null });
}
run();
