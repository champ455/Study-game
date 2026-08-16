const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // MUST use service role for this

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function seed() {
  console.log("Seeding Database...");

  const users = [
    {
      username: 'ayush',
      password: 'Password123!',
      display_name: 'AYUSH',
      avatar: '👨‍🚀'
    },
    {
      username: 'hername',
      password: 'Password123!',
      display_name: 'HERNAME',
      avatar: '👩‍🚀'
    }
  ];

  for (const u of users) {
    const email = `${u.username}@studyrace.local`;
    
    // 1. Create User in Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: u.password,
      email_confirm: true,
    });

    if (authError) {
        if (authError.message.includes('already been registered')) {
            console.log(`User ${u.username} already exists in auth.`);
        } else {
            console.error(`Error creating auth user ${u.username}:`, authError);
            continue;
        }
    }

    // Get the UUID
    const { data: existingUser } = await supabase.from('profiles').select('id').eq('username', u.username).single();
    
    if (authData?.user) {
        // 2. The profile might not exist yet if trigger wasn't set up, let's upsert manually just in case
        const { error: profileError } = await supabase.from('profiles').upsert({
            id: authData.user.id,
            username: u.username,
            display_name: u.display_name,
            avatar: u.avatar
        });
        
        if (profileError) {
            console.error(`Error upserting profile for ${u.username}:`, profileError);
        } else {
            console.log(`Successfully seeded ${u.username}`);
        }
    }
  }

  // 3. Seed Subjects
  const subjects = [
    { name: 'Physics', icon: '⚡', order_index: 1 },
    { name: 'Chemistry', icon: '🧪', order_index: 2 },
    { name: 'Mathematics', icon: '📐', order_index: 3 },
  ];

  for (const s of subjects) {
    const { error } = await supabase.from('subjects').upsert(s, { onConflict: 'name' });
    if (error) {
        console.error(`Error seeding subject ${s.name}:`, error);
    } else {
        console.log(`Seeded subject ${s.name}`);
    }
  }

  // 4. Game Settings
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 30);
  
  await supabase.from('game_settings').insert({
    exam_date: futureDate.toISOString()
  });

  console.log("Seeding complete!");
}

seed();
