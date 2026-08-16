import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
    const { data: profiles, error } = await supabase.from('profiles').select('id, display_name, avatar')
    if (error) {
        console.error('Error fetching profiles', error)
        return
    }

    console.log(profiles)
}
run()
