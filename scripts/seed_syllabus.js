const { createClient } = require('@supabase/supabase-js');

// We need the service role key to bypass RLS for some operations like cleaning up profiles 
// and deleting chapters, though some could be done with the postgres role.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase URL or Service Role Key in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const PHYSICS_CHAPTERS = [
  "Electric Charges and Fields",
  "Electrostatic Potential and Capacitance",
  "Current Electricity",
  "Moving Charges and Magnetism",
  "Magnetism and Matter",
  "Electromagnetic Induction",
  "Alternating Current",
  "Electromagnetic Waves",
  "Ray Optics and Optical Instruments",
  "Wave Optics",
  "Dual Nature of Radiation and Matter",
  "Atoms",
  "Nuclei",
  "Semiconductor Electronics: Materials, Devices and Simple Circuits"
];

const CHEMISTRY_CHAPTERS = [
  "Solutions",
  "Electrochemistry",
  "Chemical Kinetics",
  "d- and f- Block Elements",
  "Coordination Compounds",
  "Haloalkanes and Haloarenes",
  "Alcohols, Phenols and Ethers",
  "Aldehydes, Ketones and Carboxylic Acids",
  "Amines",
  "Biomolecules"
];

const MATH_CHAPTERS = [
  "Relations and Functions",
  "Inverse Trigonometric Functions",
  "Matrices",
  "Determinants",
  "Continuity and Differentiability",
  "Application of Derivatives",
  "Integrals",
  "Application of Integrals",
  "Differential Equations",
  "Vector Algebra",
  "Three Dimensional Geometry",
  "Linear Programming",
  "Probability"
];

async function seed() {
  console.log("🧹 PHASE 1: Cleaning up test data...");

  // 1. Delete all chapter completions (safely respecting FKs)
  const { error: compErr } = await supabase.from('chapter_completions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (compErr) throw new Error("Failed to clear chapter_completions: " + compErr.message);
  console.log("✅ Cleared all chapter completions");

  // 2. Delete all activities
  const { error: actErr } = await supabase.from('activities').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  if (actErr) throw new Error("Failed to clear activities: " + actErr.message);
  console.log("✅ Cleared all activities");

  // 3. Reset all profiles to Level 1, 0 XP, 0 streak by recreating them to bypass the UPDATE trigger
  const { data: allProfiles, error: fetchErr } = await supabase.from('profiles').select('*');
  if (fetchErr) throw new Error("Failed to fetch profiles: " + fetchErr.message);

  if (allProfiles && allProfiles.length > 0) {
    const { error: delErr } = await supabase.from('profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (delErr) throw new Error("Failed to delete profiles: " + delErr.message);

    const resetProfiles = allProfiles.map(p => ({
      ...p,
      xp: 0,
      level: 1,
      streak: 0,
      last_activity_date: null
    }));

    const { error: insErr } = await supabase.from('profiles').insert(resetProfiles);
    if (insErr) throw new Error("Failed to re-insert profiles: " + insErr.message);
  }
  console.log("✅ Reset all user profiles to 0 XP / Level 1 (via delete/insert to bypass trigger)");

  // 4. Remove 'Kinematics' chapter if it exists
  const { error: kinErr } = await supabase.from('chapters').delete().eq('name', 'Kinematics');
  if (kinErr) throw new Error("Failed to delete Kinematics chapter: " + kinErr.message);
  console.log("✅ Removed test 'Kinematics' chapter");

  console.log("\n🌱 PHASE 2: Seeding Syllabus...");

  // Seed Subjects
  const subjects = [
    { name: 'Physics', order_index: 1, icon: 'atom' },
    { name: 'Chemistry', order_index: 2, icon: 'flask-conical' },
    { name: 'Mathematics', order_index: 3, icon: 'calculator' }
  ];

  for (const sub of subjects) {
    const { error } = await supabase.from('subjects').upsert(
      { name: sub.name, order_index: sub.order_index, icon: sub.icon },
      { onConflict: 'name' }
    );
    if (error) throw new Error(`Failed to upsert subject ${sub.name}: ` + error.message);
  }
  
  // Get subject IDs
  const { data: subData, error: subFetchErr } = await supabase.from('subjects').select('id, name');
  if (subFetchErr) throw new Error("Failed to fetch subjects: " + subFetchErr.message);
  
  const subjectMap = {};
  subData.forEach(s => { subjectMap[s.name] = s.id });

  // Function to seed chapters
  async function seedChapters(subjectName, chaptersList) {
    const subjectId = subjectMap[subjectName];
    
    // Check if chapters exist to be idempotent and avoid triggering constraints needlessly
    for (let i = 0; i < chaptersList.length; i++) {
      const chapterName = chaptersList[i];
      const orderIndex = i + 1;
      
      const { error } = await supabase.from('chapters').upsert(
        { subject_id: subjectId, name: chapterName, order_index: orderIndex },
        { onConflict: 'subject_id,name' }
      );
      
      if (error) throw new Error(`Failed to upsert ${chapterName}: ` + error.message);
    }
    console.log(`✅ Seeded ${chaptersList.length} ${subjectName} chapters`);
  }

  await seedChapters('Physics', PHYSICS_CHAPTERS);
  await seedChapters('Chemistry', CHEMISTRY_CHAPTERS);
  await seedChapters('Mathematics', MATH_CHAPTERS);

  console.log("\n🔍 PHASE 3: Verification...");

  // Verify Chapters
  const { count: physCount } = await supabase.from('chapters').select('*', { count: 'exact', head: true }).eq('subject_id', subjectMap['Physics']);
  const { count: chemCount } = await supabase.from('chapters').select('*', { count: 'exact', head: true }).eq('subject_id', subjectMap['Chemistry']);
  const { count: mathCount } = await supabase.from('chapters').select('*', { count: 'exact', head: true }).eq('subject_id', subjectMap['Mathematics']);
  
  console.log(`- Physics chapters: ${physCount}`);
  console.log(`- Chemistry chapters: ${chemCount}`);
  console.log(`- Mathematics chapters: ${mathCount}`);
  console.log(`- Total chapters: ${physCount + chemCount + mathCount} (Expected: 37)`);

  // Verify Profiles and Completions
  const { data: profiles } = await supabase.from('profiles').select('display_name, xp, level');
  const { count: totalCompletions } = await supabase.from('chapter_completions').select('*', { count: 'exact', head: true });
  const { count: totalActivities } = await supabase.from('activities').select('*', { count: 'exact', head: true });

  console.log(`\n- Total completions in DB: ${totalCompletions}`);
  console.log(`- Total activities in DB: ${totalActivities}`);
  
  for (const p of profiles) {
    console.log(`- User ${p.display_name}: XP=${p.xp}, Level=${p.level}`);
  }

  console.log("\n🎉 Seeding and verification complete!");
}

seed().catch(err => {
  console.error("❌ Seed script failed:");
  console.error(err);
  process.exit(1);
});
