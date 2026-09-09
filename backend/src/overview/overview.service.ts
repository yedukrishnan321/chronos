import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class OverviewService {
    constructor(private db: DatabaseService) { }


    async getStats(userId: string) {
        const res = await this.db.query(
            `SELECT
            COUNT(*) FILTER(WHERE status = 'TODO') AS "TODO",
            COUNT(*) FILTER(WHERE status = 'IN_PROGRESS') AS "IN_PROGRESS",
            COUNT(*) FILTER(WHERE status = 'IN_REVIEW') AS "IN_REVIEW",
            COUNT(*) FILTER(WHERE status = 'QA') AS "QA",
            COUNT(*) FILTER(WHERE status = 'DONE') AS "DONE",
            COUNT(DISTINCT project_id) AS "ProjectCount"
            FROM tickets WHERE user_id = $1`, [userId]
        );

        const resultRow = res.rows[0];
        const todo = parseInt(resultRow.TODO);
        const inProgress = parseInt(resultRow.IN_PROGRESS);
        const inReview = parseInt(resultRow.IN_REVIEW);
        const qa = parseInt(resultRow.QA);
        const done = parseInt(resultRow.DONE);


        return {
            todo,
            inProgress,
            inReview,
            qa,
            done,
            totalOpen: todo + inProgress + inReview + qa,
            ProjectCount: resultRow.ProjectCount
        };
    }

    async getOverviewProjects(userId: string) {
        const projects = await this.db.query(
            `SELECT id, jira_project_key,jira_project_name FROM projects WHERE user_id = $1 ORDER BY jira_project_name ASC`, [userId]
        );

        const weekStart = this.getWeekStart();
        const result:any[] = [];

        for (const p of projects.rows) {
            const dist = await this.db.query(
                `SELECT
                COUNT(*) FILTER(WHERE status = 'TODO') AS "TODO",
                COUNT(*) FILTER(WHERE status = 'IN_PROGRESS') AS "IN_PROGRESS",
                COUNT(*) FILTER(WHERE status = 'IN_REVIEW') AS "IN_REVIEW",
                COUNT(*) FILTER(WHERE status = 'QA') AS "QA",
                COUNT(*) FILTER(WHERE status = 'DONE') AS "DONE",
                COUNT(*) AS "total"
                FROM tickets WHERE user_id = $1 AND project_id = $2`, [userId,p.id]
            );
            const timeRes = await this.db.query(
                `SELECT COALESCE(SUM(time_spent_second),0) AS "seconds" FROM worklogs
                WHERE user_id = $1 AND project_id=$2 and updated_at >= $3`,[userId,p.id, weekStart]
            )

            const seconds = parseInt(timeRes.rows[0].seconds);
            const distribution = dist.rows[0];

            result.push({
                id: p.id,
                jiraProjectKey: p.jira_project_key,
                projectName: p.jira_project_name,
                distribution: {
                    todo : parseInt(distribution.TODO),
                    inProgress : parseInt(distribution.IN_PROGRESS),
                    inReview : parseInt(distribution.IN_REVIEW),
                    qa : parseInt(distribution.QA),
                    done : parseInt(distribution.DONE),
                },
                ticketCount: parseInt(distribution.total),
                timeThisWeek:{
                    seconds,
                    formatted : this.formatting(seconds)
                }
                
            })

        }
        return result;
    }

    async getTimeLastweek(userId: string) {
        const now  = new Date();
        const days: any[]  = [];
        let totalsec = 0;

        for(let i=6;i>=0;i--) {
            const d = new Date(now);
            d.setDate(now.getDate()-i);
            const datestr = d.toISOString().split('T')[0];

            const res = await this.db.query(
                `SELECT COALESCE(SUM(time_spent_second),0) AS "seconds" FROM worklogs WHERE user_id = $1 And DATE(work_date) = $2`,
                [userId, datestr]
            );

            const seconds = parseInt(res.rows[0].seconds);
            totalsec += seconds;


            days.push({
                date: datestr,
                label : this.daylabel(d),
                seconds,
                formatted: this.formatting(seconds),
                isToday : i===0,
            })
        }


        const avgWeektime = ((totalsec/3600)/7).toFixed(1);

        return {
            totalSeconds: totalsec,
            totalFormatted : this.formatting(totalsec),
            avgWeekWorkTime : avgWeektime+ 'hr',
            perDay: days
        }
    }

    getWeekStart(): Date {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1)
        const mon = new Date(now);
        mon.setDate(diff);
        mon.setHours(0, 0, 0, 0);
        return mon;
    }
    formatting(sec : number): string{
        if(sec===0) return'0h';
        const hr = Math.floor(sec/3600);
        const min = Math.floor((sec%3600)/60);
        return min>0 ? `${hr}h ${min}m`:`${hr}h`;
    }
    daylabel(d: Date):string { 
        const names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
        return `${names[d.getDay()]} ${d.getDate()}`;
    }

}
