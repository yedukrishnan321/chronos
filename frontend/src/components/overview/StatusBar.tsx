import "./StatusBar.css"

interface StatusBarProps {
    todo: number
    inprogress: number
    done: number
    height?: number
}


export default function SatusBar({ todo, inprogress, done, height = 12 }: StatusBarProps) {
    const total = todo + inprogress + done;

    if (total === 0) {
        return (
            <div className="status-bar-empty"
                style={{ height, borderRadius: height / 2 }} />
        )
    }


    const todoPct = (todo / total) * 100;
    const inProgressPct = (inprogress / total) * 100;
    const donePct = (done / total) * 100;

    return (
        <div className="status-bar" style={{ height, borderRadius: height / 2 }}>
            {todoPct > 0 && (
                <div className="status-bar-segment"
                    style={{ width: `${todoPct}%`, background: "var(--todo)" }}
                    title={`Todo: ${todo}`} />
            )}
            {inProgressPct > 0 && (
                <div className="status-bar-segment"
                    style={{ width: `${inProgressPct}%`, background: "var(--inprogress)" }}
                    title={`In Progress: ${inprogress}`} />
            )}
            {donePct > 0 && (
                <div
                    className="status-bar-segment"
                    style={{ width: `${donePct}%`, background: "var(--done)" }}
                    title={`Done: ${done}`}
                />
            )}
        </div>
    )
}