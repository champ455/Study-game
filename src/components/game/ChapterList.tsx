'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Circle, Atom, FlaskConical, Calculator } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import AvatarIcon from './AvatarIcon'

const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
        case 'atom': return <Atom className="w-6 h-6" />;
        case 'flask-conical': return <FlaskConical className="w-6 h-6" />;
        case 'calculator': return <Calculator className="w-6 h-6" />;
        default: return <Atom className="w-6 h-6" />;
    }
}

export default function ChapterList({ subject, user, isCurrentUser, opponent, allCompletions, onBack }: any) {
  const [chapters, setChapters] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedChapter, setSelectedChapter] = useState<any>(null)
  
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function fetchData() {
      const { data: chaps } = await supabase
        .from('chapters')
        .select('*')
        .eq('subject_id', subject.id)
        .order('order_index', { ascending: true })

      if (chaps) setChapters(chaps)
      setLoading(false)
    }
    fetchData()
  }, [subject.id])

  if (selectedChapter) {
    const userComp = allCompletions.find((c: any) => c.chapter_id === selectedChapter.id && c.user_id === user.id);
    const oppComp = allCompletions.find((c: any) => c.chapter_id === selectedChapter.id && c.user_id === opponent.id);
    
    return (
      <ChapterUpdate 
        chapter={selectedChapter}
        userComp={userComp}
        oppComp={oppComp}
        user={user}
        opponent={opponent}
        isCurrentUser={isCurrentUser}
        subject={subject}
        onBack={() => setSelectedChapter(null)}
        onCompleted={() => {
           router.refresh();
           setSelectedChapter(null);
        }}
      />
    )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pb-4 flex items-center gap-4 border-b border-slate-800">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-slate-800 text-slate-400 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-cyan-400">{getSubjectIcon(subject.icon)}</span> {subject.name}
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-3 hide-scrollbar">
        {loading ? (
          <div className="text-center text-slate-500 py-10 font-bold">Loading Chapters...</div>
        ) : chapters.length === 0 ? (
          <div className="text-center text-slate-500 py-10 font-bold">No chapters available.</div>
        ) : (
          chapters.map((chap, idx) => {
            const comp = allCompletions.find((c: any) => c.chapter_id === chap.id && c.user_id === user.id)
            const isCompleted = !!comp?.completed
            
            return (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                key={chap.id}
                onClick={() => setSelectedChapter(chap)}
                className={`
                  relative p-4 rounded-2xl border flex items-center gap-4 cursor-pointer transition-all active:scale-[0.98]
                  ${isCompleted 
                    ? 'bg-emerald-950/30 border-emerald-500/30 hover:bg-emerald-950/50' 
                    : 'bg-slate-800 border-slate-700 hover:bg-slate-700 hover:border-slate-600'
                  }
                `}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' : 'bg-slate-700 text-slate-400'
                }`}>
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-sm font-bold">{idx + 1}</span>}
                </div>
                <div className="flex-1">
                  <div className={`font-bold ${isCompleted ? 'text-emerald-100' : 'text-slate-200'}`}>
                    {chap.name}
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}

function ChapterUpdate({ chapter, userComp, oppComp, user, opponent, isCurrentUser, subject, onBack, onCompleted }: any) {
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const supabase = createClient()

  const isUserCompleted = !!userComp?.completed
  const isOppCompleted = !!oppComp?.completed

  async function handleSave() {
    if (!isCurrentUser) return
    if (!note.trim()) {
        alert("Please write what you studied!");
        return;
    }
    
    setIsSubmitting(true)

    const payload = {
        user_id: user.id,
        chapter_id: chapter.id,
        completed: true, 
        note: note
    }

    const { data, error } = await supabase
        .from('chapter_completions')
        .upsert(payload, { onConflict: 'user_id,chapter_id' })
        .select()
        .single()

    setIsSubmitting(false)

    if (!error) {
        onCompleted(data)
    }
  }

  const renderCompletionBox = (profile: any, comp: any, isMe: boolean) => {
      const isDone = !!comp?.completed;
      
      return (
          <div className={`p-4 rounded-2xl border ${isDone ? 'bg-slate-800 border-emerald-500/30' : 'bg-slate-900/50 border-slate-800'}`}>
              <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 p-1 bg-slate-900 rounded-lg flex items-center justify-center"><AvatarIcon type={profile.avatar} className="w-full h-full" /></div>
                  <div className="flex-1">
                      <div className="text-xs font-bold text-slate-400">{profile.display_name}</div>
                      <div className={`text-sm font-bold flex items-center gap-1 ${isDone ? 'text-emerald-400' : 'text-slate-500'}`}>
                          {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                          {isDone ? 'Completed' : 'Not completed'}
                      </div>
                  </div>
                  {isDone && (
                      <div className="text-[10px] text-slate-500 font-bold text-right">
                          {new Date(comp.completed_at).toLocaleDateString()}<br/>
                          {new Date(comp.completed_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                  )}
              </div>
              
              {isDone && comp.note && (
                  <div className="text-sm text-slate-300 italic border-l-2 border-emerald-500/30 pl-3 py-1">
                      "{comp.note}"
                  </div>
              )}
          </div>
      )
  }

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 pb-4 flex items-center gap-4 border-b border-slate-800">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-slate-800 text-slate-400 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <div>
          <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{subject.name}</div>
          <h2 className="text-lg font-bold text-white leading-tight">{chapter.name}</h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 hide-scrollbar">
        
        {/* Progress Display */}
        <div className="space-y-3">
            {renderCompletionBox(user, userComp, true)}
            {renderCompletionBox(opponent, oppComp, false)}
        </div>

        {isCurrentUser && !isUserCompleted && (
          <div className="mt-4">
            <label className="text-slate-400 font-black text-xs tracking-wider mb-2 block">WHAT DID YOU STUDY?</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="e.g., Read NCERT, solved 20 PYQs..."
              className="w-full flex-1 min-h-[120px] p-4 rounded-2xl bg-slate-800 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 resize-none text-sm"
            />
            
            <button 
              onClick={handleSave}
              disabled={isSubmitting || !note.trim()}
              className="mt-4 w-full py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-teal-500/30 hover:border-teal-400 text-white font-bold shadow-md active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
            >
              {isSubmitting ? 'SAVING...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" /> 
                    MARK COMPLETED (+100 XP)
                  </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
