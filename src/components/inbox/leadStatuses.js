export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Interested",
  "Converted",
];

export function getLeadStatus(status) {
  return LEAD_STATUSES.includes(status) ? status : "New";
}

export function getLeadStatusClassName(status, styles) {
  const classNames = {
    New: styles.statusNew,
    Contacted: styles.statusContacted,
    Interested: styles.statusInterested,
    Converted: styles.statusConverted,
  };

  return classNames[getLeadStatus(status)];
}
