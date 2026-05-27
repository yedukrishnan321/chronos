
import "./timesheetComponent.css"

const RANGE_OPTIONS = [
    {
        label: "Last 7 days",
        value: "7"
    },
    {
        label: "Last 14 days",
        value: "14"
    },
    {
        label: "Last 30 days",
        value: "30"
    }
]

interface TimesheetFiltersProps {
    range: string
    projectId: string
    projects: any[]
    setRange: (v: string) => void
    setProjectId: (v: string) => void
    
}

export default function TimesheetFilters({ range, projectId, projects, setRange, setProjectId }: TimesheetFiltersProps) {
    return (
        <div className="timesheet-filters">
            <div className="ts-filter">
                <span>Range:</span>
                <select value={range} onChange={e => setRange(e.target.value)}>
                    {RANGE_OPTIONS.map((op) => (
                        <option key={op.value} value={op.value}>{op.label}</option>
                    ))}
                </select>
            </div>

            <div className="ts-filter">
                <span>Projects:</span>
                <select value={projectId} onChange={(e)=>setProjectId(e.target.value)} >
                    <option value="all">All</option>
                    {
                        projects.map(p=>(
                            <option key={p.id} value={p.id}>{p.jira_project_key}</option>
                        ))
                    }
                </select>
            </div>
        </div>
    )
}