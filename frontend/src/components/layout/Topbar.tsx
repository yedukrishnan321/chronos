import "./Topbar.css"

interface TopbarProps {
    title: string
    lastSyncedAt?: string
    onSync: () => void
    syncing: boolean
    onMenuClick?: () => void
}

export default function Topbar({ title, lastSyncedAt, onSync, syncing, onMenuClick }: TopbarProps) {

    const timeAgo = (iso: string) => {
        const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
        if (diff < 1) return "just now"
        if (diff < 60) return `${diff}m ago`
        return `${Math.floor(diff / 60)}h ago`
    }

    return (
        <header className="topbar">
            <div className="topbar-left">
                <button className="topbar-hamburger" onClick={onMenuClick} aria-label="Open menu">
                    <span />
                    <span />
                    <span />
                </button>
                <span className="topbar-title">{title}</span>
            </div>
            <div className="topbar-right">
                <span className={`topbar-refresh ${syncing ? "topbar-refresh--syncing" : ""}`}
                        onClick={!syncing ? onSync : undefined} title="Refresh data">↻</span>
                {
                    lastSyncedAt && (
                        <span className="topbar-synced">synced {timeAgo(lastSyncedAt)}</span>
                    )
                }
            </div>
        </header>
    )
}