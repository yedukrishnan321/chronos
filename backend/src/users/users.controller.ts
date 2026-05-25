import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtGuard } from 'src/auth/jwt.guard';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';


@ApiTags('Users')
@ApiBearerAuth('JWT')

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) { }

    @UseGuards(JwtGuard)
    @Get('me')
    @ApiOperation({
        summary: 'Get current logged-in user',
        description: 'Reads user from DB using userId from JWT payload.'
    })
    @ApiResponse({
        status: 200,
        description: 'User Profile returned successfully',
        schema: {
            example: {
                id : "550e8400-e29b-41d4-a716-446655440000",
                email : "maya@gnapi.tech",
                username : "Maya Maneesh",
                jira_connected : true,
                last_synced_at : "2026-05-22T07:05:05.703Z"
            }
        }
    })

    @ApiResponse({
        status:401,
        description:'Unauthorized — token missing or expired. Login again to get new token.',
        schema:{
            example:{
                statusCode: 401,
                message: 'Invalid or expired token',
                error: 'Unauthorized'
            }
        }
    })
    getMe(@Req() req: any) {
        return this.usersService.getMe(req.user.userId);
    }
}
