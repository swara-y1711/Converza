"use client";

import { useEffect, useState } from "react";
import { LogoMark } from "./LogoMark";
import styles from "./OpeningSplash.module.css";

const SESSION_KEY = "converza_intro_seen";

export default function OpeningSplash() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "true") {
        return;
      }
    } catch (error) {
      console.warn("Unable to read the opening intro preference.", error);
      return;
    }

    if (motionPreference.matches) {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "true");
      } catch (error) {
        console.warn("Unable to save the opening intro preference.", error);
      }
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      try {
        if (window.sessionStorage.getItem(SESSION_KEY) === "true") {
          return;
        }

        window.sessionStorage.setItem(SESSION_KEY, "true");
      } catch (error) {
        console.warn("Unable to save the opening intro preference.", error);
        return;
      }

      if (!motionPreference.matches) {
        setIsVisible(true);
      }
    });

    function handleMotionPreferenceChange(event) {
      if (event.matches) {
        setIsVisible(false);
      }
    }

    motionPreference.addEventListener("change", handleMotionPreferenceChange);
    return () => {
      window.cancelAnimationFrame(frameId);
      motionPreference.removeEventListener(
        "change",
        handleMotionPreferenceChange,
      );
    };
  }, []);

  function handleAnimationEnd(event) {
    if (event.target === event.currentTarget) {
      setIsVisible(false);
    }
  }

  if (!isVisible) {
    return null;
  }

  return (
    <section
      className={styles.splash}
      role="region"
      aria-label="Converza opening animation"
      onAnimationEnd={handleAnimationEnd}
    >
      <button
        className={styles.skipButton}
        type="button"
        onClick={() => setIsVisible(false)}
      >
        Skip intro
      </button>

      <div className={styles.brand}>
        <div className={styles.mark} aria-hidden="true">
          <LogoMark size={76} />
        </div>
        <div className={styles.typing} aria-hidden="true">
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
        <h1 className={styles.wordmark}>Converza</h1>
        <p className={styles.tagline}>Turn conversations into customers.</p>
      </div>
    </section>
  );
}
