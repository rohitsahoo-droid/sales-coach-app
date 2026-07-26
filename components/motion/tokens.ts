export const motionSpring = {
  type: "spring" as const,
  stiffness: 400,
  damping: 30,
  mass: 0.8,
};

export const motionSpringSnap = {
  type: "spring" as const,
  stiffness: 600,
  damping: 35,
  mass: 0.6,
};

export const motionSpringGentle = {
  type: "spring" as const,
  stiffness: 200,
  damping: 25,
  mass: 0.9,
};

export const motionEase = {
  type: "tween" as const,
  duration: 0.35,
  ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number],
};

export const motionEaseOut = {
  type: "tween" as const,
  duration: 0.5,
  ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
};

export const fadeUpVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export const fadeInVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const scaleTap = {
  whileTap: { scale: 0.98 },
  transition: motionSpring,
};
