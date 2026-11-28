"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarCheck,
  Inbox,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Users,
  Zap,
} from "lucide-react";
import { themeStore, useStoredState } from "@/lib/storage";
import { SIDEBAR_COLLAPSED_STORAGE_KEY } from "@/lib/storageKeys";
import { LogoMark } from "./LogoMark";
import styles from "./Sidebar.module.css";

const items = [
  { id: "inbox", label: "Inbox", Icon: Inbox },
  { id: "followups", label: "Follow-ups", Icon: CalendarCheck },
  { id: "leads", label: "Leads", Icon: Users },
  { id: "automations", label: "Automations", Icon: Zap },
];

export default function Sidebar({
  view,
  setView,
  isOpen = false,
  onClose = () => {},
}) {
  const [theme, setTheme] = useStoredState(themeStore);
  const isDark = theme === "dark";
  const sidebarRef = useRef(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isPreferenceLoaded, setIsPreferenceLoaded] = useState(false);
  const [breakpoints, setBreakpoints] = useState({
    compact: false,
    mobile: false,
  });
  const isEffectivelyCollapsed =
    (isCollapsed || breakpoints.compact) && !(breakpoints.mobile && isOpen);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let storedPreference = false;
    try {
      storedPreference =
        window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY) === "true";
    } catch (error) {
      console.warn("Unable to load the sidebar preference.", error);
    }

    const preferenceTimer = window.setTimeout(() => {
      setIsCollapsed(storedPreference);
      setIsPreferenceLoaded(true);
    }, 0);

    return () => window.clearTimeout(preferenceTimer);
  }, []);

  useEffect(() => {
    if (!isPreferenceLoaded) return;

    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSED_STORAGE_KEY,
        String(isCollapsed),
      );
    } catch (error) {
      console.warn("Unable to save the sidebar preference.", error);
    }
  }, [isCollapsed, isPreferenceLoaded]);

  useEffect(() => {
    function updateBreakpoints() {
      setBreakpoints({
        compact: window.innerWidth < 1024,
        mobile: window.innerWidth <= 768,
      });
    }

    updateBreakpoints();
    window.addEventListener("resize", updateBreakpoints);
    return () => window.removeEventListener("resize", updateBreakpoints);
  }, []);

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setIsCollapsed((collapsed) => !collapsed);
      }
    }

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  // Handle Escape key, focus management, and body scroll lock when mobile drawer is open
  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebarRef.current?.querySelector("button")?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === "dark" ? "light" : "dark"));
  }

  function toggleCollapsed() {
    setIsCollapsed((collapsed) => !collapsed);
  }

  function handleNavClick(itemId) {
    setView(itemId);
    onClose();
  }

  return (
    <>
      <div
        className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        ref={sidebarRef}
        className={`${styles.sidebar} ${
          isEffectivelyCollapsed ? styles.collapsed : ""
        } ${isOpen ? styles.sidebarOpen : ""}`}
        aria-label="Main Navigation"
      >
        <div className={styles.logo}>
          <LogoMark size={40} />
          <h2 className={styles.logoLabel}>Converza</h2>
          <button
            type="button"
            className={styles.collapseButton}
            onClick={toggleCollapsed}
            aria-label={
              isEffectivelyCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            aria-expanded={!isEffectivelyCollapsed}
            aria-controls="main-navigation"
            title={
              isEffectivelyCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
          >
            {isEffectivelyCollapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            &times;
          </button>
        </div>

        <nav className={styles.nav} id="main-navigation">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              aria-label={item.label}
              aria-current={view === item.id ? "page" : undefined}
              title={isEffectivelyCollapsed ? item.label : undefined}
              data-tooltip={item.label}
              className={`${styles.navItem} ${
                view === item.id ? styles.active : ""
              }`}
            >
              <item.Icon
                className={styles.navIcon}
                size={19}
                aria-hidden="true"
              />
              <span className={styles.navLabel}>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className={styles.themeBar}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            title={
              isEffectivelyCollapsed
                ? isDark
                  ? "Light theme"
                  : "Dark theme"
                : undefined
            }
            data-tooltip={isDark ? "Light theme" : "Dark theme"}
            aria-label={
              isDark ? "Switch to light theme" : "Switch to dark theme"
            }
          >
            {isDark ? (
              <Sun className={styles.themeIcon} size={18} aria-hidden="true" />
            ) : (
              <Moon className={styles.themeIcon} size={18} aria-hidden="true" />
            )}
            <span className={styles.themeLabel}>
              {isDark ? "Light theme" : "Dark theme"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
