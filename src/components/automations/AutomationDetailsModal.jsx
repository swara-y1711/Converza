"use client";

import { useEffect, useRef } from "react";
import styles from "./AutomationDetailsModal.module.css";

export default function AutomationDetailsModal({ automation, onClose }) {
  const modalRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const focusableElements = modalRef.current?.querySelectorAll(
        'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusableElements?.length) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [onClose]);

  if (!automation) {
    return (
      <div className={styles.overlay} onMouseDown={onClose}>
        <section
          className={styles.modal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="automation-details-heading"
          onMouseDown={(event) => event.stopPropagation()}
        >
          <header className={styles.header}>
            <h2 className={styles.heading} id="automation-details-heading">
              Automation details
            </h2>
            <button
              className={styles.closeButton}
              type="button"
              onClick={onClose}
              aria-label="Close automation details"
            >
              <span aria-hidden="true">&times;</span>
            </button>
          </header>
          <p className={styles.emptyState}>
            This automation is no longer available.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        ref={modalRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="automation-details-heading"
        aria-describedby="automation-details-description"
      >
        <header className={styles.header}>
          <div className={styles.titleGroup}>
            <span className={styles.eyebrow}>WORKFLOW DETAILS</span>
            <h2 className={styles.heading} id="automation-details-heading">
              {automation.name}
            </h2>
            <p
              className={styles.description}
              id="automation-details-description"
            >
              {automation.description}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            className={styles.closeButton}
            type="button"
            onClick={onClose}
            aria-label="Close automation details"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </header>

        <div className={styles.content}>
          <div className={styles.statusRow}>
            <span className={styles.fieldLabel}>Current status</span>
            <span
              className={`${styles.status} ${
                automation.active ? styles.active : styles.paused
              }`}
            >
              <span className={styles.statusDot} aria-hidden="true" />
              {automation.active ? "Active" : "Paused"}
            </span>
          </div>

          <div className={styles.workflow}>
            <section className={styles.detailSection}>
              <span className={styles.sectionIndex}>01</span>
              <div>
                <h3 className={styles.sectionHeading}>Trigger</h3>
                <p className={styles.sectionText}>{automation.trigger}</p>
              </div>
            </section>
            <section className={styles.detailSection}>
              <span className={styles.sectionIndex}>02</span>
              <div>
                <h3 className={styles.sectionHeading}>Action</h3>
                <p className={styles.sectionText}>{automation.action}</p>
              </div>
            </section>
          </div>

          <section className={styles.messageSection}>
            <div className={styles.messageHeading}>
              <div>
                <span className={styles.fieldLabel}>MESSAGE PREVIEW</span>
                <h3 className={styles.sectionHeading}>Example message</h3>
              </div>
              <span className={styles.sentCount}>
                {automation.messagesSent.toLocaleString("en-IN")} sent
              </span>
            </div>
            <p className={styles.messagePreview}>{automation.sampleMessage}</p>
            <p className={styles.personalizationNote}>
              Personalization fields are filled with each customer’s details.
            </p>
          </section>
        </div>
      </section>
    </div>
  );
}
