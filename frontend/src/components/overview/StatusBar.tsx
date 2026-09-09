import "./StatusBar.css"

interface StatusBarProps {
    todo: number
    inProgress: number
    inReview: number
    qa: number
    done: number
    height?: number
}


export default function StatusBar({ todo, inProgress, inReview, qa, done, height = 12 }: StatusBarProps) {
    const total = todo + inProgress + inReview + qa + done;

    if (total === 0) {
        return (
            <div className="status-bar-empty"
                style={{ height, borderRadius: height / 2 }}
            />
        )
    }


    const todoPct = (todo / total) * 100;
    const inProgressPct = (inProgress / total) * 100;
    const inReviewPct = (inReview / total) * 100;
    const qaPct = (qa / total) * 100;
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
                    title={`In Progress: ${inProgress}`} />
            )}
            {inReviewPct > 0 && (
                <div className="status-bar-segment"
                    style={{ width: `${inReviewPct}%`, background: "var(--inreview)" }}
                    title={`In Review: ${inReview}`} />
            )}
            {qaPct > 0 && (
                <div className="status-bar-segment"
                    style={{ width: `${qaPct}%`, background: "var(--qa)" }}
                    title={`QA: ${qa}`} />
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