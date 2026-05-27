// // import { Injectable } from '@nestjs/common';
// // import { DatabaseService } from 'src/database/database.service';

// // @Injectable()
// // export class TimesheetService {
// //     constructor(private db: DatabaseService){}

// //     async getTimesheet(userId:string, rangeDays: number = 14, prijectId?: string ){

// //         const today = new Date();
// //         today.setHours(23,69,69,999)

// //         const from = new Date(today.getDate() - (rangeDays-1))
// //         from.setHours(0,0,0,0)

// //         const days:string[] = [];
// //         const day = new Date(from)
// //         while(day<= today) {
// //             days.push(day.toISOString().split('T')[0])
// //             day.setDate(day.getDate() + 1)
// //         }

// //         let projQuery:string
// //         let projParams: any[]

// //         if(prijectId && prijectId != "all") {
// //             projQuery = `SELECT id, jira_project_key,jira_project_name FROM projects WHERE user_id = $1 AND id = $2`
// //             projParams = [userId,prijectId]
// //         } else {
// //             projQuery =`SELECT id, jira_project_key, jira_project_name FROM projects WHERE user_id =$1  ORDER BY jira p name ASC`
// //             projParams = [userId]
// //         }

// //         const projRes = await this.db.query(projQuery, projParams)
// //         const projects = projRes.rows

    
// //         const groups: any[] = []
// //         let totalSeconds = 0;

        
// //     }
// // }



// import { Injectable } from '@nestjs/common';
// import { DatabaseService } from 'src/database/database.service';

// @Injectable()
// export class TimesheetService {
//   constructor(private db: DatabaseService) {}

//   async getTimesheet(userId: string, rangeDays: number = 14, projectId?: string) {

//     // ── build date range ──────────────────────────────────
//     const today = new Date()
//     today.setHours(23, 59, 59, 999)

//     const from = new Date()
//     from.setDate(today.getDate() - (rangeDays - 1))
//     from.setHours(0, 0, 0, 0)

//     // array of date strings in range ["2026-04-29", ...]
//     const days: string[] = []
//     const cursor = new Date(from)
//     while (cursor <= today) {
//       days.push(cursor.toISOString().split('T')[0])
//       cursor.setDate(cursor.getDate() + 1)
//     }

//     // ── get projects ──────────────────────────────────────
//     const projQuery = projectId && projectId !== 'all'
//       ? `SELECT id, jira_project_key, jira_project_name
//          FROM projects WHERE user_id = $1 AND id = $2`
//       : `SELECT id, jira_project_key, jira_project_name
//          FROM projects WHERE user_id = $1
//          ORDER BY jira_project_name ASC`

//     const projParams = projectId && projectId !== 'all'
//       ? [userId, projectId]
//       : [userId]

//     const projRes = await this.db.query(projQuery, projParams)
//     const projects = projRes.rows

//     // ── build groups ──────────────────────────────────────
//     const groups: any[] = []
//     let totalSeconds   = 0
//     const ticketIdSet  = new Set<string>()
//     const projectIdSet = new Set<string>()

//     for (const project of projects) {
//       // get all tickets for this project
//       const ticketsRes = await this.db.query(
//         `SELECT id, jira_issue_key, ticket_title, status
//          FROM tickets
//          WHERE user_id = $1 AND project_id = $2
//          ORDER BY jira_issue_key ASC`,
//         [userId, project.id]
//       )

//       const ticketRows: any[] = []

//       for (const ticket of ticketsRes.rows) {
//         // get worklogs for this ticket in date range
//         const wRes = await this.db.query(
//           `SELECT DATE(updated_at) AS day,
//                   SUM(time_spent_second) AS seconds
//            FROM worklogs
//            WHERE user_id = $1
//              AND ticket_id = $2
//              AND updated_at >= $3
//              AND updated_at <= $4
//            GROUP BY DATE(updated_at)`,
//           [userId, ticket.id, from, today]
//         )

//         // build dailySeconds map { "2026-04-29": 7200, ... }
//         const dailySeconds: Record<string, number> = {}
//         let ticketTotal = 0

//         for (const row of wRes.rows) {
//           const dateStr = row.day instanceof Date
//             ? row.day.toISOString().split('T')[0]
//             : row.day
//           dailySeconds[dateStr] = parseInt(row.seconds)
//           ticketTotal += parseInt(row.seconds)
//         }

//         // only include tickets that have time logged in range
//         if (ticketTotal > 0) {
//           ticketRows.push({
//             ticketId:     ticket.id,
//             issueKey:     ticket.jira_issue_key,
//             title:        ticket.ticket_title,
//             status:       ticket.status,
//             dailySeconds,
//             totalSeconds: ticketTotal,
//           })
//           totalSeconds += ticketTotal
//           ticketIdSet.add(ticket.id)
//           projectIdSet.add(project.id)
//         }
//       }

//       // only include projects that have tickets with time
//       if (ticketRows.length > 0) {
//         groups.push({
//           projectId:   project.id,
//           projectKey:  project.jira_project_key,
//           projectName: project.jira_project_name,
//           tickets:     ticketRows,
//         })
//       }
//     }

//     // ── daily totals ──────────────────────────────────────
//     // sum all tickets per day for the bottom row
//     const dailyTotals: Record<string, number> = {}
//     for (const day of days) {
//       let sum = 0
//       for (const group of groups) {
//         for (const ticket of group.tickets) {
//           sum += ticket.dailySeconds[day] ?? 0
//         }
//       }
//       dailyTotals[day] = sum
//     }

//     // ── stats ─────────────────────────────────────────────
//     const workdays = days.filter(d => {
//       const day = new Date(d).getDay()
//       return day !== 0 && day !== 6  // exclude weekends
//     })

//     const avgWeekday = workdays.length > 0
//       ? (totalSeconds / 3600 / workdays.length).toFixed(1)
//       : '0'

//     return {
//       dateRange: {
//         from: days[0],
//         to:   days[days.length - 1],
//         days,
//       },
//       stats: {
//         totalSeconds,
//         totalFormatted: this.fmt(totalSeconds),
//         avgWeekday:     avgWeekday + 'h',
//         ticketCount:    ticketIdSet.size,
//         projectCount:   projectIdSet.size,
//         projectKeys:    groups.map(g => g.projectKey),
//       },
//       dailyTotals,
//       groups,
//     }
//   }

//   private fmt(s: number): string {
//     if (s === 0) return '0h'
//     const h = Math.floor(s / 3600)
//     const m = Math.floor((s % 3600) / 60)
//     return m > 0 ? `${h}h ${m}m` : `${h}h`
//   }
// }




// import { Injectable } from '@nestjs/common';
// import { DatabaseService } from 'src/database/database.service';

// @Injectable()
// export class TimesheetService {
//   constructor(private db: DatabaseService) {}

//   async getTimesheet(
//     userId: string,
//     rangeDays: number = 14,
//     projectId?: string,
//   ) {

//     // ── build date range ──────────────────────────────────
//     const today = new Date()
//     today.setHours(23, 59, 59, 999)

//     const from = new Date()
//     from.setDate(today.getDate() - (rangeDays - 1))
//     from.setHours(0, 0, 0, 0)

//     // array of date strings
//     const days: string[] = []
//     const cursor = new Date(from)

//     while (cursor <= today) {
//       days.push(cursor.toISOString().split('T')[0])
//       cursor.setDate(cursor.getDate() + 1)
//     }

//     // ── get projects ──────────────────────────────────────
//     const projQuery =
//       projectId && projectId !== 'all'
//         ? `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1 AND id = $2`
//         : `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1
//            ORDER BY jira_project_name ASC`

//     const projParams =
//       projectId && projectId !== 'all'
//         ? [userId, projectId]
//         : [userId]

//     const projRes = await this.db.query(projQuery, projParams)
//     const projects = projRes.rows

//     // ── build groups ──────────────────────────────────────
//     const groups: any[] = []

//     let totalSeconds = 0

//     const ticketIdSet = new Set<string>()
//     const projectIdSet = new Set<string>()

//     for (const project of projects) {

//       // get tickets
//       const ticketsRes = await this.db.query(
//         `SELECT id, jira_issue_key, ticket_title, status
//          FROM tickets
//          WHERE user_id = $1
//            AND project_id = $2
//          ORDER BY jira_issue_key ASC`,
//         [userId, project.id]
//       )

//       const ticketRows: any[] = []

//       for (const ticket of ticketsRes.rows) {

//         // get worklogs grouped by work_date
//         const wRes = await this.db.query(
//           `SELECT work_date,
//                   SUM(time_spent_second) AS seconds
//            FROM worklogs
//            WHERE user_id = $1
//              AND ticket_id = $2
//              AND work_date >= $3
//              AND work_date <= $4
//            GROUP BY work_date
//            ORDER BY work_date ASC`,
//           [userId, ticket.id, days[0], days[days.length - 1]]
//         )

//         // initialize all dates with 0
//         const dailySeconds: Record<string, number> = {}

//         for (const day of days) {
//           dailySeconds[day] = 0
//         }

//         let ticketTotal = 0

//         // fill actual values
//         for (const row of wRes.rows) {

//           const dateStr =
//             row.work_date instanceof Date
//               ? row.work_date.toISOString().split('T')[0]
//               : row.work_date

//           const seconds = parseInt(row.seconds)

//           dailySeconds[dateStr] = seconds

//           ticketTotal += seconds
//         }

//         // only include tickets with work
//         if (ticketTotal > 0) {

//           ticketRows.push({
//             ticketId: ticket.id,
//             issueKey: ticket.jira_issue_key,
//             title: ticket.ticket_title,
//             status: ticket.status,
//             dailySeconds,
//             totalSeconds: ticketTotal,
//           })

//           totalSeconds += ticketTotal

//           ticketIdSet.add(ticket.id)
//           projectIdSet.add(project.id)
//         }
//       }

//       // only include projects having logged tickets
//       if (ticketRows.length > 0) {

//         groups.push({
//           projectId: project.id,
//           projectKey: project.jira_project_key,
//           projectName: project.jira_project_name,
//           tickets: ticketRows,
//         })
//       }
//     }

//     // ── daily totals ──────────────────────────────────────
//     const dailyTotals: Record<string, number> = {}

//     for (const day of days) {

//       let sum = 0

//       for (const group of groups) {
//         for (const ticket of group.tickets) {
//           sum += ticket.dailySeconds[day] ?? 0
//         }
//       }

//       dailyTotals[day] = sum
//     }

//     // ── stats ─────────────────────────────────────────────
//     const workdays = days.filter(d => {
//       const day = new Date(d).getDay()
//       return day !== 0 && day !== 6
//     })

//     const avgWeekday =
//       workdays.length > 0
//         ? (totalSeconds / 3600 / workdays.length).toFixed(1)
//         : '0'

//     return {
//       dateRange: {
//         from: days[0],
//         to: days[days.length - 1],
//         days,
//       },

//       stats: {
//         totalSeconds,
//         totalFormatted: this.fmt(totalSeconds),
//         avgWeekday: avgWeekday + 'h',
//         ticketCount: ticketIdSet.size,
//         projectCount: projectIdSet.size,
//         projectKeys: groups.map(g => g.projectKey),
//       },

//       dailyTotals,

//       groups,
//     }
//   }

//   private fmt(s: number): string {

//     if (s === 0) return '0h'

//     const h = Math.floor(s / 3600)
//     const m = Math.floor((s % 3600) / 60)

//     return m > 0
//       ? `${h}h ${m}m`
//       : `${h}h`
//   }
// }







// import { Injectable } from '@nestjs/common';
// import { DatabaseService } from 'src/database/database.service';

// @Injectable()
// export class TimesheetService {
//   constructor(private db: DatabaseService) {}

//   async getTimesheet(
//     userId: string,
//     rangeDays: number = 14,
//     projectId?: string,
//   ) {

//     // ── build date range ──────────────────────────────────
//     const today = new Date()

//     const todayStr = today.toLocaleDateString('en-CA')

//     const todayDate = new Date(todayStr)
//     todayDate.setHours(23, 59, 59, 999)

//     const from = new Date(todayDate)
//     from.setDate(todayDate.getDate() - (rangeDays - 1))
//     from.setHours(0, 0, 0, 0)

//     // array of date strings
//     const days: string[] = []
//     const cursor = new Date(from)

//     while (cursor <= todayDate) {
//       days.push(cursor.toISOString().split('T')[0])
//       cursor.setDate(cursor.getDate() + 1)
//     }

//     // ── get projects ──────────────────────────────────────
//     const projQuery =
//       projectId && projectId !== 'all'
//         ? `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1 AND id = $2`
//         : `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1
//            ORDER BY jira_project_name ASC`

//     const projParams =
//       projectId && projectId !== 'all'
//         ? [userId, projectId]
//         : [userId]

//     const projRes = await this.db.query(projQuery, projParams)
//     const projects = projRes.rows

//     // ── build groups ──────────────────────────────────────
//     const groups: any[] = []

//     let totalSeconds = 0

//     const ticketIdSet = new Set<string>()
//     const projectIdSet = new Set<string>()

//     for (const project of projects) {

//       // get tickets
//       const ticketsRes = await this.db.query(
//         `SELECT id, jira_issue_key, ticket_title, status
//          FROM tickets
//          WHERE user_id = $1
//            AND project_id = $2
//          ORDER BY jira_issue_key ASC`,
//         [userId, project.id]
//       )

//       const ticketRows: any[] = []

//       for (const ticket of ticketsRes.rows) {

//         // get worklogs grouped by work_date
//         const wRes = await this.db.query(
//           `SELECT work_date,
//                   SUM(time_spent_second) AS seconds
//            FROM worklogs
//            WHERE user_id = $1
//              AND ticket_id = $2
//              AND work_date >= $3
//              AND work_date <= $4
//            GROUP BY work_date
//            ORDER BY work_date ASC`,
//           [userId, ticket.id, days[0], days[days.length - 1]]
//         )

//         // initialize all dates with 0
//         const dailySeconds: Record<string, number> = {}

//         for (const day of days) {
//           dailySeconds[day] = 0
//         }

//         let ticketTotal = 0

//         // fill actual values
//         for (const row of wRes.rows) {

//           const dateStr =
//             row.work_date instanceof Date
//               ? row.work_date.toISOString().split('T')[0]
//               : row.work_date

//           const seconds = parseInt(row.seconds)

//           dailySeconds[dateStr] = seconds

//           ticketTotal += seconds
//         }

//         // only include tickets with work
//         if (ticketTotal > 0) {

//           ticketRows.push({
//             ticketId: ticket.id,
//             issueKey: ticket.jira_issue_key,
//             title: ticket.ticket_title,
//             status: ticket.status,
//             dailySeconds,
//             totalSeconds: ticketTotal,
//           })

//           totalSeconds += ticketTotal

//           ticketIdSet.add(ticket.id)
//           projectIdSet.add(project.id)
//         }
//       }

//       // only include projects having logged tickets
//       if (ticketRows.length > 0) {

//         groups.push({
//           projectId: project.id,
//           projectKey: project.jira_project_key,
//           projectName: project.jira_project_name,
//           tickets: ticketRows,
//         })
//       }
//     }

//     // ── daily totals ──────────────────────────────────────
//     const dailyTotals: Record<string, number> = {}

//     for (const day of days) {

//       let sum = 0

//       for (const group of groups) {
//         for (const ticket of group.tickets) {
//           sum += ticket.dailySeconds[day] ?? 0
//         }
//       }

//       dailyTotals[day] = sum
//     }

//     // ── stats ─────────────────────────────────────────────
//     const workdays = days.filter(d => {
//       const day = new Date(d).getDay()
//       return day !== 0 && day !== 6
//     })

//     const avgWeekday =
//       workdays.length > 0
//         ? (totalSeconds / 3600 / workdays.length).toFixed(1)
//         : '0'

//     return {
//       dateRange: {
//         from: days[0],
//         to: days[days.length - 1],
//         days,
//       },

//       stats: {
//         totalSeconds,
//         totalFormatted: this.fmt(totalSeconds),
//         avgWeekday: avgWeekday + 'h',
//         ticketCount: ticketIdSet.size,
//         projectCount: projectIdSet.size,
//         projectKeys: groups.map(g => g.projectKey),
//       },

//       dailyTotals,

//       groups,
//     }
//   }

//   private fmt(s: number): string {

//     if (s === 0) return '0h'

//     const h = Math.floor(s / 3600)
//     const m = Math.floor((s % 3600) / 60)

//     return m > 0
//       ? `${h}h ${m}m`
//       : `${h}h`
//   }
// }




/////////////////////////////////////////////////////////////////////////////////////////////////////////////





// import { Injectable } from '@nestjs/common';
// import { DatabaseService } from 'src/database/database.service';

// @Injectable()
// export class TimesheetService {
//   constructor(private db: DatabaseService) {}

//   async getTimesheet(
//     userId: string,
//     rangeDays: number = 14,
//     projectId?: string,
//   ) {

//     // ── build date range ──────────────────────────────────
//     const today = new Date()

//     const todayDate = new Date(
//       today.getFullYear(),
//       today.getMonth(),
//       today.getDate()
//     )

//     todayDate.setHours(23, 59, 59, 999)

//     const from = new Date(todayDate)

//     from.setDate(todayDate.getDate() - (rangeDays - 1))
//     from.setHours(0, 0, 0, 0)

//     // array of date strings
//     const days: string[] = []

//     const cursor = new Date(from)

//     while (cursor <= todayDate) {

//       const y = cursor.getFullYear()
//       const m = String(cursor.getMonth() + 1).padStart(2, '0')
//       const d = String(cursor.getDate()).padStart(2, '0')

//       days.push(`${y}-${m}-${d}`)

//       cursor.setDate(cursor.getDate() + 1)
//     }

//     // ── get projects ──────────────────────────────────────
//     const projQuery =
//       projectId && projectId !== 'all'
//         ? `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1 AND id = $2`
//         : `SELECT id, jira_project_key, jira_project_name
//            FROM projects
//            WHERE user_id = $1
//            ORDER BY jira_project_name ASC`

//     const projParams =
//       projectId && projectId !== 'all'
//         ? [userId, projectId]
//         : [userId]

//     const projRes = await this.db.query(projQuery, projParams)

//     const projects = projRes.rows

//     // ── build groups ──────────────────────────────────────
//     const groups: any[] = []

//     let totalSeconds = 0

//     const ticketIdSet = new Set<string>()
//     const projectIdSet = new Set<string>()

//     for (const project of projects) {

//       // get tickets
//       const ticketsRes = await this.db.query(
//         `SELECT id, jira_issue_key, ticket_title, status
//          FROM tickets
//          WHERE user_id = $1
//            AND project_id = $2
//          ORDER BY jira_issue_key ASC`,
//         [userId, project.id]
//       )

//       const ticketRows: any[] = []

//       for (const ticket of ticketsRes.rows) {

//         // get worklogs grouped by work_date
//         const wRes = await this.db.query(
//           `SELECT work_date,
//                   SUM(time_spent_second) AS seconds
//            FROM worklogs
//            WHERE user_id = $1
//              AND ticket_id = $2
//              AND work_date >= $3
//              AND work_date <= $4
//            GROUP BY work_date
//            ORDER BY work_date ASC`,
//           [userId, ticket.id, days[0], days[days.length - 1]]
//         )

//         // initialize all dates with 0
//         const dailySeconds: Record<string, number> = {}

//         for (const day of days) {
//           dailySeconds[day] = 0
//         }

//         let ticketTotal = 0

//         // fill actual values
//         for (const row of wRes.rows) {

//           const dateObj = new Date(row.work_date)

//           const y = dateObj.getFullYear()
//           const m = String(dateObj.getMonth() + 1).padStart(2, '0')
//           const d = String(dateObj.getDate()).padStart(2, '0')

//           const dateStr = `${y}-${m}-${d}`

//           const seconds = parseInt(row.seconds)

//           dailySeconds[dateStr] = seconds

//           ticketTotal += seconds
//         }

//         // only include tickets with work
//         if (ticketTotal > 0) {

//           ticketRows.push({
//             ticketId: ticket.id,
//             issueKey: ticket.jira_issue_key,
//             title: ticket.ticket_title,
//             status: ticket.status,
//             dailySeconds,
//             totalSeconds: ticketTotal,
//           })

//           totalSeconds += ticketTotal

//           ticketIdSet.add(ticket.id)
//           projectIdSet.add(project.id)
//         }
//       }

//       // only include projects having logged tickets
//       if (ticketRows.length > 0) {

//         groups.push({
//           projectId: project.id,
//           projectKey: project.jira_project_key,
//           projectName: project.jira_project_name,
//           tickets: ticketRows,
//         })
//       }
//     }

//     // ── daily totals ──────────────────────────────────────
//     const dailyTotals: Record<string, number> = {}

//     for (const day of days) {

//       let sum = 0

//       for (const group of groups) {
//         for (const ticket of group.tickets) {
//           sum += ticket.dailySeconds[day] ?? 0
//         }
//       }

//       dailyTotals[day] = sum
//     }

//     // ── stats ─────────────────────────────────────────────
//     const workdays = days.filter(d => {
//       const day = new Date(d).getDay()
//       return day !== 0 && day !== 6
//     })

//     const avgWeekday =
//       workdays.length > 0
//         ? (totalSeconds / 3600 / workdays.length).toFixed(1)
//         : '0'

//     return {
//       dateRange: {
//         from: days[0],
//         to: days[days.length - 1],
//         days,
//       },

//       stats: {
//         totalSeconds,
//         totalFormatted: this.fmt(totalSeconds),
//         avgWeekday: avgWeekday + 'h',
//         ticketCount: ticketIdSet.size,
//         projectCount: projectIdSet.size,
//         projectKeys: groups.map(g => g.projectKey),
//       },

//       dailyTotals,

//       groups,
//     }
//   }

//   private fmt(s: number): string {

//     if (s === 0) return '0h'

//     const h = Math.floor(s / 3600)
//     const m = Math.floor((s % 3600) / 60)

//     return m > 0
//       ? `${h}h ${m}m`
//       : `${h}h`
//   }
// }