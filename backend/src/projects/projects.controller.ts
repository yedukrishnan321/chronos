import { Controller, Get, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { JwtService } from '@nestjs/jwt';
import { JwtGuard } from 'src/auth/jwt.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Projects')
@ApiBearerAuth('JWT')

@UseGuards(JwtGuard)
@Controller('projects')
export class ProjectsController {
    constructor(private projectsService: ProjectsService) { }


    @Get()
    @ApiOperation({
        summary: 'Get all projects from DB',
        description: 'Returns projects already stored in DB.'
    })
    @ApiResponse({
        status: 200,
        description: 'List of projects for current user',
        schema: {
            example: [
                {
                    id: '550e8400-e29b-41d4-a716-446655440001',
                    jira_project_id: '10001',
                    jira_project_key: 'NUC',
                    jira_project_name: 'Nucleus Core',
                },
                {
                    id: '550e8400-e29b-41d4-a716-446655440002',
                    jira_project_id: '10002',
                    jira_project_key: 'API',
                    jira_project_name: 'Public API',
                },
            ]
        }
    })
    @ApiResponse({
        status:401,
        description:'Unauthorized',
        schema:{
            example:{
                statusCode:401,
                message: 'Invalid or expired token'
            }
        }
    })
    getProjects(@Req() req: any) {
        return this.projectsService.getProjects(req.user.userId);
    }


    @Post('sync')
    @ApiOperation({
        summary:'Sync all data from Jira into DB',
        description:'Fetches all tickets assigned to current user from Jira. ' +
        'Extracts projects from those tickets. ' +
        'Fetches worklogs for each ticket. ' +
        'Upserts everything into DB. ' +
        'Call this on first login and when user clicks Refresh button.'
    })
     @ApiResponse({
      status: 200,
      description: 'Sync completed — returns count of synced records',
      schema: {
        example: {
          projectsSynced: 5,
          ticketsSynced: 43,
          worklogsSynced: 127,
          lastSyncedAt: '2026-05-20T10:00:00.000Z',
        },
      },
    })
    @ApiResponse({
      status: 401,
      description: 'Unauthorized',
      schema: {
        example: {
            statusCode: 401,
            message: 'Invalid or expired token'
        }
      }
    })
    @ApiResponse({
      status: 500,
      description: 'Jira API call failed — token may have expired',
      schema: {
        example: {
            statusCode: 500, 
            message: 'Request failed with status code 401' 
        }
      }
    })
    sync(@Req() req: any) {
        const userId = req.user.userId;
        const cloudId = req.user.cloudId;
        const accessToken = req.user.accessToken;
        return this.projectsService.syncAll(userId, cloudId, accessToken);
    }
}
