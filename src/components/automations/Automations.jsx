import styles from "./Automations.module.css";

const automations = [
  {
    id: "welcome-message",
    name: "Welcome Message",
    description: "Make a thoughtful first impression with every new lead.",
    icon: "HI",
    trigger: "When a new lead is created",
    action: "Send a personalized welcome message",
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
    messagesSent: 63,
    active: true,
  },
];

export default function Automations() {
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

  return (
    <section className={styles.page} aria-labelledby="automations-heading">
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.eyebrow}>WORKFLOW OVERVIEW</p>
          <h1 className={styles.heading} id="automations-heading">
            Automations
          </h1>
          <p className={styles.subtitle}>
            Build smarter customer journeys with automated workflows.
          </p>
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
                <span
                  className={styles.toggle}
                  role="img"
                  aria-label={
                    automation.active
                      ? "Automation toggle on"
                      : "Automation toggle off"
                  }
                >
                  <span
                    className={`${styles.toggleThumb} ${
                      automation.active ? styles.toggleOn : ""
                    }`}
                  />
                </span>
                <button className={styles.detailsButton} type="button">
                  Details
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
