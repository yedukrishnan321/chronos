// export default function TimesheetPage(){
//     return(
//         <div>
//             <h2>TimesheetPage</h2>
//         </div>
//     )
// }


// import { useState, useEffect } from "react"
// import api from "../api/axios"
// import "./TimesheetPage.css"

// // ── types matching backend response ──────────────────────
// interface DailySeconds { [date: string]: number }

// interface TicketRow {
//   ticketId:     string
//   issueKey:     string
//   title:        string
//   status:       string
//   dailySeconds: DailySeconds
//   totalSeconds: number
// }

// interface Group {
//   projectId:   string
//   projectKey:  string
//   projectName: string
//   tickets:     TicketRow[]
// }

// interface TimesheetData {
//   dateRange: { from: string; to: string; days: string[] }
//   stats: {
//     totalSeconds:   number
//     totalFormatted: string
//     avgWeekday:     string
//     ticketCount:    number
//     projectCount:   number
//     projectKeys:    string[]
//   }
//   dailyTotals: DailySeconds
//   groups:      Group[]
// }

// // ── helper: seconds → "3h" or "1h 30m" or "." ────────────
// function fmtSec(s: number): string {
//   if (!s || s === 0) return "."
//   const h = Math.floor(s / 3600)
//   const m = Math.floor((s % 3600) / 60)
//   return m > 0 ? `${h}h ${m}m` : `${h}h`
// }

// // ── helper: "2026-05-22" → "22" and day name ─────────────
// function dayInfo(dateStr: string): { num: string; name: string; isToday: boolean } {
//   const d    = new Date(dateStr + "T00:00:00")
//   const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
//   const today = new Date().toISOString().split("T")[0]
//   return {
//     num:     String(d.getDate()),
//     name:    days[d.getDay()],
//     isToday: dateStr === today,
//   }
// }

// // ── status dot color ──────────────────────────────────────
// function statusColor(status: string): string {
//   if (status === "IN_PROGRESS") return "var(--inprogress)"
//   if (status === "DONE")        return "var(--done)"
//   return "var(--todo)"
// }

// // ── range options ─────────────────────────────────────────
// const RANGE_OPTIONS = [
//   { label: "Last 7 days",  value: "7"  },
//   { label: "Last 14 days", value: "14" },
//   { label: "Last 30 days", value: "30" },
// ]

// export default function TimesheetPage() {
//   const [data,      setData]      = useState<TimesheetData | null>(null)
//   const [loading,   setLoading]   = useState(true)
//   const [range,     setRange]     = useState("14")
//   const [projectId, setProjectId] = useState("all")
//   const [projects,  setProjects]  = useState<any[]>([])

//   // which project groups are collapsed
//   // by default all expanded
//   const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

//   // load available projects for filter dropdown
//   useEffect(() => {
//     api.get("/projects").then(r => setProjects(r.data)).catch(() => {})
//   }, [])

//   // load timesheet data when range or project changes
//   useEffect(() => {
//     loadTimesheet()
//   }, [range, projectId])

//   const loadTimesheet = async () => {
//     setLoading(true)
//     try {
//       const res = await api.get("/timesheet", {
//         params: { range, projectId }
//       })
//       setData(res.data)
//     } catch (e) {
//       console.error("timesheet error", e)
//     } finally {
//       setLoading(false)
//     }
//   }

//   // toggle collapse for a project group
//   const toggleCollapse = (projectId: string) => {
//     setCollapsed(prev => {
//       const next = new Set(prev)
//       if (next.has(projectId)) next.delete(projectId)
//       else next.add(projectId)
//       return next
//     })
//   }

//   if (loading) {
//     return <div className="timesheet-loading">Loading timesheet...</div>
//   }

//   if (!data) {
//     return <div className="timesheet-loading">No data available.</div>
//   }

//   const { dateRange, stats, dailyTotals, groups } = data
//   const days = dateRange.days

//   return (
//     <div className="timesheet-page">

//       {/* ── header ── */}
//       <div className="timesheet-header">
//         <div className="timesheet-title-row">
//           <h1 className="timesheet-title">Timesheet</h1>
//           <span className="timesheet-date-range">
//             {dateRange.from} → {dateRange.to}
//           </span>
//         </div>
//       </div>

//       {/* ── stat cards ── */}
//       <div className="timesheet-cards">
//         <div className="ts-card">
//           <span className="ts-card-label">Total</span>
//           <span className="ts-card-value">{stats.totalFormatted}</span>
//           <span className="ts-card-sub">last {range} days</span>
//         </div>
//         <div className="ts-card">
//           <span className="ts-card-label">Avg / weekday</span>
//           <span className="ts-card-value">{stats.avgWeekday}</span>
//           <span className="ts-card-sub">{range === "7" ? "5" : range === "14" ? "10" : "22"} working days</span>
//         </div>
//         <div className="ts-card">
//           <span className="ts-card-label">Tickets</span>
//           <span className="ts-card-value">{stats.ticketCount}</span>
//           <span className="ts-card-sub">worked in range</span>
//         </div>
//         <div className="ts-card">
//           <span className="ts-card-label">Projects</span>
//           <span className="ts-card-value">{stats.projectCount}</span>
//           <span className="ts-card-sub">
//             {stats.projectKeys.join(", ") || "–"}
//           </span>
//         </div>
//       </div>

//       {/* ── filters ── */}
//       <div className="timesheet-filters">

//         {/* range selector */}
//         <div className="ts-filter">
//           <span className="ts-filter-label">Range:</span>
//           <select
//             value={range}
//             onChange={e => setRange(e.target.value)}
//           >
//             {RANGE_OPTIONS.map(o => (
//               <option key={o.value} value={o.value}>{o.label}</option>
//             ))}
//           </select>
//         </div>

//         {/* project filter */}
//         <div className="ts-filter">
//           <span className="ts-filter-label">Project:</span>
//           <select
//             value={projectId}
//             onChange={e => setProjectId(e.target.value)}
//           >
//             <option value="all">All</option>
//             {projects.map(p => (
//               <option key={p.id} value={p.id}>
//                 {p.jira_project_key ?? p.jiraProjectKey}
//               </option>
//             ))}
//           </select>
//         </div>

//       </div>

//       {/* ── table ── */}
//       {groups.length === 0 ? (
//         <div className="timesheet-empty">
//           <p>No time logged in this range.</p>
//           <p style={{ fontSize: 12, color: "var(--text-light)" }}>
//             Try a wider range or sync your data.
//           </p>
//         </div>
//       ) : (
//         <div className="timesheet-table-wrap">
//           <table className="timesheet-table">

//             {/* ── column headers ── */}
//             <thead>
//               <tr>
//                 <th className="th-ticket">Ticket</th>
//                 {days.map(day => {
//                   const { num, name, isToday } = dayInfo(day)
//                   return (
//                     <th
//                       key={day}
//                       className={`th-day ${isToday ? "today" : ""}`}
//                     >
//                       <span className="th-day-name">{name}</span>
//                       {num}
//                     </th>
//                   )
//                 })}
//               </tr>
//             </thead>

//             <tbody>
//               {groups.map(group => {
//                 const isCollapsed = collapsed.has(group.projectId)

//                 return (
//                   <>
//                     {/* ── project group header row ── */}
//                     <tr
//                       key={`group-${group.projectId}`}
//                       className="tr-project"
//                       onClick={() => toggleCollapse(group.projectId)}
//                     >
//                       <td>
//                         <div className="td-project-name">
//                           {/* collapse arrow */}
//                           <span className={`project-collapse-icon ${isCollapsed ? "collapsed" : ""}`}>
//                             ▼
//                           </span>
//                           {/* project key badge */}
//                           <span className="project-key-badge">
//                             {group.projectKey}
//                           </span>
//                           {/* project name */}
//                           <span className="project-name-text">
//                             {group.projectName}
//                           </span>
//                         </div>
//                       </td>
//                       {/* empty cells for date columns */}
//                       {days.map(day => (
//                         <td key={day} className="td-project-day" />
//                       ))}
//                     </tr>

//                     {/* ── ticket rows (hidden when collapsed) ── */}
//                     {!isCollapsed && group.tickets.map(ticket => (
//                       <tr key={ticket.ticketId} className="tr-ticket">

//                         {/* ticket info cell */}
//                         <td>
//                           <div className="td-ticket-info">
//                             <span className="ticket-key-badge">
//                               {ticket.issueKey}
//                             </span>
//                             <span
//                               className="ticket-status-dot"
//                               style={{ background: statusColor(ticket.status) }}
//                             />
//                             <span
//                               className="ticket-title-text"
//                               title={ticket.title}
//                             >
//                               {ticket.title}
//                             </span>
//                           </div>
//                         </td>

//                         {/* one cell per day */}
//                         {days.map(day => {
//                           const { isToday } = dayInfo(day)
//                           const secs        = ticket.dailySeconds[day] ?? 0
//                           const hasTime     = secs > 0

//                           return (
//                             <td
//                               key={day}
//                               className={`td-time ${hasTime ? "has-time" : "no-time"} ${isToday ? "today-col" : ""}`}
//                             >
//                               {fmtSec(secs)}
//                             </td>
//                           )
//                         })}
//                       </tr>
//                     ))}
//                   </>
//                 )
//               })}

//               {/* ── daily total row ── */}
//               <tr className="tr-total">
//                 <td className="td-total-label">Σ Daily Total</td>
//                 {days.map(day => {
//                   const total = dailyTotals[day] ?? 0
//                   return (
//                     <td
//                       key={day}
//                       className={`td-total-time ${total === 0 ? "no-time" : ""}`}
//                     >
//                       {fmtSec(total)}
//                     </td>
//                   )
//                 })}
//               </tr>

//             </tbody>
//           </table>
//         </div>
//       )}

//     </div>
//   )
// }



//////////////////////////////////////////////////////////////////////////////////////////////

//TimesheetTable


// import React from "react"

// interface Props {
//   groups: any[]
//   days: string[]
//   dailyTotals: Record<string, number>
//   collapsed: Set<string>
//   toggleCollapse: (id: string) => void
//   fmtSec: (s: number) => string
//   dayInfo: (dateStr: string) => { num: string; name: string; isToday: boolean }
//   statusColor: (status: string) => string
// }

// export default function TimesheetTable({
//   groups,
//   days,
//   dailyTotals,
//   collapsed,
//   toggleCollapse,
//   fmtSec,
//   dayInfo,
//   statusColor,
// }: Props) {
//   return (
//     <div className="timesheet-table-wrap">

//       {groups.length === 0 ? (
//         <div className="timesheet-empty">
//           <p>No time logged in this range.</p>
//           <p style={{ fontSize: 12, color: "var(--text-light)" }}>
//             Try a wider range or sync your data.
//           </p>
//         </div>
//       ) : (
//         <table className="timesheet-table">

//           {/* ── HEADER ── */}
//           <thead>
//             <tr>
//               <th className="th-ticket">Ticket</th>

//               {days.map(day => {
//                 const { num, name, isToday } = dayInfo(day)

//                 return (
//                   <th
//                     key={day}
//                     className={`th-day ${isToday ? "today" : ""}`}
//                   >
//                     <span className="th-day-name">{name}</span>
//                     {num}
//                   </th>
//                 )
//               })}
//             </tr>
//           </thead>

//           <tbody>

//             {/* ── PROJECT + TICKETS ── */}
//             {groups.map(group => {
//               const isCollapsed = collapsed.has(group.projectId)

//               return (
//                 <React.Fragment key={group.projectId}>

//                   {/* PROJECT ROW */}
//                   <tr
//                     className="tr-project"
//                     onClick={() => toggleCollapse(group.projectId)}
//                   >
//                     <td>
//                       <div className="td-project-name">
//                         <span
//                           className={`project-collapse-icon ${
//                             isCollapsed ? "collapsed" : ""
//                           }`}
//                         >
//                           ▼
//                         </span>

//                         <span className="project-key-badge">
//                           {group.projectKey}
//                         </span>

//                         <span className="project-name-text">
//                           {group.projectName}
//                         </span>
//                       </div>
//                     </td>

//                     {days.map(day => (
//                       <td key={day} className="td-project-day" />
//                     ))}
//                   </tr>

//                   {/* TICKET ROWS */}
//                   {!isCollapsed &&
//                     group.tickets.map((ticket: any) => (
//                       <tr key={ticket.ticketId} className="tr-ticket">

//                         {/* Ticket info */}
//                         <td>
//                           <div className="td-ticket-info">

//                             <span className="ticket-key-badge">
//                               {ticket.issueKey}
//                             </span>

//                             <span
//                               className="ticket-status-dot"
//                               style={{
//                                 background: statusColor(ticket.status),
//                               }}
//                             />

//                             <span
//                               className="ticket-title-text"
//                               title={ticket.title}
//                             >
//                               {ticket.title}
//                             </span>

//                           </div>
//                         </td>

//                         {/* DAILY CELLS */}
//                         {days.map(day => {
//                           const { isToday } = dayInfo(day)
//                           const secs = ticket.dailySeconds[day] ?? 0
//                           const hasTime = secs > 0

//                           return (
//                             <td
//                               key={day}
//                               className={`td-time ${
//                                 hasTime ? "has-time" : "no-time"
//                               } ${isToday ? "today-col" : ""}`}
//                             >
//                               {fmtSec(secs)}
//                             </td>
//                           )
//                         })}
//                       </tr>
//                     ))}
//                 </React.Fragment>
//               )
//             })}

//             {/* ── TOTAL ROW ── */}
//             <tr className="tr-total">
//               <td className="td-total-label">Σ Daily Total</td>

//               {days.map(day => {
//                 const total = dailyTotals[day] ?? 0

//                 return (
//                   <td
//                     key={day}
//                     className={`td-total-time ${
//                       total === 0 ? "no-time" : ""
//                     }`}
//                   >
//                     {fmtSec(total)}
//                   </td>
//                 )
//               })}
//             </tr>

//           </tbody>
//         </table>
//       )}
//     </div>
//   )
// }













//TimesheetStats



// shows 4 stat cards: total, avg/weekday, tickets, projects
// receives: stats object + current range

// import { TimesheetStats as IStats } from "../types"

// interface TimesheetStatsProps {
//   stats: IStats
//   range: string  // "7" | "14" | "30" — for subtitle
// }

// export default function TimesheetStats({ stats, range }: TimesheetStatsProps) {

//   // working days count based on range
//   const workingDays =
//     range === "7"  ? "5"  :
//     range === "14" ? "10" : "22"

//   return (
//     <div className="timesheet-cards">

//       {/* total time */}
//       <div className="ts-card">
//         <span className="ts-card-label">Total</span>
//         <span className="ts-card-value">{stats.totalFormatted}</span>
//         <span className="ts-card-sub">last {range} days</span>
//       </div>

//       {/* avg per weekday */}
//       <div className="ts-card">
//         <span className="ts-card-label">Avg / weekday</span>
//         <span className="ts-card-value">{stats.avgWeekday}</span>
//         <span className="ts-card-sub">{workingDays} working days</span>
//       </div>

//       {/* tickets worked */}
//       <div className="ts-card">
//         <span className="ts-card-label">Tickets</span>
//         <span className="ts-card-value">{stats.ticketCount}</span>
//         <span className="ts-card-sub">worked in range</span>
//       </div>

//       {/* projects */}
//       <div className="ts-card">
//         <span className="ts-card-label">Projects</span>
//         <span className="ts-card-value">{stats.projectCount}</span>
//         <span className="ts-card-sub">
//           {stats.projectKeys.join(", ") || "–"}
//         </span>
//       </div>

//     </div>
//   )
// }







///////////////////////////////////////////////////////////////
//timesheetable 

// // interface Props {
// //     groups:any[]
// //     days:string[]
// //     dailyTotals
// //     collapsed
// //     toggleCollapse

// // }


// // export default function TimesheetTable(){
// //     return (
// //         <>
// //         </>
// //     )
// // }

// import React from "react"

// interface Props {
//   groups: any[]
//   days: string[]
//   dailyTotals: Record<string, number>
//   collapsed: Set<string>
//   toggleCollapse: (id: string) => void
//   fmtSec: (s: number) => string
//   dayInfo: (dateStr: string) => { num: string; name: string; isToday: boolean }
//   statusColor: (status: string) => string
// }

// export default function TimesheetTable({
//   groups,
//   days,
//   dailyTotals,
//   collapsed,
//   toggleCollapse,
//   fmtSec,
//   dayInfo,
//   statusColor,
// }: Props) {
//   return (
//     <div className="timesheet-table-wrap">

//       {groups.length === 0 ? (
//         <div className="timesheet-empty">
//           <p>No time logged in this range.</p>
//           <p style={{ fontSize: 12, color: "var(--text-light)" }}>
//             Try a wider range or sync your data.
//           </p>
//         </div>
//       ) : (
//         <table className="timesheet-table">

//           {/* ── HEADER ── */}
//           <thead>
//             <tr>
//               <th className="th-ticket">Ticket</th>

//               {days.map(day => {
//                 const { num, name, isToday } = dayInfo(day)

//                 return (
//                   <th
//                     key={day}
//                     className={`th-day ${isToday ? "today" : ""}`}
//                   >
//                     <span className="th-day-name">{name}</span>
//                     {num}
//                   </th>
//                 )
//               })}
//             </tr>
//           </thead>

//           <tbody>

//             {/* ── PROJECT + TICKETS ── */}
//             {groups.map(group => {
//               const isCollapsed = collapsed.has(group.projectId)

//               return (
//                 <React.Fragment key={group.projectId}>

//                   {/* PROJECT ROW */}
//                   <tr
//                     className="tr-project"
//                     onClick={() => toggleCollapse(group.projectId)}
//                   >
//                     <td>
//                       <div className="td-project-name">
//                         <span
//                           className={`project-collapse-icon ${
//                             isCollapsed ? "collapsed" : ""
//                           }`}
//                         >
//                           ▼
//                         </span>

//                         <span className="project-key-badge">
//                           {group.projectKey}
//                         </span>

//                         <span className="project-name-text">
//                           {group.projectName}
//                         </span>
//                       </div>
//                     </td>

//                     {days.map(day => (
//                       <td key={day} className="td-project-day" />
//                     ))}
//                   </tr>

//                   {/* TICKET ROWS */}
//                   {!isCollapsed &&
//                     group.tickets.map((ticket: any) => (
//                       <tr key={ticket.ticketId} className="tr-ticket">

//                         {/* Ticket info */}
//                         <td>
//                           <div className="td-ticket-info">

//                             <span className="ticket-key-badge">
//                               {ticket.issueKey}
//                             </span>

//                             <span
//                               className="ticket-status-dot"
//                               style={{
//                                 background: statusColor(ticket.status),
//                               }}
//                             />

//                             <span
//                               className="ticket-title-text"
//                               title={ticket.title}
//                             >
//                               {ticket.title}
//                             </span>

//                           </div>
//                         </td>

//                         {/* DAILY CELLS */}
//                         {days.map(day => {
//                           const { isToday } = dayInfo(day)
//                           const secs = ticket.dailySeconds[day] ?? 0
//                           const hasTime = secs > 0

//                           return (
//                             <td
//                               key={day}
//                               className={`td-time ${
//                                 hasTime ? "has-time" : "no-time"
//                               } ${isToday ? "today-col" : ""}`}
//                             >
//                               {fmtSec(secs)}
//                             </td>
//                           )
//                         })}
//                       </tr>
//                     ))}
//                 </React.Fragment>
//               )
//             })}

//             {/* ── TOTAL ROW ── */}
//             <tr className="tr-total">
//               <td className="td-total-label">Σ Daily Total</td>

//               {days.map(day => {
//                 const total = dailyTotals[day] ?? 0

//                 return (
//                   <td
//                     key={day}
//                     className={`td-total-time ${
//                       total === 0 ? "no-time" : ""
//                     }`}
//                   >
//                     {fmtSec(total)}
//                   </td>
//                 )
//               })}
//             </tr>

//           </tbody>
//         </table>
//       )}
//     </div>
//   )
// }
