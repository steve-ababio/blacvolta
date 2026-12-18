"use client";

import React, { ReactNode, useRef } from "react";
import {
  motion,
  MotionConfig,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "framer-motion";

export const POWER_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export type RevealVariant =
  | "rise"
  | "cinematic"
  | "slideLeft"
  | "slideRight"
  | "zoom"
  | "clipUp"
  | "fadeOnly";

const REVEAL_VARIANTS: Record<RevealVariant, Variants> = {
  rise: {
    hidden: { opacity: 0, y: 48, scale: 0.97 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
  cinematic: {
    hidden: { opacity: 0, y: 64, scale: 0.93 },
    visible: { opacity: 1, y: 0, scale: 1 },
  },
  slideLeft: {
    hidden: { opacity: 0, x: -64, scale: 0.97 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  slideRight: {
    hidden: { opacity: 0, x: 64, scale: 0.97 },
    visible: { opacity: 1, x: 0, scale: 1 },
  },
  zoom: {
    hidden: { opacity: 0, scale: 0.88, y: 24 },
    visible: { opacity: 1, scale: 1, y: 0 },
  },
  clipUp: {
    hidden: {
      opacity: 0,
      y: 36,
      clipPath: "inset(18% 0% 0% 0%)",
    },
    visible: {
      opacity: 1,
      y: 0,
      clipPath: "inset(0% 0% 0% 0%)",
    },
  },
  fadeOnly: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  },
};

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
    </MotionConfig>
  );
}

interface ScrollRevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  className?: string;
  amount?: "some" | "all" | number;
  id?: string;
}

export function ScrollReveal({
  children,
  variant = "rise",
  delay = 0,
  duration = 0.78,
  className = "",
  amount = "some",
  id,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div id={id} className={className}>{children}</div>;
  }

  return (
    <motion.div
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={REVEAL_VARIANTS[variant]}
      transition={{ duration, delay, ease: POWER_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealSection({
  children,
  variant = "rise",
  delay = 0,
  duration = 0.78,
  className = "",
  amount = "some",
  id,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <section id={id} className={className}>{children}</section>;
  }

  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={REVEAL_VARIANTS[variant]}
      transition={{ duration, delay, ease: POWER_EASE }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
  amount?: "some" | "all" | number;
}

export function StaggerGroup({
  children,
  className = "",
  staggerDelay = 0.09,
  delayChildren = 0.06,
  amount = "some",
}: StaggerGroupProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  variant?: RevealVariant;
  duration?: number;
}

export function StaggerItem({
  children,
  className = "",
  variant = "rise",
  duration = 0.68,
}: StaggerItemProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={REVEAL_VARIANTS[variant]}
      transition={{ duration, ease: POWER_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface HeroEntranceProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
}

export function HeroEntrance({
  children,
  className = "",
  staggerDelay = 0.11,
  delayChildren = 0.08,
}: HeroEntranceProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeroItem({
  children,
  className = "",
  variant = "cinematic",
  duration = 0.85,
}: StaggerItemProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={REVEAL_VARIANTS[variant]}
      transition={{ duration, ease: POWER_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollParallaxProps {
  children: ReactNode;
  className?: string;
  offset?: number;
  scaleRange?: [number, number];
}

export function ScrollParallax({
  children,
  className = "",
  offset = 45,
  scaleRange = [1.04, 1],
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleRange);

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={{ y, scale }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
