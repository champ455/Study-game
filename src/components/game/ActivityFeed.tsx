'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell } from 'lucide-react'
import { createClient } from '@/utils/supabase/client'
import { formatDistanceToNow } from 'date-fns'
import AvatarIcon from './AvatarIcon'

export default function ActivityFeed({ currentUser, opponent }: any) {
  const [activities, setActivities] = useState<any[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unread, setUnread] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    async function fetchActivities() {
      const { data } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
      if (data) setActivities(data)
    }
    fetchActivities()

    const channel = supabase.channel('activity_feed')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activities' }, (payload) => {
        setActivities(prev => [payload.new, ...prev].slice(0, 20))
        if (!isOpen) setUnread(true)
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [isOpen])

  return (
    <>
      <div className="absolute top-4 right-4 z-30">
        <button 
          onClick={() => { setIsOpen(!isOpen); setUnread(false); }}
          className="relative w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700 shadow-xl text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <Bell className="w-5 h-5" />
          {unread && (
            <span className="absolute top-2 right-2 w-3 h-3 bg-cyan-500 rounded-full border-2 border-slate-800" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 50, scale: 0.9 }}
            className="absolute top-20 right-4 w-72 max-h-[60vh] bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl z-30 flex flex-col overflow-hidden"
          >
            <div className="p-4 border-b border-slate-800 font-bold text-slate-300 flex justify-between items-center">
              ACTIVITY FEED
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-4 hide-scrollbar">
              {activities.length === 0 ? (
                <div className="text-center text-slate-500 text-sm">No activity yet.</div>
              ) : (
                activities.map((act) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={act.id} 
                    className="flex gap-3 items-start"
                  >
                    <div className="w-8 h-8 p-1 bg-slate-800 rounded-lg shrink-0 flex items-center justify-center">
                      <AvatarIcon type={act.user_id === currentUser?.id ? currentUser?.avatar : opponent?.avatar} className="w-full h-full" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-200 leading-snug">
                        {act.description}
                      </div>
                      <div className="text-xs text-slate-500 mt-1 font-medium">
                        {formatDistanceToNow(new Date(act.created_at), { addSuffix: true })}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
