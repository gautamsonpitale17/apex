/*
  ╔══════════════════════════════════════════════════════════════╗
  ║      APEX FITNESS — Premium Gym Website v3.0 UPGRADED        ║
  ║      React + Tailwind CSS + Framer Motion                    ║
  ║                                                              ║
  ║  CHANGES v3.0:                                               ║
  ║  • Toast notification system for bookings                    ║
  ║  • Hero: 3D parallax + floating Live Occupancy card          ║
  ║  • Trainers: smooth drag-based carousel                      ║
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

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ToastProvider, useToast } from "./context/ToastContext.jsx";
import { CartProvider, useCart } from "./context/CartContext.jsx";
import { Navbar } from "./components/Navbar.jsx";
import { StoreCartPanel } from "./components/StoreCartPanel.jsx";
import { PRODUCTS } from "./constants/products.js";
import { HeroSection } from "./components/HeroSection.jsx";
import { JoinedTicker } from "./components/JoinedTicker.jsx";
import { TrainersSection } from "./sections/TrainersSection.jsx";
import { TestimonialsSection } from "./sections/TestimonialsSection.jsx";
import { LeaderboardSection } from "./sections/LeaderboardSection.jsx";
import { Reveal } from "./components/Reveal.jsx";
import { SectionLabel } from "./components/SectionLabel.jsx";
import { slideLeft, slideRight, staggerContainer, staggerItem } from "./components/animationVariants.js";
import { TRAINERS } from "./constants/trainers.js";
import compoundLiftsBlogImg from "./assets/compound-lifts-apex.webp";
import recoveryBlogImg from "./assets/recovery-apex.webp";
import nutritionBlogImg from "./assets/nutrition-apex.webp";
import weightLiftingBlogImg from "./assets/weight-lifting-apex.jpg";

/** Display + WhatsApp (E.164 without +) + Instagram */
const SITE_PHONE_DISPLAY = "+91 80109 27603";
const SITE_PHONE_WA = "918010927603";
const INSTAGRAM_HANDLE = "apex_fitnesss";
const GYM_HOURS_MORNING = "5:00 AM – 11:00 AM";
const GYM_HOURS_EVENING = "4:00 PM – 10:00 PM";
const GYM_HOURS_SUN = "Sunday: Closed";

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
      <CartProvider>
      <div className="bg-black text-white overflow-x-hidden" style={{fontFamily:"'Barlow', sans-serif"}}>
        <style>{GLOBAL_STYLES}</style>
        <Navbar />
        <StoreCartPanel />
        <main id="main-content">
        <HeroSection />
        <PRTicker />
        <JoinedTicker />
        <AboutUs />
        <Services />
        <YogaSection />
        <TrainersSection />
        <LeaderboardSection />
        <TestimonialsSection />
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
        </main>
      </div>
      </CartProvider>
    </ToastProvider>
  );
}


// ─── TICKERS ──────────────────────────────────────────────────────────────────
function PRTicker() {
  const items = [
    "Competition-Grade Equipment",
    "Climate-Controlled Facility",
    "Immersive Cardio Theater",
    "Dedicated Yoga Studio",
    "High-Speed Wi-Fi Access",
    "Secure Member Parking",
    "Elite Personal Coaching",
    "Recovery & Stretching Zone",
    "Certified Expert Trainers",
    "Personalized Workout Plans",
    "Luxury Changing Rooms",
    "24/7 Surveillance Security"
  ]
  ;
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
    <section className="py-24 md:py-32 bg-black overflow-hidden">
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
                Peak performance starts with mental clarity. Our in-gym yoga studio provides the perfect fusion of intense training and mindful recovery, daily sessions, expert instructors.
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
    <section id="plans" className="py-24 md:py-32 bg-zinc-950">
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
function EcommerceStore() {
  const [filter, setFilter] = useState("All");
  const [upsell, setUpsell] = useState(false);
  const addToast = useToast();
  const { addToCart, openCart, totalCount } = useCart();
  const cats = ["All","Supplements","Accessories"];
  const filtered = filter==="All" ? PRODUCTS : PRODUCTS.filter(p=>p.cat===filter);

  const handleAddToCart = (p) => {
    addToCart(p);
    addToast(`Added "${p.name}" to cart`, "success");

    if (!upsell && p.cat==="Supplements") {
      setUpsell(true);
      setTimeout(()=>setUpsell(false), 5000);
    }
  };

  return (
    <section id="store" className="py-24 md:py-32 bg-black">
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
            <motion.button
              type="button"
              onClick={openCart}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="relative bg-zinc-900 border border-zinc-700 rounded-full px-5 py-2 text-sm font-bold text-zinc-300 hover:text-white hover:border-red-600/60 transition-colors flex items-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-2" />
              </svg>
              View cart
              {totalCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[1.25rem] h-5 px-1 bg-red-600 rounded-full text-[10px] font-black flex items-center justify-center text-white">
                  {totalCount > 99 ? "99+" : totalCount}
                </span>
              )}
            </motion.button>
          </div>
        </div>

        {/* AI Upsell Banner */}
        <AnimatePresence>
          {upsell&&(
            <motion.div initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-20}}
              className="mb-6 bg-gradient-to-r from-red-900/50 to-zinc-900 border border-red-600/30 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <svg className="w-8 h-8 flex-shrink-0 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
                <div><div className="text-sm font-black text-white">AI Suggestion: Add Creatine!</div>
                  <div className="text-xs text-zinc-400">Stack creatine with protein for strength and power output</div></div>
              </div>
              <button onClick={()=>handleAddToCart(PRODUCTS.find(p=>p.name==="Creatine"))} className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors">Add ₹{PRODUCTS.find(p=>p.name==="Creatine")?.price}</button>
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
// Confirm opens wa.me to the trainer with a pre-filled APEX Fitness booking message
// (web cannot send WhatsApp silently; optional server path = Meta WhatsApp Business API).
function PersonalTraining() {
  const [selected, setSelected] = useState(null);
  const [slot, setSlot] = useState(null);
  const [booked, setBooked] = useState(false);
  const [memberPhone, setMemberPhone] = useState("");
  const [memberName, setMemberName] = useState("");
  const addToast = useToast();
  const slots = ["6:00 AM","7:00 AM","8:00 AM","5:00 PM","6:00 PM","7:00 PM"];

  const selectedTrainer = TRAINERS.find(t=>t.name===selected);

  /** E.164 digits for wa.me (no +); aligned with member link + India 10-digit mobiles. */
  const normalizeMemberPhoneDigits = (raw) => {
    let d = String(raw ?? "").replace(/\D/g, "");
    if (!d) return "";
    if (d.startsWith("0")) d = `91${d.slice(1)}`;
    if (d.length === 10 && !d.startsWith("91")) d = `91${d}`;
    return d;
  };

  const buildPersonalTrainingTrainerMessage = (nameTrimmed, phoneDigits, slotLabel, trainerName) =>
    [
      "Personal training booking request — APEX Fitness",
      "",
      `Member name: ${nameTrimmed}`,
      `Member phone: +${phoneDigits}`,
      `Requested slot: ${slotLabel}`,
      `Trainer: ${trainerName}`,
      "",
      "Please reply to confirm this slot. Thank you!",
    ].join("\n");

  const memberDigits = normalizeMemberPhoneDigits(memberPhone);

  const handleConfirm = () => {
    const nameTrimmed = memberName.trim();
    if (!nameTrimmed) {
      addToast("Please enter your name!", "owner");
      return;
    }
    if (!selectedTrainer || !slot) {
      addToast("Please select a trainer and time slot.", "owner");
      return;
    }
    const phoneDigits = normalizeMemberPhoneDigits(memberPhone);
    if (!phoneDigits || phoneDigits.length < 12) {
      addToast("Please enter a valid WhatsApp number (10-digit mobile).", "owner");
      return;
    }

    const text = buildPersonalTrainingTrainerMessage(nameTrimmed, phoneDigits, slot, selectedTrainer.name);
    const trainerUrl = `https://wa.me/${selectedTrainer.phone}?text=${encodeURIComponent(text)}`;
    const waWindow = window.open(trainerUrl, "_blank", "noopener,noreferrer");

    setBooked(true);
    if (!waWindow) {
      addToast(
        `Pop-up blocked. Tap "Message ${selectedTrainer.name.split(" ")[0]}" below to open WhatsApp with your APEX Fitness booking.`,
        "owner",
      );
    } else {
      addToast(
        `WhatsApp opened with your booking request to ${selectedTrainer.name}. Send the message to confirm your slot.`,
        "whatsapp",
      );
    }
  };

  // Same copy as on confirm — trainer wa.me link (digits only, no +)
  const trainerWALink = selectedTrainer && slot && memberDigits.length >= 12
    ? `https://wa.me/${selectedTrainer.phone}?text=${encodeURIComponent(
        buildPersonalTrainingTrainerMessage(memberName.trim(), memberDigits, slot, selectedTrainer.name),
      )}`
    : "#";

  const memberWALink =
    memberDigits.length >= 12
      ? `https://wa.me/${memberDigits}?text=${encodeURIComponent(`Hi ${memberName.trim() || "there"}! This is ${selected} from APEX Fitness. See you at ${slot}!`)}`
      : null;

  return (
    <section className="py-24 md:py-32 bg-zinc-950">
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
              <div className="mb-4 flex justify-center">
                <svg className="w-16 h-16 text-green-500" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" fill="none"/>
                  <path d="M8 12l2.5 2.5L16 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <h3 className="text-3xl font-black uppercase text-white mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>Booked!</h3>
              <p className="text-zinc-400 text-sm mb-8">
                Session with {selected} at {slot}. Your booking message should have opened in WhatsApp — send it so your trainer can confirm. Use the buttons below if you need to open the chat again.
              </p>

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
                    Trainer → Your WhatsApp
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
    <section className="py-24 md:py-32 bg-black">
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
              <div className="mb-4 flex justify-center">
                <svg className="w-14 h-14 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <circle cx="12" cy="12" r="9" strokeDasharray="4 3"/>
                  <circle cx="12" cy="12" r="4" fill="currentColor" opacity="0.35"/>
                  <circle cx="12" cy="12" r="1.5" fill="currentColor"/>
                </svg>
              </div>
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
    setPaused(true);
    setTimeout(() => setPaused(false), 5000);
  };

  return (
    <section className="py-24 md:py-32 bg-zinc-950">
      <div className="max-w-5xl mx-auto px-6 md:px-8">
        <div className="text-center mb-12">
          <Reveal><SectionLabel>Virtual Tour</SectionLabel></Reveal>
          <Reveal delay={0.1}>
            <h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>
              EXPLORE <span className="text-red-600">APEX</span>
            </h2>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          {/* Tour image — smooth auto-transition (spot names appear on image only) */}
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

            {/* Pause / resume auto-swipe */}
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button type="button" onClick={()=>setPaused(p=>!p)}
                className="bg-black/70 backdrop-blur border border-zinc-700 rounded-full w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors text-xs"
                aria-label={paused ? "Resume tour" : "Pause tour"}>
                {paused ? (
                  <svg className="w-4 h-4 ml-0.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M8 5v14l11-7z"/></svg>
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z"/></svg>
                )}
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
// Grid layout (2×2), author names, full modal on click, Personal Blog section
// Personal journeys: no hero image; engagement (likes/comments/views) is MVP client state
// persisted in localStorage. Production would use Supabase (or similar) for posts,
// reactions, comments, and view events.
const PERSONAL_JOURNEYS_STORAGE_KEY = "apex-gym-personal-journeys";

function normalizePersonalJourney(p) {
  if (!p || typeof p !== "object") return null;
  const { img: _legacyImg, ...rest } = p;
  return {
    ...rest,
    isPersonal: true,
    likes: typeof rest.likes === "number" ? rest.likes : 0,
    liked: Boolean(rest.liked),
    comments: Array.isArray(rest.comments) ? rest.comments : [],
    views: typeof rest.views === "number" ? rest.views : 0,
  };
}

function loadPersonalJourneysFromStorage() {
  try {
    const raw = localStorage.getItem(PERSONAL_JOURNEYS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((p) => normalizePersonalJourney(p)).filter(Boolean);
  } catch {
    return [];
  }
}

function savePersonalJourneysToStorage(journeys) {
  try {
    localStorage.setItem(PERSONAL_JOURNEYS_STORAGE_KEY, JSON.stringify(journeys));
  } catch {
    /* ignore quota */
  }
}

const INITIAL_POSTS = [
  { id:1, title:"5 Compound Lifts Every Athlete Needs", author:"Arjun Deshmukh", cat:"Training", date:"Oct 15",
    img: compoundLiftsBlogImg,
    content:`The compound lifts form the foundation of any serious strength program. At APEX, we build our entire programming around five key movements: the squat, deadlift, bench press, overhead press, and barbell row.\n\nEach of these recruits multiple muscle groups simultaneously, driving hormonal responses that single-joint isolation work simply cannot match. A properly executed squat, for example, engages your quads, hamstrings, glutes, core, and even your upper back — all in a single powerful rep.\n\nWe've seen members add 20-40kg to their squat total within 12 weeks by focusing on these fundamentals. The secret? Consistency, progressive overload, and leaving the ego at the door.\n\nStart light, learn the technique, and let the weight follow. That's the APEX way.` },
  { id:2, title:"The Science of Optimal Recovery", author:"Kavya Nair", cat:"Wellness", date:"Oct 10",
    img: recoveryBlogImg,
    content:`Recovery is where growth actually happens. Your muscles don't grow in the gym — they grow when you rest, refuel, and repair.\n\nAt APEX, our wellness philosophy is built on three pillars: sleep quality, nutritional timing, and active recovery. Our yoga studio exists precisely for this reason — to complement the intensity of your training with mindful, deliberate rest.\n\nResearch shows that 7-9 hours of quality sleep can increase muscle protein synthesis by up to 30%. Pair that with a post-workout meal of fast-digesting protein and carbohydrates within 30 minutes, and you dramatically accelerate adaptation.\n\nDon't skip the yoga sessions. Don't skip the foam rolling. Your future self will thank you.` },
  { id:3, title:"Nutrition for Muscle Hypertrophy", author:"Rohan Patil", cat:"Diet", date:"Oct 5",
    img: nutritionBlogImg,
    content:`Muscle growth is fundamentally about two things: a sufficient training stimulus and adequate nutrition. If you're training hard at APEX but not eating to support that training, you're leaving serious gains on the table.\n\nFor hypertrophy, aim for 1.6–2.2g of protein per kg of bodyweight daily. Don't fear carbohydrates — they're your primary fuel source for high-intensity lifting. A moderate caloric surplus of 200–300 kcal/day provides the energy needed for anabolic processes without excessive fat gain.\n\nTiming matters: consume 30-40g of protein every 3-4 hours to maximize muscle protein synthesis throughout the day. Pre and post-workout nutrition deserve special attention.\n\nStock up on quality fuel from the APEX Store — protein, creatine, and whole-food options to match your plan.` },
  { id:4, title:"HIIT vs Steady-State for Fat Loss", author:"Priya Kulkarni", cat:"Cardio", date:"Sep 28",
    img: weightLiftingBlogImg,
    content:`Both high-intensity interval training and steady-state cardio can help you shed fat — but they work through slightly different pathways.\n\nHIIT spikes EPOC (afterburn) and fits busy schedules: short, brutal sessions on our cardio theater floor. Steady-state is easier to recover from between heavy lifting days and builds an aerobic base.\n\nAt APEX, we often blend both: 2 HIIT sessions weekly plus 2 longer, moderate sessions. Pick what you'll stay consistent with — adherence beats perfection.\n\nTrack progress with photos and strength numbers, not just the scale.` },
];

// Blog modal — curated posts keep hero image; personal journeys use text-only header (no img).
function BlogModal({ post, onClose, onToggleLike, onAddComment }) {
  const [commentDraft, setCommentDraft] = useState("");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const isPersonal = Boolean(post?.isPersonal);
  const likes = post.likes ?? 0;
  const liked = post.liked ?? false;
  const views = post.views ?? 0;
  const comments = post.comments ?? [];

  const handleSubmitComment = (e) => {
    e.preventDefault();
    const t = commentDraft.trim();
    if (!t || !onAddComment) return;
    onAddComment(post.id, t);
    setCommentDraft("");
  };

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
        {isPersonal ? (
          <div className="relative bg-gradient-to-br from-zinc-900 via-black to-zinc-950 border-b border-zinc-800 px-8 pt-10 pb-8">
            <button type="button" onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 bg-black/70 backdrop-blur rounded-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors text-lg leading-none">
              ×
            </button>
            <span className="inline-block bg-red-600/20 text-red-500 border border-red-600/40 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-4">Personal Journey</span>
            <h2 className="text-3xl md:text-4xl font-black uppercase text-white leading-tight mb-3 pr-10" style={{fontFamily:"'Oswald', sans-serif"}}>{post.title}</h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
              <span className="text-xs font-black text-red-500 uppercase tracking-widest">By {post.author}</span>
              <span className="text-xs text-zinc-600 font-bold uppercase tracking-widest">{post.date} · APEX Fitness</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-zinc-500">
              <button type="button" onClick={() => onToggleLike?.(post.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${liked ? "text-red-500" : "text-zinc-400 hover:text-red-400"}`}>
                <span className="text-base leading-none" aria-hidden>{liked ? "♥" : "♡"}</span>
                {likes} {likes === 1 ? "like" : "likes"}
              </button>
              <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                <svg className="w-4 h-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                {comments.length} {comments.length === 1 ? "comment" : "comments"}
              </span>
              <span className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                <svg className="w-4 h-4 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                {views} {views === 1 ? "view" : "views"}
              </span>
            </div>
          </div>
        ) : (
          <div className="relative h-56 md:h-72">
            <img src={post.img} alt={post.title} className="w-full h-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-black/30 to-transparent"/>
            <span className="absolute top-4 left-4 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full">{post.cat}</span>
            <button type="button" onClick={onClose}
              className="absolute top-4 right-4 w-9 h-9 bg-black/70 backdrop-blur rounded-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors text-lg leading-none">
              ×
            </button>
          </div>
        )}
        <div className="p-8">
          {!isPersonal && (
            <>
              <h2 className="text-3xl md:text-4xl font-black uppercase text-white leading-tight mb-3" style={{fontFamily:"'Oswald', sans-serif"}}>{post.title}</h2>
              <div className="flex items-center gap-4 mb-6 pb-2">
                <span className="text-xs font-black text-red-500 uppercase tracking-widest">By {post.author}</span>
                <span className="text-xs text-zinc-600 font-bold uppercase tracking-widest">{post.date} · APEX Fitness</span>
              </div>
            </>
          )}
          <div className="text-zinc-300 text-sm leading-relaxed space-y-4">
            {post.content.split("\n\n").map((para,i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          {isPersonal && (
            <div className="mt-8 pt-6 border-t border-zinc-800">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-500 mb-3">Comments</h3>
              {comments.length === 0 ? (
                <p className="text-zinc-600 text-xs mb-4">No comments yet. Be the first to cheer them on.</p>
              ) : (
                <ul className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                  {comments.map((c) => (
                    <li key={c.id} className="text-sm text-zinc-400 bg-zinc-900/50 border border-zinc-800/80 rounded-xl px-3 py-2">
                      {c.text}
                    </li>
                  ))}
                </ul>
              )}
              <form onSubmit={handleSubmitComment} className="flex gap-2">
                <input
                  value={commentDraft}
                  onChange={(e) => setCommentDraft(e.target.value)}
                  placeholder="Add a comment…"
                  className="flex-1 bg-zinc-900 border border-zinc-700 focus:border-red-600 rounded-xl px-4 py-2.5 text-white text-sm placeholder:text-zinc-600 outline-none transition-colors"
                />
                <motion.button type="submit" whileTap={{ scale: 0.97 }}
                  className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-colors">
                  Post
                </motion.button>
              </form>
            </div>
          )}
          <div className="mt-8 pt-2">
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

function journeyExcerpt(text, max = 140) {
  const s = String(text ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max).trim()}…`;
}

function Blog() {
  const [posts, setPosts] = useState(() => [...loadPersonalJourneysFromStorage(), ...INITIAL_POSTS]);
  const [selectedPost, setSelectedPost] = useState(null);
  const [expandedJourneyId, setExpandedJourneyId] = useState(null);

  // Personal blog form state
  const [showPersonalForm, setShowPersonalForm] = useState(false);
  const [personalForm, setPersonalForm] = useState({ author:"", title:"", content:"" });

  useEffect(() => {
    const journeys = posts.filter((p) => p.isPersonal);
    savePersonalJourneysToStorage(journeys);
  }, [posts]);

  const updatePersonalPost = useCallback((id, updater) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== id || !p.isPersonal) return p;
        return typeof updater === "function" ? updater(p) : { ...p, ...updater };
      }),
    );
  }, []);

  const handleToggleLike = useCallback(
    (id) => {
      updatePersonalPost(id, (p) => {
        const nextLiked = !p.liked;
        const base = p.likes ?? 0;
        return { ...p, liked: nextLiked, likes: Math.max(0, base + (nextLiked ? 1 : -1)) };
      });
    },
    [updatePersonalPost],
  );

  const handleAddComment = useCallback(
    (id, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      updatePersonalPost(id, (p) => {
        const comments = p.comments ?? [];
        const row = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, text: trimmed };
        return { ...p, comments: [...comments, row] };
      });
    },
    [updatePersonalPost],
  );

  const handleRecordView = useCallback(
    (id) => {
      updatePersonalPost(id, (p) => ({ ...p, views: (p.views ?? 0) + 1 }));
    },
    [updatePersonalPost],
  );

  /** One view increment per modal "session" for a given post id (avoids double-count on state sync / Strict Mode). */
  const recordJourneyViewRef = useRef(null);
  useEffect(() => {
    if (!selectedPost?.isPersonal) {
      recordJourneyViewRef.current = null;
      return;
    }
    const id = selectedPost.id;
    if (recordJourneyViewRef.current === id) return;
    recordJourneyViewRef.current = id;
    handleRecordView(id);
  }, [selectedPost, handleRecordView]);

  const submitPersonalBlog = () => {
    if (!personalForm.author.trim() || !personalForm.title.trim() || !personalForm.content.trim()) return;
    const newPost = {
      id: Date.now(),
      title: personalForm.title.trim(),
      author: personalForm.author.trim(),
      cat: "Personal",
      date: new Date().toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
      content: personalForm.content.trim(),
      isPersonal: true,
      likes: 0,
      liked: false,
      comments: [],
      views: 0,
    };
    setPosts((p) => [newPost, ...p]);
    setPersonalForm({ author: "", title: "", content: "" });
    setShowPersonalForm(false);
  };

  const syncSelectedPost = useCallback(
    (id) => {
      setSelectedPost((cur) => {
        if (!cur || cur.id !== id) return cur;
        const fresh = posts.find((p) => p.id === id);
        return fresh ?? cur;
      });
    },
    [posts],
  );

  useEffect(() => {
    if (selectedPost?.isPersonal) syncSelectedPost(selectedPost.id);
  }, [posts, selectedPost?.id, selectedPost?.isPersonal, syncSelectedPost]);

  return (
    <>
      <section className="py-24 md:py-32 bg-black">
        <div className="max-w-7xl mx-auto px-6 md:px-8">
          <div className="mb-12">
            <Reveal><SectionLabel>Knowledge</SectionLabel></Reveal>
            <Reveal delay={0.1}><h2 className="text-5xl font-black uppercase" style={{fontFamily:"'Oswald', sans-serif"}}>APEX <span className="text-red-600">BLOG</span></h2></Reveal>
          </div>

          {/* Blog posts — 2×2 grid; width capped on laptops */}
          <Reveal delay={0.15}>
            <div className="max-w-[42rem] lg:max-w-[48rem] xl:max-w-[52rem] mx-auto w-full">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
              {posts.filter(p=>!p.isPersonal).map((p,i)=>(
                <Reveal key={p.id} delay={i*0.06}>
                  <motion.div
                    whileHover={{y:-4}}
                    onClick={()=>setSelectedPost(p)}
                    className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-2xl sm:rounded-3xl overflow-hidden group cursor-pointer card-shine transition-colors h-full flex flex-col">
                    <div className="relative h-28 sm:h-44 lg:h-52 overflow-hidden flex-shrink-0">
                      <img src={p.img} alt={p.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy"/>
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"/>
                      <span className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-red-600 px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[7px] sm:text-[9px] font-black uppercase tracking-widest max-w-[90%] truncate">
                        {p.cat}
                      </span>
                    </div>
                    <div className="p-3 sm:p-5 flex flex-col flex-1 min-h-0">
                      <h3 className="font-black text-white text-xs sm:text-base lg:text-lg leading-tight mb-2 group-hover:text-red-500 transition-colors line-clamp-3 sm:line-clamp-2" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{p.title}</h3>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mt-auto">
                        <span className="text-[8px] sm:text-[10px] font-black text-red-500 uppercase tracking-widest truncate">By {p.author}</span>
                        <span className="text-zinc-600 text-[8px] sm:text-[10px] font-bold">{p.date}</span>
                      </div>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-20 pt-16">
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
                        Publish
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
                    Write Your Story
                  </motion.button>
                </div>
              )}

              {/* Personal blog posts — text-only cards (no image); engagement is client + localStorage MVP */}
              {posts.filter(p=>p.isPersonal).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
                  {posts.filter(p=>p.isPersonal).map((p,i)=>{
                    const likes = p.likes ?? 0;
                    const liked = p.liked ?? false;
                    const views = p.views ?? 0;
                    const comments = p.comments ?? [];
                    const expanded = expandedJourneyId === p.id;
                    return (
                    <motion.div key={p.id} initial={{opacity:0,scale:0.95}} animate={{opacity:1,scale:1}} transition={{delay:i*0.1}}
                      layout
                      onClick={()=>setSelectedPost(p)}
                      className="bg-zinc-950 border border-zinc-800 hover:border-red-600/40 rounded-3xl p-6 cursor-pointer group transition-colors flex flex-col text-left">
                      <span className="inline-block self-start bg-red-600/10 text-red-500 border border-red-600/20 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-4">Personal Journey</span>
                      <h4 className="font-black text-white text-lg leading-tight mb-2 group-hover:text-red-500 transition-colors" style={{fontFamily:"'Barlow Condensed', sans-serif"}}>{p.title}</h4>
                      <p className="text-[11px] font-black text-red-500/90 uppercase tracking-widest mb-3">{p.author}</p>
                      <p className="text-zinc-400 text-sm leading-relaxed line-clamp-4 mb-4 flex-1">{journeyExcerpt(p.content, 160)}</p>
                      <div className="flex items-center justify-between gap-2 mb-4 pt-2 border-t border-zinc-800/80">
                        <span className="text-zinc-600 text-[10px] font-bold uppercase tracking-wider">{p.date}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3" onClick={e=>e.stopPropagation()}>
                        <motion.button type="button" whileTap={{ scale: 0.92 }}
                          onClick={()=>handleToggleLike(p.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest border transition-colors ${liked ? "border-red-600 bg-red-600/15 text-red-400" : "border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200"}`}
                          aria-pressed={liked}
                          aria-label={liked ? "Unlike" : "Like"}>
                          <span className="text-sm leading-none" aria-hidden>{liked ? "♥" : "♡"}</span>
                          {likes}
                        </motion.button>
                        <motion.button type="button" whileTap={{ scale: 0.92 }}
                          onClick={()=>setExpandedJourneyId(expanded ? null : p.id)}
                          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest border border-zinc-700 text-zinc-400 hover:border-zinc-600 hover:text-zinc-200 transition-colors"
                          aria-expanded={expanded}
                          aria-label="Comments">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                          {comments.length}
                        </motion.button>
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-auto">
                          <svg className="w-3.5 h-3.5 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                          {views}
                        </span>
                      </div>
                      <AnimatePresence>
                        {expanded && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mt-3 pt-3 border-t border-zinc-800/80"
                            onClick={e=>e.stopPropagation()}>
                            {comments.length === 0 ? (
                              <p className="text-zinc-600 text-xs">No comments yet. Open the story to add one.</p>
                            ) : (
                              <ul className="space-y-2 max-h-28 overflow-y-auto mb-2">
                                {comments.slice(-3).map((c) => (
                                  <li key={c.id} className="text-xs text-zinc-500 bg-black/40 rounded-lg px-2 py-1.5 border border-zinc-800/80">{c.text}</li>
                                ))}
                              </ul>
                            )}
                            <button type="button" onClick={()=>setSelectedPost(p)} className="text-[10px] font-black uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors">
                              Open full story →
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Blog modal — journey view counts: incremented once per open in Blog (recordJourneyViewRef) */}
      <AnimatePresence>
        {selectedPost && (
          <BlogModal
            post={selectedPost}
            onClose={()=>setSelectedPost(null)}
            onToggleLike={selectedPost.isPersonal ? handleToggleLike : undefined}
            onAddComment={selectedPost.isPersonal ? handleAddComment : undefined}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ─── OFFERS ───────────────────────────────────────────────────────────────────
const HOT_OFFERS = [
  { id: "duo", title: "Duo", price: "₹4,499/mo", line: "Partner up. Special rate for two." },
  { id: "trio", title: "Trio", price: "₹3,999/mo", line: "Three members. Bundled savings." },
  { id: "couple", title: "Couple", price: "₹5,299/mo", line: "Train together. Exclusive pair pricing." },
];

function OffersSection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % HOT_OFFERS.length), 3000);
    return () => clearInterval(t);
  }, [paused]);
  return (
    <section className="py-20 md:py-24 bg-zinc-950 relative overflow-hidden" aria-labelledby="hot-offers-heading">
      <div className="absolute inset-0 bg-gradient-to-r from-red-900/20 via-transparent to-red-900/20 pointer-events-none" />
      <div className="max-w-4xl mx-auto px-6 text-center relative">
        <Reveal><SectionLabel>Hot Offers</SectionLabel></Reveal>
        <Reveal delay={0.1}>
          <h2 id="hot-offers-heading" className="text-4xl md:text-6xl font-black uppercase leading-[0.95] mb-10 md:mb-12" style={{ fontFamily: "'Oswald', sans-serif" }}>
            PICK YOUR <span className="text-red-600">DEAL</span>
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <div
            className="relative max-w-lg mx-auto"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="swipe-container rounded-3xl border border-zinc-800 bg-black/80 backdrop-blur-sm card-shine">
              <motion.div
                className="flex"
                animate={{ x: `-${index * 100}%` }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {HOT_OFFERS.map((o) => (
                  <div
                    key={o.id}
                    className="min-w-full flex-shrink-0 px-6 py-10 md:px-10 md:py-12 min-h-[200px] md:min-h-[220px] flex flex-col items-center justify-center"
                  >
                    <p className="text-[10px] font-black uppercase tracking-[0.35em] text-red-500 mb-3">Limited</p>
                    <h3 className="text-5xl md:text-6xl font-black uppercase text-white mb-3" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      {o.title}
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 mb-1">Starting at</p>
                    <p className="text-3xl md:text-4xl font-black text-red-500 mb-4 tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      {o.price}
                    </p>
                    <p className="text-zinc-400 text-sm md:text-base max-w-xs mx-auto leading-relaxed">{o.line}</p>
                  </div>
                ))}
              </motion.div>
            </div>
            <div className="flex justify-center gap-2 mt-6" role="tablist" aria-label="Hot offer slides">
              {HOT_OFFERS.map((o, i) => (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${o.title} offer`}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 ${i === index ? "w-8 bg-red-600" : "w-2.5 bg-zinc-700 hover:bg-zinc-500"}`}
                />
              ))}
            </div>
            <motion.a
              href="#contact"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 mt-8 bg-red-600 hover:bg-red-500 text-white px-8 py-4 rounded-full font-black uppercase tracking-widest text-xs md:text-sm glow-red-sm transition-colors"
            >
              Ask about this offer →
            </motion.a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ─── LOCATION ─────────────────────────────────────────────────────────────────
function LocationSection() {
  const handleMapClick = () => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Apex Fitness Gym Wardha")}`,"_blank","noopener,noreferrer");
  return (
    <section className="py-20 bg-black text-center">
      <div className="max-w-2xl mx-auto px-6">
        <Reveal><SectionLabel>Find Us</SectionLabel></Reveal>
        <Reveal delay={0.1}><h2 className="text-4xl font-black uppercase mb-10" style={{fontFamily:"'Oswald', sans-serif"}}>WE'RE IN <span className="text-red-600">WARDHA</span></h2></Reveal>
        <Reveal delay={0.2}>
          <motion.button onClick={handleMapClick} whileHover={{scale:1.04,y:-2}} whileTap={{scale:0.97}} className="relative inline-block group">
            <div className="absolute inset-0 rounded-full overflow-hidden">
              <div className="absolute inset-[-100%]" style={{background:"conic-gradient(from 0deg,transparent 0%,#dc2626 50%,transparent 100%)",animation:"spin 3s linear infinite"}}/>
            </div>
            <div className="relative bg-zinc-950 m-[2px] rounded-full px-12 py-5 text-sm font-black uppercase tracking-widest text-white flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>
              Open in Google Maps
            </div>
          </motion.button>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-col items-center gap-6 text-xs font-bold uppercase tracking-widest">
            <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-x-10 gap-y-4 text-center sm:text-left">
              <div>
                <p className="text-[10px] text-zinc-600 mb-1">Mon – Sat · Morning</p>
                <p className="text-zinc-300">{GYM_HOURS_MORNING}</p>
              </div>
              <div>
                <p className="text-[10px] text-zinc-600 mb-1">Mon – Sat · Evening</p>
                <p className="text-zinc-300">{GYM_HOURS_EVENING}</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-zinc-500">
              <span>{GYM_HOURS_SUN}</span>
              <span>{SITE_PHONE_DISPLAY}</span>
            </div>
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
    window.open(`https://wa.me/${SITE_PHONE_WA}?text=${encodeURIComponent(msg)}`);
    setSubmitted(true);
  };
  return (
    <section id="contact" className="py-24 md:py-32 bg-zinc-950 relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-red-600/5 rounded-full blur-3xl pointer-events-none"/>
      <div className="max-w-5xl mx-auto px-6 md:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-16 items-center">
          <div className="lg:col-span-2">
            <Reveal><SectionLabel>Join Us</SectionLabel></Reveal>
            <Reveal delay={0.1}><h2 className="text-5xl md:text-6xl font-black uppercase leading-[0.95] mb-6" style={{fontFamily:"'Oswald', sans-serif"}}>GET <br/><span className="text-red-600">STARTED</span></h2></Reveal>
            <Reveal delay={0.15}><p className="text-zinc-500 uppercase tracking-widest text-xs font-bold leading-relaxed">Ready to rise above the rest? Book your free trial class today.</p></Reveal>
            <Reveal delay={0.2}>
              <div className="mt-8 space-y-2 text-sm text-zinc-400 font-semibold">
                <p>Wardha, Maharashtra</p>
                <p>{SITE_PHONE_DISPLAY}</p>
                <p>@{INSTAGRAM_HANDLE}</p>
              </div>
            </Reveal>
            <Reveal delay={0.25}>
              <div className="mt-8 py-3">
                <div className="rounded-2xl border border-red-600/35 bg-gradient-to-br from-red-950/40 to-zinc-950/80 p-5 md:p-6 animate-float">
                <h3 className="text-xl md:text-2xl font-black uppercase leading-tight text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
                  Refer a friend — <span className="text-red-500">50% off</span>
                </h3>
                <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                  Bring someone new to APEX and you both unlock savings on membership.
                </p>
                <p className="mt-2 text-[11px] text-zinc-500 font-semibold uppercase tracking-wider">
                  Tell us their name when you sign up. Staff will apply the promo.
                </p>
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal variant={slideRight} className="lg:col-span-3">
            <div className="bg-black border border-zinc-800 rounded-3xl p-8 md:p-10">
              {submitted ? (
                <motion.div initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="mb-4 flex justify-center">
                    <svg className="w-16 h-16 text-red-500" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M8 12l2.5 2.5L16 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <h3 className="text-3xl font-black uppercase text-white mb-2" style={{fontFamily:"'Oswald', sans-serif"}}>YOU'RE IN!</h3>
                  <p className="text-zinc-500 text-sm">We'll contact you on WhatsApp shortly. Welcome to APEX!</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  {[["Full Name","text","name","Your name","contact-name"],["Phone Number","tel","phone","10-digit mobile number","contact-phone"]].map(([label,type,field,ph,id])=>(
                    <div key={field}>
                      <label htmlFor={id} className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">{label}</label>
                      <motion.input id={id} whileFocus={{borderColor:"#dc2626"}} type={type} placeholder={ph} value={form[field]}
                        onChange={e=>{setForm({...form,[field]:e.target.value});setErrors({...errors,[field]:""});}}
                        autoComplete={field === "phone" ? "tel" : "name"}
                        className={`w-full bg-zinc-950 border rounded-2xl px-5 py-4 text-white font-bold text-sm placeholder:text-zinc-700 transition-colors outline-none ${errors[field]?"border-red-500":"border-zinc-800 focus:border-red-600"}`}/>
                      {errors[field]&&<p className="mt-1 text-[10px] text-red-500 font-bold">{errors[field]}</p>}
                    </div>
                  ))}
                  <div>
                    <label htmlFor="contact-goal" className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Fitness Goal</label>
                    <select id="contact-goal" value={form.goal} onChange={e=>setForm({...form,goal:e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm outline-none transition-colors">
                      <option value="">Select a goal</option>
                      {["Build Muscle","Lose Weight","Improve Endurance","Flexibility","General Fitness"].map(g=><option key={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="contact-date" className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Preferred Trial Date</label>
                    <input id="contact-date" type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm outline-none transition-colors"/>
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-[10px] font-black uppercase tracking-[0.25em] text-zinc-500 mb-2">Message (Optional)</label>
                    <motion.textarea id="contact-message" whileFocus={{borderColor:"#dc2626"}} placeholder="Any questions or specific goals?" rows={3} value={form.message}
                      onChange={e=>setForm({...form,message:e.target.value})}
                      maxLength={2000}
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 rounded-2xl px-5 py-4 text-white font-bold text-sm placeholder:text-zinc-700 transition-colors outline-none resize-none"/>
                  </div>
                  <motion.button type="submit" whileHover={{scale:1.02,y:-1}} whileTap={{scale:0.98}}
                    className="w-full bg-red-600 hover:bg-red-500 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-colors glow-red-sm flex items-center justify-center gap-2">
                    Book Free Trial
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
// CHANGE: Kept only Instagram SVG icon → links to INSTAGRAM_HANDLE
function Footer() {
  const links=["About","Services","Trainers","Pricing","Store","Contact"];
  return (
    <footer className="bg-black pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand + Instagram icon */}
          <div className="md:col-span-2">
            <div className="flex items-end gap-1 mb-4">
              <span className="text-3xl font-black uppercase tracking-tighter leading-none" style={{fontFamily:"'Oswald', sans-serif"}}>APE<span className="text-red-600">X</span></span>
              <span className="text-red-500 text-base font-light lowercase mb-[2px]">fitness</span>
            </div>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest max-w-xs leading-relaxed">
              The premier destination for elite performance in Wardha. We provide the steel, you provide the will.
            </p>
            {/* Instagram icon */}
            <a href={`https://instagram.com/${INSTAGRAM_HANDLE}`} target="_blank" rel="noreferrer"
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
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest group-hover:text-white transition-colors">@{INSTAGRAM_HANDLE}</span>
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
              <li className="pb-3 border-b border-zinc-800/80">
                <span className="block text-[10px] text-zinc-600 mb-1.5">Mon – Sat · Morning</span>
                <span className="text-white">{GYM_HOURS_MORNING}</span>
              </li>
              <li className="pb-3 border-b border-zinc-800/80">
                <span className="block text-[10px] text-zinc-600 mb-1.5">Mon – Sat · Evening</span>
                <span className="text-white">{GYM_HOURS_EVENING}</span>
              </li>
              <li className="flex justify-between pb-3"><span>Sunday</span><span className="text-white">Closed</span></li>
            </ul>
            {/* Contact info */}
            <div className="mt-6 space-y-2">
              <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-red-600 mb-3">Contact</h4>
              <p className="text-xs text-zinc-500 font-bold">Wardha, Maharashtra</p>
              <p className="text-xs text-zinc-500 font-bold">{SITE_PHONE_DISPLAY}</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">© 2026 APEX Fitness Wardha. All Rights Reserved.</p>
          <p className="text-[10px] text-zinc-700 font-bold uppercase tracking-widest">Built to perform.</p>
        </div>
      </div>
    </footer>
  );
}

// ─── WHATSAPP FAB ─────────────────────────────────────────────────────────────
function WhatsApp() {
  return (
    <motion.a href={`https://wa.me/${SITE_PHONE_WA}`} target="_blank" rel="noopener noreferrer"
      initial={{opacity:0,scale:0}} animate={{opacity:1,scale:1}} transition={{delay:2,type:"spring",stiffness:300}}
      whileHover={{scale:1.12,y:-3}} whileTap={{scale:0.95}}
      className="fixed bottom-6 right-6 md:bottom-10 md:right-10 z-50 bg-green-600 hover:bg-green-500 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-2xl shadow-green-600/30 transition-colors"
      aria-label="WhatsApp">
      <svg className="w-7 h-7 fill-white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      <span className="absolute inset-0 rounded-full border-2 border-green-400 animate-ping opacity-30"/>
    </motion.a>
  );
}
