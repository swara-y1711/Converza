"use client";

import { useEffect, useRef, useState } from "react";
import { LEAD_STATUSES } from "@/components/inbox/leadStatuses";
import styles from "./AddLeadModal.module.css";

const leadSources = ["WhatsApp", "Website", "Referral", "Other"];
const initialForm = {
  name: "",
  phone: "",
  email: "",
  company: "",
  leadSource: "WhatsApp",
  estimatedDealValue: "",
  status: "New",
};

function validateForm(form) {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Enter the customer's full name.";
  }

  const phone = form.phone.trim();
  const phoneDigits = phone.replace(/\D/g, "");
  if (!phone) {
    errors.phone = "Enter a phone number.";
  } else if (
    !/^\+?[0-9\s().-]+$/.test(phone) ||
    phoneDigits.length < 7 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number with 7 to 15 digits.";
  }

  const email = form.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (
    form.estimatedDealValue !== "" &&
    (!Number.isFinite(Number(form.estimatedDealValue)) ||
      Number(form.estimatedDealValue) < 0)
  ) {
    errors.estimatedDealValue = "Enter a valid deal value of zero or more.";
  }

  return errors;
}

export default function AddLeadModal({ onClose, onAddLead }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const dialogRef = useRef(null);
  const nameInputRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    nameInputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, []);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setSubmitError("");
  }

  function handleKeyDown(event) {
    if (event.key === "Escape" && !isSubmitting) {
      onClose();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusableElements = dialogRef.current?.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled)',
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

  async function handleSubmit(event) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    setSubmitError("");

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    const lead = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      leadSource: form.leadSource,
      estimatedDealValue:
        form.estimatedDealValue === ""
          ? ""
          : Number(form.estimatedDealValue),
      status: form.status,
    };

    try {
      await onAddLead(lead);
      setForm(initialForm);
      setErrors({});
      onClose();
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.message
          ? error.message
          : "The lead could not be added. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <section
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-lead-heading"
        aria-describedby="add-lead-description"
        onKeyDown={handleKeyDown}
      >
        <header className={styles.header}>
          <div>
            <h2 className={styles.heading} id="add-lead-heading">
              Add New Lead
            </h2>
            <p className={styles.subtitle} id="add-lead-description">
              Add a customer to your pipeline.
            </p>
          </div>
          <button
            className={styles.closeButton}
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close add lead form"
          >
            <span aria-hidden="true">&times;</span>
          </button>
        </header>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.fieldGrid}>
            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="lead-name">Full name <span>*</span></label>
              <input
                ref={nameInputRef}
                id="lead-name"
                name="name"
                type="text"
                autoComplete="name"
                value={form.name}
                onChange={updateField}
                placeholder="e.g. Aarav Sharma"
                required
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "lead-name-error" : undefined}
              />
              {errors.name && (
                <p className={styles.fieldError} id="lead-name-error">
                  {errors.name}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="lead-phone">Phone number <span>*</span></label>
              <input
                id="lead-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={updateField}
                placeholder="+91 98201 44291"
                required
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "lead-phone-error" : undefined}
              />
              {errors.phone && (
                <p className={styles.fieldError} id="lead-phone-error">
                  {errors.phone}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="lead-email">Email</label>
              <input
                id="lead-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={updateField}
                placeholder="name@company.com"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "lead-email-error" : undefined}
              />
              {errors.email && (
                <p className={styles.fieldError} id="lead-email-error">
                  {errors.email}
                </p>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="lead-company">Company</label>
              <input
                id="lead-company"
                name="company"
                type="text"
                autoComplete="organization"
                value={form.company}
                onChange={updateField}
                placeholder="Company name"
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="lead-source">Lead source</label>
              <select
                id="lead-source"
                name="leadSource"
                value={form.leadSource}
                onChange={updateField}
              >
                {leadSources.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="lead-deal-value">Deal value</label>
              <input
                id="lead-deal-value"
                name="estimatedDealValue"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                value={form.estimatedDealValue}
                onChange={updateField}
                placeholder="0"
                aria-invalid={Boolean(errors.estimatedDealValue)}
                aria-describedby={
                  errors.estimatedDealValue ? "lead-deal-value-error" : undefined
                }
              />
              {errors.estimatedDealValue && (
                <p className={styles.fieldError} id="lead-deal-value-error">
                  {errors.estimatedDealValue}
                </p>
              )}
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="lead-status">Status</label>
              <select
                id="lead-status"
                name="status"
                value={form.status}
                onChange={updateField}
              >
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {submitError && (
            <p className={styles.submitError} role="alert">
              {submitError}
            </p>
          )}

          <footer className={styles.footer}>
            <button
              className={styles.cancelButton}
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              className={styles.submitButton}
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Adding..." : "Add Lead"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
