import { useRef } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";

// 3D Tilt Card wrapper — adds perspective tilt on hover
export function TiltCard({ children, className="", intensity=12 }) {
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
