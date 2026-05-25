import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class TicketsService {
    constructor(private db: DatabaseService) {}

    async getTickets(userId: string) {
        const res = await this.db.query(
            `SELECT user_id,project_id,jira_issue_id,jira_issue_key,ticket_title,status,updated_at FROM tickets WHERE user_id = $1 `,[userId]
        );

        return res.rows;
    }
}
