import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css"


interface SidebarProps {
    user: any
    projects: any[]
}

export default function Sidebar({ user, projects }: SidebarProps) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login')
    }

    const timeAgo = (iso: string) => {
        const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
        if (diff < 1) return "Just now"
        if (diff < 60) return `${diff}m go`
        return `${Math.floor(diff / 60)}h ago`
    }


    return (
        <aside className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">N</div>
                <span className="sidebar-logo-name">Chronos</span>
            </div>
            <div>
                <span>search</span>
            </div>
            <nav className="sidebar-nav">
                {[
                    { to: "/overview", label: "Overview", icon: "⊞" },
                    { to: "/tickets", label: "Tickets", icon: "≡" },
                    { to: "/timesheet", label: "Timesheet", icon: "⊟" },
                    { to: "/settings", label: "Settings", icon: "✳" },
                ].map((item) => (
                    <NavLink key={item.to} to={item.to} className={({ isActive }) => "sidebar-nav-item" + (isActive ? " active" : "")} >
                        <span>{item.label}</span>
                        {/* <span className="sidebar-nav-icon">{item.icon}</span> */}
                    </NavLink>
                ))}
            </nav>
            <div className="sidebar-section">
                <span className="sidebar-section">projects</span>
                {
                    projects.length === 0 && (
                        <p className="sidebar-empty">No Projects yet - click Refresh</p>
                    )
                }
                {
                    projects.map((p) => (
                        <div key={p.id} className="sidebar-project">
                            <span className="sidebar-project-key" >{p.jiraProjectKey}</span>
                            <span className="sidebar-project-name">{p.projectName}</span>
                        </div>
                    ))
                }
            </div>
            <div className="sidebar-bottom">
                <div className="sidebar-sync">
                    <span className="sidebar-sync-dot" />
                    {user?.last_synced_at
                        ? `Synced ${timeAgo(user.last_synced_at)}`
                        : "Not synced yet"}
                </div>
            </div>
            <div className="sidebar-user" onClick={handleLogout} title="click to logout">
                <div className="sidebar-avatar">
                    {user?.username?.[0]?.toUpperCase() ?? "U"}
                </div>
                <div className="sidebar-user-info">
                    <span className="sidebar-user-name">{user?.username ?? "User"}</span>
                    <span className="sidebar-user-email">{user?.email ?? ""}</span>
                </div>
            </div>
        </aside>
    )
}