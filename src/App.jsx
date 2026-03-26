import { useState, useEffect } from "react";

export default function App() {
  return (
    <div className="bg-black text-white font-sans selection:bg-red-600 overflow-x-hidden text-sm md:text-base">
      <Navbar />
      <Hero />
      <PRTicker />
      <JoinedTicker />
      <FacilitySpecs />
      <YogaSection />
      <MenLeaderboard />
      <LocationSection />
      <Plans />
      <WomenLeaderboard />
      <OffersSection />
      <Contact />
      <Footer />
      <WhatsApp />
    </div>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${
      scrolled ? "bg-black/95 py-3 border-b border-white/5" : "bg-transparent py-6 md:py-8"
    }`}>
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 md:px-8">
        <h1 className="text-2xl md:text-3xl font-black tracking-tighter uppercase">
          APE<span className="text-red-600">X</span> <span className="text-red-600 font-normal lowercase text-xl ml-1">fitness</span>
        </h1>
        <a
          href="#contact"
          className="bg-red-600 px-6 md:px-8 py-2 md:py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:-translate-y-1 transition-transform duration-300 shadow-lg shadow-red-600/20"
        >
          Join Apex
        </a>
      </div>
    </nav>
  );
}

function Hero() {
  const [count, setCount] = useState(18);
  const maxCapacity = 40;

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(prev => Math.max(12, Math.min(35, prev + (Math.random() > 0.5 ? 1 : -1))));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[90vh] md:min-h-screen flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070&auto=format&fit=crop" 
          className="w-full h-full object-cover opacity-60"
          alt="APEX Gym"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-8 pt-20">
        <div className="inline-flex flex-col gap-3 bg-zinc-900/40 backdrop-blur-xl p-5 rounded-[2rem] mb-10 border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-bounce-slow min-w-[260px] transform hover:scale-105 transition-transform duration-500">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
              </span>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white">
                Members in the Gym
              </span>
            </div>
            <span className="text-[11px] font-black text-red-500 bg-black/50 px-2 py-1 rounded-lg">{count}/{maxCapacity}</span>
          </div>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden p-[1px]">
            <div 
              className="bg-gradient-to-r from-red-600 to-red-400 h-full rounded-full transition-all duration-1000 ease-in-out shadow-[0_0_10px_#dc2626]" 
              style={{ width: `${(count / maxCapacity) * 100}%` }}
            />
          </div>
          <p className="text-[10px] uppercase font-bold text-zinc-400 tracking-tighter flex justify-between">
            <span>Live System Status</span>
            <span className="text-green-500">Active</span>
          </p>
        </div>
        <h1 className="text-5xl md:text-9xl font-black leading-[1] md:leading-[0.9] uppercase italic">
          PERFORMANCE <br /> 
          <span className="text-red-600">DEFINED</span>
        </h1>
        <p className="mt-6 md:mt-8 max-w-xl text-lg md:text-2xl font-black uppercase tracking-[0.1em] leading-tight italic bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">
          "Train Harder. Push Further. Rise Above the Rest."
        </p>
        <div className="mt-8 md:mt-10">
          <a
            href="#plans"
            className="inline-block bg-white text-black font-black px-8 md:px-12 py-4 md:py-5 rounded-full uppercase text-sm md:text-base tracking-tighter hover:-translate-y-1 transition-transform duration-300"
          >
            Explore Plans
          </a>
        </div>
      </div>
    </section>
  );
}

function PRTicker() {
  const gymNews = [
    "NEW PR: SAGAR 180KG DEADLIFT",
    "ALL-TIME RECORD: AKSHAY 240KG SQUAT",
    "NEW PR: SNEHA 75KG BENCH PRESS",
    "MEMBER OF THE MONTH: JAYESH (CONSISTENCY & PERFORMANCE)",
    "NEW PR: DEEP 120KG CLEAN & JERK",
    "ALL-TIME RECORD: PRERNA 140KG DEADLIFT",
    "NEW PR: ANIKET 100KG OVERHEAD PRESS",
    "NEW PR: SAKSHI 90KG SQUAT",
    "ALL-TIME RECORD: GAUTAM 210KG DEADLIFT",
    "NEW PR: REVA 45KG DUMBBELL PRESS",
    "NEW PR: RICHA 80KG HIP THRUST",
    "GYM TEMP: 18°C - OPTIMAL PERFORMANCE ZONE",
    "STATUS: 500+ ELITE MEMBERS STRONG"
  ];

  return (
    <div className="bg-red-600 py-3 overflow-hidden whitespace-nowrap border-y border-white/10 flex items-center shadow-[0_0_30px_rgba(220,38,38,0.3)]">
      <div className="flex animate-scroll gap-16 min-w-full">
        {[...gymNews, ...gymNews].map((text, i) => (
          <span 
            key={i} 
            className="text-[10px] md:text-xs font-black uppercase tracking-[0.3em] text-white shrink-0 flex items-center"
          >
            {text}
            <span className="ml-16 opacity-30 text-black">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function JoinedTicker() {
  const joins = [
    "Rahul Joined",
    "Sneha Joined",
    "Vikram Joined",
    "Priya Joined",
    "Karan Joined",
    "Richa Joined",
    "Deep Joined"
  ];

  return (
    <div className="bg-zinc-900/50 py-2 overflow-hidden whitespace-nowrap border-b border-white/5 flex items-center">
      <div className="flex animate-scroll gap-20 min-w-full">
        {[...joins, ...joins].map((text, i) => (
          <span 
            key={i} 
            className="text-[9px] font-bold uppercase tracking-widest text-zinc-500 shrink-0 flex items-center"
          >
            <span className="w-1 h-1 bg-green-500 rounded-full mr-3 animate-pulse"></span>
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

function FacilitySpecs() {
  const specs = [
    { title: "Massive Secure Parking", desc: "Dedicated zone with 24/7 CCTV surveillance", icon: "🚗" },
    { title: "High-Speed Guest Wi-Fi", desc: "Ultra-fast fiber line for seamless streaming", icon: "📡" },
    { title: "Competition-Grade Plates", desc: "Calibrated steel & high-temp bumper plates", icon: "🔘" },
    { title: "Specialty Bars", desc: "Hex, Safety Squat, Swiss & Multi-grip bars", icon: "🏋️‍♂️" },
    { title: "Cardio Theater", desc: "High-end endurance deck with personal screens", icon: "🏃‍♂️" },
    { title: "Optimal Temp Control", desc: "Strictly maintained at 18°C for performance", icon: "❄️" },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % specs.length);
    }, 2500);
    return () => clearInterval(interval);
  }, [specs.length]);

  return (
    <section className="py-20 bg-black border-b border-zinc-900 overflow-hidden">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-2xl md:text-3xl font-black italic uppercase mb-8 text-center">
          FACILITY <span className="text-red-600">SPECS</span>
        </h2>
        <div className="relative h-28 md:h-32 w-full max-w-md mx-auto">
          {specs.map((spec, i) => (
            <div
              key={i}
              className={`absolute inset-0 transition-all duration-700 ease-in-out flex flex-col items-center justify-center text-center px-4 py-2 bg-zinc-950 rounded-[1.5rem] border border-zinc-800 ${
                i === currentIndex 
                  ? "opacity-100 translate-x-0 scale-100" 
                  : i < currentIndex 
                    ? "opacity-0 -translate-x-full scale-90" 
                    : "opacity-0 translate-x-full scale-90"
              }`}
            >
              <div className="text-2xl mb-1">{spec.icon}</div>
              <h3 className="text-white font-black uppercase tracking-widest text-[10px] mb-1 text-red-600">
                {spec.title}
              </h3>
              <p className="text-zinc-500 text-[9px] font-bold uppercase">
                {spec.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function YogaSection() {
  return (
    <section className="py-24 bg-zinc-950 border-b border-zinc-900 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
        <div className="w-full md:w-1/2 relative group">
          <img 
            src="https://images.unsplash.com/photo-1599447421416-3414500d18a5?q=80&w=2070&auto=format&fit=crop" 
            alt="Elite Yoga at APEX" 
            className="rounded-[2rem] w-full h-[400px] object-cover border border-zinc-800 shadow-2xl transition-transform duration-700 group-hover:scale-[1.02]"
          />
          <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        </div>
        <div className="w-full md:w-1/2 text-center md:text-left">
          <h2 className="text-4xl md:text-5xl font-black italic uppercase leading-none mb-6">
            MIND <span className="text-red-600">&</span> FLOW
          </h2>
          <p className="text-zinc-400 font-bold uppercase tracking-widest text-sm md:text-base leading-relaxed">
            Experience peak mental clarity right inside our fully equipped gym. Our group yoga sessions provide the perfect balance of intense training and mindful recovery.
          </p>
          <div className="mt-8 flex justify-center md:justify-start gap-4">
            <span className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-black uppercase tracking-tighter hover:-translate-y-1 transition-transform cursor-default">In-Gym Studio</span>
            <span className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-black uppercase tracking-tighter hover:-translate-y-1 transition-transform cursor-default">Daily Sessions</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function MenLeaderboard() {
  const maleRanks = [
    { name: "Akshay", lift: "240KG Squat" },
    { name: "Gautam", lift: "210KG Deadlift" },
    { name: "Sagar", lift: "180KG Deadlift" },
  ];

  return (
    <section className="py-24 bg-black border-b border-zinc-900">
      <div className="max-w-xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-black italic uppercase mb-12">
          Apex <span className="text-red-600">Leaderboard</span> <span className="text-zinc-500 block text-lg">Men</span>
        </h2>
        <div className="space-y-4 text-left">
          {maleRanks.map((entry, i) => (
            <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-zinc-950 border border-zinc-800 transition-all duration-300 group hover:-translate-y-1 hover:border-red-600">
              <div className="flex items-center gap-6">
                <span className="text-xl font-black italic text-zinc-700 group-hover:text-red-600 transition-colors">0{i+1}</span>
                <h4 className="font-black uppercase tracking-tighter text-white group-hover:text-red-600 transition-colors">{entry.name}</h4>
              </div>
              <span className="text-base font-black italic text-red-600">{entry.lift}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LocationSection() {
  const handleMapClick = () => {
    // Replace this string with your actual gym name or specific address
    const gymAddress = encodeURIComponent("Apex Fitness Gym Nagpur");
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${gymAddress}`;
    
    window.open(googleMapsUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="py-20 bg-black text-center relative">
      <div className="max-w-2xl mx-auto px-6">
        <p className="text-zinc-500 font-bold uppercase tracking-[0.3em] text-[10px] mb-4">Find the GYM</p>
        <div 
          className="relative inline-block p-[2px] overflow-hidden rounded-full group cursor-pointer" 
          onClick={handleMapClick}
        >
          <div className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#dc2626_0%,#000_50%,#dc2626_100%)]" />
          <div className="inline-flex h-full w-full items-center justify-center rounded-full bg-zinc-950 px-12 py-4 text-sm font-black uppercase tracking-widest text-white backdrop-blur-3xl group-hover:-translate-y-1 transition-transform duration-300">
            <span className="mr-2">📍</span> Location
          </div>
        </div>
      </div>
    </section>
  );
}

function Plans() {
  const plans = [
    { name: "Monthly", price: "1,499" },
    { name: "Quarterly", price: "3,599", popular: true },
    { name: "Annual", price: "9,999" },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % plans.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [plans.length]);

  return (
    <section id="plans" className="py-20 md:py-32 bg-black overflow-hidden border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <h2 className="text-4xl md:text-5xl font-black italic uppercase mb-12 md:mb-16 text-center">Memberships</h2>
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`p-10 rounded-[2.5rem] border-2 transition-all duration-500 hover:-translate-y-4 cursor-default text-center relative ${
                plan.popular ? "bg-zinc-900 shadow-2xl shadow-red-600/10" : "bg-zinc-950"
              }`}
            >
              {plan.popular && (
                <div className="absolute inset-0 rounded-[2.5rem] p-[2px] overflow-hidden">
                  <div className="absolute inset-[-1000%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#dc2626_0%,#000_50%,#dc2626_100%)]" />
                  <div className="absolute inset-[2px] bg-zinc-900 rounded-[2.4rem]" />
                </div>
              )}
              <div className="relative z-10">
                <h3 className="text-lg font-bold uppercase tracking-widest text-zinc-400">{plan.name}</h3>
                <div className="mt-6 mb-8">
                  <span className="text-6xl font-black">₹{plan.price}</span>
                </div>
                <ul className="space-y-3 text-zinc-500 text-xs font-black uppercase tracking-widest">
                  <li className="text-white">Personal Training</li>
                  <li>Equipment Access</li>
                  <li>Cardio Access</li>
                </ul>
              </div>
            </div>
          ))}
        </div>
        <div className="md:hidden relative h-[320px] w-full flex items-center justify-center">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`absolute w-full max-w-[280px] transition-all duration-700 ease-in-out flex flex-col items-center justify-center text-center p-8 bg-zinc-950 rounded-[2.5rem] border-2 ${
                i === currentIndex 
                  ? "opacity-100 translate-y-0 scale-100 z-10 border-zinc-400 shadow-2xl shadow-zinc-400/10" 
                  : i < currentIndex 
                    ? "opacity-0 -translate-y-full scale-75 z-0 border-zinc-800" 
                    : "opacity-0 translate-y-full scale-75 z-0 border-zinc-800"
              }`}
            >
              <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400">{plan.name}</h3>
              <div className="my-4">
                <span className="text-4xl font-black">₹{plan.price}</span>
              </div>
              <div className="space-y-1 text-[9px] font-black uppercase tracking-tighter text-zinc-500">
                <p className="text-white">Personal Training</p>
                <p>Equipment Access</p>
                <p>Cardio Access</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WomenLeaderboard() {
  const femaleRanks = [
    { name: "Prerna", lift: "140KG Deadlift" },
    { name: "Sneha", lift: "75KG Bench" },
    { name: "Sakshi", lift: "90KG Squat" },
  ];

  return (
    <section className="py-24 bg-black border-t border-zinc-900">
      <div className="max-w-xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-black italic uppercase mb-12">
          Apex <span className="text-red-600">Leaderboard</span> <span className="text-zinc-500 block text-lg">Women</span>
        </h2>
        <div className="space-y-4 text-left">
          {femaleRanks.map((entry, i) => (
            <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-zinc-950 border border-zinc-800 transition-all duration-300 group hover:-translate-y-1 hover:border-red-600">
              <div className="flex items-center gap-6">
                <span className="text-xl font-black italic text-zinc-700 group-hover:text-red-600 transition-colors">0{i+1}</span>
                <h4 className="font-black uppercase tracking-tighter text-white group-hover:text-red-600 transition-colors">{entry.name}</h4>
              </div>
              <span className="text-base font-black italic text-red-600">{entry.lift}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function OffersSection() {
  const offers = [
    { type: "Duo", price: "2,699", sub: "/ MONTH", desc: "Train with a partner" },
    { type: "Trio", price: "3,899", sub: "/ MONTH", desc: "The ultimate squad goal" },
    { type: "Couple", price: "5,499", sub: "/ MONTH", desc: "Performance together" },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % offers.length);
    }, 2000);
    return () => clearInterval(interval);
  }, [offers.length]);

  return (
    <section className="py-24 bg-black border-t border-zinc-900 overflow-hidden px-6">
      <div className="max-w-xl mx-auto text-center h-[350px] relative">
        <h2 className="text-3xl font-black italic uppercase mb-16">
          HOT <span className="text-red-600">OFFERS</span>
        </h2>
        {offers.map((offer, i) => (
          <div 
            key={i}
            className={`absolute inset-x-0 bottom-0 transition-all duration-1000 flex flex-col items-center justify-center ${
              i === activeIndex 
              ? "opacity-100 scale-100 translate-x-0" 
              : i < activeIndex 
                ? "opacity-0 scale-90 translate-x-full pointer-events-none" 
                : "opacity-0 scale-90 -translate-x-full pointer-events-none"
            }`}
          >
            <div className="w-48 h-48 md:w-56 md:h-56 rounded-full border-4 border-red-600 bg-zinc-900 shadow-[0_0_50px_rgba(220,38,38,0.2)] flex flex-col items-center justify-center mb-6">
              <span className="text-xs font-black uppercase tracking-widest text-red-600 mb-1">{offer.type}</span>
              <span className="text-4xl md:text-5xl font-black italic">₹{offer.price}</span>
              <span className="text-[10px] font-bold text-zinc-500 uppercase mt-1">{offer.sub}</span>
            </div>
            <p className="text-zinc-400 font-black uppercase tracking-widest text-xs">{offer.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const handleSubmit = (e) => {
    e.preventDefault();
    const msg = `Hi APEX Fitness! I'm ${name} (${phone}). I want to join the gym.`;
    window.open(`https://wa.me/919876543210?text=${encodeURIComponent(msg)}`);
  };
  return (
    <section id="contact" className="py-20 md:py-32 bg-zinc-950">
      <div className="max-w-4xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">
        <div>
          <h2 className="text-4xl md:text-5xl font-black italic leading-tight uppercase">Get Started</h2>
          <p className="mt-4 md:mt-6 text-zinc-400 uppercase tracking-widest text-xs md:text-sm font-bold">Rise Above the Rest</p>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-col items-center space-y-4">
          <input
            type="text"
            placeholder="NAME"
            required
            className="w-full p-4 md:p-5 bg-black rounded-2xl md:rounded-3xl border border-zinc-800 focus:border-red-600 outline-none transition-all font-bold uppercase text-xs"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="tel"
            placeholder="PHONE"
            required
            className="w-full p-4 md:p-5 bg-black rounded-2xl md:rounded-3xl border border-zinc-800 focus:border-red-600 outline-none transition-all font-bold uppercase text-xs"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <button className="bg-white text-black py-4 px-12 rounded-full font-black uppercase tracking-widest text-xs hover:-translate-y-1 transition-transform duration-300 shadow-xl">
            Join Apex
          </button>
        </form>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-black text-white pt-20 pb-10 border-t border-zinc-900">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <h2 className="text-3xl font-black tracking-tighter uppercase mb-4">
              APE<span className="text-red-600">X</span> <span className="text-red-600 font-normal lowercase text-xl ml-1">fitness</span>
            </h2>
            <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest max-w-sm leading-relaxed">
              The premier destination for elite performance. We provide the steel, you provide the will. Join the top 1%.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-red-600 mb-6">Timings</h4>
            <ul className="text-[10px] font-bold uppercase space-y-3 text-zinc-400">
              <li className="flex justify-between border-b border-zinc-900 pb-2">
                <span>Mon - Sat</span>
                <span className="text-white">05:00 - 23:00</span>
              </li>
              <li className="flex justify-between border-b border-zinc-900 pb-2">
                <span>Sunday</span>
                <span className="text-white">08:00 - 13:00</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-red-600 mb-6">Connect</h4>
            <div className="flex gap-4">
              <a 
                href="https://instagram.com/apex_fitnesss" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full border border-zinc-800 flex items-center justify-center hover:bg-white hover:text-black transition-all duration-300 group hover:-translate-y-1"
              >
                <svg className="w-5 h-5 fill-current text-white group-hover:text-black transition-colors" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 1.366.062 2.633.332 3.608 1.308.975.975 1.245 2.242 1.308 3.608.058 1.266.07 1.646.07 4.85s-.012 3.584-.07 4.85c-.063 1.366-.333 2.633-1.308 3.608-.975.975-2.242 1.245-3.608 1.308-1.266.058-1.646.07-4.85.07s-3.584-.012-4.85-.07c-1.366-.063-2.633-.333-3.608-1.308-.975-.975-1.245-2.242-1.308-3.608-.058-1.266-.07-1.646-.07-4.85s.012-3.584.07-4.85c.062-1.366.332-2.633 1.308-3.608.975-.975 2.242-1.245 3.608-1.308 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948s.014 3.667.072 4.947c.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072s3.667-.014 4.947-.072c4.358-.2 6.78-2.618 6.98-6.98.058-1.281.072-1.689.072-4.948s-.014-3.667-.072-4.947c-.2-4.358-2.618-6.78-6.98-6.98-1.28-.058-1.689-.072-4.948-.072zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.791-4-4s1.791-4 4-4 4 1.791 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function WhatsApp() {
  return (
    <a
      href="https://wa.me/919876543210"
      target="_blank"
      className="fixed bottom-6 right-6 md:bottom-10 md:right-10 bg-green-600 w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-2xl hover:-translate-y-1 transition-transform duration-300 z-50 shadow-green-600/20"
    >
      <span className="text-xl md:text-2xl">💬</span>
    </a>
  );
}