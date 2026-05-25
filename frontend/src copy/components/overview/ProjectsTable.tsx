import StatusBar from "./StatusBar";
import styles from "./ProjectsTable.module.css";

interface Project {
  id: string;
  jiraProjectKey: string;
  projectName: string;
  distribution: { todo: number; inProgress: number; done: number };
  ticketCount: number;
  timeThisWeek: { seconds: number; formatted: string };
}

interface ProjectsTableProps {
  projects: Project[];
}

// Reusable projects table — shows KEY, NAME, DISTRIBUTION bar, COUNT, TIME/WK
export default function ProjectsTable({ projects }: ProjectsTableProps) {
  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <span className={styles.headerTitle}>
          Projects <span className={styles.count}>{projects.length} active</span>
        </span>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thKey}>KEY</th>
            <th className={styles.thName}>NAME</th>
            <th className={styles.thDist}>DISTRIBUTION</th>
            <th className={styles.thCount}>COUNT</th>
            <th className={styles.thTime}>TIME / WK</th>
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <tr key={p.id} className={styles.row}>
              <td>
                <span className={styles.keyBadge}>{p.jiraProjectKey}</span>
              </td>
              <td className={styles.projectName}>{p.projectName}</td>
              <td className={styles.distCell}>
                <StatusBar
                  todo={p.distribution.todo}
                  inProgress={p.distribution.inProgress}
                  done={p.distribution.done}
                  height={8}
                />
              </td>
              <td className={styles.countCell}>{p.ticketCount}</td>
              <td className={styles.timeCell}>
                {p.timeThisWeek.seconds > 0 ? p.timeThisWeek.formatted : "–"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
