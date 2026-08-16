import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
    // Need to use rpc or raw query. Since we can't do raw queries from the client, we might not be able to read pg_policies easily without postgres url.
    // However, I can test if RLS is enforced by trying an operation with the ANON KEY and checking if it's blocked.
    // Let's use the ANON key.
    const anonSupabase = createClient(supabaseUrl, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
    
    // 1. Can we read profiles? (Should be yes)
    const { data: p1, error: e1 } = await anonSupabase.from('profiles').select('id').limit(1)
    console.log('Read profiles with Anon:', e1 ? e1.message : (p1 ? 'SUCCESS' : 'NO DATA'))

    // 2. Can we update a profile without being logged in? (Should be denied or silently return 0 rows)
    if (p1 && p1.length > 0) {
        const { data: p2, error: e2 } = await anonSupabase.from('profiles').update({ xp: 9999 }).eq('id', p1[0].id).select()
        console.log('Update profile with Anon (no auth):', e2 ? e2.message : (p2 && p2.length > 0 ? 'WARNING: UPDATE SUCCEEDED' : 'BLOCKED BY RLS'))
    }

    // 3. Can we insert an activity?
    const { data: p3, error: e3 } = await anonSupabase.from('activities').insert({ user_id: p1[0].id, description: 'Hack' }).select()
    console.log('Insert activity with Anon (no auth):', e3 ? e3.message : (p3 && p3.length > 0 ? 'WARNING: INSERT SUCCEEDED' : 'BLOCKED BY RLS'))

    console.log('RLS Check Complete.')
}
run()
