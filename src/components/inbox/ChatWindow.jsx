"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import StatusBadge from "./StatusBadge";
import { MessageSkeleton, TypingIndicator } from "./InboxEffects";
import { getLeadStatus, getLeadStatusClassName } from "./leadStatuses";
import styles from "./ChatWindow.module.css";

export default function ChatWindow({
  conversation,
  onSendMessage,
  isTyping = false,
  isLoading = false,
  onBack,
  onOpenDetails,
}) {
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef(null);
  const shouldReduceMotion = useReducedMotion() !== false;
  const initials = conversation?.name
    .split(" ")
    .map((part) => part[0])
    .join("");
  const conversationId = conversation?.id;
  const messages = conversation?.messages;

  useEffect(() => {
    if (!conversationId) {
      return;
    }

    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationId, isTyping, messages]);

  function sendMessage() {
    const trimmedMessage = messageText.trim();

    if (!conversation || !trimmedMessage) {
      return;
    }

    onSendMessage(conversation.id, trimmedMessage);
    setMessageText("");
  }

  function handleComposerKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  }

  if (!conversation) {
    return (
      <section className={styles.window} aria-label="Chat window">
        <p className={styles.emptyState}>
          Select a conversation to view messages.
        </p>
      </section>
    );
  }

  const status = getLeadStatus(conversation.status);

  return (
    <section className={styles.window} aria-label={`Chat with ${conversation.name}`}>
      <header className={styles.header}>
        {onBack && (
          <button
            type="button"
            className={styles.backButton}
            onClick={onBack}
            aria-label="Back to conversation list"
          >
            &#8592;
          </button>
        )}
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <div className={styles.contact}>
          <h2 className={styles.name}>{conversation.name}</h2>
          <span className={styles.phone}>{conversation.phone}</span>
        </div>
        <span className={styles.channel}>WhatsApp</span>
        <StatusBadge
          status={status}
          className={`${styles.status} ${getLeadStatusClassName(status, styles)}`}
        />
        {onOpenDetails && (
          <button
            type="button"
            className={styles.infoButton}
            onClick={onOpenDetails}
            aria-label="View customer details"
          >
            i
          </button>
        )}
      </header>

      <div className={styles.messages} aria-live="polite">
        {isLoading ? (
          <MessageSkeleton />
        ) : (
          <>
            <div className={styles.dateSeparator}>Today</div>
            {conversation.messages.map((message) => {
              const isOutgoing = message.sender === "business";

              return (
                <motion.div
                  key={message.id}
                  className={`${styles.messageRow} ${
                    isOutgoing ? styles.outgoingRow : styles.incomingRow
                  }`}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 12, scale: 0.97 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={
                    shouldReduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 400, damping: 30 }
                  }
                >
                  <div
                    className={`${styles.bubble} ${
                      isOutgoing ? styles.outgoing : styles.incoming
                    }`}
                  >
                    <p className={styles.messageText}>{message.text}</p>
                    <time className={styles.messageTime}>{message.time}</time>
                  </div>
                </motion.div>
              );
            })}
            {isTyping && (
              <div className={`${styles.messageRow} ${styles.incomingRow}`}>
                <div className={`${styles.bubble} ${styles.incoming}`}>
                  <TypingIndicator />
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form
        className={styles.composer}
        onSubmit={(event) => {
          event.preventDefault();
          sendMessage();
        }}
      >
        <textarea
          className={styles.input}
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          onKeyDown={handleComposerKeyDown}
          placeholder="Type a message..."
          aria-label="Type a message"
          rows={1}
        />
        <button className={styles.sendButton} type="submit">
          Send
        </button>
      </form>
    </section>
  );
}
