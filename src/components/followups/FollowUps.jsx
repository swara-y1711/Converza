"use client";

import { useState } from "react";
import styles from "./FollowUps.module.css";

function AddFollowUpModal({ leads, onClose, onSave }) {
  const [leadId, setLeadId] = useState(leads[0]?.id || "");
  const [task, setTask] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [taskError, setTaskError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (!task.trim()) {
      setTaskError("Enter a task description.");
      return;
    }

    onSave({ leadId, task, dueDate });
    onClose();
  }

  return (
    <div
      className={styles.modalOverlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-follow-up-heading"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onClose();
          }
        }}
      >
        <header className={styles.modalHeader}>
          <h2 className={styles.modalHeading} id="add-follow-up-heading">
            Add Follow-up
          </h2>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close add follow-up form"
          >
            &times;
          </button>
        </header>

        <form className={styles.modalForm} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span>Lead</span>
            <select
              value={leadId}
              onChange={(event) => setLeadId(event.target.value)}
              required
              autoFocus
            >
              {leads.map((lead) => (
                <option key={lead.id} value={lead.id}>
                  {lead.name}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.field}>
            <span>Task description</span>
            <textarea
              value={task}
              onChange={(event) => {
                setTask(event.target.value);
                setTaskError("");
              }}
              rows={3}
              required
            />
            {taskError && (
              <span className={styles.fieldError} role="alert">
                {taskError}
              </span>
            )}
          </label>

          <label className={styles.field}>
            <span>Due date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              required
            />
          </label>

          <button
            className={styles.saveButton}
            type="submit"
            disabled={leads.length === 0}
          >
            Save
          </button>
        </form>
      </section>
    </div>
  );
}

export default function FollowUps({
  conversations,
  followUps,
  onAddFollowUp,
  onCompleteFollowUp,
  onOpenMenu,
}) {
  const [filter, setFilter] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const leadsById = new Map(
    conversations.map((conversation) => [conversation.id, conversation]),
  );
  const visibleFollowUps =
    filter === "All"
      ? followUps
      : followUps.filter((followUp) => followUp.status === filter);

  return (
    <section className={styles.page} aria-labelledby="follow-ups-heading">
      <header className={styles.header}>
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
            <h1 className={styles.heading} id="follow-ups-heading">
              Follow-ups
            </h1>
          </div>
        </div>
        <button
          className={styles.addButton}
          type="button"
          onClick={() => setIsModalOpen(true)}
        >
          Add Follow-up
        </button>
      </header>

      <div className={styles.filters} role="group" aria-label="Filter follow-ups">
        {["All", "Pending", "Completed"].map((status) => (
          <button
            key={status}
            type="button"
            className={`${styles.filterButton} ${
              filter === status ? styles.activeFilter : ""
            }`}
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
          >
            {status}
          </button>
        ))}
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Lead</th>
              <th scope="col">Task</th>
              <th scope="col">Due Date</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleFollowUps.map((followUp) => {
              const lead = leadsById.get(followUp.leadId);
              return (
                <tr key={followUp.id}>
                  <td className={styles.leadName}>
                    {lead ? lead.name : "Unknown lead"}
                  </td>
                  <td>{followUp.task}</td>
                  <td>{followUp.dueDate}</td>
                  <td>
                    <span
                      className={`${styles.status} ${
                        followUp.status === "Completed"
                          ? styles.completed
                          : styles.pending
                      }`}
                    >
                      {followUp.status}
                    </span>
                    {followUp.status === "Pending" && (
                      <button
                        type="button"
                        className={styles.completeButton}
                        onClick={() => onCompleteFollowUp(followUp.id)}
                      >
                        Mark Completed
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {visibleFollowUps.length === 0 && (
              <tr>
                <td className={styles.emptyState} colSpan={4}>
                  No follow-ups to show.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <AddFollowUpModal
          leads={conversations}
          onClose={() => setIsModalOpen(false)}
          onSave={onAddFollowUp}
        />
      )}
    </section>
  );
}
