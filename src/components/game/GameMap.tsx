'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/utils/supabase/client'
import ProfileSheet from './ProfileSheet'
import ActivityFeed from './ActivityFeed'
import AvatarIcon from './AvatarIcon'

function BackgroundEnvironment() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none flex flex-col w-full h-full">
      {/* ZONE 4: Final Sprint (top 1000px) */}
      <div className="h-[1000px] w-full relative bg-[#090b14] overflow-hidden shrink-0">
        <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <div className="absolute top-20 left-10 w-96 h-96 bg-cyan-900/10 rounded-full blur-[100px]" />
        
        {/* Floating geometric platforms */}
        <svg className="absolute bottom-20 left-10 w-40 h-20 opacity-30" viewBox="0 0 100 50">
           <polygon points="50,0 100,20 50,40 0,20" fill="#1e293b" />
           <polygon points="50,40 100,20 100,30 50,50" fill="#0f172a" />
           <polygon points="0,20 50,40 50,50 0,30" fill="#020617" />
        </svg>
        <svg className="absolute top-40 right-10 w-24 h-12 opacity-20" viewBox="0 0 100 50">
           <polygon points="50,0 100,20 50,40 0,20" fill="#334155" />
           <polygon points="50,40 100,20 100,30 50,50" fill="#1e293b" />
           <polygon points="0,20 50,40 50,50 0,30" fill="#0f172a" />
        </svg>
      </div>

      {/* ZONE 3: Exam Mountains (1000-2000px) */}
      <div className="h-[1000px] w-full relative bg-[#0f1524] overflow-hidden shrink-0">
        {/* Distant Mountains */}
        <svg className="absolute top-[-50px] w-full h-[300px]" preserveAspectRatio="none" viewBox="0 0 1000 300">
           <path d="M0,300 L0,200 L150,50 L350,250 L500,100 L750,280 L900,150 L1000,250 L1000,300 Z" fill="#151e32" />
           <path d="M0,300 L0,250 L200,120 L400,280 L600,180 L850,290 L1000,220 L1000,300 Z" fill="#1a253c" />
        </svg>
        {/* Midground Rocky Terrain */}
        <svg className="absolute bottom-0 w-full h-[400px]" preserveAspectRatio="none" viewBox="0 0 1000 400">
           <path d="M0,400 L0,300 L250,100 L450,250 L700,50 L1000,280 L1000,400 Z" fill="#1e293b" />
        </svg>
      </div>

      {/* ZONE 2: Knowledge Valley (2000-3000px) */}
      <div className="h-[1000px] w-full relative bg-[#121f33] overflow-hidden shrink-0">
        {/* River winding down */}
        <svg className="absolute top-[200px] w-full h-[800px]" preserveAspectRatio="none" viewBox="0 0 1000 800">
           <path d="M300,0 Q400,300 200,500 T400,800 L450,800 Q250,500 450,300 T350,0 Z" fill="#0ea5e9" opacity="0.1" />
           <path d="M0,800 L0,600 Q200,500 400,700 T1000,550 L1000,800 Z" fill="#1a2c42" />
        </svg>
      </div>

      {/* ZONE 1: Starting Grounds (3000-4000px) */}
      <div className="h-[1000px] w-full relative bg-[#132830] overflow-hidden shrink-0">
        {/* Soft Hills */}
        <svg className="absolute top-[-50px] w-full h-[300px]" preserveAspectRatio="none" viewBox="0 0 1000 300">
           <path d="M0,300 L0,150 Q250,50 500,200 T1000,100 L1000,300 Z" fill="#18323b" />
           <path d="M0,300 L0,200 Q200,100 450,250 T1000,180 L1000,300 Z" fill="#1c3b45" />
        </svg>

        {/* Trees */}
        <div className="absolute bottom-[20%] left-[15%] opacity-50">
           <svg width="40" height="60" viewBox="0 0 40 60">
             <path d="M20,0 L40,40 L0,40 Z" fill="#0f766e" />
             <rect x="15" y="40" width="10" height="20" fill="#0f172a" />
           </svg>
        </div>
        <div className="absolute bottom-[35%] right-[20%] opacity-50">
           <svg width="30" height="45" viewBox="0 0 40 60">
             <path d="M20,0 L40,40 L0,40 Z" fill="#0f766e" />
             <rect x="15" y="40" width="10" height="20" fill="#0f172a" />
           </svg>
        </div>
      </div>
    </div>
  )
}

export default function GameMap({ currentUser, opponent, subjects, completions, examDate }: any) {
  const [userLevel, setUserLevel] = useState(currentUser?.level || 1)
  const [userXp, setUserXp] = useState(currentUser?.xp || 0)
  
  const [oppLevel, setOppLevel] = useState(opponent?.level || 1)
  const [oppXp, setOppXp] = useState(opponent?.xp || 0)
  
  const [selectedUser, setSelectedUser] = useState<any>(null)
  
  const supabase = createClient()
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const channel = supabase.channel('game_updates')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, (payload) => {
        if (payload.new.id === currentUser?.id) {
          setUserLevel(payload.new.level)
          setUserXp(payload.new.xp)
        } else if (payload.new.id === opponent?.id) {
          setOppLevel(payload.new.level)
          setOppXp(payload.new.xp)
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentUser?.id, opponent?.id])

  useEffect(() => {
    if (mapRef.current) {
       mapRef.current.scrollTop = mapRef.current.scrollHeight
    }
  }, [])

  const userCompleted = userLevel - 1;
  const oppCompleted = oppLevel - 1;
  const diff = userCompleted - oppCompleted;

  let competitiveStatus = "Tied! ⚔️"
  if (diff > 0) competitiveStatus = `You're ${diff} chapter${diff > 1 ? 's' : ''} ahead 🏆`
  else if (diff < 0) competitiveStatus = `You're ${Math.abs(diff)} chapter${Math.abs(diff) > 1 ? 's' : ''} behind 👀`

  // 38 nodes (Level 1 to 38)
  const nodes = Array.from({ length: 38 }).map((_, i) => {
    const level = i + 1;
    // Winding math
    const xOffset = Math.round(Math.sin(level * 0.6) * 90);
    return { level, xOffset }
  }).reverse() 

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 relative">
      
      {/* Top HUD */}
      <div className="absolute top-0 inset-x-0 z-30 p-4 bg-gradient-to-b from-slate-950 via-slate-950/80 to-transparent">
        <div className="bg-slate-900/95 rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
           
           <div className="p-1.5 bg-slate-800/40 border-b border-slate-800/80 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
             {competitiveStatus}
           </div>
           
           <div className="flex justify-between items-center p-2.5">
              {/* Current User */}
              <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 p-1.5 rounded-xl transition" onClick={() => setSelectedUser(currentUser)}>
                 <div className="w-10 h-10 p-1 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shadow-sm">
                   <AvatarIcon type={currentUser?.avatar} className="w-full h-full" />
                 </div>
                 <div>
                   <div className="text-xs text-slate-300 font-bold truncate max-w-[80px]">{currentUser?.display_name}</div>
                   <div className="text-xs font-black text-cyan-400">Lv {userLevel} <span className="text-slate-600 font-medium">|</span> {userXp} XP</div>
                   <div className="text-[10px] font-bold text-slate-500">{userCompleted}/37 Chapters</div>
                 </div>
              </div>
              
              <div className="w-[1px] h-8 bg-slate-800"></div>
              
              {/* Opponent */}
              <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-800/50 p-1.5 rounded-xl transition flex-row-reverse text-right" onClick={() => setSelectedUser(opponent)}>
                 <div className="w-10 h-10 p-1 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shadow-sm">
                   <AvatarIcon type={opponent?.avatar} className="w-full h-full" />
                 </div>
                 <div>
                   <div className="text-xs text-slate-300 font-bold truncate max-w-[80px]">{opponent?.display_name}</div>
                   <div className="text-xs font-black text-teal-400">{oppXp} XP <span className="text-slate-600 font-medium">|</span> Lv {oppLevel}</div>
                   <div className="text-[10px] font-bold text-slate-500">{oppCompleted}/37 Chapters</div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Map Scrolling Area */}
      <div ref={mapRef} className="flex-1 overflow-y-auto overflow-x-hidden relative pt-40 pb-40 hide-scrollbar bg-slate-950">
        
        <BackgroundEnvironment />

        <div className="relative w-full h-[4000px] flex flex-col items-center justify-between py-10 z-10">
           
           {/* Final Goal */}
           <div className="text-center mb-10 relative">
              <div className="font-black text-2xl text-amber-400 tracking-widest drop-shadow-md mb-2">
                 FINISH
              </div>
              <div className="w-20 h-20 mx-auto rounded-full bg-slate-900 border-4 border-amber-500 flex items-center justify-center shadow-lg shadow-black/50">
                 <div className="text-4xl">🏆</div>
              </div>
           </div>

           {nodes.map((node, index) => {
             const isUserHere = userLevel === node.level
             const isOppHere = oppLevel === node.level
             const isCompleted = userLevel > node.level
             const isCurrent = userLevel === node.level
             const isStart = node.level === 1;
             const isFinish = node.level === 38;

             // Platform styles
             let platformTop = "bg-slate-800"
             let platformSide = "border-slate-900"
             let textColor = "text-slate-500"
             let innerGlow = ""

             if (isCompleted) {
                 platformTop = "bg-emerald-700"
                 platformSide = "border-emerald-950"
                 textColor = "text-emerald-100"
             } else if (isCurrent) {
                 platformTop = "bg-slate-700"
                 platformSide = "border-slate-900"
                 textColor = "text-white"
                 innerGlow = "ring-2 ring-cyan-400/50"
             } else {
                 platformTop = "bg-[#0f172a]"
                 platformSide = "border-[#020617]"
             }

             if (isFinish) {
                 platformTop = "bg-amber-400"
                 platformSide = "border-amber-700"
                 textColor = "text-amber-950"
             }

             // Draw line to next node
             const nextNode = index > 0 ? nodes[index - 1] : null;
             let lineAngle = 0;
             let lineLength = 0;
             if (nextNode) {
                 const dx = nextNode.xOffset - node.xOffset;
                 const dy = -105; // Matches the approx vertical space
                 lineLength = Math.round(Math.sqrt(dx*dx + dy*dy));
                 lineAngle = Math.round(Math.atan2(dy, dx) * (180 / Math.PI));
             }

             return (
               <div key={node.level} 
                    className="relative flex items-center justify-center h-[105px] w-full"
                    style={{ transform: `translateX(${node.xOffset}px)` }}>
                 
                 {/* Path Line */}
                 {nextNode && (
                     <div className={`absolute top-1/2 left-1/2 -z-10 h-1.5 origin-left rounded-full ${isCompleted ? 'bg-emerald-700/60' : ''}`}
                          style={{ 
                              width: `${lineLength}px`, 
                              transform: `rotate(${lineAngle}deg)`,
                              ...(isCompleted ? {} : {
                                  backgroundImage: 'linear-gradient(90deg, rgba(71, 85, 105, 0.4) 50%, transparent 50%)',
                                  backgroundSize: '12px 1.5px'
                              })
                          }} />
                 )}
                 
                 {/* Node Platform (3D Isometric) */}
                 <div className={`
                   relative w-[70px] h-[50px] rounded-[50%] flex items-center justify-center border-b-[6px] transition-all duration-500
                   ${platformTop} ${platformSide} ${innerGlow} shadow-lg shadow-black/40
                 `}>
                   <span className={`font-black text-sm tracking-wider ${textColor}`}>
                       {isStart ? 'START' : isFinish ? 'END' : node.level - 1}
                   </span>

                   {/* User Avatar */}
                   {isUserHere && (
                     <motion.div layoutId="user-avatar" 
                                 className="absolute -top-10 -left-4 z-30 flex flex-col items-center justify-center animate-[bounce_3s_infinite_ease-in-out]"
                                 onClick={() => setSelectedUser(currentUser)}>
                       <div className="w-12 h-12 p-1.5 rounded-full bg-slate-800 border-2 border-cyan-500 flex items-center justify-center shadow-lg relative z-10 cursor-pointer">
                         <AvatarIcon type={currentUser?.avatar} className="w-full h-full" />
                       </div>
                       <div className="w-8 h-2 bg-black/60 rounded-[50%] blur-[2px] mt-0.5" />
                     </motion.div>
                   )}

                   {/* Opponent Avatar */}
                   {isOppHere && (
                     <motion.div layoutId="opp-avatar" 
                                 className="absolute -top-9 -right-4 z-20 flex flex-col items-center justify-center animate-[bounce_3.5s_infinite_ease-in-out]"
                                 onClick={() => setSelectedUser(opponent)}>
                       <div className="w-10 h-10 p-1.5 rounded-full bg-slate-800 border-2 border-teal-500 flex items-center justify-center shadow-lg relative z-10 cursor-pointer opacity-90">
                         <AvatarIcon type={opponent?.avatar} className="w-full h-full" />
                       </div>
                       <div className="w-6 h-1.5 bg-black/60 rounded-[50%] blur-[2px] mt-0.5" />
                     </motion.div>
                   )}
                 </div>
               </div>
             )
           })}

        </div>
      </div>

      {/* Bottom HUD */}
      <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent pointer-events-none z-30">
         <div className="flex justify-center pointer-events-auto">
            <button onClick={() => setSelectedUser(currentUser)} 
                    className="w-full max-w-[280px] py-4 bg-slate-800 border border-teal-500/30 hover:bg-slate-700 hover:border-teal-400 text-white font-bold text-sm tracking-widest rounded-2xl shadow-lg shadow-black/50 flex items-center justify-center gap-2 transition-all active:scale-[0.98]">
              OPEN STUDY PANEL
            </button>
         </div>
      </div>

      {/* Overlays */}
      <AnimatePresence>
        {selectedUser && (
          <ProfileSheet 
            user={selectedUser} 
            currentUser={currentUser}
            isCurrentUser={selectedUser.id === currentUser?.id}
            onClose={() => setSelectedUser(null)}
            subjects={subjects}
            completions={completions.filter((c: any) => c.user_id === selectedUser.id)}
            allCompletions={completions}
            opponent={opponent}
          />
        )}
      </AnimatePresence>
      
      <ActivityFeed currentUser={currentUser} opponent={opponent} />
    </div>
  )
}
