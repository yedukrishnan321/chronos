import StatusBar from "./StatusBar"
import "./ProjectsTable.css"

interface Project {
    id: string
    jiraProjectKey: string
    projectName: string
    distribution: {
        todo: number
        inProgress: number
        inReview: number
        qa: number
        done: number
    }
    ticketCount: number
    timeThisWeek: {
        seconds: number
        formatted: string
    }
}


export default function ProjectsTable({projects}: {projects:Project[]}) {
    return (
        <div className="projects-table-wrap">
            <div className="projects-table-header">
                <span className="projects-table-title">
                    Projects
                    <span className="projects-table-count">{projects.length} active</span>
                </span>
            </div>

            <table className="projects-table">
                <thead>
                    <tr>
                        <th style={{width:60}}>Key</th>
                        <th>Name</th>
                        <th>Distribution</th>
                        <th className="right" style={{ width: 60 }}>Count</th>
                        <th className="right" style={{ width: 80 }}>Time/Week</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map((p)=>(
                        <tr key={p.id}>
                            <td><span className="proj-key-badge">{p.jiraProjectKey}</span></td>
                            <td className="proj-name-cell">{p.projectName}</td>
                            <td className="proj-dist-cell">
                                <StatusBar todo={p.distribution.todo} inProgress={p.distribution.inProgress} inReview={p.distribution.inReview} qa={p.distribution.qa} done={p.distribution.done} height={8} />
                            </td>
                            <td className="proj-count-cell">{p.ticketCount}</td>
                            <td className="proj-time-cell">
                                {p.timeThisWeek.seconds > 0? p.timeThisWeek.formatted : "-"}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}