'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { login } from './actions'
import { LogIn, Flag } from 'lucide-react'

function BackgroundEnvironment() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none flex flex-col w-full h-full bg-[#0a0f1c] overflow-hidden">
      {/* Stars */}
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1px, transparent 1px)', backgroundSize: '60px 60px', backgroundPosition: '0 0' }} />
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #ffffff 1.5px, transparent 1.5px)', backgroundSize: '90px 90px', backgroundPosition: '20px 20px' }} />
      
      {/* Distant Mountains */}
      <svg className="absolute bottom-0 w-full h-[50vh]" preserveAspectRatio="none" viewBox="0 0 1000 400">
         <path d="M0,400 L0,250 L200,120 L400,280 L600,180 L850,290 L1000,220 L1000,400 Z" fill="#0f172a" />
         <path d="M0,400 L0,300 L250,150 L450,300 L700,100 L1000,320 L1000,400 Z" fill="#1e293b" />
         <path d="M0,400 L0,350 L300,200 L500,350 L750,250 L1000,350 L1000,400 Z" fill="#020617" opacity="0.6" />
      </svg>
      
      {/* Subtle path leading to center */}
      <svg className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[300px] h-[200px]" preserveAspectRatio="none" viewBox="0 0 300 200">
         <path d="M150,0 Q180,100 250,200 L50,200 Q120,100 150,0 Z" fill="#334155" opacity="0.15" />
      </svg>

      <div className="absolute bottom-0 inset-x-0 h-1/4 bg-gradient-to-t from-[#020617] to-transparent" />
    </div>
  )
}

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    const result = await login(formData)
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0f1c] overflow-hidden relative selection:bg-cyan-500/30">
      
      <BackgroundEnvironment />

      <main className="w-full max-w-md z-10 px-6 flex flex-col h-[100dvh] justify-center relative">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex flex-col items-center w-full"
        >
          {/* Logo */}
          <div className="mb-8 flex flex-col items-center">
            <div className="w-12 h-12 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shadow-lg mb-4">
              <Flag className="w-5 h-5 text-amber-500" />
            </div>
            
            {/* Title */}
            <h1 className="text-2xl font-black text-slate-100 tracking-wider mb-1">
              STUDY RACE
            </h1>
            
            {/* Subtitle */}
            <p className="text-xs font-medium text-slate-400">
              Who will reach the exam first?
            </p>
          </div>

          {/* Login Panel */}
          <div className="w-full bg-[#0f172a] border border-[#1e293b] rounded-2xl p-6 shadow-2xl">
            <form action={handleSubmit} className="space-y-5">
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Username</label>
                <input
                  type="text"
                  name="username"
                  required
                  placeholder="Enter username"
                  className="w-full px-4 py-3 rounded-xl bg-[#020617] border border-[#1e293b] text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-600/50 transition-all font-medium text-sm"
                />
              </div>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest pl-1">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Enter password"
                  className="w-full px-4 py-3 rounded-xl bg-[#020617] border border-[#1e293b] text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-600/50 transition-all font-medium text-sm"
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="text-red-400 text-[11px] font-bold text-center bg-red-950/30 border border-red-900/50 rounded-lg py-2"
                >
                  {error}
                </motion.div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#132830] border border-teal-600/40 text-slate-100 font-bold tracking-wider text-xs rounded-xl hover:bg-[#1a3842] hover:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100 shadow-md"
                >
                  {isLoading ? 'ENTERING...' : 'ENTER THE RACE'}
                  {!isLoading && <LogIn className="w-4 h-4 text-teal-500 group-hover:text-teal-400 group-hover:translate-x-1 transition-all" />}
                </button>
              </div>
            </form>
          </div>

          {/* Small Game Detail */}
          <div className="mt-8 flex items-center justify-center gap-3 text-[9px] font-black tracking-widest text-slate-600">
            <span>2 PLAYERS</span>
            <div className="w-1 h-1 rounded-full bg-slate-700" />
            <span>37 CHAPTERS</span>
            <div className="w-1 h-1 rounded-full bg-slate-700" />
            <span>1 FINISH LINE</span>
          </div>

        </motion.div>
      </main>
    </div>
  )
}
