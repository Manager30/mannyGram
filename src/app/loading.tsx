'use client'

import { motion } from 'framer-motion'

export default function Loading() {
  return (
    <motion.div 
      // DYNAMIC BACKGROUND: Cycles through cosmic shades
      animate={{ 
        backgroundColor: ["#050505", "#0a0314", "#030814", "#050505"] 
      }}
      transition={{ 
        duration: 8, 
        repeat: Infinity, 
        ease: "easeInOut" 
      }}
      className="min-h-screen flex items-center justify-center overflow-hidden relative"
    >
      
      {/* VIBRANT GLOW BEAM - Moves behind the loader */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
        }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute w-[500px] h-[500px] bg-purple-600 rounded-full blur-[150px]"
      />

      <div className="relative flex flex-col items-center">
        
        {/* THE ORBIT SYSTEM */}
        <div className="relative w-32 h-32 mb-10 flex items-center justify-center">
          
          {/* OUTER RING: Thick, Frosted, and Slow */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-[1px] border-white/10 rounded-full border-t-purple-500 shadow-[0_0_30px_rgba(168,85,247,0.1)]"
          />

          {/* INNER RING: Fast, Neon, and Sharp */}
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
            className="absolute inset-4 border-[3px] border-transparent rounded-full border-b-pink-500 border-l-pink-500/30"
          />

          {/* THE "M" - Floating with Metallic Shine */}
          <motion.div 
            animate={{ 
              y: [0, -8, 0],
              scale: [1, 1.05, 1]
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="z-10"
          >
            <span className="text-6xl font-black italic bg-clip-text text-transparent bg-gradient-to-br from-white via-purple-200 to-pink-400 filter drop-shadow-[0_5px_15px_rgba(168,85,247,0.4)]">
              M
            </span>
          </motion.div>

          {/* PARTICLE ORBITS - Tiny dots flying around */}
          {[0, 120, 240].map((angle, i) => (
            <motion.div
              key={i}
              animate={{ rotate: 360 }}
              transition={{ duration: 2 + i, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
              style={{ rotate: angle }}
            >
              <div className="w-1.5 h-1.5 bg-white rounded-full absolute -top-0.5 left-1/2 shadow-[0_0_10px_white]" />
            </motion.div>
          ))}
        </div>

        {/* ENTHUSIASTIC STATUS TEXT */}
        <div className="text-center space-y-3">
          <motion.h2 
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-white font-black tracking-[0.4em] text-xs uppercase"
          >
            Powering Up
          </motion.h2>
          
          <p className="text-gray-500 font-medium text-[11px] tracking-wider italic">
            Preparing your personalized feed...
          </p>
        </div>
      </div>

      {/* FOOTER DETAIL */}
      <div className="absolute bottom-12 flex items-center gap-3 opacity-20">
        <div className="h-[1px] w-8 bg-white" />
        <span className="text-[9px] font-mono tracking-[0.5em] text-white">MANNYGRAM OS</span>
        <div className="h-[1px] w-8 bg-white" />
      </div>

    </motion.div>
  )
}