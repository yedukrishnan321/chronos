import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import "./AppLayout.css"

interface AppLayoutProps {
    user: any
    projects: any[]
    onSync: () => void
    syncing: boolean
}

export default function AppLayout({ user, projects, onSync, syncing }: AppLayoutProps) {

    const location = useLocation();

    const titles: Record<string, string> = {
        "/overview": "Overview",
        "/tickets": "Tickets",
        "/timesheet": "Timesheet",
        "/profile" : "profile"
    }

    const title = titles[location.pathname] ?? "Overview"
    
    return (
        <div className="app-layout">
            <Sidebar user={user} projects={projects} />
            <div className="app-layout-main">
                <Topbar title={title} lastSyncedAt={user?.last_synced_at} onSync={onSync} syncing={syncing} />
                <div className="app-layout-content">
                    <Outlet />
                </div>
            </div>
        </div>
    )
}