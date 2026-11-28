"use client";

import {
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";
import { useEffect, useRef } from "react";

export default function StatusBadge({ status, className }) {
  const shouldReduceMotion = useReducedMotion() !== false;
  const controls = useAnimationControls();
  const previousStatus = useRef(status);

  useEffect(() => {
    if (previousStatus.current === status) {
      return;
    }

    previousStatus.current = status;
    if (shouldReduceMotion) {
      controls.set({ scale: 1 });
      return;
    }

    controls.start({
      scale: [0.9, 1.08, 1],
      transition: { duration: 0.24, ease: "easeOut" },
    });
  }, [controls, shouldReduceMotion, status]);

  return (
    <motion.span
      className={className}
      initial={false}
      animate={controls}
    >
      {status}
    </motion.span>
  );
}
