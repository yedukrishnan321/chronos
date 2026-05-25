import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { OverviewService } from './overview.service';
import { JwtGuard } from 'src/auth/jwt.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Oberview')
@ApiBearerAuth('JWT')

@Controller('overview')
export class OverviewController {
    constructor(private overviewService: OverviewService) { }

    @UseGuards(JwtGuard)
    @Get('stats')
    @ApiOperation({
        summary: 'Get ticket counts for stat cards',
        description:
            'Returns count of tickets grouped by status. ' +
            'Feeds the Todo / In Progress / Done stat cards on the Overview page.'
    })
    @ApiResponse({
        status: 200,
        description: 'Status counts returned successfully',
        schema: {
            example: {
                todo: 9,
                inProgress: 7,
                done: 8,
                totalOpen: 16,
                ProjectCount: '5',
            }
        }
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized'
    })

    getStats(@Req() req: any) {
        return this.overviewService.getStats(req.user.userId)
    }


    @UseGuards(JwtGuard)
    @Get('projects')
     @ApiOperation({
      summary: 'Get projects table data',
      description:
        'Returns each project with ticket status distribution and time logged this week. ' +
        'Feeds the Projects table on the Overview page.'
    })
    @ApiResponse({
      status: 200,
      description: 'Projects with distribution and weekly time',
      schema: {
        example: [
          {
            id: 'uuid',
            jiraProjectKey: 'NUC',
            projectName: 'Nucleus Core',
            distribution: { todo: 4, inProgress: 3, done: 5 },
            ticketCount: 12,
            timeThisWeek: { seconds: 51600, formatted: '14h 20m' },
          },
        ],
      },
    })
    @ApiResponse({
        status:401,
        description:'Unauthorized'
    })
    getOverviewProjects(@Req() req: any) {
        return this.overviewService.getOverviewProjects(req.user.userId)
    }


    @UseGuards(JwtGuard)
    @Get('time')
    @ApiOperation({
      summary: 'Get time logged last 7 days',
      description:
        'Returns worklog totals per day for the last 7 days. ' +
        'Feeds the bar chart on the Overview page.'
    })
    @ApiResponse({
      status: 200,
      description: 'Per-day time data with totals and averages',
      schema: {
        example: {
          totalSeconds: 114300,
          totalFormatted: '31h 45m',
          avgWeekWorkTime: '4.5hr',
          perDay: [
            {
              date: '2026-05-20',
              label: 'Tue 20',
              seconds: 18000,
              formatted: '5h',
              isToday: true
            },
          ],
        },
      },
    })
    @ApiResponse({
        status:401,
        description:'Unauthorized'
    })
    getTimeLastweek(@Req() req: any) {
        return this.overviewService.getTimeLastweek(req.user.userId);
    }

}
