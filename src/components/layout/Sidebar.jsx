import styles from "./Sidebar.module.css";

const items = [
  { id: "inbox", label: "Inbox" },
  { id: "leads", label: "Leads" },
  { id: "automations", label: "Automations" },
];

export default function Sidebar({ view, setView }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <span className={styles.logoMark}></span>
        <h2>Converza</h2>
      </div>

      <nav className={styles.nav}>
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`${styles.navItem} ${
              view === item.id ? styles.active : ""
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
