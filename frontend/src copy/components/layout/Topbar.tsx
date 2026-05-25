import styles from "./Topbar.module.css";

interface TopbarProps {
  title: string;
  lastSyncedAt?: string;
  onSync?: () => void;
  syncing?: boolean;
}

export default function Topbar({ title, lastSyncedAt, onSync, syncing }: TopbarProps) {
  return (
    <header className={styles.topbar}>
      <span className={styles.title}>{title}</span>
      <div className={styles.right}>
        {lastSyncedAt && (
          <span className={styles.synced}>
            🔄 synced {timeAgo(lastSyncedAt)}
          </span>
        )}
        <button className={styles.refreshBtn} onClick={onSync} disabled={syncing}>
          {syncing ? "Syncing..." : "↺ Refresh"}
        </button>
      </div>
    </header>
  );
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1)  return "just now";
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
}
