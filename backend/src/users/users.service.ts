import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class UsersService {
    constructor(private db : DatabaseService){}
    async getMe(userid: string){
        const result = await this.db.query(
            `SELECT id,email,username,jira_connected,last_synced_at FROM users WHERE id = $1`,[userid]
        )
        return result.rows[0];
    }
}
