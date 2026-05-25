import styles from "./StatCard.module.css";

interface StatCardProps {
  label: string;
  count: number;
  sub?: string;
  variant?: "default" | "blocked";
}

// Reusable stat card — used for Todo, In Progress, Done, Blocked
export default function StatCard({ label, count, sub, variant = "default" }: StatCardProps) {
  return (
    <div className={`${styles.card} ${variant === "blocked" ? styles.blocked : ""}`}>
      <span className={styles.label}>{label}</span>
      <span className={styles.count}>{count}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
    </div>
  );
}
