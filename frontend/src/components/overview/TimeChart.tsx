import "./TimeChart.css"

interface DayEntry{
    date: string
    label:string
    seconds:number
    formatted:string
    isToday: boolean
}

interface TimeChartProps{
    data: {
        totalFormatted: string
        avgWeekWorkTime: string
        perDay: DayEntry[]
    }
}


export default function TimeChart({data}: TimeChartProps){
    // console.log(data.perDay)
    const maxSeconds = Math.max(...data.perDay.map(d=>d.seconds),1)
    return (
        <div className="time-chart">
            <div className="time-chart-header">
                <span className="time-chart-label">Time Logged - last 7 days</span>
                <span className="time-chart-total">{data.totalFormatted}</span>
            </div>

            <div className="time-chart-bars">
                {data.perDay.map((day)=>{
                     const heightPct = day.seconds > 0 ? (day.seconds/maxSeconds)*100 : 0
                     return(
                        <div key={day.date} className="time-chart-col">
                            <div className="time-chart-bar-wrap">
                                <div className={`time-chart-bar${day.isToday ? " today" : ""}`}
                                    style={{ height: `${heightPct}%`, minHeight: day.seconds > 0 ? 4 : 0 }}
                                    title={day.formatted} />
                            </div>
                            <span className={`time-chart-day-label${day.isToday ? " today" : ""}`}>{day.label}</span>
                        </div>
                     )
                })}
            </div>
            <div className="time-chart-footer">
                avg/weekday{" "}
                <strong>{data.avgWeekWorkTime}</strong>
            </div>

        </div>
    )
}