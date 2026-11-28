"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import styles from "./InboxEffects.module.css";

export function Skeleton({ className = "" }) {
  return <span className={`${styles.skeleton} ${className}`} aria-hidden="true" />;
}

export function ConversationListSkeleton() {
  return Array.from({ length: 6 }, (_, index) => (
    <li className={styles.skeletonRow} key={index} aria-hidden="true">
      <Skeleton className={styles.skeletonAvatar} />
      <span className={styles.skeletonDetails}>
        <Skeleton className={styles.skeletonLine} />
        <Skeleton className={`${styles.skeletonLine} ${styles.skeletonShort}`} />
        <Skeleton className={`${styles.skeletonLine} ${styles.skeletonTiny}`} />
      </span>
      <Skeleton className={`${styles.skeletonLine} ${styles.skeletonTime}`} />
    </li>
  ));
}

export function MessageSkeleton() {
  return (
    <div className={styles.skeletonMessages} role="status" aria-label="Loading messages">
      <Skeleton className={`${styles.skeletonBubble} ${styles.skeletonBubbleLeft}`} />
      <Skeleton className={`${styles.skeletonBubble} ${styles.skeletonBubbleRight}`} />
      <Skeleton className={`${styles.skeletonBubble} ${styles.skeletonBubbleLeft}`} />
      <Skeleton className={`${styles.skeletonBubble} ${styles.skeletonBubbleRight}`} />
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className={styles.typingIndicator} role="status" aria-label="Customer is typing">
      <span />
      <span />
      <span />
    </div>
  );
}

export function Toast({ message }) {
  const shouldReduceMotion = useReducedMotion() !== false;

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          className={styles.toast}
          role="status"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
