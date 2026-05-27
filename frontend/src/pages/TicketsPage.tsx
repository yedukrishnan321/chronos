
import styles from "./TicketsPage.module.css";

interface TicketsPageProps { tickets: any[]; }

const STATUS_COLORS: Record<string, string> = {
  TODO:        "var(--todo)",
  IN_PROGRESS: "var(--inprogress)",
  DONE:        "var(--done)",
};

export default function TicketsPage({ tickets }: TicketsPageProps) {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Tickets</h2>
        <span className={styles.badge}>{tickets.length} Assigned Issues</span>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>KEY</th>
              <th>TITLE</th>
              <th>STATUS</th>
              <th>UPDATED</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.jira_issue_id} className={styles.row}>
                <td><span className={styles.key}>{t.jira_issue_key}</span></td>
                <td className={styles.titleCell}>{t.ticket_title}</td>
                <td>
                  <span
                    className={styles.status}
                    style={{ background: STATUS_COLORS[t.status] + "22", color: STATUS_COLORS[t.status] }}
                  >
                    {t.status.replace("_", " ")}
                  </span>
                </td>
                <td className={styles.date}>{new Date(t.updated_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
