import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class TimesheetService {
  constructor(private db: DatabaseService) { }

  async getTimesheet(userId: string, rangeDays: number = 14, projectId?: string) {
    const today = new Date();

    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    todayDate.setHours(23, 59, 59, 999);
    const from = new Date(todayDate)
    from.setDate(todayDate.getDate() - (rangeDays - 1))
    from.setHours(0, 0, 0, 0)

    const days: string[] = [];
    const pointer = new Date(from);

    while (pointer <= todayDate) {
      const y = pointer.getFullYear();
      const m = String(pointer.getMonth() + 1).padStart(2, '0')
      const d = String(pointer.getDate()).padStart(2, '0')
      days.push(`${y}-${m}-${d}`)
      pointer.setDate(pointer.getDate() + 1)
    }

    //

    let projQuery: string
    let projParams: any[]

    if (projectId && projectId !== 'all') {
      projQuery = `SELECT id, jira_project_key, jira_project_name FROM projects WHERE
                  user_id =$1 AND id=$2`;
      projParams = [userId, projectId]
    } else {
      projQuery = `SELECT id, jira_project_key, jira_project_name FROM projects WHERE
                  user_id = $1 ORDER BY jira_project_name ASC`;
      projParams = [userId]
    }


    const projRes = await this.db.query(projQuery, projParams)
    const projects = projRes.rows;

    //

    const groups: any[] = [];

    let totalSeconds = 0;

    const ticketIdSet = new Set<string>()
    const projectIdSet = new Set<string>()

    for (const project of projects) {
      const ticketsRes = await this.db.query(
        `SELECT id, jira_issue_Key, ticket_title, status FROM tickets WHERE 
          user_id = $1 AND project_id = $2 ORDER BY jira_issue_key ASC`, [userId, project.id]
      )

      const ticketRows: any[] = [];
      // toget the worklog of each day of the ticket 
      for (const ticket of ticketsRes.rows) {
        const wRes = await this.db.query(
          `SELECT work_date, SUM(time_spent_second) as seconds FROM worklogs WHERE 
              user_id = $1 AND ticket_id =$2 AND work_date >= $3 AND work_date <=$4
              GROUP BY work_date ORDER BY work_date ASC`, [userId, ticket.id, days[0], days[days.length - 1]]
        )

        //set all dates wit 0 initially 
        const dailySeconds: Record<string, number> = {}

        for (const day of days) {
          dailySeconds[day] = 0
        }

        let ticketTotal = 0;

        for (const row of wRes.rows) {

          const dateObj = new Date(row.work_date)

          const y = dateObj.getFullYear()
          const m = String(dateObj.getMonth() + 1).padStart(2, '0')
          const d = String(dateObj.getDate()).padStart(2, '0')

          const dateStr = `${y}-${m}-${d}`

          const seconds = parseInt(row.seconds)

          dailySeconds[dateStr] = seconds
          ticketTotal += seconds
        }

        //include only the tickets the user is worked on it.
        
        if(ticketTotal >0) {
          ticketRows.push({
            ticketId : ticket.id,
            issueKey: ticket.jira_issue_Key,
            title: ticket.ticket_title,
            status: ticket.status,
            dailySeconds,
            totalSeconds: ticketTotal
          })


          totalSeconds += ticketTotal;

          ticketIdSet.add(ticket.id)
          projectIdSet.add(project.id)
        }
      }

      //and also only add the project having logged tickets 
      if(ticketRows.length>0) {
        groups.push({
          projectId : project.id,
          projectKey: project.jira_project_key,
          projectName:project.jira_project_name,
          tickets: ticketRows
        })
      }

    }

    //daily total=>....

    const dailyTotals: Record<string, number> ={}
    for(const day of days) {
      let sum =0;
      for(const group of groups) {
        for (const ticket of group.tickets){
          sum+=ticket.dailySeconds[day] ?? 0
        }
      }
      dailyTotals[day] = sum
    }

    //stats of the timesheet worklog show in the topside 

    const workdays = days.filter((d)=>{
      const day = new Date(d).getDay()
      return day!==0 && day!==6 //return sunday and saturday 
    })

    const avgWeekday = workdays.length>0 ? (totalSeconds/3600/workdays.length).toFixed(1):'0'
    return {
      dateRange: {
        from: days[0],
        to:days[days.length-1],
        days,
        stats:{
          totalSeconds,
          totalFormatted: this.formatting(totalSeconds),
          avgWeekday: avgWeekday +'h',
          ticketCount: ticketIdSet.size,
          projectCount: projectIdSet.size,
          projectKeys:groups.map((g)=>g.projectKey)
        },
        dailyTotals,
        groups
      }
    }
  }


  formatting(s:number):string{
    if (s === 0) return '0h'

    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)

    if(m>0){
      return `${h}h ${m}m`
    }else {
      return `${h}h`
    }
  }

}