import "./timesheetComponent.css"

interface TimesheetHeaderProps {
    from:string
    to:string
}

export default function TimesheetHeader({from,to}:TimesheetHeaderProps ) {
    return(
        <div className="timesheet-header">
            <div className="timesheet-title-row">
                <h1 className="timesheet-title">Timesheet</h1>
                <span className="timesheet-date-range">{from} → {to}</span>
            </div>
        </div>
    )
}