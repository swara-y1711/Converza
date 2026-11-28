"use client";

import { useSyncExternalStore } from "react";
import { getLeadStatus } from "@/components/inbox/leadStatuses";
import {
  AUTOMATIONS_STORAGE_KEY,
  CONVERSATIONS_STORAGE_KEY,
  FOLLOW_UPS_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "./storageKeys";

function readStorage(key) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function createLocalStorageStore({ key, fallback, parse, serialize }) {
  const listeners = new Set();
  let hasCached = false;
  let hasMemoryOnlyValue = false;
  let cachedRaw = null;
  let cachedValue = fallback;

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function getServerSnapshot() {
    return fallback;
  }

  function getSnapshot() {
    if (typeof window === "undefined") {
      return fallback;
    }

    if (hasMemoryOnlyValue) {
      return cachedValue;
    }

    const raw = readStorage(key);
    if (hasCached && raw === cachedRaw) {
      return cachedValue;
    }

    let nextValue = fallback;
    if (raw !== null) {
      try {
        nextValue = parse(raw, fallback);
      } catch {
        nextValue = fallback;
      }
    }

    hasCached = true;
    cachedRaw = raw;
    cachedValue = nextValue;
    return cachedValue;
  }

  function subscribe(listener) {
    listeners.add(listener);

    if (typeof window === "undefined") {
      return () => {
        listeners.delete(listener);
      };
    }

    function handleStorage(event) {
      if (event.key === key || event.key === null) {
        hasCached = false;
        hasMemoryOnlyValue = false;
        listener();
      }
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", handleStorage);
    };
  }

  function setValue(updaterOrValue) {
    const currentValue = getSnapshot();
    const nextValue =
      typeof updaterOrValue === "function"
        ? updaterOrValue(currentValue)
        : updaterOrValue;
    const nextRaw = serialize(nextValue);

    hasCached = true;
    cachedValue = nextValue;

    if (writeStorage(key, nextRaw)) {
      hasMemoryOnlyValue = false;
      cachedRaw = readStorage(key);
    } else {
      hasMemoryOnlyValue = true;
    }

    notify();
  }

  return {
    getServerSnapshot,
    getSnapshot,
    subscribe,
    setValue,
  };
}

export function useStoredState(store) {
  const value = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot,
  );

  return [value, store.setValue];
}

export const themeStore = createLocalStorageStore({
  key: THEME_STORAGE_KEY,
  fallback: "dark",
  parse(raw) {
    return raw === "light" || raw === "dark" ? raw : "dark";
  },
  serialize(theme) {
    return theme === "light" ? "light" : "dark";
  },
});

function sanitizeMessage(message) {
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return null;
  }

  const id = typeof message.id === "string" ? message.id.trim() : "";
  const text = typeof message.text === "string" ? message.text : null;
  const time = typeof message.time === "string" ? message.time : "";
  const sender =
    message.sender === "business" || message.sender === "customer"
      ? message.sender
      : null;

  if (!id || text === null || !sender) {
    return null;
  }

  return { id, sender, text, time };
}

function sanitizeConversation(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return null;
  }

  const id = typeof item.id === "string" ? item.id.trim() : "";
  const name = typeof item.name === "string" ? item.name.trim() : "";
  const phone = typeof item.phone === "string" ? item.phone.trim() : "";

  if (!id || !name || !phone || !Array.isArray(item.messages)) {
    return null;
  }

  const messages = item.messages.map(sanitizeMessage).filter(Boolean);

  const sanitized = {
    id,
    name,
    phone,
    preview: typeof item.preview === "string" ? item.preview : "",
    time: typeof item.time === "string" ? item.time : "",
    status: getLeadStatus(item.status),
    unreadCount:
      typeof item.unreadCount === "number" &&
      Number.isFinite(item.unreadCount) &&
      item.unreadCount >= 0
        ? item.unreadCount
        : 0,
    messages,
  };

  if (typeof item.email === "string") {
    sanitized.email = item.email;
  }
  if (typeof item.company === "string") {
    sanitized.company = item.company;
  }
  if (typeof item.leadSource === "string") {
    sanitized.leadSource = item.leadSource;
  }
  if (
    item.estimatedDealValue === "" ||
    (typeof item.estimatedDealValue === "number" &&
      Number.isFinite(item.estimatedDealValue) &&
      item.estimatedDealValue >= 0)
  ) {
    sanitized.estimatedDealValue = item.estimatedDealValue;
  }

  return sanitized;
}

export function createConversationsStore(initialConversations) {
  return createLocalStorageStore({
    key: CONVERSATIONS_STORAGE_KEY,
    fallback: initialConversations,
    parse(raw, fallback) {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return fallback;
      }

      const seenIds = new Set();
      const restored = [];

      for (const item of parsed) {
        const sanitized = sanitizeConversation(item);
        if (!sanitized || seenIds.has(sanitized.id)) {
          continue;
        }
        seenIds.add(sanitized.id);
        restored.push(sanitized);
      }

      return restored.length > 0 ? restored : fallback;
    },
    serialize(conversations) {
      return JSON.stringify(conversations);
    },
  });
}

export function createAutomationsStore(initialAutomations) {
  return createLocalStorageStore({
    key: AUTOMATIONS_STORAGE_KEY,
    fallback: initialAutomations,
    parse(raw, fallback) {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return fallback;
      }

      return fallback.map((automation) =>
        typeof parsed[automation.id] === "boolean"
          ? { ...automation, active: parsed[automation.id] }
          : automation,
      );
    },
    serialize(automations) {
      const activeStates = Object.fromEntries(
        automations.map((automation) => [
          automation.id,
          Boolean(automation.active),
        ]),
      );

      return JSON.stringify(activeStates);
    },
  });
}

function sanitizeFollowUp(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return null;
  }

  const id = typeof item.id === "string" ? item.id.trim() : "";
  const leadId = typeof item.leadId === "string" ? item.leadId.trim() : "";
  const task = typeof item.task === "string" ? item.task.trim() : "";
  const dueDate = typeof item.dueDate === "string" ? item.dueDate : "";
  const status =
    item.status === "Pending" || item.status === "Completed"
      ? item.status
      : null;

  if (!id || !leadId || !task || !dueDate || !status) {
    return null;
  }

  return { id, leadId, task, dueDate, status };
}

export const followUpsStore = createLocalStorageStore({
  key: FOLLOW_UPS_STORAGE_KEY,
  fallback: [],
  parse(raw, fallback) {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return fallback;
    }

    return parsed.map(sanitizeFollowUp).filter(Boolean);
  },
  serialize(followUps) {
    return JSON.stringify(followUps);
  },
});
