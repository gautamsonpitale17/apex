export const fadeUp    = { hidden:{opacity:0,y:50},  visible:{opacity:1,y:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
export const fadeIn    = { hidden:{opacity:0},        visible:{opacity:1,     transition:{duration:0.8}} };
export const slideLeft = { hidden:{opacity:0,x:-70}, visible:{opacity:1,x:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
export const slideRight= { hidden:{opacity:0,x:70},  visible:{opacity:1,x:0, transition:{duration:0.75,ease:[0.22,1,0.36,1]}} };
export const scaleIn   = { hidden:{opacity:0,scale:0.85}, visible:{opacity:1,scale:1, transition:{duration:0.6,ease:[0.22,1,0.36,1]}} };
export const staggerContainer = { hidden:{}, visible:{transition:{staggerChildren:0.1}} };
export const staggerItem      = { hidden:{opacity:0,y:30}, visible:{opacity:1,y:0,transition:{duration:0.6,ease:[0.22,1,0.36,1]}} };
