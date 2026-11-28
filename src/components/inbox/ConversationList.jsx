"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import initialConversations from "./conversations";
import StatusBadge from "./StatusBadge";
import { ConversationListSkeleton } from "./InboxEffects";
import { getLeadStatus, getLeadStatusClassName } from "./leadStatuses";
import styles from "./ConversationList.module.css";

export default function ConversationList({
  conversations = initialConversations,
  selectedId,
  onSelectConversation,
  onOpenMenu,
  isLoading = false,
}) {
  const [search, setSearch] = useState("");
  const shouldReduceMotion = useReducedMotion() !== false;
  const unreadTotal = conversations.reduce(
    (total, conversation) => total + conversation.unreadCount,
    0,
  );

  const filteredConversations = conversations.filter((conversation) => {
    const query = search.trim().toLowerCase();

    return (
      conversation.name.toLowerCase().includes(query) ||
      conversation.phone.toLowerCase().includes(query)
    );
  });

  return (
    <aside className={styles.panel} aria-label="Conversation list">
      <header className={styles.header}>
        <div className={styles.topBar}>
          {onOpenMenu && (
            <button
              type="button"
              className={styles.menuButton}
              onClick={onOpenMenu}
              aria-label="Open navigation menu"
            >
              &#9776;
            </button>
          )}
          <div className={styles.headingRow}>
            <h2 className={styles.heading}>All Conversations</h2>
            <span className={styles.unreadTotal} aria-label={`${unreadTotal} unread messages`}>
              {unreadTotal}
            </span>
          </div>
        </div>

        <label className={styles.searchBox}>
          <span className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or phone..."
            aria-label="Search conversations by name or phone number"
          />
        </label>
      </header>

      <ul className={styles.conversationList}>
        {isLoading ? (
          <ConversationListSkeleton />
        ) : (
          filteredConversations.map((conversation, index) => {
            const status = getLeadStatus(conversation.status);
            const initials = conversation.name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((part) => part[0])
              .join("")
              .toUpperCase();
            const isSelected = selectedId === conversation.id;

            return (
              <motion.li
                key={conversation.id}
                initial={shouldReduceMotion ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.22,
                  delay: shouldReduceMotion ? 0 : index * 0.05,
                }}
              >
                <motion.button
                  type="button"
                  className={`${styles.conversation} ${
                    isSelected ? styles.selected : ""
                  }`}
                  onClick={() => onSelectConversation(conversation.id)}
                  aria-pressed={isSelected}
                  whileHover={shouldReduceMotion ? undefined : { x: 4 }}
                >
                  {isSelected && (
                    <motion.span
                      className={styles.activeBar}
                      layoutId="activeBar"
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 400, damping: 32 }
                      }
                      aria-hidden="true"
                    />
                  )}
                  <span className={styles.avatar} aria-hidden="true">
                    {initials}
                  </span>

                  <span className={styles.details}>
                    <span className={styles.name}>{conversation.name}</span>
                    <span className={styles.phone}>{conversation.phone}</span>
                    <span className={styles.preview}>{conversation.preview}</span>
                    <StatusBadge
                      status={status}
                      className={`${styles.status} ${getLeadStatusClassName(
                        status,
                        styles,
                      )}`}
                    />
                  </span>

                  <span className={styles.meta}>
                    <span className={styles.time}>{conversation.time}</span>
                    {conversation.unreadCount > 0 && (
                      <span
                        className={styles.unreadCount}
                        aria-label={`${conversation.unreadCount} unread messages`}
                      >
                        {conversation.unreadCount}
                      </span>
                    )}
                  </span>
                </motion.button>
              </motion.li>
            );
          })
        )}
        {!isLoading && filteredConversations.length === 0 && (
          <li className={styles.emptyState}>No matching conversations.</li>
        )}
      </ul>
    </aside>
  );
}
