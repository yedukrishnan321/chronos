import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./Sidebar.css"
import { useTheme } from "../../context/ThemeContext";


interface SidebarProps {
    user: any
    projects: any[]
    open:boolean
    onClose?: ()=>void
    onSync:()=> void
    syncing: boolean
}

export default function Sidebar({ user, projects,open = false,onClose, onSync, syncing }: SidebarProps) {

    

    const { logout } = useAuth();
    const navigate = useNavigate();
    const {theme, toggleTheme} = useTheme();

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

    const handleNavClick = ()=>{
        if(onClose) onClose();
    }


    return (
        <aside className={`sidebar${open ? " sidebar--open" : ""}`}>
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">C</div>
                <span className="sidebar-logo-name">Chronos</span>
                {/* Close button — only visible on mobile */}
                <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">✕</button>
            </div>

            <nav className="sidebar-nav">
                {[
                    { to: "/overview", label: "Overview" },
                    { to: "/tickets", label: "Tickets" },
                    { to: "/timesheet", label: "Timesheet" },
                    { to: "/profile", label: "Profile" },
                ].map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={handleNavClick}
                        className={({ isActive }) => "sidebar-nav-item" + (isActive ? " active" : "")}
                    >
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-section">
                <span className="sidebar-section-label">projects</span>
                {projects.length === 0 && (
                    <p className="sidebar-empty">No Projects yet — click Refresh</p>
                )}
                {projects.map((p) => (
                    <div key={p.id} className="sidebar-project">
                        <span className="sidebar-project-key">{p.jiraProjectKey}</span>
                        <span className="sidebar-project-name">{p.projectName}</span>
                    </div>
                ))}
            </div>

            <div className="sidebar-bottom">
                <div className="sidebar-sync">
                    <span className="sidebar-sync-dot" />
                    {user?.last_synced_at
                        ? `Synced ${timeAgo(user.last_synced_at)}`
                        : "Not synced yet"}
                    <span className={`topbar-refresh ${syncing ? "topbar-refresh--syncing" : ""}`}
                        onClick={!syncing ? onSync : undefined} title="Refresh data">↻</span>
                </div>
                <div className="sidebar-theme-toggle">
                    <button className={`theme-btn ${theme === "light" ? "active" : ""}`} onClick={()=>theme === "dark" && toggleTheme()}>light</button>
                    <button className={`theme-btn ${theme === "dark" ? "active" : ""}`} onClick={()=>theme === "light" && toggleTheme()}>dark</button>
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