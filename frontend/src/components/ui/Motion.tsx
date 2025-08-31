import React from 'react';
import { motion, HTMLMotionProps, Transition, Easing } from 'framer-motion';

// Predefined animation variants
export const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const fadeInDown = {
  initial: { opacity: 0, y: -20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 20 },
};

export const fadeInLeft = {
  initial: { opacity: 0, x: -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: 20 },
};

export const fadeInRight = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
};

export const slideIn = {
  initial: { opacity: 0, y: 100 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 100 },
};

export const staggerContainer = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

// Transition presets
export const springTransition: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 20,
};

export const easeTransition: Transition = {
  duration: 0.3,
  ease: [0.25, 0.46, 0.45, 0.94] as Easing,
};

export const smoothTransition: Transition = {
  duration: 0.6,
  ease: [0.04, 0.62, 0.23, 0.98] as Easing,
};

// Motion wrapper components
interface MotionProps extends HTMLMotionProps<'div'> {
  variant?: 'fadeInUp' | 'fadeInDown' | 'fadeInLeft' | 'fadeInRight' | 'scaleIn' | 'slideIn';
  delay?: number;
  duration?: number;
  children: React.ReactNode;
}

const motionVariants = {
  fadeInUp,
  fadeInDown,
  fadeInLeft,
  fadeInRight,
  scaleIn,
  slideIn,
};

export const Motion: React.FC<MotionProps> = ({
  children,
  variant = 'fadeInUp',
  delay = 0,
  duration = 0.6,
  ...props
}) => {
  const transition: Transition = {
    ...smoothTransition,
    duration,
    delay,
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={motionVariants[variant]}
      transition={transition}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Stagger container for animating lists
interface StaggerProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  staggerDelay?: number;
  childrenDelay?: number;
}

export const StaggerContainer: React.FC<StaggerProps> = ({
  children,
  staggerDelay = 0.1,
  childrenDelay = 0.1,
  ...props
}) => {
  const variants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: staggerDelay,
        delayChildren: childrenDelay,
      },
    },
  };

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={variants}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Individual stagger item
export const StaggerItem: React.FC<HTMLMotionProps<'div'>> = ({
  children,
  ...props
}) => {
  return (
    <motion.div
      variants={staggerItem}
      transition={smoothTransition}
      {...props}
    >
      {children}
    </motion.div>
  );
};

// Page transition wrapper
interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={smoothTransition}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Hover scale effect
export const HoverScale: React.FC<HTMLMotionProps<'div'> & { scale?: number }> = ({
  children,
  scale = 1.05,
  ...props
}) => {
  return (
    <motion.div
      whileHover={{ scale }}
      whileTap={{ scale: scale * 0.95 }}
      transition={springTransition}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Motion; 