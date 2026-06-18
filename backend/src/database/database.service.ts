import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService {
    private pool:Pool;
    constructor(private configService: ConfigService){
        this.pool = new Pool({
            user: this.configService.get<string>('database.user'),
            host: this.configService.get<string>('database.host'),
            database: this.configService.get<string>('database.name'),
            password: this.configService.get<string>('database.password'),
            port: this.configService.get<number>('database.port')
        })
    }

    query(text:string, params?: any[]) {
        return this.pool.query(text,params)
    }
}
