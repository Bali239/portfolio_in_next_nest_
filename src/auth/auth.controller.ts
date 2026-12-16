import { Controller, Get, Logger, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { AdminAuthGuard } from './auth.guard.js';

@Controller('api/auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly auth: AuthService) {}

  @Get('google')
  google(@Res() response: Response) { return response.redirect(this.auth.getGoogleAuthorizationUrl(this.auth.createState())); }

  @Get('google/callback')
  async callback(@Req() request: Request, @Res() response: Response) {
    const queryState = typeof request.query.state === 'string' ? request.query.state : '';
    if (!queryState || !this.auth.isValidState(queryState)) throw new UnauthorizedException('Invalid OAuth state');
    const code = typeof request.query.code === 'string' ? request.query.code : '';
    if (!code) throw new UnauthorizedException('Google authorization was cancelled');
    try {
      const profile = await this.auth.exchangeGoogleCode(code);
      const session = await this.auth.provisionAndCreateSession(profile, { userAgent: request.get('user-agent'), ipAddress: request.ip });
      const frontend = process.env.FRONTEND_URL ?? 'http://localhost:3000';
      const fragment = new URLSearchParams({ access_token: session.access, refresh_token: session.refresh }).toString();
      return response.redirect(`${frontend}/admin#${fragment}`);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.logger.warn(`Google login rejected: ${error.message}`);
        return response.redirect(`${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/admin/login?error=unauthorized`);
      }
      this.logger.error('Google login failed after callback validation', error instanceof Error ? error.stack : String(error));
      return response.redirect(`${process.env.FRONTEND_URL ?? 'http://localhost:3000'}/admin/login?error=unavailable`);
    }
  }

  @Get('me')
  @UseGuards(AdminAuthGuard)
  me(@Req() request: Request & { user?: unknown }) { return request.user; }

  @Post('refresh')
  async refresh(@Req() request: Request) { const session = await this.auth.rotateRefreshToken(this.bearerToken(request), { userAgent: request.get('user-agent'), ipAddress: request.ip }); return { user: session.user, access: session.access, refresh: session.refresh }; }

  @Post('logout')
  async logout(@Req() request: Request, @Res() response: Response) { await this.auth.revoke(this.bearerToken(request)); return response.status(204).send(); }

  private bearerToken(request: Request) {
    const token = request.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('Bearer refresh token required');
    return token;
  }
}
