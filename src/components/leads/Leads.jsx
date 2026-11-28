"use client";

import { useState } from "react";
import {
  getLeadStatus,
  getLeadStatusClassName,
  LEAD_STATUSES,
} from "@/components/inbox/leadStatuses";
import AddLeadModal from "./AddLeadModal";
import styles from "./Leads.module.css";

export default function Leads({
  conversations = [],
  onSelectLead,
  onAddLead,
  onOpenMenu,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const statistics = [
    { label: "Total Leads", value: conversations.length },
    {
      label: "New Leads",
      value: conversations.filter(
        (lead) => getLeadStatus(lead.status) === "New",
      ).length,
    },
    {
      label: "Interested Leads",
      value: conversations.filter(
        (lead) => getLeadStatus(lead.status) === "Interested",
      ).length,
    },
    {
      label: "Converted Leads",
      value: conversations.filter(
        (lead) => getLeadStatus(lead.status) === "Converted",
      ).length,
    },
  ];

  const query = search.trim().toLowerCase();
  const filteredLeads = conversations.filter((lead) => {
    const matchesSearch = [
      lead.name,
      lead.company,
      lead.phone,
    ].some((value) => String(value || "").toLowerCase().includes(query));
    const matchesStatus =
      statusFilter === "All" || getLeadStatus(lead.status) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function handleRowKeyDown(event, leadId) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelectLead(leadId);
    }
  }

  return (
    <section className={styles.page} aria-labelledby="leads-heading">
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
            <h1 className={styles.heading} id="leads-heading">
              Leads
            </h1>
            <p className={styles.subtitle}>
              Manage and track your customer pipeline.
            </p>
          </div>
        </div>
        <button
          className={styles.addLeadButton}
          type="button"
          onClick={() => setIsAddModalOpen(true)}
        >
          <span aria-hidden="true">+</span>
          Add Lead
        </button>
      </header>

      <div className={styles.statistics}>
        {statistics.map((statistic) => (
          <article className={styles.card} key={statistic.label}>
            <p className={styles.label}>{statistic.label}</p>
            <p className={styles.value}>{statistic.value}</p>
          </article>
        ))}
      </div>

      <section className={styles.leadsSection} aria-labelledby="all-leads-heading">
        <div className={styles.tableHeader}>
          <div className={styles.tableTitleGroup}>
            <h2 className={styles.tableTitle} id="all-leads-heading">
              All leads
            </h2>
            <span className={styles.resultCount}>
              {filteredLeads.length}{" "}
              {filteredLeads.length === 1 ? "lead" : "leads"}
            </span>
          </div>

          <div className={styles.controls}>
            <label className={styles.searchBox}>
              <span className={styles.searchIcon} aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, company or phone..."
                aria-label="Search leads by customer name, company, or phone"
              />
            </label>

            <label className={styles.filterControl}>
              <span className={styles.filterLabel}>Status</span>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter leads by status"
              >
                <option value="All">All</option>
                {LEAD_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Customer</th>
                <th scope="col">Company</th>
                <th scope="col">Phone</th>
                <th scope="col">Source</th>
                <th scope="col">Lead Status</th>
                <th scope="col">Deal Value</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => {
                const status = getLeadStatus(lead.status);
                const initials = lead.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("");

                return (
                  <tr
                    key={lead.id}
                    className={styles.leadRow}
                    onClick={() => onSelectLead(lead.id)}
                    onKeyDown={(event) => handleRowKeyDown(event, lead.id)}
                    tabIndex={0}
                    role="button"
                    aria-label={`Open ${lead.name} in Inbox`}
                  >
                    <td>
                      <span className={styles.customer}>
                        <span className={styles.avatar} aria-hidden="true">
                          {initials}
                        </span>
                        <span className={styles.customerName}>{lead.name}</span>
                      </span>
                    </td>
                    <td>{lead.company || "—"}</td>
                    <td className={styles.phone}>{lead.phone}</td>
                    <td>{lead.leadSource || "—"}</td>
                    <td>
                      <span
                        className={`${styles.statusBadge} ${getLeadStatusClassName(
                          status,
                          styles,
                        )}`}
                      >
                        {status}
                      </span>
                    </td>
                    <td>
                      {lead.estimatedDealValue === "" ||
                      lead.estimatedDealValue === undefined ||
                      lead.estimatedDealValue === null
                        ? "—"
                        : `₹${Number(lead.estimatedDealValue).toLocaleString(
                            "en-IN",
                          )}`}
                    </td>
                  </tr>
                );
              })}
              {filteredLeads.length === 0 && (
                <tr>
                  <td className={styles.emptyCell} colSpan={6}>
                    <div className={styles.emptyState}>
                      <span className={styles.emptyMark} aria-hidden="true">
                        —
                      </span>
                      <h3>No matching leads</h3>
                      <p>
                        Try another search term or choose a different status
                        filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {isAddModalOpen && (
        <AddLeadModal
          onClose={() => setIsAddModalOpen(false)}
          onAddLead={onAddLead}
        />
      )}
    </section>
  );
}
