import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function run() {
    const { data: profiles, error } = await supabase.from('profiles').select('*')
    if (error) {
        console.error('Error fetching profiles', error)
        return
    }

    for (const profile of profiles) {
        if (profile.display_name === 'AYUSH') {
            await supabase.from('profiles').update({ avatar: 'minion' }).eq('id', profile.id)
            console.log('Updated AYUSH to minion')
        } else {
            await supabase.from('profiles').update({ avatar: 'white-cat' }).eq('id', profile.id)
            console.log('Updated', profile.display_name, 'to white-cat')
        }
    }
}
run()
