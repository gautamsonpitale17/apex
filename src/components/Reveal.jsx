import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { fadeUp } from "./animationVariants.js";

export function Reveal({ children, variant=fadeUp, delay=0, className="" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once:true, margin:"-80px" });
  return (
    <motion.div ref={ref} variants={variant} initial="hidden"
      animate={inView?"visible":"hidden"} transition={{delay}} className={className}>
      {children}
    </motion.div>
  );
}
