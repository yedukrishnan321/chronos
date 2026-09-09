import "./OverviewPage.css"
import StatusBar from "../components/overview/StatusBar"
import ProjectsTable from "../components/overview/ProjectsTable"
import StatCard from "../components/overview/StatCard"
import TimeChart from "../components/overview/TimeChart"
import Clock from "../components/overview/Clock"


interface OverviewPageProps {
    user: any
    stats: any
    projects: any[]
    time: any
}

function greeting(): string {
    const h = new Date().getHours()
    if (h < 12) return "Good morning"
    if (h < 17) return "Good afternoon"
    return "Good evening"
}

function todayLabel(): string {
    return new Date().toLocaleDateString("en-US", {
        weekday: "long", month: "long", day: "numeric"
    })
}

export default function OverviewPage({ user, stats, projects, time }: OverviewPageProps) {

    if (!stats) {
        return <div className="overview-loading">Loading overview...</div>
    }

    const firstName = user?.username?.split(" ")[0] ?? "there"
    const totalOpen = (stats.todo ?? 0) + (stats.inProgress ?? 0) + (stats.inReview ?? 0) + (stats.qa ?? 0)
    const totalAll = totalOpen + (stats.done ?? 0)

    const legendItems = [
        { color: "var(--todo)", label: "To Do", count: stats.todo },
        { color: "var(--inprogress)", label: "In Progress", count: stats.inProgress },
        { color: "var(--inreview)", label: "In Review", count: stats.inReview },
        { color: "var(--qa)", label: "QA", count: stats.qa },
        { color: "var(--done)", label: "Done", count: stats.done },
    ]

    return (
        <div className="overview-page">
            <div className="overview-greeting">
                <div>
                    <h2>{greeting()}, {firstName}</h2>
                    <p className="overview-subtitle">
                        {todayLabel()}. {totalOpen} open tickets across {stats.ProjectCount ?? 0} projects
                    </p>
                </div>
                <Clock />
            </div>

            <div className="overview-cards">
                <StatCard label="open" count={stats.todo} />
                <StatCard label="inProgress" count={stats.inProgress} />
                <StatCard label="inReview" count={stats.inReview} />
                <StatCard label="qa" count={stats.qa} />
                <StatCard label="done" count={stats.done} />
            </div>


            <div className="overview-breakdown">
                <div className="overview-breakdown-header">
                    <span className="overview-breakdown-title">Status Breakdown</span>
                    <span className="overview-breakdown-sub">across {totalAll} tickets</span>
                </div>
                <StatusBar todo={stats.todo ?? 0} inProgress={stats.inProgress ?? 0} inReview={stats.inReview ?? 0} qa={stats.qa ?? 0} done={stats.done ?? 0} />
                <div className="overview-legend">
                    {
                        legendItems.map((item) => (
                            <div key={item.label} className="overview-legend-item">
                                <div
                                    className="overview-legend-dot"
                                    style={{ background: item.color }}
                                />
                                {/* label and count together — no line break between them */}
                                <span>{item.label} {item.count}</span>
                            </div>
                        ))
                    }
                </div>
            </div>
            <div className="overview-bottom">
                <ProjectsTable projects={projects} />
                {time && <TimeChart data={time} />}
            </div>
        </div>
    )
}