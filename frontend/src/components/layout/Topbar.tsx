import "./Topbar.css"

interface TopbarProps {
    title: string
    lastSyncedAt?: string
    onSync: () => void
    syncing: boolean
}

export default function Topbar({ title, lastSyncedAt, onSync, syncing }: TopbarProps) {

    const timeAgo = (iso: string) => {
        const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
        if (diff < 1) return "just now"
        if (diff < 60) return `${diff}m ago`
        return `${Math.floor(diff / 60)}h ago`
    }

    return (
        <header className="topbar">
            <span className="topbar-title">{title}</span>
            <div className="topbar-right">
                {
                    lastSyncedAt && (
                        <span className="topbar-synced">synced {timeAgo(lastSyncedAt)}</span>
                    )
                }
                <button className="topbar-btn" onClick={onSync} disabled={syncing} >
                    {syncing ? "Syncing..." : "Refresh"}
                </button>
            </div>
        </header>
    )
}