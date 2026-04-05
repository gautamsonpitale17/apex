import { useState } from "react";
import { motion, useMotionValue, AnimatePresence } from "framer-motion";
import { Reveal } from "../components/Reveal.jsx";
import { SectionLabel } from "../components/SectionLabel.jsx";
import { TrainerCard } from "../components/TrainerCard.jsx";
import { TRAINERS } from "../constants/trainers.js";

// UPGRADE: Smooth drag carousel — replaces laggy auto-swipe on mobile
export function TrainersSection() {
  const [mobileIdx, setMobileIdx] = useState(0);
  const dragX = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragEnd = (_, info) => {
    const threshold = 60;
    if (info.offset.x < -threshold) setMobileIdx(p => Math.min(p+1, TRAINERS.length-1));
    else if (info.offset.x > threshold) setMobileIdx(p => Math.max(p-1, 0));
    setIsDragging(false);
  };

  return (
    <section id="trainers" className="py-24 md:py-32 bg-zinc-950 relative overflow-hidden">
      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative">
        <div className="text-center mb-16">
          <Reveal><SectionLabel>Our Team</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl md:text-6xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              ELITE <span className="text-red-600">TRAINERS</span>
            </h2>
          </Reveal>
        </div>

        {/* Desktop — 3D tilt grid */}
        <div className="hidden md:grid grid-cols-3 gap-6 perspective-1000">
          {TRAINERS.map(t=><TrainerCard key={t.name} t={t}/>)}
        </div>

        {/* Mobile — smooth drag-based carousel */}
        <div className="md:hidden select-none" style={{touchAction:"pan-y"}}>
          <motion.div
            drag="x"
            dragConstraints={{left:0,right:0}}
            dragElastic={0.15}
            style={{x:dragX}}
            onDragStart={()=>setIsDragging(true)}
            onDragEnd={handleDragEnd}
            className="cursor-grab active:cursor-grabbing">
            <AnimatePresence mode="wait">
              <motion.div
                key={mobileIdx}
                initial={{opacity:0,x:mobileIdx===0?0:40}}
                animate={{opacity:1,x:0}}
                exit={{opacity:0,x:-40}}
                transition={{duration:0.35,ease:[0.22,1,0.36,1]}}>
                <TrainerCard t={TRAINERS[mobileIdx]} />
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Dot indicators + prev/next arrows */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={()=>setMobileIdx(p=>Math.max(p-1,0))}
              className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-500 hover:border-red-600 hover:text-red-500 transition-colors disabled:opacity-30"
              disabled={mobileIdx===0}>‹</button>
            <div className="flex gap-2">
              {TRAINERS.map((_,i)=>(
                <button key={i} onClick={()=>setMobileIdx(i)} className={`w-2 h-2 rounded-full transition-all duration-300 ${i===mobileIdx?"bg-red-600 w-6":"bg-zinc-700"}`}/>
              ))}
            </div>
            <button onClick={()=>setMobileIdx(p=>Math.min(p+1,TRAINERS.length-1))}
              className="w-8 h-8 rounded-full border border-zinc-700 flex items-center justify-center text-zinc-500 hover:border-red-600 hover:text-red-500 transition-colors disabled:opacity-30"
              disabled={mobileIdx===TRAINERS.length-1}>›</button>
          </div>
          <p className="text-center text-zinc-600 text-[10px] mt-2 uppercase tracking-widest">Drag or tap arrows to browse</p>
        </div>
      </div>
    </section>
  );
}
