import "./timesheetComponent.css"
import { useState } from "react"
import { statusColor, type Group, type DailySeconds, dayInfo } from "./types"
import React from "react"


interface TimesheetTableProps {
    days: string[]       // ["2026-05-14", ...]
    groups: Group[]        // projects with their tickets
    dailyTotals: DailySeconds   // { "2026-05-22": 43200 }
}

export default function TimesheetTable({ days, groups, dailyTotals }: TimesheetTableProps) {

    // tracks which project rows are collapsed
    // Set stores projectIds that are collapsed
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

    const toggleCollapse = (id: string) => {
        setCollapsed(prev => {
            const next = new Set(prev)
            // if already collapsed → expand 
            // if expanded → collapse 
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    // no data
    if (groups.length === 0) {
        return (
            <div className="timesheet-empty">
                <p>No time logged in this range.</p>
                <p style={{ fontSize: 12, color: "var(--text-light)" }}>
                    Try a wider range or sync your data.
                </p>
            </div>
        )
    }

    function fmtSec(s: number): string {
        if (!s || s === 0) return "."
        const h = Math.floor(s / 3600)
        const m = Math.floor((s % 3600) / 60)
        return m > 0 ? `${h}h ${m}m` : `${h}h`
    }

    return (
        <div className="timesheet-table-wrap">
            <table className="timesheet-table">
                <thead>
                    <tr>
                        <th className="th-ticket">Ticket</th>
                        {days.map(day => {
                            const { num, name, isToday } = dayInfo(day)
                            return (
                                <th key={day} className={`th-day ${isToday ? "today" : ""}`} >
                                    <span className="th-day-name">{name}</span>
                                    {num}
                                </th>
                            )
                        })}
                        <th className="th-total">Total</th>
                    </tr>
                </thead>

                <tbody>
                    {groups.map(group => {
                        const isCollapsed = collapsed.has(group.projectId)

                        return (
                            // React Fragment with key — needed because we render
                            // multiple rows per group (project row + ticket rows)
                            <React.Fragment key={group.projectId}>
                                <tr className="tr-project" onClick={() => toggleCollapse(group.projectId)}>
                                    <td>
                                        <div className="td-project-name">
                                            <span className={`project-collapse-icon ${isCollapsed ? "collapsed" : ""}`}>
                                                ▼
                                            </span>
                                            <span className="project-key-badge">
                                                {group.projectKey}
                                            </span>
                                            <span className="project-name-text">
                                                {group.projectName}
                                            </span>
                                        </div>
                                    </td>
                                    {/* empty cells — date columns */}
                                    {days.map(day => (
                                        <td key={day} className="td-project-day" />
                                    ))}
                                    <td className="td-project-day" />
                                </tr>


                                {!isCollapsed && group.tickets.map(ticket => (
                                    <tr key={ticket.ticketId} className="tr-ticket">


                                        <td>
                                            <div className="td-ticket-info">
                                                {/* <span className="ticket-key-badge> {ticket.issueKey} </span> */}
                                                <span
                                                    className="ticket-status-dot"
                                                    style={{ background: statusColor(ticket.status) }}
                                                />
                                                <span
                                                    className="ticket-title-text"
                                                    title={ticket.title}
                                                >
                                                    {ticket.title}
                                                </span>
                                            </div>
                                        </td>

                                        {/* one cell per day */}
                                        {days.map(day => {
                                            const { isToday } = dayInfo(day)
                                            const secs = ticket.dailySeconds[day] ?? 0
                                            const hasTime = secs > 0

                                            return (
                                                <td key={day} className={["td-time", hasTime ? "has-time" : "no-time", isToday ? "today-col" : ""].join(" ")}>
                                                    {fmtSec(secs)}
                                                </td>
                                            )
                                        })}
                                        <td className="td-ticket-total">
                                            {fmtSec(ticket.totalSeconds)}
                                        </td>
                                    </tr>
                                ))}

                            </React.Fragment>
                        )
                    })}


                    <tr className="tr-total">
                        <td className="td-total-label">Σ Daily Total</td>
                        {days.map(day => {
                            const total = dailyTotals[day] ?? 0
                            return (
                                <td
                                    key={day}
                                    className={`td-total-time ${total === 0 ? "no-time" : ""}`}
                                >
                                    {fmtSec(total)}
                                </td>
                            )
                        })}
                        {/* <td className="td-project-day"> */}
                            <td className="td-grand-total">
                                {fmtSec(
                                    Object.values(dailyTotals).reduce((sum, s) => sum + s, 0)
                                )}
                            </td>
                        {/* </td> */}
                    </tr>

                </tbody>
            </table>
        </div>
    )
}