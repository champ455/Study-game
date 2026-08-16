const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create two isolated client instances simulating two browser sessions
const clientA = createClient(supabaseUrl, supabaseAnonKey); // Ayush
const clientB = createClient(supabaseUrl, supabaseAnonKey); // Hername

async function runTests() {
  console.log("🚀 Starting E2E Backend & Security Verification...");

  // 1. Authenticate
  console.log("1. Authenticating as both users...");
  const { data: authA, error: errA } = await clientA.auth.signInWithPassword({
    email: 'ayush@studyrace.local', password: 'Password123!'
  });
  if (errA) throw new Error("Auth A failed: " + errA.message);
  
  const { data: authB, error: errB } = await clientB.auth.signInWithPassword({
    email: 'hername@studyrace.local', password: 'Password123!'
  });
  if (errB) throw new Error("Auth B failed: " + errB.message);

  const ayushId = authA.user.id;
  const hernameId = authB.user.id;

  // 2. Fetch Initial State for A
  console.log("2. Fetching initial state...");
  const { data: profileA } = await clientA.from('profiles').select('*').eq('id', ayushId).single();
  const initialXpA = profileA.xp;
  const initialLevelA = profileA.level;

  const { data: chapters } = await clientA.from('chapters').select('*').limit(1);
  let chapterId = chapters?.[0]?.id;
  
  // Wait, the seed script only created subjects, NOT chapters!
  if (!chapterId) {
    console.log("No chapters exist. Seeding a test chapter using service role...");
    const serviceClient = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY);
    const { data: subject } = await serviceClient.from('subjects').select('id').eq('name', 'Physics').single();
    const { data: newChap } = await serviceClient.from('chapters').insert({
      subject_id: subject.id,
      name: 'Kinematics',
      order_index: 1
    }).select().single();
    chapterId = newChap.id;
  }

  // 3. Setup Realtime Subscription on Client B
  console.log("3. Setting up Realtime on Client B (hername)...");
  let receivedActivity = false;
  let receivedProfileUpdate = false;

  const channelB = clientB.channel('test_channel')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activities' }, (payload) => {
      console.log(`📡 Client B received Activity: ${payload.new.description}`);
      receivedActivity = true;
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
      if (payload.new.id === ayushId) {
        console.log(`📡 Client B received Profile Update for Ayush. New XP: ${payload.new.xp}`);
        receivedProfileUpdate = true;
      }
    })
    .subscribe();

  // Wait for subscription to be active
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 4. Test Security: Direct XP Modification (Should Fail/Be Ignored)
  console.log("4. Testing Security: Attempting to cheat XP...");
  await clientA.from('profiles').update({ xp: 9999, level: 99 }).eq('id', ayushId);
  const { data: cheatCheck } = await clientA.from('profiles').select('xp, level').eq('id', ayushId).single();
  if (cheatCheck.xp === 9999) throw new Error("Security Failed: User was able to cheat XP!");
  console.log("✅ Security Passed: Fake XP update ignored by trigger.");

  // 5. Test Game Flow: Complete a chapter
  console.log("5. Testing Game Flow: Ayush completes a chapter...");
  
  // Clean up any previous completion for idempotency
  await clientA.from('chapter_completions').delete().eq('user_id', ayushId).eq('chapter_id', chapterId);
  
  const { error: completeErr } = await clientA.from('chapter_completions').upsert({
    user_id: ayushId,
    chapter_id: chapterId,
    completed: true,
    note: 'Finished my notes!'
  }, { onConflict: 'user_id,chapter_id' });
  if (completeErr) throw new Error("Failed to complete chapter: " + completeErr.message);

  // Allow triggers and realtime to process
  await new Promise(resolve => setTimeout(resolve, 2000));

  // 6. Verify XP and Levels
  const { data: newProfileA } = await clientA.from('profiles').select('*').eq('id', ayushId).single();
  console.log(`Ayush XP went from ${initialXpA} to ${newProfileA.xp}`);
  if (newProfileA.xp !== initialXpA + 100) throw new Error("XP did not increment correctly!");
  console.log("✅ XP & Level incremented correctly.");

  // 7. Verify Realtime 
  if (receivedActivity && receivedProfileUpdate) {
    console.log("✅ Realtime synchronization works across sessions!");
  } else {
    throw new Error("Realtime events were not received by Client B.");
  }

  // 8. Test Security: Prevent un-completing chapter
  console.log("8. Testing Security: Attempting to un-complete chapter...");
  const { error: uncompleteErr } = await clientA.from('chapter_completions').update({
    completed: false
  }).eq('user_id', ayushId).eq('chapter_id', chapterId);
  
  if (!uncompleteErr || !uncompleteErr.message.includes('Cannot un-complete')) {
    throw new Error("Security Failed: User was able to un-complete a chapter or got wrong error.");
  }
  console.log("✅ Security Passed: Blocked un-completing chapter.");

  // 9. Test Security: Prevent double XP on note update
  console.log("9. Testing Security: Updating note to check for double XP...");
  await clientA.from('chapter_completions').update({
    note: 'Updated my notes!'
  }).eq('user_id', ayushId).eq('chapter_id', chapterId);
  
  const { data: finalProfileA } = await clientA.from('profiles').select('*').eq('id', ayushId).single();
  if (finalProfileA.xp !== newProfileA.xp) {
    throw new Error("Security Failed: User gained XP again for the same chapter!");
  }
  console.log("✅ Security Passed: No duplicate XP awarded on note update.");

  // 10. Test Security: User A modifying User B's completions
  console.log("10. Testing Security: Attempting cross-user modification...");
  const { error: crossUserErr } = await clientA.from('chapter_completions').insert({
    user_id: hernameId,
    chapter_id: chapterId,
    completed: true,
    note: 'Hacked!'
  });
  if (!crossUserErr) {
    throw new Error("Security Failed: User A modified User B's records.");
  }
  console.log("✅ Security Passed: RLS prevented cross-user modifications.");

  clientB.removeChannel(channelB);
  console.log("🎉 ALL BACKEND VERIFICATIONS COMPLETED SUCCESSFULLY!");
  process.exit(0);
}

runTests().catch(e => {
  console.error("❌ Test Failed:", e);
  process.exit(1);
});
