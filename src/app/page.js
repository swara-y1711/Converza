"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Sidebar from "@/components/layout/Sidebar";
import ConversationList from "@/components/inbox/ConversationList";
import ChatWindow from "@/components/inbox/ChatWindow";
import CustomerDetails from "@/components/inbox/CustomerDetails";
import { Toast } from "@/components/inbox/InboxEffects";
import FollowUps from "@/components/followups/FollowUps";
import Leads from "@/components/leads/Leads";
import Automations from "@/components/automations/Automations";
import OpeningSplash from "@/components/layout/OpeningSplash";
import initialConversations from "@/components/inbox/conversations";
import { LEAD_STATUSES } from "@/components/inbox/leadStatuses";
import {
  createConversationsStore,
  followUpsStore,
  useStoredState,
} from "@/lib/storage";
import styles from "./page.module.css";

const conversationsStore = createConversationsStore(initialConversations);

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
  const [conversations, setConversations] = useStoredState(conversationsStore);
  const [followUps, setFollowUps] = useStoredState(followUpsStore);
  const [pendingReplies, setPendingReplies] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [toast, setToast] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mobileInboxView, setMobileInboxView] = useState("list"); // "list" | "chat" | "details"
  const [isMobile, setIsMobile] = useState(false);
  const pendingReplyTimers = useRef(new Set());
  const toastTimer = useRef(null);
  const shouldReduceMotion = useReducedMotion() !== false;

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );

  // Track screen size for responsive inbox view behavior
  useEffect(() => {
    function handleResize() {
      setIsMobile(window.innerWidth <= 768);
    }
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const timerId = window.setTimeout(() => setIsLoading(false), 600);
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(
    () => () => {
      pendingReplyTimers.current.forEach((timerId) => window.clearTimeout(timerId));
      pendingReplyTimers.current.clear();
      if (toastTimer.current !== null) {
        window.clearTimeout(toastTimer.current);
      }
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
    }, 1500);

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

    setToast(`Status updated to ${status}`);
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    toastTimer.current = window.setTimeout(() => {
      setToast("");
      toastTimer.current = null;
    }, 2000);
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

  function handleAddFollowUp({ leadId, task, dueDate }) {
    const followUp = {
      id: crypto.randomUUID(),
      leadId,
      task: task.trim(),
      dueDate,
      status: "Pending",
    };

    setFollowUps((currentFollowUps) => [followUp, ...currentFollowUps]);
  }

  function handleCompleteFollowUp(followUpId) {
    setFollowUps((currentFollowUps) =>
      currentFollowUps.map((followUp) =>
        followUp.id === followUpId
          ? { ...followUp, status: "Completed" }
          : followUp,
      ),
    );
  }

  function handleSelectConversation(conversationId) {
    setSelectedId(conversationId);
    if (isMobile) {
      setMobileInboxView("chat");
    }
  }

  return (
    <div className="app-layout">
      <Sidebar
        view={view}
        setView={setView}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main
        className={`main-content ${view === "inbox" ? styles.inboxMain : ""}`}
      >
        {view === "inbox" && (
          <div className={styles.inboxMobileColumn}>
            {/* On desktop/tablet, all panels render (with CustomerDetails responsive at 900px).
                On mobile (<=768px), we render only the current mobile view step */}
            {(!isMobile || mobileInboxView === "list") && (
              <ConversationList
                conversations={conversations}
                selectedId={selectedId}
                onSelectConversation={handleSelectConversation}
                onOpenMenu={() => setIsSidebarOpen(true)}
                isLoading={isLoading}
              />
            )}
            {(!isMobile || mobileInboxView === "chat") && (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={selectedId}
                  className={styles.chatPanelTransition}
                  initial={shouldReduceMotion ? false : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.18,
                    ease: "easeOut",
                  }}
                >
                  <ChatWindow
                    conversation={selectedConversation}
                    onSendMessage={handleSendMessage}
                    isTyping={Boolean(pendingReplies[selectedId])}
                    isLoading={isLoading}
                    onBack={isMobile ? () => setMobileInboxView("list") : undefined}
                    onOpenDetails={() => setMobileInboxView("details")}
                  />
                </motion.div>
              </AnimatePresence>
            )}
            {(!isMobile || mobileInboxView === "details") && (
              <CustomerDetails
                conversation={selectedConversation}
                onStatusChange={handleStatusChange}
                onBack={() => setMobileInboxView("chat")}
              />
            )}
          </div>
        )}
        {view === "leads" && (
          <Leads
            conversations={conversations}
            onAddLead={handleAddLead}
            onSelectLead={(leadId) => {
              setSelectedId(leadId);
              setView("inbox");
              setMobileInboxView("chat");
            }}
            onOpenMenu={() => setIsSidebarOpen(true)}
          />
        )}
        {view === "followups" && (
          <FollowUps
            conversations={conversations}
            followUps={followUps}
            onAddFollowUp={handleAddFollowUp}
            onCompleteFollowUp={handleCompleteFollowUp}
            onOpenMenu={() => setIsSidebarOpen(true)}
          />
        )}
        {view === "automations" && (
          <Automations onOpenMenu={() => setIsSidebarOpen(true)} />
        )}
      </main>
      <Toast message={toast} />
      <OpeningSplash />
    </div>
  );
}
