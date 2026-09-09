import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class ProjectsService {
    constructor(private db: DatabaseService) { }

    async getProjects(userId: string) {
        const res = await this.db.query(
            `SELECT id, jira_project_id,jira_project_key,jira_project_name FROM projects WHERE user_id = $1 ORDER BY jira_project_name ASC`, [userId]
        )
        return res.rows;
    }






    async syncAll(userId: string, cloudId: string, accessToken: string) {
        let ticketsSynced = 0;

        const issuesResult = await axios.get(
            `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/search/jql`,
            {
                headers: { Authorization: `Bearer ${accessToken}` },
                params: {
                    jql: 'assignee = currentUser() ORDER BY updated DESC',
                    fields: 'summary,status,project,updated',
                    maxResults: 100

                },
            }
        );
        //console.log(issuesResult.data)
        const { issues } = issuesResult.data;
        //const { issues, total: jiraTotal } = issuesResult.data;


        for (const issue of issues) {
            if (issues.length === 0) break;
            // await this.db.query(
            //     `INSERT INTO projects(user_id,jira_project_id, jira_project_key, jira_project_name) VALUES ($1,$2,$3,$4)
            //         ON CONFLICT (jira_project_id)
            //         DO UPDATE SET
            //         jira_project_key  = EXCLUDED.jira_project_key,
            //         jira_project_name = EXCLUDED.jira_project_name`,
            //     [userId, issue.fields.project.id, issue.fields.project.key, issue.fields.project.name],
            // );

            const projRow = await this.db.query(
        `INSERT INTO projects(user_id, jira_project_id, jira_project_key, jira_project_name)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (user_id, jira_project_id)
        DO UPDATE SET
        jira_project_key  = EXCLUDED.jira_project_key,
        jira_project_name = EXCLUDED.jira_project_name
        RETURNING id`,
        [userId, issue.fields.project.id, issue.fields.project.key, issue.fields.project.name],
    );


            // const projRow = await this.db.query(
            //     `SELECT id FROM projects WHERE jira_project_id = $1 AND user_id = $2`,
            //     [issue.fields.project.id, userId]
            // );
            // const projRow = await this.db.query(
            //     `INSERT INTO projects(user_id, jira_project_id, jira_project_key, jira_project_name)
            //     VALUES ($1, $2, $3, $4)
            //     ON CONFLICT (user_id, jira_project_id)
            //     DO UPDATE SET
            //     jira_project_key  = EXCLUDED.jira_project_key,
            //     jira_project_name = EXCLUDED.jira_project_name
            //      RETURNING id`,
            //     [userId, issue.fields.project.id, issue.fields.project.key, issue.fields.project.name],
            // );
            // const projectId = projRow.rows[0].id;

            // console.log('projRow:', projRow.rows);
            const projectId = projRow.rows[0].id;

            const status = this.mapStatus(issue.fields.status.name);



            const ticketRow = await this.db.query(
                `INSERT INTO tickets (user_id, project_id, jira_issue_id, jira_issue_key,ticket_title, status, updated_at)
                    VALUES ($1, $2, $3, $4, $5, $6, $7)
                    ON CONFLICT (jira_issue_id)
                    DO UPDATE SET
                    ticket_title = EXCLUDED.ticket_title,
                    status = EXCLUDED.status,
                    updated_at = EXCLUDED.updated_at
                    RETURNING id`,
                [userId, projectId, issue.id, issue.key, issue.fields.summary, status, new Date(issue.fields.updated)]
            );

            //console.log("ticketRow: ", ticketRow.rows[0].id)

            ticketsSynced++;

            //upsert worklog for this tickets : calling       for each ttiket, frtch worklog and save 
            await this.syncWorklogs(userId, projectId, ticketRow.rows[0].id, cloudId, accessToken, issue.id);
        }

        await this.db.query(
            `UPDATE users SET last_synced_at = NOW() WHERE id = $1`, [userId],
        );


        const pCount = await this.db.query(`SELECT COUNT(*) FROM projects WHERE user_id = $1`, [userId]);
        const wCount = await this.db.query(`SELECT COUNT(*) FROM worklogs WHERE user_id = $1`, [userId]);


        return {
            projectsSynced: parseInt(pCount.rows[0].count),
            ticketsSynced,
            worklogsSynced: parseInt(wCount.rows[0].count),
            lastSyncedAt: new Date().toISOString(),
        };

    }

    private async syncWorklogs(userId: string, projectId: string, ticketId: string, cloudId: string, accessToken: string, jiraIssueId: string) {
        const res = await axios.get(
            `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/issue/${jiraIssueId}/worklog`,
            { headers: { Authorization: `Bearer ${accessToken}` } },
        );

        // Delete existing worklogs for this ticket before re-inserting so that
        // edits which change the start date in Jira don't leave stale rows behind.
        await this.db.query(`DELETE FROM worklogs WHERE ticket_id = $1`, [ticketId]);

        for (const log of res.data.worklogs) {
            // Split the raw Jira timestamp string directly to preserve the local
            // date Jira recorded. Using new Date().toISOString() converts to UTC
            // which shifts the date for timezones behind UTC (e.g. IST early AM).
            const workDate = log.started.split("T")[0];

            await this.db.query(
                `INSERT INTO worklogs (user_id,project_id,ticket_id,work_date,jira_worklog_id,time_spent_second,updated_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (ticket_id, work_date)
                DO UPDATE SET
                time_spent_second = EXCLUDED.time_spent_second,
                updated_at = EXCLUDED.updated_at`,
                [userId, projectId, ticketId, workDate, log.id, log.timeSpentSeconds, new Date(log.updated)]
            )
        }
    }


    mapStatus(name: string): string {
        const s = name.toLowerCase();
        if (s.includes('review')) {
            return 'IN_REVIEW';
        }
        if (s.includes('qa') || s.includes('test')) {
            return 'QA';
        }
        if (s.includes('progress')) {
            return 'IN_PROGRESS';
        }
        if (s.includes('block')) {
            return 'IN_PROGRESS';
        }
        if (s.includes('done') || s.includes('closed')) {
            return 'DONE';
        }
        return 'TODO';
    }
}
