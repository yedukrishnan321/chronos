import StatCard from "../overview/StatCard"


import type { TimesheetStats as IStats } from "./types"

interface TimesheetStatsProps  {
    stats: IStats
    range: string
}

export default function TimesheetStats({ stats,range }: TimesheetStatsProps ) {

    return (
        <div className="timesheet-cards">
            <StatCard label="Total" count={stats.totalFormatted} subText={`last ${range} days`}  />
            {/* subText={`last ${range} days`} */}
            <StatCard label="Avg / Weekday" count={stats.avgWeekday} subText={range === "7"? "5 working days": range === "14"? "10 working days": "22 working days"}/>
            {/* subText={range === "7"? "5 working days": range === "14"? "10 working days": "22 working days"} */}
            <StatCard label="Tickets" count={stats.ticketCount} />
            <StatCard label="Projects" count={stats.projectCount} />
        </div>
    )
}


