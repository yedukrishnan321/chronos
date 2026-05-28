import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response } from 'express';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Auth')   // All routes in this controller appear under auth section in swagger.  no @ApiBearerAuth here- bcz auth routes dont need a token.

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) { }

    @Get('jira')
    @ApiOperation({
        summary: 'Start Jira OAuth login',
        description: 'Opens in browser only — redirects to Atlassian login page. Cannot be tested in Swagger.'
    })
    @ApiResponse({
        status: 302,
        description: 'Redirect to Atlassian OAuth page'
    })
    loginWithJira(@Res() res: Response) {
        const url = this.authService.getJiraAuthUrl();
        return res.redirect(url);
    }

    @Get('jira/callback')
    @ApiOperation({
        summary: 'Jira OAuth callback',
        description: 'Atlassian calls this automatically after login. ' +
            'Sets refresh token cookie and redirects frontend with JWT in URL.'
    })
    @ApiQuery({
        name: 'code', required: true,
        description: 'Authorization code sent by Atlassian — do not call this manually'
    })
    @ApiResponse({
        status: 302,
        description: 'Redirect to http://localhost:5173/auth/success?token=<JWT>'
    })
    @ApiResponse({
        status: 500,
        description: 'Atlassian token exchange failed'
    })
    async jiraCallback(@Query('code') code: string, @Query('error') error: string, @Res() res: Response) {

        if (error === 'access_denied') {
            return res.redirect('http://localhost:5173/login')
        }
        if (!code) {
            return res.redirect('http://localhost:5173/login');
        }
        try {
            const data = await this.authService.handleCallback(code);
            //console.log(data)
            res.cookie('jira_refresh_token',
                data.refreshToken,
                {
                    httpOnly: true,
                    secure: false,
                    sameSite: 'lax',
                    maxAge: 90 * 24 * 60 * 60 * 1000,
                }
            );
            //console.log("refresh token:",data.refreshToken );
            return res.redirect(`http://localhost:5173/auth/success?token=${data.appJwt}`)
        } catch(err) {
            console.log("Oauth callback failed: ", err);
            return res.redirect("http://localhost:5173/login")
        }

    }


}
