import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import GameMap from '@/components/game/GameMap'

export default async function Home() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch all profiles to find current user and opponent
  const { data: profiles } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true })

  if (!profiles || profiles.length === 0) {
    return <div className="p-8 text-white">No profiles found. Please run seed script.</div>
  }

  const currentUser = profiles.find(p => p.id === user.id)
  const opponent = profiles.find(p => p.id !== user.id)

  // Fetch subjects
  const { data: subjects } = await supabase
    .from('subjects')
    .select('*')
    .order('order_index', { ascending: true })

  // Fetch game settings
  const { data: settings } = await supabase
    .from('game_settings')
    .select('*')
    .limit(1)
    .single()

  // Fetch all completions for both users
  const { data: completions } = await supabase
    .from('chapter_completions')
    .select('user_id, completed, chapter_id, note, completed_at, chapters(subject_id)')

  return (
    <main className="relative w-full max-w-md mx-auto h-dvh bg-slate-950 overflow-hidden shadow-2xl flex flex-col border-x border-slate-900">
      <GameMap 
        currentUser={currentUser} 
        opponent={opponent} 
        subjects={subjects || []}
        completions={completions || []}
        examDate={settings?.exam_date}
      />
    </main>
  )
}
