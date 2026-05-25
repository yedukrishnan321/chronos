import {CanActivate, ExecutionContext,Injectable, UnauthorizedException} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const auth = req.headers['authorization'];
    if (!auth) throw new UnauthorizedException('No token');

    try {
      const token  = auth.split(' ')[1];
      const decodedUser = this.jwtService.verify(token);
      req.user = decodedUser;
      // req.user = this.jwtService.verify(auth.split(' ')[1]);
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}