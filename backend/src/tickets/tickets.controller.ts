import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { JwtGuard } from 'src/auth/jwt.guard';
import { TicketsService } from './tickets.service';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Tickets')
@ApiBearerAuth('JWT')

@Controller('tickets')
export class TicketsController {
    constructor(private ticketService: TicketsService) {}

    @UseGuards(JwtGuard)
    @Get()
    @ApiOperation({
      summary: 'Get all tickets for current user',
      description:
        'Returns all tickets from DB assigned to the logged-in user. ' +
        'Includes project info and ticket status.',
    })
    @ApiResponse({
      status: 200,
      description: 'List of tickets returned successfully',
      schema: {
        example: [
          {
            user_id: 'uuid',
            project_id: 'uuid',
            jira_issue_id: '10203',
            jira_issue_key: 'NUC-203',
            ticket_title: 'Jira OAuth 2.0 Integration — Connect User\'s Jira Account',
            status: 'IN_PROGRESS',
            updated_at: '2026-05-20T09:14:00.000Z',
          },
        ],
      },
    })
    @ApiResponse({
        status:401,
        description:'Unauthorized'
    })
    getTickets(@Req() req:any){
        return this.ticketService.getTickets(req.user.userId)
    }
}
