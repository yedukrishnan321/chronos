// import { Module } from '@nestjs/common';
// import { TimesheetController } from './timesheet.controller';
// import { TimesheetService } from './timesheet.service';

// @Module({
//   controllers: [TimesheetController],
//   providers: [TimesheetService]
// })
// export class TimesheetModule {}


import { Module } from '@nestjs/common';
import { TimesheetController } from './timesheet.controller';
import { TimesheetService } from './timesheet.service';
import { DatabaseModule } from 'src/database/database.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [TimesheetController],
  providers: [TimesheetService],
})
export class TimesheetModule {}