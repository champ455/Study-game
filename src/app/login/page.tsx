'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { login } from './actions'
import { LogIn } from 'lucide-react'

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
    <div className="min-h-screen flex items-center justify-center bg-slate-950 overflow-hidden relative selection:bg-fuchsia-500/30">
      
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-fuchsia-600/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-sm z-10 p-8"
      >
        <div className="text-center mb-10">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-fuchsia-500 to-purple-600 shadow-xl shadow-fuchsia-500/30 mb-6"
          >
            <span className="text-4xl">⚔️</span>
          </motion.div>
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-blue-400 mb-2">
            STUDY RACE
          </h1>
          <p className="text-slate-400 font-medium">Who will reach the exam first?</p>
        </div>

        <form action={handleSubmit} className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <input
              type="text"
              name="username"
              required
              placeholder="Username"
              className="w-full px-5 py-4 rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all font-medium"
            />
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <input
              type="password"
              name="password"
              required
              placeholder="Password"
              className="w-full px-5 py-4 rounded-2xl bg-slate-900/50 border border-slate-800 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all font-medium"
            />
          </motion.div>

          {error && (
            <motion.p 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="text-red-400 text-sm font-medium text-center"
            >
              {error}
            </motion.p>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="pt-2"
          >
            <button
              type="submit"
              disabled={isLoading}
              className="group relative w-full flex items-center justify-center gap-2 px-8 py-4 bg-slate-100 text-slate-950 font-bold rounded-2xl hover:bg-white focus:outline-none focus:ring-4 focus:ring-slate-100/20 active:scale-[0.98] transition-all disabled:opacity-50 disabled:active:scale-100"
            >
              {isLoading ? 'ENTERING...' : 'ENTER THE RACE'}
              {!isLoading && <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  )
}
