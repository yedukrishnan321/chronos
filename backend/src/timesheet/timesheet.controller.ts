import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { TimesheetService } from './timesheet.service';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtGuard } from 'src/auth/jwt.guard';


@ApiTags("Timesheet")
@ApiBearerAuth('JWT')
@Controller('timesheet')
export class TimesheetController {
    constructor(private timesheetService: TimesheetService){}


    @UseGuards(JwtGuard)
    @Get()
    @ApiOperation({summary:"Get Timesheet Data"})
    getTimesheet(@Req() req: any, @Query('range') range?:string, @Query('projectId') projectId ?: string){
        const rangeDays = range? parseInt(range) : 14
        return this.timesheetService.getTimesheet(req.user.userId,rangeDays,projectId)
    }
}