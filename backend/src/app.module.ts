import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ProjectsModule } from './projects/projects.module';
import { TicketsModule } from './tickets/tickets.module';
import { OverviewModule } from './overview/overview.module';
import { TimesheetModule } from './timesheet/timesheet.module';
import { appConfigModule } from './config/config.module';


@Module({
  imports: [
    appConfigModule,
    DatabaseModule,
    UsersModule,
    AuthModule,
    ProjectsModule,
    TicketsModule,
    OverviewModule,
    TimesheetModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
