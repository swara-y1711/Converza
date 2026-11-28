"use client";

import { useEffect, useRef, useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import ConversationList from "@/components/inbox/ConversationList";
import ChatWindow from "@/components/inbox/ChatWindow";
import CustomerDetails from "@/components/inbox/CustomerDetails";
import Leads from "@/components/leads/Leads";
import Automations from "@/components/automations/Automations";
import initialConversations from "@/components/inbox/conversations";
import { LEAD_STATUSES } from "@/components/inbox/leadStatuses";
import styles from "./page.module.css";

const customerReplies = [
  "Thanks for getting back to me!",
  "That sounds good. Could you tell me a little more?",
  "I’ll take a look and get back to you shortly.",
  "Great, thanks for sharing those details.",
];

function getCurrentTime() {
  return new Intl.DateTimeFormat("en", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date());
}

export default function Home() {
  const [view, setView] = useState("inbox");
  const [selectedId, setSelectedId] = useState("aarav-sharma");
  const [conversations, setConversations] = useState(initialConversations);
  const [pendingReplies, setPendingReplies] = useState({});
  const pendingReplyTimers = useRef(new Set());
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );

  useEffect(
    () => () => {
      pendingReplyTimers.current.forEach((timerId) => window.clearTimeout(timerId));
      pendingReplyTimers.current.clear();
    },
    [],
  );

  function handleSendMessage(conversationId, messageText) {
    const time = getCurrentTime();
    const message = {
      id: crypto.randomUUID(),
      sender: "business",
      text: messageText,
      time,
    };

    setConversations((currentConversations) =>
      currentConversations.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              messages: [...conversation.messages, message],
              preview: messageText,
              time,
            }
          : conversation,
      ),
    );

    setPendingReplies((currentReplies) => ({
      ...currentReplies,
      [conversationId]: (currentReplies[conversationId] || 0) + 1,
    }));

    const replyIndex = Array.from(messageText).reduce(
      (total, character) => total + character.charCodeAt(0),
      0,
    ) % customerReplies.length;
    const timerId = window.setTimeout(() => {
      pendingReplyTimers.current.delete(timerId);

      const replyTime = getCurrentTime();
      const reply = {
        id: crypto.randomUUID(),
        sender: "customer",
        text: customerReplies[replyIndex],
        time: replyTime,
      };

      setConversations((currentConversations) =>
        currentConversations.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                messages: [...conversation.messages, reply],
                preview: reply.text,
                time: replyTime,
              }
            : conversation,
        ),
      );
      setPendingReplies((currentReplies) => {
        const remainingReplies = (currentReplies[conversationId] || 1) - 1;

        if (remainingReplies <= 0) {
          const { [conversationId]: removedReply, ...otherReplies } =
            currentReplies;
          return otherReplies;
        }

        return { ...currentReplies, [conversationId]: remainingReplies };
      });
    }, 1250);

    pendingReplyTimers.current.add(timerId);
  }

  function handleStatusChange(conversationId, status) {
    if (!LEAD_STATUSES.includes(status)) {
      return;
    }

    setConversations((currentConversations) =>
      currentConversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, status }
          : conversation,
      ),
    );
  }

  function handleAddLead(leadDetails) {
    const newLead = {
      id: crypto.randomUUID(),
      name: leadDetails.name.trim(),
      phone: leadDetails.phone.trim(),
      email: leadDetails.email?.trim() || "",
      company: leadDetails.company?.trim() || "",
      leadSource: leadDetails.leadSource || "Other",
      estimatedDealValue:
        leadDetails.estimatedDealValue === "" ||
        leadDetails.estimatedDealValue === undefined
          ? ""
          : Number(leadDetails.estimatedDealValue),
      status: LEAD_STATUSES.includes(leadDetails.status)
        ? leadDetails.status
        : "New",
      preview: "No messages yet",
      time: "Just now",
      unreadCount: 0,
      messages: [],
    };

    setConversations((currentConversations) => [
      newLead,
      ...currentConversations,
    ]);
    setSelectedId(newLead.id);
  }

  return (
    <div className="app-layout">
      <Sidebar view={view} setView={setView} />

      <main
        className={`main-content ${view === "inbox" ? styles.inboxMain : ""}`}
      >
        {view === "inbox" && (
          <>
            <ConversationList
              conversations={conversations}
              selectedId={selectedId}
              onSelectConversation={setSelectedId}
            />
            <ChatWindow
              conversation={selectedConversation}
              onSendMessage={handleSendMessage}
              isTyping={Boolean(pendingReplies[selectedId])}
            />
            <CustomerDetails
              conversation={selectedConversation}
              onStatusChange={handleStatusChange}
            />
          </>
        )}
        {view === "leads" && (
          <Leads
            conversations={conversations}
            onAddLead={handleAddLead}
            onSelectLead={(leadId) => {
              setSelectedId(leadId);
              setView("inbox");
            }}
          />
        )}
        {view === "automations" && <Automations />}
      </main>
    </div>
  );
}
