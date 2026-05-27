import { useEffect, useState } from "react"
import api from "../api/axios";
import TimesheetHeader from "../components/timesheet-components/TimesheetHeader";
import TimesheetStats from "../components/timesheet-components/TimesheetStats";
import TimesheetFilters from "../components/timesheet-components/TimesheetFilters";
import TimesheetTable from "../components/timesheet-components/TimesheetTable";

export default function TimesheetPage() {


    const [data, setData] = useState<any>();
    const [loading, setLoading] = useState(true)
    const [range, setRange] = useState("14")
    const [projectId, setProjectId] = useState("all")
    const [projects, setProjects] = useState<any[]>([])

    useEffect(() => {
        api.get("/projects")
            .then(r => setProjects(r.data))
            .catch(() => { })
    }, [])

    useEffect(() => {
        loadTimesheet()
    }, [range, projectId])

    const loadTimesheet = async () => {
        setLoading(true)
        const res = await api.get("/timesheet", {
            params: { range, projectId }
        })
        setData(res.data)
        setLoading(false)
    }



    if (loading) return <div>Loading...</div>
    if (!data) return <div>No data</div>


    const { dateRange } = data;
    const { stats, dailyTotals, groups } = dateRange

    return (
        <div className="timesheet-page">
            <TimesheetHeader from={dateRange.from} to={dateRange.to} />

            <TimesheetStats stats={stats} range={range}/>
            <TimesheetFilters range={range} setRange={setRange} projectId={projectId} setProjectId={setProjectId} projects={projects} />
            <TimesheetTable groups={groups} days={dateRange.days} dailyTotals={dailyTotals} />

        </div>
    )
}
