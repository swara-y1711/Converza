import styles from "./CustomerDetails.module.css";
import {
  getLeadStatus,
  getLeadStatusClassName,
  LEAD_STATUSES,
} from "./leadStatuses";
import StatusBadge from "./StatusBadge";

export default function CustomerDetails({ conversation, onStatusChange, onBack }) {
  if (!conversation) {
    return (
      <aside className={styles.panel} aria-label="Customer details">
        <p className={styles.emptyState}>Select a conversation to view details.</p>
      </aside>
    );
  }

  const initials = conversation.name
    .split(" ")
    .map((part) => part[0])
    .join("");
  const optionalDetails = [
    { label: "Company", value: conversation.company },
    { label: "Email", value: conversation.email },
    { label: "Lead source", value: conversation.leadSource },
    { label: "Estimated deal value", value: conversation.estimatedDealValue },
  ].filter(
    (detail) =>
      detail.value !== undefined &&
      detail.value !== null &&
      detail.value !== "",
  );
  const status = getLeadStatus(conversation.status);

  return (
    <aside className={styles.panel} aria-label="Customer details">
      <div className={styles.panelHeader}>
        {onBack && (
          <button
            type="button"
            className={styles.backButton}
            onClick={onBack}
            aria-label="Back to chat"
          >
            &#8592;
          </button>
        )}
        <h2 className={styles.panelHeading}>Customer details</h2>
        {onBack && (
          <button
            type="button"
            className={styles.closeButton}
            onClick={onBack}
            aria-label="Close customer details"
          >
            &times;
          </button>
        )}
      </div>

      <section className={styles.profile}>
        <span className={styles.avatar} aria-hidden="true">
          {initials}
        </span>
        <h3 className={styles.name}>{conversation.name}</h3>
        <p className={styles.phone}>{conversation.phone}</p>
      </section>

      <section className={styles.section} aria-labelledby="lead-status-heading">
        <h3 className={styles.sectionHeading} id="lead-status-heading">
          Lead status
        </h3>
        <StatusBadge
          status={status}
          className={`${styles.statusBadge} ${getLeadStatusClassName(status, styles)}`}
        />
        <label className={styles.statusLabel} htmlFor="customer-lead-status">
          Update status
        </label>
        <select
          className={styles.statusSelect}
          id="customer-lead-status"
          value={status}
          onChange={(event) =>
            onStatusChange(conversation.id, event.target.value)
          }
        >
          {LEAD_STATUSES.map((leadStatus) => (
            <option key={leadStatus} value={leadStatus}>
              {leadStatus}
            </option>
          ))}
        </select>
      </section>

      {optionalDetails.length > 0 && (
        <section className={styles.section} aria-labelledby="lead-info-heading">
          <h3 className={styles.sectionHeading} id="lead-info-heading">
            Lead information
          </h3>
          <dl className={styles.detailsList}>
            {optionalDetails.map((detail) => (
              <div className={styles.detail} key={detail.label}>
                <dt>{detail.label}</dt>
                <dd>{detail.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </aside>
  );
}
