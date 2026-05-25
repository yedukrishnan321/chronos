import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  user: any;
  projects: any[];
}

export default function Sidebar({ user, projects }: SidebarProps) {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoIcon}>⬡</span>
        <span className={styles.logoName}>Nucleus</span>
      </div>

      {/* Search */}
      <div className={styles.search}>
        <span className={styles.searchIcon}>🔍</span>
        <span className={styles.searchText}>Search or jump…</span>
        <span className={styles.searchShortcut}>⌘K</span>
      </div>

      {/* Nav */}
      <nav className={styles.nav}>
        <NavLink to="/overview"  className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
          <span className={styles.navIcon}>⊞</span> Overview
        </NavLink>
        <NavLink to="/tickets"   className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
          <span className={styles.navIcon}>≡</span> Tickets
          {/* ticket count badge could go here */}
        </NavLink>
        <NavLink to="/timesheet" className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
          <span className={styles.navIcon}>⊟</span> Timesheet
        </NavLink>
        <NavLink to="/settings"  className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ""}`}>
          <span className={styles.navIcon}>✳</span> Settings
        </NavLink>
      </nav>

      {/* Projects */}
      <div className={styles.section}>
        <span className={styles.sectionLabel}>PROJECTS</span>
        {projects.map((p) => (
          <div key={p.id} className={styles.projectItem}>
            <span className={styles.projectKey}>{p.jira_project_key}</span>
            <span className={styles.projectName}>{p.jira_project_name}</span>
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div className={styles.bottom}>
        <div className={styles.syncStatus}>
          <span className={styles.syncDot} />
          {user?.last_synced_at
            ? `Synced ${timeAgo(user.last_synced_at)}`
            : "Not synced"}
        </div>
        <div className={styles.userRow} onClick={handleLogout} title="Click to logout">
          <div className={styles.avatar}>
            {user?.username?.[0]?.toUpperCase() ?? "U"}
          </div>
          <div className={styles.userInfo}>
            <span className={styles.userName}>{user?.username ?? "User"}</span>
            <span className={styles.userEmail}>{user?.email ?? ""}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

function timeAgo(iso: string): string {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diff < 1)  return "just now";
  if (diff < 60) return `${diff}m ago`;
  return `${Math.floor(diff / 60)}h ago`;
}
