import styles from "./StatusBar.module.css";

interface StatusBarProps {
  todo: number;
  inProgress: number;
  done: number;
  height?: number; // reusable — small (4px) for table rows, large (12px) for breakdown
}

// Reusable proportional status bar
// Used in: Overview status breakdown + Projects table distribution column
export default function StatusBar({ todo, inProgress, done, height = 12 }: StatusBarProps) {
  const total = todo + inProgress + done;
  if (total === 0) return <div className={styles.empty} style={{ height }} />;

  const todoPct       = (todo       / total) * 100;
  const inProgressPct = (inProgress / total) * 100;
  const donePct       = (done       / total) * 100;

  return (
    <div className={styles.bar} style={{ height, borderRadius: height / 2 }}>
      {todoPct > 0 && (
        <div
          className={styles.segment}
          style={{ width: `${todoPct}%`, background: "var(--todo)", borderRadius: `${height/2}px 0 0 ${height/2}px` }}
          title={`Todo: ${todo}`}
        />
      )}
      {inProgressPct > 0 && (
        <div
          className={styles.segment}
          style={{ width: `${inProgressPct}%`, background: "var(--inprogress)" }}
          title={`In Progress: ${inProgress}`}
        />
      )}
      {donePct > 0 && (
        <div
          className={styles.segment}
          style={{ width: `${donePct}%`, background: "var(--done)", borderRadius: `0 ${height/2}px ${height/2}px 0` }}
          title={`Done: ${done}`}
        />
      )}
    </div>
  );
}
