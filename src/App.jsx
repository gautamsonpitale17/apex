/*
  ╔══════════════════════════════════════════════════════════════╗
  ║      APEX FITNESS — Premium Gym Website v3.0 UPGRADED        ║
  ║      React + Tailwind CSS + Framer Motion                    ║
  ║                                                              ║
  ║  CHANGES v3.0:                                               ║
  ║  • Toast notification system for bookings                    ║
  ║  • Hero: 3D parallax + floating Live Occupancy card          ║
  ║  • Trainers: smooth drag-based carousel                      ║
  ║  • Dashboard: Challenges only + winner names                 ║
  ║  • Store: booking toast notifications                        ║
  ║  • PersonalTraining: WhatsApp connect trainer ↔ member       ║
  ║  • VirtualTour (Explore Apex): auto-scroll every 2s          ║
  ║  • Blog: auto-swipe, author names, modal, Personal Blog      ║
  ║  • Footer: cleaned, Instagram icon only                      ║
  ║  • 3D scroll depth & parallax throughout                     ║
  ╚══════════════════════════════════════════════════════════════╝

  npm install framer-motion
  Tailwind CSS configured
*/

import { useState, useEffect, useRef, useCallback, createContext, useContext } from "react";
import {
  motion, useInView, AnimatePresence, useScroll, useTransform, useMotionValue, useSpring,
} from "framer-motion";

// ─── ANIMATION VARIANTS ───────────────────────────────────────────────────────
const fadeUp    = { hidden:{opacity:0,y:50},  visible:{opacity:1,y:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
const fadeIn    = { hidden:{opacity:0},        visible:{opacity:1,     transition:{duration:0.8}} };
const slideLeft = { hidden:{opacity:0,x:-70}, visible:{opacity:1,x:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
const slideRight= { hidden:{opacity:0,x:70},  visible:{opacity:1,x:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
const scaleIn   = { hidden:{opacity:0,scale:0.85}, visible:{opacity:1,scale:1, transition:{duration:0.6,ease:[0.22,1,0.36,1]}} };
const staggerContainer = { hidden:{}, visible:{transition:{staggerChildren:0.1}} };
const staggerItem      = { hidden:{opacity:0,y:30}, visible:{opacity:1,y:0,transition:{duration:0.6,ease:[0.22,1,0.36,1]}} };

// ─── TOAST CONTEXT ────────────────────────────────────────────────────────────
const ToastContext = createContext(null);

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  }, []);

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      {/* Toast Container — fixed top-right */}
      <div className="fixed top-6 right-4 md:right-8 z-[200] flex flex-col gap-3 pointer-events-none max-w-sm w-full">
        <AnimatePresence>
          {toasts.map(t => (
            <motion.div key={t.id}
              initial={{ opacity:0, x:80, scale:0.9 }}
              animate={{ opacity:1, x:0,  scale:1  }}
              exit   ={{ opacity:0, x:80, scale:0.9 }}
              transition={{ type:"spring", stiffness:340, damping:30 }}
              className="pointer-events-auto bg-zinc-900/95 backdrop-blur-md border border-zinc-700 rounded-2xl px-5 py-4 shadow-2xl">
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">
                  {t.type==="owner" ? "🔔" : t.type==="whatsapp" ? "💬" : "✅"}
                </span>
                <p className="text-sm text-white font-semibold leading-relaxed">{t.msg}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  return useContext(ToastContext);
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function Reveal({ children, variant=fadeUp, delay=0, className="" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once:true, margin:"-80px" });
  return (
    <motion.div ref={ref} variants={variant} initial="hidden"
      animate={inView?"visible":"hidden"} transition={{delay}} className={className}>
      {children}
    </motion.div>
  );
}

function SectionLabel({ children }) {
  return (
    <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.4em] text-red-500 mb-4">
      <span className="w-6 h-px bg-red-600 inline-block" />
      {children}
      <span className="w-6 h-px bg-red-600 inline-block" />
    </span>
  );
}

// 3D Tilt Card wrapper — adds perspective tilt on hover
function TiltCard({ children, className="", intensity=12 }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5,0.5], [intensity,-intensity]), {stiffness:300,damping:30});
  const rotateY = useSpring(useTransform(x, [-0.5,0.5], [-intensity,intensity]), {stiffness:300,damping:30});

  const handleMouse = e => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.div ref={ref} style={{ rotateX, rotateY, transformStyle:"preserve-3d" }}
      onMouseMove={handleMouse} onMouseLeave={handleLeave}
      className={className}>
      {children}
    </motion.div>
  );
}

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GLOBAL_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Barlow:ital,wght@0,300;0,400;0,600;0,700;1,400;1,700;1,900&family=Barlow+Condensed:ital,wght@0,400;0,700;0,900;1,700;1,900&display=swap');
  html { scroll-behavior: smooth; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background:#000; }
  ::-webkit-scrollbar-thumb { background:#dc2626; border-radius:2px; }
  ::selection { background:#dc2626; }
  @keyframes ticker-scroll { from{transform:translateX(0)} to{transform:translateX(-50%)} }
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes pulse-red { 0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,0.4)} 50%{box-shadow:0 0 0 12px rgba(220,38,38,0)} }
  @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
  @keyframes float-slow { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
  @keyframes shimmer { 0%{transform:translateX(-100%)} 100%{transform:translateX(100%)} }
  .animate-ticker { animation:ticker-scroll 22s linear infinite; }
  .animate-ticker-slow { animation:ticker-scroll 38s linear infinite; }
  .glow-red { box-shadow:0 0 40px rgba(220,38,38,0.35); }
  .glow-red-sm { box-shadow:0 0 18px rgba(220,38,38,0.25); }
  .card-shine { position:relative; overflow:hidden; }
  .card-shine::after { content:''; position:absolute; inset:0; background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.06) 50%,transparent 60%); transform:translateX(-100%); transition:transform 0.55s ease; }
  .card-shine:hover::after { transform:translateX(100%); }
  .text-gradient { background:linear-gradient(180deg,#fff 0%,#71717a 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
  .swipe-container { overflow:hidden; touch-action:pan-y; }
  .animate-float { animation:float 3s ease-in-out infinite; }
  .animate-float-slow { animation:float-slow 4s ease-in-out infinite; }
  .animate-pulse-red { animation:pulse-red 2s ease-in-out infinite; }
  .perspective-1000 { perspective: 1000px; }
  input[type=range] { -webkit-appearance:none; appearance:none; height:4px; background:rgba(255,255,255,0.1); border-radius:2px; outline:none; }
  input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:18px; height:18px; border-radius:50%; background:#dc2626; cursor:pointer; }
  .star-btn { background:none; border:none; cursor:pointer; padding:0; font-size:1.5rem; transition:transform 0.1s; }
  .star-btn:hover { transform:scale(1.2); }
  .blog-modal-enter { animation: modal-in 0.35s cubic-bezier(0.22,1,0.36,1) both; }
  @keyframes modal-in { from{opacity:0;transform:scale(0.96) translateY(20px)} to{opacity:1;transform:scale(1) translateY(0)} }
`;

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ToastProvider>
      <div className="bg-black text-white overflow-x-hidden" style={{fontFamily:"'Barlow', sans-serif"}}>
        <style>{GLOBAL_STYLES}</style>
        <Navbar />
        <Hero />
        <PRTicker />
        <JoinedTicker />
        <AboutUs />
        <Services />
        <YogaSection />
        <Trainers />
        <MemberDashboard />
        <Leaderboard />
        <Testimonials />
        <Plans />
        <EcommerceStore />
        <PersonalTraining />
        <FitnessQuiz />
        <VirtualTour />
        <Blog />
        <OffersSection />
        <LocationSection />
        <Contact />
        <Footer />
        <WhatsApp />
      </div>
    </ToastProvider>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const navLinks = [
    {href:"#about",label:"About"},{href:"#services",label:"Facility"},
    {href:"#trainers",label:"Trainers"},{href:"#plans",label:"Pricing"},
    {href:"#store",label:"Store"},{href:"#contact",label:"Contact"},
  ];
  return (
    <>
      <motion.nav initial={{y:-80,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.6,ease:[0.22,1,0.36,1]}}
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled?"bg-black/95 backdrop-blur-md py-3 border-b border-white/5":"bg-transparent py-6"}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-8">
          <a href="#" className="flex items-end gap-1">
            <span className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none" style={{fontFamily:"'Oswald', sans-serif"}}>APE<span className="text-red-600">X</span></span>
            <span className="text-red-500 text-base font-light lowercase mb-[2px]">fitness</span>
          </a>
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <li key={l.href}>
                <a href={l.href} className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-400 hover:text-white transition-colors relative group">
                  {l.label}<span className="absolute -bottom-0.5 left-0 w-0 h-px bg-red-600 group-hover:w-full transition-all duration-300" />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            <motion.a href="#contact" whileHover={{scale:1.05,y:-1}} whileTap={{scale:0.97}}
              className="hidden md:inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-6 py-2.5 rounded-full font-black uppercase text-[11px] tracking-widest transition-colors glow-red-sm">
              Join Now
            </motion.a>
            <button onClick={()=>setMenuOpen(!menuOpen)} className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5" aria-label="Toggle menu">
              <motion.span animate={menuOpen?{rotate:45,y:7}:{rotate:0,y:0}} className="w-6 h-0.5 bg-white block origin-center" />
              <motion.span animate={menuOpen?{opacity:0}:{opacity:1}} className="w-6 h-0.5 bg-white block" />
              <motion.span animate={menuOpen?{rotate:-45,y:-7}:{rotate:0,y:0}} className="w-6 h-0.5 bg-white block origin-center" />
            </button>
          </div>
        </div>
      </motion.nav>
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}} transition={{duration:0.3}}
            className="fixed inset-x-0 top-0 z-40 bg-black/98 backdrop-blur-xl pt-24 pb-10 px-8 border-b border-zinc-800">
            <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col gap-2">
              {navLinks.map(l => (
                <motion.li key={l.href} variants={staggerItem}>
                  <a href={l.href} onClick={()=>setMenuOpen(false)}
                    className="flex items-center justify-between py-4 border-b border-zinc-900 text-2xl font-black uppercase tracking-tighter text-white hover:text-red-600 transition-colors"
                    style={{fontFamily:"'Oswald', sans-serif"}}>
                    {l.label}<span className="text-red-600 text-lg">→</span>
                  </a>
                </motion.li>
              ))}
              <motion.li variants={staggerItem} className="pt-6">
                <a href="#contact" onClick={()=>setMenuOpen(false)} className="block w-full text-center bg-red-600 py-4 rounded-2xl font-black uppercase text-sm tracking-widest">Join Now</a>
              </motion.li>
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────
// FIX: "PERFORMANCE DEFINED" text now uses responsive clamp and overflow-visible
// FIX: Live Occupancy card now floats with animate-float-slow
// UPGRADE: 3D depth parallax — background moves slower than foreground
function Hero() {
  const [count, setCount] = useState(18);
  const { scrollY } = useScroll();

  // Background parallax — slow movement
  const bgY = useTransform(scrollY, [0, 600], [0, 120]);
  // Foreground text pops forward on scroll
  const fgY = useTransform(scrollY, [0, 400], [0, -40]);
  // Floating card layer
  const cardScale = useTransform(scrollY, [0, 300], [1, 0.96]);

  useEffect(() => {
    const interval = setInterval(() => setCount(p=>Math.max(12,Math.min(35,p+(Math.random()>0.5?1:-1)))), 9000);
    return ()=>clearInterval(interval);
  }, []);

  const words = ["PERFORMANCE", "DEFINED"];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden perspective-1000">
      {/* BG image — slowest parallax layer */}
      <motion.div style={{y:bgY}} className="absolute inset-0 z-0 scale-110 will-change-transform">
        <img src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop"
          className="w-full h-full object-cover opacity-55" alt="APEX Gym" loading="lazy"/>
      </motion.div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-[1] bg-gradient-to-r from-black via-black/60 to-black/10" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-t from-black via-transparent to-black/30" />
      <div className="absolute bottom-0 left-1/4 w-96 h-64 bg-red-600/15 rounded-full blur-[120px] z-[1]" />

      {/* Foreground content — pops forward */}
      <motion.div style={{y:fgY}} className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 pt-24 w-full will-change-transform">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div initial={{opacity:0,x:-30}} animate={{opacity:1,x:0}} transition={{delay:0.3,duration:0.6}} className="flex items-center gap-3 mb-8">
              <span className="w-8 h-px bg-red-600" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-red-500" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>APEX Fitness Wardha</span>
            </motion.div>

            {/* FIXED: overflow-visible, min-w-0, allow text to wrap on very small screens */}
            <div style={{fontFamily:"'Oswald', sans-serif"}} className="overflow-visible">
              {words.map((word, wi) => (
                <div key={wi} className="overflow-visible">
                  <motion.h1
                    initial={{y:"110%"}}
                    animate={{y:"0%"}}
                    transition={{delay:0.5+wi*0.15, duration:0.8, ease:[0.22,1,0.36,1]}}
                    className={`font-black uppercase leading-[0.88] tracking-tighter break-words
                      ${wi===0?"text-white":"text-red-600"}
                    `}
                    style={{ fontSize:"clamp(3.5rem, 11vw, 9rem)", display:"block" }}>
                    {word}
                  </motion.h1>
                </div>
              ))}
            </div>

            <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.9,duration:0.6}}
              className="text-zinc-400 text-sm md:text-base max-w-sm mt-6 leading-relaxed font-semibold">
              Wardha's most elite training facility — where champions are forged and limits become legends.
            </motion.p>

            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:1.1,duration:0.6}} className="flex flex-wrap gap-4 mt-8">
              {/* Button 3D press effect */}
              <motion.a href="#contact"
                whileHover={{scale:1.05,y:-3,boxShadow:"0 20px 40px rgba(220,38,38,0.4)"}}
                whileTap={{scale:0.95,y:0}}
                className="bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-full font-black uppercase text-sm tracking-widest glow-red transition-all">
                Start Free Trial
              </motion.a>
              <motion.a href="#services"
                whileHover={{scale:1.05,y:-3}}
                whileTap={{scale:0.95,y:0}}
                className="border border-zinc-700 hover:border-red-600 text-white px-8 py-4 rounded-full font-black uppercase text-sm tracking-widest transition-all">
                Explore Facility
              </motion.a>
            </motion.div>
          </div>

          {/* Live Occupancy — floats up-down for visual emphasis */}
          <motion.div
            initial={{opacity:0,x:40}}
            animate={{opacity:1,x:0}}
            transition={{delay:0.8,duration:0.8}}
            style={{scale:cardScale}}
            className="hidden lg:flex flex-col gap-4 will-change-transform">

            {/* FLOATING Live Occupancy Card */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{ duration:3.5, repeat:Infinity, ease:"easeInOut" }}
              className="bg-black/60 backdrop-blur-md border border-zinc-800 rounded-3xl p-6 will-change-transform">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500">Live Occupancy</span>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </div>
              <div className="flex items-end gap-3">
                <span className="text-5xl font-black" style={{fontFamily:"'Oswald', sans-serif"}}>{count}</span>
                <span className="text-zinc-500 text-sm font-bold mb-1">/ 40 members</span>
              </div>
              <div className="mt-3 h-2 bg-zinc-900 rounded-full overflow-hidden">
                <motion.div className="h-full bg-red-600 rounded-full"
                  animate={{width:`${(count/40)*100}%`}}
                  transition={{duration:1}}/>
              </div>
            </motion.div>

            {/* Stats row — slight float offset */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration:4, repeat:Infinity, ease:"easeInOut", delay:0.5 }}
              className="grid grid-cols-3 gap-3 will-change-transform">
              {[["500+","Active Members"],["8+","Elite Trainers"],["18°C","Controlled Temp"]].map(([n,l])=>(
                <div key={l} className="bg-black/60 backdrop-blur-md border border-zinc-800 rounded-2xl p-4 text-center">
                  <div className="text-2xl font-black text-red-600" style={{fontFamily:"'Oswald', sans-serif"}}>{n}</div>
                  <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mt-1">{l}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:1.8}} className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">Scroll</span>
        <motion.div animate={{y:[0,8,0]}} transition={{repeat:Infinity,duration:1.5}} className="w-px h-8 bg-gradient-to-b from-zinc-600 to-transparent" />
      </motion.div>
    </section>
  );
}

// ─── TICKERS ──────────────────────────────────────────────────────────────────
function PRTicker() {
  const items = ["COMPETITION-GRADE EQUIPMENT","❄️ 18°C CLIMATE CONTROL","🏃 CARDIO THEATER","🧘 YOGA STUDIO","⚡ HIGH SPEED WIFI","🚗 SECURE PARKING","🔥 HIIT CLASSES","🏆 ELITE COACHING"];
  return (
    <div className="py-5 bg-red-600 overflow-hidden flex items-center">
      <div className="flex animate-ticker whitespace-nowrap">
        {[...items,...items].map((item,i)=>(
          <span key={i} className="mx-8 text-[11px] font-black uppercase tracking-[0.3em] text-white">{item}</span>
        ))}
      </div>
    </div>
  );
}

function JoinedTicker() {
  const names=["Rahul","Priya","Akshay","Kavita","Sanjay","Neha","Vikram","Ananya","Rohan","Shruti"];
  const [cur,setCur]=useState(0);
  useEffect(()=>{const i=setInterval(()=>setCur(p=>(p+1)%names.length),3000);return()=>clearInterval(i);},[]);
  return (
    <div className="py-4 bg-zinc-950 border-y border-zinc-900 flex items-center justify-center gap-4">
      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
      <AnimatePresence mode="wait">
        <motion.span key={cur} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:0.3}}
          className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
          🎉 <span className="text-white">{names[cur]}</span> just joined APEX Fitness!
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

// ─── ABOUT ────────────────────────────────────────────────────────────────────
function AboutUs() {
  const stats=[["500+","Members"],["8+","Trainers"],["5★","Rated"],["3+","Years"]];
  return (
    <section id="about" className="py-24 md:py-32 bg-black">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <Reveal variant={slideLeft}>
            <div className="relative">
              <img src="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1975&auto=format&fit=crop"
                className="rounded-3xl w-full h-[500px] object-cover" alt="APEX Interior" loading="lazy"/>
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-4 gap-3">
                {stats.map(([n,l])=>(
                  <div key={l} className="bg-black/80 backdrop-blur border border-zinc-800 rounded-2xl p-3 text-center">
                    <div className="text-xl font-black text-red-600" style={{fontFamily:"'Oswald', sans-serif"}}>{n}</div>
                    <div className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <div>
            <Reveal><SectionLabel>Who We Are</SectionLabel></Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-5xl md:text-6xl font-black uppercase leading-[0.9] mb-6" style={{fontFamily:"'Oswald', sans-serif"}}>
                BUILT FOR <span className="text-red-600">CHAMPIONS</span>
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="text-zinc-400 leading-relaxed mb-6">
                APEX Fitness is Wardha's most premium training facility. We provide competition-grade equipment,
                elite coaching, and a climate-controlled environment engineered for peak performance.
              </p>
              <p className="text-zinc-400 leading-relaxed mb-8">
                Whether you're starting your fitness journey or competing at the highest level,
                APEX is built to take you further than you've ever gone.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <motion.a href="#contact" whileHover={{scale:1.05,y:-2}} whileTap={{scale:0.96}}
                className="inline-flex items-center gap-3 bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-full font-black uppercase text-sm tracking-widest transition-colors glow-red-sm">
                Book Free Trial <span>→</span>
              </motion.a>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SERVICES / FACILITY ───────────────────────────────────────────────────────
const SERVICES = [
  { icon:"", title:"Competition-Grade Equipment", desc:"Calibrated steel & high-temp bumper plates, specialty bars: Hex, Safety Squat, Swiss & Multi-grip.", accent:"bg-red-600/10 border-red-600/20" },
  { icon:"", title:"Climate-Controlled Zone", desc:"Strictly maintained at 18°C for optimal performance output and faster recovery.", accent:"bg-blue-600/10 border-blue-600/20" },
  { icon:"", title:"Cardio Theater", desc:"High-end endurance deck with personal screens for an immersive cardio experience.", accent:"bg-orange-600/10 border-orange-600/20" },
  { icon:"", title:"Yoga & Recovery Studio", desc:"Dedicated in-gym studio for daily yoga and mindfulness sessions to complement training.", accent:"bg-emerald-600/10 border-emerald-600/20" },
  { icon:"", title:"High-Speed Guest Wi-Fi", desc:"Ultra-fast fiber internet throughout the facility for seamless music and streaming.", accent:"bg-purple-600/10 border-purple-600/20" },
  { icon:"", title:"Secure Parking", desc:"Dedicated, well-lit parking with 24/7 CCTV surveillance for your peace of mind.", accent:"bg-amber-600/10 border-amber-600/20" },
];

function Services() {
  const [activeIdx, setActiveIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(()=>setActiveIdx(p=>(p+1)%SERVICES.length),2000);
    return ()=>clearInterval(timer);
  },[]);
  return (
    <section id="services" className="py-24 md:py-32 bg-zinc-950 relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{backgroundImage:"linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",backgroundSize:"60px 60px"}} />
      <div className="max-w-7xl mx-auto px-6 md:px-8 relative">
        <div className="text-center mb-16">
          <Reveal><SectionLabel>Facility</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl md:text-6xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              WORLD-CLASS <span className="text-red-600">SPECS</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}><p className="mt-4 text-zinc-500 max-w-md mx-auto text-sm uppercase tracking-widest font-semibold">Every corner of APEX is engineered for peak performance</p></Reveal>
        </div>
        {/* Desktop 3D tilt grid */}
        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{once:true,margin:"-60px"}}
          className="hidden md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 perspective-1000">
          {SERVICES.map(s=>(
            <motion.div key={s.title} variants={staggerItem}
              whileHover={{ y:-8, scale:1.02, rotateX:2, rotateY:-2 }}
              transition={{type:"spring",stiffness:300,damping:20}}
              style={{transformStyle:"preserve-3d"}}
              className={`relative p-7 rounded-3xl border bg-black card-shine cursor-default group ${s.accent}`}>
              <div className="text-4xl mb-5">{s.icon}</div>
              <h3 className="text-xl font-black uppercase text-white mb-2 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{s.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
        {/* Mobile auto-swipe carousel */}
        <div className="md:hidden">
          <AnimatePresence mode="wait">
            <motion.div key={activeIdx} initial={{opacity:0,x:60}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-60}} transition={{duration:0.4}}
              className={`relative p-7 rounded-3xl border bg-black ${SERVICES[activeIdx].accent}`}>
              <div className="text-5xl mb-5">{SERVICES[activeIdx].icon}</div>
              <h3 className="text-2xl font-black uppercase text-white mb-2" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{SERVICES[activeIdx].title}</h3>
              <p className="text-zinc-400 text-sm leading-relaxed">{SERVICES[activeIdx].desc}</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex justify-center gap-2 mt-4">
            {SERVICES.map((_,i)=>(
              <button key={i} onClick={()=>setActiveIdx(i)} className={`w-2 h-2 rounded-full transition-all ${i===activeIdx?"bg-red-600 w-6":"bg-zinc-700"}`}/>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── YOGA ─────────────────────────────────────────────────────────────────────
const YOGA_IMGS=[
  "https://images.unsplash.com/photo-1588286840104-8957b019727f?q=80&w=2070&auto=format&fit=crop",
];
function YogaSection() {
  const [cur,setCur]=useState(0);
  useEffect(()=>{const i=setInterval(()=>setCur(p=>(p+1)%YOGA_IMGS.length),3500);return()=>clearInterval(i);},[]);
  return (
    <section className="py-24 md:py-32 bg-black border-t border-zinc-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <Reveal><SectionLabel>Balance</SectionLabel></Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-5xl md:text-7xl font-black uppercase leading-[0.9] mb-6" style={{fontFamily:"'Oswald', sans-serif"}}>
                MIND <span className="text-red-600">&</span><br/>FLOW
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="text-zinc-400 leading-relaxed max-w-md mb-8">
                Peak performance starts with mental clarity. Our in-gym yoga studio provides the perfect fusion of intense training and mindful recovery — daily sessions, expert instructors.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="flex flex-wrap gap-3">
                {["In-Gym Studio","Daily Sessions","All Levels","Expert Led"].map(tag=>(
                  <span key={tag} className="px-4 py-2 rounded-full border border-zinc-700 text-[11px] font-black uppercase tracking-widest text-zinc-300 hover:border-red-600 hover:text-red-500 transition-colors cursor-default">{tag}</span>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal variant={slideRight} className="order-1 lg:order-2">
            <div className="relative rounded-3xl overflow-hidden border border-zinc-800 h-[480px]">
              <AnimatePresence mode="wait">
                <motion.img key={cur} src={YOGA_IMGS[cur]} alt="Yoga at APEX"
                  initial={{opacity:0,scale:1.05}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.98}} transition={{duration:0.8}}
                  className="absolute inset-0 w-full h-full object-cover" />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {YOGA_IMGS.map((_,i)=>(
                  <button key={i} onClick={()=>setCur(i)} className={`w-2 h-2 rounded-full transition-all ${i===cur?"bg-white w-5":"bg-white/40"}`}/>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── TRAINERS ─────────────────────────────────────────────────────────────────
// UPGRADE: Smooth drag-based carousel for mobile, no jitter
const TRAINERS=[
  { name:"Arjun Deshmukh", role:"Head Strength Coach", exp:"8 Years", spec:"Powerlifting & Hypertrophy",
    img:"https://images.unsplash.com/photo-1571731956672-f2b94d7dd0cb?q=80&w=776&auto=format&fit=crop",
    rating:4.9, reviews:[], phone:"919022095010" },
  { name:"Kavya Nair", role:"Yoga & Wellness Lead", exp:"6 Years", spec:"Flexibility & Recovery",
    img:"https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=776&auto=format&fit=crop",
    rating:4.8, reviews:[], phone:"919022095011" },
  { name:"Rohan Patil", role:"Cardio & Conditioning", exp:"5 Years", spec:"HIIT & Functional Fitness",
    img:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=776&auto=format&fit=crop",
    rating:4.7, reviews:[], phone:"919022095012" },
];

function StarRating({ rating, onRate }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(star=>(
        <button key={star} className="star-btn" onMouseEnter={()=>setHover(star)} onMouseLeave={()=>setHover(0)} onClick={()=>onRate&&onRate(star)}>
          <span style={{color:(hover||rating)>=star?"#f59e0b":"#3f3f46",fontSize:"1.1rem"}}>★</span>
        </button>
      ))}
    </div>
  );
}

function TrainerCard({ t }) {
  const [trainerRating, setTrainerRating] = useState(t.rating);
  const [reviews, setReviews] = useState(t.reviews);
  const [showReview, setShowReview] = useState(false);
  const [review, setReview] = useState("");
  const [userRating, setUserRating] = useState(0);

  const submitReview = () => {
    if (!review.trim() || !userRating) return;
    const newReviews = [...reviews, { name:"You", text:review, rating:userRating }];
    setReviews(newReviews);
    const avg = newReviews.reduce((a,r)=>a+r.rating,0)/newReviews.length;
    setTrainerRating(Math.round((trainerRating + avg)/2*10)/10);
    setReview(""); setUserRating(0); setShowReview(false);
  };

  return (
    <TiltCard intensity={6} className="h-full">
      <motion.div
        whileHover={{y:-8}}
        transition={{type:"spring",stiffness:250,damping:20}}
        className="group relative rounded-3xl overflow-hidden border border-zinc-800 hover:border-red-600/50 bg-black h-full"
        style={{transformStyle:"preserve-3d"}}>
        <div className="relative h-72 overflow-hidden">
          <img src={t.img} alt={t.name} className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent" />
        </div>
        <div className="p-6 relative">
          <div className="absolute -top-5 right-6 bg-red-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{t.exp}</div>
          <h3 className="text-xl font-black uppercase text-white mb-1 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{t.name}</h3>
          <p className="text-red-500 text-xs font-bold uppercase tracking-widest mb-2">{t.role}</p>
          <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wide mb-3">{t.spec}</p>
          <div className="flex items-center gap-2 mb-4">
            <StarRating rating={trainerRating} />
            <span className="text-xs font-bold text-yellow-500">{trainerRating}</span>
            <span className="text-xs text-zinc-600">({reviews.length} reviews)</span>
          </div>
          <button onClick={()=>setShowReview(!showReview)}
            className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors">
            {showReview?"Close":"Write Review"} →
          </button>
          {showReview && (
            <motion.div initial={{opacity:0,height:0}} animate={{opacity:1,height:"auto"}} className="mt-3 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Your rating:</span>
                <StarRating rating={userRating} onRate={setUserRating} />
              </div>
              <textarea value={review} onChange={e=>setReview(e.target.value)}
                placeholder="Share your experience..." rows={2}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none resize-none focus:border-red-600 transition-colors"/>
              <button onClick={submitReview} className="w-full bg-red-600 hover:bg-red-500 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors">Submit</button>
            </motion.div>
          )}
          {reviews.length>0 && (
            <div className="mt-3 space-y-2 max-h-28 overflow-y-auto">
              {reviews.slice(-3).map((r,i)=>(
                <div key={i} className="bg-zinc-900/50 rounded-xl p-2">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-black text-white">{r.name}</span>
                    <div className="flex">{[1,2,3,4,5].map(s=><span key={s} style={{color:r.rating>=s?"#f59e0b":"#3f3f46",fontSize:"0.7rem"}}>★</span>)}</div>
                  </div>
                  <p className="text-[11px] text-zinc-400">{r.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </TiltCard>
  );
}

// UPGRADE: Smooth drag carousel — replaces laggy auto-swipe on mobile
function Trainers() {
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

// ─── MEMBER DASHBOARD ──────────────────────────────────────────────────────────
// CHANGE: Removed Progress, Badges, Leaderboard tabs
// CHANGE: Kept only Challenges tab with winner names
// CHANGE: Removed "Join More Challenges" button
function MemberDashboard() {
  const [challenges] = useState([
    { name:"30-Day Squat Challenge",   progress:100, participants:124, winner:"🏆 Akshay R.",   ended:true  },
    { name:"Cardio King — Oct",         progress:68,  participants:89,  winner:"In Progress 🔥", ended:false },
    { name:"Yoga Flow 14 Days",         progress:100, participants:57,  winner:"🏆 Kavita D.",   ended:true  },
    { name:"HIIT Blitz — Nov",          progress:30,  participants:43,  winner:"In Progress 🔥", ended:false },
  ]);

  return (
    <section className="py-24 md:py-32 bg-black border-t border-zinc-900">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Members Area</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              YOUR <span className="text-red-600">DASHBOARD</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}><p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">Conquer challenges. Claim your glory.</p></Reveal>
        </div>

        <Reveal delay={0.2}>
          {/* Section header */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl">🏆</span>
            <h3 className="text-2xl font-black uppercase text-white" style={{fontFamily:"'Oswald', sans-serif"}}>Active Challenges</h3>
          </div>

          <div className="space-y-4">
            {challenges.map((c,i)=>(
              <motion.div key={i}
                initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}}
                className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-2xl p-5 transition-colors">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <h4 className="font-black uppercase text-sm text-white">{c.name}</h4>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500">{c.participants} members</span>
                    {/* Winner badge */}
                    <span className={`text-xs font-black px-3 py-1 rounded-full ${c.ended
                      ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/30"
                      : "bg-red-600/10 text-red-400 border border-red-600/30"}`}>
                      {c.winner}
                    </span>
                  </div>
                </div>
                <div className="h-2 bg-zinc-900 rounded-full mb-2 overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${c.ended ? "bg-yellow-500" : "bg-red-600"}`}
                    initial={{width:0}}
                    whileInView={{width:`${c.progress}%`}}
                    viewport={{once:true}}
                    transition={{delay:0.3+i*0.1,duration:0.8}}/>
                </div>
                <div className="flex justify-between text-[10px] text-zinc-600 uppercase tracking-widest">
                  <span>{c.ended ? "Completed" : "In Progress"}</span>
                  <span>{c.progress}%</span>
                </div>
              </motion.div>
            ))}
          </div>
          {/* NOTE: "Join More Challenges" button has been removed per requirements */}
        </Reveal>
      </div>
    </section>
  );
}

// ─── LEADERBOARD ──────────────────────────────────────────────────────────────
function Leaderboard() {
  const [tab,setTab]=useState("men");
  const LEADERBOARD={
    men:[{rank:"01",name:"Akshay",lift:"240KG Squat",medal:"🥇"},{rank:"02",name:"Gautam",lift:"210KG Deadlift",medal:"🥈"},{rank:"03",name:"Sagar",lift:"180KG Deadlift",medal:"🥉"}],
    women:[{rank:"01",name:"Prerna",lift:"140KG Deadlift",medal:"🥇"},{rank:"02",name:"Sneha",lift:"75KG Bench Press",medal:"🥈"},{rank:"03",name:"Sakshi",lift:"90KG Squat",medal:"🥉"}],
  };
  return (
    <section className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900">
      <div className="max-w-2xl mx-auto px-6">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Hall of Fame</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              APEX <span className="text-red-600">LEADERBOARD</span>
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <div className="flex gap-2 p-1 bg-zinc-900 rounded-2xl mb-8">
            {["men","women"].map(t=>(
              <motion.button key={t} onClick={()=>setTab(t)} whileTap={{scale:0.97}}
                className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${tab===t?"bg-red-600 text-white":"text-zinc-500 hover:text-white"}`}>
                {t==="men"?"👨 Men":"👩 Women"}
              </motion.button>
            ))}
          </div>
        </Reveal>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}} transition={{duration:0.35}} className="space-y-3">
            {LEADERBOARD[tab].map((entry,i)=>(
              <motion.div key={entry.name} initial={{opacity:0,x:-30}} animate={{opacity:1,x:0}} transition={{delay:i*0.1}} whileHover={{x:4,borderColor:"rgba(220,38,38,0.5)"}}
                className="flex items-center justify-between p-5 rounded-2xl bg-black border border-zinc-800 cursor-default group transition-all">
                <div className="flex items-center gap-5">
                  <span className="text-2xl">{entry.medal}</span>
                  <span className="text-2xl font-black text-zinc-700 group-hover:text-red-600 transition-colors" style={{fontFamily:"'Oswald', sans-serif"}}>{entry.rank}</span>
                  <h4 className="font-black uppercase tracking-tighter text-white group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif",fontSize:"1.1rem"}}>{entry.name}</h4>
                </div>
                <span className="text-base font-black italic text-red-600" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{entry.lift}</span>
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── TESTIMONIALS ─────────────────────────────────────────────────────────────
const TESTIMONIALS=[
  {name:"Rahul Sharma",role:"Member — 2 Years",text:"APEX completely transformed my physique and mindset. The equipment quality is unmatched, and the atmosphere pushes you to your absolute limit every session.",rating:5},
  {name:"Priya Mehta",role:"Member — 1 Year",text:"Best gym in Wardha, no contest. The 18°C climate control makes such a difference — I can train harder and longer. The yoga sessions are a perfect complement.",rating:5},
  {name:"Akshay Thorat",role:"Competitive Lifter",text:"The specialty bars and calibrated plates are exactly what serious powerlifters need. I hit my all-time squat record here. This place breeds champions.",rating:5},
  {name:"Kavita Desai",role:"Member — 18 Months",text:"As someone who was intimidated by gyms, APEX welcomed me with open arms. Kavya's yoga classes changed my life — I've never felt stronger or more peaceful.",rating:5},
];

function Testimonials() {
  const [cur,setCur]=useState(0);
  const [userReview,setUserReview]=useState("");
  const [userRating,setUserRating]=useState(0);
  const [reviews,setReviews]=useState(TESTIMONIALS);
  const [showForm,setShowForm]=useState(false);

  useEffect(()=>{const i=setInterval(()=>setCur(p=>(p+1)%reviews.length),4000);return()=>clearInterval(i);},[reviews.length]);

  const submit=()=>{
    if(!userReview.trim()||!userRating)return;
    setReviews(p=>[...p,{name:"You",role:"New Member",text:userReview,rating:userRating}]);
    setUserReview("");setUserRating(0);setShowForm(false);
  };

  return (
    <section className="py-24 md:py-32 bg-black border-t border-zinc-900">
      <div className="max-w-4xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Social Proof</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              MEMBER <span className="text-red-600">REVIEWS</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="flex items-center justify-center gap-3 mt-4">
              <div className="flex">{[1,2,3,4,5].map(s=><span key={s} style={{color:"#f59e0b",fontSize:"1.5rem"}}>★</span>)}</div>
              <span className="text-2xl font-black text-white" style={{fontFamily:"'Oswald', sans-serif"}}>5.0</span>
              <span className="text-zinc-500 text-sm">({reviews.length} reviews)</span>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={cur} initial={{opacity:0,x:80}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-80}} transition={{duration:0.5}}
                className="bg-zinc-950 border border-zinc-800 rounded-3xl p-8 md:p-10">
                <div className="flex mb-4">{[1,2,3,4,5].map(s=><span key={s} style={{color:reviews[cur].rating>=s?"#f59e0b":"#3f3f46",fontSize:"1.2rem"}}>★</span>)}</div>
                <p className="text-zinc-300 text-lg leading-relaxed mb-6 italic">"{reviews[cur].text}"</p>
                <div>
                  <div className="font-black uppercase text-white" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{reviews[cur].name}</div>
                  <div className="text-xs text-red-500 font-bold uppercase tracking-widest">{reviews[cur].role}</div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {reviews.map((_,i)=>(
              <button key={i} onClick={()=>setCur(i)} className={`w-2 h-2 rounded-full transition-all ${i===cur?"bg-red-600 w-8":"bg-zinc-700"}`}/>
            ))}
          </div>
          <div className="text-center mt-8">
            <button onClick={()=>setShowForm(!showForm)}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-600 text-white px-6 py-3 rounded-full text-xs font-black uppercase tracking-widest transition-all">
              + Write a Review
            </button>
          </div>
          {showForm && (
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="mt-6 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 space-y-4">
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Your Rating</label>
                <div className="flex gap-1 mt-2">
                  {[1,2,3,4,5].map(s=>(
                    <button key={s} className="star-btn" onClick={()=>setUserRating(s)}>
                      <span style={{color:userRating>=s?"#f59e0b":"#3f3f46",fontSize:"1.5rem"}}>★</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] text-zinc-500 uppercase tracking-widest font-black">Your Review</label>
                <textarea value={userReview} onChange={e=>setUserReview(e.target.value)} rows={3} placeholder="Share your APEX experience..."
                  className="w-full mt-2 bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-sm text-white placeholder:text-zinc-600 outline-none resize-none transition-colors"/>
              </div>
              <button onClick={submit} className="w-full bg-red-600 hover:bg-red-500 py-3 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors">Submit Review</button>
            </motion.div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ─── PLANS ────────────────────────────────────────────────────────────────────
const PLANS=[
  { name:"Starter",     price:999,  features:["Gym Access","Locker","Basic Coaching","Group Classes","Wi-Fi"],                                                           popular:false, color:"border-zinc-700" },
  { name:"Performance", price:1799, features:["Everything in Starter","1-on-1 Sessions (2/mo)","Yoga Studio","Nutrition Guidance","Guest Passes (2/mo)","Priority Booking"], popular:true, color:"border-red-600" },
  { name:"Elite",       price:2999, features:["Everything in Performance","Unlimited PT","Diet Plans","Supplement Discounts","Locker Priority","VIP Events","Online Access"], popular:false, color:"border-zinc-700" },
];

function Plans() {
  const [billing, setBilling] = useState("monthly");
  const [family, setFamily] = useState(false);
  const [members, setMembers] = useState(2);
  const [planIdx, setPlanIdx] = useState(0);
  const swipeRef = useRef(null);
  const [startX, setStartX] = useState(null);

  const handleTouchStart = e => setStartX(e.touches[0].clientX);
  const handleTouchEnd = e => {
    if (startX===null) return;
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff)>50) setPlanIdx(p=>diff>0?Math.min(p+1,PLANS.length-1):Math.max(p-1,0));
    setStartX(null);
  };
  const getPrice = plan => {
    let p = billing==="yearly" ? Math.round(plan.price*0.8) : plan.price;
    if (family) p = Math.round(p * (1 + (members-1)*0.6));
    return p;
  };

  return (
    <section id="plans" className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900">
      <div className="max-w-6xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Membership</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl md:text-6xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              CHOOSE YOUR <span className="text-red-600">PLAN</span>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="flex items-center justify-center gap-4 mt-6">
              <span className={`text-sm font-bold uppercase tracking-widest ${billing==="monthly"?"text-white":"text-zinc-500"}`}>Monthly</span>
              <button onClick={()=>setBilling(b=>b==="monthly"?"yearly":"monthly")}
                className={`relative w-14 h-7 rounded-full transition-colors ${billing==="yearly"?"bg-red-600":"bg-zinc-700"}`}>
                <motion.div className="absolute top-1 left-1 w-5 h-5 bg-white rounded-full" animate={{x:billing==="yearly"?28:0}} transition={{type:"spring",stiffness:400,damping:30}}/>
              </button>
              <span className={`text-sm font-bold uppercase tracking-widest ${billing==="yearly"?"text-white":"text-zinc-500"}`}>Yearly <span className="text-red-500 text-[10px]">-20%</span></span>
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="flex items-center justify-center gap-4 mt-4">
              <span className="text-sm text-zinc-500 font-bold uppercase tracking-widest">Family Plan</span>
              <button onClick={()=>setFamily(f=>!f)} className={`relative w-10 h-6 rounded-full transition-colors ${family?"bg-red-600":"bg-zinc-700"}`}>
                <motion.div className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full" animate={{x:family?16:0}} transition={{type:"spring",stiffness:400,damping:30}}/>
              </button>
              {family && <div className="flex items-center gap-2"><span className="text-sm text-zinc-400">Members:</span>
                <input type="range" min="2" max="6" value={members} onChange={e=>setMembers(+e.target.value)} className="w-20"/>
                <span className="text-white font-black">{members}</span></div>}
            </div>
          </Reveal>
        </div>
        {/* Desktop 3D tilt cards */}
        <div className="hidden md:grid grid-cols-3 gap-6 perspective-1000">
          {PLANS.map((plan,i)=>(
            <motion.div key={plan.name}
              whileHover={{y:-10, rotateX:2, rotateY:i===0?3:i===2?-3:0, scale:1.02}}
              transition={{type:"spring",stiffness:250,damping:20}}
              style={{transformStyle:"preserve-3d"}}
              className={`relative bg-black border-2 rounded-3xl p-8 card-shine ${plan.color}`}>
              {plan.popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest glow-red-sm">Most Popular</div>}
              <h3 className="text-2xl font-black uppercase mb-2 text-white" style={{fontFamily:"'Oswald', sans-serif"}}>{plan.name}</h3>
              <div className="flex items-end gap-1 mb-6">
                <span className="text-5xl font-black text-white" style={{fontFamily:"'Oswald', sans-serif"}}>₹{getPrice(plan).toLocaleString()}</span>
                <span className="text-zinc-500 text-sm mb-1">/mo</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map(f=>(
                  <li key={f} className="flex items-center gap-3 text-sm text-zinc-400"><span className="text-red-500 font-black">✓</span>{f}</li>
                ))}
              </ul>
              <motion.a href="#contact" whileHover={{scale:1.02}} whileTap={{scale:0.97}}
                className={`block w-full text-center py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors ${plan.popular?"bg-red-600 hover:bg-red-500 text-white glow-red-sm":"border border-zinc-700 hover:border-red-600 text-white"}`}>
                Get Started
              </motion.a>
            </motion.div>
          ))}
        </div>
        {/* Mobile swipe */}
        <div className="md:hidden" ref={swipeRef} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          <AnimatePresence mode="wait">
            <motion.div key={planIdx} initial={{opacity:0,x:80}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-80}} transition={{duration:0.35}}
              className={`relative bg-black border-2 rounded-3xl p-8 ${PLANS[planIdx].color}`}>
              {PLANS[planIdx].popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 px-6 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">Most Popular</div>}
              <h3 className="text-3xl font-black uppercase mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>{PLANS[planIdx].name}</h3>
              <div className="flex items-end gap-1 mb-6">
                <span className="text-6xl font-black" style={{fontFamily:"'Oswald', sans-serif"}}>₹{getPrice(PLANS[planIdx]).toLocaleString()}</span>
                <span className="text-zinc-500 mb-1">/mo</span>
              </div>
              <ul className="space-y-3 mb-8">
                {PLANS[planIdx].features.map(f=>(
                  <li key={f} className="flex items-center gap-3 text-sm text-zinc-400"><span className="text-red-500 font-black">✓</span>{f}</li>
                ))}
              </ul>
              <a href="#contact" className={`block w-full text-center py-4 rounded-2xl font-black uppercase text-sm tracking-widest ${PLANS[planIdx].popular?"bg-red-600 text-white":"border border-zinc-700 text-white"}`}>Get Started</a>
            </motion.div>
          </AnimatePresence>
          <div className="flex justify-center gap-3 mt-6">
            {PLANS.map((_,i)=>(
              <button key={i} onClick={()=>setPlanIdx(i)} className={`w-2 h-2 rounded-full transition-all ${i===planIdx?"bg-red-600 w-8":"bg-zinc-700"}`}/>
            ))}
          </div>
          <p className="text-center text-zinc-600 text-xs mt-3">← Swipe to compare plans →</p>
        </div>
      </div>
    </section>
  );
}

// ─── E-COMMERCE STORE ─────────────────────────────────────────────────────────
// UPGRADE: Booking notifications — product name, quantity, customer name shown via toast
const PRODUCTS=[
  {id:1,name:"APEX Elite Tee",       price:799,  cat:"Apparel",       img:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=400&auto=format&fit=crop",badge:"Best Seller"},
  {id:2,name:"Performance Shaker",   price:499,  cat:"Accessories",   img:"https://images.unsplash.com/photo-1593095948071-474c5cc2989d?q=80&w=400&auto=format&fit=crop",badge:"New"},
  {id:3,name:"Whey Protein 2kg",     price:2499, cat:"Supplements",   img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=400&auto=format&fit=crop",badge:"🤖 AI Pick"},
  {id:4,name:"AI Meal Plan",         price:299,  cat:"Digital",       img:"https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=400&auto=format&fit=crop",badge:"AI Powered"},
  {id:5,name:"APEX Joggers",         price:1299, cat:"Apparel",       img:"https://images.unsplash.com/photo-1506629082955-511b1aa562c8?q=80&w=400&auto=format&fit=crop",badge:null},
  {id:6,name:"Resistance Bands",     price:599,  cat:"Accessories",   img:"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=400&auto=format&fit=crop",badge:"🤖 AI Pick"},
];

function EcommerceStore() {
  const [cart, setCart] = useState([]);
  const [filter, setFilter] = useState("All");
  const [upsell, setUpsell] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [pendingProduct, setPendingProduct] = useState(null);
  const addToast = useToast();
  const cats = ["All","Apparel","Supplements","Accessories","Digital"];
  const filtered = filter==="All" ? PRODUCTS : PRODUCTS.filter(p=>p.cat===filter);

  // Build cart quantity map
  const cartQty = cart.reduce((acc, p) => { acc[p.id]=(acc[p.id]||0)+1; return acc; }, {});

  const doAddToCart = (p, name) => {
    setCart(c => [...c, p]);
    const qty = (cartQty[p.id]||0) + 1;
    const cName = name || "Customer";

    // 🔔 Notify "owner" — on-screen toast with product details
    addToast(
      `📦 New Order! ${cName} ordered "${p.name}" × ${qty} — ₹${p.price * qty}`,
      "owner"
    );

    if (!upsell && p.cat==="Supplements") {
      setUpsell(true);
      setTimeout(()=>setUpsell(false), 5000);
    }
  };

  const handleAddToCart = (p) => {
    if (!customerName) {
      setPendingProduct(p);
      setShowNamePrompt(true);
    } else {
      doAddToCart(p, customerName);
    }
  };

  const confirmName = () => {
    if (pendingProduct) doAddToCart(pendingProduct, customerName);
    setShowNamePrompt(false);
    setPendingProduct(null);
  };

  return (
    <section id="store" className="py-24 md:py-32 bg-black border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
          <div>
            <Reveal><SectionLabel>Shop</SectionLabel></Reveal>
            <Reveal delay={0.1}>
              <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
                APEX <span className="text-red-600">STORE</span>
              </h2>
            </Reveal>
          </div>
          <div className="flex items-center gap-3">
            {/* Customer name input */}
            <input
              type="text"
              placeholder="Your name (for order)"
              value={customerName}
              onChange={e=>setCustomerName(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-full px-4 py-2 text-sm text-white placeholder:text-zinc-600 outline-none transition-colors w-44 md:w-56"/>
            <div className="relative">
              <div className="bg-zinc-900 border border-zinc-700 rounded-full px-5 py-2 text-sm font-bold text-zinc-400 flex items-center gap-2">
                🛒 Cart ({cart.length})
              </div>
              {cart.length>0&&<span className="absolute -top-2 -right-2 w-5 h-5 bg-red-600 rounded-full text-[10px] font-black flex items-center justify-center">{cart.length}</span>}
            </div>
          </div>
        </div>

        {/* Customer name modal prompt */}
        <AnimatePresence>
          {showNamePrompt && (
            <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
              className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center px-4">
              <motion.div initial={{scale:0.9,y:20}} animate={{scale:1,y:0}} exit={{scale:0.9,y:20}}
                className="bg-zinc-950 border border-zinc-700 rounded-3xl p-8 max-w-sm w-full">
                <h3 className="font-black uppercase text-white text-xl mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>Quick Checkout</h3>
                <p className="text-zinc-500 text-xs mb-6 uppercase tracking-widest">Enter your name so we can prepare your order</p>
                <input type="text" placeholder="Your full name" value={customerName} onChange={e=>setCustomerName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm mb-4"/>
                <div className="flex gap-3">
                  <button onClick={confirmName} className="flex-1 bg-red-600 hover:bg-red-500 py-3 rounded-2xl font-black uppercase text-xs tracking-widest transition-colors">Confirm</button>
                  <button onClick={()=>{setShowNamePrompt(false);setPendingProduct(null);}} className="flex-1 border border-zinc-700 py-3 rounded-2xl font-black uppercase text-xs tracking-widest text-zinc-400 hover:text-white transition-colors">Cancel</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Upsell Banner */}
        <AnimatePresence>
          {upsell&&(
            <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}}
              className="mb-6 bg-gradient-to-r from-red-900/50 to-zinc-900 border border-red-600/30 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🤖</span>
                <div><div className="text-sm font-black text-white">AI Suggestion: Add a Meal Plan!</div>
                  <div className="text-xs text-zinc-400">Members who buy protein see 2x better results with a diet plan</div></div>
              </div>
              <button onClick={()=>handleAddToCart(PRODUCTS[3])} className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors">Add ₹299</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8">
          {cats.map(c=>(
            <button key={c} onClick={()=>setFilter(c)}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest whitespace-nowrap transition-all ${filter===c?"bg-red-600 text-white":"bg-zinc-900 text-zinc-500 hover:text-white border border-zinc-800"}`}>
              {c}
            </button>
          ))}
        </div>

        {/* Products — 3D tilt on hover */}
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 perspective-1000">
          {filtered.map(p=>(
            <motion.div key={p.id} layout
              initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.9}}
              whileHover={{y:-6, rotateX:3, scale:1.03}}
              style={{transformStyle:"preserve-3d"}}
              transition={{type:"spring",stiffness:300,damping:20}}
              className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden group card-shine">
              <div className="relative h-36 overflow-hidden">
                <img src={p.img} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy"/>
                {p.badge&&<span className="absolute top-2 left-2 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">{p.badge}</span>}
              </div>
              <div className="p-3">
                <div className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">{p.cat}</div>
                <div className="text-sm font-black text-white mb-2 leading-tight">{p.name}</div>
                <div className="flex items-center justify-between">
                  <span className="text-red-500 font-black text-sm">₹{p.price}</span>
                  <motion.button
                    whileTap={{scale:0.9, y:2}}
                    onClick={()=>handleAddToCart(p)}
                    className="bg-red-600 hover:bg-red-500 text-white text-[10px] font-black uppercase px-2 py-1.5 rounded-lg transition-colors">
                    Add
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── PERSONAL TRAINING BOOKING ────────────────────────────────────────────────
// UPGRADE: After booking, WhatsApp links connect trainer ↔ member
// UPGRADE: Toast notification sent to both trainer and member
function PersonalTraining() {
  const [selected, setSelected] = useState(null);
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState(false);
  const [memberPhone, setMemberPhone] = useState("");
  const [memberName, setMemberName] = useState("");
  const addToast = useToast();
  const slots = ["6:00 AM","7:00 AM","8:00 AM","5:00 PM","6:00 PM","7:00 PM"];

  const selectedTrainer = TRAINERS.find(t=>t.name===selected);

  const handleConfirm = () => {
    if (!memberName.trim()) { addToast("Please enter your name!", "owner"); return; }
    setBooked(true);

    // 🔔 Toast for trainer notification
    addToast(`📢 ${selectedTrainer.name} has been notified about your booking at ${slot}`, "owner");
    // 💬 Toast for WhatsApp connection
    addToast(`💬 WhatsApp links ready — connect with ${selectedTrainer.name} directly!`, "whatsapp");
  };

  // Build WhatsApp links for trainer ↔ member connection
  const trainerWALink = selectedTrainer
    ? `https://wa.me/${selectedTrainer.phone}?text=${encodeURIComponent(`Hi ${selectedTrainer.name}! I'm ${memberName||"a new client"} — I've booked a session with you at ${slot}. Looking forward to training!`)}`
    : "#";

  const memberWALink = memberPhone
    ? `https://wa.me/${memberPhone.replace(/\D/g,"").replace(/^0/,"91")}?text=${encodeURIComponent(`Hi ${memberName}! This is ${selected} from APEX Fitness. See you at ${slot}! 💪`)}`
    : null;

  return (
    <section className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900">
      <div className="max-w-4xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Book Training</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              PERSONAL <span className="text-red-600">TRAINING</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}><p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">1-on-1 sessions with elite coaches • Online & In-Person</p></Reveal>
        </div>
        <Reveal delay={0.2}>
          {!booked ? (
            <div className="space-y-6">
              {/* Member details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-2">Your Name</h3>
                  <input type="text" value={memberName} onChange={e=>setMemberName(e.target.value)} placeholder="Full name"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm transition-colors"/>
                </div>
                <div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-2">Your WhatsApp Number</h3>
                  <input type="tel" value={memberPhone} onChange={e=>setMemberPhone(e.target.value)} placeholder="10-digit mobile"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm transition-colors"/>
                </div>
              </div>

              {/* Select trainer */}
              <div>
                <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4">Select Trainer</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {TRAINERS.map(t=>(
                    <button key={t.name} onClick={()=>setSelected(t.name)}
                      className={`flex items-center gap-3 p-4 rounded-2xl border transition-all text-left ${selected===t.name?"border-red-600 bg-red-600/10":"border-zinc-800 bg-black hover:border-zinc-600"}`}>
                      <img src={t.img} className="w-12 h-12 rounded-full object-cover object-top" alt={t.name}/>
                      <div>
                        <div className="text-sm font-black text-white">{t.name}</div>
                        <div className="text-[10px] text-red-500 uppercase tracking-widest">{t.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selected && (
                <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
                  <h3 className="text-xs font-black uppercase tracking-widest text-zinc-500 mb-4">Select Time Slot</h3>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                    {slots.map(s=>(
                      <button key={s} onClick={()=>setSlot(s)}
                        className={`py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${slot===s?"bg-red-600 text-white":"bg-black border border-zinc-800 text-zinc-400 hover:border-zinc-600"}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {selected && slot && (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} className="flex flex-wrap gap-4 items-center justify-between bg-zinc-900 rounded-2xl p-5">
                  <div>
                    <div className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Booking Summary</div>
                    <div className="text-white font-black">{selected} · {slot} · ₹799/session</div>
                  </div>
                  <motion.button
                    onClick={handleConfirm}
                    whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.96}}
                    className="bg-red-600 hover:bg-red-500 text-white px-8 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-colors glow-red-sm">
                    Confirm Booking
                  </motion.button>
                </motion.div>
              )}
            </div>
          ) : (
            <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} className="text-center py-12 bg-zinc-950 border border-zinc-800 rounded-3xl">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-3xl font-black uppercase text-white mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>Booked!</h3>
              <p className="text-zinc-400 text-sm mb-8">Session with {selected} at {slot} confirmed. Use WhatsApp to connect directly!</p>

              {/* WhatsApp Connect Links */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center px-6">
                <motion.a
                  href={trainerWALink} target="_blank" rel="noopener noreferrer"
                  whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.96}}
                  className="flex items-center gap-3 bg-green-600 hover:bg-green-500 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors">
                  <svg className="w-5 h-5 fill-white flex-shrink-0" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  Message {selected?.split(" ")[0]}
                </motion.a>
                {memberWALink && (
                  <motion.a
                    href={memberWALink} target="_blank" rel="noopener noreferrer"
                    whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.96}}
                    className="flex items-center gap-3 bg-zinc-800 hover:bg-zinc-700 text-white px-6 py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors">
                    💬 Trainer → Your WhatsApp
                  </motion.a>
                )}
              </div>

              <button onClick={()=>{setBooked(false);setSelected(null);setSlot(null);setMemberName("");setMemberPhone("");}}
                className="mt-8 text-xs text-zinc-600 hover:text-red-500 font-bold uppercase tracking-widest transition-colors">
                Book Another Session
              </button>
            </motion.div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ─── FITNESS QUIZ ─────────────────────────────────────────────────────────────
const QUIZ=[
  {q:"What's your primary fitness goal?",opts:["Build Muscle","Lose Weight","Improve Endurance","Flexibility & Wellness"]},
  {q:"How many days per week can you train?",opts:["1-2 days","3-4 days","5-6 days","Every day"]},
  {q:"What's your experience level?",opts:["Complete Beginner","Some Experience","Intermediate","Advanced"]},
  {q:"Do you have any injuries or limitations?",opts:["None","Minor","Moderate","Prefer to discuss"]},
];
function FitnessQuiz() {
  const [step,setStep]=useState(0);
  const [answers,setAnswers]=useState([]);
  const [result,setResult]=useState(null);
  const pick=(opt)=>{
    const newAns=[...answers,opt];
    setAnswers(newAns);
    if(step<QUIZ.length-1){setStep(s=>s+1);}
    else{
      const recs={
        "Build Muscle":"Performance — ideal for hypertrophy goals with 1-on-1 coaching support.",
        "Lose Weight":"Starter — pair with HIIT group classes to maximize fat burn.",
        "Improve Endurance":"Performance — access cardio theater + conditioning sessions.",
        "Flexibility & Wellness":"Starter + Yoga add-on — Kavya's sessions will transform you.",
      };
      setResult(recs[newAns[0]]||"Performance — our most balanced plan for your goals.");
    }
  };
  const reset=()=>{setStep(0);setAnswers([]);setResult(null);};
  return (
    <section className="py-24 md:py-32 bg-black border-t border-zinc-900">
      <div className="max-w-2xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Lead Quiz</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              FIND YOUR <span className="text-red-600">FIT</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}><p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">4 quick questions — get a personalized plan recommendation</p></Reveal>
        </div>
        <Reveal delay={0.2}>
          {!result ? (
            <div>
              <div className="flex gap-1 mb-8">
                {QUIZ.map((_,i)=><div key={i} className={`flex-1 h-1 rounded-full transition-all duration-500 ${i<=step?"bg-red-600":"bg-zinc-800"}`}/>)}
              </div>
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{opacity:0,x:40}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-40}} transition={{duration:0.3}}>
                  <h3 className="text-xl font-black text-white mb-6" style={{fontFamily:"'Oswald', sans-serif"}}>{QUIZ[step].q}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {QUIZ[step].opts.map(opt=>(
                      <motion.button key={opt} whileHover={{scale:1.02,y:-2}} whileTap={{scale:0.97}} onClick={()=>pick(opt)}
                        className="bg-zinc-950 border border-zinc-800 hover:border-red-600 text-white p-4 rounded-2xl text-sm font-bold text-left transition-all hover:bg-red-600/5">
                        {opt}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} className="bg-zinc-950 border border-red-600/40 rounded-3xl p-8 text-center">
              <div className="text-5xl mb-4">🎯</div>
              <h3 className="text-2xl font-black uppercase text-white mb-3" style={{fontFamily:"'Oswald', sans-serif"}}>Your Recommendation</h3>
              <p className="text-zinc-300 text-sm leading-relaxed mb-6">{result}</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href="#plans" className="bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-colors">View Plans</a>
                <button onClick={reset} className="border border-zinc-700 text-zinc-400 hover:text-white px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest transition-colors">Retake Quiz</button>
              </div>
            </motion.div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ─── VIRTUAL TOUR (EXPLORE APEX) ───────────────────────────────────────────────
// UPGRADE: Auto-scrolls through sections every 2 seconds with smooth fade
const TOUR_SPOTS=[
  {name:"Main Floor",     img:"https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920&auto=format&fit=crop", desc:"Competition-grade equipment spanning 5,000 sq ft"},
  {name:"Cardio Theater", img:"https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1975&auto=format&fit=crop", desc:"30+ machines with personal screens & surround sound"},
  {name:"Yoga Studio",    img:"https://images.unsplash.com/photo-1588286840104-8957b019727f?q=80&w=2070&auto=format&fit=crop", desc:"Dedicated mindfulness sanctuary with natural light"},
  {name:"Locker Room",    img:"https://images.unsplash.com/photo-1570829460005-c840387bb1ca?q=80&w=1960&auto=format&fit=crop", desc:"Premium amenities — showers, sauna & recovery zone"},
];

function VirtualTour() {
  const [spot, setSpot] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef(null);

  // Auto-scroll with 2-second delay between each section
  useEffect(() => {
    if (!paused) {
      timerRef.current = setInterval(() => {
        setSpot(p => (p+1) % TOUR_SPOTS.length);
      }, 2000);
    }
    return () => clearInterval(timerRef.current);
  }, [paused]);

  const handleManualSelect = (i) => {
    setSpot(i);
    // Pause auto-scroll briefly after manual interaction
    setPaused(true);
    setTimeout(() => setPaused(false), 5000);
  };

  return (
    <section className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Virtual Tour</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              EXPLORE <span className="text-red-600">APEX</span>
            </h2>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="text-zinc-500 text-sm mt-2 uppercase tracking-widest">Auto-touring every 2 seconds</p>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          {/* Tab buttons */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {TOUR_SPOTS.map((s,i)=>(
              <motion.button key={s.name} onClick={()=>handleManualSelect(i)}
                whileHover={{scale:1.03}} whileTap={{scale:0.97}}
                className={`flex-shrink-0 px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all ${spot===i?"bg-red-600 text-white glow-red-sm":"bg-zinc-900 text-zinc-500 hover:text-white border border-zinc-800"}`}>
                {s.name}
              </motion.button>
            ))}
          </div>

          {/* Tour image — smooth auto-transition */}
          <div className="relative rounded-3xl overflow-hidden h-[400px] border border-zinc-800">
            {/* Progress bar — shows time until next auto-advance */}
            {!paused && (
              <motion.div
                key={spot}
                initial={{width:"0%"}}
                animate={{width:"100%"}}
                transition={{duration:2, ease:"linear"}}
                className="absolute top-0 left-0 h-0.5 bg-red-600 z-10"/>
            )}

            <AnimatePresence mode="wait">
              <motion.img key={spot} src={TOUR_SPOTS[spot].img} alt={TOUR_SPOTS[spot].name}
                initial={{opacity:0,scale:1.04}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:1.04}}
                transition={{duration:0.6, ease:[0.22,1,0.36,1]}}
                className="absolute inset-0 w-full h-full object-cover" loading="lazy"/>
            </AnimatePresence>

            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"/>
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <AnimatePresence mode="wait">
                <motion.div key={spot+"text"} initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}} transition={{duration:0.35}}>
                  <h3 className="text-3xl font-black uppercase text-white mb-1" style={{fontFamily:"'Oswald', sans-serif"}}>{TOUR_SPOTS[spot].name}</h3>
                  <p className="text-zinc-400 text-sm">{TOUR_SPOTS[spot].desc}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <div className="bg-black/70 backdrop-blur border border-zinc-700 rounded-full px-3 py-1.5 text-xs font-black text-zinc-400">360° View</div>
              <button onClick={()=>setPaused(p=>!p)}
                className="bg-black/70 backdrop-blur border border-zinc-700 rounded-full w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors text-xs">
                {paused ? "▶" : "⏸"}
              </button>
            </div>

            {/* Dot indicators */}
            <div className="absolute bottom-4 right-6 flex gap-2">
              {TOUR_SPOTS.map((_,i)=>(
                <button key={i} onClick={()=>handleManualSelect(i)}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${i===spot?"bg-white w-4":"bg-white/40"}`}/>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── BLOG ─────────────────────────────────────────────────────────────────────
// UPGRADE: Auto-swipe, author names, full modal on click, Personal Blog section
const INITIAL_POSTS = [
  { id:1, title:"5 Compound Lifts Every Athlete Needs", author:"Arjun Deshmukh", cat:"Training", date:"Oct 15",
    img:"https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=400&auto=format&fit=crop",
    content:`The compound lifts form the foundation of any serious strength program. At APEX, we build our entire programming around five key movements: the squat, deadlift, bench press, overhead press, and barbell row.\n\nEach of these recruits multiple muscle groups simultaneously, driving hormonal responses that single-joint isolation work simply cannot match. A properly executed squat, for example, engages your quads, hamstrings, glutes, core, and even your upper back — all in a single powerful rep.\n\nWe've seen members add 20-40kg to their squat total within 12 weeks by focusing on these fundamentals. The secret? Consistency, progressive overload, and leaving the ego at the door.\n\nStart light, learn the technique, and let the weight follow. That's the APEX way.` },
  { id:2, title:"The Science of Optimal Recovery", author:"Kavya Nair", cat:"Wellness", date:"Oct 10",
    img:"https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
    content:`Recovery is where growth actually happens. Your muscles don't grow in the gym — they grow when you rest, refuel, and repair.\n\nAt APEX, our wellness philosophy is built on three pillars: sleep quality, nutritional timing, and active recovery. Our yoga studio exists precisely for this reason — to complement the intensity of your training with mindful, deliberate rest.\n\nResearch shows that 7-9 hours of quality sleep can increase muscle protein synthesis by up to 30%. Pair that with a post-workout meal of fast-digesting protein and carbohydrates within 30 minutes, and you dramatically accelerate adaptation.\n\nDon't skip the yoga sessions. Don't skip the foam rolling. Your future self will thank you.` },
  { id:3, title:"Nutrition for Muscle Hypertrophy", author:"Rohan Patil", cat:"Diet", date:"Oct 5",
    img:"https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=400&auto=format&fit=crop",
    content:`Muscle growth is fundamentally about two things: a sufficient training stimulus and adequate nutrition. If you're training hard at APEX but not eating to support that training, you're leaving serious gains on the table.\n\nFor hypertrophy, aim for 1.6–2.2g of protein per kg of bodyweight daily. Don't fear carbohydrates — they're your primary fuel source for high-intensity lifting. A moderate caloric surplus of 200–300 kcal/day provides the energy needed for anabolic processes without excessive fat gain.\n\nTiming matters: consume 30-40g of protein every 3-4 hours to maximize muscle protein synthesis throughout the day. Pre and post-workout nutrition deserve special attention.\n\nWant a personalized plan? Our AI Meal Plan in the APEX Store is designed around these exact principles.` },
];

// Blog modal component
function BlogModal({ post, onClose }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  return (
    <motion.div
      initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-start justify-center overflow-y-auto py-8 px-4"
      onClick={onClose}>
      <motion.div
        initial={{opacity:0,scale:0.95,y:30}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:0.95,y:30}}
        transition={{type:"spring",stiffness:300,damping:30}}
        className="max-w-2xl w-full bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden my-auto"
        onClick={e=>e.stopPropagation()}>
        <div className="relative h-56 md:h-72">
          <img src={post.img} alt={post.title} className="w-full h-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-black/30 to-transparent"/>
          <span className="absolute top-4 left-4 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">{post.cat}</span>
          <button onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 bg-black/70 backdrop-blur rounded-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors text-lg leading-none">
            ×
          </button>
        </div>
        <div className="p-8">
          <h2 className="text-3xl md:text-4xl font-black uppercase text-white leading-tight mb-3" style={{fontFamily:"'Oswald', sans-serif"}}>{post.title}</h2>
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-zinc-800">
            <span className="text-xs font-black text-red-500 uppercase tracking-widest">By {post.author}</span>
            <span className="text-xs text-zinc-600 font-bold uppercase tracking-widest">{post.date} · APEX Fitness</span>
          </div>
          <div className="text-zinc-300 text-sm leading-relaxed space-y-4">
            {post.content.split("\n\n").map((para,i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-zinc-800">
            <a href="#contact" onClick={onClose}
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-full font-black uppercase text-xs tracking-widest transition-colors">
              Join APEX Today →
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Blog() {
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  // Personal blog form state
  const [showPersonalForm, setShowPersonalForm] = useState(false);
  const [personalForm, setPersonalForm] = useState({ author:"", title:"", content:"" });

  // Auto-swipe through blog posts
  useEffect(() => {
    if (!paused) {
      const t = setInterval(() => setCur(p => (p+1) % posts.length), 3500);
      return () => clearInterval(t);
    }
  }, [paused, posts.length]);

  const submitPersonalBlog = () => {
    if (!personalForm.author.trim() || !personalForm.title.trim() || !personalForm.content.trim()) return;
    const newPost = {
      id: Date.now(),
      title: personalForm.title,
      author: personalForm.author,
      cat: "Personal",
      date: new Date().toLocaleDateString("en-IN",{month:"short",day:"numeric"}),
      img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?q=80&w=400&auto=format&fit=crop",
      content: personalForm.content,
      isPersonal: true,
    };
    setPosts(p => [newPost, ...p]);
    setPersonalForm({author:"",title:"",content:""});
    setShowPersonalForm(false);
    setCur(0);
  };

  return (
    <>
      <section className="py-24 md:py-32 bg-black border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <Reveal><SectionLabel>Knowledge</SectionLabel></Reveal>
              <Reveal delay={0.1}><h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>APEX <span className="text-red-600">BLOG</span></h2></Reveal>
            </div>
            <div className="flex items-center gap-3">
              <Reveal delay={0.15}>
                <button onClick={()=>setShowPersonalForm(!showPersonalForm)}
                  className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-600 text-white px-5 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all">
                  ✍️ Write a Blog
                </button>
              </Reveal>
            </div>
          </div>

          {/* Featured auto-swipe carousel */}
          <Reveal delay={0.15}>
            <div className="relative mb-6">
              <AnimatePresence mode="wait">
                <motion.div key={cur}
                  initial={{opacity:0,x:60}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-60}}
                  transition={{duration:0.45, ease:[0.22,1,0.36,1]}}
                  onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)}
                  onClick={()=>setSelectedPost(posts[cur])}
                  className="cursor-pointer group">
                  <motion.div whileHover={{y:-4}} className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-3xl overflow-hidden transition-colors">
                    <div className="grid grid-cols-1 md:grid-cols-2">
                      <div className="relative h-64 md:h-80 overflow-hidden">
                        <img src={posts[cur].img} alt={posts[cur].title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"/>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-zinc-950 hidden md:block"/>
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent md:hidden"/>
                        <span className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                          {posts[cur].isPersonal ? "💬 Personal" : posts[cur].cat}
                        </span>
                      </div>
                      <div className="p-8 flex flex-col justify-center">
                        <h3 className="font-black text-white text-2xl md:text-3xl leading-tight mb-3 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{posts[cur].title}</h3>
                        <div className="flex items-center gap-3 mb-4">
                          <span className="text-xs font-black text-red-500 uppercase tracking-widest">By {posts[cur].author}</span>
                          <span className="text-xs text-zinc-600 font-bold">· {posts[cur].date}</span>
                        </div>
                        <p className="text-zinc-500 text-sm leading-relaxed line-clamp-3">{posts[cur].content?.slice(0,150)}...</p>
                        <span className="mt-4 text-xs font-black text-red-500 uppercase tracking-widest group-hover:text-red-400 transition-colors">
                          Read Full Article →
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {/* Progress bar for auto-swipe */}
              {!paused && (
                <motion.div key={cur+"bar"} initial={{width:"0%"}} animate={{width:"100%"}} transition={{duration:3.5,ease:"linear"}}
                  className="h-0.5 bg-red-600 rounded-full mt-3"/>
              )}

              {/* Dot navigation */}
              <div className="flex items-center justify-center gap-2 mt-4">
                {posts.map((_,i)=>(
                  <button key={i} onClick={()=>{setCur(i);setPaused(true);setTimeout(()=>setPaused(false),6000);}}
                    className={`w-2 h-2 rounded-full transition-all ${i===cur?"bg-red-600 w-6":"bg-zinc-700"}`}/>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Grid of all posts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
            {posts.map((p,i)=>(
              <Reveal key={p.id} delay={i*0.08}>
                <motion.div
                  whileHover={{y:-6}}
                  onClick={()=>setSelectedPost(p)}
                  className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-3xl overflow-hidden group cursor-pointer card-shine transition-colors">
                  <div className="relative h-48 overflow-hidden">
                    <img src={p.img} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"/>
                    <span className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">
                      {p.isPersonal ? "💬 Personal" : p.cat}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-black text-white text-lg leading-tight mb-2 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{p.title}</h3>
                    {/* Author name below blog */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">By {p.author}</span>
                      <span className="text-zinc-600 text-[10px] font-bold">{p.date}</span>
                    </div>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>

          {/* ─── PERSONAL BLOG SECTION ─── */}
          <Reveal delay={0.2}>
            <div className="mt-20 border-t border-zinc-900 pt-16">
              <div className="text-center mb-10">
                <SectionLabel>Community</SectionLabel>
                <h2 className="text-4xl font-black uppercase mt-2" style={{fontFamily:"'Oswald', sans-serif"}}>
                  SHARE YOUR <span className="text-red-600">JOURNEY</span>
                </h2>
                <p className="text-zinc-500 text-sm mt-3 max-w-md mx-auto">Share your progress, breakthroughs, and feelings about your gym journey. The APEX community is listening.</p>
              </div>

              {/* Personal blog write form */}
              <AnimatePresence>
                {showPersonalForm && (
                  <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:20}}
                    className="max-w-2xl mx-auto bg-zinc-950 border border-zinc-800 rounded-3xl p-8 mb-10 space-y-5">
                    <h3 className="font-black uppercase text-white text-xl" style={{fontFamily:"'Oswald', sans-serif"}}>Write Your Blog</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2 block">Your Name *</label>
                        <input type="text" placeholder="e.g. Rahul Sharma" value={personalForm.author}
                          onChange={e=>setPersonalForm(f=>({...f,author:e.target.value}))}
                          className="w-full bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm transition-colors"/>
                      </div>
                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2 block">Blog Title *</label>
                        <input type="text" placeholder="e.g. My First 100kg Squat" value={personalForm.title}
                          onChange={e=>setPersonalForm(f=>({...f,title:e.target.value}))}
                          className="w-full bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm transition-colors"/>
                      </div>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-2 block">Your Story *</label>
                      <textarea rows={6} placeholder="Share your progress, feelings, breakthroughs at APEX..." value={personalForm.content}
                        onChange={e=>setPersonalForm(f=>({...f,content:e.target.value}))}
                        className="w-full bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-2xl px-4 py-3 text-white placeholder:text-zinc-600 outline-none text-sm resize-none transition-colors"/>
                    </div>
                    <div className="flex gap-3">
                      <motion.button onClick={submitPersonalBlog}
                        whileHover={{scale:1.02,y:-1}} whileTap={{scale:0.97}}
                        className="flex-1 bg-red-600 hover:bg-red-500 py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors">
                        Publish My Blog
                      </motion.button>
                      <button onClick={()=>setShowPersonalForm(false)}
                        className="flex-1 border border-zinc-700 hover:border-zinc-600 text-zinc-400 hover:text-white py-4 rounded-2xl font-black uppercase text-sm tracking-widest transition-colors">
                        Cancel
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!showPersonalForm && (
                <div className="text-center">
                  <motion.button onClick={()=>setShowPersonalForm(true)}
                    whileHover={{scale:1.05,y:-2}} whileTap={{scale:0.96}}
                    className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-red-600 text-white px-8 py-4 rounded-full font-black uppercase text-sm tracking-widest transition-all">
                    ✍️ Write Your Story
                  </motion.button>
                </div>
              )}

              {/* Personal blog posts from community */}
              {posts.filter(p=>p.isPersonal).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
                  {posts.filter(p=>p.isPersonal).map((p,i)=>(
                    <motion.div key={p.id} initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{delay:i*0.1}}
                      onClick={()=>setSelectedPost(p)}
                      className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-3xl p-6 cursor-pointer group transition-colors">
                      <span className="inline-block bg-red-600/10 text-red-500 border border-red-600/20 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-4">💬 Personal Journey</span>
                      <h4 className="font-black text-white text-lg leading-tight mb-3 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{p.title}</h4>
                      <p className="text-zinc-500 text-xs leading-relaxed line-clamp-3 mb-4">{p.content?.slice(0,120)}...</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-red-500 uppercase tracking-widest">By {p.author}</span>
                        <span className="text-zinc-600 text-[10px]">{p.date}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Blog modal */}
      <AnimatePresence>
        {selectedPost && <BlogModal post={selectedPost} onClose={()=>setSelectedPost(null)} />}
      </AnimatePresence>
    </>
  );
}

// ─── OFFERS ───────────────────────────────────────────────────────────────────
function OffersSection() {
  const [closed, setClosed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(3 * 60 * 60);
  useEffect(() => {
    const i = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(i);
  }, []);
  const fmt = s => `${String(Math.floor(s/3600)).padStart(2,"0")}:${String(Math.floor((s%3600)/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
  if (closed) return null;
  return (
    <section className="py-20 bg-zinc-950 border-t border-zinc-900 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-red-900/20 via-transparent to-red-900/20" />
      <div className="max-w-4xl mx-auto px-6 text-center relative">
        <button onClick={()=>setClosed(true)} className="absolute top-0 right-6 text-zinc-600 hover:text-white text-2xl transition-colors">×</button>
        <Reveal><SectionLabel>Limited Offer</SectionLabel></Reveal>
        <Reveal delay={0.1}>
          <h2 className="text-5xl md:text-7xl font-black uppercase leading-[0.9] mb-4" style={{fontFamily:"'Oswald', sans-serif"}}>
            50% OFF <br/><span className="text-red-600">FIRST MONTH</span>
          </h2>
        </Reveal>
        <Reveal delay={0.15}><p className="text-zinc-400 text-sm uppercase tracking-widest mb-8 max-w-md mx-auto">New members only. Limited spots. Don't miss the chance to join Wardha's elite gym at half price.</p></Reveal>
        <Reveal delay={0.2}>
          <div className="flex items-center justify-center gap-3 mb-8">
            <span className="text-zinc-500 text-xs font-black uppercase tracking-widest">Offer ends in</span>
            <div className="bg-black border border-zinc-800 rounded-xl px-4 py-2 font-black text-2xl text-red-500" style={{fontFamily:"'Oswald', sans-serif"}}>{fmt(timeLeft)}</div>
          </div>
        </Reveal>
        <Reveal delay={0.25}>
          <motion.a href="#contact" whileHover={{scale:1.05,y:-2}} whileTap={{scale:0.96}}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-10 py-5 rounded-full font-black uppercase tracking-widest text-sm glow-red transition-all">
            Claim This Offer →
          </motion.a>
        </Reveal>
      </div>
    </section>
  );
}

// ─── LOCATION ─────────────────────────────────────────────────────────────────
function LocationSection() {
  const handleMapClick = () => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Apex Fitness Gym Wardha")}`,"_blank","noopener,noreferrer");
  return (
    <section className="py-20 bg-black border-t border-zinc-900 text-center">
      <div className="max-w-2xl mx-auto px-6">
        <Reveal><SectionLabel>Find Us</SectionLabel></Reveal>
        <Reveal delay={0.1}><h2 className="text-4xl font-black uppercase mb-10" style={{fontFamily:"'Oswald', sans-serif"}}>WE'RE IN <span className="text-red-600">WARDHA</span></h2></Reveal>
        <Reveal delay={0.2}>
          <motion.button onClick={handleMapClick} whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.97}} className="relative inline-block group">
            <div className="absolute inset-0 rounded-full overflow-hidden">
              <div className="absolute inset-[-100%]" style={{background:"conic-gradient(from 0deg,transparent 0%,#dc2626 50%,transparent 100%)",animation:"spin 3s linear infinite"}}/>
            </div>
            <div className="relative bg-zinc-950 m-[2px] rounded-full px-12 py-5 text-sm font-black uppercase tracking-widest text-white flex items-center gap-3">
              <span className="text-xl">📍</span>Open in Google Maps
            </div>
          </motion.button>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-wrap justify-center gap-6">
            {[["🕐","Mon–Sat: 05:00 – 23:00"],["🕐","Sun: 08:00 – 13:00"],["📞","+91 90220 95010"]].map(([icon,text])=>(
              <span key={text} className="flex items-center gap-2 text-xs text-zinc-500 font-bold uppercase tracking-widest"><span>{icon}</span>{text}</span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
function Contact() {
  const [form,setForm]=useState({name:"",phone:"",goal:"",date:"",message:""});
  const [errors,setErrors]=useState({});
  const [submitted,setSubmitted]=useState(false);
  const validate=()=>{
    const e={};
    if(!form.name.trim())e.name="Name is required";
    if(!form.phone.trim())e.phone="Phone is required";
    else if(!/^\d{10}$/.test(form.phone.replace(/\D/g,"")))e.phone="Enter a valid 10-digit number";
    return e;
  };
  const handleSubmit=(e)=>{
    e.preventDefault();
    const e2=validate();
    if(Object.keys(e2).length>0){setErrors(e2);return;}
    const msg=`Hi APEX Fitness Wardha! I'm ${form.name} (${form.phone}). Goal: ${form.goal||"General Fitness"}.${form.date?` Preferred date: ${form.date}.`:""} ${form.message||"I want to join the gym."}`;
    window.open(`https://wa.me/919022095010?text=${encodeURIComponent(msg)}`);
    setSubmitted(true);
  };
  return (
    <section id="contact" className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900 relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none"/>
      <div className="max-w-5xl mx-auto px-6 md:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 items-center">
          <div className="lg:col-span-2">
            <Reveal><SectionLabel>Join Us</SectionLabel></Reveal>
            <Reveal delay={0.1}><h2 className="text-5xl md:text-6xl font-black uppercase leading-[0.95] mb-6" style={{fontFamily:"'Oswald', sans-serif"}}>GET <br/><span className="text-red-600">STARTED</span></h2></Reveal>
            <Reveal delay={0.15}><p className="text-zinc-500 uppercase tracking-widest text-xs font-bold leading-relaxed">Ready to rise above the rest? Book your free trial class today.</p></Reveal>
            <Reveal delay={0.2}>
              <div className="mt-8 space-y-3">
                {[["📍","Wardha, Maharashtra"],["📱","+91 90220 95010"],["📸","@apex_fitness_wardha"]].map(([icon,text])=>(
                  <div key={text} className="flex items-center gap-3 text-sm text-zinc-400"><span>{icon}</span><span className="font-semibold">{text}</span></div>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal variant={slideRight} className="lg:col-span-3">
            <div className="bg-black border border-zinc-800 rounded-3xl p-8 md:p-10">
              {submitted ? (
                <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="text-6xl mb-4">🎉</div>
                  <h3 className="text-3xl font-black uppercase text-white mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>YOU'RE IN!</h3>
                  <p className="text-zinc-500 text-sm">We'll contact you on WhatsApp shortly. Welcome to APEX!</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {[["Full Name","text","name","Your name"],["Phone Number","tel","phone","10-digit mobile number"]].map(([label,type,field,ph])=>(
                    <div key={field}>
                      <label className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">{label}</label>
                      <motion.input whileFocus={{borderColor:"#dc2626"}} type={type} placeholder={ph} value={form[field]}
                        onChange={e=>{setForm({...form,[field]:e.target.value});setErrors({...errors,[field]:""});}}
                        className={`w-full bg-zinc-950 border rounded-2xl px-5 py-4 text-white font-bold text-sm placeholder:text-zinc-700 transition-colors outline-none ${errors[field]?"border-red-500":"border-zinc-800 focus:border-red-600"}`}/>
                      {errors[field]&&<p className="mt-1 text-[10px] text-red-500 font-bold">{errors[field]}</p>}
                    </div>
                  ))}
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Fitness Goal</label>
                    <select value={form.goal} onChange={e=>setForm({...form,goal:e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm outline-none transition-colors">
                      <option value="">Select a goal</option>
                      {["Build Muscle","Lose Weight","Improve Endurance","Flexibility","General Fitness"].map(g=><option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Preferred Trial Date</label>
                    <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm outline-none transition-colors"/>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Message (Optional)</label>
                    <motion.textarea whileFocus={{borderColor:"#dc2626"}} placeholder="Any questions or specific goals?" rows={3} value={form.message}
                      onChange={e=>setForm({...form,message:e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm placeholder:text-zinc-700 transition-colors outline-none resize-none"/>
                  </div>
                  <motion.button type="submit" whileHover={{scale:1.02,y:-1}} whileTap={{scale:0.98}}
                    className="w-full bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-colors glow-red-sm flex items-center justify-center gap-2">
                    <span>Book Free Trial</span><span>💪</span>
                  </motion.button>
                  <p className="text-center text-[10px] text-zinc-600 font-bold uppercase tracking-wider">We'll reach you on WhatsApp within minutes</p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
// CHANGE: Removed "Follow Us" section (Instagram, YouTube, Facebook text links)
// CHANGE: Kept only Instagram SVG icon → links to @apex_fitness_wardha
function Footer() {
  const links=["About","Services","Trainers","Pricing","Store","Contact"];
  return (
    <footer className="bg-black border-t border-zinc-900 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand + Instagram icon */}
          <div className="md:col-span-2">
            <div className="flex items-end gap-1 mb-4">
              <span className="text-3xl font-black uppercase tracking-tighter leading-none" style={{fontFamily:"'Oswald', sans-serif"}}>APE<span className="text-red-600">X</span></span>
              <span className="text-red-500 text-base font-light lowercase mb-[2px]">fitness</span>
            </div>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest max-w-xs leading-relaxed">
              The premier destination for elite performance in Wardha. We provide the steel — you provide the will.
            </p>
            {/* Instagram icon only — opens @apex_fitness_wardha */}
            <a href="https://instagram.com/apex_fitness_wardha" target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-3 mt-6 group" aria-label="Instagram">
              <motion.div
                whileHover={{scale:1.12, rotate:5}}
                whileTap={{scale:0.95}}
                className="w-11 h-11 rounded-full border border-zinc-800 group-hover:border-red-600 group-hover:bg-red-600/10 flex items-center justify-center transition-colors">
                {/* Instagram SVG */}
                <svg className="w-5 h-5 fill-white" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.332 3.608 1.308.975.975 1.245 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.063 1.366-.333 2.633-1.308 3.608-.975.975-2.242 1.245-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.063-2.633-.333-3.608-1.308-.975-.975-1.245-2.242-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.332-2.633 1.308-3.608.975-.975 2.242-1.245 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948s.014 3.667.072 4.947c.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072s3.667-.014 4.947-.072c4.358-.2 6.78-2.618 6.98-6.98.058-1.281.072-1.689.072-4.948s-.014-3.667-.072-4.947c-.2-4.358-2.618-6.78-6.98-6.98-1.28-.058-1.689-.072-4.948-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </motion.div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest group-hover:text-white transition-colors">@apex_fitness_wardha</span>
            </a>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-red-600 mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {links.map(l=>(
                <li key={l}>
                  <a href={`#${l.toLowerCase()}`} className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors">{l}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Timings — "Follow Us" section removed */}
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-red-600 mb-6">Timings</h4>
            <ul className="space-y-3 text-[11px] font-bold uppercase text-zinc-500">
              <li className="flex justify-between border-b border-zinc-900 pb-3"><span>Mon – Sat</span><span className="text-white">05:00 – 23:00</span></li>
              <li className="flex justify-between pb-3"><span>Sunday</span><span className="text-white">08:00 – 13:00</span></li>
            </ul>
            {/* Contact info */}
            <div className="mt-6 space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-red-600 mb-3">Contact</h4>
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-bold"><span>📍</span><span>Wardha, Maharashtra</span></div>
              <div className="flex items-center gap-2 text-xs text-zinc-500 font-bold"><span>📱</span><span>+91 90220 95010</span></div>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-900 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">© 2025 APEX Fitness Wardha. All Rights Reserved.</p>
          <p className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest">Built to perform.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── WHATSAPP FAB ─────────────────────────────────────────────────────────────
function WhatsApp() {
  return (
    <motion.a href="https://wa.me/919022095010" target="_blank" rel="noopener noreferrer"
      initial={{opacity:0,scale:0}} animate={{opacity:1,scale:1}} transition={{delay:2,type:"spring",stiffness:300}}
      whileHover={{scale:1.12,y:-3}} whileTap={{scale:0.95}}
      className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-50 bg-green-600 hover:bg-green-500 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-2xl shadow-green-600/30 transition-colors"
      aria-label="WhatsApp">
      <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      <span className="absolute inset-0 rounded-full border-2 border-green-400 animate-ping opacity-30"/>
    </motion.a>
  );
}