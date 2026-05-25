import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import axios from 'axios';
import { DatabaseService } from 'src/database/database.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly db: DatabaseService,
        private jwt: JwtService,
    ) { }

    getJiraAuthUrl() {
        return (
            `https://auth.atlassian.com/authorize?` +
            `audience=api.atlassian.com&` +
            `client_id=${process.env.JIRA_CLIENT_ID}&` +
            `scope=read:me read:jira-user read:jira-work offline_access&` +
            `redirect_uri=${process.env.JIRA_REDIRECT_URI}&` +
            `response_type=code&prompt=consent`
        )
    }



    async handleCallback(code: string) {
        //token exchange : => 
        const tokenResponse = await axios.post(
            'https://auth.atlassian.com/oauth/token',
            {
                grant_type: 'authorization_code',
                client_id: process.env.JIRA_CLIENT_ID,
                client_secret: process.env.JIRA_CLIENT_SECRET,
                code,
                redirect_uri: process.env.JIRA_REDIRECT_URI,
            },
        );

        const accessToken = tokenResponse.data.access_token;
        const refreshToken = tokenResponse.data.refresh_token;
        //console.log("access token:", accessToken)

        //get cloude id: =>
        const resourceResponse = await axios.get(
            'https://api.atlassian.com/oauth/token/accessible-resources',
            {
                headers: { Authorization: `Bearer ${accessToken}`, },
            },
        )

        const cloudId = resourceResponse.data[0].id;
        //console.log("cloude id:", cloudId)


        // const userinfo = await axios.get(
        //     'https://api.atlassian.com/me',
        //     {
        //         headers: { Authorization: `Bearer ${accessToken}`, },
        //     }
        // )
        // const ress = userinfo.data;
        // //console.log("user information : ",ress)



        // get user :=>

        const user = await axios.get(
            `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/myself`,
            {
                headers: { Authorization: `Bearer ${accessToken}` },
            },
        )
        

        const email = user.data.emailAddress;
        //console.log("ME User : ", user)
        //console.log("email:", email)
        const name  = user.data.displayName;




        //save user :=>.


        const savedUser = await this.db.query(
            `INSERT INTO users(email,username,jira_connected,jira_cloud_id,last_synced_at)
            VALUES($1,$2,true,$3,NOW())

            ON CONFLICT(email)

            DO UPDATE SET
                jira_connected = true,
                jira_cloud_id = EXCLUDED.jira_cloud_id,
                last_synced_at = NOW()
                RETURNING *`, [email,name,cloudId]
        )

        const dbUser = savedUser.rows[0];

        //jwt

        const appJwt = this.jwt.sign({
            userId: dbUser.id,
            userDetails: user.data,
            cloudId,
            accessToken

        });

        return {
            appJwt,
            accessToken,
            refreshToken
        }
    }


}
