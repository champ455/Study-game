const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function run() {
    // Get profiles
    const { data: profiles, error: pErr } = await supabase.from('profiles').select('*');
    if (pErr) throw pErr;

    for (const profile of profiles) {
        const newEmail = `${profile.username.toLowerCase().replace(/\s+/g, '')}@studyrace.local`;
        
        // Update auth user
        const { error: updateErr } = await supabase.auth.admin.updateUserById(
            profile.id,
            { email: newEmail }
        );
        
        if (updateErr) {
            console.error(`Failed to update email for ${profile.username}:`, updateErr.message);
        } else {
            console.log(`Successfully updated login email to: ${newEmail}`);
        }
    }
}
run();
