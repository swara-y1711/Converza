"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";

export default function Home() {
  const [view, setView] = useState("inbox");

  return (
    <div className="app-layout">
      <Sidebar view={view} setView={setView} />

      <main className="main-content">
        {view === "inbox" && <h1>Inbox</h1>}
        {view === "leads" && <h1>Leads</h1>}
        {view === "automations" && <h1>Automations</h1>}
      </main>
    </div>
  );
}
