import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import styles from "./AppLayout.module.css";

interface AppLayoutProps {
  user: any;
  projects: any[];
  pageTitle: string;
  onSync: () => void;
  syncing: boolean;
}

export default function AppLayout({ user, projects, pageTitle, onSync, syncing }: AppLayoutProps) {
  return (
    <div className={styles.layout}>
      <Sidebar user={user} projects={projects} />
      <div className={styles.main}>
        <Topbar
          title={pageTitle}
          lastSyncedAt={user?.last_synced_at}
          onSync={onSync}
          syncing={syncing}
        />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
