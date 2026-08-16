'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import ChapterList from './ChapterList'
import { Atom, FlaskConical, Calculator } from 'lucide-react'
import AvatarIcon from './AvatarIcon'

const getSubjectIcon = (iconName: string) => {
    switch (iconName) {
        case 'atom': return <Atom className="w-6 h-6" />;
        case 'flask-conical': return <FlaskConical className="w-6 h-6" />;
        case 'calculator': return <Calculator className="w-6 h-6" />;
        default: return <Atom className="w-6 h-6" />;
    }
}

export default function ProfileSheet({ user, currentUser, isCurrentUser, onClose, subjects, completions = [], allCompletions = [], opponent }: any) {
  const [activeSubject, setActiveSubject] = useState<any>(null)
  
  const getSubjectProgress = (subjectId: string) => {
    return completions.filter((c: any) => c.chapters?.subject_id === subjectId).length;
  }
  
  const getSubjectTotal = (subjectName: string) => {
    if (subjectName === 'Physics') return 14;
    if (subjectName === 'Chemistry') return 10;
    if (subjectName === 'Mathematics') return 13;
    return 10; // fallback
  }
  
  return (
    <>
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 z-40 bg-slate-950/80 backdrop-blur-sm"
      />

      {/* Sheet */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="absolute inset-x-0 bottom-0 z-50 h-[85%] bg-slate-900 rounded-t-[40px] border-t border-slate-800 shadow-2xl flex flex-col"
      >
        {/* Handle */}
        <div className="w-full flex justify-center pt-4 pb-2" onClick={onClose}>
          <div className="w-12 h-1.5 bg-slate-700 rounded-full cursor-pointer" />
        </div>

        {!activeSubject ? (
          <div className="p-6 flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center gap-4 mb-8">
              <div className={`
                    w-20 h-20 p-2 rounded-[24px] flex items-center justify-center shadow-lg border shrink-0
                    ${isCurrentUser ? 'bg-slate-800 border-cyan-500 shadow-cyan-900/30' : 'bg-slate-800 border-teal-500 shadow-teal-900/30'}
                `}>
                <AvatarIcon type={user.avatar} className="w-full h-full" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-white">{user.display_name}</h2>
                <div className="flex gap-3 mt-1">
                   <div className={`px-3 py-1 rounded-lg text-xs font-bold ${isCurrentUser ? 'bg-cyan-950/50 text-cyan-400' : 'bg-teal-950/50 text-teal-400'}`}>
                      Level {user.level}
                   </div>
                   <div className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">
                      {user.xp} XP
                   </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-800 border border-emerald-500/20 rounded-2xl mb-6">
                <div className="flex justify-between text-xs font-black text-slate-400 mb-2">
                    <span>OVERALL PROGRESS</span>
                    <span className="text-emerald-400">{completions.length} / 37 CHAPTERS</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(completions.length / 37) * 100}%` }}
                        className="h-full bg-emerald-500 rounded-full"
                    />
                </div>
            </div>
            
            <h3 className="text-slate-400 font-bold tracking-wider mb-4 text-xs">SUBJECTS</h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 hide-scrollbar pb-6">
              {subjects.map((subject: any) => {
                const progress = getSubjectProgress(subject.id);
                const total = getSubjectTotal(subject.name);
                const percent = Math.min(100, Math.round((progress / total) * 100));

                return (
                  <div 
                    key={subject.id} 
                    onClick={() => setActiveSubject(subject)}
                    className="bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-2xl p-4 cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-4 mb-2">
                        <div className="text-cyan-400">{getSubjectIcon(subject.icon)}</div>
                        <div className="flex-1">
                          <div className="flex justify-between items-end">
                              <div className="font-bold text-slate-200">{subject.name}</div>
                              <div className="text-xs font-bold text-slate-400">{progress}/{total}</div>
                          </div>
                        </div>
                    </div>
                    <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        className="h-full bg-cyan-500 rounded-full group-hover:bg-cyan-400 transition-colors"
                      />
                    </div>
                  </div>
                )
              })}

              {isCurrentUser && (
                  <div className="pt-4">
                      <form action="/auth/signout" method="post">
                          <button className="w-full py-4 rounded-2xl bg-slate-800 text-slate-400 font-bold hover:bg-slate-700 hover:text-white transition-colors">
                              LOGOUT
                          </button>
                      </form>
                  </div>
              )}
            </div>
          </div>
        ) : (
          <ChapterList 
             subject={activeSubject} 
             user={currentUser} 
             isCurrentUser={true}
             opponent={opponent}
             allCompletions={allCompletions}
             onBack={() => setActiveSubject(null)} 
          />
        )}
      </motion.div>
    </>
  )
}
