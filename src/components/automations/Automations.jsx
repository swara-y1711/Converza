"use client";

import { useState } from "react";
import { createAutomationsStore, useStoredState } from "@/lib/storage";
import AutomationDetailsModal from "./AutomationDetailsModal";
import styles from "./Automations.module.css";

const initialAutomations = [
  {
    id: "welcome-message",
    name: "Welcome Message",
    description: "Make a thoughtful first impression with every new lead.",
    icon: "HI",
    trigger: "When a new lead is created",
    action: "Send a personalized welcome message",
    sampleMessage:
      "Hi {{first_name}}, thanks for reaching out! We’re glad you’re here. How can we help?",
    messagesSent: 248,
    active: true,
  },
  {
    id: "lead-follow-up",
    name: "Lead Follow-up",
    description: "Keep interested prospects moving with a timely check-in.",
    icon: "24h",
    trigger: "When a lead is marked Interested",
    action: "Send a follow-up message after 24 hours",
    sampleMessage:
      "Hi {{first_name}}, just checking in to see if you had any questions about what we discussed.",
    messagesSent: 126,
    active: true,
  },
  {
    id: "appointment-reminder",
    name: "Appointment Reminder",
    description: "Help customers stay on track for their upcoming appointment.",
    icon: "REM",
    trigger: "Before a scheduled appointment",
    action: "Send an appointment reminder",
    sampleMessage:
      "Hi {{first_name}}, a quick reminder about your appointment on {{appointment_date}} at {{appointment_time}}.",
    messagesSent: 84,
    active: false,
  },
  {
    id: "inactive-lead-reengagement",
    name: "Inactive Lead Re-engagement",
    description: "Reconnect with leads when a conversation goes quiet.",
    icon: "7D",
    trigger: "When a lead has been inactive for 7 days",
    action: "Send a re-engagement message",
    sampleMessage:
      "Hi {{first_name}}, it’s been a little while. Is there anything we can help you with?",
    messagesSent: 63,
    active: true,
  },
];

const automationsStore = createAutomationsStore(initialAutomations);

export default function Automations({ onOpenMenu }) {
  const [automations, setAutomations] = useStoredState(automationsStore);
  const [selectedAutomationId, setSelectedAutomationId] = useState(null);
  const selectedAutomation = automations.find(
    (automation) => automation.id === selectedAutomationId,
  );
  const summary = [
    { label: "Total Automations", value: automations.length },
    {
      label: "Active Automations",
      value: automations.filter((automation) => automation.active).length,
    },
    {
      label: "Total Messages Sent",
      value: automations.reduce(
        (total, automation) => total + automation.messagesSent,
        0,
      ),
    },
  ];

  function toggleAutomation(automationId) {
    setAutomations((currentAutomations) =>
      currentAutomations.map((automation) =>
        automation.id === automationId
          ? { ...automation, active: !automation.active }
          : automation,
      ),
    );
  }

  return (
    <section className={styles.page} aria-labelledby="automations-heading">
      <header className={styles.pageHeader}>
        <div className={styles.headerLeft}>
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
          <div>
            <p className={styles.eyebrow}>WORKFLOW OVERVIEW</p>
            <h1 className={styles.heading} id="automations-heading">
              Automations
            </h1>
            <p className={styles.subtitle}>
              Build smarter customer journeys with automated workflows.
            </p>
          </div>
        </div>
      </header>

      <section className={styles.summary} aria-label="Automation summary">
        {summary.map((item, index) => (
          <article className={styles.summaryCard} key={item.label}>
            <span className={styles.summaryIndex}>0{index + 1}</span>
            <p className={styles.summaryLabel}>{item.label}</p>
            <p className={styles.summaryValue}>
              {item.value.toLocaleString("en-IN")}
            </p>
          </article>
        ))}
      </section>

      <div className={styles.sectionHeader}>
        <div>
          <h2 className={styles.sectionTitle}>Your workflows</h2>
          <p className={styles.sectionSubtitle}>
            A quick view of the journeys supporting your customer conversations.
          </p>
        </div>
        <span className={styles.workflowCount}>
          {automations.length} workflows
        </span>
      </div>

      <div className={styles.automationGrid}>
        {automations.map((automation) => (
          <article className={styles.automationCard} key={automation.id}>
            <div className={styles.cardTop}>
              <span className={styles.automationIcon} aria-hidden="true">
                {automation.icon}
              </span>
              <span
                className={`${styles.state} ${
                  automation.active ? styles.active : styles.paused
                }`}
              >
                <span className={styles.stateDot} aria-hidden="true" />
                {automation.active ? "Active" : "Paused"}
              </span>
            </div>

            <div className={styles.cardHeading}>
              <h3 className={styles.automationName}>{automation.name}</h3>
              <p className={styles.description}>{automation.description}</p>
            </div>

            <div className={styles.workflowDetails}>
              <div className={styles.workflowStep}>
                <span className={styles.stepLabel}>
                  <span className={styles.stepMarker} aria-hidden="true" />
                  Trigger
                </span>
                <p>{automation.trigger}</p>
              </div>
              <div className={styles.workflowStep}>
                <span className={styles.stepLabel}>
                  <span
                    className={`${styles.stepMarker} ${styles.actionMarker}`}
                    aria-hidden="true"
                  />
                  Action
                </span>
                <p>{automation.action}</p>
              </div>
            </div>

            <footer className={styles.cardFooter}>
              <div className={styles.messageMetric}>
                <span className={styles.metricValue}>
                  {automation.messagesSent.toLocaleString("en-IN")}
                </span>
                <span className={styles.metricLabel}>messages sent</span>
              </div>

              <div className={styles.cardActions}>
                <button
                  className={`${styles.toggle} ${
                    automation.active ? styles.toggleOn : styles.toggleOff
                  }`}
                  type="button"
                  role="switch"
                  aria-checked={automation.active}
                  aria-label={`${
                    automation.active ? "Pause" : "Activate"
                  } ${automation.name}`}
                  onClick={() => toggleAutomation(automation.id)}
                >
                  <span
                    className={`${styles.toggleThumb} ${
                      automation.active ? styles.toggleThumbOn : ""
                    }`}
                  />
                </button>
                <button
                  className={styles.detailsButton}
                  type="button"
                  onClick={() => setSelectedAutomationId(automation.id)}
                  aria-label={`View details for ${automation.name}`}
                >
                  Details
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </footer>
          </article>
        ))}
      </div>
      {selectedAutomationId && (
        <AutomationDetailsModal
          automation={selectedAutomation}
          onClose={() => setSelectedAutomationId(null)}
        />
      )}
    </section>
  );
}
