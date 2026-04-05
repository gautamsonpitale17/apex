import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, staggerItem } from "./animationVariants.js";
import { useCart } from "../context/CartContext.jsx";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { totalCount, openCart } = useCart();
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
      <a
        href="#main-content"
        className="absolute left-[-9999px] top-auto z-[100] overflow-hidden w-px h-px p-0 focus:left-4 focus:top-4 focus:w-auto focus:h-auto focus:p-3 focus:m-0 focus:overflow-visible focus:rounded-full focus:bg-red-600 focus:text-white focus:text-xs focus:font-black focus:uppercase focus:tracking-widest focus:outline-none focus:ring-2 focus:ring-white/30"
      >
        Skip to main content
      </a>
      <motion.nav initial={{y:-80,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:0.6,ease:[0.22,1,0.36,1]}}
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled?"bg-black/95 backdrop-blur-md py-3":"bg-transparent py-6"}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-8">
          <a href="#" className="flex items-end gap-1">
            <span className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none" style={{fontFamily:"'Oswald', sans-serif"}}>APE<span className="text-red-600">X</span></span>
            <span className="text-red-500 text-base font-light lowercase mb-[2px]">fitness</span>
          </a>
          <ul className="hidden md:flex items-center gap-8">
            {navLinks.map(l => (
              <li key={l.href}>
                <a href={l.href} className="text-xs font-bold uppercase tracking-[0.15em] text-zinc-400 hover:text-white transition-colors">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3 md:gap-4">
            <motion.button
              type="button"
              onClick={openCart}
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="relative w-10 h-10 md:w-11 md:h-11 rounded-full border border-zinc-700 hover:border-red-600/60 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              aria-label={`Shopping cart${totalCount ? `, ${totalCount} items` : ""}`}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17M17 13v6a2 2 0 01-2 2H9a2 2 0 01-2-2v-2" />
              </svg>
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-0.5 bg-red-600 rounded-full text-[9px] font-black flex items-center justify-center text-white leading-none">
                  {totalCount > 99 ? "99+" : totalCount}
                </span>
              )}
            </motion.button>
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
            className="fixed inset-x-0 top-0 z-40 bg-black/98 backdrop-blur-xl pt-24 pb-10 px-8">
            <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col gap-2">
              {navLinks.map(l => (
                <motion.li key={l.href} variants={staggerItem}>
                  <a href={l.href} onClick={()=>setMenuOpen(false)}
                    className="flex items-center justify-between py-4 text-2xl font-black uppercase tracking-tighter text-white hover:text-red-600 transition-colors"
                    style={{fontFamily:"'Oswald', sans-serif"}}>
                    {l.label}<span className="text-red-600 text-lg">→</span>
                  </a>
                </motion.li>
              ))}
              <motion.li variants={staggerItem} className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    openCart();
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between py-4 text-2xl font-black uppercase tracking-tighter text-white hover:text-red-600 transition-colors"
                  style={{ fontFamily: "'Oswald', sans-serif" }}
                >
                  Cart{totalCount > 0 ? ` (${totalCount})` : ""}<span className="text-red-600 text-lg">→</span>
                </button>
              </motion.li>
              <motion.li variants={staggerItem} className="pt-4">
                <a href="#contact" onClick={()=>setMenuOpen(false)} className="block w-full text-center bg-red-600 py-4 rounded-2xl font-black uppercase text-sm tracking-widest">Join Now</a>
              </motion.li>
            </motion.ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
